import type { OnlineOrder, PosProduct, RetailProduct, StoreScope } from '../contracts'
import { primaryStore } from '../fixtures/identity'

export function sameStore(scope: StoreScope, store: { id: string; organizationId: string }) {
  return scope.storeId === store.id && scope.organizationId === store.organizationId
}

export function orderStoreId(order: Pick<OnlineOrder, 'storeId'>) {
  return order.storeId ?? primaryStore.id
}

export function stripPrivateHpp(product: RetailProduct): PosProduct {
  const { privateHpp: _omitted, ...publicFields } = product
  void _omitted
  return publicFields
}

export function recomputeSellable(product: RetailProduct): RetailProduct {
  return {
    ...product,
    sellable: Math.max(0, product.physical - product.reserved),
  }
}

export function maskPhone(phone: string) {
  const digits = phone.replace(/\D/g, '')
  if (digits.length < 4) return '••••'
  return `08••-••••-${digits.slice(-4)}`
}

/** Deterministic canonical JSON used only for mock idempotency request hashes. */
export function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value)
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, entry]) => entry !== undefined)
    .sort(([a], [b]) => a.localeCompare(b))
  return `{${entries.map(([key, entry]) => `${JSON.stringify(key)}:${stableStringify(entry)}`).join(',')}}`
}
