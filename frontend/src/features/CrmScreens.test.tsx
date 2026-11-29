import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeAll, describe, expect, it } from 'vitest'
import { createMockApi } from '../application/mock'
import { DesignProvider } from '../design'
import { CrmScreens } from './CrmScreens'

const scope = { organizationId: 'ksu-harapan', storeId: 'harapan-pusat' }

function setupCrm(section: string) {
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

describe('CrmScreens', () => {
  it('separates linked paid spend, unpaid orders, and anonymous walk-ins on Overview', () => {
    setupCrm('customers')
    expect(screen.getByRole('heading', { name: 'Ringkasan & Segmen Pelanggan' })).toBeInTheDocument()
    expect(screen.getByText('Rp 32.740.000')).toBeInTheDocument()
    expect(screen.getByText(/9 pesanan menunggu pelunasan \(Rp 542\.000\)/)).toBeInTheDocument()
    expect(screen.getByText(/216 penjualan anonim \(Rp 14\.320\.000\)/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Tambah Pelanggan' })).toHaveAttribute('aria-disabled', 'true')
  })

  it('supports Directory search, segment filter, sort, and Reset Filter', async () => {
    const user = userEvent.setup()
    setupCrm('customers')

    await user.click(screen.getByRole('button', { name: 'Direktori Pelanggan' }))
    expect(screen.getByRole('heading', { name: 'Direktori & Segmen Pelanggan' })).toBeInTheDocument()
    expect(screen.getByText(/08••-••••-3391/)).toBeInTheDocument()

    const search = screen.getByRole('searchbox', { name: 'Cari nama, kontak tersamarkan, atau buku induk' })
    await user.type(search, 'Fauzi')
    expect(screen.getByText('Bapak Ahmad Fauzi', { selector: 'strong' })).toBeInTheDocument()
    expect(screen.queryByText('Ibu Sri Wahyuni', { selector: 'strong' })).not.toBeInTheDocument()

    await user.clear(search)
    const segmentSelect = screen.getByRole('combobox', { name: 'Segmen pelanggan' })
    await user.click(segmentSelect)
    await user.click(screen.getByRole('option', { name: 'Anggota' }))
    expect(screen.getByText('Ibu Sri Wahyuni', { selector: 'strong' })).toBeInTheDocument()
    expect(screen.getByText('Bapak Hendro Wijaya', { selector: 'strong' })).toBeInTheDocument()
    expect(screen.queryByText('Bapak Ahmad Fauzi', { selector: 'strong' })).not.toBeInTheDocument()

    const sortSelect = screen.getByRole('combobox', { name: 'Urutkan pelanggan' })
    await user.click(sortSelect)
    await user.click(screen.getByRole('option', { name: 'Nama A–Z' }))
    const rows = screen.getAllByRole('row').slice(1)
    expect(rows[0]).toHaveTextContent('Bapak Hendro Wijaya')
    expect(rows[1]).toHaveTextContent('Ibu Sri Wahyuni')

    await user.click(screen.getByRole('button', { name: 'Reset Filter' }))
    expect(search).toHaveValue('')
    expect(segmentSelect).toHaveTextContent('Semua')
    expect(sortSelect).toHaveTextContent('Belanja tertinggi')
    expect(screen.getByText('Bapak Ahmad Fauzi', { selector: 'strong' })).toBeInTheDocument()
    expect(screen.getByText('Ibu Sri Wahyuni', { selector: 'strong' })).toBeInTheDocument()
    expect(screen.getByText('Menampilkan 5 dari 5 pelanggan')).toBeInTheDocument()
  })

  it('shows all 5 retail behavioral segments on Overview and jumps cleanly into filtered Directory', async () => {
    const user = userEvent.setup()
    setupCrm('customers')

    for (const label of ['Anggota Aktif', 'Belanja Rutin (>=3x)', 'Reguler Sesekali', 'Pasif (>60 hari)', 'Pembeli Anonim Gerai (Kasir POS)']) {
      expect(screen.getByText(label)).toBeInTheDocument()
    }

    const frequentRow = screen.getByText('Belanja Rutin (>=3x)').closest('tr')
    expect(frequentRow).not.toBeNull()
    await user.click(within(frequentRow!).getByRole('button', { name: 'Lihat' }))

    expect(screen.getByRole('heading', { name: 'Direktori & Segmen Pelanggan' })).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Segmen perilaku belanja' })).toHaveTextContent('Belanja Rutin')
    expect(screen.getByText('Bapak Ahmad Fauzi', { selector: 'strong' })).toBeInTheDocument()
    expect(screen.queryByText('Ibu Sri Wahyuni', { selector: 'strong' })).not.toBeInTheDocument()
    expect(screen.getByText('Menampilkan 1 dari 5 pelanggan')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Reset Filter' }))
    expect(screen.getByRole('combobox', { name: 'Segmen perilaku belanja' })).toHaveTextContent('Semua Segmen')
    expect(screen.getByText('Menampilkan 5 dari 5 pelanggan')).toBeInTheDocument()
  })

  it('filters customer orders by payment status and displays order dates', async () => {
    const user = userEvent.setup()
    setupCrm('customers/ahmad-fauzi')

    expect(screen.getAllByText('27 Nov 2026').length).toBeGreaterThan(0)
    expect(screen.getAllByText('24 Nov 2026').length).toBeGreaterThan(0)

    const orderStatusGroup = screen.getByRole('group', { name: 'Filter status bayar transaksi' })
    await user.click(within(orderStatusGroup).getByRole('button', { name: 'Lunas' }))
    const table = screen.getByRole('table')
    expect(within(table).getByText('ORD-2026-0194')).toBeInTheDocument()
    expect(within(table).queryByText('ORD-2026-0211')).not.toBeInTheDocument()

    await user.click(within(orderStatusGroup).getByRole('button', { name: 'Menunggu Bayar' }))
    expect(within(table).getByText('ORD-2026-0211')).toBeInTheDocument()
    expect(within(table).queryByText('ORD-2026-0194')).not.toBeInTheDocument()
  })

  it('renders Customer Detail tabs, redacts non-complaint chat, and validates/persists EditProfile', async () => {
    const user = userEvent.setup()
    setupCrm('customers/ahmad-fauzi')

    expect(screen.getByRole('heading', { name: 'Bapak Ahmad Fauzi' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Catat Keluhan' })).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByRole('button', { name: 'Ajukan Verifikasi Anggota' })).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getAllByText('ORD-2026-0211').length).toBeGreaterThan(0)
    expect(screen.getAllByText('ORD-2026-0194').length).toBeGreaterThan(0)

    await user.click(screen.getByRole('button', { name: 'Keanggotaan & Harga' }))
    expect(screen.getByText('Harga Reguler Default')).toBeInTheDocument()
    expect(screen.getByText('Tarif khusus anggota belum aktif.')).toBeInTheDocument()

    const editButton = screen.getByRole('button', { name: 'Edit Profil' })
    await user.click(editButton)
    const dialog = screen.getByRole('dialog', { name: 'Edit Profil Pelanggan' })
    expect(dialog).toBeInTheDocument()

    await user.click(within(dialog).getByRole('button', { name: 'Tutup' }))
    expect(dialog).not.toHaveAttribute('open')
    expect(editButton).toHaveFocus()

    await user.click(editButton)
    await user.type(within(dialog).getByLabelText('Alasan perubahan'), '   ')
    await user.click(within(dialog).getByRole('button', { name: 'Simpan Perubahan' }))
    expect(within(dialog).getByRole('alert')).toHaveTextContent('Isi nama pelanggan dan alasan perubahan.')
    expect(dialog).toHaveAttribute('open')

    await user.clear(within(dialog).getByLabelText('Alasan perubahan'))
    await user.type(within(dialog).getByLabelText('Alasan perubahan'), 'Pembaruan catatan gerai')
    await user.type(within(dialog).getByLabelText('Catatan layanan internal'), 'Hubungi pukul 09.00.')
    await user.click(within(dialog).getByRole('button', { name: 'Simpan Perubahan' }))
    expect(dialog).not.toHaveAttribute('open')
    expect(editButton).toHaveFocus()

    await user.click(screen.getByRole('button', { name: 'Keluhan & Catatan' }))
    expect(screen.getByText('Hubungi pukul 09.00.', { selector: 'p' })).toBeInTheDocument()

    // Backdrop click dismissal & focus restoration
    await user.click(editButton)
    expect(dialog).toHaveAttribute('open')
    fireEvent.click(dialog)
    expect(dialog).not.toHaveAttribute('open')
    expect(editButton).toHaveFocus()
  })

  it('redacts unlinked support session SES-881 and keeps MemberDetail/MemberReview guarded', async () => {
    const user = userEvent.setup()
    const { unmount } = setupCrm('customers/sri-wahyuni')

    await user.click(screen.getByRole('button', { name: 'Percakapan Bantuan' }))
    const ses904Row = screen.getByText('SES-904').closest('tr')
    expect(ses904Row).toHaveTextContent('KLH-2026-042')
    expect(ses904Row).toHaveTextContent('Pelanggan meminta bantuan terkait barang dalam pesanan.')

    const ses881Row = screen.getByText('SES-881').closest('tr')
    expect(ses881Row).toHaveTextContent('Disamarkan')
    expect(ses881Row).toHaveTextContent('—')
    expect(ses881Row).not.toHaveTextContent('Pelanggan meminta bantuan')
    expect(within(ses881Row!).queryByRole('button', { name: 'Baca Transkrip' })).not.toBeInTheDocument()

    await user.click(within(ses904Row!).getByRole('button', { name: 'Baca Transkrip' }))
    expect(screen.getByRole('heading', { name: 'Transkrip Sesi SES-904' })).toBeInTheDocument()
    expect(screen.getByText(/Halo, saya ingin memastikan kondisi kemasan beras/)).toBeInTheDocument()
    expect(screen.getByText('10:05 WIB')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Tutup Transkrip' }))
    expect(screen.queryByRole('heading', { name: 'Transkrip Sesi SES-904' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Keluhan & Catatan' }))
    expect(screen.getByText(/KLH-2026-042 · Perlu Tindak Lanjut/)).toBeInTheDocument()
    unmount()

    const reviewView = setupCrm('members/requests/ANG-2026-0148')
    expect(screen.getByText('NIK tidak digunakan untuk verifikasi.')).toBeInTheDocument()
    expect(screen.getByText('KSU-1048')).toBeInTheDocument()
    expect(screen.getByText('Unik')).toBeInTheDocument()
    expect(screen.getByText('27 Nov 2026 · 11:40 WIB')).toBeInTheDocument()
    expect(screen.getByText('Ringkasan Belanja Pemohon')).toBeInTheDocument()
    expect(screen.getByLabelText('Pesan ke Pemohon')).toHaveAttribute('readonly')
    expect(screen.getByLabelText('Catatan Internal Pengurus')).toHaveAttribute('readonly')
    expect(screen.getByText(/Kunci versi aktif/)).toBeInTheDocument()
    for (const label of ['Minta Revisi', 'Tolak', 'Setujui']) {
      expect(screen.getByRole('button', { name: label })).toHaveAttribute('aria-disabled', 'true')
    }
    reviewView.unmount()

    setupCrm('members/KSU-ANG-0019')
    expect(screen.getByRole('heading', { name: 'Ibu Sri Wahyuni' })).toBeInTheDocument()
    expect(screen.getAllByText('KSU-ANG-0019').length).toBeGreaterThan(0)
    expect(screen.getByText('12 Jan 2026')).toBeInTheDocument()
    expect(screen.getByText('Ratna Sari')).toBeInTheDocument()
    expect(screen.getByText('Harga Reguler Default')).toBeInTheDocument()
    expect(screen.getByText('Tarif Khusus Anggota')).toBeInTheDocument()
    expect(screen.getByText('Terkunci Proposal')).toBeInTheDocument()
    expect(screen.getByText('Kebijakan Pencabutan & Audit')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cabut Status Anggota' })).toHaveAttribute('aria-disabled', 'true')
  })

  it('supports member list status tabs, duplicate check badges, and complaint channel filter', async () => {
    const user = userEvent.setup()
    const listView = setupCrm('members')
    expect(screen.getByText('Menampilkan 2 dari 2 anggota')).toBeInTheDocument()
    expect(screen.getAllByText('Ratna Sari').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Harga Reguler Default').length).toBeGreaterThan(0)

    const statusTabs = screen.getByRole('group', { name: 'Filter status anggota koperasi' })
    await user.click(within(statusTabs).getByRole('button', { name: 'Ditolak' }))
    expect(screen.getByText('Belum ada pengajuan anggota yang ditolak.')).toBeInTheDocument()
    await user.click(within(statusTabs).getByRole('button', { name: 'Dicabut' }))
    expect(screen.getByText('Belum ada anggota dengan status dicabut.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Reset Filter' }))
    expect(screen.getByText('Ibu Sri Wahyuni')).toBeInTheDocument()
    listView.unmount()

    const reqView = setupCrm('members/requests')
    expect(screen.getAllByText('Unik').length).toBe(2)
    expect(screen.getByText('27 Nov 2026 · 11:40 WIB')).toBeInTheDocument()
    expect(screen.getByText('Menampilkan 2 dari 2 pengajuan')).toBeInTheDocument()
    reqView.unmount()

    const complaintsView = setupCrm('complaints')
    expect(screen.getByText('Menampilkan 1 dari 1 keluhan')).toBeInTheDocument()
    const channelSelect = screen.getByRole('combobox', { name: 'Filter kanal keluhan' })
    await user.click(channelSelect)
    await user.click(screen.getByRole('option', { name: 'Kasir POS' }))
    expect(screen.getByText('Tidak ada keluhan yang cocok.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Reset Filter' }))
    expect(channelSelect).toHaveTextContent('Semua Kanal')
    expect(screen.getByText('KLH-2026-042')).toBeInTheDocument()
    complaintsView.unmount()

    setupCrm('complaints/KLH-2026-042')
    expect(screen.getByText('Storefront')).toBeInTheDocument()
    expect(screen.getByText('27 Nov 2026 · 10:10 WIB')).toBeInTheDocument()
  })

  it('supports Reset Filter on Members and Complaints and separates internal vs public follow-up visibility', async () => {
    const user = userEvent.setup()
    const membersView = setupCrm('members/requests')
    expect(screen.getByText(/NIK tidak diperlukan/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Reset Filter' })).not.toBeInTheDocument()

    const memberSearch = screen.getByRole('searchbox', { name: 'Cari nama atau Nomor Buku Induk' })
    await user.type(memberSearch, 'Aminah')
    expect(screen.getByText('Ibu Siti Aminah')).toBeInTheDocument()
    expect(screen.queryByText('Bapak Sugiarto')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Reset Filter' }))
    expect(memberSearch).toHaveValue('')
    expect(screen.getByText('Bapak Sugiarto')).toBeInTheDocument()
    membersView.unmount()

    const complaintsView = setupCrm('complaints')
    expect(screen.queryByRole('button', { name: 'Reset Filter' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Selesai' }))
    expect(screen.getByText('Tidak ada keluhan yang cocok.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Reset Filter' }))
    expect(screen.getByText('KLH-2026-042')).toBeInTheDocument()
    complaintsView.unmount()

    setupCrm('complaints/KLH-2026-042')
    expect(screen.getByRole('button', { name: 'Tandai Selesai' })).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByText('Publik · Tampil di Pelanggan')).toBeInTheDocument()
    expect(screen.getByText('Catatan Internal · Tersembunyi')).toBeInTheDocument()
    expect(screen.getByText('Tidak Mengubah Stok atau Kas')).toBeInTheDocument()

    await user.click(screen.getByRole('combobox', { name: 'Visibilitas' }))
    await user.click(screen.getByRole('option', { name: 'Balasan ke Pelanggan' }))
    await user.type(screen.getByLabelText('Balasan ke Pelanggan', { exact: true }), 'Pesanan pengganti sedang disiapkan.')
    await user.click(screen.getByRole('button', { name: 'Simpan Tindak Lanjut' }))

    const newItem = screen.getByText('Pesanan pengganti sedang disiapkan.').closest('li')
    expect(newItem).toHaveTextContent('Publik · Tampil di Pelanggan')
    expect(screen.getByLabelText('Status Keluhan')).toHaveValue('Perlu Tindak Lanjut')
  })
})
