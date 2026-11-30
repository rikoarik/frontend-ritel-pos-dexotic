import { apiErrorCopy } from '../../copy/apiErrors'
import { ApiError } from '../contracts'
import type { CandidateApi, OrderItemSnapshot, PosSale, Session, StoreScope } from '../contracts'

import type { MockContext } from './context'
import { orderStoreId, recomputeSellable, stableStringify } from './helpers'
import { assertPickupCode } from './pickup'

function scopedKey(session: Session, scope: StoreScope, operation: 'direct' | 'pickup', key: string) {
  if (!key.trim()) throw new ApiError('VALIDATION_ERROR', apiErrorCopy.customerIdempotencyConflict)
  return stableStringify([scope.organizationId, scope.storeId, session.id, operation, key])
}

export function createSalesApi(context: MockContext): Pick<CandidateApi, 'completePosDirectSale' | 'checkPosTransactionStatus' | 'settlePickupOrder'> {
  const {
    products,
    onlineOrders,
    state,
    posSales,
    stockLedger,
    posDirectByIdempotencyKey,
    posPickupByIdempotencyKey,
    requireStore,
    isPrimaryFixture,
    nowLabel,
    nextReceiptId,
  } = context
  return {
    completePosDirectSale(session, scope, values) {
      requireStore(session, scope, ['cashier', 'admin'])
      if (!isPrimaryFixture(scope)) throw new ApiError('FORBIDDEN', apiErrorCopy.saleStoreNotReady)
      const key = scopedKey(session, scope, 'direct', values.idempotencyKey)
      const quantities = new Map<string, number>()
      for (const line of values.items) {
        if (!Number.isSafeInteger(line.qty) || line.qty <= 0) {
          throw new ApiError('VALIDATION_ERROR', apiErrorCopy.invalidProductQuantity(line.productId))
        }
        quantities.set(line.productId, (quantities.get(line.productId) ?? 0) + line.qty)
      }
      const items = [...quantities].sort(([a], [b]) => a.localeCompare(b)).map(([productId, qty]) => ({ productId, qty }))
      const requestHash = stableStringify({
        customerId: values.customerId,
        customerName: values.customerName.trim(),
        memberId: values.memberId,
        items,
        cashTendered: values.cashTendered,
      })
      const existingKey = posDirectByIdempotencyKey.get(key)
      if (existingKey) {
        if (existingKey.hash !== requestHash) throw new ApiError('IDEMPOTENCY_CONFLICT', apiErrorCopy.customerIdempotencyConflict)
        const existing = posSales.find((sale) => sale.id === existingKey.orderId)
        if (existing) return structuredClone(existing)
      }
      if (!state.activeShift) throw new ApiError('CONFLICT', apiErrorCopy.saleShiftRequired)

      if (!values.items.length) throw new ApiError('VALIDATION_ERROR', apiErrorCopy.emptyCart)

      const snapshots: OrderItemSnapshot[] = []
      for (const line of items) {
        const product = products.find((p) => p.id === line.productId)
        if (!product) throw new ApiError('NOT_FOUND', apiErrorCopy.productNotFound)
        if (!Number.isSafeInteger(line.qty) || line.qty <= 0) {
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
      if (!Number.isSafeInteger(totalAmount) || !Number.isSafeInteger(values.cashTendered) || values.cashTendered < totalAmount) {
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
      posDirectByIdempotencyKey.set(key, { hash: requestHash, orderId: sale.id })

      if (values.simulateNetworkDrop) {
        throw new ApiError(
          'NETWORK_UNCERTAIN',
          apiErrorCopy.paymentUncertain,
          { idempotencyKey: values.idempotencyKey },
        )
      }

      return structuredClone(sale)
    },

    checkPosTransactionStatus(session, scope, idempotencyKey, operation) {
      requireStore(session, scope, ['cashier', 'admin'])
      if (!isPrimaryFixture(scope)) return null
      const direct = operation !== 'pickup'
        ? posDirectByIdempotencyKey.get(scopedKey(session, scope, 'direct', idempotencyKey))
        : undefined
      const pickup = operation !== 'direct'
        ? posPickupByIdempotencyKey.get(scopedKey(session, scope, 'pickup', idempotencyKey))
        : undefined
      // Legacy callers may omit the discriminator. Fail closed only when their
      // raw key is ambiguous; explicit callers recover their operation's receipt.
      if (direct && pickup) throw new ApiError('IDEMPOTENCY_CONFLICT', apiErrorCopy.customerIdempotencyConflict)
      const record = direct ?? pickup
      const found = record ? posSales.find((sale) => sale.id === record.orderId) : undefined
      return found ? structuredClone(found) : null
    },

    settlePickupOrder(session, scope, values) {
      requireStore(session, scope, ['cashier', 'admin'])
      if (!isPrimaryFixture(scope)) throw new ApiError('FORBIDDEN', apiErrorCopy.pickupStoreNotReady)
      if (!values.pickupCode.trim()) throw new ApiError('VALIDATION_ERROR', apiErrorCopy.pickupCodeRequired)

      const key = scopedKey(session, scope, 'pickup', values.idempotencyKey)
      const requestHash = stableStringify({ orderId: values.orderId, pickupCode: values.pickupCode.trim(), cashTendered: values.cashTendered })
      const existingKey = posPickupByIdempotencyKey.get(key)
      if (existingKey) {
        if (existingKey.hash !== requestHash) throw new ApiError('IDEMPOTENCY_CONFLICT', apiErrorCopy.customerIdempotencyConflict)
        const existing = posSales.find((sale) => sale.id === existingKey.orderId)
        if (existing) return structuredClone(existing)
      }
      if (!state.activeShift) throw new ApiError('CONFLICT', apiErrorCopy.pickupShiftRequired)

      const orderIdx = onlineOrders.findIndex((o) => o.id === values.orderId && orderStoreId(o) === scope.storeId)
      if (orderIdx === -1) throw new ApiError('NOT_FOUND', apiErrorCopy.pickupOrderNotFound)
      const order = onlineOrders[orderIdx]
      if (order.status === 'COMPLETED' || order.paymentStatus === 'Lunas' || posSales.some((sale) => sale.orderId === order.id)) {
        throw new ApiError('CONFLICT', apiErrorCopy.pickupAlreadyPaid(order.id, order.receiptId))
      }
      if (order.status !== 'READY') {
        throw new ApiError('CONFLICT', apiErrorCopy.pickupNotReady(order.id))
      }
      if (!Number.isSafeInteger(values.cashTendered) || values.cashTendered < order.totalAmount) {
        throw new ApiError('VALIDATION_ERROR', apiErrorCopy.insufficientPickupCash)
      }
      assertPickupCode(context, order, values.pickupCode)

      // Validate the complete reservation before any stock, ledger, cash or receipt write.
      const quantities = new Map<string, number>()
      for (const line of order.items) {
        quantities.set(line.productId, (quantities.get(line.productId) ?? 0) + line.qty)
      }
      for (const [productId, qty] of quantities) {
        const product = products.find((candidate) => candidate.id === productId)
        if (!product || !Number.isSafeInteger(qty) || qty <= 0 || product.physical < qty || product.reserved < qty) {
          throw new ApiError('CONFLICT', product
            ? apiErrorCopy.insufficientStock(product.name, product.sellable, product.unit, product.reserved)
            : apiErrorCopy.productNotFound)
        }
      }

      const receiptId = nextReceiptId()
      const sale: PosSale = {
        id: receiptId,
        shiftId: state.activeShift.id,
        channel: 'Ambil Pesanan',
        orderId: order.id,
        customerName: order.customerName,
        memberId: order.memberId,
        items: structuredClone(order.items),
        totalAmount: order.totalAmount,
        cashTendered: values.cashTendered,
        changeAmount: values.cashTendered - order.totalAmount,
        completedAt: nowLabel(),
        cashierName: session.name,
        idempotencyKey: values.idempotencyKey,
      }

      // Deduct physical AND release reserved once
      for (const [productId, qty] of quantities) {
        const idx = products.findIndex((p) => p.id === productId)
        const updated = recomputeSellable({
          ...products[idx],
          physical: products[idx].physical - qty,
          reserved: products[idx].reserved - qty,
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
          deltaPhysical: -qty,
          deltaReserved: -qty,
          physicalAfter: updated.physical,
          reservedAfter: updated.reserved,
          sellableAfter: updated.sellable,
          referenceId: `${order.id} / ${receiptId}`,
          actor: session.name,
          note: `Pelunasan tunai pickup pesanan ${order.id}.`,
        })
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
      posPickupByIdempotencyKey.set(key, { hash: requestHash, orderId: sale.id })
      context.pickupAttempts.delete(order.id)
      return structuredClone(sale)
    },
  }
}
