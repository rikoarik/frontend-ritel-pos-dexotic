import { apiErrorCopy } from '../../copy/apiErrors'
import { ApiError } from '../contracts'
import type { CandidateApi, OrderItemSnapshot, PosSale } from '../contracts'

import type { MockContext } from './context'
import { recomputeSellable } from './helpers'

export function createSalesApi(context: MockContext): Pick<CandidateApi, 'completePosDirectSale' | 'checkPosTransactionStatus' | 'settlePickupOrder'> {
  const {
    products,
    onlineOrders,
    state,
    posSales,
    stockLedger,
    salesByIdempotencyKey,
    requireStore,
    isPrimaryFixture,
    nowLabel,
    nextReceiptId,
  } = context
  return {
    completePosDirectSale(session, scope, values) {
      requireStore(session, scope, ['cashier', 'admin'])
      if (!isPrimaryFixture(scope)) throw new ApiError('FORBIDDEN', apiErrorCopy.saleStoreNotReady)
      if (!state.activeShift) throw new ApiError('CONFLICT', apiErrorCopy.saleShiftRequired)

      const existing = salesByIdempotencyKey.get(values.idempotencyKey)
      if (existing) return structuredClone(existing)

      if (!values.items.length) throw new ApiError('VALIDATION_ERROR', apiErrorCopy.emptyCart)

      const snapshots: OrderItemSnapshot[] = []
      for (const line of values.items) {
        const product = products.find((p) => p.id === line.productId)
        if (!product) throw new ApiError('NOT_FOUND', apiErrorCopy.productNotFound)
        if (!Number.isInteger(line.qty) || line.qty <= 0) {
          throw new ApiError('VALIDATION_ERROR', apiErrorCopy.invalidProductQuantity(product.name))
        }
        if (line.qty > product.sellable) {
          throw new ApiError(
            'CONFLICT',
            apiErrorCopy.insufficientStock(product.name, product.sellable, product.unit, product.reserved),
            { productId: product.id, maxSellable: product.sellable },
          )
        }
        snapshots.push({
          productId: product.id,
          sku: product.sku,
          name: product.name,
          unit: product.unit,
          qty: line.qty,
          unitPrice: product.price,
          subtotal: product.price * line.qty,
        })
      }

      const totalAmount = snapshots.reduce((sum, item) => sum + item.subtotal, 0)
      if (!Number.isInteger(values.cashTendered) || values.cashTendered < totalAmount) {
        throw new ApiError('VALIDATION_ERROR', apiErrorCopy.insufficientCash)
      }

      const receiptId = nextReceiptId()
      const sale: PosSale = {
        id: receiptId,
        shiftId: state.activeShift.id,
        channel: 'Penjualan Langsung',
        customerName: values.customerName.trim() || 'Pembeli Anonim',
        memberId: values.memberId,
        items: snapshots,
        totalAmount,
        cashTendered: values.cashTendered,
        changeAmount: values.cashTendered - totalAmount,
        completedAt: nowLabel(),
        cashierName: session.name,
        idempotencyKey: values.idempotencyKey,
      }

      // Deduct physical stock once & append read-only ledger entries
      for (const line of snapshots) {
        const idx = products.findIndex((p) => p.id === line.productId)
        const updated = recomputeSellable({ ...products[idx], physical: products[idx].physical - line.qty, hasLedger: true })
        products[idx] = updated
        stockLedger.unshift({
          id: `LDG-${105 + stockLedger.length + 1}`,
          time: nowLabel(),
          productId: updated.id,
          sku: updated.sku,
          productName: updated.name,
          unit: updated.unit,
          type: 'POS_SALE',
          deltaPhysical: -line.qty,
          deltaReserved: 0,
          physicalAfter: updated.physical,
          reservedAfter: updated.reserved,
          sellableAfter: updated.sellable,
          referenceId: receiptId,
          actor: session.name,
          note: `Penjualan tunai langsung di Shift #${state.activeShift.id}.`,
        })
      }

      state.activeShift = {
        ...state.activeShift,
        directSalesCount: state.activeShift.directSalesCount + 1,
        directSalesTotal: state.activeShift.directSalesTotal + totalAmount,
        paidCount: state.activeShift.paidCount + 1,
        paidTotal: state.activeShift.paidTotal + totalAmount,
        expectedCash: state.activeShift.expectedCash + totalAmount,
      }

      posSales.unshift(sale)
      salesByIdempotencyKey.set(values.idempotencyKey, sale)

      if (values.simulateNetworkDrop) {
        throw new ApiError(
          'NETWORK_UNCERTAIN',
          apiErrorCopy.paymentUncertain,
          { idempotencyKey: values.idempotencyKey },
        )
      }

      return structuredClone(sale)
    },

    checkPosTransactionStatus(session, scope, idempotencyKey) {
      requireStore(session, scope, ['cashier', 'admin'])
      if (!isPrimaryFixture(scope)) return null
      const found = salesByIdempotencyKey.get(idempotencyKey)
      return found ? structuredClone(found) : null
    },

    settlePickupOrder(session, scope, values) {
      requireStore(session, scope, ['cashier', 'admin'])
      if (!isPrimaryFixture(scope)) throw new ApiError('FORBIDDEN', apiErrorCopy.pickupStoreNotReady)
      if (!state.activeShift) throw new ApiError('CONFLICT', apiErrorCopy.pickupShiftRequired)

      const existing = salesByIdempotencyKey.get(values.idempotencyKey)
      if (existing) return structuredClone(existing)

      const orderIdx = onlineOrders.findIndex((o) => o.id === values.orderId)
      if (orderIdx === -1) throw new ApiError('NOT_FOUND', apiErrorCopy.pickupOrderNotFound)
      const order = onlineOrders[orderIdx]
      if (order.status === 'COMPLETED' || order.paymentStatus === 'Lunas') {
        throw new ApiError('CONFLICT', apiErrorCopy.pickupAlreadyPaid(order.id, order.receiptId))
      }
      if (order.status !== 'READY') {
        throw new ApiError('CONFLICT', apiErrorCopy.pickupNotReady(order.id))
      }
      if (!Number.isInteger(values.cashTendered) || values.cashTendered < order.totalAmount) {
        throw new ApiError('VALIDATION_ERROR', apiErrorCopy.insufficientPickupCash)
      }

      const receiptId = nextReceiptId()
      const sale: PosSale = {
        id: receiptId,
        shiftId: state.activeShift.id,
        channel: 'Ambil Pesanan',
        orderId: order.id,
        customerName: order.customerName,
        memberId: order.memberId,
        items: order.items,
        totalAmount: order.totalAmount,
        cashTendered: values.cashTendered,
        changeAmount: values.cashTendered - order.totalAmount,
        completedAt: nowLabel(),
        cashierName: session.name,
        idempotencyKey: values.idempotencyKey,
      }

      // Deduct physical AND release reserved once
      for (const line of order.items) {
        const idx = products.findIndex((p) => p.id === line.productId)
        if (idx !== -1) {
          const updated = recomputeSellable({
            ...products[idx],
            physical: Math.max(0, products[idx].physical - line.qty),
            reserved: Math.max(0, products[idx].reserved - line.qty),
            hasLedger: true,
          })
          products[idx] = updated
          stockLedger.unshift({
            id: `LDG-${105 + stockLedger.length + 1}`,
            time: nowLabel(),
            productId: updated.id,
            sku: updated.sku,
            productName: updated.name,
            unit: updated.unit,
            type: 'PICKUP_SETTLEMENT',
            deltaPhysical: -line.qty,
            deltaReserved: -line.qty,
            physicalAfter: updated.physical,
            reservedAfter: updated.reserved,
            sellableAfter: updated.sellable,
            referenceId: `${order.id} / ${receiptId}`,
            actor: session.name,
            note: `Pelunasan tunai pickup kode ${order.pickupCode ?? '—'}.`,
          })
        }
      }

      onlineOrders[orderIdx] = {
        ...order,
        status: 'COMPLETED',
        paymentStatus: 'Lunas',
        receiptId,
        timeline: [
          ...order.timeline,
          { id: `${order.id}-done`, title: 'Selesai · Lunas Tunai', detail: `Diselesaikan di kasir Shift #${state.activeShift.id} · Struk ${receiptId}.`, time: nowLabel() },
        ],
      }

      state.activeShift = {
        ...state.activeShift,
        pickupSalesCount: state.activeShift.pickupSalesCount + 1,
        pickupSalesTotal: state.activeShift.pickupSalesTotal + order.totalAmount,
        paidCount: state.activeShift.paidCount + 1,
        paidTotal: state.activeShift.paidTotal + order.totalAmount,
        expectedCash: state.activeShift.expectedCash + order.totalAmount,
      }

      posSales.unshift(sale)
      salesByIdempotencyKey.set(values.idempotencyKey, sale)
      return structuredClone(sale)
    },
  }
}
