import { describe, expect, it } from 'vitest'
import { createMockApi } from './mock'
import { createMockContext, PICKUP_ATTEMPT_LIMIT, PICKUP_ATTEMPT_WINDOW_MS } from './mock/context'
import { createSalesApi } from './mock/sales'
import { createWorkspaceApi } from './mock/workspace'

const password = 'Ritel-Demo-2026'
const central = { organizationId: 'ksu-harapan', storeId: 'harapan-pusat' }
const west = { organizationId: 'ksu-harapan', storeId: 'sembako-barat' }
const reportQuery = { fromDate: '2026-11-27', toDate: '2026-11-28' }
const pickup = { orderId: 'ORD-2026-0211', pickupCode: 'AMB-4821', idempotencyKey: 'pickup-211', cashTendered: 110000 }

describe('pickup credential and atomic settlement integration (mock only)', () => {
  it('requires READY, a scoped staff grant and the entered credential; throttles until the exact boundary', () => {
    let now = Date.parse('2026-11-27T10:10:00+07:00')
    const api = createMockApi({ now: () => now })
    const cashier = api.authenticate('andi@harapan.test', password)
    const admin = api.authenticate('ratna@harapan.test', password)
    const verification = { orderId: pickup.orderId, pickupCode: pickup.pickupCode }
    expect(() => api.verifyPickupCode(cashier, west, verification)).toThrow(expect.objectContaining({ code: 'FORBIDDEN' }))
    expect(() => api.verifyPickupCode(admin, west, verification)).toThrow(expect.objectContaining({ code: 'NOT_FOUND' }))
    expect(() => api.verifyPickupCode(cashier, central, { ...verification, orderId: 'ORD-2026-0213' }))
      .toThrow(expect.objectContaining({ code: 'CONFLICT' }))
    const before = api.pos(cashier, central)
    for (let attempt = 0; attempt < PICKUP_ATTEMPT_LIMIT; attempt += 1) {
      expect(() => api.verifyPickupCode(cashier, central, { ...verification, pickupCode: '00000000' }))
        .toThrow(expect.objectContaining({ code: 'PICKUP_CODE_INVALID' }))
    }
    expect(() => api.settlePickupOrder(cashier, central, pickup)).toThrow(expect.objectContaining({ code: 'RATE_LIMITED' }))
    now += PICKUP_ATTEMPT_WINDOW_MS - 1
    expect(() => api.verifyPickupCode(cashier, central, verification)).toThrow(expect.objectContaining({ code: 'RATE_LIMITED' }))
    now += 1
    expect(api.verifyPickupCode(cashier, central, verification).id).toBe(pickup.orderId)
    expect(api.pos(cashier, central)).toEqual(before)
  })

  it('preserves legacy codes and settles one order once across actors and retry keys', () => {
    const api = createMockApi()
    const cashier = api.authenticate('andi@harapan.test', password)
    const admin = api.authenticate('ratna@harapan.test', password)
    expect(api.verifyPickupCode(cashier, central, pickup).pickupCode).toBe('AMB-4821')
    const sale = api.settlePickupOrder(cashier, central, pickup)
    expect(api.settlePickupOrder(cashier, central, { ...pickup, pickupCode: ' AMB-4821 ' })).toEqual(sale)
    expect(api.checkPosTransactionStatus(cashier, central, pickup.idempotencyKey)).toEqual(sale)
    expect(api.checkPosTransactionStatus(admin, central, pickup.idempotencyKey)).toBeNull()
    expect(api.checkPosTransactionStatus(admin, west, pickup.idempotencyKey)).toBeNull()
    expect(() => api.settlePickupOrder(cashier, central, { ...pickup, cashTendered: 120000 }))
      .toThrow(expect.objectContaining({ code: 'IDEMPOTENCY_CONFLICT' }))
    for (const actor of [cashier, admin]) {
      expect(() => api.settlePickupOrder(actor, central, { ...pickup, idempotencyKey: 'another-key' }))
        .toThrow(expect.objectContaining({ code: 'CONFLICT' }))
    }
    expect(api.pos(cashier, central).sales.filter((candidate) => candidate.orderId === pickup.orderId)).toHaveLength(1)
    // The same raw key belongs to a separate operation, never to the pickup sale.
    const direct = api.completePosDirectSale(cashier, central, {
      idempotencyKey: pickup.idempotencyKey, customerName: 'Pembeli Anonim',
      items: [{ productId: 'brs-pnd-5kg', qty: 1 }], cashTendered: 100000,
    })
    expect(direct.id).not.toBe(sale.id)
    expect(api.checkPosTransactionStatus(cashier, central, pickup.idempotencyKey, 'pickup')).toEqual(sale)
    expect(api.checkPosTransactionStatus(cashier, central, pickup.idempotencyKey, 'direct')).toEqual(direct)
    expect(api.checkPosTransactionStatus(admin, central, pickup.idempotencyKey, 'pickup')).toBeNull()
    expect(api.checkPosTransactionStatus(admin, central, pickup.idempotencyKey, 'direct')).toBeNull()
    // Legacy three-argument status lookup must fail closed rather than return
    // the wrong operation's receipt when that raw key is ambiguous.
    expect(() => api.checkPosTransactionStatus(cashier, central, pickup.idempotencyKey))
      .toThrow(expect.objectContaining({ code: 'IDEMPOTENCY_CONFLICT' }))
  })

  it('rejects an incomplete reservation without partial writes or silently clamped balances', () => {
    const context = createMockContext()
    const api = { ...createWorkspaceApi(context), ...createSalesApi(context) }
    const cashier = api.authenticate('andi@harapan.test', password)
    const order = context.onlineOrders.find((candidate) => candidate.id === pickup.orderId)!
    const lastProduct = context.products.find((product) => product.id === order.items.at(-1)!.productId)!
    context.products[context.products.indexOf(lastProduct)] = { ...lastProduct, reserved: 0 }
    const before = structuredClone({
      products: context.products, ledger: context.stockLedger, sales: context.posSales,
      orders: context.onlineOrders, shift: context.state.activeShift,
    })
    expect(() => api.settlePickupOrder(cashier, central, pickup)).toThrow(expect.objectContaining({ code: 'CONFLICT' }))
    expect({
      products: context.products, ledger: context.stockLedger, sales: context.posSales,
      orders: context.onlineOrders, shift: context.state.activeShift,
    }).toEqual(before)
  })

  it('keeps order-to-sale uniqueness in authoritative sale state even without the retry index', () => {
    const context = createMockContext()
    const api = { ...createWorkspaceApi(context), ...createSalesApi(context) }
    const cashier = api.authenticate('andi@harapan.test', password)
    const sale = api.settlePickupOrder(cashier, central, pickup)
    const settledOrder = context.onlineOrders.find((order) => order.id === pickup.orderId)!
    context.posPickupByIdempotencyKey.clear()
    // Simulate a stale order projection: the authoritative sale association still
    // prevents settlement. This is in-memory mock evidence, not DB durability.
    context.onlineOrders[context.onlineOrders.indexOf(settledOrder)] = {
      ...settledOrder, status: 'READY', paymentStatus: 'Belum Lunas', receiptId: undefined,
    }
    const beforeCash = context.state.activeShift!.expectedCash
    const beforeProducts = structuredClone(context.products)
    expect(() => api.settlePickupOrder(cashier, central, { ...pickup, idempotencyKey: 'new-key' }))
      .toThrow(expect.objectContaining({ code: 'CONFLICT' }))
    expect(context.posSales.filter((candidate) => candidate.orderId === pickup.orderId)).toEqual([sale])
    expect(context.state.activeShift!.expectedCash).toBe(beforeCash)
    expect(context.products).toEqual(beforeProducts)
  })

  it('canonicalizes direct-sale items, aggregates duplicate quantities, isolates actor keys and recovers network uncertainty', () => {
    const api = createMockApi()
    const cashier = api.authenticate('andi@harapan.test', password)
    const admin = api.authenticate('ratna@harapan.test', password)
    const values = {
      idempotencyKey: 'direct-canonical', customerName: 'Pembeli Anonim',
      items: [{ productId: 'brs-pnd-5kg', qty: 1 }, { productId: 'myk-grg-1l', qty: 1 }],
      cashTendered: 200000,
    }
    expect(() => api.completePosDirectSale(cashier, central, { ...values, simulateNetworkDrop: true }))
      .toThrow(expect.objectContaining({ code: 'NETWORK_UNCERTAIN' }))
    const recovered = api.checkPosTransactionStatus(cashier, central, values.idempotencyKey)!
    expect(api.completePosDirectSale(cashier, central, { ...values, items: [...values.items].reverse() })).toEqual(recovered)
    expect(api.checkPosTransactionStatus(admin, central, values.idempotencyKey)).toBeNull()
    expect(api.completePosDirectSale(admin, central, values).id).not.toBe(recovered.id)
    const before = api.pos(cashier, central)
    const rice = before.products.find((product) => product.id === 'brs-pnd-5kg')!
    expect(() => api.completePosDirectSale(cashier, central, {
      ...values, idempotencyKey: 'duplicate-lines',
      items: [{ productId: rice.id, qty: rice.sellable }, { productId: rice.id, qty: 1 }],
      cashTendered: 100000000,
    })).toThrow(expect.objectContaining({ code: 'CONFLICT' }))
    expect(api.pos(cashier, central)).toEqual(before)
  })

  it('chains customer cart → quote → reservation → preparation → entered pickup → cash, receipt, stock and reports', () => {
    const api = createMockApi({ random: () => 0.123456 })
    const cashier = api.authenticate('andi@harapan.test', password)
    const operations = api.authenticate('budi@harapan.test', password)
    const admin = api.authenticate('ratna@harapan.test', password)
    const customer = api.customerLogin('siti.aminah@wargamandiri.id', password).session
    const otherCustomer = api.customerLogin('rina.kusuma@wargamandiri.id', password).session
    const beforePos = api.pos(cashier, central)
    const beforeReports = api.reports(admin, central, reportQuery)
    const beforeProduct = beforePos.products.find((product) => product.id === 'brs-pnd-5kg')!
    const cart = api.customerSetCart(customer, central.storeId, [{ productId: beforeProduct.id, quantity: 2 }])
    const quote = api.customerQuote(customer, {
      storeId: central.storeId,
      lines: cart.lines.map((line) => ({ productId: line.productId, quantity: line.quantity, expectedUnitPrice: line.unitPrice })),
    })
    expect(api.pos(cashier, central).products).toEqual(beforePos.products)
    const request = { storeId: central.storeId, quoteId: quote.id, idempotencyKey: 'journey-order' }
    const order = api.customerCreateOrder(customer, request)
    expect(api.customerCreateOrder(customer, request).id).toBe(order.id)
    expect(order).toMatchObject({ status: 'NEW', paymentStatus: 'Belum Lunas', total: 144000 })
    expect(api.reports(admin, central, reportQuery).summary?.paidTotal).toBe(beforeReports.summary?.paidTotal)
    expect(() => api.customerOrder(otherCustomer, order.id)).toThrow(expect.objectContaining({ code: 'NOT_FOUND' }))
    api.startOrderPreparation(operations, central, order.id)
    const ready = api.markOrderReady(operations, central, { orderId: order.id, locker: 'B-04' })
    expect(ready.pickupCode).toMatch(/^\d{8}$/)
    const ownerOrder = api.customerOrder(customer, order.id)
    expect(ownerOrder.pickupCode).toBe(ready.pickupCode)
    const entered = { orderId: order.id, pickupCode: ownerOrder.pickupCode! }
    expect(api.verifyPickupCode(cashier, central, entered).status).toBe('READY')
    const settlement = { ...entered, cashTendered: 150000, idempotencyKey: 'journey-settle' }
    const sale = api.settlePickupOrder(cashier, central, settlement)
    expect(api.settlePickupOrder(cashier, central, settlement)).toEqual(sale)
    expect(sale).toMatchObject({ orderId: order.id, totalAmount: 144000, cashTendered: 150000, changeAmount: 6000 })
    const receipt = api.customerOrder(customer, order.id)
    expect(receipt).toMatchObject({ status: 'COMPLETED', paymentStatus: 'Lunas', receiptId: sale.id, total: 144000, cashTendered: 150000, change: 6000 })
    const after = api.pos(cashier, central)
    const product = after.products.find((candidate) => candidate.id === beforeProduct.id)!
    expect(product.physical).toBe(beforeProduct.physical - 2)
    expect(product.reserved).toBe(beforeProduct.reserved)
    expect(product.sellable).toBe(beforeProduct.sellable - 2)
    expect(after.activeShift?.expectedCash).toBe(beforePos.activeShift!.expectedCash + sale.totalAmount)
    expect(after.activeShift?.paidCount).toBe(beforePos.activeShift!.paidCount + 1)
    expect(after.sales.filter((candidate) => candidate.orderId === order.id)).toHaveLength(1)
    const reports = api.reports(admin, central, reportQuery)
    expect(reports.summary?.paidTotal).toBe(beforeReports.summary!.paidTotal + sale.totalAmount)
    expect(reports.summary?.unpaidTotal).toBe(beforeReports.summary!.unpaidTotal)
    expect(reports.summary?.countedCash).toBeUndefined()
    expect(reports.summary?.variance).toBeUndefined()
    expect(reports.productSales.find((row) => row.productId === beforeProduct.id)?.salesAmount)
      .toBe(beforeReports.productSales.find((row) => row.productId === beforeProduct.id)!.salesAmount + sale.totalAmount)
    expect(reports.categorySales.reduce((sum, row) => sum + row.salesAmount, 0)).toBe(reports.summary!.paidTotal)
    expect(reports.hourlySales.reduce((sum, row) => sum + row.amount, 0)).toBe(reports.summary!.paidTotal)
    expect(reports.stockLedger.filter((row) => row.type === 'PICKUP_SETTLEMENT' && row.referenceId.includes(order.id))).toHaveLength(1)
    expect(() => api.settlePickupOrder(cashier, central, { ...settlement, idempotencyKey: 'new-settle-key' }))
      .toThrow(expect.objectContaining({ code: 'CONFLICT' }))
  })

  it('adds paid sales to their report period only, never fabricating a new counted-cash value', () => {
    let now = Date.parse('2026-11-27T10:10:00+07:00')
    const api = createMockApi({ now: () => now })
    const cashier = api.authenticate('andi@harapan.test', password)
    const admin = api.authenticate('ratna@harapan.test', password)
    const week = { fromDate: '2026-11-21', toDate: '2026-11-28' }
    const month = { fromDate: '2026-10-29', toDate: '2026-11-28' }
    const beforeDay = api.reports(admin, central, reportQuery)
    const beforeWeek = api.reports(admin, central, week)
    const beforeMonth = api.reports(admin, central, month)
    const values = {
      customerName: 'Pembeli Anonim', items: [{ productId: 'brs-pnd-5kg', qty: 1 }], cashTendered: 100000,
    }
    const sale = api.completePosDirectSale(cashier, central, { ...values, idempotencyKey: 'in-period' })
    expect(api.reports(admin, central, week).dailySales.at(-1)!.total).toBe(beforeWeek.dailySales.at(-1)!.total + sale.totalAmount)
    expect(api.reports(admin, central, month).monthlySalesTotal).toBe(beforeMonth.monthlySalesTotal + sale.totalAmount)
    now += 24 * 60 * 60 * 1000
    api.completePosDirectSale(cashier, central, { ...values, idempotencyKey: 'outside-period' })
    const after = api.reports(admin, central, reportQuery)
    expect(after.summary!.paidTotal).toBe(beforeDay.summary!.paidTotal + sale.totalAmount)
    expect(after.productSales.reduce((sum, row) => sum + row.salesAmount, 0)).toBe(after.summary!.paidTotal)
  })
})
