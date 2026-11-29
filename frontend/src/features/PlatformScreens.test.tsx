import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { createMockApi } from '../application/mock'
import { DesignProvider } from '../design'
import { PlatformScreens } from './PlatformScreens'

function PlatformHarness({ initialPath }: { initialPath: string }) {
  const api = createMockApi()
  const session = api.authenticate('bagus@platform.test', 'Ritel-Demo-2026')

  function RouteTarget() {
    const params = useParams()
    const { pathname } = useLocation()
    const section = (params['*'] ?? '').replace(/\/+$/, '')
    return (
      <>
        <div data-testid="location-path">{pathname}</div>
        <PlatformScreens section={section} session={session} api={api} />
      </>
    )
  }

  return (
    <DesignProvider>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/platform" element={<RouteTarget />} />
          <Route path="/platform/*" element={<RouteTarget />} />
        </Routes>
      </MemoryRouter>
    </DesignProvider>
  )
}

function renderPlatform(initialPath = '/platform') {
  return render(<PlatformHarness initialPath={initialPath} />)
}

function expectDisabledAction(button: HTMLElement) {
  expect(button).toHaveAttribute('aria-disabled', 'true')
}

describe('PlatformScreens', () => {
  it('shows canonical platform overview KPIs, 4 queue items, service status, and zero tenant sales or opname leakage', () => {
    renderPlatform('/platform')

    expect(screen.getByRole('heading', { name: 'Ringkasan Platform' })).toBeInTheDocument()
    expect(screen.getByText('2 dari 4')).toBeInTheDocument()
    expect(screen.getByText('2 dari 5')).toBeInTheDocument()
    expect(screen.getByText('2 Tertunda')).toBeInTheDocument()
    expect(screen.getAllByText('Lambat Ringan').length).toBeGreaterThan(0)

    expect(screen.getByText(/Koperasi Warga Mandiri \(KWM-BDG\)/)).toBeInTheDocument()
    expect(screen.getByText(/Unit Sembako Barat \(KSU-HPN\)/)).toBeInTheDocument()
    expect(screen.getByText(/\/s\/sembako-barat/)).toBeInTheDocument()
    expect(screen.getByText(/Andi Setiawan · KSU Harapan/)).toBeInTheDocument()
    expect(screen.getByText(/Layanan AI \(410 ms\) & Tiket #TKT-104/)).toBeInTheDocument()
    expect(screen.getByText('Kesiapan & Status Layanan')).toBeInTheDocument()

    expect(screen.queryByText(/OPN-2026-019/)).not.toBeInTheDocument()
    expect(screen.queryByText(/4\.825\.000/)).not.toBeInTheDocument()

    expectDisabledAction(screen.getByRole('button', { name: 'Undang Admin' }))
  })

  it('filters OrganizationList with search, status tabs, and Reset Filter', async () => {
    const user = userEvent.setup()
    renderPlatform('/platform/organizations')

    expect(screen.getByRole('heading', { name: 'Organisasi' })).toBeInTheDocument()
    expect(screen.getByText('Menampilkan 4 dari 4 organisasi')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Reset Filter' })).not.toBeInTheDocument()

    await user.type(screen.getByRole('searchbox', { name: 'Cari nama atau kode organisasi…' }), 'Harapan')
    expect(screen.getByText('Menampilkan 1 dari 4 organisasi')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Koperasi Serba Usaha Harapan' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Koperasi Nelayan Bahari' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Reset Filter' }))
    expect(screen.getByText('Menampilkan 4 dari 4 organisasi')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Reset Filter' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Ditangguhkan' }))
    expect(screen.getByText('Menampilkan 1 dari 4 organisasi')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Koperasi Nelayan Bahari' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Reset Filter' }))
    expect(screen.getByText('Menampilkan 4 dari 4 organisasi')).toBeInTheDocument()
  })

  it('renders 4-tab OrganizationDetail, Status & Archive dialogs (UI-PL-05/12), quota bars, and disabled confirm actions', async () => {
    const user = userEvent.setup()
    renderPlatform('/platform/organizations/ksu-harapan')

    expect(screen.getByRole('heading', { name: 'Koperasi Serba Usaha Harapan' })).toBeInTheDocument()
    expectDisabledAction(screen.getByRole('button', { name: 'Edit Metadata' }))

    const changeStatusBtn = screen.getByRole('button', { name: 'Ubah Status' })
    await user.click(changeStatusBtn)
    const statusDialog = screen.getByRole('dialog', { name: 'Tangguhkan Organisasi?' })
    expect(statusDialog).toBeInTheDocument()
    expectDisabledAction(within(statusDialog).getByRole('button', { name: 'Terapkan Perubahan Status' }))
    await user.click(within(statusDialog).getByRole('button', { name: 'Batal' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    const quickTabButton = screen.getByRole('button', { name: 'Siklus & Akses →' })
    expect(quickTabButton).toHaveAttribute('data-rp-variant', 'ghost')

    await user.click(screen.getByRole('button', { name: 'Gerai & Kesiapan' }))
    expect(screen.getByRole('link', { name: 'Toko Harapan Pusat' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Unit Sembako Barat' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Kuota & Fitur' }))
    expect(screen.getByRole('heading', { name: 'Kuota Sumber Daya Organisasi' })).toBeInTheDocument()
    expect(screen.getByText('Paket Langganan')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Ringkasan & Kesiapan' }))
    await user.click(screen.getByRole('button', { name: 'Siklus & Akses →' }))
    expect(screen.getByRole('link', { name: 'Lihat Siklus Hidup' })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Lihat Siklus Hidup' }))
    expect(screen.getByRole('heading', { name: 'Siklus Hidup Organisasi' })).toBeInTheDocument()
    expect(screen.getByText(/1\. Draf/)).toBeInTheDocument()
    expect(screen.getByText(/2\. Uji Coba 14 Hari/)).toBeInTheDocument()
    expect(screen.getByText(/3\. Aktif Operasional/)).toBeInTheDocument()
    expect(screen.getByText(/4\. Ditangguhkan/)).toBeInTheDocument()
    expect(screen.getByText(/5\. Siap Diarsipkan \(Usulan\)/)).toBeInTheDocument()
    expect(screen.getByText('Tahap Saat Ini')).toBeInTheDocument()
    expect(screen.getByText(/5 tahun dalam mode baca-saja/)).toBeInTheDocument()
    expectDisabledAction(screen.getByRole('button', { name: 'Ubah Status' }))

    await user.click(screen.getByRole('button', { name: 'Ajukan Arsip' }))
    const archiveDialog = screen.getByRole('dialog', { name: 'Arsipkan Koperasi Serba Usaha Harapan?' })
    expect(archiveDialog).toBeInTheDocument()
    await user.type(within(archiveDialog).getByRole('textbox', { name: /Ketik Kode Organisasi untuk Konfirmasi/ }), 'KSU-HPN')
    expect(within(archiveDialog).getByText(/Kode organisasi cocok/)).toBeInTheDocument()
    expectDisabledAction(within(archiveDialog).getByRole('button', { name: 'Arsipkan Permanen' }))
    await user.click(within(archiveDialog).getByRole('button', { name: 'Batal' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('filters StoreList by organization, publication, and search with Reset Filter, and renders canonical /s/sembako-barat StoreDetail', async () => {
    const user = userEvent.setup()
    renderPlatform('/platform/stores')

    expect(screen.getByRole('heading', { name: 'Seluruh Gerai' })).toBeInTheDocument()
    expect(screen.getByText('Menampilkan 5 dari 5 gerai')).toBeInTheDocument()

    await user.click(screen.getByRole('combobox', { name: 'Organisasi' }))
    await user.click(screen.getByRole('option', { name: 'Koperasi Serba Usaha Harapan' }))
    expect(screen.getByText('Menampilkan 2 dari 5 gerai')).toBeInTheDocument()

    await user.click(screen.getByRole('combobox', { name: 'Publikasi' }))
    await user.click(screen.getByRole('option', { name: 'Draf' }))
    expect(screen.getByText('Menampilkan 1 dari 5 gerai')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Unit Sembako Barat' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Reset Filter' }))
    expect(screen.getByText('Menampilkan 5 dari 5 gerai')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Reset Filter' })).not.toBeInTheDocument()

    await user.type(screen.getByRole('searchbox', { name: 'Cari nama gerai atau slug…' }), 'sembako-barat')
    expect(screen.getByText('Menampilkan 1 dari 5 gerai')).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Unit Sembako Barat' }))
    expect(screen.getByTestId('location-path')).toHaveTextContent('/platform/stores/sembako-barat')
    expect(screen.getByRole('heading', { name: 'Unit Sembako Barat' })).toBeInTheDocument()
    expect(screen.getAllByText('/s/sembako-barat').length).toBeGreaterThan(0)
    expectDisabledAction(screen.getByRole('button', { name: 'Edit Metadata' }))
  })

  it('displays Access 8-account directory, Invite Dialog (UI-PL-09), Operator matrix & Security Drawer (UI-PL-13)', async () => {
    const user = userEvent.setup()
    renderPlatform('/platform/access')

    expect(screen.getByRole('heading', { name: 'Akses Platform & Admin Organisasi' })).toBeInTheDocument()
    expect(screen.getByText('r***i@ksuharapan.id')).toBeInTheDocument()
    expect(screen.getByText('h***a@tanisejahtera.id')).toBeInTheDocument()
    expect(screen.getByText('Undangan Tertunda Terbaru (2)')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '+ Undang Admin Organisasi' }))
    const inviteDialog = screen.getByRole('dialog', { name: 'Undang Admin Organisasi' })
    expect(inviteDialog).toBeInTheDocument()
    expectDisabledAction(within(inviteDialog).getByRole('button', { name: 'Kirim Undangan' }))
    await user.click(within(inviteDialog).getByRole('button', { name: 'Batal' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await user.type(screen.getByRole('searchbox', { name: 'Cari nama atau peran…' }), 'Ratna')
    expect(screen.queryByText('Hendra Wijaya')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Reset Filter' }))
    expect(screen.getByText('Hendra Wijaya')).toBeInTheDocument()

    const ratnaRow = screen.getByRole('row', { name: /Ratna Sari/ })
    const detailToggle = within(ratnaRow).getByRole('button', { name: 'Detail' })
    expect(detailToggle).toHaveAttribute('aria-expanded', 'false')

    await user.click(detailToggle)
    expect(detailToggle).toHaveAttribute('aria-expanded', 'true')
    expectDisabledAction(screen.getByRole('button', { name: 'Cabut Akses' }))
    expectDisabledAction(screen.getByRole('button', { name: 'Atur Ulang Kata Sandi' }))

    await user.click(detailToggle)
    expect(detailToggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('button', { name: 'Cabut Akses' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Direktori Pengguna' }))
    expect(screen.getByTestId('location-path')).toHaveTextContent('/platform/users')
    expect(screen.getByRole('heading', { name: 'Direktori Pengguna Platform' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Akses & Admin' })).toHaveAttribute('href', '/platform/access')
    expect(screen.getByRole('button', { name: 'Semua Akun (8)' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Operator Platform (2)' }))
    expect(screen.getByText(/b\*\*\*s@platform\.internal/)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Matriks Batas Wewenang Operator Platform' })).toBeInTheDocument()
    expect(screen.getAllByText('Diizinkan').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Dilarang Keras').length).toBeGreaterThan(0)

    await user.click(screen.getAllByRole('button', { name: 'Detail' })[0])
    const drawer = screen.getByRole('dialog', { name: 'Kontrol Keamanan & Akses Akun' })
    expect(drawer).toBeInTheDocument()
    expectDisabledAction(within(drawer).getByRole('button', { name: 'Reset MFA' }))
    await user.click(within(drawer).getAllByRole('button', { name: 'Tutup' })[0])
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('supports Audit search reset, Detail panel toggle, and paired navigation across Audit/Security and Features/AI', async () => {
    const user = userEvent.setup()
    renderPlatform('/platform/audit')

    expect(screen.getByRole('heading', { name: 'Keamanan & Audit Platform' })).toBeInTheDocument()
    await user.type(screen.getByRole('searchbox', { name: 'Cari tindakan atau target…' }), 'kesiapan')
    expect(screen.queryByText('Akses dibatasi')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Reset Filter' }))
    expect(screen.getByText('Akses dibatasi')).toBeInTheDocument()

    const auditRow = screen.getByRole('row', { name: /Tinjau kesiapan gerai/ })
    const detailBtn = within(auditRow).getByRole('button', { name: 'Detail' })
    await user.click(detailBtn)
    expect(screen.getByRole('heading', { name: 'Detail Peristiwa' })).toBeInTheDocument()
    expect(detailBtn).toHaveAttribute('aria-expanded', 'true')

    await user.click(screen.getByRole('button', { name: 'Tutup' }))
    expect(screen.queryByRole('heading', { name: 'Detail Peristiwa' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Kebijakan Keamanan' }))
    expect(screen.getByTestId('location-path')).toHaveTextContent('/platform/security')
    expect(screen.getByRole('heading', { name: 'Kebijakan Keamanan Platform' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Log Audit Platform' })).toHaveAttribute('href', '/platform/audit')

    cleanup()
    renderPlatform('/platform/features')
    expect(screen.getByRole('heading', { name: 'Manajemen Fitur & Rilis' })).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'Konfigurasi AI' }))
    expect(screen.getByTestId('location-path')).toHaveTextContent('/platform/ai/config')
    expect(screen.getByRole('heading', { name: 'Konfigurasi Penyedia AI & Batas' })).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'Pemakaian AI' }))
    expect(screen.getByTestId('location-path')).toHaveTextContent('/platform/ai/usage')
    expect(screen.getByRole('heading', { name: 'Penggunaan & Biaya AI' })).toBeInTheDocument()
  })

  it('keeps NewOrganization, NewStore, and Account mutations disabled', async () => {
    const user = userEvent.setup()

    renderPlatform('/platform/organizations/new')
    expectDisabledAction(screen.getByRole('button', { name: 'Simpan Organisasi' }))

    cleanup()
    renderPlatform('/platform/stores/new')
    expectDisabledAction(screen.getByRole('button', { name: 'Simpan Gerai' }))

    cleanup()
    renderPlatform('/platform/account')
    expectDisabledAction(screen.getByRole('button', { name: 'Simpan Perubahan' }))
    await user.click(screen.getByRole('button', { name: 'Keamanan & Kata Sandi' }))
    expectDisabledAction(screen.getByRole('button', { name: 'Ubah Kata Sandi' }))
  })

  it('renders Features table with 4th Paket & Langganan (Proposal) policy-locked tab, AI Config test panel, and AI Usage period switcher', async () => {
    const user = userEvent.setup()
    renderPlatform('/platform/features')

    expect(screen.getByRole('heading', { name: 'Manajemen Fitur & Rilis' })).toBeInTheDocument()
    expect(screen.getByText('Katalog & Pesan Ambil di Toko')).toBeInTheDocument()
    expect(screen.getByText('Asisten Belanja AI')).toBeInTheDocument()
    expect(screen.getByText('QRIS Dinamis & Pembayaran Online')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Paket & Langganan (Proposal)' }))
    expect(screen.getByText('Modul Non-Penagihan — Terkunci Kebijakan')).toBeInTheDocument()
    expectDisabledAction(screen.getByRole('button', { name: 'Aktifkan Paket Berlangganan' }))

    await user.click(screen.getByRole('link', { name: 'Konfigurasi AI' }))
    expect(screen.getByText('gemini-2.5-flash')).toBeInTheDocument()
    expect(screen.getByText('410 ms')).toBeInTheDocument()
    expect(screen.getByText('gemini-2.5-flash-lite')).toBeInTheDocument()
    expect(screen.getByText('92 ms')).toBeInTheDocument()
    expect(screen.getByDisplayValue('••••8F4A')).toBeInTheDocument()
    expect(screen.getByDisplayValue('> 45 detik')).toBeInTheDocument()
    expectDisabledAction(screen.getByRole('button', { name: 'Simpan Konfigurasi' }))

    await user.click(screen.getByRole('button', { name: 'Uji Koneksi & Riwayat AI' }))
    expect(screen.getByRole('heading', { name: 'Uji Koneksi & Riwayat AI' })).toBeInTheDocument()
    expect(screen.getByText('27 Nov 2026 · 14:10 WIB')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Jalankan Uji Koneksi' }))
    expect(screen.getByText(/Pemeriksaan baca-saja selesai: gemini-2\.5-flash merespons dalam 410 ms/)).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Pemakaian AI' }))
    expect(screen.getByText('48.920')).toBeInTheDocument()
    expect(screen.getByText('18,4 Jt')).toBeInTheDocument()
    expect(screen.getByText('Rp 1.482.000')).toBeInTheDocument()
    expect(screen.getByText('20.510')).toBeInTheDocument()
    expect(screen.getByText('7,8 Jt')).toBeInTheDocument()
    expect(screen.getByText('Rp 628.000')).toBeInTheDocument()
    expect(screen.getByText('Tertinggi 84% dari kuota')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '7 Hari' }))
    expect(screen.getByText('11.840')).toBeInTheDocument()
    expect(screen.getByText('Rp 362.000')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Atur Konfigurasi AI' })).toHaveAttribute('href', '/platform/ai/config')
  })

  it('renders Analytics canonical KPIs and supports interactive Support ticket filtering, incident link, and reply submission', async () => {
    const user = userEvent.setup()
    renderPlatform('/platform/analytics')

    expect(screen.getByRole('heading', { name: 'Analitik Platform' })).toBeInTheDocument()
    expect(screen.getByText('3.220')).toBeInTheDocument()
    expect(screen.getByText('99,4%')).toBeInTheDocument()
    expect(screen.getByText('13')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Lihat Pemakaian AI →' })).toHaveAttribute('href', '/platform/ai/usage')

    cleanup()
    renderPlatform('/platform/support')
    expect(screen.getByRole('heading', { name: 'Pusat Bantuan & Eskalasi Organisasi' })).toBeInTheDocument()
    expect(screen.getByText('TKT-104')).toBeInTheDocument()
    expect(screen.getByText('TKT-103')).toBeInTheDocument()
    expect(screen.getByText('TKT-102')).toBeInTheDocument()
    expect(screen.getByText('Diagnostik Baca-Saja')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '#INC-2026-07' })).toHaveAttribute('href', '/platform/health')

    await user.click(screen.getByRole('combobox', { name: 'Visibilitas Pesan' }))
    await user.click(screen.getByRole('option', { name: 'Internal (Hanya Operator Platform)' }))
    await user.type(screen.getByRole('textbox', { name: 'Isi Pesan' }), 'Catatan internal pemantauan latensi.')
    await user.click(screen.getByRole('button', { name: 'Kirim Balasan' }))
    expect(screen.getByText('Balasan berhasil ditambahkan ke riwayat tiket.')).toBeInTheDocument()
    expect(screen.getByText('Catatan internal pemantauan latensi.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Selesai' }))
    expect(screen.getByText('TKT-102')).toBeInTheDocument()
    expect(screen.queryByText('TKT-104')).not.toBeInTheDocument()
  })

  it('renders Health incident recovery, Announcements preview composer, Security policy/alerts, and Settings maintenance double-confirmation', async () => {
    const user = userEvent.setup()
    renderPlatform('/platform/health')

    expect(screen.getByRole('heading', { name: 'Kesehatan Sistem & Integrasi' })).toBeInTheDocument()
    expect(screen.getByText('99,94%')).toBeInTheDocument()
    expect(screen.getAllByText('Gateway AI').length).toBeGreaterThan(0)
    expect(screen.getByText('410 ms')).toBeInTheDocument()
    expect(screen.getByText('Lambat Ringan')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Konfigurasi AI' })).toHaveAttribute('href', '/platform/ai/config')
    expect(screen.getByRole('link', { name: 'Pengumuman Platform' })).toHaveAttribute('href', '/platform/announcements')

    await user.click(screen.getByRole('button', { name: 'Kelola Insiden & Pemulihan' }))
    expect(screen.getByText(/Terverifikasi Aktif/)).toBeInTheDocument()
    expect(screen.getByText('Verifikasi failover katalog')).toBeInTheDocument()
    expectDisabledAction(screen.getByRole('button', { name: 'Tandai Insiden Selesai' }))

    cleanup()
    renderPlatform('/platform/announcements')
    expect(screen.getByRole('heading', { name: 'Pengumuman Platform' })).toBeInTheDocument()
    expect(screen.getByText('Pemeliharaan rutin Gateway AI (tanpa gangguan kasir)')).toBeInTheDocument()
    await user.type(screen.getByRole('textbox', { name: 'Judul Pengumuman' }), 'Uji Pratinjau Spanduk')
    expect(screen.getByText('Uji Pratinjau Spanduk')).toBeInTheDocument()
    expectDisabledAction(screen.getByRole('button', { name: 'Terbitkan Pengumuman' }))

    cleanup()
    renderPlatform('/platform/security')
    expect(screen.getByRole('heading', { name: 'Kebijakan Keamanan Platform' })).toBeInTheDocument()
    expect(screen.getByText('Wajib untuk seluruh operator')).toBeInTheDocument()
    expect(screen.getByText('Min 10 karakter (terkunci)')).toBeInTheDocument()
    expect(screen.getByText('8 jam tidak aktif')).toBeInTheDocument()
    expect(screen.getByText('5× gagal masuk / 15 menit')).toBeInTheDocument()
    expect(screen.getByText('Andi Setiawan')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Lihat Direktori Pengguna →' })).toHaveAttribute('href', '/platform/users')
    expectDisabledAction(screen.getByRole('button', { name: 'Simpan Kebijakan' }))

    cleanup()
    renderPlatform('/platform/settings')
    expect(screen.getByRole('heading', { name: 'Pengaturan Global Platform' })).toBeInTheDocument()
    expect(screen.getByDisplayValue('Asia/Jakarta (WIB)')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Retensi Audit & Data' }))
    expect(screen.getByText('5 tahun (baca-saja)')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Mode Pemeliharaan' }))
    expect(screen.getByText(/13 pesanan aktif/)).toBeInTheDocument()
    await user.type(screen.getByRole('textbox', { name: /AKTIFKAN PEMELIHARAAN/ }), 'AKTIFKAN PEMELIHARAAN')
    expect(screen.getByText(/Frasa konfirmasi cocok/)).toBeInTheDocument()
    expectDisabledAction(screen.getByRole('button', { name: 'Aktifkan Mode Pemeliharaan' }))
    await user.click(screen.getByRole('button', { name: 'Monetisasi (Proposal)' }))
    expect(screen.getByText('Di Luar Cakupan Pilot Saat Ini')).toBeInTheDocument()
    expectDisabledAction(screen.getByRole('button', { name: 'Aktifkan Modul Monetisasi' }))
  })
})
