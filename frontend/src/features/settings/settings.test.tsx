import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useParams } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { createMockApi } from '../../application/mock'
import type { StoreScope } from '../../application/contracts'
import { DesignProvider } from '../../design'
import { SettingsAuditScreens } from './SettingsAuditScreens'

const scope: StoreScope = { organizationId: 'ksu-harapan', storeId: 'harapan-pusat' }

function setup(section: string, storeScope = scope) {
  const api = createMockApi()
  const session = api.authenticate('ratna@harapan.test', 'Ritel-Demo-2026')
  const data = api.admin(session, storeScope)
  function Routed() {
    const params = useParams()
    const routeSection = params['*'] || section
    return <SettingsAuditScreens section={routeSection} data={data} storeId={storeScope.storeId} />
  }
  const view = render(<DesignProvider><MemoryRouter initialEntries={[`/workspace/${storeScope.storeId}/${section}`]}>
    <Routes><Route path="/workspace/:storeId/*" element={<Routed />} /></Routes>
  </MemoryRouter></DesignProvider>)
  return { ...view, api, session, data }
}

afterEach(cleanup)

describe('FE-08 settings and organization audit mock views', () => {
  it('shows only seeded scoped activity, filters it, and links to read-only details', async () => {
    const user = userEvent.setup()
    setup('audit')
    expect(screen.getByRole('heading', { name: 'Audit Aktivitas Organisasi' })).toBeInTheDocument()
    expect(screen.getByRole('row', { name: /Shift kasir dibuka/ })).toHaveTextContent('SHF-081')
    expect(screen.getByRole('row', { name: /Opname perlu hitung ulang/ })).toHaveTextContent('OPN-2026-019')
    expect(screen.getByRole('row', { name: /Pengajuan anggota diterima/ })).toHaveTextContent('ANG-2026-0148')
    expect(screen.queryByText('ANG-2026-0146')).not.toBeInTheDocument()

    await user.type(screen.getByRole('searchbox', { name: 'Cari pelaku, tindakan, atau ringkasan…' }), 'Budi')
    expect(screen.getAllByRole('row')).toHaveLength(2)
    const row = screen.getByRole('row', { name: /Opname perlu hitung ulang/ })
    await user.click(within(row).getByRole('link', { name: /Opname perlu hitung ulang/ }))
    expect(await screen.findByRole('heading', { name: 'Detail Aktivitas' })).toBeInTheDocument()
    expect(screen.getByText('opname-019')).toBeInTheDocument()
    expect(screen.getByText(/hanya menampilkan aktivitas yang tersedia/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /hapus|ubah|simpan|approve/i })).not.toBeInTheDocument()
  })

  it('keeps unapproved policy switches disabled and reads current states as policy only', () => {
    setup('settings/policies')
    expect(screen.getByRole('switch', { name: 'Ambil di gerai' })).toBeChecked()
    expect(screen.getByRole('switch', { name: 'Barang tambahan dipisah dari pesanan awal' })).toBeChecked()
    expect(screen.getByRole('switch', { name: 'Kuantitas barang menggunakan bilangan bulat' })).toBeChecked()
    expect(screen.getByRole('switch', { name: 'Kedaluwarsa otomatis' })).toBeDisabled()
    expect(screen.getByRole('switch', { name: 'Pembatalan setelah pesanan disiapkan' })).toBeDisabled()
    expect(screen.getAllByText(/Menunggu keputusan kebijakan/)).toHaveLength(3)
  })

  it('uses the exact receipt example and never reports a successful settings save', () => {
    setup('settings/pos')
    expect(screen.getAllByText('TRX-081-043')).toHaveLength(2)
    expect(screen.getAllByText('Rp 107.000')).toHaveLength(1)
    expect(screen.getByRole('button', { name: 'Simpan Perubahan' })).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByText(/Penyimpanan pengaturan belum tersedia/)).toBeInTheDocument()
    expect(screen.queryByText(/berhasil disimpan/i)).not.toBeInTheDocument()
  })

  it('routes the settings hub to canonical existing pages and FE-08 views', () => {
    setup('settings')
    expect(screen.getByRole('link', { name: /Akun & keamanan/ })).toHaveAttribute('href', '/workspace/harapan-pusat/account/security')
    expect(screen.getByRole('link', { name: /Profil & jam gerai/ })).toHaveAttribute('href', '/workspace/harapan-pusat/settings/store')
    expect(screen.getByRole('link', { name: /Tim & staf/ })).toHaveAttribute('href', '/workspace/harapan-pusat/settings/team')
    expect(screen.getByRole('link', { name: /Audit aktivitas/ })).toHaveAttribute('href', '/workspace/harapan-pusat/audit')
    expect(screen.getByRole('link', { name: /Kasir & pratinjau struk/ })).toHaveAttribute('href', '/workspace/harapan-pusat/settings/pos')
  })
})
