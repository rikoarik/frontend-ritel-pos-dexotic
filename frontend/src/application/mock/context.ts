import { apiErrorCopy } from '../../copy/apiErrors'
import { ApiError } from '../contracts'
import type {
  Activity,
  Complaint,
  Customer,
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
import { retailTimestamp } from '../fixtures/pos'



export function createMockContext() {
  const issued = new WeakSet<Session>()
  const customers = new Map<string, Customer>()
  const followUps = new Map<string, Complaint>()
  const supportTickets = new Map<string, PlatformSupportTicket>()
  const profileAudit: Activity[] = []

  // Authoritative in-memory Retail Operations state for primaryStore (Toko Harapan Pusat)
  const products: RetailProduct[] = retailProductsSeed.map((item) => recomputeSellable({ ...item }))
  const categories: { id: string; name: string; status: 'Aktif' | 'Draf' }[] = productCategoriesSeed.map((c) => ({ ...c }))
  const onlineOrders: OnlineOrder[] = structuredClone([...onlineOrdersSeed])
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
  const salesByIdempotencyKey = new Map<string, PosSale>()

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

  function isPrimaryFixture(scope: StoreScope) {
    return sameStore(scope, primaryStore)
  }

  function nowLabel() {
    return retailTimestamp
  }

  function nextReceiptId(): string {
    const seq = 42 + (posSales.length - posSalesSeed.length) + 1
    return `TRX-081-${String(seq).padStart(3, '0')}`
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
    issued,
    customers,
    followUps,
    supportTickets,
    profileAudit,
    products,
    categories,
    onlineOrders,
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
    salesByIdempotencyKey,
    requireStaff,
    requireStore,
    isPrimaryFixture,
    nowLabel,
    nextReceiptId,
    buildUnitsSummary,
    buildCategoriesSummary,
    computeUnpaidOrdersStats,
  }
}

export type MockContext = ReturnType<typeof createMockContext>
