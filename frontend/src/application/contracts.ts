// Stable compatibility surface; domain declarations live in contracts/.
export type { StaffRole, StoreScope, Session, Store, Organization, Activity, TeamMember } from './contracts/identity'
export type { PlatformFeatureFlag, PlatformAiConfig, PlatformAiUsage, PlatformAnalytics, PlatformSupportTicket, PlatformServiceHealth, PlatformIncident, PlatformAnnouncement, PlatformSecurityPolicy, PlatformGlobalSettings, PlatformData } from './contracts/platform'
export type { ApprovalSnapshotRow, Approval, AdminData } from './contracts/admin'
export type { CustomerSegment, Customer, CustomerOrder, SupportSession, Complaint, MemberRequest, CrmData } from './contracts/crm'
export type { ProductUnitCode, RetailProduct, PosProduct, ProductCategory, ProductUnitSummary, OrderItemSnapshot, OnlineOrderStatus, OnlineOrder, PosCustomerLookup, PosShift, PosSale, PosHoldDraft, PosReturnRequest, StockLedgerEntry, StocktakeLine, StocktakeDocument, DamagedStockRecord, PosData, OrdersData, InventoryData } from './contracts/retail'
export type { Supplier, SupplierPriceEntry, SupplierProduct, ReceivingLine, ReceivingDocument, SupplierRejection, SupplierData } from './contracts/suppliers'
export type { ReportQuery, ReportPeriodKind, ReportData } from './contracts/reports'
export type {
  PublicStoreView, PublicProductView, PublicCartLineView, CustomerPreviewApi,
  CustomerSession, CustomerAccountView, CustomerAuthResult, CustomerRegisterValues,
  CustomerPasswordResetResult, CustomerCartLineInput, CustomerCartLineView, CustomerCartView,
  CartMergeResolution, CustomerCartMergeRequest, CheckoutQuoteRequest, CheckoutQuoteLine,
  CheckoutQuote, QuoteConflictReason, QuoteConflictLine, QuoteConflictDetail,
  CustomerOrderItemView, CustomerOrderView, CustomerCreateOrderRequest, CustomerCancelOrderRequest,
  PickupVerificationRequest, CustomerApi,
} from './contracts/customer'
export type { CandidateApi, PlatformScreenProps, WorkspaceScreenProps, ApiErrorCode } from './contracts/api'
export { ApiError } from './contracts/api'
