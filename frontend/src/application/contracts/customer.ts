import type { OnlineOrderStatus, ProductUnitCode } from './retail'

export type PublicStoreView = Readonly<{
  id: string
  slug: string
  name: string
  organizationName?: string
  publication: 'public' | 'draft' | 'unavailable'
  address?: string
  phone?: string
  hoursLabel?: string
  paymentLabel?: string
  openStatusLabel?: string
  imageUrl?: string
}>

export type PublicProductView = Readonly<{
  id: string
  name: string
  category: string
  unit: string
  price: number
  availability: 'available' | 'low' | 'out'
  availabilityLabel: string
  availableQuantity?: number
  imageUrl?: string
  imageAlt?: string
  galleryImageUrls?: readonly string[]
}>

export type PublicCartLineView = Readonly<{
  productId: string
  name: string
  unit: string
  price: number
  quantity: number
  imageUrl?: string
  maxQuantity?: number
}>

export type CustomerPreviewApi = Readonly<{
  customerPreview: Readonly<{
    stores: () => readonly PublicStoreView[]
    store: (slug: string) => PublicStoreView | undefined
    products: (slug: string) => readonly PublicProductView[]
  }>
}>

/** Customer sessions are separate from staff sessions. They never authorize a staff workspace. */
export type CustomerSession = Readonly<{
  accessToken: string
  refreshToken: string
  customerId: string
  name: string
  email: string
  emailVerified: boolean
  accessExpiresAt: number
  idleExpiresAt: number
  refreshExpiresAt: number
}>

export type CustomerAccountView = Readonly<{
  id: string
  name: string
  email: string
  phone: string
  address?: string
  emailVerified: boolean
  memberId?: string
  membershipStatus?: string
}>

export type CustomerAuthResult = Readonly<{
  session: CustomerSession
  customer: CustomerAccountView
}>

export type CustomerRegisterValues = Readonly<{
  name: string
  email: string
  phone: string
  password: string
}>

export type CustomerPasswordResetResult = Readonly<{
  delivered: boolean
  neutralMessage: string
}>

export type CustomerCartLineInput = Readonly<{ productId: string; quantity: number }>

export type CustomerCartLineView = Readonly<{
  productId: string
  name: string
  unit: ProductUnitCode
  unitPrice: number
  quantity: number
  subtotal: number
  maxQuantity: number
  availability: 'available' | 'low' | 'out'
}>

export type CustomerCartView = Readonly<{
  storeId: string
  storeName: string
  lines: readonly CustomerCartLineView[]
  updatedAt: number
}>

export type CartMergeResolution = 'sum' | 'guest' | 'account'

export type CustomerCartMergeRequest = Readonly<{
  storeId: string
  guestLines: readonly CustomerCartLineInput[]
  resolutions: Readonly<Record<string, CartMergeResolution>>
}>

export type CheckoutQuoteRequest = Readonly<{
  storeId: string
  lines: readonly Readonly<{ productId: string; quantity: number; expectedUnitPrice: number }>[]
}>

export type CheckoutQuoteLine = Readonly<{
  productId: string
  name: string
  unit: ProductUnitCode
  quantity: number
  unitPrice: number
  subtotal: number
}>

export type CheckoutQuote = Readonly<{
  id: string
  storeId: string
  storeName: string
  lines: readonly CheckoutQuoteLine[]
  total: number
  createdAt: number
  expiresAt: number
}>

export type QuoteConflictReason = 'PRICE_CHANGED' | 'STOCK_INSUFFICIENT' | 'PRODUCT_UNAVAILABLE' | 'QUANTITY_INVALID'

export type QuoteConflictLine = Readonly<{
  productId: string
  name: string
  reason: QuoteConflictReason
  requestedQuantity: number
  expectedUnitPrice?: number
  currentUnitPrice?: number
  maxQuantity?: number
  message: string
}>

export type QuoteConflictDetail = Readonly<{
  storeId: string
  conflicts: readonly QuoteConflictLine[]
}>

export type CustomerOrderItemView = Readonly<{
  name: string
  quantity: number
  unit: string
  unitPrice: number
  subtotal: number
}>

export type CustomerOrderView = Readonly<{
  id: string
  storeId: string
  storeName: string
  status: OnlineOrderStatus
  statusLabel: string
  paymentStatus: 'Belum Lunas' | 'Lunas'
  total: number
  createdAt: string
  pickupCode?: string
  locker?: string
  pickupDeadline?: string
  receiptId?: string
  cashTendered?: number
  change?: number
  items: readonly CustomerOrderItemView[]
  timeline: readonly Readonly<{ id: string; title: string; detail?: string; time?: string }>[]
  canCancel: boolean
  cancelBlockedReason?: string
}>

export type CustomerCreateOrderRequest = Readonly<{
  storeId: string
  quoteId: string
  idempotencyKey: string
  /** Test-only simulation. Never exposed as a product control. */
  simulateNetworkDrop?: boolean
}>

export type CustomerCancelOrderRequest = Readonly<{
  orderId: string
  idempotencyKey: string
}>

export type PickupVerificationRequest = Readonly<{
  orderId: string
  pickupCode: string
}>

export type CustomerApi = Readonly<{
  customerLogin: (email: string, password: string) => CustomerAuthResult
  customerRegister: (values: CustomerRegisterValues) => CustomerAuthResult
  customerRefresh: (refreshToken: string) => CustomerAuthResult
  customerSignOut: (session: CustomerSession) => void
  customerRequestPasswordReset: (email: string) => CustomerPasswordResetResult
  customerResetPassword: (values: Readonly<{ token: string; password: string }>) => void
  customerProfile: (session: CustomerSession) => CustomerAccountView
  customerUpdateProfile: (
    session: CustomerSession,
    values: Readonly<{ name: string; phone: string; address?: string }>,
  ) => CustomerAccountView
  customerCart: (session: CustomerSession, storeId: string) => CustomerCartView
  customerSetCart: (session: CustomerSession, storeId: string, lines: readonly CustomerCartLineInput[]) => CustomerCartView
  customerClearCart: (session: CustomerSession, storeId: string) => CustomerCartView
  customerMergeCart: (session: CustomerSession, request: CustomerCartMergeRequest) => CustomerCartView
  customerQuote: (session: CustomerSession, request: CheckoutQuoteRequest) => CheckoutQuote
  customerCreateOrder: (session: CustomerSession, request: CustomerCreateOrderRequest) => CustomerOrderView
  customerOrderStatus: (session: CustomerSession, idempotencyKey: string, storeId?: string) => CustomerOrderView | null
  customerOrders: (session: CustomerSession) => readonly CustomerOrderView[]
  customerOrder: (session: CustomerSession, orderId: string) => CustomerOrderView
  customerCancelOrder: (session: CustomerSession, request: CustomerCancelOrderRequest) => CustomerOrderView
}>
