import { useRef, useState } from 'react'
import { ApiError } from '../../application/contracts'
import type { CheckoutQuote, CustomerApi, CustomerCreateOrderRequest, CustomerOrderView, CustomerSession } from '../../application/contracts'
import { customerCheckoutCopy as copy } from '../../copy/customerCheckout'
import { Button } from '../../design/components'
import { rupiah } from '../ui'
import type { PublicCartLineView, PublicStoreView } from './types'
import { checkoutRecovery } from './pendingCheckout'
import './storefront.css'

export type CheckoutScreenProps = Readonly<{
  api: CustomerApi
  session: CustomerSession
  store: PublicStoreView
  cart: readonly PublicCartLineView[]
  onCreated: (order: CustomerOrderView) => void
  onBack: () => void
  onReload: () => void
  onSessionExpired: () => void
}>

export function CheckoutScreen(props: CheckoutScreenProps) {
  const recovery = checkoutRecovery(props.api, props.session.customerId, props.store.id)
  return <CheckoutFlow key={recovery.key} {...props} />
}

function CheckoutFlow({ api, session, store, cart, onCreated, onBack, onReload, onSessionExpired }: CheckoutScreenProps) {
  const recovery = checkoutRecovery(api, session.customerId, store.id)
  const [restored] = useState(() => recovery.read())
  const [quote, setQuote] = useState<CheckoutQuote | null>(restored?.quote ?? null)
  const [notice, setNotice] = useState('')
  const [uncertain, setUncertain] = useState(!!restored)
  const [checkedAbsent, setCheckedAbsent] = useState(false)
  const [conflict, setConflict] = useState(false)
  const [conflictMessages, setConflictMessages] = useState<string[]>([])
  const request = useRef<CustomerCreateOrderRequest | null>(restored?.request ?? null)
  const quotedCart = useRef(restored?.fingerprint ?? '')
  const localExpiry = useRef(restored?.localExpiry ?? 0)
  const fingerprint = JSON.stringify(cart.map(({ productId, quantity, price }) => ({ productId, quantity, price })))
  const usable = quote && quotedCart.current === fingerprint && !conflict
  const reviewQuote = uncertain || usable ? quote : null

  function fail(cause: unknown, creating = false) {
    setNotice(cause instanceof Error ? cause.message : copy.quoteConflict)
    if (cause instanceof ApiError && cause.code === 'UNAUTHENTICATED') onSessionExpired?.()
    if (cause instanceof ApiError && ['QUOTE_EXPIRED', 'QUOTE_CONFLICT', 'CART_CONFLICT'].includes(cause.code)) {
      const details = cause.detail?.conflicts
      setConflictMessages(Array.isArray(details) ? details.flatMap((line: unknown) =>
        line && typeof line === 'object' && 'message' in line && typeof line.message === 'string' ? [line.message] : []) : [])
      setConflict(true)
      setQuote(null)
      request.current = null
      recovery.clear()
      setUncertain(false)
      setCheckedAbsent(false)
    } else if (creating) {
      // Any unclassified transport failure is uncertain: check before retrying.
      if (!(cause instanceof ApiError) || ['NETWORK_UNCERTAIN', 'UNAUTHENTICATED', 'IDEMPOTENCY_CONFLICT'].includes(cause.code)) {
        setUncertain(true)
        setCheckedAbsent(false)
      } else {
        recovery.clear()
        request.current = null
        setQuote(null)
        setUncertain(false)
        setCheckedAbsent(false)
      }
    }
  }

  function loadQuote() {
    if (uncertain || recovery.read()) return
    try {
      const next = api.customerQuote(session, {
        storeId: store.id,
        lines: cart.map((line) => ({ productId: line.productId, quantity: line.quantity, expectedUnitPrice: line.price })),
      })
      setQuote(next)
      quotedCart.current = fingerprint
      // The mock clock is intentionally anchored to the historical demo date.
      // A local elapsed deadline is only a hint; the API remains authoritative.
      localExpiry.current = Date.now() + (next.expiresAt - next.createdAt)
      request.current = { storeId: store.id, quoteId: next.id, idempotencyKey: crypto.randomUUID() }
      setConflict(false)
      setConflictMessages([])
      setNotice('')
    } catch (cause) { fail(cause) }
  }

  function create() {
    if (!request.current || (uncertain && !checkedAbsent)) return
    if (!uncertain && (!usable || Date.now() >= localExpiry.current)) {
      setQuote(null)
      setNotice(copy.quoteExpired)
      return
    }
    try {
      if (!quote) return
      recovery.save({ request: request.current, quote, fingerprint: quotedCart.current, localExpiry: localExpiry.current })
      const order = api.customerCreateOrder(session, request.current)
      request.current = null
      recovery.clear()
      onCreated(order)
    } catch (cause) { fail(cause, true) }
  }

  function check() {
    if (!request.current) return
    try {
      const order = api.customerOrderStatus(session, request.current.idempotencyKey, store.id)
      if (order) {
        request.current = null
        recovery.clear()
        onCreated(order)
      } else {
        setCheckedAbsent(true)
        setNotice(copy.statusNotFound)
      }
    } catch (cause) { setCheckedAbsent(false); fail(cause) }
  }

  return <main className="storefront-simple-page customer-checkout customer-checkout--review">
    <header className="storefront-simple-heading"><h1>{copy.checkoutTitle}</h1><p>{copy.checkoutIntro}</p></header>
    <p className="customer-checkout-validity">{reviewQuote ? copy.quoteValid(new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' }).format(reviewQuote.expiresAt)) : copy.checkoutIntro}</p>
    <div className="customer-checkout-grid">
    <section className="customer-checkout-summary">
      <h2>{store.name}</h2><p>{store.address}</p><p>{copy.payment}</p>
      <p>{session.name} · {session.email}</p>
      {reviewQuote || cart.length ? <ul>{(reviewQuote ? reviewQuote.lines.map((line) => ({ ...line, price: line.unitPrice })) : cart).map((line) => <li key={line.productId}><span>{line.name}<small>{line.quantity} {line.unit} × {rupiah(line.price)}</small></span><strong>{rupiah(line.price * line.quantity)}</strong></li>)}</ul> : <p>{copy.cartEmpty}</p>}
    </section>
    <aside className="customer-checkout-confirm"><h2>{copy.orderSummary}</h2><p>{copy.total}: <strong>{rupiah(reviewQuote ? reviewQuote.total : cart.reduce((sum, line) => sum + line.price * line.quantity, 0))}</strong></p>
    {!session.emailVerified && <p role="alert">{copy.unverified}</p>}
    {store.publication !== 'public' && <p role="alert">{copy.storeClosed}</p>}
    {notice && <p className="storefront-inline-error" role="alert">{notice}</p>}
    {conflictMessages.length > 0 && <ul aria-label={copy.quoteConflict}>{conflictMessages.map((message, index) => <li key={index}>{message}</li>)}</ul>}
    {uncertain ? <section aria-labelledby="checkout-uncertain"><h2 id="checkout-uncertain">{copy.uncertainTitle}</h2><p>{copy.uncertainBody}</p><Button onClick={check}>{copy.checkStatus}</Button><Button disabled={!checkedAbsent} onClick={create}>{copy.retrySame}</Button></section>
      : <div className="customer-checkout-actions">
        <Button variant="secondary" onClick={onBack}>{copy.backToCart}</Button>
        {conflict && <Button variant="secondary" onClick={() => { setQuote(null); onReload() }}>{copy.acceptChanges}</Button>}
        {usable ? <Button variant="primary" onClick={create}>{copy.confirmOrder}</Button> : <Button variant="primary" disabled={!cart.length || !session.emailVerified || store.publication !== 'public'} onClick={loadQuote}>{copy.quoteAction}</Button>}
      </div>}
    </aside></div>
  </main>
}
