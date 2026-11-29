import type { Store, StoreScope } from './identity'
import type { PosReturnRequest, PosShift, ProductUnitCode, StockLedgerEntry, StocktakeDocument } from './retail'

export type ReportQuery = Readonly<{ fromDate: string; toDate: string }>
export type ReportPeriodKind = 'day' | 'week' | 'month' | 'unsupported'

export type ReportData = Readonly<{
  scope: StoreScope
  store: Store
  storeOptions: readonly Store[]
  generatedAt: string
  periodKind: ReportPeriodKind
  summary: Readonly<{
    paidTotal: number
    paidCount: number
    directTotal: number
    directCount: number
    pickupTotal: number
    pickupCount: number
    unpaidTotal: number
    unpaidCount: number
    approvedRefundTotal: number
    expectedCash: number
    countedCash?: number
    variance?: number
  }> | null
  hourlySales: readonly Readonly<{ label: string; amount: number }>[]
  productSales: readonly Readonly<{ productId: string; sku: string; name: string; unit: ProductUnitCode; quantity: number; salesAmount: number }>[]
  categorySales: readonly Readonly<{ category: string; salesAmount: number }>[]
  inventory: readonly Readonly<{ sku: string; name: string; unit: ProductUnitCode; physical: number; reserved: number; available: number; damaged: number; minStock: number }>[]
  shifts: readonly PosShift[]
  refundRequests: readonly PosReturnRequest[]
  customerSummary: Readonly<{ customerCount: number; memberCount: number; paidTotal: number; unpaidTotal: number; unpaidCount: number; walkInCount: number; walkInTotal: number; openComplaints: number }> | null
  receivingDocuments: readonly Readonly<{ id: string; status: string; createdAt: string; summary?: string }>[]
  dailySales: readonly Readonly<{ date: string; total: number }>[]
  monthlySalesTotal: number
  stockLedger: readonly StockLedgerEntry[]
  stocktakes: readonly StocktakeDocument[]
  unpaidOrders: readonly Readonly<{ id: string; status: string; amount: number; createdAt: string }>[]
  transactionDetail?: Readonly<{
    id: string
    timestamp: string
    channel: string
    status: 'Lunas Tunai'
    totalAmount: number
    storeName: string
    cashierName: string
    shiftId: string
    refundAmount: number
    stockMutations: readonly Readonly<{ label: string; delta: number; unit: ProductUnitCode }>[]
    viewedBy: Readonly<{ name: string; roleLabel: string }>
    lines: readonly Readonly<{ label: string; value: string }>[]
  }>
  storeComparison: readonly Readonly<{ id: string; name: string; publication: Store['publication']; paidTotal: number | null; paidCount: number | null }>[]
}>
