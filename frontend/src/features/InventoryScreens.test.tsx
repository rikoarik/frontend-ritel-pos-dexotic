import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useParams } from 'react-router-dom'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { createMockApi } from '../application/mock'
import type { CandidateApi, Session, StoreScope } from '../application/contracts'
import { DesignProvider } from '../design'
import { InventoryScreens } from './InventoryScreens'

const password = 'Ritel-Demo-2026'
const centralScope: StoreScope = { organizationId: 'ksu-harapan', storeId: 'harapan-pusat' }

beforeAll(() => {
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute('open', '')
      const firstFocusable = this.querySelector<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      )
      firstFocusable?.focus()
    }
  }
  if (!HTMLDialogElement.prototype.close) {
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.removeAttribute('open')
    }
  }
})

afterEach(() => {
  cleanup()
})

function RoutedInventory({
  api,
  session,
  scope,
}: Readonly<{
  api: CandidateApi
  session: Session
  scope: StoreScope
}>) {
  const { '*': section = 'products' } = useParams()
  return <InventoryScreens section={section} session={session} api={api} scope={scope} />
}

function expectButtonDisabled(button: HTMLElement) {
  expect(button).toHaveAttribute('aria-disabled', 'true')
}

function expectButtonEnabled(button: HTMLElement) {
  expect(button).not.toHaveAttribute('aria-disabled', 'true')
  expect(button).toBeEnabled()
}

function renderInventory(section: string, options?: { email?: string; scope?: StoreScope }) {
  const api = createMockApi()
  const session = api.authenticate(options?.email ?? 'budi@harapan.test', password)
  const scope = options?.scope ?? centralScope
  const initialEntry = `/workspace/${scope.storeId}/${section}`
  return {
    api,
    session,
    ...render(
      <DesignProvider>
        <MemoryRouter initialEntries={[initialEntry]}>
          <Routes>
            <Route path="/workspace/:storeId/*" element={<RoutedInventory api={api} session={session} scope={scope} />} />
          </Routes>
        </MemoryRouter>
      </DesignProvider>,
    ),
  }
}

describe('InventoryScreens', () => {
  it('renders UI-IN-01 product directory with 8 SKUs, private HPP, barcode search, and filters', async () => {
    const user = userEvent.setup()
    renderInventory('products')

    expect(screen.getByRole('heading', { name: 'Direktori Produk & Katalog SKU' })).toBeInTheDocument()
    expect(screen.getByText('HPP Privat Aktif')).toBeInTheDocument()
    expect(screen.getByText('Menampilkan 8 dari 8 produk')).toBeInTheDocument()
    expect(screen.getByText('8991002100451')).toBeInTheDocument()
    expect(screen.getByText('Rp 64.500')).toBeInTheDocument()

    const search = screen.getByRole('searchbox', { name: /Cari nama produk, SKU, atau barcode/ })
    await user.type(search, '8991002100307')
    expect(screen.getByText('Menampilkan 1 dari 8 produk')).toBeInTheDocument()
    expect(screen.getByText('Gula Pasir Putih 1 kg')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Reset Filter' }))
    expect(screen.getByText('Menampilkan 8 dari 8 produk')).toBeInTheDocument()
  })

  it('validates duplicate SKU on UI-IN-02 and creates a zero-stock product', async () => {
    const user = userEvent.setup()
    renderInventory('products/new')

    expect(screen.getByText(/Produk baru selalu dimulai dari 0 stok/)).toBeInTheDocument()
    await user.type(screen.getByLabelText('Kode SKU'), 'BRS-PND-5KG')
    await user.type(screen.getByLabelText('Nama Produk'), 'Beras Duplikat')
    await user.type(screen.getByLabelText('Harga Jual Reguler (Rp)'), '75000')
    await user.click(screen.getByRole('button', { name: 'Simpan Produk' }))

    expect(screen.getByRole('alert')).toHaveTextContent(/sudah terdaftar/)

    const skuInput = screen.getByLabelText('Kode SKU')
    await user.clear(skuInput)
    await user.type(skuInput, 'KOP-BUB-250')
    const nameInput = screen.getByLabelText('Nama Produk')
    await user.clear(nameInput)
    await user.type(nameInput, 'Kopi Bubuk Robusta 250 g')
    await user.type(screen.getByLabelText('Barcode EAN-13 (Opsional)'), '8991002100999')
    await user.click(screen.getByRole('button', { name: 'Simpan Produk' }))

    expect(screen.getByRole('heading', { name: 'Kopi Bubuk Robusta 250 g' })).toBeInTheDocument()
  })

  it('locks SKU/unit when product has ledger history on UI-IN-03 and renders Media/Barcode tab', async () => {
    const user = userEvent.setup()
    renderInventory('products/brs-pnd-5kg')

    expect(screen.getByRole('heading', { name: 'Beras Pandan Wangi 5 kg' })).toBeInTheDocument()
    expect(screen.getByText(/tidak pernah mengubah struk historis/)).toBeInTheDocument()
    expect(screen.getByLabelText('Kode SKU')).toBeDisabled()
    expect(screen.getByLabelText('Satuan Jual Integer')).toBeDisabled()

    const priceInput = screen.getByLabelText('Harga Jual Reguler (Rp)')
    await user.clear(priceInput)
    await user.type(priceInput, '73000')
    await user.click(screen.getByRole('button', { name: 'Simpan Perubahan' }))
    expect(screen.getByText('Perubahan produk berhasil disimpan.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Media & Label Barcode' }))
    expect(screen.getByText(/8991002100451/)).toBeInTheDocument()
    expect(screen.getByText(/44×44 px — Tabel Direktori & Kasir POS/)).toBeInTheDocument()
  })

  it('enforces delete guard on UI-IN-04 categories and policy-disabled toggles on UI-IN-05 units', async () => {
    const user = userEvent.setup()
    const categoriesView = renderInventory('products/categories')

    const berasRow = screen.getByRole('row', { name: /Beras & Pokok/ })
    expectButtonDisabled(within(berasRow).getByRole('button', { name: 'Hapus' }))

    const minumanRow = screen.getByRole('row', { name: /Minuman Kemasan/ })
    const deleteDraftBtn = within(minumanRow).getByRole('button', { name: 'Hapus' })
    expectButtonEnabled(deleteDraftBtn)
    await user.click(deleteDraftBtn)
    expect(screen.queryByRole('row', { name: /Minuman Kemasan/ })).not.toBeInTheDocument()
    categoriesView.unmount()

    renderInventory('products/units')
    expect(screen.getByText('Total seluruh katalog: 8 SKU')).toBeInTheDocument()
    expect(screen.getByText('Kebijakan Ditunda')).toBeInTheDocument()
    expect(screen.getByRole('switch', { name: /Konversi Satuan Grosir ke Eceran/ })).toBeDisabled()
    expect(screen.getByRole('switch', { name: /Penimbangan Desimal/ })).toBeDisabled()
  })

  it('renders UI-IN-06 balances with formula, filter chips, and opens UI-IN-13 guarded adjustment dialog', async () => {
    const user = userEvent.setup()
    renderInventory('inventory')

    expect(screen.getByText('Tersedia Jual = Fisik Layak − Direservasi Order')).toBeInTheDocument()
    expect(screen.getByText('Menampilkan 8 dari 8 SKU')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Stok <= Minimum' }))
    expect(screen.getByText('Menampilkan 2 dari 8 SKU')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Catat Penyesuaian' }))
    const dialog = screen.getByRole('dialog', { name: 'Catat Penyesuaian Stok' })
    expect(dialog).toBeInTheDocument()
    expect(within(dialog).getByText(/Diblokir oleh Guard Batas Reservasi/)).toBeInTheDocument()
    expectButtonDisabled(within(dialog).getByRole('button', { name: 'Ajukan Penyesuaian' }))
  })

  it('renders UI-IN-07 balance detail with reservations and valuation, and UI-IN-08 read-only stock ledger', async () => {
    const user = userEvent.setup()
    const detailView = renderInventory('inventory/brs-pnd-5kg')

    expect(screen.getByRole('heading', { name: 'Detail Saldo — Beras Pandan Wangi 5 kg' })).toBeInTheDocument()
    expect(screen.getAllByText('ORD-2026-0211').length).toBeGreaterThanOrEqual(2)
    expect(screen.getByRole('link', { name: 'Buka Pesanan' })).toHaveAttribute('href', '/workspace/harapan-pusat/orders/ORD-2026-0211')
    expect(screen.getByText('Rp 6.450.000')).toBeInTheDocument()
    detailView.unmount()

    renderInventory('inventory/ledger')
    expect(screen.getByText(/Buku mutasi bersifat baca-saja/)).toBeInTheDocument()
    expect(screen.getByText('TRX-081-042')).toBeInTheDocument()

    await user.click(screen.getByRole('combobox', { name: 'Filter jenis mutasi stok' }))
    await user.click(screen.getByRole('option', { name: 'Transfer Barang Rusak' }))
    expect(screen.getByText('Menampilkan 1 dari 5 mutasi')).toBeInTheDocument()
    expect(screen.getByText('ADJ-2026-014')).toBeInTheDocument()
  })

  it('enforces reservation floor on UI-IN-10 stocktake draft and keeps UI-IN-11 conflict approval disabled', async () => {
    const user = userEvent.setup()
    const newDraftView = renderInventory('inventory/stocktakes/new')

    const countInput = screen.getByLabelText('Hasil Hitung Fisik (Integer)')
    await user.clear(countInput)
    await user.type(countInput, '1')
    await user.click(screen.getByRole('button', { name: 'Simpan Draf Opname' }))
    expect(screen.getByRole('alert')).toHaveTextContent(/tidak boleh kurang dari reservasi pesanan aktif/)

    await user.clear(countInput)
    await user.type(countInput, '99')
    await user.click(screen.getByRole('button', { name: 'Simpan Draf Opname' }))
    expect(screen.getByRole('heading', { name: /Tinjau Opname OPN-2026-/ })).toBeInTheDocument()
    newDraftView.unmount()

    renderInventory('inventory/stocktakes/OPN-2026-019')
    expect(screen.getByText(/Konflik Versi Terdeteksi/)).toBeInTheDocument()
    expect(screen.getByText('Transaksi pemicu perubahan: TRX-081-042')).toBeInTheDocument()
    expectButtonDisabled(screen.getByRole('button', { name: 'Setujui & Posting Stok' }))
  })

  it('renders UI-IN-12 damaged goods and UI-IN-14 low-stock alerts with FE-07 supplier receiving entry point', () => {
    const damagedView = renderInventory('inventory/damaged')
    expect(screen.getByRole('heading', { name: 'Barang Rusak & Kedaluwarsa (Non-Layak)' })).toBeInTheDocument()
    expect(screen.getAllByText('Tidak Dijual')).toHaveLength(4)
    damagedView.unmount()

    renderInventory('inventory/low-stock')
    expect(screen.getByRole('heading', { name: 'Peringatan Stok Minimum' })).toBeInTheDocument()
    expect(screen.getByText('Gula Pasir Putih 1 kg')).toBeInTheDocument()
    expect(screen.getByText('Minyak Goreng 2 L')).toBeInTheDocument()
    expect(screen.getByText('−15 bungkus')).toBeInTheDocument()
    expect(screen.getByText('−7 pouch')).toBeInTheDocument()
    expectButtonDisabled(screen.getByRole('button', { name: 'Siapkan Penerimaan Pemasok — Menunggu FE-07' }))
  })
})
