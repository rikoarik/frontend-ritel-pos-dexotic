/** Read-only platform metadata snapshots; never grants, inventory, cash or customer state. */
export type PlatformDirectoryAccount = Readonly<{
  id: string
  name: string
  email: string
  kind: 'admin' | 'operator' | 'invite'
  roleLabel: string
  organizationId?: string
  storeIds: readonly string[]
  scopeLabel: string
  status: 'Aktif' | 'Terkunci Sementara' | 'Ditangguhkan' | 'Menunggu Aktivasi' | 'Kedaluwarsa'
  mfa: 'MFA Aktif' | 'Belum Aktif' | 'MFA Wajib'
  securityNote: string
  updatedAt: string
  sessions?: string
}>

export type PlatformCoreData = Readonly<{
  accounts: readonly PlatformDirectoryAccount[]
  organizations: Readonly<Record<string, Readonly<{
    region: string
    createdAt?: string
    updatedAt: string
    adminSummary: string
    readiness?: readonly Readonly<{ id: 'admins' | 'stores' | 'policy' | 'service'; detail: string; status: string }>[]
  }>>>
  stores: Readonly<Record<string, Readonly<{ address: string; hours: string; timezone: string }>>>
  followUps: readonly Readonly<{ id: string; title: string; detail: string; status: string; to: string; action: 'resend' | 'readiness' | 'access' | 'review' }>[]
  lifecycleHistory: Readonly<Record<string, readonly Readonly<{ time: string; transition: string; reason: string }>[]>>
}>
