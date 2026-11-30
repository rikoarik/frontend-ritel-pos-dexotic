import type { CustomerPreviewApi, PublicProductView, PublicStoreView } from '../contracts/customer'
import type { MockContext } from './context'

// Customer views intentionally project only public fields from the same mock state used by staff.
export function createCustomerPreviewApi(context: MockContext): CustomerPreviewApi {
  const stores: readonly PublicStoreView[] = [
    {
      id: 'harapan-pusat', slug: 'harapan-pusat', name: 'Toko Harapan Pusat', organizationName: 'KSU Harapan',
      publication: 'public', address: 'Jl. Kaliurang Km 8,5, Ngaglik, Kab. Sleman', phone: '0274-558120',
      hoursLabel: 'Senin–Jumat 07.00–21.00 · Sabtu 07.00–20.00 · Minggu 08.00–17.00 WIB',
      paymentLabel: 'Ambil di Toko · Bayar Tunai di Kasir', openStatusLabel: 'Buka Sekarang',
    },
    { id: 'sembako-barat', slug: 'sembako-barat', name: 'Unit Sembako Barat', publication: 'unavailable' },
  ]

  function publicProducts(): readonly PublicProductView[] {
    return context.products.filter((product) => product.published).map((product) => ({
      id: product.id,
      name: product.name,
      category: product.category,
      unit: product.unit,
      price: product.price,
      availableQuantity: product.sellable,
      availability: product.sellable <= 0 ? 'out' : product.sellable <= 5 ? 'low' : 'available',
      availabilityLabel: product.sellable <= 0
        ? 'Stok habis'
        : product.sellable <= 5
          ? `Sisa ${product.sellable} ${product.unit}`
          : `Tersedia ${product.sellable} ${product.unit}`,
    }))
  }

  return {
    customerPreview: {
      stores: () => stores,
      // Only Toko Harapan Pusat has a published catalog in this mock. A public
      // storefront without a catalog must not leak another store's products.
      products: (slug: string) => slug === 'harapan-pusat' && stores.some((store) => store.slug === slug && store.publication === 'public')
        ? publicProducts()
        : [],
      store: (slug: string) => stores.find((store) => store.slug === slug),
    },
  }
}
