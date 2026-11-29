import type { PlatformCoreData } from '../contracts/platformCore'

// Synthetic platform-only metadata transcribed from handoff-platform-refinement.md
// and live Figma frames 2:1752 / 2:2143 / 2:3758 / 2:3879 / 6:13020 / 6:13396.
// It does not issue login sessions or confer permissions.
export const platformCoreSeed: PlatformCoreData = {
  accounts: [
    { id: 'ratna', name: 'Ratna Sari', email: 'r***i@ksuharapan.id', kind: 'admin', roleLabel: 'Admin Organisasi', organizationId: 'ksu-harapan', storeIds: ['harapan-pusat', 'sembako-barat'], scopeLabel: 'KSU Harapan · Semua gerai', status: 'Aktif', mfa: 'MFA Aktif', securityNote: 'MFA Aktif · Seluruh gerai', updatedAt: '27 Nov 2026' },
    { id: 'andi-setiawan', name: 'Andi Setiawan', email: 'a***n@ksuharapan.id', kind: 'admin', roleLabel: 'Admin Gerai', organizationId: 'ksu-harapan', storeIds: ['harapan-pusat'], scopeLabel: 'KSU Harapan · Toko Harapan Pusat', status: 'Terkunci Sementara', mfa: 'Belum Aktif', securityNote: '15 mnt · 5× gagal masuk', updatedAt: '27 Nov 2026' },
    { id: 'hendra', name: 'Hendra Wijaya', email: 'h***a@tanisejahtera.id', kind: 'admin', roleLabel: 'Admin Organisasi', organizationId: 'kts-jember', storeIds: ['pangan-sejahtera'], scopeLabel: 'Koperasi Tani · Gerai Pangan', status: 'Aktif', mfa: 'Belum Aktif', securityNote: 'Admin tunggal (terlindung)', updatedAt: '25 Nov 2026', sessions: '2 sesi aktif (Chrome & Android)' },
    { id: 'arman', name: 'Arman Hakim', email: 'a***m@nelayanbahari.id', kind: 'admin', roleLabel: 'Admin Organisasi', organizationId: 'knb-maros', storeIds: ['pesisir-maros'], scopeLabel: 'Nelayan Bahari · Gerai Pesisir', status: 'Ditangguhkan', mfa: 'MFA Aktif', securityNote: 'Mengikuti status org', updatedAt: '20 Nov 2026' },
    { id: 'bagus', name: 'Bagus Prasetyo', email: 'b***s@platform.internal', kind: 'operator', roleLabel: 'Superadmin Utama', storeIds: [], scopeLabel: 'Seluruh Platform', status: 'Aktif', mfa: 'MFA Wajib', securityNote: 'Konfigurasi platform, organisasi, gerai & audit', updatedAt: 'Sesi Ini' },
    { id: 'larasati', name: 'Larasati Putri', email: 'l***i@platform.internal', kind: 'operator', roleLabel: 'Operator Bantuan & Audit Baca-Saja', storeIds: [], scopeLabel: 'Tiket bantuan, kesehatan & audit teredaksi', status: 'Aktif', mfa: 'MFA Aktif', securityNote: 'Tiket bantuan, kesehatan & audit teredaksi', updatedAt: '27 Nov 09:40' },
    { id: 'dewi-anggraini', name: 'Dewi Anggraini', email: 'd***i@ksuharapan.id', kind: 'invite', roleLabel: 'Calon Admin Gerai', organizationId: 'ksu-harapan', storeIds: ['sembako-barat'], scopeLabel: 'Unit Sembako Barat', status: 'Menunggu Aktivasi', mfa: 'Belum Aktif', securityNote: 'Tautan 72 jam', updatedAt: '27 Nov 08:45' },
    { id: 'siti-aminah-invite', name: 'Siti Aminah', email: 's***h@wargamandiri.id', kind: 'invite', roleLabel: 'Calon Admin Org', organizationId: 'kwm-bandung', storeIds: ['warga-cibiru'], scopeLabel: 'Koperasi Warga Mandiri', status: 'Kedaluwarsa', mfa: 'Belum Aktif', securityNote: 'Kedaluwarsa 24 Nov', updatedAt: '24 Nov 09:30' },
  ],
  organizations: {
    'ksu-harapan': { region: 'Kabupaten Sleman, DIY', createdAt: '12 November 2026', updatedAt: '27 November 2026 · 09:10 WIB', adminSummary: '2 admin aktif', readiness: [
      { id: 'admins', detail: 'Ratna Sari (MFA Aktif) · Andi Setiawan (Terkunci 15 mnt)', status: 'Terpenuhi' },
      { id: 'stores', detail: 'Toko Harapan Pusat (Publik) · Unit Sembako Barat (Draf)', status: '2 Gerai' },
      { id: 'policy', detail: 'Ambil di toko tunai · Kuota AI 250.000 token/hari aktif', status: 'Aktif' },
      { id: 'service', detail: '1.840 pesanan selesai (30 hari) · 99,4% keandalan katalog', status: 'Berjalan' },
    ] },
    'kts-jember': { region: 'Kab. Jember, Jawa Timur', updatedAt: '25 Nov 2026', adminSummary: '1 admin aktif' },
    'kwm-bandung': { region: 'Kab. Bandung, Jawa Barat', updatedAt: '24 Nov 2026', adminSummary: '0 admin · 1 kedaluwarsa' },
    'knb-maros': { region: 'Kab. Maros, Sulawesi Selatan', updatedAt: '20 Nov 2026', adminSummary: '1 admin (terjeda)' },
  },
  stores: {
    'harapan-pusat': { address: 'Jl. Kaliurang Km 8, Sleman, DIY', hours: 'Setiap hari · 07:00 – 21:00 WIB', timezone: 'Asia/Jakarta' },
  },
  followUps: [
    { id: 'expired-invite', title: 'Koperasi Warga Mandiri (KWM-BDG)', detail: 'Undangan admin Siti Aminah kedaluwarsa (72 jam)', status: 'Kedaluwarsa', to: '/platform/access', action: 'resend' },
    { id: 'draft-store', title: 'Unit Sembako Barat (KSU-HPN)', detail: '/s/sembako-barat · Gerai draf siap cek publikasi', status: 'Draf', to: '/platform/stores/sembako-barat', action: 'readiness' },
    { id: 'locked-admin', title: 'Andi Setiawan · KSU Harapan', detail: 'Admin Gerai terkunci sementara (5× gagal masuk · 08:15)', status: 'Terkunci', to: '/platform/users', action: 'access' },
    { id: 'ai-support', title: 'Layanan AI (410 ms) & Tiket #TKT-104', detail: 'AI lambat ringan · KSU Harapan butuh bantuan undangan', status: 'Perlu Tinjau', to: '/platform/support', action: 'review' },
  ],
  lifecycleHistory: {
    'knb-maros': [
      { time: '20 Nov 14:12', transition: 'Aktif → Ditangguhkan', reason: 'Evaluasi akhir bulan atas permintaan pengurus koperasi · Bagus Prasetyo' },
      { time: '03 Nov 08:30', transition: 'Uji Coba → Aktif', reason: 'Verifikasi 1 gerai & admin utama selesai · Bagus Prasetyo' },
      { time: '18 Okt 10:15', transition: 'Draf → Uji Coba', reason: 'Pendaftaran awal koperasi · Bagus Prasetyo' },
    ],
  },
}
