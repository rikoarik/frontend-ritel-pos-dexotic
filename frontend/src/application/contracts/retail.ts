import type { Store } from './identity'

export type ProductUnitCode = 'sak' | 'kg' | 'botol' | 'pouch' | 'bungkus'

export type RetailProduct = Readonly<{
  id: string
  sku: string
  barcode: string
  name: string
  category: string
  unit: ProductUnitCode
  price: number
  privateHpp: number
  physical: number
  reserved: number
  sellable: number
  damaged: number
  minStock: number
  published: boolean
  hasLedger: boolean
}>

export type PosProduct = Omit<RetailProduct, 'privateHpp'>

export type ProductCategory = Readonly<{
  id: string
  name: string
  status: 'Aktif' | 'Draf'
  productCount: number
}>

export type ProductUnitSummary = Readonly<{
  code: ProductUnitCode
  label: string
  packagingNote: string
  productCount: number
}>

export type OrderItemSnapshot = Readonly<{
  productId: string
  sku: string
  name: string
  unit: ProductUnitCode
  qty: number
  unitPrice: number
  subtotal: number
}>

export type OnlineOrderStatus = 'NEW' | 'PREPARING' | 'READY' | 'COMPLETED' | 'CANCELLED' | 'EXPIRED'

export type OnlineOrder = Readonly<{
  id: string
  storeId?: string
  pickupCode?: string
  locker?: string
  customerId?: string
  customerName: string
  customerPhoneMasked: string
  memberId?: string
  status: OnlineOrderStatus
  paymentStatus: 'Belum Lunas' | 'Lunas'
  items: readonly OrderItemSnapshot[]
  totalAmount: number
  createdAt: string
  pickupDeadline?: string
  receiptId?: string
  complaintId?: string
  shortageSku?: string
  shortageAvailable?: number
  timeline: readonly Readonly<{ id: string; title: string; detail: string; time: string }>[]
}>

export type PosCustomerLookup = Readonly<{
  id: string
  name: string
  phoneMasked: string
  memberId?: string
  status: 'Reguler' | 'Anggota' | 'Review'
}>

export type PosShift = Readonly<{
  id: string
  cashierName: string
  openedAt: string
  closedAt?: string
  status: 'Aktif' | 'Selesai'
  openingCash: number
  directSalesCount: number
  directSalesTotal: number
  pickupSalesCount: number
  pickupSalesTotal: number
  paidCount: number
  paidTotal: number
  expectedCash: number
  countedCash?: number
  variance?: number
}>

export type PosSale = Readonly<{
  id: string
  shiftId: string
  channel: 'Penjualan Langsung' | 'Ambil Pesanan'
  orderId?: string
  customerName: string
  memberId?: string
  items: readonly OrderItemSnapshot[]
  totalAmount: number
  cashTendered: number
  changeAmount: number
  completedAt: string
  cashierName: string
  idempotencyKey?: string
}>

export type PosHoldDraft = Readonly<{
  id: string
  label: string
  customerName: string
  createdAt: string
  items: readonly Readonly<{ productId: string; qty: number }>[]
}>

export type PosReturnRequest = Readonly<{
  id: string
  saleId: string
  productId: string
  sku: string
  productName: string
  unit: ProductUnitCode
  qty: number
  maxQty: number
  refundAmount: number
  disposition: 'Layak Jual Kembali' | 'Barang Rusak / Tidak Layak Jual'
  reason: string
  status: 'Menunggu Persetujuan Kebijakan'
  submittedAt: string
}>

export type StockLedgerEntry = Readonly<{
  id: string
  time: string
  productId: string
  sku: string
  productName: string
  unit: ProductUnitCode
  type: 'POS_SALE' | 'ORDER_RESERVATION' | 'PICKUP_SETTLEMENT' | 'RELEASE_RESERVATION' | 'SUPPLIER_RECEIPT' | 'DAMAGED_TRANSFER' | 'STOCKTAKE_POST'
  deltaPhysical: number
  deltaReserved: number
  physicalAfter: number
  reservedAfter: number
  sellableAfter: number
  referenceId: string
  actor: string
  note: string
}>

export type StocktakeLine = Readonly<{
  productId: string
  sku: string
  productName: string
  unit: ProductUnitCode
  draftBaselinePhysical: number
  currentSystemPhysical: number
  reserved: number
  countedPhysical: number
}>

export type StocktakeDocument = Readonly<{
  id: string
  status: 'Draf' | 'Konflik Versi' | 'Selesai' | 'Ditolak'
  createdAt: string
  createdBy: string
  conflictReason?: string
  conflictReferenceId?: string
  note: string
  lines: readonly StocktakeLine[]
}>

export type DamagedStockRecord = Readonly<{
  id: string
  productId: string
  sku: string
  productName: string
  unit: ProductUnitCode
  qty: number
  sourceDoc: string
  reason: string
  recordedAt: string
}>

export type PosData = Readonly<{
  store: Store
  activeShift: PosShift | null
  closedShifts: readonly PosShift[]
  products: readonly PosProduct[]
  customers: readonly PosCustomerLookup[]
  readyOrders: readonly OnlineOrder[]
  pickupLookupOrders: readonly OnlineOrder[]
  sales: readonly PosSale[]
  holdDrafts: readonly PosHoldDraft[]
  returns: readonly PosReturnRequest[]
  unpaidOrdersCount: number
  unpaidOrdersTotal: number
}>

export type OrdersData = Readonly<{
  store: Store
  orders: readonly OnlineOrder[]
  activeShiftId: string | null
  activeShiftCashier?: string
  summary: Readonly<{
    totalCount: number
    newCount: number
    preparingCount: number
    readyCount: number
    completedCount: number
    unpaidCount: number
    unpaidTotal: number
    completedPaidTotal: number
  }>
}>

export type InventoryData = Readonly<{
  store: Store
  canViewPrivateHpp: boolean
  products: readonly RetailProduct[]
  categories: readonly ProductCategory[]
  units: readonly ProductUnitSummary[]
  activeOrders: readonly OnlineOrder[]
  ledger: readonly StockLedgerEntry[]
  stocktakes: readonly StocktakeDocument[]
  damagedRecords: readonly DamagedStockRecord[]
  summary: Readonly<{
    totalSkus: number
    lowStockCount: number
    outOfStockCount: number
    reservedSkuCount: number
    damagedTotalUnits: number
  }>
}>
