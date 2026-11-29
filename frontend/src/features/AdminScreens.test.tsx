import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useParams } from 'react-router-dom'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { createMockApi } from '../application/mock'
import type { CandidateApi, Session, StoreScope } from '../application/contracts'
import { DesignProvider } from '../design'
import { AdminScreens } from './AdminScreens'

const password = 'Ritel-Demo-2026'
const centralScope: StoreScope = { organizationId: 'ksu-harapan', storeId: 'harapan-pusat' }
const westScope: StoreScope = { organizationId: 'ksu-harapan', storeId: 'sembako-barat' }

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

function RoutedAdmin({
  api,
  session,
  scope,
}: Readonly<{
  api: CandidateApi
  session: Session
  scope: StoreScope
}>) {
  const { '*': section = 'overview' } = useParams()
  return <AdminScreens section={section} session={session} api={api} scope={scope} />
}

function expectButtonDisabled(button: HTMLElement) {
  expect(button).toHaveAttribute('aria-disabled', 'true')
}

function expectButtonEnabled(button: HTMLElement) {
  expect(button).not.toHaveAttribute('aria-disabled', 'true')
  expect(button).toBeEnabled()
}

function renderAdmin(section: string, options?: { email?: string; scope?: StoreScope }) {
  const api = createMockApi()
  const session = api.authenticate(options?.email ?? 'ratna@harapan.test', password)
  const scope = options?.scope ?? centralScope
  const initialEntry = `/workspace/${scope.storeId}/${section}`
  return {
    api,
    session,
    ...render(
      <DesignProvider>
        <MemoryRouter initialEntries={[initialEntry]}>
          <Routes>
            <Route path="/workspace/:storeId/*" element={<RoutedAdmin api={api} session={session} scope={scope} />} />
          </Routes>
        </MemoryRouter>
      </DesignProvider>,
    ),
  }
}

describe('AdminScreens', () => {
  it('separates paid sales, unpaid orders, active shift, and isolated draft store on Dashboard', () => {
    const central = renderAdmin('overview')
    expect(screen.getByRole('heading', { name: 'Ringkasan Toko Harapan Pusat' })).toBeInTheDocument()
    expect(screen.getAllByText('Rp 4.825.000').length).toBeGreaterThan(0)
    expect(screen.getByText(/9 pesanan belum dibayar \(Rp 542\.000\)/)).toBeInTheDocument()
    expect(screen.getByText('Shift SHF-081')).toBeInTheDocument()
    expect(screen.getByText('Shift kasir dibuka')).toBeInTheDocument()
    central.unmount()

    renderAdmin('overview', { scope: westScope })
    expect(screen.getByRole('heading', { name: 'Ringkasan Unit Sembako Barat' })).toBeInTheDocument()
    expect(screen.getByText('Draf')).toBeInTheDocument()
    expect(screen.getByText('Belum Ada Shift')).toBeInTheDocument()
    expect(screen.getByText('0 Pengajuan')).toBeInTheDocument()
    expect(screen.getByText('Belum ada tindak lanjut untuk gerai ini.')).toBeInTheDocument()
    expect(screen.getAllByText('Rp 0').length).toBeGreaterThan(0)
    expect(screen.queryByText('Rp 4.825.000')).not.toBeInTheDocument()
    expect(screen.queryByText('OPN-2026-019')).not.toBeInTheDocument()
  })

  it('filters notifications by category and supports marking single and all notifications read', async () => {
    const user = userEvent.setup()
    renderAdmin('notifications')

    expect(screen.getByRole('heading', { name: 'Notifikasi Operasional' })).toBeInTheDocument()
    expect(screen.getByText('3 Belum Dibaca')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
    const openLinks = screen.getAllByRole('link', { name: 'Buka Tautan' })
    expect(openLinks).toHaveLength(3)
    expect(openLinks[1]).toHaveAttribute('href', '/workspace/harapan-pusat/approvals/OPN-2026-019')

    await user.click(screen.getByRole('button', { name: 'Persetujuan' }))
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.queryByText('Shift kasir dibuka')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Stok Menipis' }))
    expect(screen.getByText('Tidak ada notifikasi pada kategori ini.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Reset Filter' }))
    expect(screen.getAllByRole('listitem')).toHaveLength(3)

    await user.click(screen.getByRole('button', { name: 'Kasir & Shift' }))
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByText('Shift kasir dibuka')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Semua' }))
    const markButtons = screen.getAllByRole('button', { name: 'Tandai Dibaca' })
    expect(markButtons).toHaveLength(3)

    await user.click(markButtons[0])
    expect(screen.getByText('2 Belum Dibaca')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Tandai Dibaca' })).toHaveLength(2)

    const markAll = screen.getByRole('button', { name: 'Tandai Semua Dibaca' })
    expectButtonEnabled(markAll)
    await user.click(markAll)
    expect(screen.getByText('0 Belum Dibaca')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Tandai Dibaca' })).not.toBeInTheDocument()
    expectButtonDisabled(markAll)
  })

  it('filters approvals queue with search/reset and renders dynamic snapshots on ApprovalDetail', async () => {
    const user = userEvent.setup()
    const approvalsView = renderAdmin('approvals')

    expect(screen.getByRole('heading', { name: 'Antrean Persetujuan Operasional' })).toBeInTheDocument()
    expect(screen.getByText('Menampilkan 4 dari 4 pengajuan')).toBeInTheDocument()
    const opnameRow = screen.getByRole('row', { name: /OPN-2026-019/ })
    expect(within(opnameRow).getByText('Tertahan')).toBeInTheDocument()
    const memberRow = screen.getByRole('row', { name: /ANG-2026-0148/ })
    expect(within(memberRow).getByText('Siap Diputuskan')).toBeInTheDocument()
    const returnRow = screen.getByRole('row', { name: /RET-2026-004/ })
    expect(within(returnRow).getByText('Tertahan')).toBeInTheDocument()
    expect(screen.getByText(/Persetujuan pengembalian dana tetap ditahan sampai kebijakan retur tunai disahkan/)).toBeInTheDocument()

    const searchInput = screen.getByRole('searchbox', { name: 'Cari kode, judul, atau pemohon…' })
    await user.type(searchInput, 'Siti')
    expect(screen.getByText('Menampilkan 1 dari 4 pengajuan')).toBeInTheDocument()
    expect(screen.getByRole('row', { name: /ANG-2026-0148/ })).toBeInTheDocument()
    expect(screen.queryByRole('row', { name: /OPN-2026-019/ })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Reset Filter' }))
    expect(searchInput).toHaveValue('')
    expect(screen.getByText('Menampilkan 4 dari 4 pengajuan')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Anggota Baru' }))
    expect(screen.getByRole('row', { name: /ANG-2026-0148/ })).toBeInTheDocument()
    expect(screen.queryByRole('row', { name: /OPN-2026-019/ })).not.toBeInTheDocument()
    expect(screen.queryByText(/kebijakan retur tunai disahkan/)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Disetujui' }))
    expect(screen.getByText('Tidak ada pengajuan pada tampilan ini.')).toBeInTheDocument()
    approvalsView.unmount()

    const opnameDetail = renderAdmin('approvals/OPN-2026-019')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('OPN-2026-019')
    expect(screen.getByText('95 sak')).toBeInTheDocument()
    expect(screen.getByText('27 Nov 2026 · 13:10 WIB')).toBeInTheDocument()
    expectButtonDisabled(screen.getByRole('button', { name: 'Tolak Pengajuan' }))
    expectButtonDisabled(screen.getByRole('button', { name: 'Tinjau Konflik Stok' }))
    opnameDetail.unmount()

    const memberDetail = renderAdmin('approvals/ANG-2026-0148')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('ANG-2026-0148')
    expect(screen.getByText('KSU-1048')).toBeInTheDocument()
    expect(screen.getByText('Anggota Aktif')).toBeInTheDocument()
    expect(screen.getByText('27 Nov 2026 · 11:40 WIB')).toBeInTheDocument()
    expectButtonDisabled(screen.getByRole('button', { name: 'Tolak Pengajuan' }))
    expectButtonDisabled(screen.getByRole('button', { name: 'Setujui Pengajuan' }))
    memberDetail.unmount()

    renderAdmin('approvals/RET-2026-004')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('RET-2026-004')
    expect(screen.getByText('Dampak Kas Shift')).toBeInTheDocument()
    expect(screen.getAllByText('Belum Diposting').length).toBeGreaterThan(0)
    expect(screen.getByText('27 Nov 2026 · 09:50 WIB')).toBeInTheDocument()
  })

  it('supports Team search, role filter, Reset Filter, Andi active-shift drawer, and InviteStaff live role preview', async () => {
    const user = userEvent.setup()
    renderAdmin('settings/team')

    expect(screen.getByRole('heading', { name: 'Tim & Staf Gerai' })).toBeInTheDocument()
    expect(screen.getByText('Menampilkan 4 dari 5 staf')).toBeInTheDocument()
    expect(screen.getAllByText('Diperbarui 27 Nov 2026').length).toBeGreaterThan(0)
    expect(screen.queryByRole('button', { name: 'Reset Filter' })).not.toBeInTheDocument()

    const searchInput = screen.getByRole('searchbox', { name: 'Cari nama atau email staf…' })
    await user.type(searchInput, 'Dewi')
    expect(screen.getByRole('row', { name: /Dewi Lestari/ })).toBeInTheDocument()
    expect(screen.queryByRole('row', { name: /Andi Wijaya/ })).not.toBeInTheDocument()

    const resetButton = screen.getByRole('button', { name: 'Reset Filter' })
    await user.click(resetButton)
    expect(searchInput).toHaveValue('')
    expect(screen.getByRole('row', { name: /Andi Wijaya/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Reset Filter' })).not.toBeInTheDocument()

    const roleSelect = screen.getByRole('combobox', { name: 'Peran staf' })
    await user.click(roleSelect)
    await user.click(screen.getByRole('option', { name: 'Kasir' }))
    expect(screen.getByRole('row', { name: /Andi Wijaya/ })).toBeInTheDocument()
    expect(screen.queryByRole('row', { name: /Ratna Sari/ })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Reset Filter' }))
    expect(roleSelect).toHaveTextContent('Peran: Semua')

    const inviteTrigger = screen.getByRole('button', { name: 'Undang Staf' })
    await user.click(inviteTrigger)
    const inviteDialog = screen.getByRole('dialog', { name: 'Undang Staf Baru' })
    expect(inviteDialog).toBeInTheDocument()
    expect(within(inviteDialog).getByText('Ringkasan Kewenangan Peran: Kasir')).toBeInTheDocument()
    expect(within(inviteDialog).getByText('Terima Bayar')).toBeInTheDocument()

    const inviteRoleSelect = within(inviteDialog).getByRole('combobox', { name: 'Peran operasional' })
    await user.click(inviteRoleSelect)
    await user.click(within(inviteDialog).getByRole('option', { name: 'Petugas CRM' }))
    expect(within(inviteDialog).getByText('Ringkasan Kewenangan Peran: Petugas CRM')).toBeInTheDocument()
    expect(within(inviteDialog).getByText('Ajukan Verifikasi')).toBeInTheDocument()

    await user.click(inviteRoleSelect)
    await user.click(within(inviteDialog).getByRole('option', { name: 'Admin Organisasi' }))
    expect(within(inviteDialog).getByText('Ringkasan Kewenangan Peran: Admin Organisasi')).toBeInTheDocument()
    expect(within(inviteDialog).getAllByText('Penuh').length).toBeGreaterThan(0)
    expectButtonDisabled(within(inviteDialog).getByRole('button', { name: 'Kirim Undangan' }))
    await user.click(inviteDialog)
    expect(screen.queryByRole('dialog', { name: 'Undang Staf Baru' })).not.toBeInTheDocument()
    expect(inviteTrigger).toHaveFocus()

    const andiRow = screen.getByRole('row', { name: /Andi Wijaya/ })
    const manageLink = within(andiRow).getByRole('link', { name: 'Atur Akses' })
    await user.click(manageLink)

    const drawer = screen.getByRole('dialog', { name: 'Andi Wijaya' })
    expect(drawer).toHaveTextContent('Shift #SHF-081')
    expectButtonDisabled(within(drawer).getByRole('button', { name: 'Nonaktifkan' }))
    expectButtonDisabled(within(drawer).getByRole('button', { name: 'Simpan Perubahan' }))

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: 'Andi Wijaya' })).not.toBeInTheDocument()
    expect(manageLink).toHaveFocus()
  })

  it('supports RoleMatrix role focus filter, StoreProfile non-public notice, Account session controls, and ActivityHistory filters', async () => {
    const user = userEvent.setup()

    const rolesView = renderAdmin('settings/roles')
    expect(screen.getAllByRole('columnheader')).toHaveLength(5)
    await user.click(screen.getByRole('button', { name: 'Kasir' }))
    expect(screen.getAllByRole('columnheader')).toHaveLength(2)
    expect(screen.getByRole('columnheader', { name: 'Kasir' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Semua Peran' }))
    expect(screen.getAllByRole('columnheader')).toHaveLength(5)
    rolesView.unmount()

    const storeView = renderAdmin('settings/store')
    expect(screen.getByText(/Non-publik memblokir pesanan baru; pesanan lama tetap dapat diakses/)).toBeInTheDocument()
    expect(screen.getByText('/s/harapan-pusat')).toBeInTheDocument()
    storeView.unmount()

    const accountView = renderAdmin('account')
    expect(screen.getByText('Peramban Web · Sesi terverifikasi gerai aktif')).toBeInTheDocument()
    expectButtonDisabled(screen.getByRole('button', { name: 'Cabut Sesi Lain' }))
    accountView.unmount()

    renderAdmin('settings/activity')
    expect(screen.getByText('Menampilkan 3 dari 3 aktivitas')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Shift kasir dibuka/ })).toHaveAttribute('href', '/workspace/harapan-pusat/settings/team/andi')
    expect(screen.getByText('Andi Wijaya')).toBeInTheDocument()

    const activitySearch = screen.getByRole('searchbox', { name: 'Cari aktivitas…' })
    await user.type(activitySearch, 'OPN-2026-019')
    expect(screen.getByText('Menampilkan 1 dari 3 aktivitas')).toBeInTheDocument()

    const periodSelect = screen.getByRole('combobox', { name: 'Periode aktivitas' })
    await user.click(periodSelect)
    await user.click(screen.getByRole('option', { name: '7 Hari Terakhir' }))
    expect(screen.getByText('Belum ada aktivitas di gerai ini.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Reset Filter' }))
    expect(activitySearch).toHaveValue('')
    expect(periodSelect).toHaveTextContent('Semua Periode')
    expect(screen.getByText('Menampilkan 3 dari 3 aktivitas')).toBeInTheDocument()
  })

  it('shows Akses Tidak Tersedia for cross-tenant admin scope', () => {
    renderAdmin('overview', { email: 'hendra@tani.test', scope: centralScope })

    expect(screen.getByRole('heading', { name: 'Akses Tidak Tersedia' })).toBeInTheDocument()
    expect(screen.getByText('Akun ini tidak memiliki izin untuk membuka halaman tersebut.')).toBeInTheDocument()
    expect(screen.queryByText('Rp 4.825.000')).not.toBeInTheDocument()
  })
})
