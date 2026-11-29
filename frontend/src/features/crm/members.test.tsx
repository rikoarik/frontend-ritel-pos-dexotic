import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { createMockApi } from '../../application/mock'
import type { CrmData } from '../../application/contracts'
import { DesignProvider } from '../../design'
import { CrmScreens } from '../CrmScreens'

const scope = { organizationId: 'ksu-harapan', storeId: 'harapan-pusat' }

function setupMembersScreen(section: string, modifyData?: (data: CrmData) => CrmData) {
  const mockApi = createMockApi()
  const api = modifyData ? { ...mockApi, crm: (...args: Parameters<typeof mockApi.crm>) => modifyData(mockApi.crm(...args)) } : mockApi
  const session = api.authenticate('dewi@harapan.test', 'Ritel-Demo-2026')
  return render(
    <DesignProvider>
      <MemoryRouter>
        <CrmScreens section={section} api={api} session={session} scope={scope} />
      </MemoryRouter>
    </DesignProvider>,
  )
}

describe('CRM Membership parity screens', () => {
  it('renders member directory subnav, pilot tariff badge, status tabs, and separation notice', async () => {
    const user = userEvent.setup()
    setupMembersScreen('members')

    expect(screen.getByRole('link', { name: 'Anggota Aktif' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Antrean Pengajuan' })).toHaveAttribute('href', '/workspace/harapan-pusat/members/requests')
    expect(screen.getByText('Tarif Aktif: Reguler (Kebijakan Pilot)')).toBeInTheDocument()
    expect(screen.getByText('Pemisahan Akun Pelanggan & Status Anggota')).toBeInTheDocument()
    expect(screen.getByText('Ibu Sri Wahyuni')).toBeInTheDocument()

    const statusTabs = screen.getByRole('group', { name: 'Filter status anggota koperasi' })
    await user.click(within(statusTabs).getByRole('button', { name: 'Ditolak' }))
    expect(screen.getByText('Belum ada pengajuan anggota yang ditolak.')).toBeInTheDocument()
    await user.click(within(statusTabs).getByRole('button', { name: 'Dicabut' }))
    expect(screen.getByText('Belum ada anggota dengan status dicabut.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Reset Filter' }))
    expect(screen.getByText('Bapak Hendro Wijaya')).toBeInTheDocument()
  })

  it('keeps rejected applications out of the pending queue but exposes them under Ditolak without granting membership', async () => {
    const user = userEvent.setup()
    const rejected = { id: 'ANG-2026-0146', customerId: 'ahmad-fauzi', name: 'Bapak Ahmad Fauzi', bookId: 'KSU-1046', status: 'Ditolak' as const, duplicateCheck: 'Perlu Pemeriksaan' as const }
    const withRejected = (data: CrmData): CrmData => ({ ...data, memberRequests: [...data.memberRequests, rejected] })

    const queue = setupMembersScreen('members/requests', withRejected)
    expect(screen.queryByText(rejected.id)).not.toBeInTheDocument()
    expect(screen.getByText('Menampilkan 2 dari 2 pengajuan')).toBeInTheDocument()
    queue.unmount()

    setupMembersScreen('members', withRejected)
    const tabs = screen.getByRole('group', { name: 'Filter status anggota koperasi' })
    await user.click(within(tabs).getByRole('button', { name: 'Ditolak' }))
    expect(screen.getByText(rejected.id)).toBeInTheDocument()
    expect(screen.getByText(rejected.bookId)).toBeInTheDocument()
    expect(screen.getByText('Perlu Pemeriksaan')).toBeInTheDocument()
    expect(screen.getByText('Menampilkan 1 dari 1 pengajuan')).toBeInTheDocument()
    expect(screen.queryByText('KSU-ANG-0019')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Detail' })).toHaveAttribute('href', '/workspace/harapan-pusat/members/requests/ANG-2026-0146')

  })

  it('labels rejected request detail as a closed decision, not a pending decision', () => {
    setupMembersScreen('members/requests/ANG-2026-0146', data => ({
      ...data,
      memberRequests: [...data.memberRequests, {
        id: 'ANG-2026-0146', customerId: 'ahmad-fauzi', name: 'Bapak Ahmad Fauzi',
        bookId: 'KSU-1046', status: 'Ditolak',
      }],
    }))

    expect(screen.getByText('Pengajuan ini telah ditolak. Keputusan dan catatannya tidak dapat diubah pada tahap ini.')).toBeInTheDocument()
    expect(screen.queryByText('Keputusan status anggota menunggu aturan persetujuan.')).not.toBeInTheDocument()
  })

  it('does not list a customer with a stale member ID as active without member status', () => {
    setupMembersScreen('members', data => ({
      ...data,
      customers: data.customers.map(customer => customer.id === 'siti-aminah'
        ? { ...customer, memberId: 'KSU-ANG-9999' }
        : customer),
    }))

    expect(screen.queryByText('KSU-ANG-9999')).not.toBeInTheDocument()
    expect(screen.getByText('Menampilkan 2 dari 2 anggota')).toBeInTheDocument()
  })

  it('does not expose the member-detail view for a customer with an unverified book ID', () => {
    setupMembersScreen('members/KSU-ANG-9999', data => ({
      ...data,
      customers: data.customers.map(customer => customer.id === 'siti-aminah'
        ? { ...customer, memberId: 'KSU-ANG-9999' }
        : customer),
    }))

    expect(screen.getByText('Data tidak ditemukan')).toBeInTheDocument()
    expect(screen.queryByText('Kebijakan Harga')).not.toBeInTheDocument()
  })

  it('renders request queue back link, NIK not required badge, duplicate check badges, and sync notice', () => {
    setupMembersScreen('members/requests')

    expect(screen.getByRole('link', { name: 'Kembali ke Daftar Anggota' })).toHaveAttribute('href', '/workspace/harapan-pusat/members')
    expect(screen.getByRole('link', { name: 'Antrean Pengajuan' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByText('NIK Tidak Wajib')).toBeInTheDocument()
    expect(screen.getAllByText('Unik')).toHaveLength(2)
    expect(screen.getByText('Sinkronisasi Antrean Operasional')).toBeInTheDocument()
  })

  it('supports keyboard search and reset within the pending queue without changing its status scope', async () => {
    const user = userEvent.setup()
    setupMembersScreen('members/requests')

    const search = screen.getByRole('searchbox', { name: 'Cari nama atau Nomor Buku Induk' })
    await user.click(search)
    await user.keyboard('KSU-1047')
    expect(screen.getByText('ANG-2026-0147')).toBeInTheDocument()
    expect(screen.queryByText('ANG-2026-0148')).not.toBeInTheDocument()
    expect(screen.getByText('Menampilkan 1 dari 2 pengajuan')).toBeInTheDocument()

    await user.tab()
    expect(screen.getByRole('button', { name: 'Reset Filter' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(search).toHaveValue('')
    expect(screen.getByText('ANG-2026-0148')).toBeInTheDocument()
  })

  it('renders request review details, visibility badges, readonly fields, and disabled decision buttons', () => {
    setupMembersScreen('members/requests/ANG-2026-0148')

    expect(screen.getByText('Data Pengajuan & Pemeriksaan Buku Induk')).toBeInTheDocument()
    // The applicant name renders twice by design: once in the compact review summary
    // and once in the full detail list inside the collapsible details section.
    expect(screen.getAllByText('Ibu Siti Aminah')).toHaveLength(2)
    expect(screen.getByText('KSU-1048')).toBeInTheDocument()
    expect(screen.getByText('Unik')).toBeInTheDocument()
    expect(screen.getByText('Tampil di Pelanggan')).toBeInTheDocument()
    expect(screen.getByText('Internal · Tersembunyi')).toBeInTheDocument()
    expect(screen.getByLabelText('Pesan ke Pemohon')).toHaveAttribute('readonly')
    expect(screen.getByLabelText('Catatan Internal Pengurus')).toHaveAttribute('readonly')
    for (const label of ['Minta Revisi', 'Tolak', 'Setujui']) {
      expect(screen.getByRole('button', { name: label })).toHaveAttribute('aria-disabled', 'true')
    }
  })

  it('renders member detail policy switches (checked vs unchecked, both disabled) and disabled revocation', () => {
    setupMembersScreen('members/KSU-ANG-0019')

    const regularSwitch = screen.getByRole('switch', { name: 'Harga Reguler Default aktif terkunci' })
    const memberSwitch = screen.getByRole('switch', { name: 'Tarif Khusus Anggota terkunci proposal' })

    expect(regularSwitch).toBeChecked()
    expect(regularSwitch).toBeDisabled()
    expect(memberSwitch).not.toBeChecked()
    expect(memberSwitch).toBeDisabled()
    expect(screen.getByText('Aktif · Terkunci')).toBeInTheDocument()
    expect(screen.getByText('Terkunci Proposal')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cabut Status Anggota' })).toHaveAttribute('aria-disabled', 'true')
  })
})
