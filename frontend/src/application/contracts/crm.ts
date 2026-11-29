export type CustomerSegment = 'Anggota Aktif' | 'Belanja Rutin' | 'Reguler Sesekali' | 'Pasif'

export type Customer = Readonly<{
  id: string
  name: string
  phone: string
  email: string
  status: 'Reguler' | 'Anggota' | 'Review'
  segment?: CustomerSegment
  addressLabel?: string
  orderCount?: number
  lastActivity?: string
  paidTotal: number
  unpaidTotal: number
  memberId?: string
  memberReviewer?: string
  memberSince?: string
  serviceNote?: string
}>

export type CustomerOrder = Readonly<{
  id: string
  customerId: string
  amount: number
  status: 'Lunas' | 'Menunggu Bayar'
  source: 'Online' | 'Kasir POS'
  date?: string
  summary?: string
}>

export type SupportSession = Readonly<{
  id: string
  customerId: string
  complaintId?: string
  excerpt?: string
  date?: string
  messages?: readonly Readonly<{ id: string; sender: 'Pelanggan' | 'Asisten AI' | 'Petugas'; text: string; time: string }>[]
}>

export type Complaint = Readonly<{
  id: string
  customerId: string
  title: string
  status: 'Perlu Tindak Lanjut' | 'Dalam Proses' | 'Selesai'
  channel?: 'Storefront' | 'Kasir POS'
  assignee: string
  orderId?: string
  timeline: readonly Readonly<{ id: string; message: string; visibility: 'Publik' | 'Internal'; time?: string }>[]
}>

export type MemberRequest = Readonly<{
  id: string
  customerId: string
  name: string
  bookId: string
  status: 'Menunggu' | 'Perlu Revisi' | 'Ditolak'
  duplicateCheck?: 'Unik' | 'Perlu Pemeriksaan'
  submittedAt?: string
  applicantNote?: string
  publicPreview?: string
  internalNotePreview?: string
}>

export type CrmData = Readonly<{
  customers: readonly Customer[]
  orders: readonly CustomerOrder[]
  sessions: readonly SupportSession[]
  complaints: readonly Complaint[]
  memberRequests: readonly MemberRequest[]
  pricing: 'REGULAR'
  summary: Readonly<{ customerCount: number; memberCount: number; paidTotal: number; unpaidTotal: number; unpaidCount: number; walkInCount: number; walkInTotal: number; openComplaints: number }>
}>
