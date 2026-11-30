import type { ReactNode } from 'react'
import { AppWindow, Circle, Square } from 'lucide-react'
import { marketingCopy as copy } from '../../copy/marketing'
import { commonCopy } from '../../copy/common'
import { rupiah } from '../ui'
import './marketing.css'

type Product = Readonly<{ id: string; name: string; unit: string; price: number; imageUrl?: string; imageAlt?: string }>

export function CropFrame({ children, className }: { children: ReactNode; className?: string }) {
  const marks = ['tl', 'tr', 'bl', 'br'] as const
  return (
    <div className={['mkt-crop-frame', className].filter(Boolean).join(' ')}>
      {marks.map((position) => <i aria-hidden="true" className={`mkt-crop-corner mkt-crop-corner--${position}`} key={position} />)}
      {children}
    </div>
  )
}

export function BrowserChrome({ label, url }: { label: string; url: string }) {
  return (
    <div className="mkt-browser-chrome">
      <span aria-hidden="true" className="mkt-browser-dots"><i /><i /><i /></span>
      <span className="mkt-browser-url"><span className="mkt-sr-only">{label}</span><span aria-hidden="true">{url}</span></span>
    </div>
  )
}

export function Screenshot({ label, className }: { label: string; className?: string }) {
  return (
    <div className={['mkt-screenshot', className].filter(Boolean).join(' ')} role="img" aria-label={label}>
      <AppWindow size={72} strokeWidth={1.2} aria-hidden="true" />
      <span className="mkt-screenshot-lines" aria-hidden="true"><i /><i /><i /></span>
    </div>
  )
}

function ProductThumb({ product }: { product: Product }) {
  return (
    <span className="mkt-product-thumb">
      {product.imageUrl
        ? <img src={product.imageUrl} alt={product.imageAlt ?? product.name} loading="lazy" />
        : <span className="mkt-product-thumb-fallback" aria-hidden="true"><ShoppingBagFallback /></span>}
    </span>
  )
}

function ShoppingBagFallback() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M6 7h12l1 13H5L6 7Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3" /></svg>
}

export function HeroStage({ products }: { products: readonly Product[] }) {
  const first = products[0]
  const second = products[1]
  return (
    <div className="mkt-hero-stage" role="img" aria-label={copy.heroStageLabel}>
      <figure className="mkt-stage-window mkt-stage-window--catalog">
        <BrowserChrome label={copy.catalogWindowLabel} url={copy.catalogWindowUrl} />
        <div className="mkt-stage-preview" aria-hidden="true">
          <span className="mkt-preview-line mkt-preview-line--wide" />
          <span className="mkt-preview-line mkt-preview-line--medium" />
          <span className="mkt-preview-cards">
            {products.slice(0, 2).map((product) => (
              <span className="mkt-preview-card" key={product.id}><ProductThumb product={product} /><span>{product.name}</span></span>
            ))}
          </span>
        </div>
      </figure>
      <figure className="mkt-stage-window mkt-stage-window--pos">
        <BrowserChrome label={copy.posWindowLabel} url={copy.posWindowUrl} />
        <div className="mkt-stage-preview" aria-hidden="true">
          <span className="mkt-preview-line mkt-preview-line--short" />
          <span className="mkt-preview-line mkt-preview-line--wide" />
          <span className="mkt-preview-cards">
            {products.slice(2, 4).map((product) => (
              <span className="mkt-preview-card" key={product.id}><ProductThumb product={product} /><span>{product.name}</span></span>
            ))}
          </span>
        </div>
      </figure>
      {first && <span className="mkt-stage-badge mkt-stage-badge--one" aria-hidden="true"><ProductThumb product={first} /></span>}
      {second && <span className="mkt-stage-badge mkt-stage-badge--two" aria-hidden="true"><ProductThumb product={second} /></span>}
    </div>
  )
}

export function CatalogQueueFigure({ products, queueTitle, queueUrl }: { products: readonly Product[]; queueTitle: string; queueUrl: string }) {
  const catalog = products[0]
  return (
    <div className="mkt-showcase-composition">
      <figure className="mkt-catalog-window">
        <BrowserChrome label={copy.catalogWindowLabel} url={copy.catalogWindowUrl} />
        <div className="mkt-catalog-body" aria-hidden="true">
          <span className="mkt-catalog-heading">Katalog Toko Harapan Pusat</span>
          <span className="mkt-catalog-tools"><i /><i /><i /></span>
          <span className="mkt-catalog-grid">
            {products.slice(0, 8).map((product) => <span className="mkt-catalog-cell" key={product.id}><ProductThumb product={product} /><span>{product.name}</span><em>{rupiah(product.price)}</em></span>)}
          </span>
          <span className="mkt-catalog-total"><span>Total Perkiraan</span><strong>{rupiah(107000)}</strong></span>
          {catalog && <span className="mkt-catalog-action">Lanjut ke Checkout →</span>}
        </div>
      </figure>
      <aside className="mkt-queue-thumb" aria-label={queueTitle}>
        <p className="mkt-queue-title">{queueTitle}</p>
        <div className="mkt-queue-screen" aria-hidden="true">
          <span className="mkt-queue-line mkt-queue-line--wide" />
          <span className="mkt-queue-line" />
          <span className="mkt-queue-line mkt-queue-line--wide" />
          <span className="mkt-queue-line mkt-queue-line--short" />
          <span className="mkt-queue-footer"><i /><i /><i /></span>
        </div>
        <p className="mkt-queue-url" aria-hidden="true">{queueUrl}</p>
      </aside>
    </div>
  )
}

export function AIDemoCard({ products }: { products: readonly Product[] }) {
  const heroProducts = products.slice(0, 2)
  return (
    <div className="mkt-ai-demo">
      <header className="mkt-ai-demo-header">
        <strong>{copy.aiSessionTitle}</strong><span>{copy.aiConnected}</span>
      </header>
      <div className="mkt-chat-turn"><p className="mkt-chat-customer">{copy.aiRequest}</p></div>
      <section className="mkt-chat-reply">
        <p>{copy.aiReply}</p>
        <div className="mkt-chat-products">
          {heroProducts.map((product) => (
            <article className="mkt-chat-product" key={product.id}>
              <ProductThumb product={product} />
              <div><strong>{product.name}</strong><small>{product.id === 'brs-pnd-5kg' ? 'Stok jual: 97 sak' : 'Stok jual: 42 btl'}</small><small className="mkt-mono">{rupiah(product.price)} · {product.id === 'brs-pnd-5kg' ? '1 sak' : '2 btl'}</small></div>
            </article>
          ))}
        </div>
      </section>
      <footer className="mkt-cart-bar">
        <div><span>{copy.cartLabel}</span><strong className="mkt-mono">{rupiah(107000)}</strong></div>
        <div className="mkt-pickup-code"><span>{copy.pickupLabel}</span><strong className="mkt-mono">AMB-4821</strong></div>
      </footer>
    </div>
  )
}

export function DarkScreen({ title, url }: { title: string; url: string }) {
  return (
    <figure className="mkt-dark-screen">
      <span className="mkt-dark-screen-bar"><strong>{title}</strong><small className="mkt-mono">{url}</small></span>
      <span className="mkt-dark-screen-body" aria-hidden="true"><i /><i /><i /><i /><i /></span>
    </figure>
  )
}

export function PhoneFrame({ label, image, alt }: { label: string; image?: string; alt?: string }) {
  return (
    <figure className="mkt-phone" role="img" aria-label={label}>
      <span className="mkt-phone-speaker" aria-hidden="true" />
      <span className="mkt-phone-screen">
        {image ? <img src={image} alt={alt ?? label} loading="lazy" /> : <span className="mkt-mobile-placeholder" aria-hidden="true"><AppWindow size={42} strokeWidth={1.2} /><i /><i /><i /></span>}
      </span>
    </figure>
  )
}

export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={['mkt-brand-mark', className].filter(Boolean).join(' ')} aria-hidden="true">
      <Square size={10} strokeWidth={0} fill="currentColor" className="mkt-brand-node mkt-brand-node--one" />
      <Square size={10} strokeWidth={0} fill="currentColor" className="mkt-brand-node mkt-brand-node--two" />
      <Circle size={5} strokeWidth={0} fill="currentColor" className="mkt-brand-node mkt-brand-node--dot" />
    </span>
  )
}

export const StageCaption = () => <p className="mkt-stage-caption">{commonCopy.stageImagePending}</p>
export const stageAlt = commonCopy.stageImagePending
