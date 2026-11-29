import type { Session, Store, Organization, TeamMember } from '../contracts'

export const harapan = 'ksu-harapan'
export const primaryStore: Store = {
  id: 'harapan-pusat', organizationId: harapan, name: 'Toko Harapan Pusat', slug: 'harapan-pusat', publication: 'Publik', serviceHours: '07:00–21:00 WIB',
}
export const secondaryStore: Store = {
  id: 'sembako-barat', organizationId: harapan, name: 'Unit Sembako Barat', slug: 'sembako-barat', publication: 'Draf', serviceHours: '08:00–20:00 WIB',
}
export const taniStore: Store = {
  id: 'pangan-sejahtera', organizationId: 'kts-jember', name: 'Gerai Pangan Sejahtera', slug: 'pangan-sejahtera', publication: 'Publik',
}

export const organizations: readonly Organization[] = [
  {
    id: harapan, code: 'KSU-HPN', name: 'Koperasi Serba Usaha Harapan', shortName: 'KSU Harapan', status: 'Aktif',
    email: 'pengurus@ksuharapan.id', phone: '0274-558100', region: 'Kab. Sleman, DI Yogyakarta',
    stores: [primaryStore, secondaryStore],
  },
  { id: 'kts-jember', code: 'KTS-JBR', name: 'Koperasi Tani Sejahtera', status: 'Aktif', stores: [taniStore] },
  { id: 'kwm-bandung', code: 'KWM-BDG', name: 'Koperasi Warga Mandiri', status: 'Menunggu Aktivasi', stores: [
    { id: 'warga-cibiru', organizationId: 'kwm-bandung', name: 'Warung Warga Cibiru', slug: 'warga-cibiru', publication: 'Draf' },
  ] },
  { id: 'knb-maros', code: 'KNB-MKS', name: 'Koperasi Nelayan Bahari', status: 'Ditangguhkan', stores: [
    { id: 'pesisir-maros', organizationId: 'knb-maros', name: 'Gerai Pesisir Maros', slug: 'pesisir-maros', publication: 'Nonaktif' },
  ] },
]

export const stores = organizations.flatMap((organization) => organization.stores)

export const fixtureAccounts: readonly Session[] = [
  { id: 'bagus', name: 'Bagus Prasetyo', email: 'bagus@platform.test', role: 'superadmin', roleLabel: 'Superadmin Utama', stores: [] },
  { id: 'ratna', name: 'Ratna Sari', email: 'ratna@harapan.test', phone: '0811-2645-901', role: 'admin', roleLabel: 'Admin Organisasi', stores: [primaryStore, secondaryStore].map(({ organizationId, id }) => ({ organizationId, storeId: id })) },
  { id: 'dewi', name: 'Dewi Lestari', email: 'dewi@harapan.test', role: 'crm', roleLabel: 'Petugas CRM', stores: [{ organizationId: harapan, storeId: primaryStore.id }] },
  { id: 'budi', name: 'Budi Santoso', email: 'budi@harapan.test', role: 'operations', roleLabel: 'Pesanan & Stok', stores: [{ organizationId: harapan, storeId: primaryStore.id }] },
  { id: 'andi', name: 'Andi Wijaya', email: 'andi@harapan.test', role: 'cashier', roleLabel: 'Kasir', stores: [{ organizationId: harapan, storeId: primaryStore.id }] },
  { id: 'hendra', name: 'Hendra Wijaya', email: 'hendra@tani.test', role: 'admin', roleLabel: 'Admin Organisasi', stores: [{ organizationId: taniStore.organizationId, storeId: taniStore.id }] },
]

export const workspaceTeam: readonly TeamMember[] = [
  ...fixtureAccounts.filter((account) => account.stores.some((store) => store.organizationId === harapan)).map((account) => ({
    id: account.id, name: account.name, role: account.role, roleLabel: account.roleLabel, email: account.email,
    status: 'Aktif' as const, storeIds: account.stores.map((store) => store.storeId), lastUpdated: '27 Nov 2026',
  })),
  { id: 'fajar', name: 'Fajar Nugroho', role: 'cashier', roleLabel: 'Kasir', email: 'f***o@harapan.test', status: 'Undangan Tertunda', storeIds: [primaryStore.id], lastUpdated: '27 Nov 2026' },
]

export const demoPassword = 'Ritel-Demo-2026'
