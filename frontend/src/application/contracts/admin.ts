import type { Store, Organization, Activity, TeamMember } from './identity'

export type ApprovalSnapshotRow = Readonly<{
  id: string
  label: string
  before: string
  after: string
  delta: string
}>

export type Approval = Readonly<{
  id: string
  title: string
  requester: string
  status: 'Siap Diputuskan' | 'Disetujui' | 'Ditolak' | 'Tertahan'
  type: string
  description: string
  submittedAt?: string
  product?: string
  sku?: string
  requesterRole?: string
  difference?: string
  note?: string
  snapshot?: readonly ApprovalSnapshotRow[]
}>

export type AdminData = Readonly<{
  store: Store
  organization: Organization
  team: readonly TeamMember[]
  approvals: readonly Approval[]
  activity: readonly Activity[]
  notifications: readonly Activity[]
  storeProfile?: Readonly<{ address: string; phone: string; hours: readonly Readonly<{ day: string; time: string }>[] }>
  stockAlerts: readonly Readonly<{ name: string; sku: string; detail: string; status: string }>[]
  summary: Readonly<{ paidTotal: number; paidCount: number; paidAsOf?: string; unpaidTotal: number; unpaidCount: number; lowStockCount: number; activeShift: string | null; shiftCashier?: string; shiftOpenedAt?: string; shiftOpening?: number }>
}>
