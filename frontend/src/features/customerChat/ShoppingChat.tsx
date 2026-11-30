import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  AlertTriangle,
  ClipboardList,
  Minus,
  PackageCheck,
  Plus,
  Search,
  SendHorizontal,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Store,
  X,
} from 'lucide-react'
import { customerChatCopy as copy } from '../../copy/customerChat'
import type { ChatDraftLine, ChatMessage, ChatProduct, ShoppingChatProps, SharedCartLine } from './types'
import { useModalFocus } from '../../design/useModalFocus'
import { EmptyStateArtwork } from '../../design/EmptyStateArtwork'
import './customer-chat.css'

const money = (amount: number) => `Rp ${new Intl.NumberFormat('id-ID').format(amount)}`
const lineTotal = (line: SharedCartLine) => line.product.price * line.quantity

const promptIcons = [Search, ClipboardList, PackageCheck, ShoppingBag] as const

function ProductChoice({ product, selected, onSelect }: Readonly<{ product: ChatProduct; selected: boolean; onSelect: () => void }>) {
  return <article className="customer-chat-choice">
    {product.imageUrl && <img src={product.imageUrl} alt="" />}
    <div className="customer-chat-choice-info"><strong>{product.name}</strong><span>{product.available > 0 ? copy.availability(product.available, product.unit) : copy.soldOut}</span><b>{money(product.price)}</b></div>
    <button type="button" className={selected ? 'is-selected' : ''} disabled={product.available < 1} onClick={onSelect} aria-pressed={selected}>
      {selected ? copy.selectedQuantity(1) : product.name.includes('2 L') ? copy.chooseProductTwoLitre : product.name.includes('1 L') ? copy.chooseProductOneLitre : copy.selectProduct}
    </button>
  </article>
}

function DraftCard({ lines, storeName, onAdd }: Readonly<{ lines: readonly ChatDraftLine[]; storeName: string; onAdd: (lines: readonly ChatDraftLine[]) => void }>) {
  const availableLines = lines.filter(line => line.product.available > 0 && line.quantity > 0)
  const skipped = lines.filter(line => line.product.available < 1 || line.quantity < 1)
  const total = availableLines.reduce((sum, line) => sum + line.product.price * line.quantity, 0)
  return <section className="customer-chat-draft" aria-label={copy.draftTitle}>
    <header><strong>{copy.draftTitle}</strong><span>{copy.draftAvailability(availableLines.length, skipped.length)}</span></header>
    <div className="customer-chat-draft-lines">{availableLines.map(line => <div key={line.product.id} className="customer-chat-draft-line">
      {line.product.imageUrl && <img src={line.product.imageUrl} alt="" />}
      <div><strong>{line.product.name}</strong><small>{line.quantity} {line.product.unit}</small></div><b>{money(line.product.price * line.quantity)}</b>
    </div>)}
    {skipped.map(line => <div key={line.product.id} className="customer-chat-skipped"><strong>{line.product.name}</strong><span>{copy.skippedSoldOut(storeName)}</span><em>{copy.soldOut}</em></div>)}</div>
    <footer><strong>{copy.draftReady(availableLines.length, money(total))}</strong><button type="button" disabled={!availableLines.length} onClick={() => onAdd(availableLines)}>{copy.addDraft}</button></footer>
  </section>
}

function OwnOrder({ order }: Readonly<{ order: NonNullable<ChatMessage['ownOrder']> }>) {
  return <aside className="customer-chat-order" aria-label={copy.orderStatus}>
    <strong>{copy.order} {order.orderId}</strong><span>{order.status}</span><small>{copy.pickupCode}: <b>{order.pickupCode}</b>{order.location ? ` · ${order.location}` : ''}</small>
  </aside>
}

function Message({ message, storeName, onSelectProduct, onAddDraft }: Readonly<{
  message: ChatMessage; storeName: string; onSelectProduct: (id: string) => void; onAddDraft: (lines: readonly ChatDraftLine[]) => void
}>) {
  return <article className={`customer-chat-message customer-chat-message--${message.role}`}>
    <div className="customer-chat-message-label">
      {message.role === 'assistant' && <Sparkles size={13} strokeWidth={1.8} aria-hidden="true" />}
      <span>{message.role === 'customer' ? copy.you : copy.assistant}</span>
    </div>
    <p>{message.text}</p>
    {!!message.productChoices?.length && <div className="customer-chat-choices">{message.productChoices.map(product => <ProductChoice key={product.id} product={product} selected={product.id === message.selectedProductId} onSelect={() => onSelectProduct(product.id)} />)}</div>}
    {!!message.draftLines?.length && <DraftCard lines={message.draftLines} storeName={storeName} onAdd={onAddDraft} />}
    {message.ownOrder && <OwnOrder order={message.ownOrder} />}
  </article>
}

function Cart({ cartLines: lines, store, onChangeQty, onRemoveLine, onContinueCheckout, onOpenCatalog }: Pick<ShoppingChatProps, 'cartLines' | 'store' | 'onChangeQty' | 'onRemoveLine' | 'onContinueCheckout' | 'onOpenCatalog'>) {
  const storeName = store.name
  const total = lines.reduce((sum, line) => sum + lineTotal(line), 0)
  const count = lines.reduce((sum, line) => sum + line.quantity, 0)
  return <aside className="customer-chat-cart" aria-label={copy.cartTitle}>
    <header><div><strong>{copy.cartTitle}</strong><small>{lines.length ? copy.cartSync : copy.cartEmptySubtitle}</small></div><span>{copy.cartCount(count)}</span></header>
    {lines.length ? <div className="customer-chat-cart-lines">{lines.map(line => <article key={line.product.id}>
      {line.product.imageUrl && <img src={line.product.imageUrl} alt="" />}
      <div className="customer-chat-cart-detail"><strong>{line.product.name}</strong><small>{money(line.product.price)} / {line.product.unit}</small>
        <div className="customer-chat-stepper"><button aria-label={copy.decrease(line.product.name)} type="button" onClick={() => onChangeQty(line.product.id, Math.max(0, line.quantity - 1))}><Minus size={14} strokeWidth={1.7} aria-hidden="true" /></button><span>{line.quantity}</span><button aria-label={copy.increase(line.product.name)} type="button" onClick={() => onChangeQty(line.product.id, line.quantity + 1)}><Plus size={14} strokeWidth={1.7} aria-hidden="true" /></button></div>
      </div><div className="customer-chat-cart-price"><b>{money(lineTotal(line))}</b><button type="button" aria-label={copy.remove(line.product.name)} onClick={() => onRemoveLine(line.product.id)}><X size={15} strokeWidth={1.7} aria-hidden="true" /></button></div>
    </article>)}</div> : <div className="customer-chat-empty-cart"><EmptyStateArtwork kind="cart" compact /><strong>{copy.cartEmptyTitle}</strong><p>{copy.cartEmptyBody}</p><button type="button" onClick={onOpenCatalog}>{copy.openCatalog}</button></div>}
    {lines.length > 0 && <div className="customer-chat-cart-footer"><div className="customer-chat-pickup">{copy.storePickup(storeName)}</div><div className="customer-chat-cart-total"><span>{copy.totalEstimate}</span><strong>{money(total)}</strong></div><button className="customer-chat-primary" type="button" onClick={onContinueCheckout}>{copy.continueCheckout}</button></div>}
    <div className="customer-chat-mobile-cart"><strong>{copy.viewCart(count, money(total))}</strong><button type="button" onClick={onOpenCatalog}>{copy.cart}</button></div>
  </aside>
}

export function ShoppingChat(props: ShoppingChatProps) {
  const [draft, setDraft] = useState('')
  const [cartOpen, setCartOpen] = useState(false)
  const threadEndRef = useRef<HTMLDivElement>(null)
  const closeCart = () => setCartOpen(false)
  const cartDrawerRef = useModalFocus<HTMLDivElement>(closeCart, cartOpen)

  useEffect(() => {
    if (props.messages.length > 0 || props.busy) {
      threadEndRef.current?.scrollIntoView?.({ block: 'end' })
    }
  }, [props.messages.length, props.busy])

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const text = draft.trim()
    if (text && !props.busy && props.status !== 'unavailable') { props.onSend(text); setDraft('') }
  }
  const total = props.cartLines.reduce((sum, line) => sum + lineTotal(line), 0)
  const count = props.cartLines.reduce((sum, line) => sum + line.quantity, 0)
  const firstCustomerPrompt = props.messages.find((message) => message.role === 'customer')?.text

  return <main className="customer-chat-shell">
    <header className="customer-chat-topbar">
      <div className="customer-chat-store">
        <span aria-hidden="true"><Store size={18} strokeWidth={1.7} /></span>
        <div><strong>{props.store.name}</strong><small>{props.store.isOpen ? copy.storeOpen : copy.storeClosed} · {props.store.hours}</small></div>
      </div>
      <nav aria-label={copy.navigationLabel}><button type="button" aria-current="page">{copy.chatTab}</button><button type="button" onClick={props.onOpenCatalog}>{copy.catalogTab}</button><button type="button" onClick={props.onOpenOrders} disabled={!props.onOpenOrders}>{copy.ordersTab}</button><button type="button" onClick={props.onOpenAccount} disabled={!props.onOpenAccount}>{copy.accountTab}</button></nav>
      <div className="customer-chat-actions">
        {props.customerName ? <span className="customer-chat-user">{props.customerName}</span> : <button type="button" className="customer-chat-signin" onClick={props.onSignIn} disabled={!props.onSignIn}>{copy.signIn}</button>}
        <button type="button" className="customer-chat-header-cart" onClick={() => setCartOpen(value => !value)}>
          <ShoppingCart size={15} strokeWidth={1.8} aria-hidden="true" />
          <span>{copy.cart} ({count})</span>
        </button>
      </div>
    </header>
    <div className="customer-chat-layout">
      <aside className="customer-chat-history">
        <button type="button" onClick={props.onNewConversation}><Plus size={15} strokeWidth={1.8} aria-hidden="true" /><span>{copy.sidebarNewConversation}</span></button>
        <strong>{copy.sidebarHistory}</strong>
        <div className="customer-chat-history-group">
          <span>{copy.historyToday}</span>
          {firstCustomerPrompt ? (
            <p className="customer-chat-history-active" title={firstCustomerPrompt}>{firstCustomerPrompt}</p>
          ) : (
            <p className="customer-chat-history-empty">{copy.historyEmpty}</p>
          )}
        </div>
        <footer>
          <div className="customer-chat-footer-head"><span className="customer-chat-status-dot" aria-hidden="true" /><strong>{props.store.name}</strong></div>
          <small>{props.store.hours}</small>
          <small>{props.store.address} · {copy.storeFooterPayment}</small>
        </footer>
      </aside>
      <section className="customer-chat-conversation" aria-label={copy.chatTab}>
        {props.status === 'unavailable' ? <div className="customer-chat-fallback" role="status"><span aria-hidden="true"><AlertTriangle size={22} strokeWidth={1.7} /></span><small>{copy.unavailableBadge}</small><h1>{copy.unavailableTitle}</h1><p>{copy.unavailableBody}</p><div><button className="customer-chat-primary" type="button" onClick={props.onOpenCatalog}>{copy.continueCatalog}</button><button type="button" onClick={props.onRetry}>{copy.retry}</button></div></div> : props.messages.length === 0 && !props.busy ? <div className="customer-chat-welcome"><span aria-hidden="true"><Sparkles size={22} strokeWidth={1.7} /></span><h1>{copy.emptyTitle}</h1><p>{copy.emptyDescription(props.store.name)} ({copy.storeOpen} {props.store.hours}).</p>
          <div className="customer-chat-prompts">{copy.quickPrompts.map((prompt, index) => {
            const PromptIcon = promptIcons[index] ?? Sparkles
            return <button key={prompt.title} type="button" onClick={() => props.onPrompt(prompt.title)}><strong><PromptIcon size={14} strokeWidth={1.8} aria-hidden="true" /><span>{prompt.title}</span></strong><small>{prompt.detail}</small></button>
          })}</div><small className="customer-chat-official-note">{copy.officialDataNote} {props.store.name} · {copy.mockModeNote}</small></div> : <div className="customer-chat-thread" aria-live="polite">
            {props.messages.map(message => <Message key={message.id} message={message} storeName={props.store.name} onSelectProduct={props.onSelectProduct} onAddDraft={props.onAddDraft} />)}
            {props.busy && (
              <article className="customer-chat-message customer-chat-message--assistant customer-chat-thinking" role="status">
                <div className="customer-chat-message-label">
                  <Sparkles size={13} strokeWidth={1.8} aria-hidden="true" />
                  <span>{copy.assistant}</span>
                </div>
                <div className="customer-chat-thinking-body">
                  <span className="customer-chat-dots" aria-hidden="true">
                    <span className="customer-chat-dot" />
                    <span className="customer-chat-dot" />
                    <span className="customer-chat-dot" />
                  </span>
                  <span className="customer-chat-thinking-label">{copy.assistantThinking}</span>
                </div>
              </article>
            )}
            <div ref={threadEndRef} aria-hidden="true" />
          </div>}
        {props.status !== 'unavailable' && (
          <div className="customer-chat-composer-wrap">
            <form className="customer-chat-composer rp-input-shell" onSubmit={submit}>
              <label className="customer-chat-sr-only" htmlFor="customer-chat-input">{copy.composerLabel}</label>
              <input id="customer-chat-input" value={draft} onChange={event => setDraft(event.currentTarget.value)} placeholder={copy.composerPlaceholder} disabled={props.busy} />
              <button type="submit" aria-label={copy.send} disabled={!draft.trim() || props.busy}><SendHorizontal size={16} strokeWidth={1.9} aria-hidden="true" /></button>
            </form>
            <small className="customer-chat-composer-note">{copy.storePickup(props.store.name)} · {props.store.address}</small>
          </div>
        )}
      </section>
      <Cart cartLines={props.cartLines} store={props.store} onChangeQty={props.onChangeQty} onRemoveLine={props.onRemoveLine} onContinueCheckout={props.onContinueCheckout} onOpenCatalog={props.onOpenCatalog} />
    </div>
    <div className="customer-chat-mobile-bar"><strong>{copy.viewCart(count, money(total))}</strong><button type="button" onClick={() => setCartOpen(true)}>{copy.cart}</button></div>
    {cartOpen && <div ref={cartDrawerRef} className="customer-chat-cart-overlay" role="dialog" aria-modal="true" aria-label={copy.cartTitle} tabIndex={-1}><button type="button" aria-label={copy.closeCart} onClick={closeCart}><X size={18} strokeWidth={1.8} aria-hidden="true" /></button><Cart cartLines={props.cartLines} store={props.store} onChangeQty={props.onChangeQty} onRemoveLine={props.onRemoveLine} onContinueCheckout={props.onContinueCheckout} onOpenCatalog={props.onOpenCatalog} /></div>}
  </main>
}
