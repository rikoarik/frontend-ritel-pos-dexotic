import { describe, expect, it } from 'vitest'
import { createMockContext, QUOTE_VALIDITY_MS } from './mock/context'
import { createCustomerCommerceApi } from './mock/customerCommerce'
import { reserveOrderLines, releaseOrderReservation } from './mock/reservations'
import { primaryStore } from './fixtures'

function setup() {
  let time = Date.now()
  const context = createMockContext({ now: () => time })
  const api = createCustomerCommerceApi(context)
  const account = context.customerAccounts.get('siti-aminah')!
  const session = context.issueCustomerSession(account)
  const product = context.products.find((item) => item.published && item.sellable > 3)!
  const storeId = primaryStore.id
  const quote = () => api.customerQuote(session, { storeId, lines: [{ productId: product.id, quantity: 2, expectedUnitPrice: product.price }] })
  return { context, api, session, product, storeId, quote, advance: (ms: number) => { time += ms } }
}

describe('customer checkout atomic contracts', () => {
  it('rejects duplicate quote lines and does not reserve stock', () => {
    const { api, session, product, storeId, context } = setup()
    const before = structuredClone(context.products)
    const line = { productId: product.id, quantity: product.sellable, expectedUnitPrice: product.price }
    expect(() => api.customerQuote(session, { storeId, lines: [line, line] })).toThrow(expect.objectContaining({ code: 'VALIDATION_ERROR' }))
    expect(context.products).toEqual(before)
    expect(context.checkoutQuotes.size).toBe(0)
  })

  it('expires at the exact boundary without creating an order', () => {
    const { api, session, quote, storeId, advance, context } = setup()
    const snapshot = quote()
    const before = context.onlineOrders.length
    advance(QUOTE_VALIDITY_MS)
    expect(() => api.customerCreateOrder(session, { storeId, quoteId: snapshot.id, idempotencyKey: 'expired' })).toThrow(expect.objectContaining({ code: 'QUOTE_EXPIRED' }))
    expect(context.onlineOrders).toHaveLength(before)
  })

  it.each(['price', 'stock'] as const)('rechecks %s changes without partial mutations', (change) => {
    const { api, session, quote, storeId, product, context } = setup()
    const snapshot = quote()
    const index = context.products.findIndex((item) => item.id === product.id)
    if (change === 'price') context.products[index] = { ...context.products[index], price: product.price + 1000 }
    else context.products[index] = { ...context.products[index], sellable: 1 }
    const before = structuredClone({ products: context.products, orders: context.onlineOrders, ledger: context.stockLedger })
    expect(() => api.customerCreateOrder(session, { storeId, quoteId: snapshot.id, idempotencyKey: change })).toThrow(expect.objectContaining({ code: 'QUOTE_CONFLICT' }))
    expect({ products: context.products, orders: context.onlineOrders, ledger: context.stockLedger }).toEqual(before)
  })

  it('requires explicit duplicate merge choices and preserves both drafts on failure', () => {
    const { api, session, product, storeId } = setup()
    api.customerSetCart(session, storeId, [{ productId: product.id, quantity: 2 }])
    const before = api.customerCart(session, storeId)
    const guestLines = [{ productId: product.id, quantity: 1 }]
    expect(() => api.customerMergeCart(session, { storeId, guestLines, resolutions: {} })).toThrow(expect.objectContaining({ code: 'VALIDATION_ERROR' }))
    expect(api.customerCart(session, storeId).lines).toEqual(before.lines)
    const merged = api.customerMergeCart(session, { storeId, guestLines, resolutions: { [product.id]: 'sum' } })
    expect(merged.lines[0].quantity).toBe(3)
    expect(guestLines[0].quantity).toBe(1)
  })

  it('recovers an uncertain create with the same key and rejects key/payload mismatch', () => {
    const { api, session, quote, storeId, context } = setup()
    const first = quote()
    const second = quote()
    const request = { storeId, quoteId: first.id, idempotencyKey: 'stable' }
    const before = context.stockLedger.length
    expect(() => api.customerCreateOrder(session, { ...request, simulateNetworkDrop: true })).toThrow(expect.objectContaining({ code: 'NETWORK_UNCERTAIN' }))
    const checked = api.customerOrderStatus(session, request.idempotencyKey)!
    expect(checked.status).toBe('NEW')
    expect(checked.pickupCode).toBeUndefined()
    expect(api.customerCreateOrder(session, request).id).toBe(checked.id)
    expect(context.stockLedger.length).toBe(before + 1)
    expect(() => api.customerCreateOrder(session, { ...request, quoteId: second.id })).toThrow(expect.objectContaining({ code: 'IDEMPOTENCY_CONFLICT' }))
    expect(api.customerOrderStatus(session, 'missing')).toBeNull()
  })

  it('cancels exactly once, preserves physical stock, and isolates historical fixtures', () => {
    const { api, session, quote, storeId, context } = setup()
    const historical = structuredClone(context.onlineOrders)
    const physical = context.products.map((item) => item.physical)
    const q = quote()
    const order = api.customerCreateOrder(session, { storeId, quoteId: q.id, idempotencyKey: 'create' })
    const request = { orderId: order.id, idempotencyKey: 'cancel' }
    const cancelled = api.customerCancelOrder(session, request)
    const ledger = structuredClone(context.stockLedger)
    expect(cancelled.status).toBe('CANCELLED')
    expect(api.customerCancelOrder(session, request)).toEqual(cancelled)
    expect(context.stockLedger).toEqual(ledger)
    expect(context.products.map((item) => item.physical)).toEqual(physical)
    expect(context.onlineOrders.filter((item) => item.id !== order.id)).toEqual(historical)
    expect(() => api.customerCancelOrder(session, { ...request, idempotencyKey: 'another' })).toThrow(expect.objectContaining({ code: 'CONFLICT' }))
    const nextQuote = quote()
    const nextOrder = api.customerCreateOrder(session, { storeId, quoteId: nextQuote.id, idempotencyKey: 'second-create' })
    expect(() => api.customerCancelOrder(session, { ...request, orderId: nextOrder.id })).toThrow(expect.objectContaining({ code: 'IDEMPOTENCY_CONFLICT' }))
  })

  it('preflights all reservation and release lines before writing any ledger rows', () => {
    const { context, product } = setup()
    const original = context.onlineOrders[0]
    const order = { ...original, items: [
      { ...original.items[0], productId: product.id, qty: 1 },
      { ...original.items[0], productId: 'missing-product', qty: 1 },
    ] }
    const before = structuredClone({ products: context.products, ledger: context.stockLedger })
    expect(() => reserveOrderLines(context, order, 'test', 'test')).toThrow()
    expect(() => releaseOrderReservation(context, order, 'test', 'test')).toThrow()
    expect({ products: context.products, ledger: context.stockLedger }).toEqual(before)
  })

  it('never sends staff timeline title or details to customers', () => {
    const { api, session, quote, storeId, context } = setup()
    const q = quote()
    const order = api.customerCreateOrder(session, { storeId, quoteId: q.id, idempotencyKey: 'safe-view' })
    const index = context.onlineOrders.findIndex((item) => item.id === order.id)
    context.onlineOrders[index] = { ...context.onlineOrders[index], timeline: [...context.onlineOrders[index].timeline, { id: 'secret', title: 'Internal staff note', detail: 'Private cash drawer and purchase price', time: '10:00' }] }
    const view = api.customerOrder(session, order.id)
    expect(JSON.stringify(view)).not.toContain('Private')
    expect(JSON.stringify(view)).not.toContain('Internal')
  })

  it('scopes identical raw create/cancel keys by store and fails closed for ambiguous legacy status reads', () => {
    const { api, session, quote, storeId, context } = setup()
    const snapshot = quote()
    const rawKey = 'same-raw-key'
    const first = api.customerCreateOrder(session, { storeId, quoteId: snapshot.id, idempotencyKey: rawKey })
    expect(api.customerOrderStatus(session, rawKey)?.id).toBe(first.id)
    expect(api.customerOrderStatus(session, rawKey, 'sembako-barat')).toBeNull()
    expect(() => api.customerCreateOrder(session, { storeId: 'sembako-barat', quoteId: snapshot.id, idempotencyKey: rawKey })).toThrow(expect.objectContaining({ code: 'CONFLICT' }))
    // Inject a second trusted quote into this isolated context only. Normal
    // storefront APIs cannot quote another store's primary inventory, and no
    // historical/global fixture is rewritten to make the scenario possible.
    const otherStore = 'pangan-sejahtera'
    const otherQuote = { ...context.checkoutQuotes.get(snapshot.id)!, id: `${snapshot.id}-other-store`, storeId: otherStore, usedOrderId: undefined }
    context.checkoutQuotes.set(otherQuote.id, otherQuote)
    const second = api.customerCreateOrder(session, { storeId: otherStore, quoteId: otherQuote.id, idempotencyKey: rawKey })
    expect(second.id).not.toBe(first.id)
    expect(api.customerOrderStatus(session, rawKey, storeId)?.id).toBe(first.id)
    expect(api.customerOrderStatus(session, rawKey, otherStore)?.id).toBe(second.id)
    expect(() => api.customerOrderStatus(session, rawKey)).toThrow(expect.objectContaining({ code: 'IDEMPOTENCY_CONFLICT' }))
    const cancelKey = 'same-cancel-key'
    expect(api.customerCancelOrder(session, { orderId: first.id, idempotencyKey: cancelKey }).status).toBe('CANCELLED')
    expect(api.customerCancelOrder(session, { orderId: second.id, idempotencyKey: cancelKey }).status).toBe('CANCELLED')
    const ledgerSize = context.stockLedger.length
    expect(api.customerCancelOrder(session, { orderId: first.id, idempotencyKey: cancelKey }).id).toBe(first.id)
    expect(api.customerCancelOrder(session, { orderId: second.id, idempotencyKey: cancelKey }).id).toBe(second.id)
    expect(context.stockLedger).toHaveLength(ledgerSize)
    const otherSession = context.issueCustomerSession(context.customerAccounts.get('rina-kusuma')!)
    expect(api.customerOrderStatus(otherSession, rawKey, storeId)).toBeNull()
    expect(() => api.customerCancelOrder(otherSession, { orderId: first.id, idempotencyKey: cancelKey })).toThrow(expect.objectContaining({ code: 'NOT_FOUND' }))
  })
})
