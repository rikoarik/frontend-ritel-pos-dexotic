import type { CustomerCartLineInput } from '../../application/contracts'

const PREFIX = 'rp.guest-cart.v1.'
const TTL_MS = 7 * 24 * 60 * 60 * 1000

type StoredGuestCart = {
  storeId: string
  expiresAt: number
  lines: CustomerCartLineInput[]
}

function storage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

function key(storeId: string) {
  return `${PREFIX}${storeId}`
}

function validLines(value: unknown): CustomerCartLineInput[] {
  if (!Array.isArray(value)) return []
  const seen = new Map<string, number>()
  for (const line of value) {
    if (!line || typeof line !== 'object') continue
    const productId = (line as { productId?: unknown }).productId
    const quantity = (line as { quantity?: unknown }).quantity
    if (typeof productId !== 'string' || !productId) continue
    if (!Number.isSafeInteger(quantity) || (quantity as number) <= 0) continue
    const total = (seen.get(productId) ?? 0) + (quantity as number)
    if (!Number.isSafeInteger(total)) throw new Error('Invalid cart quantity')
    seen.set(productId, total)
  }
  return [...seen].map(([productId, quantity]) => ({ productId, quantity }))
}

export function readGuestCart(storeId: string, now = Date.now()): CustomerCartLineInput[] {
  const target = storage()
  if (!target) return []
  try {
    const raw = target.getItem(key(storeId))
    if (!raw) return []
    const parsed = JSON.parse(raw) as Partial<StoredGuestCart>
    if (parsed.storeId !== storeId || typeof parsed.expiresAt !== 'number' || parsed.expiresAt <= now) {
      target.removeItem(key(storeId))
      return []
    }
    return validLines(parsed.lines)
  } catch {
    try { target.removeItem(key(storeId)) } catch { /* Storage may be disabled. */ }
    return []
  }
}

export function writeGuestCart(storeId: string, lines: readonly CustomerCartLineInput[], now = Date.now()) {
  const target = storage()
  if (!target) throw new Error('Guest cart storage unavailable')
  const clean = validLines(lines)
  if (!clean.length) {
    target.removeItem(key(storeId))
    return
  }
  const value: StoredGuestCart = { storeId, expiresAt: now + TTL_MS, lines: clean }
  target.setItem(key(storeId), JSON.stringify(value))
}

export function clearGuestCart(storeId: string) {
  storage()?.removeItem(key(storeId))
}

export const guestCartTtlMs = TTL_MS
