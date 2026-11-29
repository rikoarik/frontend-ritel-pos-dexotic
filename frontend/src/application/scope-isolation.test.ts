import { describe, expect, it } from 'vitest'
import { createMockApi } from './mock'
import type { CandidateApi, Session, StoreScope } from './contracts'

const central = { organizationId: 'ksu-harapan', storeId: 'harapan-pusat' }
const west = { organizationId: 'ksu-harapan', storeId: 'sembako-barat' }
const password = 'Ritel-Demo-2026'
const forbidden = expect.objectContaining({ code: 'FORBIDDEN' })
const mutations: [string, (api: CandidateApi, session: Session, scope: StoreScope) => unknown][] = [
  ['product update', (api, session, scope) => api.updateProduct(session, scope, 'brs-pnd-5kg', { name: 'Changed', category: 'Beras & Pokok', price: 75000, minStock: 20, published: true })],
  ['category create', (api, session, scope) => api.saveProductCategory(session, scope, { name: 'Cross-store category', status: 'Aktif' })],
  ['category update', (api, session, scope) => api.saveProductCategory(session, scope, { id: 'cat-1', name: 'Changed', status: 'Aktif' })],
  ['category delete', (api, session, scope) => api.deleteProductCategory(session, scope, 'cat-1')],
  ['stocktake draft', (api, session, scope) => api.createStocktakeDraft(session, scope, { productId: 'brs-pnd-5kg', countedPhysical: 100, note: 'Cross-store draft' })],
]

describe('retail mock store isolation', () => {
  it.each(mutations)('blocks %s in an allowed secondary store without changing primary state', (_, mutate) => {
    const api = createMockApi()
    const admin = api.authenticate('ratna@harapan.test', password)
    const before = api.inventory(admin, central)
    expect(() => mutate(api, admin, west)).toThrow(forbidden)
    expect(api.inventory(admin, central)).toEqual(before)
    expect(api.inventory(admin, west).products).toEqual([])
  })

  it.each(mutations)('blocks %s for foreign tenants, wrong roles, and expired sessions', (_, mutate) => {
    const api = createMockApi()
    const admin = api.authenticate('ratna@harapan.test', password)
    const foreign = api.authenticate('hendra@tani.test', password)
    const cashier = api.authenticate('andi@harapan.test', password)
    const before = api.inventory(admin, central)
    expect(() => mutate(api, foreign, central)).toThrow(forbidden)
    expect(() => mutate(api, cashier, central)).toThrow(forbidden)
    api.signOut(admin)
    expect(() => mutate(api, admin, central)).toThrow(expect.objectContaining({ code: 'UNAUTHENTICATED' }))
    const observer = api.authenticate('budi@harapan.test', password)
    expect(api.inventory(observer, central)).toEqual(before)
  })

  it('does not return a primary-store receipt from a secondary-store status lookup', () => {
    const api = createMockApi()
    const admin = api.authenticate('ratna@harapan.test', password)
    const key = 'scope-isolation-sale'
    const sale = api.completePosDirectSale(admin, central, { idempotencyKey: key, customerName: 'Pembeli', items: [{ productId: 'brs-pnd-5kg', qty: 1 }], cashTendered: 100000 })
    expect(api.checkPosTransactionStatus(admin, central, key)).toEqual(sale)
    expect(api.checkPosTransactionStatus(admin, west, key)).toBeNull()
    expect(() => api.checkPosTransactionStatus(api.authenticate('hendra@tani.test', password), central, key)).toThrow(forbidden)
  })
})
