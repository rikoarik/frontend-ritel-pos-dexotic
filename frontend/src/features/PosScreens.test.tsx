import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useParams } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createMockApi } from '../application/mock'
import type { CandidateApi, Session, StoreScope } from '../application/contracts'
import { DesignProvider } from '../design'
import { PosScreens } from './PosScreens'

const password = 'Ritel-Demo-2026'
const centralScope: StoreScope = { organizationId: 'ksu-harapan', storeId: 'harapan-pusat' }

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function RoutedPos({
  api,
  session,
  scope,
}: Readonly<{
  api: CandidateApi
  session: Session
  scope: StoreScope
}>) {
  const { '*': section = 'pos' } = useParams()
  return <PosScreens section={section} session={session} api={api} scope={scope} />
}

function expectButtonDisabled(button: HTMLElement) {
  const isNativeDisabled = button.hasAttribute('disabled')
  const isAriaDisabled = button.getAttribute('aria-disabled') === 'true'
  expect(isNativeDisabled || isAriaDisabled).toBe(true)
}

function expectButtonEnabled(button: HTMLElement) {
  expect(button).not.toHaveAttribute('aria-disabled', 'true')
  expect(button).toBeEnabled()
}

function renderPos(section: string, options?: { email?: string; scope?: StoreScope }) {
  const api = createMockApi()
  const session = api.authenticate(options?.email ?? 'andi@harapan.test', password)
  const scope = options?.scope ?? centralScope
  const initialEntry = `/workspace/${scope.storeId}/${section}`
  return {
    api,
    session,
    ...render(
      <DesignProvider>
        <MemoryRouter initialEntries={[initialEntry]}>
          <Routes>
            <Route path="/workspace/:storeId/*" element={<RoutedPos api={api} session={session} scope={scope} />} />
          </Routes>
        </MemoryRouter>
      </DesignProvider>,
    ),
  }
}

describe('PosScreens (FE-06 Cashier POS Workstation)', () => {
  it('renders POSShiftTopBar, catalog stock states, view toggle, and hides private HPP', async () => {
    const user = userEvent.setup()
    renderPos('pos')

    expect(screen.getByText('Toko Harapan Pusat')).toBeInTheDocument()
    expect(screen.getByText('Shift #SHF-081')).toBeInTheDocument()
    expect(screen.getByText('Rp 4.825.000 · 42 lunas')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Penjualan Langsung' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Ambil Pesanan #AMB' })).toBeInTheDocument()

    expect(screen.getByText('Tersedia 97 sak')).toBeInTheDocument()
    expect(screen.getByText('Menipis · 3')).toBeInTheDocument()
    expect(screen.getByText('Habis Jual · 2 Direservasi')).toBeInTheDocument()

    const sugarCard = screen.getByRole('button', { name: /Gula Pasir Putih 1 kg/i })
    expect(sugarCard).toBeDisabled()

    // Private HPP values must never appear on POS
    expect(screen.queryByText(/64\.500/)).not.toBeInTheDocument()
    expect(screen.queryByText(/30\.800/)).not.toBeInTheDocument()

    // Switch to SKU/Barcode list view
    await user.click(screen.getByRole('button', { name: 'Daftar SKU/Barcode' }))
    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(screen.getByText('8991002100451')).toBeInTheDocument()

    // Category filter
    await user.click(screen.getByRole('button', { name: 'Protein Segar' }))
    expect(screen.getByText('Telur Ayam Negeri 1 kg')).toBeInTheDocument()
    expect(screen.queryByText('Beras Pandan Wangi 5 kg')).not.toBeInTheDocument()
  })

  it('supports barcode scan, restricted customer lookup, and direct cash sale to receipt confirmation', async () => {
    const user = userEvent.setup()
    const { api, session } = renderPos('pos')

    const searchInput = screen.getByLabelText('Cari nama produk, SKU, atau pindai barcode EAN-13')
    await user.type(searchInput, '8991002100451{Enter}')
    expect(screen.getByText('Dipindai: Beras Pandan Wangi 5 kg (+1 ke keranjang).')).toBeInTheDocument()

    // Add 2x Minyak Goreng 1 L
    const oilBtn = screen.getByRole('button', { name: /Minyak Goreng 1 L/i })
    await user.click(oilBtn)
    await user.click(screen.getByRole('button', { name: 'Tambah jumlah Minyak Goreng 1 L' }))

    // Link member via UI-POS-03 drawer
    await user.click(screen.getByRole('button', { name: 'Tautkan Pelanggan' }))
    const customerDialog = screen.getByRole('dialog', { name: 'Tautkan Pelanggan & Anggota' })
    expect(within(customerDialog).getByText(/Batasan Privasi Peran Kasir/)).toBeInTheDocument()
    await user.type(within(customerDialog).getByRole('searchbox'), 'KSU-ANG-0041')
    expect(within(customerDialog).getByText('Bapak Hendro Wijaya')).toBeInTheDocument()
    await user.click(within(customerDialog).getByRole('button', { name: 'Pilih' }))
    expect(screen.queryByRole('dialog', { name: 'Tautkan Pelanggan & Anggota' })).not.toBeInTheDocument()

    // Open Cash Payment Dialog (UI-POS-05): 72.000 + 35.000 = 107.000
    await user.click(screen.getByRole('button', { name: 'Bayar Tunai' }))
    const payDialog = screen.getByRole('dialog', { name: 'Pembayaran Tunai & Kembalian' })
    await user.click(within(payDialog).getByRole('button', { name: 'Rp 110.000' }))
    expect(within(payDialog).getByText('Rp 3.000')).toBeInTheDocument()

    await user.click(within(payDialog).getByRole('button', { name: 'Selesaikan Pembayaran' }))

    // UI-POS-06 Success Confirmation
    expect(screen.getByRole('heading', { name: 'Transaksi Berhasil' })).toBeInTheDocument()
    expect(screen.getByText('TRX-081-043')).toBeInTheDocument()
    expect(screen.getByText('Rp 3.000')).toBeInTheDocument()

    const updatedPos = api.pos(session, centralScope)
    expect(updatedPos.activeShift?.paidCount).toBe(43)
    expect(updatedPos.activeShift?.paidTotal).toBe(4_932_000)
    expect(updatedPos.products.find((p) => p.sku === 'BRS-PND-5KG')?.sellable).toBe(96)
  })

  it('recovers from stock conflict on resumed hold draft and allows deleting a draft', async () => {
    const user = userEvent.setup()
    renderPos('pos')

    await user.click(screen.getByRole('button', { name: 'Draf (3)' }))
    const draftsDialog = screen.getByRole('dialog', { name: 'Draf Ditangguhkan' })
    expect(within(draftsDialog).getByText(/Draf yang ditahan tidak mereservasi stok/)).toBeInTheDocument()
    expect(within(draftsDialog).getByText('Draf #HLD-02')).toBeInTheDocument()

    // Resume HLD-02 (4x Minyak Goreng 2 L vs 3 sellable)
    const resumeButtons = within(draftsDialog).getAllByRole('button', { name: 'Lanjutkan' })
    await user.click(resumeButtons[1])

    // Inline Stock Conflict Recovery locks Bayar Tunai
    expect(screen.getByText('Penyesuaian Stok Diperlukan')).toBeInTheDocument()
    expectButtonDisabled(screen.getByRole('button', { name: 'Bayar Tunai' }))

    // Click quick fix "Sesuaikan ke 3"
    await user.click(screen.getByRole('button', { name: 'Sesuaikan ke 3' }))
    expect(screen.queryByText('Penyesuaian Stok Diperlukan')).not.toBeInTheDocument()
    expectButtonEnabled(screen.getByRole('button', { name: 'Bayar Tunai' }))

    // Delete a draft
    await user.click(screen.getByRole('button', { name: 'Draf (3)' }))
    const dialogAgain = screen.getByRole('dialog', { name: 'Draf Ditangguhkan' })
    const deleteButtons = within(dialogAgain).getAllByRole('button', { name: 'Hapus' })
    await user.click(deleteButtons[0])
    expect(within(dialogAgain).queryByText('Draf #HLD-01')).not.toBeInTheDocument()
  })

  it('handles network interruption recovery without double-charging (T17)', async () => {
    const user = userEvent.setup()
    const { api, session } = renderPos('pos')

    await user.click(screen.getByRole('button', { name: /Beras Pandan Wangi 5 kg/i }))
    await user.click(screen.getByRole('button', { name: 'Bayar Tunai' }))
    const payDialog = screen.getByRole('dialog', { name: 'Pembayaran Tunai & Kembalian' })

    await user.click(within(payDialog).getByLabelText('Simulasi gangguan koneksi saat konfirmasi'))
    await user.click(within(payDialog).getByRole('button', { name: 'Selesaikan Pembayaran' }))

    const recoveryDialog = screen.getByRole('dialog', { name: 'Status Pembayaran Belum Pasti' })
    expect(within(recoveryDialog).getByText('Koneksi Terputus')).toBeInTheDocument()
    expectButtonDisabled(within(recoveryDialog).getByRole('button', { name: 'Bayar Ulang (Terkunci)' }))

    await user.click(within(recoveryDialog).getByRole('button', { name: 'Cek Status Transaksi' }))

    expect(screen.getByRole('heading', { name: 'Transaksi Berhasil' })).toBeInTheDocument()
    expect(screen.getByText('TRX-081-043')).toBeInTheDocument()
    expect(api.pos(session, centralScope).activeShift?.paidCount).toBe(43)
  })

  it('rejects invalid, already-settled, and expired pickup codes safely and settles AMB-4821 once', async () => {
    const user = userEvent.setup()
    const { api, session } = renderPos('pos/pickup')

    const codeInput = screen.getByLabelText('Kode ambil atau nomor pesanan')
    const searchBtn = screen.getByRole('button', { name: 'Cari Kode' })

    // Wrong store / invalid
    await user.type(codeInput, 'AMB-9910')
    await user.click(searchBtn)
    expect(screen.getByText(/tidak ditemukan di gerai ini/)).toBeInTheDocument()

    // Already settled
    await user.clear(codeInput)
    await user.type(codeInput, 'AMB-4789')
    await user.click(searchBtn)
    expect(screen.getByText(/sudah lunas dan diselesaikan/)).toBeInTheDocument()

    // Expired
    await user.clear(codeInput)
    await user.type(codeInput, 'AMB-4807')
    await user.click(searchBtn)
    expect(screen.getByText(/telah melewati batas waktu pengambilan/)).toBeInTheDocument()

    // Valid READY pickup AMB-4821
    await user.clear(codeInput)
    await user.type(codeInput, 'AMB-4821')
    await user.click(searchBtn)
    expect(screen.getByText(/ORD-2026-0211/)).toBeInTheDocument()
    expect(screen.getByText(/Penjualan Langsung terpisah/)).toBeInTheDocument()

    const settleBtn = screen.getByRole('button', { name: 'Serah & Selesaikan Pembayaran' })
    expectButtonDisabled(settleBtn)

    await user.click(screen.getByLabelText('Kode ambil dan identitas pembeli telah dicocokkan.'))
    await user.click(screen.getByLabelText('Fisik seluruh barang di loker telah diperiksa bersama pembeli.'))
    await user.click(screen.getByRole('button', { name: 'Rp 110.000' }))
    expectButtonEnabled(settleBtn)

    await user.click(settleBtn)
    expect(screen.getByRole('heading', { name: 'Transaksi Berhasil' })).toBeInTheDocument()
    expect(screen.getByText('TRX-081-043')).toBeInTheDocument()

    const updated = api.pos(session, centralScope)
    expect(updated.activeShift?.pickupSalesCount).toBe(9)
    expect(updated.readyOrders.some((order) => order.id === 'ORD-2026-0211')).toBe(false)
  })

  it('displays sales history separation, closed shift summary, and safe archive reprint without mutation', async () => {
    const user = userEvent.setup()
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {})
    const { api, session } = renderPos('pos/sales')

    expect(screen.getByText(/dicatat terpisah dan tidak masuk ke total penjualan lunas shift/)).toBeInTheDocument()
    expect(screen.getByText('TRX-081-042')).toBeInTheDocument()

    // Closed shifts tab
    await user.click(screen.getByRole('button', { name: 'Riwayat Shift Selesai' }))
    expect(screen.getByText('#SHF-080')).toBeInTheDocument()

    // Returns tab
    await user.click(screen.getByRole('button', { name: 'Pengajuan Retur' }))
    expect(screen.getByText('RET-2026-004')).toBeInTheDocument()

    // Back to active sales & open receipt detail
    await user.click(screen.getByRole('button', { name: 'Penjualan Shift Aktif' }))
    const viewLinks = screen.getAllByRole('link', { name: 'Lihat Struk' })
    await user.click(viewLinks[0])

    expect(screen.getByText('SALINAN ARSIP · BUKAN PENJUALAN BARU')).toBeInTheDocument()
    const countBefore = api.pos(session, centralScope).sales.length
    await user.click(screen.getByRole('button', { name: 'Cetak Ulang Aman' }))
    expect(printSpy).toHaveBeenCalledTimes(1)
    expect(api.pos(session, centralScope).sales.length).toBe(countBefore)
  })

  it('keeps policy-gated return approval and final shift close strictly disabled while calculating live previews', async () => {
    const user = userEvent.setup()
    const retRender = renderPos('pos/sales/TRX-081-039/return')

    expect(screen.getByText('RET-2026-004')).toBeInTheDocument()
    expect(screen.getAllByText('Menunggu Persetujuan Kebijakan').length).toBeGreaterThan(0)
    expectButtonDisabled(screen.getByRole('button', { name: 'Setujui & Proses Dana' }))

    // Switch disposition to Layak Jual Kembali and verify stock impact preview updates
    await user.click(screen.getByRole('radio', { name: /Layak Jual Kembali/i }))
    expect(screen.getByText('+1 botol')).toBeInTheDocument()
    retRender.unmount()

    // Shift summary & close reconciliation
    const shiftRender = renderPos('pos/shift')
    expect(screen.getByText('Rp 5.125.000')).toBeInTheDocument()
    expect(screen.getByText('Cocok · Rp 0')).toBeInTheDocument()

    const countedInput = screen.getByLabelText('Kas Fisik Dihitung di Laci (Rp)')
    await user.clear(countedInput)
    await user.type(countedInput, '5120000')
    expect(screen.getByText('Kurang · −Rp 5.000')).toBeInTheDocument()
    expect(screen.getByLabelText('Alasan Selisih Kas (Wajib saat selisih tidak Rp 0)')).toBeInTheDocument()
    expectButtonDisabled(screen.getByRole('button', { name: 'Tutup Shift' }))
    shiftRender.unmount()

    // UI-POS-01 Shift Open when shift already active
    renderPos('pos/shift/open')
    expect(screen.getByText('Shift #SHF-081 Sedang Aktif')).toBeInTheDocument()
    expect(screen.getByText(/#SHF-080 · Dewi Lestari/)).toBeInTheDocument()
  })
})
