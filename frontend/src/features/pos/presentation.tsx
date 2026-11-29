import { type PosProduct } from '../../application/contracts'
import { posCopy } from '../../copy/pos'
import { Badge } from '../ui'

export type CartLine = Readonly<{ productId: string; qty: number }>

export const QUICK_OPENING_CASH = [200_000, 300_000, 500_000] as const

export const FIXED_CASH_DENOMS = [110_000, 150_000, 200_000] as const

export function makeIdempotencyKey(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function parseNonNegativeInt(raw: string): number | null {
  const digits = raw.replace(/[^\d]/g, '')
  if (!digits) return null
  const parsed = Number.parseInt(digits, 10)
  return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : null
}

export function integerInputText(input: HTMLInputElement): string {
  const value = input.valueAsNumber
  return Number.isFinite(value) ? String(Math.max(0, Math.trunc(value))) : ''
}

export function productInitials(name: string): string {
  const parts = name.trim().split(/\s+/)
  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}

export function stockBadgeFor(product: PosProduct) {
  if (product.sellable <= 0) {
    return (
      <Badge tone="danger">
        {product.reserved > 0 ? posCopy.terminal.stockOutReserved(product.reserved) : posCopy.terminal.stockOut}
      </Badge>
    )
  }
  if (product.sellable <= product.minStock) {
    return <Badge tone="warning">{posCopy.terminal.stockLow(product.sellable)}</Badge>
  }
  return <Badge tone="success">{posCopy.terminal.stockAvailable(product.sellable, product.unit)}</Badge>
}

export function safeWindowPrint(): void {
  try {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print()
    }
  } catch {
    // Fallback archive notice already communicates receipt persistence.
  }
}

