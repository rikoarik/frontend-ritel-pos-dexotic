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
}>

export type CustomerPreviewApi = Readonly<{
  customerPreview: Readonly<{
    stores: () => readonly PublicStoreView[]
    store: (slug: string) => PublicStoreView | undefined
    products: (slug: string) => readonly PublicProductView[]
  }>
}>
