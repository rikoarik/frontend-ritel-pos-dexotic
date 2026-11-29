import { type ProductUnitCode, type RetailProduct, type StocktakeDocument } from '../../application/contracts'
import { inventoryCopy } from '../../copy/inventory'
import { Badge, number } from '../ui'

export const iconProps = { size: 16, strokeWidth: 1.5, 'aria-hidden': true } as const

export const unitCodes: readonly ProductUnitCode[] = ['sak', 'kg', 'botol', 'pouch', 'bungkus']

export const barcodePattern = [
  false, true, false, false, true, false, true, true, false, false, true, false,
  true, false, false, true, true, false, false, true, false, true, false, true,
  false, false, true, false, true, true, false, false, true, false,
] as const

export function formatSigned(value: number): string {
  if (value > 0) return `+${number(value)}`
  if (value < 0) return `−${number(Math.abs(value))}`
  return '0'
}

export function StockStatusBadge({ product }: Readonly<{ product: RetailProduct }>) {
  if (product.sellable === 0) {
    return <Badge tone="danger">{inventoryCopy.stockStatus.outOfStock}</Badge>
  }
  if (product.sellable <= product.minStock) {
    return <Badge tone="warning">{inventoryCopy.stockStatus.lowStock}</Badge>
  }
  return <Badge tone="success">{inventoryCopy.stockStatus.safe}</Badge>
}

export function StocktakeStatusBadge({ status }: Readonly<{ status: StocktakeDocument['status'] }>) {
  const tone =
    status === 'Konflik Versi'
      ? 'danger'
      : status === 'Selesai'
        ? 'success'
        : status === 'Ditolak'
          ? 'neutral'
          : 'warning'
  return <Badge tone={tone}>{status}</Badge>
}

