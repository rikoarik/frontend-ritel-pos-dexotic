export type StaffRole = 'superadmin' | 'admin' | 'cashier' | 'operations' | 'crm'

export type StoreScope = Readonly<{ organizationId: string; storeId: string }>

export type Session = Readonly<{
  id: string
  name: string
  email: string
  phone?: string
  role: StaffRole
  roleLabel: string
  stores: readonly StoreScope[]
}>

export type Store = Readonly<{
  id: string
  organizationId: string
  name: string
  slug: string
  publication: 'Publik' | 'Draf' | 'Nonaktif'
  serviceHours?: string
}>

export type Organization = Readonly<{
  id: string
  code: string
  name: string
  shortName?: string
  status: string
  email?: string
  phone?: string
  region?: string
  stores: readonly Store[]
}>

export type Activity = Readonly<{
  id: string
  title: string
  description: string
  time: string
  actor?: string
  category?: string
  reason?: string
  period?: 'Hari Ini' | '7 Hari Terakhir'
  targetPath?: string
}>

export type TeamMember = Readonly<{
  id: string
  name: string
  email: string
  role: StaffRole
  roleLabel: string
  status: 'Aktif' | 'Undangan Tertunda' | 'Nonaktif'
  storeIds: readonly string[]
  lastUpdated?: string
}>
