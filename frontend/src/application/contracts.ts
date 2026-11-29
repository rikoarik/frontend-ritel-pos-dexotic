// Stable compatibility surface; domain declarations live in contracts/.
export type { StaffRole, StoreScope, Session, Store, Organization, Activity, TeamMember } from './contracts/identity'
export type { PlatformFeatureFlag, PlatformAiConfig, PlatformAiUsage, PlatformAnalytics, PlatformSupportTicket, PlatformServiceHealth, PlatformIncident, PlatformAnnouncement, PlatformSecurityPolicy, PlatformGlobalSettings, PlatformData } from './contracts/platform'
export type { ApprovalSnapshotRow, Approval, AdminData } from './contracts/admin'
export type { CustomerSegment, Customer, CustomerOrder, SupportSession, Complaint, MemberRequest, CrmData } from './contracts/crm'
export type { ProductUnitCode, RetailProduct, PosProduct, ProductCategory, ProductUnitSummary, OrderItemSnapshot, OnlineOrderStatus, OnlineOrder, PosCustomerLookup, PosShift, PosSale, PosHoldDraft, PosReturnRequest, StockLedgerEntry, StocktakeLine, StocktakeDocument, DamagedStockRecord, PosData, OrdersData, InventoryData } from './contracts/retail'
export type { Supplier, SupplierPriceEntry, SupplierProduct, ReceivingLine, ReceivingDocument, SupplierRejection, SupplierData } from './contracts/suppliers'
export type { CandidateApi, PlatformScreenProps, WorkspaceScreenProps, ApiErrorCode } from './contracts/api'
export { ApiError } from './contracts/api'
