import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, MapPin, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { AuthShell, Button } from '../design'
import { EmptyStateArtwork } from '../design/EmptyStateArtwork'
import { customerStoreCopy as copy } from '../copy/customerStore'
import { StoreCatalogScreen, StoreLookupScreen, PublicLandingScreen, ClosedStoreScreen, UnknownStoreScreen, ProductDetailScreen, CustomerHeader } from '../features/storefront/StorefrontScreens'
import type { PublicCartLineView, PublicProductView, PublicStoreView, StorefrontActions } from '../features/storefront/types'
import { ShoppingChat } from '../features/customerChat/ShoppingChat'
import type { ChatDraftLine, ChatMessage, ChatProduct } from '../features/customerChat/types'
import { rupiah } from '../features/ui'
import type { CustomerApi, CustomerSession } from '../application/contracts/customer'
import { useCustomerCart } from '../features/storefront/useCustomerCart'
import { PageSkeleton } from '../design'
import { loginPath } from '../features/customerAuth/navigation'
import { clearStoredCustomerSession, readStoredCustomerSession, writeStoredCustomerSession } from '../features/customerAuth/sessionStore'
import { CustomerAuthRoute } from '../features/customerAuth/CustomerAuthRoute'
import { CustomerAccountRoute } from '../features/customerAccount/CustomerAccountRoute'
import { CheckoutScreen } from '../features/storefront/CheckoutScreen'
import { CartMergeScreen } from '../features/storefront/CartMergeScreen'

type CustomerPreview = {
  stores: () => readonly PublicStoreView[]
  store: (slug: string) => PublicStoreView | undefined
  products: (slug: string) => readonly PublicProductView[]
}

function requestedQuantity(text: string, product: ChatProduct) {
  const unitMatch = text.match(new RegExp(`\\b(\\d+)\\s*${product.unit}\\b`))
  if (unitMatch) return Math.max(1, Number(unitMatch[1]))
  if (product.id === 'myk-grg-1l') {
    const match = text.match(/minyak goreng\s+(\d+)(?!\s*l\b)/)
    if (match) return Math.max(1, Number(match[1]))
  }
  return 1
}

export function CustomerWorkspace({ api, preview }: { api: CustomerApi; preview: CustomerPreview }) {
  const [session, setSession] = useState<CustomerSession | null>(readStoredCustomerSession)
  const navigate = useNavigate()
  const location = useLocation()
  const onSessionExpired = useCallback(() => {
    clearStoredCustomerSession()
    setSession(null)
  }, [])
  function onSignIn(next: CustomerSession) {
    writeStoredCustomerSession(next)
    setSession(next)
  }
  function onSignOut() {
    if (session) api.customerSignOut(session)
    onSessionExpired()
    navigate('/customer/login')
  }
  return <Routes>
    <Route path="/" element={<Navigate replace to="/s/harapan-pusat" />} />
    <Route path="/stores" element={<StoreLookupScreen stores={preview.stores()} onOpenStore={(slug) => navigate(`/s/${slug}`)} />} />
    <Route path="/s/:slug/*" element={<StoreRoutes key={location.pathname.split('/')[2]} api={api} preview={preview} session={session} onSessionExpired={onSessionExpired} />} />
    <Route path="/customer/*" element={/^\/customer\/(?:account|orders)(?:\/|$)/.test(location.pathname)
      ? session ? <main className="storefront-simple-page" id="main-content"><CustomerAccountRoute api={api} session={session} onSignOut={onSignOut} onSessionExpired={onSessionExpired} /></main> : <Navigate replace to={loginPath(location.pathname)} />
      : <CustomerAuthRoute api={api} session={session} onSignIn={onSignIn} onSignOut={onSignOut} storeSlug={preview.stores()[0]?.slug} storeName={preview.stores()[0]?.name} />} />
    <Route path="*" element={<CustomerUnavailable />} />
  </Routes>
}

function StoreRoutes({ api, preview, session, onSessionExpired }: { api: CustomerApi; preview: CustomerPreview; session: CustomerSession | null; onSessionExpired: () => void }) {
  const { slug = '' } = useParams()
  const store = preview.store(slug)
  const products = useMemo(() => preview.products(slug), [preview, slug])
  const cartState = useCustomerCart({ api, session, storeId: store?.id ?? slug, products, onSessionExpired })
  const cart = cartState.lines
  const navigate = useNavigate()
  const location = useLocation()
  const activeProductId = location.pathname.match(/\/products\/([^/]+)/)?.[1]
  const activeProduct = products.find((product) => product.id === activeProductId)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [chatBusy, setChatBusy] = useState(false)
  const chatTimer = useRef<number | null>(null)
  useEffect(() => () => {
    if (chatTimer.current !== null) window.clearTimeout(chatTimer.current)
  }, [])
  const actions: StorefrontActions = {
    accountLabel: session ? copy.navAccount : undefined,
    onOpenStorePicker: () => navigate('/stores'),
    onOpenCatalog: () => navigate(`/s/${slug}/catalog`),
    onOpenChat: () => navigate(`/s/${slug}/chat`),
    onOpenOrders: () => navigate(session ? '/customer/orders' : loginPath('/customer/orders')),
    onOpenAccount: () => navigate(session ? '/customer/account' : loginPath('/customer/account')),
    onOpenCart: () => navigate(`/s/${slug}/cart`),
    onOpenProduct: (id) => navigate(`/s/${slug}/products/${encodeURIComponent(id)}`),
    onAddToCart: (id, quantity = 1) => { cartState.add(id, quantity) },
    onChangeCartQuantity: (id, quantity) => { cartState.setQuantity(id, quantity) },
    onCheckout: () => navigate(!session ? loginPath(`/s/${slug}/checkout`) : `/s/${slug}/${cartState.guestLines.length ? 'merge' : 'checkout'}`),
  }
  const chatProducts: ChatProduct[] = products.map((product) => ({
    id: product.id, name: product.name, unit: product.unit, price: product.price,
    available: product.availability === 'out' ? 0 : Number(product.availabilityLabel.match(/\d+/)?.[0] ?? 99),
  }))
  const cartLines = cart.map((line) => ({ product: chatProducts.find((product) => product.id === line.productId)!, quantity: line.quantity }))
  function sendChat(text: string) {
    if (chatBusy) return
    const normalized = text.toLocaleLowerCase('id')
    const matches = chatProducts.filter((product) => {
      if (product.id === 'myk-grg-2l' && !/\b2\s*l\b/.test(normalized)) return false
      if (product.id === 'myk-grg-1l' && /\b2\s*l\b/.test(normalized) && !/\b1\s*l\b/.test(normalized)) return false
      return normalized.includes(product.name.toLocaleLowerCase('id')) || product.name.toLocaleLowerCase('id').split(' ').filter((part) => part.length > 3).some((part) => normalized.includes(part))
    })
    const customerMessage: ChatMessage = { id: `customer-${Date.now()}`, role: 'customer', text }
    const draftLines: ChatDraftLine[] = matches.map((product) => ({ product, quantity: requestedQuantity(normalized, product) }))
    const assistantMessage: ChatMessage = matches.length
      ? { id: `assistant-${Date.now()}`, role: 'assistant', text: copy.chatFoundMatches(matches.length), productChoices: matches, draftLines }
      : { id: `assistant-${Date.now()}`, role: 'assistant', text: copy.chatNoMatch }
    setMessages((current) => [...current, customerMessage])
    setChatBusy(true)
    const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    chatTimer.current = window.setTimeout(() => {
      setMessages((current) => [...current, assistantMessage])
      setChatBusy(false)
      chatTimer.current = null
    }, reduced ? 40 : 420)
  }
  if (slug === 'harapan-barat') return <Navigate replace to={location.pathname.replace('/s/harapan-barat', '/s/sembako-barat') + location.search} />
  if (!store) return <UnknownStoreScreen onFindStore={() => navigate('/stores')} />
  if (/\/(?:orders|account)(?:\/|$)/.test(location.pathname)) {
    const destination = location.pathname.replace(`/s/${slug}`, '/customer')
    return <Navigate replace to={session ? destination : loginPath(destination)} />
  }
  if (store.publication !== 'public') return <ClosedStoreScreen store={store} onOpenOrders={actions.onOpenOrders} />

  return <>{cartState.notice && <p className="storefront-inline-error" role="alert">{cartState.notice}</p>}<Routes>
    <Route path="" element={<PublicLandingScreen store={store} products={products} cart={cart} actions={actions} />} />
    <Route path="catalog" element={<StoreCatalogScreen store={store} products={products} cart={cart} actions={actions} />} />
    <Route path="products/:productId" element={activeProduct ? <ProductDetailScreen product={activeProduct} storeName={store.name} onBack={actions.onOpenCatalog} onAdd={actions.onAddToCart} /> : <UnknownStoreScreen onFindStore={actions.onOpenCatalog} />} />
    <Route path="chat" element={<ShoppingChat store={{ name: store.name, hours: store.hoursLabel ?? '', address: store.address ?? '', isOpen: true }} messages={messages} cartLines={cartLines} busy={chatBusy} onSend={sendChat} onPrompt={sendChat} onSelectProduct={(id) => setMessages((current) => current.map((message, index) => index === current.length - 1 ? { ...message, selectedProductId: id, draftLines: [{ product: chatProducts.find((item) => item.id === id)!, quantity: requestedQuantity(current.at(-2)?.text.toLocaleLowerCase('id') ?? '', chatProducts.find((item) => item.id === id)!) }] } : message))} onAddDraft={(lines: readonly ChatDraftLine[]) => { lines.forEach((line) => actions.onAddToCart(line.product.id, line.quantity)); setMessages((current) => current.map((message, index) => index === current.length - 1 ? { ...message, draftLines: undefined } : message)) }} onChangeQty={actions.onChangeCartQuantity} onRemoveLine={(id) => actions.onChangeCartQuantity(id, 0)} onContinueCheckout={actions.onCheckout} onOpenCatalog={actions.onOpenCatalog} onRetry={() => undefined} onNewConversation={() => { if (chatTimer.current !== null) { window.clearTimeout(chatTimer.current); chatTimer.current = null } setChatBusy(false); setMessages([]) }} onOpenOrders={actions.onOpenOrders} onOpenAccount={actions.onOpenAccount} onSignIn={actions.onOpenAccount} />} />
    <Route path="cart" element={<CartScreen store={store} cart={cart} actions={actions} />} />
    <Route path="checkout" element={!session ? <Navigate replace to={loginPath(`/s/${slug}/checkout`)} />
      : cartState.guestLines.length ? <Navigate replace to={`/s/${slug}/merge`} />
        : <CheckoutScreen api={api} session={session} store={store} cart={cart} onBack={actions.onOpenCart} onReload={cartState.reload} onSessionExpired={onSessionExpired} onCreated={(order) => { cartState.reload(); navigate(`/customer/orders/${encodeURIComponent(order.id)}`) }} />} />
    <Route path="merge" element={!session ? <Navigate replace to={loginPath(`/s/${slug}/checkout`)} />
      : cartState.accountCart ? <CartMergeScreen store={store} products={products} guestLines={cartState.guestLines} accountCart={cartState.accountCart} notice={cartState.notice} onMerge={cartState.mergeGuest} onBack={actions.onOpenCart} onContinue={() => navigate(`/s/${slug}/checkout`)} /> : <PageSkeleton variant="cart" label={copy.cartLoading} />} />
    <Route path="*" element={<UnknownStoreScreen onFindStore={actions.onOpenCatalog} />} />
  </Routes></>
}

function CartScreen({ store, cart, actions }: { store: PublicStoreView; cart: readonly PublicCartLineView[]; actions: StorefrontActions }) {
  const itemCount = cart.reduce((sum, line) => sum + line.quantity, 0)
  const total = cart.reduce((sum, line) => sum + line.price * line.quantity, 0)
  return <>
    <CustomerHeader store={store} active="catalog" cartCount={itemCount} actions={actions} />
    <main className="storefront-simple-page storefront-shopping-page">
      <button className="storefront-back-link storefront-shopping-back" type="button" onClick={actions.onOpenCatalog}>
        <ArrowLeft size={16} aria-hidden="true" />{copy.continueShopping}
      </button>
      <header className="storefront-shopping-heading">
        <div>
          <h1>{copy.cartScreenTitle}</h1>
          <p>{copy.cartLineCount(cart.length)}</p>
        </div>
        {cart.length > 0 && <span className="storefront-shopping-count">{copy.unitCount(itemCount)}</span>}
      </header>

      {cart.length ? <div className="storefront-purchase-layout">
        <section className="storefront-purchase-lines" aria-label={copy.cartItems}>
          <ul>
            {cart.map((line) => <li className="storefront-purchase-line" key={line.productId}>
              <div className="storefront-purchase-thumb" aria-hidden="true"><ShoppingBag size={22} strokeWidth={1.5} /></div>
              <div className="storefront-purchase-detail">
                <h2>{line.name}</h2>
                <p>{copy.cartPricePerUnit(line.unit)} · {rupiah(line.price)}</p>
                <div className="storefront-cart-stepper" role="group" aria-label={`${copy.quantity}: ${line.name}`}>
                  <button type="button" aria-label={`${copy.decrease} ${line.name}`} onClick={() => actions.onChangeCartQuantity(line.productId, line.quantity - 1)}>
                    <Minus size={15} aria-hidden="true" />
                  </button>
                  <span aria-live="polite">{line.quantity}</span>
                  <button type="button" aria-label={`${copy.increase} ${line.name}`} onClick={() => actions.onChangeCartQuantity(line.productId, line.quantity + 1)}>
                    <Plus size={15} aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div className="storefront-purchase-line-total">
                <strong>{rupiah(line.price * line.quantity)}</strong>
                <button type="button" aria-label={copy.removeCartItem(line.name)} onClick={() => actions.onChangeCartQuantity(line.productId, 0)}>
                  <Trash2 size={16} aria-hidden="true" /><span>{copy.removeItem}</span>
                </button>
              </div>
            </li>)}
          </ul>
          <p className="storefront-cart-note">{copy.cartAvailabilityNote}</p>
        </section>

        <aside className="storefront-purchase-summary" aria-label={copy.summary}>
          <h2>{copy.summary}</h2>
          <div className="storefront-pickup-detail">
            <span><MapPin size={17} aria-hidden="true" /></span>
            <div><strong>{store.name}</strong><p>{copy.pickupCash}</p></div>
          </div>
          <div className="storefront-summary-row"><span>{copy.cartLineCount(cart.length)}</span><span>{copy.unitCount(itemCount)}</span></div>
          <div className="storefront-summary-total"><span>{copy.totalEstimate}</span><strong>{rupiah(total)}</strong></div>
          <Button className="storefront-summary-action" variant="primary" onClick={actions.onCheckout}>{copy.continueCheckout}<ArrowRight size={16} aria-hidden="true" /></Button>
          <button className="storefront-summary-secondary" type="button" onClick={actions.onOpenCatalog}>{copy.continueShopping}</button>
        </aside>
      </div> : <div className="storefront-purchase-empty"><EmptyStateArtwork kind="cart" /><h2>{copy.emptyCart}</h2><Button variant="primary" onClick={actions.onOpenCatalog}>{copy.browseCatalog}<ArrowRight size={16} aria-hidden="true" /></Button></div>}
    </main>
  </>
}

function CustomerUnavailable() {
  return <AuthShell title={copy.unavailableTitle} description={copy.customerPageUnavailable}><Link to="/s/harapan-pusat">{copy.backToStore}</Link></AuthShell>
}
