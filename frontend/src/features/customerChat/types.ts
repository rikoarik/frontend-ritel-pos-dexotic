export type ChatProduct = Readonly<{
  id: string
  name: string
  unit: string
  price: number
  available: number
  imageUrl?: string
}>

export type ChatDraftLine = Readonly<{
  product: ChatProduct
  quantity: number
}>

export type OwnOrderCard = Readonly<{
  orderId: string
  status: string
  pickupCode: string
  location?: string
}>

export type ChatMessage = Readonly<{
  id: string
  role: 'customer' | 'assistant'
  text: string
  productChoices?: readonly ChatProduct[]
  selectedProductId?: string
  draftLines?: readonly ChatDraftLine[]
  ownOrder?: OwnOrderCard
}>

export type SharedCartLine = Readonly<{
  product: ChatProduct
  quantity: number
}>

export type ShoppingChatProps = Readonly<{
  store: Readonly<{ name: string; hours: string; address: string; isOpen: boolean }>
  messages: readonly ChatMessage[]
  cartLines: readonly SharedCartLine[]
  status?: 'ready' | 'unavailable'
  busy?: boolean
  customerName?: string
  onSend: (text: string) => void
  onPrompt: (text: string) => void
  onSelectProduct: (productId: string) => void
  onAddDraft: (lines: readonly ChatDraftLine[]) => void
  onChangeQty: (productId: string, quantity: number) => void
  onRemoveLine: (productId: string) => void
  onContinueCheckout: () => void
  onOpenCatalog: () => void
  onRetry: () => void
  onNewConversation: () => void
  onOpenOrders?: () => void
  onOpenAccount?: () => void
  onSignIn?: () => void
}>
