import type { Activity, PlatformData } from '../contracts'
import { taniStore, harapan, primaryStore, secondaryStore, organizations, stores } from './identity'
import { platformCoreSeed } from './platformCore'

const platformAudit: readonly Activity[] = [
  { id: 'AUD-20261127-0041', title: 'Tinjau kesiapan gerai', description: 'Toko Harapan Pusat · Koperasi Serba Usaha Harapan', time: '27 Nov 2026' },
  { id: 'AUD-20261127-0042', title: 'Akses dibatasi', description: 'Operator tidak memiliki izin untuk aksi ini.', time: '27 Nov 2026' },
  { id: 'AUD-20261127-0043', title: 'Uji koneksi Gateway AI', description: 'Model utama gemini-2.5-flash merespons 410 ms (Lambat Ringan).', time: '27 Nov 2026' },
]

export const platformData: PlatformData = {
  core: platformCoreSeed,
  organizations,
  stores,
  team: [
    { id: 'bagus', name: 'Bagus Prasetyo', role: 'superadmin', roleLabel: 'Superadmin Utama', email: 'b***o@platform.test', status: 'Aktif', storeIds: [], lastUpdated: '27 Nov 2026' },
    { id: 'larasati', name: 'Larasati Putri', role: 'superadmin', roleLabel: 'Operator Bantuan & Audit Baca-Saja', email: 'l***i@platform.test', status: 'Aktif', storeIds: [], lastUpdated: '27 Nov 2026' },
    { id: 'ratna', name: 'Ratna Sari', role: 'admin', roleLabel: 'Admin Organisasi', email: 'r***i@harapan.test', status: 'Aktif', storeIds: [primaryStore.id, secondaryStore.id], lastUpdated: '27 Nov 2026' },
    { id: 'hendra', name: 'Hendra Wijaya', role: 'admin', roleLabel: 'Admin Organisasi', email: 'h***a@tani.test', status: 'Aktif', storeIds: [taniStore.id], lastUpdated: '27 Nov 2026' },
  ],
  audit: platformAudit,
  features: [
    {
      id: 'catalog-pickup',
      name: 'Katalog & Pesan Ambil di Toko',
      scopeSummary: '2 / 4 Organisasi Aktif',
      status: 'Aktif',
      description: 'Storefront publik dengan keranjang bersama dan pembayaran tunai di kasir gerai.',
      policyLocked: false,
    },
    {
      id: 'ai-assistant',
      name: 'Asisten Belanja AI',
      scopeSummary: '2 / 4 Organisasi Aktif',
      status: 'Pilot Terbatas',
      description: 'Asisten percakapan berbasis katalog gerai dengan fallback otomatis ke katalog reguler.',
      policyLocked: false,
    },
    {
      id: 'qris-dynamic',
      name: 'QRIS Dinamis & Pembayaran Online',
      scopeSummary: 'Usulan Kebijakan — Belum Aktif',
      status: 'Terkunci Kebijakan',
      description: 'Terkunci di luar cakupan pilot tunai. Memerlukan persetujuan pemilik produk.',
      policyLocked: true,
    },
  ],
  aiConfig: {
    primaryModel: 'gemini-2.5-flash',
    primaryLatencyMs: 410,
    fallbackModel: 'gemini-2.5-flash-lite',
    fallbackLatencyMs: 92,
    maskedApiKey: '••••8F4A',
    timeoutSeconds: 45,
    dailyQuotaLimit: 2500,
    testHistory: [
      { id: 'TST-091', time: '27 Nov 2026 · 14:10 WIB', model: 'gemini-2.5-flash', latencyMs: 410, result: 'Berhasil' },
      { id: 'TST-090', time: '27 Nov 2026 · 11:45 WIB', model: 'gemini-2.5-flash-lite', latencyMs: 92, result: 'Fallback Aktif' },
    ],
  },
  aiUsage: {
    periods: ['7 Hari', '30 Hari', '90 Hari'],
    summaryByPeriod: {
      '7 Hari': { queries: 11840, tokensLabel: '4,4 Jt', estimatedCost: 362000, nearLimitStores: 1, nearLimitPercent: 84 },
      '30 Hari': { queries: 48920, tokensLabel: '18,4 Jt', estimatedCost: 1482000, nearLimitStores: 1, nearLimitPercent: 84 },
      '90 Hari': { queries: 132600, tokensLabel: '51,2 Jt', estimatedCost: 4120000, nearLimitStores: 1, nearLimitPercent: 84 },
    },
    byOrganization: [
      { organizationId: harapan, organizationName: 'Koperasi Serba Usaha Harapan', queries: 28410, tokensLabel: '10,6 Jt', quotaPercent: 84, estimatedCost: 854000 },
      { organizationId: 'kts-jember', organizationName: 'Koperasi Tani Sejahtera', queries: 20510, tokensLabel: '7,8 Jt', quotaPercent: 61, estimatedCost: 628000 },
      { organizationId: 'kwm-bandung', organizationName: 'Koperasi Warga Mandiri', queries: 0, tokensLabel: '0', quotaPercent: 0, estimatedCost: 0 },
      { organizationId: 'knb-maros', organizationName: 'Koperasi Nelayan Bahari', queries: 0, tokensLabel: '0', quotaPercent: 0, estimatedCost: 0 },
    ],
  },
  analytics: {
    completedOrders30d: 3220,
    reliabilityLabel: '99,4%',
    pickupOrdersCount: 3220,
    unpaidOrdersCount: 13,
  },
  supportTickets: [
    {
      id: 'TKT-104',
      organizationName: 'Koperasi Serba Usaha Harapan',
      subject: 'Respons asisten belanja AI melambat di jam sibuk',
      status: 'Terbuka',
      updatedAt: '27 Nov 2026 · 14:15 WIB',
      incidentId: 'INC-2026-07',
      messages: [
        { id: 'tkt-104-1', author: 'Ratna Sari (Admin Organisasi)', visibility: 'Publik', body: 'Mohon cek respons asisten AI di Toko Harapan Pusat yang terasa lebih lambat siang ini.', time: '14:05 WIB' },
        { id: 'tkt-104-2', author: 'Larasati Putri (Operator Platform)', visibility: 'Internal', body: 'Terkait latensi Gateway AI 410 ms pada insiden #INC-2026-07. Fallback katalog tetap normal.', time: '14:15 WIB' },
      ],
    },
    {
      id: 'TKT-103',
      organizationName: 'Koperasi Warga Mandiri',
      subject: 'Konfirmasi kelengkapan aktivasi organisasi baru',
      status: 'Menunggu Balasan',
      updatedAt: '27 Nov 2026 · 11:20 WIB',
      messages: [
        { id: 'tkt-103-1', author: 'Admin KWM-BDG', visibility: 'Publik', body: 'Apakah gerai Warung Warga Cibiru sudah bisa ditinjau untuk aktivasi?', time: '11:20 WIB' },
      ],
    },
    {
      id: 'TKT-102',
      organizationName: 'Koperasi Tani Sejahtera',
      subject: 'Pertanyaan format tautan storefront publik',
      status: 'Selesai',
      updatedAt: '26 Nov 2026 · 16:40 WIB',
      messages: [
        { id: 'tkt-102-1', author: 'Hendra Wijaya (Admin Organisasi)', visibility: 'Publik', body: 'Tautan /s/pangan-sejahtera sudah dapat dibuka dengan baik. Terima kasih.', time: '16:40 WIB' },
      ],
    },
  ],
  serviceHealth: {
    uptimeSummary: '99,94%',
    services: [
      { id: 'srv-auth', name: 'Autentikasi & Sesi', status: 'Normal', latencyLabel: '48 ms', uptimeLabel: '99,99%' },
      { id: 'srv-storefront', name: 'Katalog & Storefront', status: 'Normal', latencyLabel: '64 ms', uptimeLabel: '99,98%' },
      { id: 'srv-pos', name: 'Sinkronisasi POS & Pesanan', status: 'Normal', latencyLabel: '72 ms', uptimeLabel: '99,96%' },
      { id: 'srv-ai', name: 'Gateway AI', status: 'Lambat Ringan', latencyLabel: '410 ms', uptimeLabel: '99,82%' },
      { id: 'srv-audit', name: 'Pencatatan Audit', status: 'Normal', latencyLabel: '39 ms', uptimeLabel: '99,99%' },
    ],
    activeIncident: {
      id: 'INC-2026-07',
      title: 'Latensi Gateway AI meningkat sementara (410 ms)',
      severity: 'Ringan',
      status: 'Pemantauan',
      affectedService: 'Gateway AI',
      failoverVerified: true,
      timeline: [
        { id: 'inc-1', time: '13:55 WIB', title: 'Deteksi latensi meningkat', description: 'Respons model utama mencapai 410 ms di atas ambang normal.' },
        { id: 'inc-2', time: '14:02 WIB', title: 'Verifikasi failover katalog', description: 'Jalur cadangan gemini-2.5-flash-lite (92 ms) dan fallback katalog reguler terverifikasi aktif.' },
      ],
    },
  },
  announcements: [
    {
      id: 'ANN-012',
      title: 'Pemeliharaan rutin Gateway AI (tanpa gangguan kasir)',
      audience: 'Organisasi Aktif (2)',
      status: 'Terbit',
      publishedAt: '27 Nov 2026',
      body: 'Transaksi kasir tunai dan katalog reguler tetap berjalan normal selama pemantauan latensi Gateway AI.',
    },
    {
      id: 'ANN-011',
      title: 'Pengingat pemeriksaan jam operasional gerai akhir bulan',
      audience: 'Admin Organisasi & Gerai (4 admin)',
      status: 'Terjadwal',
      publishedAt: '28 Nov 2026',
      body: 'Pastikan jam layanan gerai pada pengaturan storefront sudah sesuai sebelum penutupan bulan.',
    },
  ],
  securityPolicy: {
    mfaRequired: true,
    minPasswordLength: 10,
    sessionTtlHours: 8,
    lockoutRule: '5× gagal masuk / 15 menit',
    auditRedactionActive: true,
    alerts: [
      { id: 'SEC-01', accountName: 'Andi Setiawan', detail: 'Terkunci sementara setelah 5 percobaan kata sandi gagal.', status: 'Terkunci Sementara', time: '27 Nov 2026 · 10:12 WIB' },
    ],
  },
  globalSettings: {
    defaultTimezone: 'Asia/Jakarta (WIB)',
    defaultCurrency: 'IDR (Rp)',
    auditRetentionYears: 5,
    activeOrdersCount: 13,
    maintenanceConfirmPhrase: 'AKTIFKAN PEMELIHARAAN',
  },
}
