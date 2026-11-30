import { ArrowRight, Banknote, MapPin, MessageCircle, Minus, PackageCheck, Plus, Search, ShoppingBag, ShoppingCart, Store } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../design/components'
import { EmptyStateArtwork } from '../../design/EmptyStateArtwork'
import { customerStoreCopy as copy } from '../../copy/customerStore'
import { rupiah } from '../ui'
import type { PublicCartLineView, PublicProductView, StorefrontScreenProps } from './types'
import './storefront.css'
import './store-landing.css'

const navItems = [
  ['chat', copy.navChat], ['catalog', copy.navCatalog], ['orders', copy.navOrders], ['account', copy.navAccount],
] as const

export function CustomerHeader({ store, active = 'catalog', cartCount, actions }: Pick<StorefrontScreenProps, 'store' | 'actions'> & { active?: 'chat' | 'catalog' | 'orders' | 'account'; cartCount: number }) {
  return <header className="customer-header">
    <Link className="customer-brand" to={`/s/${store.slug}`} aria-label={copy.storeHome(store.name)}>
      <span className="customer-brand-mark"><Store size={19} strokeWidth={1.7} aria-hidden="true" /></span>
      <span><strong>{store.name}</strong><small>{store.publication === 'public' ? (store.openStatusLabel ?? 'Buka Sekarang') : copy.closedLabel}</small></span>
    </Link>
    <nav className="customer-desktop-nav" aria-label={copy.shoppingNavigation}>
      {navItems.map(([key, label]) => <button key={key} type="button" aria-current={active === key ? 'page' : undefined} onClick={() => {
        if (key === 'chat') actions.onOpenChat()
        else if (key === 'catalog') actions.onOpenCatalog()
        else if (key === 'orders') actions.onOpenOrders()
        else actions.onOpenAccount()
      }}>{label}</button>)}
    </nav>
    <div className="customer-header-actions">
      <Button variant="secondary" onClick={actions.onOpenAccount}>{actions.accountLabel ?? copy.signIn}</Button>
      <Button variant="primary" onClick={actions.onOpenCart}><ShoppingCart size={16} aria-hidden="true" />{copy.cart}{cartCount > 0 ? ` (${cartCount})` : ''}</Button>
    </div>
    <nav className="customer-mobile-nav" aria-label={copy.shoppingNavigation}>
      {navItems.map(([key, label]) => <button key={key} type="button" aria-current={active === key ? 'page' : undefined} onClick={() => {
        if (key === 'chat') actions.onOpenChat()
        else if (key === 'catalog') actions.onOpenCatalog()
        else if (key === 'orders') actions.onOpenOrders()
        else actions.onOpenAccount()
      }}>{label}</button>)}
      <button type="button" onClick={actions.onOpenCart}>{copy.cart}</button>
    </nav>
  </header>
}

function ProductPhoto({ product, compact = false }: Readonly<{ product: Pick<PublicProductView, 'name' | 'imageUrl' | 'imageAlt'>; compact?: boolean }>) {
  return <div className={`storefront-product-photo${compact ? ' storefront-product-photo--compact' : ''}`}>
    {product.imageUrl
      ? <img src={product.imageUrl} alt={product.imageAlt ?? product.name} loading="lazy" />
      : <span role="img" aria-label={copy.photoUnavailable(product.name)}><ShoppingBag size={20} strokeWidth={1.4} aria-hidden="true" /></span>}
  </div>
}

function StoreCart({ cart, storeName, onQuantity, onCheckout }: Readonly<{
  cart: readonly PublicCartLineView[]
  storeName: string
  onQuantity: StorefrontScreenProps['actions']['onChangeCartQuantity']
  onCheckout: () => void
}>) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const count = cart.reduce((sum, item) => sum + item.quantity, 0)
  return <aside className="storefront-cart" aria-label={copy.cartTitle}>
    <header><div><h2>{copy.cartTitle}</h2><p>{copy.cartSummary(cart.length, count)}</p></div>{count > 0 && <span className="storefront-count-badge">{copy.unitCount(count)}</span>}</header>
    {cart.length ? <ul className="storefront-cart-lines">{cart.map((item) => <li key={item.productId}>
      <ProductPhoto product={item} compact />
      <div className="storefront-cart-line-copy"><strong>{item.name}</strong><small>{rupiah(item.price)} / {item.unit}</small><div className="storefront-quantity">
        <button type="button" aria-label={`Kurangi ${item.name}`} onClick={() => onQuantity(item.productId, Math.max(0, item.quantity - 1))}><Minus size={14} aria-hidden="true" /></button>
        <span aria-label={`${item.quantity} unit`}>{item.quantity}</span>
        <button type="button" aria-label={`Tambah ${item.name}`} onClick={() => onQuantity(item.productId, item.quantity + 1)}><Plus size={14} aria-hidden="true" /></button>
      </div></div>
      <strong className="storefront-line-total">{rupiah(item.price * item.quantity)}</strong>
    </li>)}</ul> : <div className="storefront-cart-empty"><EmptyStateArtwork kind="cart" compact /><p>{copy.cartEmpty}</p></div>}
    <div className="storefront-cart-bottom">
      <p className="storefront-pickup-note"><Store size={14} aria-hidden="true" />{copy.pickupAt(storeName)}</p>
      <div className="storefront-cart-total"><span>{copy.totalEstimate}</span><strong>{rupiah(subtotal)}</strong></div>
      <Button variant="primary" disabled={!cart.length} onClick={onCheckout}>{copy.continueCheckout} <ArrowRight size={15} aria-hidden="true" /></Button>
    </div>
  </aside>
}

function ProductCard({ product, onAdd, onOpen, showPlaceholder = true }: Readonly<{
  product: PublicProductView
  onAdd: (id: string, quantity?: number) => void
  onOpen: (id: string) => void
  showPlaceholder?: boolean
}>) {
  const out = product.availability === 'out'
  return <article className="storefront-product-card">
    {(showPlaceholder || product.imageUrl) && <button className="storefront-product-open" type="button" onClick={() => onOpen(product.id)} aria-label={copy.viewProduct(product.name)}>
      <ProductPhoto product={product} />
    </button>}
    <div className="storefront-product-info">
      <button className="storefront-product-title" type="button" onClick={() => onOpen(product.id)}>{product.name}</button>
      <p className={`storefront-availability storefront-availability--${product.availability}`}>{product.availabilityLabel}</p>
      <div className="storefront-product-buy"><strong>{rupiah(product.price)}</strong>
        {out ? <Button variant="secondary" disabled>{copy.soldOut}</Button> : <Button variant="primary" onClick={() => onAdd(product.id, 1)}>{copy.addProduct}</Button>}
      </div>
    </div>
  </article>
}

export function StoreCatalogScreen({ store, products, cart, actions }: StorefrontScreenProps) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Semua')
  const categories = useMemo(() => ['Semua', ...new Set(products.map((product) => product.category))], [products])
  const visibleProducts = products.filter((product) => {
    const term = query.trim().toLocaleLowerCase('id')
    return (category === 'Semua' || product.category === category) && (!term || `${product.name} ${product.category}`.toLocaleLowerCase('id').includes(term))
  })
  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0)
  return <div className="storefront-page">
    <CustomerHeader store={store} actions={actions} cartCount={cartCount} />
    <main className="storefront-catalog-layout">
      <section className="storefront-catalog" aria-labelledby="storefront-catalog-title">
        <div className="storefront-catalog-heading"><div><h1 id="storefront-catalog-title">{copy.catalogTitle(store.name)}</h1><p>{copy.catalogSummary(products.length)}</p></div>
          <label className="storefront-search rp-input-shell"><Search size={16} aria-hidden="true" /><span className="storefront-sr">{copy.productSearch}</span><input type="search" aria-label={copy.productSearch} placeholder={copy.productSearchPlaceholder} value={query} onChange={(event) => setQuery(event.currentTarget.value)} /></label>
        </div>
        <div className="storefront-category-list" role="group" aria-label={copy.productCategories}>{categories.map((item) => <button type="button" key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}{item === 'Semua' ? ` (${products.length})` : ''}</button>)}</div>
        {visibleProducts.length ? <div className="storefront-product-grid">{visibleProducts.map((product) => <ProductCard key={product.id} product={product} onAdd={actions.onAddToCart} onOpen={actions.onOpenProduct} />)}</div>
          : <div className="storefront-empty"><EmptyStateArtwork kind="search" /><h2>{copy.productNotFound}</h2><p>{copy.productNotFoundHint}</p><Button variant="secondary" onClick={() => { setQuery(''); setCategory('Semua') }}>{copy.resetFilters}</Button></div>}
      </section>
      <StoreCart cart={cart} storeName={store.name} onQuantity={actions.onChangeCartQuantity} onCheckout={actions.onCheckout} />
    </main>
    {cartCount > 0 && <button className="storefront-sticky-cart" type="button" onClick={actions.onOpenCart}><ShoppingCart size={16} aria-hidden="true" />{copy.cartSummaryMobile(cart.length, cartCount)}{rupiah(cart.reduce((sum, item) => sum + item.price * item.quantity, 0))}<span>{copy.viewCart} <ArrowRight size={14} aria-hidden="true" /></span></button>}
  </div>
}

export function StoreLookupScreen({ stores, onOpenStore }: Readonly<{ stores: readonly StorefrontScreenProps['store'][]; onOpenStore: (slug: string) => void }>) {
  const [slug, setSlug] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const normalized = slug.trim().replace(/^\/+|\/+$/g, '').replace(/^s\//, '')
  const target = stores.find((store) => store.slug === normalized)
  return <main className="storefront-simple-page">
    <header className="storefront-simple-heading"><span className="customer-brand-mark"><Store size={18} aria-hidden="true" /></span><h1>{copy.storeLookup}</h1><p>{copy.storeLookupHint}</p></header>
    <form className="storefront-lookup-form" onSubmit={(event) => { event.preventDefault(); setSubmitted(true); if (target) onOpenStore(target.slug) }}>
      <label htmlFor="storefront-slug">{copy.storeLink}</label><div className="rp-input-shell"><span aria-hidden="true">/s/</span><input id="storefront-slug" value={slug} onChange={(event) => { setSlug(event.currentTarget.value); setSubmitted(false) }} placeholder={copy.storeSlugPlaceholder} required autoComplete="url" /></div>
      <Button variant="primary" type="submit">{copy.openStore} <ArrowRight size={15} aria-hidden="true" /></Button>
      {submitted && !target && <p className="storefront-inline-error" role="status">{copy.storeNotFound}</p>}
    </form>
    {stores.length > 0 && <ul className="storefront-store-list" aria-label={copy.storeList}>{stores.map((store) => <li key={store.id}><div><strong>{store.name}</strong><small>{store.publication === 'public' ? store.address : copy.closedLabel}</small></div><Button variant="secondary" disabled={store.publication !== 'public'} onClick={() => onOpenStore(store.slug)}>{store.publication === 'public' ? copy.openStore : copy.storeUnavailable}</Button></li>)}</ul>}
  </main>
}

export function PublicLandingScreen({ store, products, cart, actions }: StorefrontScreenProps) {
  const featured = products.filter((product) => product.availability === 'available').slice(0, 4)
  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0)
  const steps = [
    { icon: MessageCircle, title: copy.landingStepOne, description: copy.landingStepOneInfo },
    { icon: PackageCheck, title: copy.landingStepTwo, description: copy.landingStepTwoInfo },
    { icon: Banknote, title: copy.landingStepThree, description: copy.landingStepThreeInfo },
  ]

  return <div className="store-landing">
    <a className="store-landing-skip" href="#store-landing-main">{copy.skipToShopping}</a>
    <header className="store-landing-header">
      <div className="store-landing-wrap store-landing-header-inner">
        <Link className="customer-brand" to={`/s/${store.slug}`} aria-label={copy.storeHome(store.name)}>
          <span className="customer-brand-mark"><Store size={19} strokeWidth={1.7} aria-hidden="true" /></span>
          <span><strong>{store.name}</strong>{store.organizationName && <small>{store.organizationName}</small>}</span>
        </Link>
        <nav aria-label={copy.shoppingNavigation}>
          <a href="#cara-belanja">{copy.landingHowTo}</a>
          <button type="button" onClick={actions.onOpenStorePicker}>{copy.landingStoreInfo}</button>
        </nav>
        <div className="store-landing-header-actions">
          <Button variant="ghost" onClick={actions.onOpenAccount}>{actions.accountLabel ?? copy.signIn}</Button>
          <Button variant="secondary" onClick={actions.onOpenCart} aria-label={cartCount ? copy.landingCartLabel(cartCount) : copy.cart}>
            <ShoppingCart size={16} aria-hidden="true" /><span className="store-landing-cart-label">{copy.cart}</span>
            {cartCount > 0 && <span className="store-landing-cart-count">{cartCount}</span>}
          </Button>
          <span className="storefront-sr" role="status">{copy.landingCartStatus(cartCount)}</span>
        </div>
      </div>
    </header>
    <main id="store-landing-main" tabIndex={-1}>
      <section className="store-landing-wrap store-landing-hero" aria-labelledby="store-landing-title" data-enter>
        <div className="store-landing-copy">
          <h1 id="store-landing-title">{copy.landingHeading}</h1>
          <p>{copy.landingDescription}</p>
          <div className="store-landing-actions">
            <Button variant="primary" onClick={actions.onOpenCatalog}>{copy.landingCatalog}<ArrowRight size={17} aria-hidden="true" /></Button>
            <Button variant="secondary" onClick={actions.onOpenChat}><MessageCircle size={17} aria-hidden="true" />{copy.landingChat}</Button>
          </div>
          {store.address && <a className="store-landing-location" href="#cara-belanja"><MapPin size={17} aria-hidden="true" />{store.address}</a>}
        </div>
        <div className="store-landing-image">
          <img
            src="/storefront/pantry-still-life.webp"
            srcSet="/storefront/pantry-still-life-640.webp 640w, /storefront/pantry-still-life.webp 1200w"
            sizes="(max-width: 760px) 91vw, (max-width: 900px) and (orientation: portrait) 91vw, (max-width: 1406px) 54vw, 750px"
            alt={copy.landingPhotoAlt}
            width="1200"
            height="800"
            fetchPriority="high"
          />
        </div>
      </section>

      {featured.length > 0 && <section className="store-landing-shelf" aria-labelledby="store-landing-products">
        <div className="store-landing-wrap">
          <div className="store-landing-section-heading">
            <h2 id="store-landing-products">{copy.landingFeatured}</h2>
            <Button variant="ghost" onClick={actions.onOpenCatalog}>{copy.landingAllProducts}<ArrowRight size={16} aria-hidden="true" /></Button>
          </div>
          <div className="store-landing-products">{featured.map((product) =>
            <ProductCard key={product.id} product={product} onAdd={actions.onAddToCart} onOpen={actions.onOpenProduct} showPlaceholder={false} />
          )}</div>
        </div>
      </section>}

      <section className="store-landing-wrap store-landing-visit" id="cara-belanja" aria-labelledby="store-landing-how">
        <div className="store-landing-visit-details">
          <h2 id="store-landing-how">{copy.landingHowTo}</h2>
          <p className="store-landing-store-name">{store.name}</p>
          {store.address && <p>{store.address}</p>}
          {store.hoursLabel && <p><strong>{copy.hours}</strong><br />{store.hoursLabel}</p>}
        </div>
        <ol className="store-landing-steps" role="list">{steps.map(({ icon: Icon, title, description }) =>
          <li key={title}>
            <Icon size={21} strokeWidth={1.65} aria-hidden="true" />
            <div><h3>{title}</h3><p>{description}</p></div>
          </li>
        )}</ol>
      </section>
    </main>
    <footer className="store-landing-footer">
      <div className="store-landing-wrap store-landing-footer-inner">
        <strong>{store.organizationName ?? store.name}</strong>
        <nav aria-label={copy.storeFooterNavigation}>
          <button type="button" onClick={actions.onOpenOrders}>{copy.checkMyOrders}</button>
          <button type="button" onClick={actions.onOpenStorePicker}>{copy.landingStoreInfo}</button>
          <Link to="/staff/login">{copy.staffPortal}</Link>
        </nav>
      </div>
    </footer>
  </div>
}

export function ClosedStoreScreen({ store, onOpenOrders }: Readonly<{ store: StorefrontScreenProps['store']; onOpenOrders: () => void }>) {
  return <main className="storefront-simple-page storefront-closed-state"><span className="customer-brand-mark"><Store size={18} aria-hidden="true" /></span><h1>{store.name}</h1><p>{copy.closedStore}</p><div><Button variant="primary" onClick={onOpenOrders}>{copy.seeMyOrders}</Button><Link to="/">{copy.backHome}</Link></div></main>
}

export function UnknownStoreScreen({ onFindStore }: Readonly<{ onFindStore: () => void }>) {
  return <main className="storefront-simple-page storefront-closed-state"><span className="customer-brand-mark"><Store size={18} aria-hidden="true" /></span><h1>{copy.unknownStore}</h1><p>{copy.unknownStoreHint}</p><Button variant="primary" onClick={onFindStore}>{copy.findStore}</Button></main>
}

export function ProductDetailScreen({ product, storeName, onBack, onAdd }: Readonly<{ product: PublicProductView; storeName: string; onBack: () => void; onAdd: (id: string, quantity?: number) => void }>) {
  const [quantity, setQuantity] = useState(1)
  const out = product.availability === 'out'
  return <main className="storefront-product-detail"><button type="button" className="storefront-back-link" onClick={onBack}>{copy.backToCatalog}</button><div className="storefront-detail-grid">
    <div className="storefront-detail-gallery">{(product.galleryImageUrls?.length ? product.galleryImageUrls : [product.imageUrl]).map((src, index) => <div className="storefront-detail-image" key={`${product.id}-${index}`}>{src ? <img src={src} alt={`${product.name}, foto ${index + 1}`} /> : <ProductPhoto product={product} />}</div>)}</div>
    <section className="storefront-detail-copy"><span className="storefront-eyebrow">{product.category}</span><h1>{product.name}</h1><p className="storefront-detail-price">{rupiah(product.price)} <small>/ {product.unit}</small></p><p className={`storefront-availability storefront-availability--${product.availability}`}>{product.availabilityLabel}</p><p>{copy.productPickupDetail(storeName)}</p>
      <div className="storefront-detail-quantity"><span>{copy.quantity}</span><div className="storefront-quantity"><button type="button" aria-label={copy.decreaseQuantity} disabled={quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))}><Minus size={14} aria-hidden="true" /></button><span>{quantity}</span><button type="button" aria-label={copy.increaseQuantity} onClick={() => setQuantity((value) => value + 1)}><Plus size={14} aria-hidden="true" /></button></div></div>
      <Button variant="primary" disabled={out} onClick={() => onAdd(product.id, quantity)}>{out ? copy.soldOut : copy.addToCartFor(rupiah(product.price * quantity))}</Button>
    </section>
  </div></main>
}

export function cartLineForProduct(product: PublicProductView, quantity: number): PublicCartLineView {
  return { productId: product.id, name: product.name, unit: product.unit, price: product.price, quantity, imageUrl: product.imageUrl }
}
