import type { OnlineOrder } from '../contracts'
import type { MockContext } from './context'
import { recomputeSellable } from './helpers'
import { ApiError } from '../contracts'
import { apiErrorCopy } from '../../copy/apiErrors'

function validateReservation(context: MockContext, order: OnlineOrder, release: boolean) {
  const quantities = new Map<string, number>()
  for (const line of order.items) {
    if (!Number.isSafeInteger(line.qty) || line.qty <= 0) {
      throw new ApiError('VALIDATION_ERROR', apiErrorCopy.invalidProductQuantity(line.productId))
    }
    quantities.set(line.productId, (quantities.get(line.productId) ?? 0) + line.qty)
  }
  for (const [productId, quantity] of quantities) {
    const product = context.products.find((candidate) => candidate.id === productId)
    if (!product || !Number.isSafeInteger(quantity) || quantity > (release ? product.reserved : product.sellable)) {
      throw new ApiError('CONFLICT', apiErrorCopy.customerQuoteConflict)
    }
  }
}

/**
 * Reserves every line of a newly created order. Callers must validate all lines
 * before invoking this function; it intentionally has no partial-reservation path.
 */
export function reserveOrderLines(
  context: MockContext,
  order: OnlineOrder,
  actor: string,
  note: string,
) {
  validateReservation(context, order, false)
  for (const line of order.items) {
    const index = context.products.findIndex((product) => product.id === line.productId)
    if (index === -1) throw new Error(`Missing product ${line.productId} during reservation`)
    const updated = recomputeSellable({
      ...context.products[index],
      reserved: context.products[index].reserved + line.qty,
    })
    context.products[index] = updated
    context.stockLedger.unshift({
      id: `LDG-${105 + context.stockLedger.length + 1}`,
      time: context.nowLabel(),
      productId: updated.id,
      sku: updated.sku,
      productName: updated.name,
      unit: updated.unit,
      type: 'ORDER_RESERVATION',
      deltaPhysical: 0,
      deltaReserved: line.qty,
      physicalAfter: updated.physical,
      reservedAfter: updated.reserved,
      sellableAfter: updated.sellable,
      referenceId: order.id,
      actor,
      note,
    })
  }
}

/**
 * Releases the remaining reservation for an order exactly once. Callers own the
 * state transition (NEW -> CANCELLED) and must not call this twice for the same
 * order. Physical stock is never changed here.
 */
export function releaseOrderReservation(
  context: MockContext,
  order: OnlineOrder,
  actor: string,
  note: string,
) {
  validateReservation(context, order, true)
  for (const line of order.items) {
    const index = context.products.findIndex((product) => product.id === line.productId)
    const updated = recomputeSellable({
      ...context.products[index],
      reserved: context.products[index].reserved - line.qty,
    })
    context.products[index] = updated
    context.stockLedger.unshift({
      id: `LDG-${105 + context.stockLedger.length + 1}`,
      time: context.nowLabel(),
      productId: updated.id,
      sku: updated.sku,
      productName: updated.name,
      unit: updated.unit,
      type: 'RELEASE_RESERVATION',
      deltaPhysical: 0,
      deltaReserved: -line.qty,
      physicalAfter: updated.physical,
      reservedAfter: updated.reserved,
      sellableAfter: updated.sellable,
      referenceId: order.id,
      actor,
      note,
    })
  }
}
