import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DesignProvider } from '../../design'
import { reportsCopy } from '../../copy/reports'
import { ReportsScreens, ReportsWorkspace } from '../ReportsScreens'
import { createMockApi } from '../../application/mock'
import type { StoreScope } from '../../application/contracts'
import type { ReportsViewModel } from './types'

afterEach(cleanup)

const data: ReportsViewModel = {
  section: 'reports',
  title: 'Ringkasan Performa',
  description: 'Data simulasi gerai',
  fromDate: '2026-11-27',
  toDate: '2026-11-27',
  storeId: 'harapan-pusat',
  storeOptions: [{ id: 'harapan-pusat', name: 'Toko Harapan Pusat' }],
  metrics: [{ label: 'Penjualan lunas', value: 'Rp 4.825.000', detail: '42 transaksi' }],
  series: [{ label: '27 Nov', value: 4825000, displayValue: 'Rp 4.825.000' }],
  columns: ['Dokumen', 'Status'],
  rows: [{ id: 'SJ-2026-041', cells: ['SJ-2026-041', 'Tercatat'] }],
  exportEnabled: false,
  exportReason: 'Ekspor belum tersedia pada pratinjau ini.',
}
const scope: StoreScope = { organizationId: 'ksu-harapan', storeId: 'harapan-pusat' }

function mount(overrides: Partial<ReportsViewModel> = {}, onFilterChange = vi.fn()) {
  const model = { ...data, ...overrides }
  return { onFilterChange, ...render(<DesignProvider><MemoryRouter><ReportsScreens section="reports" data={model} onFilterChange={onFilterChange} /></MemoryRouter></DesignProvider>) }
}

describe('ReportsScreens', () => {
  it('renders source model values and keeps unsupported export disabled', () => {
    mount()
    expect(screen.getByRole('heading', { level: 1, name: 'Ringkasan Performa' })).toBeInTheDocument()
    expect(screen.getAllByText('Rp 4.825.000')).toHaveLength(2)
    expect(screen.getByRole('row', { name: 'SJ-2026-041 Tercatat' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: reportsCopy.export })).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByText(reportsCopy.timezoneHint)).toBeInTheDocument()
  })

  it('submits a valid date range and selected store without deriving report metrics in the view', async () => {
    const user = userEvent.setup()
    const { onFilterChange } = mount({ storeOptions: [
      { id: 'harapan-pusat', name: 'Toko Harapan Pusat' },
      { id: 'sembako-barat', name: 'Unit Sembako Barat' },
    ] })
    fireEvent.change(screen.getByLabelText(reportsCopy.fromDate), { target: { value: '2026-11-21' } })
    fireEvent.change(screen.getByLabelText(reportsCopy.toDate), { target: { value: '2026-11-27' } })
    await user.click(screen.getByRole('button', { name: reportsCopy.applyFilters }))
    expect(onFilterChange).toHaveBeenCalledWith({ fromDate: '2026-11-21', toDate: '2026-11-27', storeId: 'harapan-pusat' })
  })

  it('validates inverted ranges and shows an explicit empty state', async () => {
    const user = userEvent.setup()
    const { onFilterChange } = mount({ rows: [], emptyMessage: 'Tidak ada transaksi pada periode ini.' })
    fireEvent.change(screen.getByLabelText(reportsCopy.fromDate), { target: { value: '2026-11-28' } })
    fireEvent.change(screen.getByLabelText(reportsCopy.toDate), { target: { value: '2026-11-21' } })
    await user.click(screen.getByRole('button', { name: reportsCopy.applyFilters }))
    expect(screen.getByRole('alert')).toHaveTextContent(reportsCopy.invalidRange)
    expect(onFilterChange).not.toHaveBeenCalled()
    expect(screen.getByText('Tidak ada transaksi pada periode ini.', { selector: 'p[role="status"]' })).toBeInTheDocument()
  })

  it('renders access revoked safe state without report values', () => {
    mount({ permissionState: 'revoked' })
    expect(screen.getByRole('heading', { name: reportsCopy.accessRevokedTitle })).toBeInTheDocument()
    expect(screen.getByText(reportsCopy.accessRevoked)).toBeInTheDocument()
    expect(screen.queryByText('Rp 4.825.000')).not.toBeInTheDocument()
  })

  it('opens the Sales transaction drawer and restores focus on Escape', async () => {
    const user = userEvent.setup()
    const transactionDetail = {
      id: 'TRX-081-042', timestamp: '27 Nov 2026 · 09:58 WIB', storeName: 'Toko Harapan Pusat',
      channel: 'Penjualan Langsung', status: 'Lunas Tunai', cashierName: 'Andi Wijaya', shiftId: 'SHF-081',
      totalAmount: 72000, refundAmount: 0, stockMutations: [{ label: 'Beras Pandan Wangi 5 kg', delta: -1, unit: 'sak' }],
      viewedBy: { name: 'Ratna Sari', roleLabel: 'Admin Organisasi' },
      lines: [{ label: 'Beras Pandan Wangi 5 kg · 1 sak', value: 'Rp 72.000' }],
    }
    const model = { ...data, section: 'reports/sales', transactionDetail }
    render(<DesignProvider><MemoryRouter><ReportsScreens section="reports/sales" data={model} onFilterChange={vi.fn()} /></MemoryRouter></DesignProvider>)
    const trigger = screen.getByRole('button', { name: reportsCopy.openTransactionDetail('TRX-081-042') })
    await user.click(trigger)
    const drawer = screen.getByRole('dialog', { name: reportsCopy.readOnlyTransactionTitle })
    expect(drawer).toHaveTextContent('TRX-081-042')
    expect(drawer).toHaveTextContent('Toko Harapan Pusat')
    expect(drawer).toHaveTextContent('Andi Wijaya')
    expect(drawer).toHaveTextContent('SHF-081')
    expect(drawer).toHaveTextContent('Rp 0')
    expect(drawer).toHaveTextContent('-1 sak')
    expect(drawer).toHaveTextContent('Ratna Sari · Admin Organisasi')
    expect(screen.queryByRole('button', { name: /ubah|edit|hapus/i })).not.toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('maps the exact supported mock snapshot without recomputing sales totals', () => {
    const api = createMockApi()
    const session = api.authenticate('ratna@harapan.test', 'Ritel-Demo-2026')
    render(<DesignProvider><MemoryRouter initialEntries={['/workspace/harapan-pusat/reports']}><ReportsWorkspace api={api} session={session} scope={scope} section="reports" /></MemoryRouter></DesignProvider>)
    expect(screen.getByText('Rp 4.825.000')).toBeInTheDocument()
    expect(screen.getByText('9 pesanan aktif; tidak masuk penjualan atau kas')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: reportsCopy.export })).toHaveAttribute('aria-disabled', 'true')
  })

  it('keeps pending return requests separate from recorded refunds', () => {
    const api = createMockApi()
    const session = api.authenticate('ratna@harapan.test', 'Ritel-Demo-2026')
    render(<DesignProvider><MemoryRouter initialEntries={['/workspace/harapan-pusat/reports/returns']}><ReportsWorkspace api={api} session={session} scope={scope} section="reports/returns" /></MemoryRouter></DesignProvider>)
    expect(screen.getByText(/Pengajuan RET-2026-004 · Rp 18\.500/)).toBeInTheDocument()
    expect(screen.getByText('Rp 0')).toBeInTheDocument()
  })

  it('renders only fixture-backed category sales and does not fabricate category velocity', () => {
    const api = createMockApi()
    const session = api.authenticate('ratna@harapan.test', 'Ritel-Demo-2026')
    render(<DesignProvider><MemoryRouter initialEntries={['/workspace/harapan-pusat/reports/products']}><ReportsWorkspace api={api} session={session} scope={scope} section="reports/products" /></MemoryRouter></DesignProvider>)
    expect(screen.getByRole('row', { name: 'Beras & Pokok Rp 2.322.000' })).toBeInTheDocument()
    expect(screen.getByRole('row', { name: 'Minyak & Bumbu Rp 1.519.000' })).toBeInTheDocument()
    expect(screen.getByText(reportsCopy.categoryVelocityUnavailable)).toBeInTheDocument()
    expect(screen.queryByText(/laju harian|velocity/i)).not.toBeInTheDocument()
  })

  it('converts the inclusive visible end date to an exclusive API date and suppresses unsupported totals', async () => {
    const user = userEvent.setup()
    const api = createMockApi()
    const session = api.authenticate('ratna@harapan.test', 'Ritel-Demo-2026')
    const reportsSpy = vi.spyOn(api, 'reports')
    render(<DesignProvider><MemoryRouter initialEntries={['/workspace/harapan-pusat/reports']}><ReportsWorkspace api={api} session={session} scope={scope} section="reports" /></MemoryRouter></DesignProvider>)
    fireEvent.change(screen.getByLabelText(reportsCopy.fromDate), { target: { value: '2026-11-25' } })
    fireEvent.change(screen.getByLabelText(reportsCopy.toDate), { target: { value: '2026-11-26' } })
    await user.click(screen.getByRole('button', { name: reportsCopy.applyFilters }))
    expect(reportsSpy).toHaveBeenLastCalledWith(session, scope, { fromDate: '2026-11-25', toDate: '2026-11-27' })
    expect(screen.queryByText('Rp 4.825.000')).not.toBeInTheDocument()
    expect(screen.getAllByText(reportsCopy.unavailableDateRange)).toHaveLength(2)
  })

  it('does not render report values when the mock adapter denies the role', () => {
    const api = createMockApi()
    const session = api.authenticate('budi@harapan.test', 'Ritel-Demo-2026')
    render(<DesignProvider><MemoryRouter initialEntries={['/workspace/harapan-pusat/reports']}><ReportsWorkspace api={api} session={session} scope={scope} section="reports" /></MemoryRouter></DesignProvider>)
    expect(screen.getByRole('heading', { name: reportsCopy.permissionDeniedTitle })).toBeInTheDocument()
    expect(screen.queryByText('Rp 4.825.000')).not.toBeInTheDocument()
  })
})
