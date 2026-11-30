import type { StoreScope, Session, Store } from './identity'
import type { PlatformSupportTicket, PlatformData } from './platform'
import type { AdminData } from './admin'
import type { Customer, Complaint, CrmData } from './crm'
import type { PickupVerificationRequest } from './customer'
import type {
  ProductUnitCode,
  RetailProduct,
  ProductCategory,
  OnlineOrder,
  PosShift,
  PosSale,
  PosHoldDraft,
  StocktakeDocument,
  PosData,
  OrdersData,
  InventoryData,
} from './retail'
import type { SupplierData, ReceivingDocument, Supplier } from './suppliers'
import type { ReportData, ReportQuery } from './reports'

export type CandidateApi = Readonly<{
  authenticate(email: string, password: string): Session
  signOut(session: Session): void
  availableStores(session: Session): readonly Store[]
  platform(session: Session): PlatformData
  admin(session: Session, scope: StoreScope): AdminData
  crm(session: Session, scope: StoreScope): CrmData
  updateCustomer(session: Session, scope: StoreScope, customerId: string, values: { name: string; serviceNote: string; reason: string }): Customer
  appendComplaintFollowUp(session: Session, scope: StoreScope, complaintId: string, values: { message: string; visibility: 'Publik' | 'Internal' }): Complaint
  appendSupportTicketReply(session: Session, ticketId: string, values: { body: string; visibility: 'Publik' | 'Internal' }): PlatformSupportTicket
  // FE-06 Retail Operations
  pos(session: Session, scope: StoreScope): PosData
  openPosShift(session: Session, scope: StoreScope, values: { openingCash: number; note?: string }): PosShift
  savePosHoldDraft(session: Session, scope: StoreScope, values: { customerName: string; items: readonly { productId: string; qty: number }[] }): PosHoldDraft
  deletePosHoldDraft(session: Session, scope: StoreScope, draftId: string): void
  completePosDirectSale(session: Session, scope: StoreScope, values: {
    idempotencyKey: string
    customerId?: string
    customerName: string
    memberId?: string
    items: readonly { productId: string; qty: number }[]
    cashTendered: number
    simulateNetworkDrop?: boolean
  }): PosSale
  checkPosTransactionStatus(session: Session, scope: StoreScope, idempotencyKey: string, operation?: 'direct' | 'pickup'): PosSale | null
  verifyPickupCode(session: Session, scope: StoreScope, values: PickupVerificationRequest): OnlineOrder
  settlePickupOrder(session: Session, scope: StoreScope, values: { orderId: string; pickupCode: string; idempotencyKey: string; cashTendered: number }): PosSale
  orders(session: Session, scope: StoreScope): OrdersData
  startOrderPreparation(session: Session, scope: StoreScope, orderId: string): OnlineOrder
  markOrderReady(session: Session, scope: StoreScope, values: { orderId: string; locker: string }): OnlineOrder
  cancelOnlineOrder(session: Session, scope: StoreScope, values: { orderId: string; reason: string }): OnlineOrder
  inventory(session: Session, scope: StoreScope): InventoryData
  createProduct(session: Session, scope: StoreScope, values: {
    sku: string
    barcode: string
    name: string
    category: string
    unit: ProductUnitCode
    price: number
    privateHpp: number
    minStock: number
    published: boolean
  }): RetailProduct
  updateProduct(session: Session, scope: StoreScope, productId: string, values: {
    name: string
    category: string
    price: number
    privateHpp?: number
    minStock: number
    published: boolean
  }): RetailProduct
  saveProductCategory(session: Session, scope: StoreScope, values: { id?: string; name: string; status: 'Aktif' | 'Draf' }): ProductCategory
  deleteProductCategory(session: Session, scope: StoreScope, categoryId: string): void
  createStocktakeDraft(session: Session, scope: StoreScope, values: { productId: string; countedPhysical: number; note: string }): StocktakeDocument
  suppliers(session: Session, scope: StoreScope): SupplierData
  reports(session: Session, scope: StoreScope, query: ReportQuery): ReportData
  saveSupplier(session: Session, scope: StoreScope, values: Omit<Supplier, 'id'> & { id?: string }): Supplier
  deactivateSupplier(session: Session, scope: StoreScope, supplierId: string): Supplier
  saveReceivingDraft(session: Session, scope: StoreScope, values: Omit<ReceivingDocument, 'id' | 'status' | 'createdBy' | 'idempotencyKey'> & { id?: string }): ReceivingDocument
  postReceiving(session: Session, scope: StoreScope, documentId: string, values: { idempotencyKey: string }): ReceivingDocument
  checkReceiving(session: Session, scope: StoreScope, idempotencyKey: string): ReceivingDocument | null
}>

export type PlatformScreenProps = { section: string; session: Session; api: CandidateApi }

export type WorkspaceScreenProps = PlatformScreenProps & { scope: StoreScope }

export type ApiErrorCode =
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'CONFLICT'
  | 'NETWORK_UNCERTAIN'
  | 'EMAIL_UNVERIFIED'
  | 'QUOTE_CONFLICT'
  | 'QUOTE_EXPIRED'
  | 'CART_CONFLICT'
  | 'IDEMPOTENCY_CONFLICT'
  | 'PICKUP_CODE_INVALID'
  | 'RATE_LIMITED'

export class ApiError extends Error {
  constructor(readonly code: ApiErrorCode, message: string, readonly detail?: Readonly<Record<string, unknown>>) {
    super(message)
    this.name = 'ApiError'
  }
}
