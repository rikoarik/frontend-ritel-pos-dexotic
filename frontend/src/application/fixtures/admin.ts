import type { Store, Organization, Activity, AdminData } from '../contracts'
import { harapan, primaryStore, workspaceTeam } from './identity'

const primaryActivity: readonly Activity[] = [
  { id: 'shift-081', title: 'Shift kasir dibuka', description: 'Andi Wijaya · Shift #SHF-081', time: '27 Nov 2026', period: 'Hari Ini', targetPath: 'settings/team/andi', actor: 'Andi Wijaya', category: 'Shift Kas' },
  { id: 'opname-019', title: 'Opname perlu hitung ulang', description: 'OPN-2026-019 · Stok telah berubah', time: '27 Nov 2026', period: 'Hari Ini', targetPath: 'approvals/OPN-2026-019', actor: 'Budi Santoso', category: 'Opname' },
  { id: 'member-148', title: 'Pengajuan anggota diterima', description: 'ANG-2026-0148 · Ibu Siti Aminah', time: '27 Nov 2026', period: 'Hari Ini', targetPath: 'approvals/ANG-2026-0148', actor: 'Dewi Lestari', category: 'Persetujuan' },
]

const emptyAdminSummary = { paidTotal: 0, paidCount: 0, unpaidTotal: 0, unpaidCount: 0, lowStockCount: 0, activeShift: null }

export function getAdminSeed(store: Store, organization: Organization): AdminData {
  const primary = store.id === primaryStore.id && store.organizationId === harapan
  const team = store.organizationId === harapan ? workspaceTeam.filter((member) => member.storeIds.includes(store.id)) : []
  return {
    store,
    organization,
    team,
    approvals: primary ? [
      {
        id: 'OPN-2026-019',
        title: 'Beras Pandan Wangi 5 kg',
        type: 'Opname',
        requester: 'Budi Santoso',
        requesterRole: 'Petugas Pesanan & Stok',
        status: 'Tertahan',
        submittedAt: '27 Nov 2026 · 13:10 WIB',
        product: 'Beras Pandan Wangi 5 kg',
        sku: 'BRS-PW-5KG',
        difference: 'Penurunan stok (−2 sak / kemasan rusak)',
        note: '2 karung mengalami robek kemasan saat pemindahan gudang belakang Toko Harapan Pusat; dipindahkan ke kategori barang rusak.',
        description: 'Sistem 100 → Fisik 98 sak (−2)',
        snapshot: [
          { id: 'physical', label: 'Stok Fisik Gudang', before: '100 sak', after: '98 sak', delta: '−2 sak' },
          { id: 'reserved', label: 'Direservasi Pesanan Aktif', before: '3 sak', after: '3 sak', delta: 'Tetap' },
          { id: 'available', label: 'Tersedia untuk Dijual', before: '97 sak', after: '95 sak', delta: '−2 sak' },
        ],
      },
      {
        id: 'ANG-2026-0148',
        title: 'Verifikasi anggota',
        type: 'Keanggotaan',
        requester: 'Ibu Siti Aminah',
        status: 'Siap Diputuskan',
        submittedAt: '27 Nov 2026 · 11:40 WIB',
        description: 'Verifikasi keanggotaan koperasi · KSU-1048.',
        snapshot: [
          { id: 'status', label: 'Status Pelanggan', before: 'Reguler', after: 'Anggota Aktif', delta: 'Usulan Verifikasi' },
          { id: 'book-id', label: 'Nomor Buku Induk', before: '—', after: 'KSU-1048', delta: 'Unik' },
        ],
      },
      {
        id: 'ANG-2026-0147',
        title: 'Verifikasi anggota',
        type: 'Keanggotaan',
        requester: 'Bapak Sugiarto',
        status: 'Siap Diputuskan',
        submittedAt: '27 Nov 2026 · 10:15 WIB',
        description: 'Verifikasi anggota reguler baru · KSU-1047.',
        snapshot: [
          { id: 'status', label: 'Status Pelanggan', before: 'Reguler', after: 'Anggota Aktif', delta: 'Usulan Verifikasi' },
          { id: 'book-id', label: 'Nomor Buku Induk', before: '—', after: 'KSU-1047', delta: 'Unik' },
        ],
      },
      {
        id: 'RET-2026-004',
        title: 'Retur penjualan',
        type: 'Retur',
        requester: 'Andi Wijaya',
        status: 'Tertahan',
        submittedAt: '27 Nov 2026 · 09:50 WIB',
        description: 'Menunggu aturan retur tunai. Pengajuan ini belum mengubah kas atau stok.',
        snapshot: [
          { id: 'cash', label: 'Dampak Kas Shift', before: 'Rp 4.825.000', after: 'Tertahan', delta: 'Belum Diposting' },
          { id: 'stock', label: 'Dampak Stok Jual', before: 'Tetap', after: 'Tertahan', delta: 'Belum Diposting' },
        ],
      },
    ] : [],
    activity: primary ? primaryActivity : [],
    notifications: primary ? primaryActivity : [],
    storeProfile: primary ? {
      address: 'Jl. Kaliurang Km 8,5, Ngaglik, Kab. Sleman',
      phone: '0274-558120',
      hours: [
        { day: 'Senin–Jumat', time: '07.00–21.00 WIB' },
        { day: 'Sabtu', time: '07.00–20.00 WIB' },
        { day: 'Minggu', time: '08.00–17.00 WIB' },
      ],
    } : undefined,
    stockAlerts: primary ? [
      { name: 'Minyak Goreng 2 L', sku: 'MYK-GRG-2L', detail: 'Tersedia 3 pouch · batas min. 10 pouch', status: 'Menipis' },
      { name: 'Gula Pasir Putih 1 kg', sku: 'GUL-PAS-1KG', detail: 'Tersedia 0 bungkus (direservasi 2)', status: 'Habis' },
    ] : [],
    summary: primary ? { paidTotal: 4825000, paidCount: 42, paidAsOf: '10:10 WIB', unpaidTotal: 542000, unpaidCount: 9, lowStockCount: 2, activeShift: 'SHF-081', shiftCashier: 'Andi Wijaya', shiftOpenedAt: '07:05 WIB', shiftOpening: 300000 } : emptyAdminSummary,
  }
}
