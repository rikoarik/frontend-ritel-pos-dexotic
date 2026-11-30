import { apiErrorCopy } from '../../copy/apiErrors'
import { ApiError } from '../contracts'
import type {
  CheckoutQuote,
  CheckoutQuoteLine,
  CustomerApi,
  CustomerCartLineInput,
  CustomerCartLineView,
  CustomerCartMergeRequest,
  CustomerCartView,
  CustomerCreateOrderRequest,
  CustomerOrderItemView,
  CustomerOrderView,
  OnlineOrder,
  OnlineOrderStatus,
  OrderItemSnapshot,
  QuoteConflictLine,
} from '../contracts'
import { primaryStore, stores } from '../fixtures'
import { QUOTE_VALIDITY_MS } from './context'
import type { MockContext, QuoteRecord } from './context'
import { maskPhone, orderStoreId, stableStringify } from './helpers'
import { releaseOrderReservation, reserveOrderLines } from './reservations'

const statusLabels: Record<OnlineOrderStatus, string> = {
  NEW: 'Pesanan Masuk',
  PREPARING: 'Sedang Disiapkan',
  READY: 'Siap Diambil',
  COMPLETED: 'Selesai',
  CANCELLED: 'Dibatalkan',
  EXPIRED: 'Kedaluwarsa',
}

export function createCustomerCommerceApi(context: MockContext): Pick<CustomerApi,
  | 'customerCart'
  | 'customerSetCart'
  | 'customerClearCart'
  | 'customerMergeCart'
  | 'customerQuote'
  | 'customerCreateOrder'
  | 'customerOrderStatus'
  | 'customerOrders'
  | 'customerOrder'
  | 'customerCancelOrder'
> {
  const {
    products,
    onlineOrders,
    posSales,
    customerCarts,
    checkoutQuotes,
    customerCreateKeys,
    customerCancelKeys,
    pickupAttempts,
    now,
    nowLabel,
    nextOrderId,
    nextQuoteId,
    requireCustomer,
  } = context

  function storeById(storeId: string) {
    return stores.find((store) => store.id === storeId)
  }

  function assertOpenStore(storeId: string) {
    const store = storeById(storeId)
    if (!store) throw new ApiError('NOT_FOUND', apiErrorCopy.customerStoreNotFound)
    if (store.publication !== 'Publik') throw new ApiError('CONFLICT', apiErrorCopy.customerStoreClosed)
    return store
  }

  function productById(productId: string) {
    return products.find((product) => product.id === productId)
  }

  function cartFor(customerId: string, storeId: string) {
    const byStore = customerCarts.get(customerId)
    return byStore?.get(storeId)?.lines ?? []
  }

  function writeCart(customerId: string, storeId: string, lines: readonly CustomerCartLineInput[]) {
    const byStore = customerCarts.get(customerId) ?? new Map()
    byStore.set(storeId, { storeId, lines: lines.map((line) => ({ ...line })), updatedAt: now() })
    customerCarts.set(customerId, byStore)
  }

  function cartView(customerId: string, storeId: string): CustomerCartView {
    const store = storeById(storeId)
    if (!store) throw new ApiError('NOT_FOUND', apiErrorCopy.customerStoreNotFound)
    const lines: CustomerCartLineView[] = []
    for (const line of cartFor(customerId, storeId)) {
      const product = productById(line.productId)
      if (!product) throw new ApiError('CART_CONFLICT', apiErrorCopy.customerCartProductUnavailable(line.productId))
      lines.push({
        productId: product.id,
        name: product.name,
        unit: product.unit,
        unitPrice: product.price,
        quantity: line.quantity,
        subtotal: product.price * line.quantity,
        maxQuantity: product.sellable,
        availability: product.sellable <= 0 ? 'out' : product.sellable <= 5 ? 'low' : 'available',
      })
    }
    return { storeId, storeName: store.name, lines, updatedAt: now() }
  }

  function validateCartLine(line: CustomerCartLineInput, storeId: string) {
    if (!Number.isInteger(line.quantity) || line.quantity <= 0) {
      throw new ApiError('VALIDATION_ERROR', apiErrorCopy.invalidProductQuantity(line.productId))
    }
    const product = productById(line.productId)
    if (!product || !product.published || storeId !== primaryStore.id) {
      throw new ApiError('CART_CONFLICT', apiErrorCopy.customerCartProductUnavailable(line.productId), { storeId, productId: line.productId })
    }
    if (line.quantity > product.sellable) {
      throw new ApiError('CART_CONFLICT', apiErrorCopy.customerCartLimit(product.name, product.sellable, product.unit), {
        storeId,
        conflicts: [{
          productId: product.id,
          name: product.name,
          requestedQuantity: line.quantity,
          maxQuantity: product.sellable,
          unit: product.unit,
          message: apiErrorCopy.customerCartLimit(product.name, product.sellable, product.unit),
        }],
      })
    }
    return product
  }

  function uniqueLines(lines: readonly CustomerCartLineInput[]) {
    const seen = new Map<string, CustomerCartLineInput>()
    for (const line of lines) {
      if (!Number.isSafeInteger(line.quantity) || line.quantity <= 0) {
        throw new ApiError('VALIDATION_ERROR', apiErrorCopy.invalidProductQuantity(line.productId))
      }
      const current = seen.get(line.productId)
      const quantity = (current?.quantity ?? 0) + line.quantity
      if (!Number.isSafeInteger(quantity)) throw new ApiError('VALIDATION_ERROR', apiErrorCopy.invalidProductQuantity(line.productId))
      seen.set(line.productId, { productId: line.productId, quantity })
    }
    return [...seen.values()]
  }

  function quoteLineConflict(
    product: (typeof products)[number] | undefined,
    line: { productId: string; quantity: number; expectedUnitPrice: number },
    reason: QuoteConflictLine['reason'],
    message: string,
  ): QuoteConflictLine {
    return {
      productId: product?.id ?? line.productId,
      name: product?.name ?? line.productId,
      reason,
      requestedQuantity: line.quantity,
      expectedUnitPrice: line.expectedUnitPrice,
      currentUnitPrice: product?.price,
      maxQuantity: product?.sellable,
      message,
    }
  }

  function toOrderView(order: OnlineOrder): CustomerOrderView {
    const store = storeById(orderStoreId(order))
    const sale = posSales.find((candidate) => candidate.orderId === order.id)
    const items: CustomerOrderItemView[] = order.items.map((item) => ({
      name: item.name,
      quantity: item.qty,
      unit: item.unit,
      unitPrice: item.unitPrice,
      subtotal: item.subtotal,
    }))
    const cancelBlockedReason = order.status === 'COMPLETED'
      ? apiErrorCopy.customerOrderCancelPaid
      : order.status === 'CANCELLED'
        ? apiErrorCopy.customerOrderCancelAlready
        : order.status === 'EXPIRED'
          ? apiErrorCopy.customerOrderCancelReasonPending
          : order.status === 'NEW'
            ? undefined
            : apiErrorCopy.customerOrderCancelReasonPending
    return {
      id: order.id,
      storeId: orderStoreId(order),
      storeName: store?.name ?? orderStoreId(order),
      status: order.status,
      statusLabel: statusLabels[order.status],
      paymentStatus: order.paymentStatus,
      total: order.totalAmount,
      createdAt: order.createdAt,
      pickupCode: order.pickupCode,
      locker: order.locker,
      pickupDeadline: order.pickupDeadline,
      receiptId: order.receiptId,
      cashTendered: sale?.cashTendered,
      change: sale?.changeAmount,
      items,
      // Staff-authored titles/details can contain internal stock, actor and cash notes.
      timeline: order.timeline.map((entry, index) => ({
        id: entry.id,
        title: index === 0 ? apiErrorCopy.customerTimelineCreated : index === order.timeline.length - 1 ? statusLabels[order.status] : apiErrorCopy.customerTimelineUpdated,
        time: entry.time,
      })),
      canCancel: order.status === 'NEW',
      cancelBlockedReason,
    }
  }

  function ownedOrder(customerId: string, orderId: string) {
    const order = onlineOrders.find((candidate) => candidate.id === orderId && candidate.customerId === customerId)
    if (!order) throw new ApiError('NOT_FOUND', apiErrorCopy.customerOrderNotFound)
    return order
  }

  function idempotencyIdentity(customerId: string, storeId: string, operation: 'create' | 'cancel', key: string) {
    return stableStringify({ customerId, storeId, operation, key })
  }

  return {
    customerCart(session, storeId) {
      const account = requireCustomer(session)
      return cartView(account.id, storeId)
    },

    customerSetCart(session, storeId, lines) {
      const account = requireCustomer(session)
      assertOpenStore(storeId)
      const unique = uniqueLines(lines)
      for (const line of unique) validateCartLine(line, storeId)
      writeCart(account.id, storeId, unique)
      return cartView(account.id, storeId)
    },

    customerClearCart(session, storeId) {
      const account = requireCustomer(session)
      writeCart(account.id, storeId, [])
      return cartView(account.id, storeId)
    },

    customerMergeCart(session, request: CustomerCartMergeRequest) {
      const account = requireCustomer(session)
      assertOpenStore(request.storeId)
      const guest = uniqueLines(request.guestLines)
      const existing = new Map(cartFor(account.id, request.storeId).map((line) => [line.productId, line.quantity]))
      const merged = new Map<string, number>()
      for (const line of guest) merged.set(line.productId, line.quantity)
      for (const [productId, accountQuantity] of existing) {
        const guestQuantity = merged.get(productId)
        if (guestQuantity === undefined) {
          merged.set(productId, accountQuantity)
          continue
        }
        const strategy = request.resolutions[productId]
        if (!strategy || !['sum', 'guest', 'account'].includes(strategy)) {
          throw new ApiError('VALIDATION_ERROR', apiErrorCopy.customerMergeChoiceRequired)
        }
        merged.set(productId, strategy === 'guest' ? guestQuantity : strategy === 'account' ? accountQuantity : guestQuantity + accountQuantity)
      }
      const lines = [...merged].map(([productId, quantity]) => ({ productId, quantity }))
      const conflicts: QuoteConflictLine[] = []
      for (const line of lines) {
        const product = productById(line.productId)
        if (!product || !product.published || request.storeId !== primaryStore.id) {
          conflicts.push(quoteLineConflict(product, { ...line, expectedUnitPrice: 0 }, 'PRODUCT_UNAVAILABLE', apiErrorCopy.customerCartProductUnavailable(line.productId)))
          continue
        }
        if (!Number.isInteger(line.quantity) || line.quantity <= 0) {
          conflicts.push(quoteLineConflict(product, { ...line, expectedUnitPrice: product.price }, 'QUANTITY_INVALID', apiErrorCopy.invalidProductQuantity(product.name)))
          continue
        }
        if (line.quantity > product.sellable) {
          conflicts.push(quoteLineConflict(product, { ...line, expectedUnitPrice: product.price }, 'STOCK_INSUFFICIENT', apiErrorCopy.customerCartLimit(product.name, product.sellable, product.unit)))
        }
      }
      if (conflicts.length) {
        throw new ApiError('CART_CONFLICT', apiErrorCopy.customerQuoteConflict, { storeId: request.storeId, conflicts })
      }
      writeCart(account.id, request.storeId, lines)
      return cartView(account.id, request.storeId)
    },

    customerQuote(session, request): CheckoutQuote {
      const account = requireCustomer(session)
      if (!account.emailVerified) throw new ApiError('EMAIL_UNVERIFIED', apiErrorCopy.customerEmailUnverified)
      const store = assertOpenStore(request.storeId)
      if (!request.lines.length) throw new ApiError('VALIDATION_ERROR', apiErrorCopy.customerQuoteEmpty)
      // Reject ambiguous duplicate snapshots rather than independently checking
      // quantities that could collectively exceed available stock.
      if (new Set(request.lines.map((line) => line.productId)).size !== request.lines.length) {
        throw new ApiError('VALIDATION_ERROR', apiErrorCopy.customerDuplicateQuoteLines)
      }
      const conflicts: QuoteConflictLine[] = []
      const lines: CheckoutQuoteLine[] = []
      for (const line of request.lines) {
        const product = productById(line.productId)
        if (!product || !product.published || request.storeId !== primaryStore.id) {
          conflicts.push(quoteLineConflict(product, line, 'PRODUCT_UNAVAILABLE', apiErrorCopy.customerCartProductUnavailable(product?.name ?? line.productId)))
          continue
        }
        if (!Number.isSafeInteger(line.quantity) || line.quantity <= 0) {
          conflicts.push(quoteLineConflict(product, line, 'QUANTITY_INVALID', apiErrorCopy.invalidProductQuantity(product.name)))
          continue
        }
        if (line.quantity > product.sellable) {
          conflicts.push(quoteLineConflict(product, line, 'STOCK_INSUFFICIENT', apiErrorCopy.customerCartLimit(product.name, product.sellable, product.unit)))
          continue
        }
        if (line.expectedUnitPrice !== product.price) {
          conflicts.push(quoteLineConflict(product, line, 'PRICE_CHANGED', `Harga ${product.name} berubah dari ${line.expectedUnitPrice} menjadi ${product.price}.`))
          continue
        }
        lines.push({
          productId: product.id,
          name: product.name,
          unit: product.unit,
          quantity: line.quantity,
          unitPrice: product.price,
          subtotal: product.price * line.quantity,
        })
      }
      if (conflicts.length) {
        throw new ApiError('QUOTE_CONFLICT', apiErrorCopy.customerQuoteConflict, { storeId: request.storeId, conflicts })
      }
      const createdAt = now()
      const quote: QuoteRecord = {
        id: nextQuoteId(),
        customerId: account.id,
        storeId: request.storeId,
        lines: lines.map((line) => ({ productId: line.productId, quantity: line.quantity, unitPrice: line.unitPrice })),
        total: lines.reduce((sum, line) => sum + line.subtotal, 0),
        createdAt,
        expiresAt: createdAt + QUOTE_VALIDITY_MS,
      }
      checkoutQuotes.set(quote.id, quote)
      return {
        id: quote.id,
        storeId: store.id,
        storeName: store.name,
        lines,
        total: quote.total,
        createdAt,
        expiresAt: quote.expiresAt,
      }
    },

    customerCreateOrder(session, request: CustomerCreateOrderRequest) {
      const account = requireCustomer(session)
      if (!account.emailVerified) throw new ApiError('EMAIL_UNVERIFIED', apiErrorCopy.customerEmailUnverified)
      const hash = stableStringify({ storeId: request.storeId, quoteId: request.quoteId })
      const key = idempotencyIdentity(account.id, request.storeId, 'create', request.idempotencyKey)
      const existingKey = customerCreateKeys.get(key)
      if (existingKey) {
        if (existingKey.hash !== hash) throw new ApiError('IDEMPOTENCY_CONFLICT', apiErrorCopy.customerIdempotencyConflict)
        const existing = onlineOrders.find((order) => order.id === existingKey.orderId && order.customerId === account.id && orderStoreId(order) === request.storeId)
        if (!existing) throw new ApiError('NOT_FOUND', apiErrorCopy.customerOrderNotFound)
        return toOrderView(existing)
      }
      assertOpenStore(request.storeId)
      const quote = checkoutQuotes.get(request.quoteId)
      if (!quote || quote.customerId !== account.id || quote.storeId !== request.storeId) {
        throw new ApiError('NOT_FOUND', apiErrorCopy.customerQuoteNotFound)
      }
      if (quote.usedOrderId) throw new ApiError('CONFLICT', apiErrorCopy.customerQuoteUsed)
      if (now() >= quote.expiresAt) throw new ApiError('QUOTE_EXPIRED', apiErrorCopy.customerQuoteExpired)
      const conflicts: QuoteConflictLine[] = []
      const snapshots: OrderItemSnapshot[] = []
      for (const line of quote.lines) {
        const product = productById(line.productId)
        if (!product || !product.published) {
          conflicts.push(quoteLineConflict(product, { ...line, expectedUnitPrice: line.unitPrice }, 'PRODUCT_UNAVAILABLE', apiErrorCopy.customerCartProductUnavailable(line.productId)))
          continue
        }
        if (line.quantity > product.sellable) {
          conflicts.push(quoteLineConflict(product, { ...line, expectedUnitPrice: line.unitPrice }, 'STOCK_INSUFFICIENT', apiErrorCopy.customerCartLimit(product.name, product.sellable, product.unit)))
          continue
        }
        if (line.unitPrice !== product.price) {
          conflicts.push(quoteLineConflict(product, { ...line, expectedUnitPrice: line.unitPrice }, 'PRICE_CHANGED', `Harga ${product.name} berubah dari ${line.unitPrice} menjadi ${product.price}.`))
          continue
        }
        snapshots.push({
          productId: product.id,
          sku: product.sku,
          name: product.name,
          unit: product.unit,
          qty: line.quantity,
          unitPrice: product.price,
          subtotal: product.price * line.quantity,
        })
      }
      if (conflicts.length) {
        throw new ApiError('QUOTE_CONFLICT', apiErrorCopy.customerQuoteConflict, { storeId: request.storeId, conflicts })
      }
      const orderId = nextOrderId()
      const order: OnlineOrder = {
        id: orderId,
        storeId: request.storeId,
        customerId: account.id,
        customerName: account.name,
        customerPhoneMasked: maskPhone(account.phone),
        status: 'NEW',
        paymentStatus: 'Belum Lunas',
        items: snapshots,
        totalAmount: snapshots.reduce((sum, item) => sum + item.subtotal, 0),
        createdAt: nowLabel(),
        timeline: [{
          id: `${orderId}-created`,
          title: 'Pesanan masuk',
          detail: `Reservasi stok ${snapshots.reduce((sum, item) => sum + item.qty, 0)} unit aktif tanpa memotong stok fisik.`,
          time: nowLabel(),
        }],
      }
      // All-or-none reservation happens only after every line has been revalidated.
      reserveOrderLines(context, order, account.name, `Reservasi pesanan pelanggan ${orderId}.`)
      onlineOrders.unshift(order)
      quote.usedOrderId = orderId
      writeCart(account.id, request.storeId, [])
      customerCreateKeys.set(key, { hash, orderId })
      if (request.simulateNetworkDrop) {
        throw new ApiError('NETWORK_UNCERTAIN', apiErrorCopy.customerOrderUncertain, { idempotencyKey: request.idempotencyKey })
      }
      return toOrderView(order)
    },

    customerOrderStatus(session, idempotencyKey, storeId) {
      const account = requireCustomer(session)
      if (storeId !== undefined) {
        const record = customerCreateKeys.get(idempotencyIdentity(account.id, storeId, 'create', idempotencyKey))
        if (!record) return null
        const order = ownedOrder(account.id, record.orderId)
        if (orderStoreId(order) !== storeId) throw new ApiError('NOT_FOUND', apiErrorCopy.customerOrderNotFound)
        return toOrderView(order)
      }
      // Compatibility for callers predating the explicit store argument: never
      // choose an arbitrary order when the same raw key exists in two stores.
      const matches = onlineOrders.filter((order) => order.customerId === account.id
        && customerCreateKeys.get(idempotencyIdentity(account.id, orderStoreId(order), 'create', idempotencyKey))?.orderId === order.id)
      if (matches.length > 1) throw new ApiError('IDEMPOTENCY_CONFLICT', apiErrorCopy.customerIdempotencyConflict)
      return matches[0] ? toOrderView(matches[0]) : null
    },

    customerOrders(session) {
      const account = requireCustomer(session)
      return onlineOrders.filter((order) => order.customerId === account.id).map(toOrderView)
    },

    customerOrder(session, orderId) {
      const account = requireCustomer(session)
      return toOrderView(ownedOrder(account.id, orderId))
    },

    customerCancelOrder(session, request) {
      const account = requireCustomer(session)
      const order = ownedOrder(account.id, request.orderId)
      const storeId = orderStoreId(order)
      const hash = stableStringify({ storeId, orderId: request.orderId })
      const key = idempotencyIdentity(account.id, storeId, 'cancel', request.idempotencyKey)
      const existingKey = customerCancelKeys.get(key)
      if (existingKey) {
        if (existingKey.hash !== hash) throw new ApiError('IDEMPOTENCY_CONFLICT', apiErrorCopy.customerIdempotencyConflict)
        const existing = onlineOrders.find((candidate) => candidate.id === existingKey.orderId && candidate.customerId === account.id && orderStoreId(candidate) === storeId)
        if (!existing) throw new ApiError('NOT_FOUND', apiErrorCopy.customerOrderNotFound)
        return toOrderView(existing)
      }
      if (order.status === 'COMPLETED') throw new ApiError('CONFLICT', apiErrorCopy.customerOrderCancelPaid)
      if (order.status === 'CANCELLED') throw new ApiError('CONFLICT', apiErrorCopy.customerOrderCancelAlready)
      if (order.status !== 'NEW') throw new ApiError('FORBIDDEN', apiErrorCopy.customerOrderCancelReasonPending)
      releaseOrderReservation(context, order, account.name, 'Pelepasan reservasi pembatalan pesanan pelanggan.')
      const updated: OnlineOrder = {
        ...order,
        status: 'CANCELLED',
        pickupCode: undefined,
        timeline: [
          ...order.timeline,
          {
            id: `${order.id}-cancelled`,
            title: 'Pesanan dibatalkan',
            detail: `${account.name} membatalkan pesanan sebelum persiapan. Reservasi stok dilepas 1×.`,
            time: nowLabel(),
          },
        ],
      }
      const index = onlineOrders.findIndex((candidate) => candidate.id === order.id)
      onlineOrders[index] = updated
      pickupAttempts.delete(order.id)
      customerCancelKeys.set(key, { hash, orderId: order.id })
      return toOrderView(updated)
    },
  }
}
