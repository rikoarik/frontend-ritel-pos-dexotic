import { describe, expect, it } from 'vitest'
import { createMockApi } from './mock'
import { canOpenArea, getWorkspaceArea } from './access'

const password = 'Ritel-Demo-2026'
const central = { organizationId: 'ksu-harapan', storeId: 'harapan-pusat' }
const west = { organizationId: 'ksu-harapan', storeId: 'sembako-barat' }
const day = { fromDate: '2026-11-27', toDate: '2026-11-28' }

describe('FE-08 report read model', () => {
  it('classifies FE-08 routes as admin-only workspace areas without creating a new grant', () => {
    for (const route of ['reports', 'reports/sales', 'reports/stock-movements']) expect(getWorkspaceArea(route)).toBe('reports')
    for (const route of ['settings', 'settings/pos', 'settings/policies', 'audit', 'audit/opname-019']) expect(getWorkspaceArea(route)).toBe('settings')
    expect(getWorkspaceArea('account/security')).toBe('account')
    expect(canOpenArea('admin', 'reports')).toBe(true)
    expect(canOpenArea('admin', 'settings')).toBe(true)
    expect(canOpenArea('operations', 'reports')).toBe(false)
    expect(canOpenArea('operations', 'settings')).toBe(false)
    expect(canOpenArea('cashier', 'reports')).toBe(false)
  })
  it('serves the exact scoped UX-08 snapshot without exposing purchase costs or customer PII', () => {
    const api = createMockApi()
    const admin = api.authenticate('ratna@harapan.test', password)
    const report = api.reports(admin, central, day)
    expect(report).toMatchObject({
      periodKind: 'day',
      generatedAt: '27 Nov 2026 · 10:10 WIB',
      summary: {
        paidTotal: 4_825_000, paidCount: 42, directTotal: 3_975_000, directCount: 34,
        pickupTotal: 850_000, pickupCount: 8, unpaidTotal: 542_000, unpaidCount: 9,
        approvedRefundTotal: 0, expectedCash: 5_125_000, countedCash: 5_120_000, variance: -5_000,
      },
      hourlySales: [{ label: '07', amount: 240_000 }, { label: '08', amount: 950_000 }, { label: '09', amount: 3_360_000 }, { label: '10:10', amount: 275_000 }],
    })
    expect(report.productSales.reduce((sum, row) => sum + row.salesAmount, 0)).toBe(4_825_000)
    expect(report.categorySales.reduce((sum, row) => sum + row.salesAmount, 0)).toBe(4_825_000)
    expect(report.categorySales).toEqual([
      { category: 'Beras & Pokok', salesAmount: 2_322_000 },
      { category: 'Minyak & Bumbu', salesAmount: 1_519_000 },
      { category: 'Gula & Pemanis', salesAmount: 340_000 },
      { category: 'Protein Segar', salesAmount: 644_000 },
    ])
    expect(report.transactionDetail).toMatchObject({
      id: 'TRX-081-042', timestamp: '27 Nov 2026 · 09:58 WIB', status: 'Lunas Tunai', totalAmount: 72_000,
      storeName: 'Toko Harapan Pusat', cashierName: 'Andi Wijaya', shiftId: 'SHF-081', refundAmount: 0,
      stockMutations: [{ label: 'Beras Pandan Wangi 5 kg', delta: -1, unit: 'sak' }],
      viewedBy: { name: 'Ratna Sari', roleLabel: 'Admin Organisasi' },
    })
    expect(report.inventory).toEqual(api.inventory(admin, central).products.map(({ sku, name, unit, physical, reserved, sellable, damaged, minStock }) => ({
      sku, name, unit, physical, reserved, available: sellable, damaged, minStock,
    })))
    expect(JSON.stringify(report)).not.toMatch(/unitCost|privateHpp|phone|email|customerName/)
    expect(api.reports(admin, central, { fromDate: '2026-11-21', toDate: '2026-11-28' }).receivingDocuments.map(({ id }) => id))
      .toEqual(['SJ-2026-041', 'SJ-2026-040', 'SJ-2026-039'])
    const shifts = api.reports(admin, central, { fromDate: '2026-11-21', toDate: '2026-11-28' }).shifts
    expect(shifts.find(({ id }) => id === 'SHF-081')).toMatchObject({ paidCount: 42, paidTotal: 4_825_000, countedCash: 5_120_000, variance: -5_000 })
    expect(shifts.find(({ id }) => id === 'SHF-080')?.paidCount).toBe(45)
  })

  it('supports only fixture-backed date ranges and keeps unsupported ranges genuinely empty', () => {
    const api = createMockApi()
    const admin = api.authenticate('ratna@harapan.test', password)
    expect(api.reports(admin, central, { fromDate: '2026-11-21', toDate: '2026-11-28' }).dailySales.map(({ total }) => total))
      .toEqual([480_000, 620_000, 350_000, 583_000, 1_000_000, 5_282_000, 4_825_000])
    expect(api.reports(admin, central, { fromDate: '2026-10-29', toDate: '2026-11-28' }).monthlySalesTotal).toBe(47_060_000)
    const unsupported = api.reports(admin, central, { fromDate: '2026-11-26', toDate: '2026-11-27' })
    expect(unsupported.periodKind).toBe('unsupported')
    expect(unsupported.hourlySales).toEqual([])
    expect(unsupported.dailySales).toEqual([])
    expect(unsupported.monthlySalesTotal).toBe(0)
    expect(() => api.reports(admin, central, { fromDate: '2026-11-28', toDate: '2026-11-28' })).toThrow(expect.objectContaining({ code: 'VALIDATION_ERROR' }))
  })

  it('requires an existing admin grant for reports and keeps draft-store aggregates unavailable', () => {
    const api = createMockApi()
    const admin = api.authenticate('ratna@harapan.test', password)
    const operations = api.authenticate('budi@harapan.test', password)
    const cashier = api.authenticate('andi@harapan.test', password)
    for (const session of [operations, cashier]) {
      expect(() => api.reports(session, central, day)).toThrow(expect.objectContaining({ code: 'FORBIDDEN' }))
    }
    const draftStore = api.reports(admin, west, day)
    expect(draftStore.store.publication).toBe('Draf')
    expect(draftStore.summary).toBeNull()
    expect(draftStore.inventory).toEqual([])
    expect(draftStore.storeComparison.find(({ id }) => id === west.storeId)).toMatchObject({ paidTotal: null, paidCount: null })
    expect(() => api.reports(admin, { organizationId: 'kts-jember', storeId: 'pangan-sejahtera' }, day)).toThrow(expect.objectContaining({ code: 'FORBIDDEN' }))
  })

  it('does not let report reads mutate the inventory ledger or sales state', () => {
    const api = createMockApi()
    const admin = api.authenticate('ratna@harapan.test', password)
    const beforeStock = api.inventory(admin, central)
    const beforeSales = api.pos(admin, central).sales
    api.reports(admin, central, day)
    expect(api.inventory(admin, central)).toEqual(beforeStock)
    expect(api.pos(admin, central).sales).toEqual(beforeSales)
  })
})
