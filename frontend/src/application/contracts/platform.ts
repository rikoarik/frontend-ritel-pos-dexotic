import type { PlatformCoreData } from './platformCore'
import type { Store, Organization, Activity, TeamMember } from './identity'

export type PlatformFeatureFlag = Readonly<{
  id: string
  name: string
  scopeSummary: string
  status: 'Aktif' | 'Pilot Terbatas' | 'Terkunci Kebijakan'
  description: string
  policyLocked: boolean
}>

export type PlatformAiConfig = Readonly<{
  primaryModel: string
  primaryLatencyMs: number
  fallbackModel: string
  fallbackLatencyMs: number
  maskedApiKey: string
  timeoutSeconds: number
  dailyQuotaLimit: number
  testHistory: readonly Readonly<{ id: string; time: string; model: string; latencyMs: number; result: 'Berhasil' | 'Fallback Aktif' }>[]
}>

export type PlatformAiUsage = Readonly<{
  periods: readonly ('7 Hari' | '30 Hari' | '90 Hari')[]
  summaryByPeriod: Readonly<Record<'7 Hari' | '30 Hari' | '90 Hari', Readonly<{
    queries: number
    tokensLabel: string
    estimatedCost: number
    nearLimitStores: number
    nearLimitPercent: number
  }>>>
  byOrganization: readonly Readonly<{
    organizationId: string
    organizationName: string
    queries: number
    tokensLabel: string
    quotaPercent: number
    estimatedCost: number
  }>[]
}>

export type PlatformAnalytics = Readonly<{
  completedOrders30d: number
  reliabilityLabel: string
  pickupOrdersCount: number
  unpaidOrdersCount: number
}>

export type PlatformSupportTicket = Readonly<{
  id: string
  organizationName: string
  subject: string
  status: 'Terbuka' | 'Menunggu Balasan' | 'Selesai'
  updatedAt: string
  incidentId?: string
  messages: readonly Readonly<{ id: string; author: string; visibility: 'Publik' | 'Internal'; body: string; time: string }>[]
}>

export type PlatformServiceHealth = Readonly<{
  id: string
  name: string
  status: 'Normal' | 'Lambat Ringan' | 'Gangguan'
  latencyLabel: string
  uptimeLabel: string
}>

export type PlatformIncident = Readonly<{
  id: string
  title: string
  severity: 'Ringan' | 'Sedang' | 'Kritis'
  status: 'Pemantauan' | 'Selesai'
  affectedService: string
  failoverVerified: boolean
  timeline: readonly Readonly<{ id: string; time: string; title: string; description: string }>[]
}>

export type PlatformAnnouncement = Readonly<{
  id: string
  title: string
  audience: string
  status: 'Terbit' | 'Draf' | 'Terjadwal'
  publishedAt: string
  body: string
}>

export type PlatformSecurityPolicy = Readonly<{
  mfaRequired: boolean
  minPasswordLength: number
  sessionTtlHours: number
  lockoutRule: string
  auditRedactionActive: boolean
  alerts: readonly Readonly<{ id: string; accountName: string; detail: string; status: 'Terkunci Sementara' | 'Dipantau'; time: string }>[]
}>

export type PlatformGlobalSettings = Readonly<{
  defaultTimezone: string
  defaultCurrency: string
  auditRetentionYears: number
  activeOrdersCount: number
  maintenanceConfirmPhrase: string
}>

export type PlatformData = Readonly<{
  core?: PlatformCoreData
  organizations: readonly Organization[]
  stores: readonly Store[]
  team: readonly TeamMember[]
  audit: readonly Activity[]
  features: readonly PlatformFeatureFlag[]
  aiConfig: PlatformAiConfig
  aiUsage: PlatformAiUsage
  analytics: PlatformAnalytics
  supportTickets: readonly PlatformSupportTicket[]
  serviceHealth: Readonly<{ uptimeSummary: string; services: readonly PlatformServiceHealth[]; activeIncident: PlatformIncident }>
  announcements: readonly PlatformAnnouncement[]
  securityPolicy: PlatformSecurityPolicy
  globalSettings: PlatformGlobalSettings
}>
