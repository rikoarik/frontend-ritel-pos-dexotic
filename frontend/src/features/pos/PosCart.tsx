import { Minus, Plus, UserRound } from 'lucide-react'
import { posCopy } from '../../copy/pos'
import { EmptyStateArtwork } from '../../design/EmptyStateArtwork'
import { Badge, Button, Notice, rupiah } from '../ui'

import { type usePosTerminal } from './usePosTerminal'

type PosCartProps = Pick<ReturnType<typeof usePosTerminal>, 'cartUnits' | 'selectedCustomer' | 'setDrawer' | 'hasConflicts' | 'conflicts' | 'updateQty' | 'cartLinesDetailed' | 'cartTotal' | 'handleHoldDraft' | 'canCheckout' | 'handleOpenPayment'>

export function PosCart({ cartUnits, selectedCustomer, setDrawer, hasConflicts, conflicts, updateQty, cartLinesDetailed, cartTotal, handleHoldDraft, canCheckout, handleOpenPayment }: PosCartProps) {
  return (
    <>
      <div className="pos-cart-header">
        <h2>{posCopy.cart.heading}</h2>
        <Badge tone="neutral">{posCopy.cart.itemCount(cartUnits)}</Badge>
      </div>

      <div className="pos-customer-bar">
        <div className="pos-customer-info">
          <span className="pos-customer-name">
            {selectedCustomer ? selectedCustomer.name : posCopy.cart.anonymousCustomer}
          </span>
          <div className="pos-customer-meta">
            {selectedCustomer?.memberId && <span className="rp-mono">{selectedCustomer.memberId}</span>}
            <Badge tone="neutral">{posCopy.cart.regularPricingBadge}</Badge>
          </div>
        </div>
        <Button onClick={() => setDrawer('customer')}>
          <UserRound size={14} strokeWidth={1.5} aria-hidden="true" />
          <span>{selectedCustomer ? posCopy.cart.changeCustomerCta : posCopy.cart.linkCustomerCta}</span>
        </Button>
      </div>

      {hasConflicts && (
        <Notice tone="error">
          <strong>{posCopy.cart.conflictTitle}</strong>
          <p>{posCopy.cart.conflictSummary}</p>
          <div className="pos-conflict-list">
            {conflicts.map((line) => (
              <div key={line.productId} className="pos-conflict-row">
                <span>
                  {posCopy.cart.conflictLine(line.product.name, line.qty, line.product.sellable, line.product.unit)}
                </span>
                {line.product.sellable > 0 ? (
                  <Button onClick={() => updateQty(line.productId, line.product.sellable)}>
                    {posCopy.cart.conflictAdjustCta(line.product.sellable)}
                  </Button>
                ) : (
                  <Button onClick={() => updateQty(line.productId, 0)}>
                    {posCopy.cart.conflictRemoveCta}
                  </Button>
                )}
              </div>
            ))}
          </div>
        </Notice>
      )}

      {cartLinesDetailed.length ? (
        <div className="pos-cart-items">
          {cartLinesDetailed.map((line) => (
            <article
              key={line.productId}
              className={`pos-cart-item ${line.hasConflict ? 'pos-cart-item--conflict' : ''}`}
            >
              <div className="pos-cart-item-top">
                <div>
                  <strong>{line.product.name}</strong>
                  <small className="feature-muted">
                    {' '}
                    {rupiah(line.product.price)} / {line.product.unit}
                  </small>
                </div>
                <Button
                  variant="ghost"
                  aria-label={posCopy.cart.removeItemAria(line.product.name)}
                  onClick={() => updateQty(line.productId, 0)}
                >
                  {posCopy.cart.removeItemCta}
                </Button>
              </div>
              <div className="pos-cart-item-controls">
                <div className="pos-stepper">
                  <button
                    type="button"
                    className="pos-stepper-btn"
                    aria-label={posCopy.cart.decreaseQtyAria(line.product.name)}
                    onClick={() => updateQty(line.productId, current => current - 1)}
                  >
                    <Minus size={16} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                  <span className="pos-stepper-value"><span key={line.qty} className="rp-value-feedback">{line.qty}</span></span>
                  <button
                    type="button"
                    className="pos-stepper-btn"
                    aria-label={posCopy.cart.increaseQtyAria(line.product.name)}
                    disabled={line.qty >= line.product.sellable}
                    onClick={() => updateQty(line.productId, current => Math.min(current + 1, line.product.sellable))}
                  >
                    <Plus size={16} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                </div>
                <strong className="pos-cart-subtotal"><span key={line.subtotal} className="rp-value-feedback">{rupiah(line.subtotal)}</span></strong>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="pos-cart-empty">
          <EmptyStateArtwork kind="cart" compact />
          <p className="feature-empty">{posCopy.cart.emptyCart}</p>
        </div>
      )}

      <div className="pos-cart-footer">
        <div className="pos-total-row">
          <span>{posCopy.cart.totalLabel}</span>
          <strong className="pos-total-amount" role="status" aria-label={posCopy.cart.totalLabel} aria-live="polite" aria-atomic="true"><span key={cartTotal} className="rp-value-feedback">{rupiah(cartTotal)}</span></strong>
        </div>
        <div className="pos-cart-cta-row">
          <Button disabled={!cartLinesDetailed.length} onClick={handleHoldDraft}>
            {posCopy.cart.holdDraftCta}
          </Button>
          <Button primary disabled={!canCheckout} onClick={handleOpenPayment}>
            {posCopy.cart.payCashCta}
          </Button>
        </div>
      </div>
    </>
  )

}
