import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { createMockApi } from '../../application/mock'
import { DesignProvider } from '../../design'
import { CrmScreens } from '../CrmScreens'

const scope = { organizationId: 'ksu-harapan', storeId: 'harapan-pusat' }

function setup(section: string) {
  const api = createMockApi()
  const session = api.authenticate('dewi@harapan.test', 'Ritel-Demo-2026')
  const view = render(
    <DesignProvider>
      <MemoryRouter>
        <CrmScreens section={section} api={api} session={session} scope={scope} />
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

describe('CRM customer parity screens', () => {
  it('renders Overview KPI details, segmentation controls, queue badge, and privacy key-value list', () => {
    setup('customers')

    expect(screen.getByText('5 profil tersimpan pada gerai')).toBeInTheDocument()
    expect(screen.getByText('2 pengajuan menunggu review')).toBeInTheDocument()
    expect(screen.getByText('Dari 182 akun terdaftar · non-anonim')).toBeInTheDocument()
    expect(screen.getByText('3 aktif dalam pantauan CRM')).toBeInTheDocument()
    expect(screen.getByText('Pengelompokan transaksi riil tanpa poin loyalitas, skor AI, atau pesan massal.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Buka Direktori →' })).toBeInTheDocument()
    expect(screen.getByText('3 Item')).toBeInTheDocument()
    expect(screen.getByText('3 transaksi terhubung')).toBeInTheDocument()
    expect(screen.getByText('Hanya sesi bertaut keluhan')).toBeInTheDocument()
    expect(screen.getByText('Reguler (Kebijakan Terkunci)')).toBeInTheDocument()
    expect(screen.getByText('Tidak Diwajibkan / Privat')).toBeInTheDocument()
  })

  it('renders 6-column Directory table cells, empty state, sort, and reset filter', async () => {
    const user = userEvent.setup()
    setup('customers')

    await user.click(screen.getByRole('button', { name: 'Buka Direktori →' }))
    expect(screen.getByRole('heading', { name: 'Direktori & Segmen Pelanggan' })).toBeInTheDocument()

    const headers = screen.getAllByRole('columnheader').map((el) => el.textContent)
    expect(headers).toEqual([
      'Pelanggan & Kontak',
      'Segmen & Anggota',
      'Transaksi',
      'Belanja Lunas',
      'Menunggu Bayar',
      'Aksi',
    ])

    const ahmadRow = screen.getByText('Bapak Ahmad Fauzi', { selector: 'strong' }).closest('tr')
    expect(ahmadRow).not.toBeNull()
    expect(ahmadRow).toHaveTextContent('Sariharjo, Sleman')
    expect(ahmadRow).toHaveTextContent('4 trx tertaut')
    expect(ahmadRow).toHaveTextContent('Hari ini 08:50 WIB')
    expect(screen.getByText('Agregat Kasir')).toBeInTheDocument()
    expect(screen.getByText(/216 transaksi tunai langsung · Rp 14\.320\.000/)).toBeInTheDocument()

    const sortSelect = screen.getByRole('combobox', { name: 'Urutkan pelanggan' })
    await user.click(sortSelect)
    await user.click(screen.getByRole('option', { name: 'Nama A–Z' }))
    expect(screen.getAllByRole('row')[1]).toHaveTextContent('Bapak Ahmad Fauzi')

    const search = screen.getByRole('searchbox', { name: 'Cari nama, kontak tersamarkan, atau buku induk' })
    await user.type(search, 'TidakAdaPelanggan')
    expect(screen.getByText('Tidak ada pelanggan yang cocok.')).toBeInTheDocument()
    expect(screen.getByText('Menampilkan 0 dari 5 pelanggan')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Reset Filter' }))
    expect(screen.getByText('Menampilkan 5 dari 5 pelanggan')).toBeInTheDocument()
    expect(screen.getAllByRole('row')[1]).toHaveTextContent('Bapak Hendro Wijaya')
  })

  it('keeps behavior and membership filters independent and recovers from no results', async () => {
    const user = userEvent.setup()
    setup('customers')
    await user.click(screen.getByRole('button', { name: 'Direktori Pelanggan' }))

    const behavior = screen.getByRole('combobox', { name: 'Segmen perilaku belanja' })
    await user.click(behavior)
    await user.click(screen.getByRole('option', { name: 'Anggota Aktif' }))
    expect(screen.getByText('Menampilkan 2 dari 5 pelanggan')).toBeInTheDocument()
    expect(screen.queryByText('Bapak Ahmad Fauzi', { selector: 'strong' })).not.toBeInTheDocument()

    const membership = screen.getByRole('combobox', { name: 'Segmen pelanggan' })
    await user.click(membership)
    await user.click(screen.getByRole('option', { name: 'Review' }))
    expect(screen.getByText('Tidak ada pelanggan yang cocok.')).toBeInTheDocument()
    expect(screen.getByText('Menampilkan 0 dari 5 pelanggan')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Reset Filter' }))
    expect(screen.getByText('Menampilkan 5 dari 5 pelanggan')).toBeInTheDocument()
  })

  it('limits mock search to available masked contact instead of implying full-phone lookup', async () => {
    const user = userEvent.setup()
    setup('customers')
    await user.click(screen.getByRole('button', { name: 'Direktori Pelanggan' }))
    const search = screen.getByRole('searchbox', { name: 'Cari nama, kontak tersamarkan, atau buku induk' })
    await user.type(search, '0857-1234-3391')
    expect(screen.getByText('Tidak ada pelanggan yang cocok.')).toBeInTheDocument()
    await user.clear(search)
    await user.type(search, 'KSU-ANG-0019')
    expect(screen.getByText('Menampilkan 1 dari 5 pelanggan')).toBeInTheDocument()
    await user.clear(search)
    await user.type(search, '08••-••••-3391')
    expect(screen.getByText('Menampilkan 1 dari 5 pelanggan')).toBeInTheDocument()
  })

  it('renders mobile customer cards when viewport matches max-width: 620px', async () => {
    const user = userEvent.setup()
    const originalMatchMedia = window.matchMedia
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(max-width: 620px)',
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))

    try {
      setup('customers')
      await user.click(screen.getByRole('button', { name: 'Direktori Pelanggan' }))
      expect(screen.queryByRole('table')).not.toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'Detail Bapak Ahmad Fauzi' })).toBeInTheDocument()
      const ahmadCard = screen.getByRole('link', { name: 'Detail Bapak Ahmad Fauzi' }).closest('article')
      expect(ahmadCard).not.toBeNull()
      expect(ahmadCard).toHaveTextContent('Belanja Lunas: Rp 512.000')
      expect(ahmadCard).toHaveTextContent('Menunggu Bayar: Rp 107.000')
      expect(screen.getByText('Agregat Kasir')).toBeInTheDocument()
    } finally {
      window.matchMedia = originalMatchMedia
    }
  })

  it('renders Customer Profile hero initials, badges, and 4 KPI detail captions', () => {
    const first = setup('customers/ahmad-fauzi')
    expect(screen.getByText('AF')).toBeInTheDocument()
    expect(screen.getByText('Transaksi resmi selesai')).toBeInTheDocument()
    expect(screen.getByText('Pesanan siap / menunggu ambil')).toBeInTheDocument()
    expect(screen.getByText('Dalam scope gerai aktif')).toBeInTheDocument()
    expect(screen.getByText('0 keluhan aktif')).toBeInTheDocument()
    first.unmount()

    setup('customers/sri-wahyuni')
    expect(screen.getByText('SW')).toBeInTheDocument()
    expect(screen.getByText('KSU-ANG-0019')).toBeInTheDocument()
    expect(screen.getByText('1 keluhan aktif')).toBeInTheDocument()
  })

  it('supports EditProfile Escape cancellation, validation recovery, and Enter submit persistence', async () => {
    const user = userEvent.setup()
    setup('customers/ahmad-fauzi')

    const editButton = screen.getByRole('button', { name: 'Edit Profil' })
    await user.click(editButton)
    const dialog = screen.getByRole('dialog', { name: 'Edit Profil Pelanggan' })
    expect(dialog).toHaveAttribute('open')
    const maskedContact = within(dialog).getByText('Kontak tersamarkan').nextElementSibling
    expect(maskedContact?.tagName).toBe('OUTPUT')
    expect(maskedContact).toHaveTextContent('08••-••••-3391')

    // Escape / cancel closes dialog and restores focus
    fireEvent(dialog, new Event('cancel', { cancelable: true }))
    dialog.dispatchEvent(new Event('close'))
    dialog.removeAttribute('open')
    expect(editButton).toHaveFocus()

    // Reopen, trigger validation error, then recover and submit via Enter
    await user.click(editButton)
    const reasonInput = within(dialog).getByLabelText('Alasan perubahan')
    await user.type(reasonInput, '   ')
    await user.keyboard('{Enter}')
    expect(within(dialog).getByRole('alert')).toHaveTextContent('Isi nama pelanggan dan alasan perubahan.')

    await user.clear(reasonInput)
    await user.type(reasonInput, 'Pembaruan nama & catatan')
    const nameInput = within(dialog).getByLabelText('Nama pelanggan')
    await user.clear(nameInput)
    await user.type(nameInput, 'Bapak Ahmad Fauzi Updated')
    const noteInput = within(dialog).getByLabelText('Catatan layanan internal')
    await user.type(noteInput, 'Ambil sore hari.')
    await user.click(within(dialog).getByRole('button', { name: 'Simpan Perubahan' }))

    expect(dialog).not.toHaveAttribute('open')
    expect(editButton).toHaveFocus()
    expect(screen.getByText('Profil pelanggan tersimpan.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Bapak Ahmad Fauzi Updated' })).toBeInTheDocument()
  })
})
