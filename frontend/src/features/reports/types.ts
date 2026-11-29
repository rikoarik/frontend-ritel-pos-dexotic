export type ReportsFilters = Readonly<{
  /** User-visible inclusive calendar date. The workspace converts this to the API's exclusive `toDate`. */
  fromDate: string
  toDate: string
  storeId: string
}>

export type ReportsViewModel = Readonly<{
  section: string
  title: string
  description?: string
  fromDate: string
  toDate: string
  storeId: string
  storeOptions: readonly Readonly<{ id: string; name: string }>[]
  metrics: readonly Readonly<{ label: string; value: string; detail?: string }>[]
  seriesTitle?: string
  tableTitle?: string
  series?: readonly Readonly<{ label: string; value: number; displayValue: string }>[]
  columns: readonly string[]
  rows: readonly Readonly<{ id: string; cells: readonly string[] }>[]
  emptyMessage?: string
  notices?: readonly Readonly<{ tone: 'info' | 'warning'; text: string }>[]
  timezoneLabel?: string
  asOfLabel?: string
  permissionState?: 'allowed' | 'denied' | 'revoked' | 'unavailable'
  tables?: readonly Readonly<{ title: string; columns: readonly string[]; rows: readonly Readonly<{ id: string; cells: readonly string[] }>[]; emptyMessage?: string }>[]
  exportEnabled: boolean
  exportReason?: string
  transactionDetail?: Readonly<{
    id: string
    timestamp: string
    storeName: string
    lines: readonly Readonly<{ label: string; value: string }>[]
    channel: string
    status: string
    cashierName: string
    shiftId: string
    totalAmount: number
    refundAmount: number
    stockMutations: readonly Readonly<{ label: string; delta: number; unit: string }>[]
    viewedBy: Readonly<{ name: string; roleLabel: string }>
  }>
}>

export type ReportsScreenProps = Readonly<{
  section: string
  data: ReportsViewModel
  onFilterChange: (filters: ReportsFilters) => void
  onExport?: () => void
}>
