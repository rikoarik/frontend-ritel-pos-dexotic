import { describe, expect, it } from 'vitest'
import { createMockApi } from './mock'

const password = 'Ritel-Demo-2026'
const scope = { organizationId: 'ksu-harapan', storeId: 'harapan-pusat' }

describe('FE-07 supplier and receiving policy boundaries', () => {
  it('grants Operations supplier read and receipt draft access while following the existing HPP grant and denying master data/posting', () => {
    const api = createMockApi()
    const operations = api.authenticate('budi@harapan.test', password)
    const data = api.suppliers(operations, scope)
    expect(data.suppliers.map(({ name }) => name)).toContain('CV Sumber Pangan')
    expect(data.canManageSuppliers).toBe(false)
    expect(data.canViewCosts).toBe(true)
    expect(data.canPostReceiving).toBe(false)
    expect(data.documents.find(({ id }) => id === 'SJ-2026-042')?.lines[0]?.unitCost).toBe(15800)
    const before = api.inventory(operations, scope).products.find(({ id }) => id === 'gul-pas-1kg')?.physical
    expect(() => api.postReceiving(operations, scope, 'SJ-2026-042', { idempotencyKey: 'ops-denied' })).toThrow(expect.objectContaining({ code: 'FORBIDDEN' }))
    expect(api.inventory(operations, scope).products.find(({ id }) => id === 'gul-pas-1kg')?.physical).toBe(before)
    expect(() => api.saveSupplier(operations, scope, { code: '', name: 'X', contactName: '', phone: '1', email: '', address: '', status: 'Aktif', notes: '' })).toThrow(expect.objectContaining({ code: 'FORBIDDEN' }))
  })

  it('denies supplier data to roles without the supplier area grant', () => {
    const api = createMockApi()
    const cashier = api.authenticate('andi@harapan.test', password)
    expect(() => api.suppliers(cashier, scope)).toThrow(expect.objectContaining({ code: 'FORBIDDEN' }))
  })

  it('rejects mismatch, keeps drafts stock-neutral, and posts accepted quantities once with idempotency', () => {
    const api = createMockApi()
    const admin = api.authenticate('ratna@harapan.test', password)
    const data = api.suppliers(admin, scope)
    const draft = data.documents.find(({ id }) => id === 'SJ-2026-042')!
    expect(() => api.saveReceivingDraft(admin, scope, { ...draft, lines: [{ ...draft.lines[0], inspectedQty: 3 }] })).toThrow(expect.objectContaining({ code: 'VALIDATION_ERROR' }))
    const beforeSugar = api.inventory(admin, scope).products.find(({ id }) => id === 'gul-pas-1kg')!
    expect(beforeSugar.physical).toBe(2)
    const posted = api.postReceiving(admin, scope, draft.id, { idempotencyKey: 'receive:042' })
    expect(posted.status).toBe('Tercatat')
    expect(api.inventory(admin, scope).products.find(({ id }) => id === 'gul-pas-1kg')).toMatchObject({ physical: 21, reserved: 2, sellable: 19, damaged: 1 })
    expect(api.inventory(admin, scope).products.find(({ id }) => id === 'myk-grg-2l')).toMatchObject({ physical: 17, reserved: 2, sellable: 15, damaged: 0 })
    expect(api.postReceiving(admin, scope, draft.id, { idempotencyKey: 'receive:042' })).toEqual(posted)
    expect(api.inventory(admin, scope).ledger.filter(({ referenceId }) => referenceId === draft.id)).toHaveLength(2)
    expect(api.checkReceiving(admin, scope, 'receive:042')?.id).toBe(draft.id)
  })
})
