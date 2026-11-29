import { apiErrorCopy } from '../../copy/apiErrors'
import { ApiError } from '../contracts'
import type { CandidateApi, OnlineOrder } from '../contracts'

import type { MockContext } from './context'
import { recomputeSellable } from './helpers'

export function createOrdersApi(context: MockContext): Pick<CandidateApi, 'orders' | 'startOrderPreparation' | 'markOrderReady' | 'cancelOnlineOrder'> {
  const {
    products,
    onlineOrders,
    state,
    stockLedger,
    requireStore,
    isPrimaryFixture,
    nowLabel,
    computeUnpaidOrdersStats,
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
      const unpaid = computeUnpaidOrdersStats()
      const completed = onlineOrders.filter((o) => o.status === 'COMPLETED' && o.paymentStatus === 'Lunas')
      return structuredClone({
        store,
        orders: onlineOrders,
        activeShiftId: state.activeShift?.id ?? null,
        activeShiftCashier: state.activeShift?.cashierName,
        summary: {
          totalCount: onlineOrders.length,
          newCount: onlineOrders.filter((o) => o.status === 'NEW').length,
          preparingCount: onlineOrders.filter((o) => o.status === 'PREPARING').length,
          readyCount: onlineOrders.filter((o) => o.status === 'READY').length,
          completedCount: completed.length,
          unpaidCount: unpaid.count,
          unpaidTotal: unpaid.total,
          completedPaidTotal: completed.reduce((sum, o) => sum + o.totalAmount, 0),
        },
      })
    },

    startOrderPreparation(session, scope, orderId) {
      requireStore(session, scope, ['operations', 'admin'])
      const idx = onlineOrders.findIndex((o) => o.id === orderId)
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
      const idx = onlineOrders.findIndex((o) => o.id === values.orderId)
      if (idx === -1) throw new ApiError('NOT_FOUND', apiErrorCopy.orderNotFound)
      const order = onlineOrders[idx]
      if (order.status !== 'PREPARING') throw new ApiError('CONFLICT', apiErrorCopy.orderCannotReady)
      const locker = values.locker.trim()
      if (!locker) throw new ApiError('VALIDATION_ERROR', apiErrorCopy.lockerRequired)
      const codeNum = 4822 + onlineOrders.filter((o) => Boolean(o.pickupCode)).length
      const pickupCode = order.pickupCode ?? `AMB-${codeNum}`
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
      const idx = onlineOrders.findIndex((o) => o.id === values.orderId)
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

      // Release reserved stock ONCE
      for (const line of order.items) {
        const pIdx = products.findIndex((p) => p.id === line.productId)
        if (pIdx !== -1) {
          const updatedProduct = recomputeSellable({
            ...products[pIdx],
            reserved: Math.max(0, products[pIdx].reserved - line.qty),
          })
          products[pIdx] = updatedProduct
          stockLedger.unshift({
            id: `LDG-${105 + stockLedger.length + 1}`,
            time: nowLabel(),
            productId: updatedProduct.id,
            sku: updatedProduct.sku,
            productName: updatedProduct.name,
            unit: updatedProduct.unit,
            type: 'RELEASE_RESERVATION',
            deltaPhysical: 0,
            deltaReserved: -line.qty,
            physicalAfter: updatedProduct.physical,
            reservedAfter: updatedProduct.reserved,
            sellableAfter: updatedProduct.sellable,
            referenceId: order.id,
            actor: session.name,
            note: `Pelepasan reservasi pembatalan pesanan: ${reason}`,
          })
        }
      }

      const updated: OnlineOrder = {
        ...order,
        status: 'CANCELLED',
        timeline: [
          ...order.timeline,
          { id: `${order.id}-cancel`, title: 'Pesanan dibatalkan', detail: `${session.name} melepas reservasi stok 1× (${reason}).`, time: nowLabel() },
        ],
      }
      onlineOrders[idx] = updated
      return structuredClone(updated)
    },
  }
}
