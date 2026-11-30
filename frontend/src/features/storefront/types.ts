import type { PublicCartLineView, PublicProductView, PublicStoreView } from '../../application/contracts/customer'
export type { PublicCartLineView, PublicProductView, PublicStoreView } from '../../application/contracts/customer'

export type StorefrontActions = Readonly<{
  accountLabel?: string
  onOpenStorePicker: () => void
  onOpenCatalog: () => void
  onOpenChat: () => void
  onOpenOrders: () => void
  onOpenAccount: () => void
  onOpenCart: () => void
  onOpenProduct: (productId: string) => void
  onAddToCart: (productId: string, quantity?: number) => void
  onChangeCartQuantity: (productId: string, quantity: number) => void
  onCheckout: () => void
}>

export type StorefrontScreenProps = Readonly<{
  store: PublicStoreView
  products: readonly PublicProductView[]
  cart: readonly PublicCartLineView[]
  activeProduct?: PublicProductView
  actions: StorefrontActions
}>
