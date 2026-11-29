import { useState, type Dispatch, type SetStateAction } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import { AuthShell, Button, Panel } from '../design'
import { customerStoreCopy as copy } from '../copy/customerStore'
import { StoreCatalogScreen, StoreLookupScreen, PublicLandingScreen, ClosedStoreScreen, UnknownStoreScreen, ProductDetailScreen, cartLineForProduct, CustomerHeader } from '../features/storefront/StorefrontScreens'
import type { PublicCartLineView, PublicProductView, PublicStoreView, StorefrontActions } from '../features/storefront/types'
import { ShoppingChat } from '../features/customerChat/ShoppingChat'
import type { ChatDraftLine, ChatMessage, ChatProduct } from '../features/customerChat/types'
import { rupiah } from '../features/ui'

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

export function CustomerWorkspace({ preview }: { preview: CustomerPreview }) {
  const [cart, setCart] = useState<PublicCartLineView[]>(() => {
    const products = preview.products('harapan-pusat')
    const rice = products.find((product) => product.id === 'brs-pnd-5kg')
    const cookingOil = products.find((product) => product.id === 'myk-grg-1l')
    return [rice && cartLineForProduct(rice, 1), cookingOil && cartLineForProduct(cookingOil, 2)].filter((line): line is PublicCartLineView => Boolean(line))
  })
  const navigate = useNavigate()
  return <Routes>
    <Route path="/" element={<Navigate replace to="/s/harapan-pusat" />} />
    <Route path="/stores" element={<StoreLookupScreen stores={preview.stores()} onOpenStore={(slug) => navigate(`/s/${slug}`)} />} />
    <Route path="/s/:slug/*" element={<StoreRoutes preview={preview} cart={cart} setCart={setCart} />} />
    <Route path="/customer/*" element={<CustomerAuthRoute />} />
    <Route path="*" element={<CustomerUnavailable />} />
  </Routes>
}

function StoreRoutes({ preview, cart, setCart }: { preview: CustomerPreview; cart: PublicCartLineView[]; setCart: Dispatch<SetStateAction<PublicCartLineView[]>> }) {
  const { slug = '' } = useParams()
  const store = preview.store(slug)
  const products = preview.products(slug)
  const navigate = useNavigate()
  const location = useLocation()
  const activeProductId = location.pathname.match(/\/products\/([^/]+)/)?.[1]
  const activeProduct = products.find((product) => product.id === activeProductId)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const productById = (id: string) => products.find((product) => product.id === id)
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const actions: StorefrontActions = {
    onOpenStorePicker: () => navigate('/stores'),
    onOpenCatalog: () => navigate(`/s/${slug}/catalog`),
    onOpenChat: () => navigate(`/s/${slug}/chat`),
    onOpenOrders: () => navigate('/customer/login?next=orders'),
    onOpenAccount: () => navigate('/customer/login'),
    onOpenCart: () => navigate(`/s/${slug}/cart`),
    onOpenProduct: (id) => navigate(`/s/${slug}/products/${encodeURIComponent(id)}`),
    onAddToCart: (id, quantity = 1) => {
      const product = productById(id)
      if (!product || product.availability === 'out') return
      const stockLimit = Number(product.availabilityLabel.match(/\d+/)?.[0] ?? 0)
      setCart((current) => {
        const existing = current.find((line) => line.productId === id)
        const nextQuantity = Math.min(stockLimit, (existing?.quantity ?? 0) + quantity)
        return existing ? current.map((line) => line.productId === id ? { ...line, quantity: nextQuantity } : line) : [...current, cartLineForProduct(product, nextQuantity)]
      })
    },
    onChangeCartQuantity: (id, quantity) => setCart((current) => {
      if (quantity <= 0) return current.filter((line) => line.productId !== id)
      const product = productById(id)
      const limit = Number(product?.availabilityLabel.match(/\d+/)?.[0] ?? 0)
      return current.map((line) => line.productId === id ? { ...line, quantity: Math.min(limit, quantity) } : line)
    }),
    onCheckout: () => navigate(`/s/${slug}/checkout`),
  }
  const chatProducts: ChatProduct[] = products.map((product) => ({
    id: product.id, name: product.name, unit: product.unit, price: product.price,
    available: product.availability === 'out' ? 0 : Number(product.availabilityLabel.match(/\d+/)?.[0] ?? 99),
  }))
  const cartLines = cart.map((line) => ({ product: chatProducts.find((product) => product.id === line.productId)!, quantity: line.quantity }))
  function sendChat(text: string) {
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
    setMessages((current) => [...current, customerMessage, assistantMessage])
  }
  if (!store) return <UnknownStoreScreen onFindStore={() => navigate('/stores')} />
  if (store.publication !== 'public') return <ClosedStoreScreen store={store} onOpenOrders={actions.onOpenOrders} />

  return <Routes>
    <Route path="" element={<PublicLandingScreen store={store} products={products} cart={cart} actions={actions} />} />
    <Route path="catalog" element={<StoreCatalogScreen store={store} products={products} cart={cart} actions={actions} />} />
    <Route path="products/:productId" element={activeProduct ? <ProductDetailScreen product={activeProduct} storeName={store.name} onBack={actions.onOpenCatalog} onAdd={actions.onAddToCart} /> : <UnknownStoreScreen onFindStore={actions.onOpenCatalog} />} />
    <Route path="chat" element={<ShoppingChat store={{ name: store.name, hours: store.hoursLabel ?? '', address: store.address ?? '', isOpen: true }} messages={messages} cartLines={cartLines} onSend={sendChat} onPrompt={sendChat} onSelectProduct={(id) => setMessages((current) => current.map((message, index) => index === current.length - 1 ? { ...message, selectedProductId: id, draftLines: [{ product: chatProducts.find((item) => item.id === id)!, quantity: requestedQuantity(current.at(-2)?.text.toLocaleLowerCase('id') ?? '', chatProducts.find((item) => item.id === id)!) }] } : message))} onAddDraft={(lines: readonly ChatDraftLine[]) => { lines.forEach((line) => actions.onAddToCart(line.product.id, line.quantity)); setMessages((current) => current.map((message, index) => index === current.length - 1 ? { ...message, draftLines: undefined } : message)) }} onChangeQty={actions.onChangeCartQuantity} onRemoveLine={(id) => actions.onChangeCartQuantity(id, 0)} onContinueCheckout={actions.onCheckout} onOpenCatalog={actions.onOpenCatalog} onRetry={() => undefined} onNewConversation={() => setMessages([])} onOpenOrders={actions.onOpenOrders} onOpenAccount={actions.onOpenAccount} onSignIn={actions.onOpenAccount} />} />
    <Route path="cart" element={<CartScreen store={store} cart={cart} actions={actions} />} />
    <Route path="checkout" element={<CheckoutScreen store={store} cart={cart} actions={actions} total={cartTotal} />} />
    <Route path="orders/*" element={<CustomerAuthRequired />} />
    <Route path="account/*" element={<CustomerAuthRequired />} />
    <Route path="*" element={<UnknownStoreScreen onFindStore={actions.onOpenCatalog} />} />
  </Routes>
}

function CartScreen({ store, cart, actions }: { store: PublicStoreView; cart: readonly PublicCartLineView[]; actions: StorefrontActions }) {
  return <><CustomerHeader store={store} active="catalog" cartCount={cart.reduce((sum, line) => sum + line.quantity, 0)} actions={actions} /><main className="storefront-simple-page"><h1>{copy.cartScreenTitle}</h1>{cart.length ? <Panel title={copy.cartItems}><ul>{cart.map((line) => <li key={line.productId}>{line.name} · {line.quantity} {line.unit} · {rupiah(line.price * line.quantity)} <Button variant="secondary" onClick={() => actions.onChangeCartQuantity(line.productId, line.quantity - 1)}>{copy.decrease}</Button><Button variant="secondary" onClick={() => actions.onChangeCartQuantity(line.productId, line.quantity + 1)}>{copy.increase}</Button></li>)}</ul><p>{copy.totalEstimate} <strong>{rupiah(cart.reduce((sum, line) => sum + line.price * line.quantity, 0))}</strong></p><Button variant="primary" onClick={actions.onCheckout}>{copy.continueCheckout}</Button></Panel> : <p>{copy.emptyCart}</p>}<Button variant="secondary" onClick={actions.onOpenCatalog}>{copy.continueShopping}</Button></main></>
}

function CheckoutScreen({ store, cart, actions, total }: { store: PublicStoreView; cart: readonly PublicCartLineView[]; actions: StorefrontActions; total: number }) {
  return <><CustomerHeader store={store} active="catalog" cartCount={cart.reduce((sum, line) => sum + line.quantity, 0)} actions={actions} /><main className="storefront-simple-page"><h1>{copy.checkoutTitle}</h1>{cart.length ? <Panel title={copy.summary}><ul>{cart.map((line) => <li key={line.productId}>{line.name} · {line.quantity} {line.unit} · {rupiah(line.price * line.quantity)}</li>)}</ul><p>{copy.checkoutMethod}</p><strong>{copy.totalEstimate} {rupiah(total)}</strong><p role="status">{copy.checkoutLocked}</p><Button variant="primary" disabled>{copy.orderUnsupported}</Button></Panel> : <p>{copy.emptyCart}</p>}<Button variant="secondary" onClick={actions.onOpenCart}>{copy.backToCart}</Button></main></>
}

function CustomerAuthRoute() {
  const location = useLocation()
  const path = location.pathname
  const title = path.includes('register') ? copy.registerTitle : path.includes('password') || path.includes('recovery') ? copy.recoveryTitle : copy.loginTitle
  return <AuthShell title={title} description={copy.loginDescription}><p>{copy.loginBoundary}</p><form className="rp-stack" onSubmit={(event) => event.preventDefault()}><label className="rp-field">{copy.email}<input type="email" required autoComplete="email" /></label>{!path.includes('password') && <label className="rp-field">{copy.password}<input type="password" required autoComplete="current-password" /></label>}<Button type="submit" disabled>{copy.previewUnavailable}</Button><p><Link to="/customer/forgot-password">{copy.forgotPassword}</Link> · <Link to="/customer/register">{copy.createAccount}</Link></p></form><p><Link to="/s/harapan-pusat">{copy.backToStore}</Link></p></AuthShell>
}

function CustomerAuthRequired() {
  const navigate = useNavigate()
  return <AuthShell title={copy.unavailableTitle} description={copy.accountRequired}><p>{copy.accountRequired}</p><Button variant="secondary" onClick={() => navigate('/customer/login')}>{copy.signInAction}</Button></AuthShell>
}

function CustomerUnavailable() {
  return <AuthShell title={copy.unavailableTitle} description={copy.customerPageUnavailable}><Link to="/s/harapan-pusat">{copy.backToStore}</Link></AuthShell>
}
