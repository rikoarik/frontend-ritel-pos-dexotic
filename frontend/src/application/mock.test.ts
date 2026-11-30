import { describe, expect, it } from 'vitest'
import { canOpenArea, getWorkspaceArea, safeReturnPath } from './access'
import { createMockApi } from './mock'

const password = 'Ritel-Demo-2026'
const central = { organizationId: 'ksu-harapan', storeId: 'harapan-pusat' }
const west = { organizationId: 'ksu-harapan', storeId: 'sembako-barat' }
const tani = { organizationId: 'kts-jember', storeId: 'pangan-sejahtera' }

describe('candidate mock access', () => {
  it('rejects invalid credentials, copied sessions, and signed-out sessions', () => {
    const api = createMockApi()
    expect(() => api.authenticate('ratna@harapan.test', 'incorrect')).toThrow(expect.objectContaining({ code: 'UNAUTHENTICATED' }))
    const session = api.authenticate('  RATNA@harapan.test  ', password)
    expect(() => api.admin({ ...session, role: 'admin' }, central)).toThrow(expect.objectContaining({ code: 'UNAUTHENTICATED' }))
    api.signOut(session)
    expect(() => api.admin(session, central)).toThrow(expect.objectContaining({ code: 'UNAUTHENTICATED' }))
  })

  it('separates organization and store grants on reads and switches', () => {
    const api = createMockApi()
    const admin = api.authenticate('ratna@harapan.test', password)
    expect(api.availableStores(admin).map(({ id }) => id)).toEqual([central.storeId, west.storeId])
    expect(api.admin(admin, central).summary.unpaidTotal).toBe(542000)
    expect(api.admin(admin, west)).toMatchObject({ approvals: [], summary: { paidTotal: 0, unpaidCount: 0 } })
    expect(() => api.admin(admin, tani)).toThrow(expect.objectContaining({ code: 'FORBIDDEN' }))
    expect(() => api.admin(admin, { ...tani, storeId: central.storeId })).toThrow(expect.objectContaining({ code: 'FORBIDDEN' }))
    const otherAdmin = api.authenticate('hendra@tani.test', password)
    expect(api.availableStores(otherAdmin).map(({ id }) => id)).toEqual([tani.storeId])
    expect(() => api.admin(otherAdmin, central)).toThrow(expect.objectContaining({ code: 'FORBIDDEN' }))
  })

  it('restricts CRM to the scoped role and platform to metadata', () => {
    const api = createMockApi()
    const platform = api.authenticate('bagus@platform.test', password)
    const cashier = api.authenticate('andi@harapan.test', password)
    const admin = api.authenticate('ratna@harapan.test', password)
    const crm = api.authenticate('dewi@harapan.test', password)
    expect(api.platform(platform).organizations).toHaveLength(4)
    expect(api.platform(platform).team.every(({ email }) => email.includes('*'))).toBe(true)
    expect(api.availableStores(platform)).toEqual([])
    expect(api.crm(crm, central).pricing).toBe('REGULAR')
    expect(api.crm(crm, central).sessions.find(({ id }) => id === 'SES-881')).not.toHaveProperty('excerpt')
    expect(api.crm(crm, central).customers.every(({ phone, email }) => phone.includes('•') && email.includes('•'))).toBe(true)
    for (const session of [platform, cashier, admin]) {
      expect(() => api.crm(session, central)).toThrow(expect.objectContaining({ code: 'FORBIDDEN' }))
    }
    expect(() => api.platform(admin)).toThrow(expect.objectContaining({ code: 'FORBIDDEN' }))
    expect(() => api.crm(crm, west)).toThrow(expect.objectContaining({ code: 'FORBIDDEN' }))
  })

  it('checks scope, entity existence, and required fields before persisting profile edits', () => {
    const api = createMockApi()
    const crm = api.authenticate('dewi@harapan.test', password)
    const admin = api.authenticate('ratna@harapan.test', password)
    const values = { name: 'Ahmad Fauzi', serviceNote: 'Konfirmasi nama panggilan.', reason: 'Koreksi ejaan' }
    expect(() => api.updateCustomer(crm, west, 'ahmad-fauzi', values)).toThrow(expect.objectContaining({ code: 'FORBIDDEN' }))
    expect(() => api.updateCustomer(crm, central, 'missing', values)).toThrow(expect.objectContaining({ code: 'NOT_FOUND' }))
    expect(() => api.updateCustomer(crm, central, 'ahmad-fauzi', { ...values, reason: ' ' })).toThrow(expect.objectContaining({ code: 'VALIDATION_ERROR' }))
    expect(api.updateCustomer(crm, central, 'ahmad-fauzi', values)).toMatchObject({ name: values.name, status: 'Reguler', unpaidTotal: 107000 })
    expect(api.crm(crm, central).customers.find(({ id }) => id === 'ahmad-fauzi')?.serviceNote).toBe(values.serviceNote)
    const second = api.updateCustomer(crm, central, 'ahmad-fauzi', { name: 'Ahmad Fauzi Kedua', serviceNote: ' ', reason: 'Koreksi nama lagi' })
    expect(second.name).toBe('Ahmad Fauzi Kedua')
    expect(api.crm(crm, central).customers.find(({ id }) => id === 'ahmad-fauzi')?.name).toBe('Ahmad Fauzi Kedua')
    expect(api.admin(admin, central).activity[0]).toMatchObject({ reason: 'Koreksi nama lagi' })
    expect(api.admin(admin, west).activity).toEqual([])
  })

  it('appends a scoped CRM note and leaves ticket state, orders, and paid totals intact', () => {
    const api = createMockApi()
    const crm = api.authenticate('dewi@harapan.test', password)
    const admin = api.authenticate('ratna@harapan.test', password)
    const before = api.crm(crm, central)
    expect(() => api.appendComplaintFollowUp(admin, central, 'KLH-2026-042', { message: 'Coba', visibility: 'Publik' })).toThrow(expect.objectContaining({ code: 'FORBIDDEN' }))
    expect(() => api.appendComplaintFollowUp(crm, central, 'KLH-2026-042', { message: '  ', visibility: 'Internal' })).toThrow(expect.objectContaining({ code: 'VALIDATION_ERROR' }))
    const complaint = api.appendComplaintFollowUp(crm, central, 'KLH-2026-042', { message: 'Hubungi kembali.', visibility: 'Internal' })
    expect(complaint.status).toBe('Perlu Tindak Lanjut')
    expect(complaint.timeline.at(-1)).toMatchObject({ message: 'Hubungi kembali.', visibility: 'Internal' })
    expect(api.crm(crm, central).orders).toEqual(before.orders)
    expect(api.crm(crm, central).summary).toEqual(before.summary)
  })
})

describe('route grants', () => {
  it('does not infer permission from deep links or future route prefixes', () => {
    expect(getWorkspaceArea('members/requests/ANG-2026-0148')).toBe('crm')
    expect(getWorkspaceArea('settings/team/andi')).toBe('admin')
    expect(getWorkspaceArea('settings/roles/mutation')).toBeUndefined()
    expect(getWorkspaceArea('pos')).toBe('pos')
    expect(getWorkspaceArea('orders')).toBe('orders')
    expect(getWorkspaceArea('inventory')).toBe('inventory')
    expect(getWorkspaceArea('suppliers')).toBe('suppliers')
    expect(getWorkspaceArea('receipts/new')).toBe('suppliers')
    expect(canOpenArea('operations', 'suppliers')).toBe(true)
    expect(canOpenArea('cashier', 'suppliers')).toBe(false)
    expect(canOpenArea('admin', 'crm')).toBe(false)
    expect(canOpenArea('cashier', 'inventory')).toBe(false)
    expect(canOpenArea('operations', 'pos')).toBe(false)
    expect(canOpenArea('superadmin', 'account')).toBe(false)
  })

  it('allows return URLs only within the corresponding internal surface', () => {
    expect(safeReturnPath('/platform/organizations', 'superadmin')).toBe('/platform/organizations')
    expect(safeReturnPath('/workspace/harapan-pusat/customers', 'crm')).toBe('/workspace/harapan-pusat/customers')
    expect(safeReturnPath('/platform/organizations', 'admin')).toBeUndefined()
    expect(safeReturnPath('//elsewhere.example', 'admin')).toBeUndefined()
    expect(safeReturnPath('/workspace/harapan-pusat/../../platform', 'admin')).toBeUndefined()
    expect(safeReturnPath('/workspace/harapan-pusat/%2e%2e', 'admin')).toBeUndefined()
  })
})

describe('FE-06 cross-module retail operations invariants', () => {
  it('prevents selling reserved stock twice and strips private HPP from POS', () => {
    const api = createMockApi()
    const cashier = api.authenticate('andi@harapan.test', password)
    const posData = api.pos(cashier, central)
    const sugar = posData.products.find((p) => p.sku === 'GUL-PAS-1KG')
    expect(sugar).toBeDefined()
    expect(sugar?.sellable).toBe(0)
    expect(sugar).not.toHaveProperty('privateHpp')

    expect(() =>
      api.completePosDirectSale(cashier, central, {
        idempotencyKey: 'key-reserved-block',
        customerName: 'Pembeli Anonim',
        items: [{ productId: 'gul-pas-1kg', qty: 1 }],
        cashTendered: 20000,
      }),
    ).toThrow(expect.objectContaining({ code: 'CONFLICT' }))
  })

  it('keeps unpaid orders out of completed sales, settles pickup once idempotently, and updates inventory + ledger', () => {
    const api = createMockApi()
    const cashier = api.authenticate('andi@harapan.test', password)
    const ops = api.authenticate('budi@harapan.test', password)

    const beforeShift = api.pos(cashier, central).activeShift!
    const beforeRice = api.inventory(ops, central).products.find((p) => p.id === 'brs-pnd-5kg')!
    expect(beforeShift.paidTotal).toBe(4825000)
    expect(beforeRice.physical).toBe(100)
    expect(beforeRice.reserved).toBe(3)
    expect(beforeRice.sellable).toBe(97)

    const sale = api.settlePickupOrder(cashier, central, {
      orderId: 'ORD-2026-0211',
      pickupCode: 'AMB-4821',
      idempotencyKey: 'pickup-key-211',
      cashTendered: 110000,
    })
    expect(sale.totalAmount).toBe(107000)
    expect(sale.changeAmount).toBe(3000)

    // Retry with same idempotencyKey returns existing receipt without duplicate deduction
    const retry = api.settlePickupOrder(cashier, central, {
      orderId: 'ORD-2026-0211',
      pickupCode: 'AMB-4821',
      idempotencyKey: 'pickup-key-211',
      cashTendered: 110000,
    })
    expect(retry.id).toBe(sale.id)

    // Settling the same order with a new key is rejected as CONFLICT
    expect(() =>
      api.settlePickupOrder(cashier, central, {
        orderId: 'ORD-2026-0211',
        pickupCode: 'AMB-4821',
        idempotencyKey: 'pickup-key-211-second',
        cashTendered: 110000,
      }),
    ).toThrow(expect.objectContaining({ code: 'CONFLICT' }))

    const afterShift = api.pos(cashier, central).activeShift!
    expect(afterShift.paidTotal).toBe(4825000 + 107000)
    expect(afterShift.paidCount).toBe(43)

    const afterInv = api.inventory(ops, central)
    const afterRice = afterInv.products.find((p) => p.id === 'brs-pnd-5kg')!
    expect(afterRice.physical).toBe(99)
    expect(afterRice.reserved).toBe(2)
    expect(afterRice.sellable).toBe(97)
    expect(afterInv.ledger[0].type).toBe('PICKUP_SETTLEMENT')
  })

  it('releases reservations once on NEW order cancellation and blocks COMPLETED or post-prepare cancellation', () => {
    const api = createMockApi()
    const ops = api.authenticate('budi@harapan.test', password)

    expect(() =>
      api.cancelOnlineOrder(ops, central, { orderId: 'ORD-2026-0194', reason: 'Batal lunas' }),
    ).toThrow(expect.objectContaining({ code: 'CONFLICT' }))

    expect(() =>
      api.cancelOnlineOrder(ops, central, { orderId: 'ORD-2026-0213', reason: 'Sudah disiapkan' }),
    ).toThrow(expect.objectContaining({ code: 'FORBIDDEN' }))

    const cancelled = api.cancelOnlineOrder(ops, central, { orderId: 'ORD-2026-0214', reason: 'Permintaan pembeli' })
    expect(cancelled.status).toBe('CANCELLED')

    const sugarAfter = api.inventory(ops, central).products.find((p) => p.id === 'gul-pas-1kg')!
    expect(sugarAfter.reserved).toBe(0)
    expect(sugarAfter.sellable).toBe(2)
  })

  it('preserves historical receipt prices after future product price edits and recovers uncertain network drops', () => {
    const api = createMockApi()
    const cashier = api.authenticate('andi@harapan.test', password)
    const ops = api.authenticate('budi@harapan.test', password)

    expect(() =>
      api.completePosDirectSale(cashier, central, {
        idempotencyKey: 'net-drop-key-1',
        customerName: 'Pembeli Anonim',
        items: [{ productId: 'brs-pnd-5kg', qty: 1 }],
        cashTendered: 100000,
        simulateNetworkDrop: true,
      }),
    ).toThrow(expect.objectContaining({ code: 'NETWORK_UNCERTAIN' }))

    const recovered = api.checkPosTransactionStatus(cashier, central, 'net-drop-key-1')
    expect(recovered).not.toBeNull()
    expect(recovered?.items[0].unitPrice).toBe(72000)

    // Update product price for future sales
    api.updateProduct(ops, central, 'brs-pnd-5kg', {
      name: 'Beras Pandan Wangi 5 kg',
      category: 'Beras & Pokok',
      price: 75000,
      minStock: 20,
      published: true,
    })

    // Historical receipt remains immutable at 72000
    const historic = api.pos(cashier, central).sales.find((s) => s.id === recovered!.id)!
    expect(historic.items[0].unitPrice).toBe(72000)
    expect(historic.totalAmount).toBe(72000)
  })
})
