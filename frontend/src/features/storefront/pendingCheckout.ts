import type { CheckoutQuote, CustomerApi, CustomerCreateOrderRequest } from '../../application/contracts'

/** Memory-only recovery: never stored alongside guest drafts or credentials.
 * An adapter instance and customer/store pair own exactly one pending attempt.
 */
export type PendingCheckout = Readonly<{
  request: CustomerCreateOrderRequest
  quote: CheckoutQuote
  fingerprint: string
  localExpiry: number
}>

type AdapterRecovery = { id: number; attempts: Map<string, PendingCheckout> }
const recovery = new WeakMap<CustomerApi, AdapterRecovery>()
let sequence = 0

export function checkoutRecovery(api: CustomerApi, customerId: string, storeId: string) {
  let adapter = recovery.get(api)
  if (!adapter) {
    adapter = { id: ++sequence, attempts: new Map() }
    recovery.set(api, adapter)
  }
  const scope = JSON.stringify([customerId, storeId])
  const attempts = adapter.attempts
  return {
    key: `${adapter.id}:${scope}`,
    read: () => attempts.get(scope),
    save: (pending: PendingCheckout) => { attempts.set(scope, pending) },
    clear: () => { attempts.delete(scope) },
  }
}
