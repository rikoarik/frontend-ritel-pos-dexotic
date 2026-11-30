import { apiErrorCopy } from '../../copy/apiErrors'
import { ApiError } from '../contracts'
import type { CandidateApi, OnlineOrder } from '../contracts'

import type { MockContext } from './context'
import { orderStoreId } from './helpers'
import { nextPickupCode } from './pickup'
import { releaseOrderReservation } from './reservations'

export function createOrdersApi(context: MockContext): Pick<CandidateApi, 'orders' | 'startOrderPreparation' | 'markOrderReady' | 'cancelOnlineOrder'> {
  const {
    onlineOrders,
    state,
    requireStore,
    isPrimaryFixture,
    nowLabel,
  } = context
  return {
    orders(session, scope) {
      const store = requireStore(session, scope, ['operations', 'cashier', 'admin'])
      if (!isPrimaryFixture(scope)) {
        return structuredClone({
          store,
          orders: [],
          activeShiftId: null,
          summary: { totalCount: 0, newCount: 0, preparingCount: 0, readyCount: 0, completedCount: 0, unpaidCount: 0, unpaidTotal: 0, completedPaidTotal: 0 },
        })
      }
      const storeOrders = onlineOrders.filter((order) => orderStoreId(order) === scope.storeId)
      const unpaidOrders = storeOrders.filter(
        (order) => order.paymentStatus === 'Belum Lunas' && order.status !== 'CANCELLED' && order.status !== 'EXPIRED',
      )
      const completed = storeOrders.filter((o) => o.status === 'COMPLETED' && o.paymentStatus === 'Lunas')
      return structuredClone({
        store,
        orders: storeOrders,
        activeShiftId: state.activeShift?.id ?? null,
        activeShiftCashier: state.activeShift?.cashierName,
        summary: {
          totalCount: storeOrders.length,
          newCount: storeOrders.filter((o) => o.status === 'NEW').length,
          preparingCount: storeOrders.filter((o) => o.status === 'PREPARING').length,
          readyCount: storeOrders.filter((o) => o.status === 'READY').length,
          completedCount: completed.length,
          unpaidCount: unpaidOrders.length,
          unpaidTotal: unpaidOrders.reduce((sum, order) => sum + order.totalAmount, 0),
          completedPaidTotal: completed.reduce((sum, o) => sum + o.totalAmount, 0),
        },
      })
    },

    startOrderPreparation(session, scope, orderId) {
      requireStore(session, scope, ['operations', 'admin'])
      const idx = onlineOrders.findIndex((o) => o.id === orderId && orderStoreId(o) === scope.storeId)
      if (idx === -1) throw new ApiError('NOT_FOUND', apiErrorCopy.orderNotFound)
      const order = onlineOrders[idx]
      if (order.status !== 'NEW') throw new ApiError('CONFLICT', apiErrorCopy.orderCannotPrepare)
      const updated: OnlineOrder = {
        ...order,
        status: 'PREPARING',
        timeline: [
          ...order.timeline,
          { id: `${order.id}-prep`, title: 'Mulai disiapkan', detail: `${session.name} memeriksa item pesanan (stok fisik belum dipotong).`, time: nowLabel() },
        ],
      }
      onlineOrders[idx] = updated
      return structuredClone(updated)
    },

    markOrderReady(session, scope, values) {
      requireStore(session, scope, ['operations', 'admin'])
      const idx = onlineOrders.findIndex((o) => o.id === values.orderId && orderStoreId(o) === scope.storeId)
      if (idx === -1) throw new ApiError('NOT_FOUND', apiErrorCopy.orderNotFound)
      const order = onlineOrders[idx]
      if (order.status !== 'PREPARING') throw new ApiError('CONFLICT', apiErrorCopy.orderCannotReady)
      const locker = values.locker.trim()
      if (!locker) throw new ApiError('VALIDATION_ERROR', apiErrorCopy.lockerRequired)
      const pickupCode = order.pickupCode ?? nextPickupCode(context, scope.storeId)
      const updated: OnlineOrder = {
        ...order,
        status: 'READY',
        pickupCode,
        locker,
        shortageSku: undefined,
        shortageAvailable: undefined,
        timeline: [
          ...order.timeline,
          { id: `${order.id}-ready`, title: `Siap diambil di ${locker}`, detail: `Kode ambil ${pickupCode} diterbitkan · tetap Belum Lunas sampai pelunasan kasir.`, time: nowLabel() },
        ],
      }
      onlineOrders[idx] = updated
      return structuredClone(updated)
    },

    cancelOnlineOrder(session, scope, values) {
      requireStore(session, scope, ['operations', 'admin'])
      const idx = onlineOrders.findIndex((o) => o.id === values.orderId && orderStoreId(o) === scope.storeId)
      if (idx === -1) throw new ApiError('NOT_FOUND', apiErrorCopy.orderNotFound)
      const order = onlineOrders[idx]
      if (order.status === 'COMPLETED') {
        throw new ApiError('CONFLICT', apiErrorCopy.paidOrderCannotCancel)
      }
      if (order.status !== 'NEW') {
        throw new ApiError('FORBIDDEN', apiErrorCopy.cancelPolicyPending)
      }
      const reason = values.reason.trim()
      if (!reason) throw new ApiError('VALIDATION_ERROR', apiErrorCopy.cancelReasonRequired)

      // Release reserved stock ONCE through the shared reservation invariant.
      releaseOrderReservation(
        context,
        order,
        session.name,
        `Pelepasan reservasi pembatalan pesanan: ${reason}`,
      )

      const updated: OnlineOrder = {
        ...order,
        status: 'CANCELLED',
        pickupCode: undefined,
        timeline: [
          ...order.timeline,
          { id: `${order.id}-cancel`, title: 'Pesanan dibatalkan', detail: `${session.name} melepas reservasi stok 1× (${reason}).`, time: nowLabel() },
        ],
      }
      onlineOrders[idx] = updated
      context.pickupAttempts.delete(order.id)
      return structuredClone(updated)
    },
  }
}
