import { apiErrorCopy } from '../../copy/apiErrors'
import { ApiError } from '../contracts'
import type { CandidateApi, OnlineOrder, Session, StoreScope } from '../contracts'
import { PICKUP_ATTEMPT_LIMIT, PICKUP_ATTEMPT_WINDOW_MS } from './context'
import type { MockContext } from './context'
import { orderStoreId } from './helpers'

const activeStatuses = new Set(['NEW', 'PREPARING', 'READY'])

export function nextPickupCode(context: MockContext, storeId: string): string {
  const used = new Set(
    context.onlineOrders
      .filter((order) => orderStoreId(order) === storeId && activeStatuses.has(order.status) && order.pickupCode)
      .map((order) => order.pickupCode),
  )
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const code = String(Math.floor(context.random() * 90_000_000) + 10_000_000)
    if (!used.has(code)) return code
  }
  // Deterministic fallback still yields eight numeric digits and never reuses an active code.
  let candidate = 10_000_000 + context.onlineOrders.length
  while (used.has(String(candidate))) candidate += 1
  return String(candidate)
}

export function assertPickupCode(context: MockContext, order: OnlineOrder, pickupCode: string): OnlineOrder {
  const current = context.now()
  const attempt = context.pickupAttempts.get(order.id) ?? { failures: 0, windowStart: current }
  if (current - attempt.windowStart >= PICKUP_ATTEMPT_WINDOW_MS) {
    attempt.failures = 0
    attempt.windowStart = current
  }
  if (attempt.failures >= PICKUP_ATTEMPT_LIMIT) {
    const retryAfterMinutes = Math.max(1, Math.ceil((attempt.windowStart + PICKUP_ATTEMPT_WINDOW_MS - current) / 60_000))
    throw new ApiError('RATE_LIMITED', apiErrorCopy.pickupCodeThrottled(retryAfterMinutes), {
      retryAfterMinutes,
      orderId: order.id,
    })
  }
  if (!order.pickupCode || order.pickupCode !== pickupCode.trim()) {
    attempt.failures += 1
    context.pickupAttempts.set(order.id, attempt)
    throw new ApiError('PICKUP_CODE_INVALID', apiErrorCopy.pickupCodeInvalid, {
      remainingAttempts: Math.max(0, PICKUP_ATTEMPT_LIMIT - attempt.failures),
      orderId: order.id,
    })
  }
  context.pickupAttempts.delete(order.id)
  return order
}

export function createPickupApi(context: MockContext): Pick<CandidateApi, 'verifyPickupCode'> {
  return {
    verifyPickupCode(session: Session, scope: StoreScope, values) {
      context.requireStore(session, scope, ['cashier', 'admin', 'operations'])
      const order = context.onlineOrders.find(
        (candidate) => candidate.id === values.orderId && orderStoreId(candidate) === scope.storeId,
      )
      if (!order) throw new ApiError('NOT_FOUND', apiErrorCopy.pickupOrderNotFound)
      if (order.status !== 'READY') throw new ApiError('CONFLICT', apiErrorCopy.pickupCodeNotReady)
      assertPickupCode(context, order, values.pickupCode)
      return structuredClone(order)
    },
  }
}
