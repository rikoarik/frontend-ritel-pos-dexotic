import type { PosProduct, RetailProduct, StoreScope } from '../contracts'

export function sameStore(scope: StoreScope, store: { id: string; organizationId: string }) {
  return scope.storeId === store.id && scope.organizationId === store.organizationId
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
