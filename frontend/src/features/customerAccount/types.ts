export type CustomerAccountSection = 'account' | 'account/edit' | 'account/history' | 'account/security' | 'account/membership' | 'orders' | `orders/${string}` | `orders/${string}/receipt` | `orders/${string}/support`

/** Safe display data only. Internal CRM notes, staff tags and authorization grants have no fields here. */
export type CustomerProfileView = Readonly<{ name: string; email: string; phone: string; address?: string; memberId?: string; membershipStatus?: string }>
export type CustomerOrderItemView = Readonly<{ name: string; quantity: number; unit: string; unitPrice: number; subtotal: number }>
export type CustomerOrderView = Readonly<{
  id: string; status: string; paymentStatus: string; total: number; createdAt: string; channel?: string
  pickupCode?: string; locker?: string; receiptId?: string; cashTendered?: number; change?: number
   items: readonly CustomerOrderItemView[]
   canCancel?: boolean
   cancelBlockedReason?: string
  timeline?: readonly Readonly<{ id: string; title: string; detail?: string; time?: string }>[]
}>
export type MembershipView = Readonly<{ status: string; memberId?: string; applicationId?: string; bookNumber?: string; submittedAt?: string; publicReason?: string }>
export type PublicSupportView = Readonly<{ id: string; title: string; status: string; updatedAt?: string; messages: readonly Readonly<{ id: string; author: string; body: string; sentAt?: string }>[] }>
export type CustomerAccountScreensProps = Readonly<{
  section: CustomerAccountSection
  basePath?: string
  profile: CustomerProfileView
  orders?: readonly CustomerOrderView[]
  membership?: MembershipView
  supportThreads?: readonly PublicSupportView[]
  onSaveProfile?: (values: Pick<CustomerProfileView, 'name' | 'phone' | 'address'>) => void
  onCancelOrder?: (orderId: string) => void
  onSignOut?: () => void
}>
