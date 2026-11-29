import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useParams } from 'react-router-dom'
import { beforeAll, describe, expect, it } from 'vitest'
import { createMockApi } from '../application/mock'
import type { CandidateApi, Session } from '../application/contracts'
import { DesignProvider } from '../design'
import { OrdersScreens } from './OrdersScreens'

const scope = { organizationId: 'ksu-harapan', storeId: 'harapan-pusat' }

function RoutedOrders({ api, session }: Readonly<{ api: CandidateApi; session: Session }>) {
  const params = useParams()
  const section = (params['*'] ?? '').replace(/\/+$/, '')
  return <OrdersScreens section={section} api={api} session={session} scope={scope} />
}

function setupOrders(initialSection = 'orders', email = 'budi@harapan.test') {
  const api = createMockApi()
  const session = api.authenticate(email, 'Ritel-Demo-2026')
  const view = render(
    <DesignProvider>
      <MemoryRouter initialEntries={[`/workspace/${scope.storeId}/${initialSection}`]}>
        <Routes>
          <Route path="/workspace/:storeId/*" element={<RoutedOrders api={api} session={session} />} />
        </Routes>
      </MemoryRouter>
    </DesignProvider>,
  )
  return { api, session, ...view }
}

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute('open', '')
  }
  HTMLDialogElement.prototype.close = function close() {
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  }
})

describe('OrdersScreens (FE-06 UI-OR-01..UI-OR-08)', () => {
  it('renders UI-OR-01 queue KPIs, unpaid integrity banner, filter tabs, search, and Reset Filter', async () => {
    const user = userEvent.setup()
    setupOrders('orders', 'budi@harapan.test')

    expect(screen.getByRole('heading', { name: 'Antrean Pesanan Online' })).toBeInTheDocument()
    expect(screen.getByText(/3 pesanan belum lunas \(Rp 263\.000\) masih mereservasi stok/)).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Cari Kode Ambil di POS' })).not.toBeInTheDocument()

    const search = screen.getByRole('searchbox', { name: 'Cari nomor pesanan, nama pelanggan, atau kode ambil' })
    await user.type(search, 'AMB-4821')
    expect(screen.getByRole('link', { name: 'ORD-2026-0211' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'ORD-2026-0214' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Reset Filter' }))
    expect(search).toHaveValue('')
    expect(screen.getByRole('link', { name: 'ORD-2026-0214' })).toBeInTheDocument()

    const tabs = screen.getByRole('group', { name: 'Filter status pesanan online' })
    await user.click(within(tabs).getByRole('button', { name: 'Batal / Kedaluwarsa' }))
    expect(screen.getByRole('link', { name: 'ORD-2026-0209' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'ORD-2026-0214' })).not.toBeInTheDocument()
  })

  it('shows POS Pickup Lookup quick link for cashier/admin on UI-OR-01', () => {
    setupOrders('orders', 'andi@harapan.test')
    const link = screen.getByRole('link', { name: 'Cari Kode Ambil di POS' })
    expect(link).toHaveAttribute('href', '/workspace/harapan-pusat/pos/pickup')
  })

  it('starts preparation from NEW order detail and navigates to checklist', async () => {
    const user = userEvent.setup()
    setupOrders('orders/ORD-2026-0214', 'budi@harapan.test')

    expect(screen.getByRole('heading', { name: 'Pesanan ORD-2026-0214' })).toBeInTheDocument()
    expect(screen.getByText(/Reservasi Stok Aktif/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Terima & Siapkan' }))
    expect(screen.getByRole('heading', { name: 'Siapkan Pesanan ORD-2026-0214' })).toBeInTheDocument()
  })

  it('cancels a NEW order via UI-OR-07 dialog and releases stock reservation once', async () => {
    const user = userEvent.setup()
    const { api, session } = setupOrders('orders/ORD-2026-0214', 'budi@harapan.test')

    const beforeInv = api.inventory(session, scope)
    const gulaBefore = beforeInv.products.find((p) => p.sku === 'GUL-PAS-1KG')!

    await user.click(screen.getByRole('button', { name: 'Batalkan Pesanan' }))
    const dialog = screen.getByRole('dialog', { name: 'Batalkan Pesanan Online' })
    expect(dialog).toBeInTheDocument()
    expect(within(dialog).getByText(/Dampak finansial: Rp 0/)).toBeInTheDocument()
    expect(within(dialog).getByText(/\+2 bungkus dikembalikan ke stok bebas/)).toBeInTheDocument()

    await user.type(within(dialog).getByLabelText('Catatan audit tambahan (opsional)'), 'Pelanggan batal mengambil')
    await user.click(within(dialog).getByRole('button', { name: 'Konfirmasi Pembatalan' }))

    expect(screen.getByText(/Pesanan Dibatalkan · Reservasi Dilepas 1×/)).toBeInTheDocument()
    const afterInv = api.inventory(session, scope)
    const gulaAfter = afterInv.products.find((p) => p.sku === 'GUL-PAS-1KG')!
    expect(gulaAfter.reserved).toBe(gulaBefore.reserved - 2)
    expect(gulaAfter.physical).toBe(gulaBefore.physical)
  })

  it('enforces UI-OR-03 shortage guard on ORD-2026-0213 and completes UI-OR-04 ready confirmation without deducting physical stock', async () => {
    const user = userEvent.setup()
    const { api, session } = setupOrders('orders/ORD-2026-0213/prepare', 'budi@harapan.test')

    const beforeInv = api.inventory(session, scope)
    const tepungBefore = beforeInv.products.find((p) => p.sku === 'TPG-TRG-1KG')!

    expect(screen.getByText(/Kekurangan Stok Rak Terdeteksi/)).toBeInTheDocument()
    const markReadyBtn = screen.getByRole('button', { name: 'Tandai Siap Diambil' })
    expect(markReadyBtn).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Verifikasi Ulang Rak (Stok Tersedia)' }))
    expect(markReadyBtn).toBeEnabled()

    await user.click(markReadyBtn)
    const dialog = screen.getByRole('dialog', { name: 'Konfirmasi Pesanan Siap Diambil' })
    expect(within(dialog).getByText(/tetap berstatus Belum Lunas/)).toBeInTheDocument()
    await user.click(within(dialog).getByRole('combobox', { name: 'Pilih lokasi rak / loker serah terima' }))
    await user.click(within(dialog).getByRole('option', { name: 'Loker B-04' }))
    await user.click(within(dialog).getByRole('button', { name: 'Konfirmasi Siap Diambil' }))

    expect(screen.getByRole('heading', { name: 'Pesanan ORD-2026-0213' })).toBeInTheDocument()
    expect(screen.getAllByText('Loker B-04').length).toBeGreaterThan(0)
    expect(screen.getByText('Belum Lunas')).toBeInTheDocument()

    const afterInv = api.inventory(session, scope)
    const tepungAfter = afterInv.products.find((p) => p.sku === 'TPG-TRG-1KG')!
    expect(tepungAfter.physical).toBe(tepungBefore.physical)
  })

  it('shows READY handoff link to POS pickup without cash calculator and locks post-prepare cancellation', () => {
    setupOrders('orders/ORD-2026-0211', 'andi@harapan.test')

    expect(screen.getAllByText('AMB-4821').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Loker B-04').length).toBeGreaterThan(0)
    const handoverLinks = screen.getAllByRole('link', { name: 'Teruskan ke Kasir POS' })
    expect(handoverLinks[0]).toHaveAttribute('href', '/workspace/harapan-pusat/pos/pickup/ORD-2026-0211')
    expect(screen.getByRole('button', { name: 'Batalkan Pesanan' })).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByText(/Barang tambahan yang diminta pelanggan/)).toBeInTheDocument()
  })

  it('shows COMPLETED receipt link, blocks cancellation, and supports complaint escalation note', async () => {
    const user = userEvent.setup()
    setupOrders('orders/ORD-2026-0194', 'ratna@harapan.test')

    expect(screen.getByRole('link', { name: 'Buka Arsip Struk' })).toHaveAttribute('href', '/workspace/harapan-pusat/pos/sales/TRX-079-018')
    expect(screen.getByRole('button', { name: 'Terkunci · Sudah Lunas' })).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getAllByText(/#KLH-2026-042/).length).toBeGreaterThan(0)

    await user.click(screen.getByRole('button', { name: 'Catat Eskalasi Bantuan' }))
    const dialog = screen.getByRole('dialog', { name: 'Eskalasi Bantuan Pesanan Selesai' })
    await user.type(within(dialog).getByLabelText('Catatan eskalasi untuk tim layanan'), 'Kemasan bocor sudah diverifikasi foto.')
    await user.click(within(dialog).getByRole('button', { name: 'Simpan Catatan Eskalasi' }))

    expect(screen.getByText(/Catatan eskalasi untuk #KLH-2026-042 tersimpan: "Kemasan bocor sudah diverifikasi foto\."/)).toBeInTheDocument()
  })

  it('renders UI-OR-08 EXPIRED order with disabled Usulan Kebijakan auto-release switch', () => {
    setupOrders('orders/ORD-2026-0209', 'budi@harapan.test')

    expect(screen.getByText(/Lewat Batas Ambil · Menunggu Tinjauan Manual/)).toBeInTheDocument()
    expect(screen.getByText('Usulan Kebijakan')).toBeInTheDocument()
    const autoReleaseSwitch = screen.getByRole('switch', { name: 'Lepas reservasi stok otomatis saat pesanan melewati batas ambil' })
    expect(autoReleaseSwitch).toBeDisabled()
    expect(autoReleaseSwitch).toHaveAttribute('aria-checked', 'false')
  })
})
