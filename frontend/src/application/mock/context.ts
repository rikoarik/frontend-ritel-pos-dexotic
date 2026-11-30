import { apiErrorCopy } from '../../copy/apiErrors'
import { ApiError } from '../contracts'
import type {
  Activity,
  Complaint,
  Customer,
  CustomerSession,
  DamagedStockRecord,
  OnlineOrder,
  PlatformSupportTicket,
  PosHoldDraft,
  PosReturnRequest,
  PosSale,
  PosShift,
  ProductCategory,
  ProductUnitCode,
  ProductUnitSummary,
  RetailProduct,
  Session,
  StaffRole,
  StockLedgerEntry,
  StocktakeDocument,
  StoreScope,
} from '../contracts'
import {
  activePosShiftSeed,
  closedPosShiftsSeed,
  customerAccountsSeed,
  customerCartSeed,
  damagedStockSeed,
  onlineOrdersSeed,
  posHoldDraftsSeed,
  posReturnsSeed,
  posSalesSeed,
  primaryStore,
  productCategoriesSeed,
  retailProductsSeed,
  stockLedgerSeed,
  stocktakesSeed,
  supplierSeed,
  receivingSeed,
  supplierRejectionsSeed,
  stores,
} from '../fixtures'

import { recomputeSellable, sameStore } from './helpers'
import { unitMetadata } from '../fixtures/catalog'

export const CUSTOMER_ACCESS_MS = 15 * 60 * 1000
export const CUSTOMER_IDLE_MS = 12 * 60 * 60 * 1000
export const CUSTOMER_REFRESH_MS = 30 * 24 * 60 * 60 * 1000
export const CUSTOMER_RESET_MS = 30 * 60 * 1000
export const QUOTE_VALIDITY_MS = 5 * 60 * 1000
export const GUEST_CART_TTL_MS = 7 * 24 * 60 * 60 * 1000
export const PICKUP_ATTEMPT_LIMIT = 5
export const PICKUP_ATTEMPT_WINDOW_MS = 15 * 60 * 1000

export type CustomerAccountRecord = Readonly<{
  id: string
  name: string
  email: string
  phone: string
  address?: string
  emailVerified: boolean
  password: string
  memberId?: string
  membershipStatus?: string
  resetToken?: string
  resetExpiresAt?: number
}>

export type CustomerSessionRecord = {
  session: CustomerSession
  revoked: boolean
}

export type CustomerCartRecord = {
  storeId: string
  lines: { productId: string; quantity: number }[]
  updatedAt: number
}

export type QuoteRecord = {
  id: string
  customerId: string
  storeId: string
  lines: { productId: string; quantity: number; unitPrice: number }[]
  total: number
  createdAt: number
  expiresAt: number
  usedOrderId?: string
}

export type IdempotencyRecord = Readonly<{ hash: string; orderId: string }>

export type PickupAttemptRecord = { failures: number; windowStart: number }

export type MockContextOptions = Readonly<{
  /** Injectable clock; default advances from the demo epoch for coherent report dates. */
  now?: () => number
  random?: () => number
}>

const DEMO_NOW = Date.parse('2026-11-27T10:10:00+07:00')

export function createMockContext(options: MockContextOptions = {}) {
  const startedAt = Date.now()
  const now = options.now ?? (() => DEMO_NOW + Date.now() - startedAt)
  const random = options.random ?? Math.random
  const issued = new WeakSet<Session>()
  const customers = new Map<string, Customer>()
  const followUps = new Map<string, Complaint>()
  const supportTickets = new Map<string, PlatformSupportTicket>()
  const profileAudit: Activity[] = []

  // Authoritative in-memory Retail Operations state for primaryStore (Toko Harapan Pusat)
  const products: RetailProduct[] = retailProductsSeed.map((item) => recomputeSellable({ ...item }))
  const categories: { id: string; name: string; status: 'Aktif' | 'Draf' }[] = productCategoriesSeed.map((c) => ({ ...c }))
  const onlineOrders: OnlineOrder[] = structuredClone([...onlineOrdersSeed])
  const baselineUnpaid = onlineOrders
    .filter((order) => order.paymentStatus === 'Belum Lunas' && order.status !== 'CANCELLED' && order.status !== 'EXPIRED')
    .reduce((sum, order) => ({ count: sum.count + 1, total: sum.total + order.totalAmount }), { count: 0, total: 0 })
  const state: { activeShift: PosShift | null } = { activeShift: structuredClone(activePosShiftSeed) }
  const closedShifts: PosShift[] = structuredClone([...closedPosShiftsSeed])
  const posSales: PosSale[] = structuredClone([...posSalesSeed])
  const holdDrafts: PosHoldDraft[] = structuredClone([...posHoldDraftsSeed])
  const posReturns: PosReturnRequest[] = structuredClone([...posReturnsSeed])
  const stockLedger: StockLedgerEntry[] = structuredClone([...stockLedgerSeed])
  const stocktakes: StocktakeDocument[] = structuredClone([...stocktakesSeed])
  const damagedRecords: DamagedStockRecord[] = structuredClone([...damagedStockSeed])
  const suppliers = structuredClone([...supplierSeed])
  const receivingDocuments = structuredClone([...receivingSeed])
  const supplierRejections = structuredClone([...supplierRejectionsSeed])
  const receivingByKey = new Map<string, string>()
  const posDirectByIdempotencyKey = new Map<string, IdempotencyRecord>()
  const posPickupByIdempotencyKey = new Map<string, IdempotencyRecord>()

  const customerAccounts = new Map<string, CustomerAccountRecord>(
    customerAccountsSeed.map((account) => [account.id, {
      ...account,
      resetExpiresAt: account.resetToken ? now() + CUSTOMER_RESET_MS : undefined,
    }]),
  )
  const customerSessions = new Map<string, CustomerSessionRecord>()
  const customerRefreshTokens = new Map<string, string>()
  const customerCarts = new Map<string, Map<string, CustomerCartRecord>>()
  const checkoutQuotes = new Map<string, QuoteRecord>()
  const customerCreateKeys = new Map<string, IdempotencyRecord>()
  const customerCancelKeys = new Map<string, IdempotencyRecord>()
  const pickupAttempts = new Map<string, PickupAttemptRecord>()
  let sessionSequence = 0
  let orderSequence = 214
  let quoteSequence = 0

  for (const [customerId, lines] of Object.entries(customerCartSeed)) {
    customerCarts.set(customerId, new Map([[
      primaryStore.id,
      { storeId: primaryStore.id, lines: lines.map((line) => ({ ...line })), updatedAt: now() },
    ]]))
  }

  function requireStaff(session: Session, roles?: readonly StaffRole[]) {
    if (!issued.has(session)) throw new ApiError('UNAUTHENTICATED', apiErrorCopy.signInRequired)
    if (roles && !roles.includes(session.role)) throw new ApiError('FORBIDDEN', apiErrorCopy.accessDenied)
  }

  function requireStore(session: Session, scope: StoreScope, roles: readonly StaffRole[]) {
    requireStaff(session, roles)
    const store = stores.find((item) => sameStore(scope, item))
    if (!store || !session.stores.some((grant) => sameStore(grant, store))) {
      throw new ApiError('FORBIDDEN', apiErrorCopy.storeAccessDenied)
    }
    return store
  }

  function issueCustomerSession(account: CustomerAccountRecord, limits?: { refreshExpiresAt?: number }): CustomerSession {
    sessionSequence += 1
    const accessToken = `cst-access-${sessionSequence}`
    const refreshToken = `cst-refresh-${sessionSequence}`
    const current = now()
    const session: CustomerSession = Object.freeze({
      accessToken,
      refreshToken,
      customerId: account.id,
      name: account.name,
      email: account.email,
      emailVerified: account.emailVerified,
      accessExpiresAt: current + CUSTOMER_ACCESS_MS,
      idleExpiresAt: current + CUSTOMER_IDLE_MS,
      refreshExpiresAt: limits?.refreshExpiresAt ?? current + CUSTOMER_REFRESH_MS,
    })
    customerSessions.set(accessToken, { session, revoked: false })
    customerRefreshTokens.set(refreshToken, accessToken)
    return session
  }

  function revokeCustomerSession(session: CustomerSession) {
    const record = customerSessions.get(session.accessToken)
    if (record) record.revoked = true
    customerSessions.delete(session.accessToken)
    customerRefreshTokens.delete(session.refreshToken)
  }

  function requireCustomer(session: CustomerSession): CustomerAccountRecord {
    const record = customerSessions.get(session.accessToken)
    if (!record || record.revoked || record.session.customerId !== session.customerId) {
      throw new ApiError('UNAUTHENTICATED', apiErrorCopy.customerSessionExpired)
    }
    const current = now()
    if (current >= record.session.idleExpiresAt || current >= record.session.refreshExpiresAt) {
      revokeCustomerSession(record.session)
      throw new ApiError('UNAUTHENTICATED', apiErrorCopy.customerSessionExpired)
    }
    if (current >= record.session.accessExpiresAt) {
      throw new ApiError('UNAUTHENTICATED', apiErrorCopy.customerSessionExpired)
    }
    const account = customerAccounts.get(session.customerId)
    if (!account) throw new ApiError('UNAUTHENTICATED', apiErrorCopy.customerSessionExpired)
    // Sliding idle window; access token itself still expires after 15 minutes.
    record.session = Object.freeze({
      ...record.session,
      idleExpiresAt: Math.min(current + CUSTOMER_IDLE_MS, record.session.refreshExpiresAt),
    })
    return account
  }

  function isPrimaryFixture(scope: StoreScope) {
    return sameStore(scope, primaryStore)
  }

  function nowLabel() {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta',
    }).format(new Date(now())) + ' WIB'
  }

  function nextReceiptId(): string {
    const seq = 42 + (posSales.length - posSalesSeed.length) + 1
    return `TRX-081-${String(seq).padStart(3, '0')}`
  }

  function nextOrderId(): string {
    orderSequence += 1
    return `ORD-2026-${String(orderSequence).padStart(4, '0')}`
  }

  function nextQuoteId(): string {
    quoteSequence += 1
    return `QTE-${String(quoteSequence).padStart(4, '0')}`
  }

  function buildUnitsSummary(): ProductUnitSummary[] {
    return (Object.keys(unitMetadata) as ProductUnitCode[]).map((code) => ({
      code,
      label: unitMetadata[code].label,
      packagingNote: unitMetadata[code].packagingNote,
      productCount: products.filter((p) => p.unit === code).length,
    }))
  }

  function buildCategoriesSummary(): ProductCategory[] {
    return categories.map((cat) => ({
      ...cat,
      productCount: products.filter((p) => p.category === cat.name).length,
    }))
  }

  function computeUnpaidOrdersStats() {
    const unpaid = onlineOrders.filter((o) => o.paymentStatus === 'Belum Lunas' && o.status !== 'CANCELLED' && o.status !== 'EXPIRED')
    return {
      count: unpaid.length,
      total: unpaid.reduce((sum, o) => sum + o.totalAmount, 0),
    }
  }
  return {
    now,
    random,
    issued,
    customers,
    followUps,
    supportTickets,
    profileAudit,
    products,
    categories,
    onlineOrders,
    baselineUnpaid,
    state,
    closedShifts,
    posSales,
    holdDrafts,
    posReturns,
    stockLedger,
    stocktakes,
    damagedRecords,
    suppliers,
    receivingDocuments,
    supplierRejections,
    receivingByKey,
    posDirectByIdempotencyKey,
    posPickupByIdempotencyKey,
    customerAccounts,
    customerSessions,
    customerRefreshTokens,
    customerCarts,
    checkoutQuotes,
    customerCreateKeys,
    customerCancelKeys,
    pickupAttempts,
    requireStaff,
    requireStore,
    requireCustomer,
    issueCustomerSession,
    revokeCustomerSession,
    isPrimaryFixture,
    nowLabel,
    nextReceiptId,
    nextOrderId,
    nextQuoteId,
    buildUnitsSummary,
    buildCategoriesSummary,
    computeUnpaidOrdersStats,
  }
}

export type MockContext = ReturnType<typeof createMockContext>
