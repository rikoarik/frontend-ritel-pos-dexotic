import { useModalFocus } from '../../design/useModalFocus'
import { Barcode, Grid2X2, List, X } from 'lucide-react'
import { commonCopy } from '../../copy/common'
import { posCopy } from '../../copy/pos'
import { Button, LinkButton, Notice, Panel, rupiah, Table, workspace } from '../ui'
import { CashPaymentDialog } from './CashPaymentDialog'
import { CustomerLookupDrawer } from './CustomerLookupDrawer'
import { HoldDraftsDrawer } from './HoldDraftsDrawer'
import { POSShiftTopBar } from './PosShiftTopBar'
import { productInitials, stockBadgeFor } from './presentation'

import { PosCart } from './PosCart'
import { usePosTerminal, type PosTerminalProps } from './usePosTerminal'

export function PosTerminalScreen(props: PosTerminalProps) {
  const { data, scope } = props
  const state = usePosTerminal(props)
  const {
    searchRef,
    searchQuery,
    setSearchQuery,
    viewMode,
    setViewMode,
    selectedCategory,
    setSelectedCategory,
    selectedCustomer,
    setSelectedCustomer,
    drawer,
    setDrawer,
    paymentKey,
    setPaymentKey,
    statusMessage,
    lastMatchedSku,
    categories,
    filteredProducts,
    cartTotal,
    cartUnits,
    addProductToCart,
    handleSearchSubmit,
    handleResumeDraft,
    handleDeleteDraft,
    handleCompleteSale,
    handleCheckPaymentStatus,
  } = state
  const mobileCartRef = useModalFocus<HTMLElement>(() => setDrawer('none'), drawer === 'mobile-cart')
  const cartBody = <PosCart {...state} />

  return (
    <div className="pos-page">
      <POSShiftTopBar
        data={data}
        scope={scope}
        activeMode="direct"
        onOpenDrafts={() => setDrawer('drafts')}
      />

      <h1 className="feature-sr">{posCopy.terminal.title}</h1>

      {!data.activeShift && (
        <Notice tone="warning">
          <div className="feature-toolbar">
            <span>{posCopy.terminal.noShiftNotice}</span>
            <LinkButton to={workspace(scope.storeId, 'pos/shift/open')} primary>
              {posCopy.topBar.openShiftCta}
            </LinkButton>
          </div>
        </Notice>
      )}

      {statusMessage && (
        <Notice tone="info">
          <span key={statusMessage} role="status" className="rp-value-feedback">{statusMessage}</span>
        </Notice>
      )}

      <div className="pos-terminal-layout">
        <section className="pos-catalog-pane">
          <div className="pos-toolbar-card">
            <div className="pos-search-row">
              <form className="pos-search-field" onSubmit={handleSearchSubmit}>
                <span className="pos-search-icon" aria-hidden="true">
                  <Barcode size={18} strokeWidth={1.5} />
                </span>
                <input
                  ref={searchRef}
                  className="pos-search-input"
                  type="search"
                  aria-label={posCopy.terminal.searchLabel}
                  placeholder={posCopy.terminal.searchPlaceholder}
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.currentTarget.value)}
                />
                <span className="pos-search-kbd" aria-hidden="true">
                  {posCopy.terminal.searchShortcutBadge}
                </span>
              </form>

              <div className="pos-view-toggle" role="group" aria-label={posCopy.terminal.viewModeAria}>
                <button
                  type="button"
                  className="pos-view-btn"
                  aria-pressed={viewMode === 'grid'}
                  onClick={() => setViewMode('grid')}
                >
                  <Grid2X2 size={15} strokeWidth={1.5} aria-hidden="true" />
                  <span>{posCopy.terminal.viewGrid}</span>
                </button>
                <button
                  type="button"
                  className="pos-view-btn"
                  aria-pressed={viewMode === 'list'}
                  onClick={() => setViewMode('list')}
                >
                  <List size={15} strokeWidth={1.5} aria-hidden="true" />
                  <span>{posCopy.terminal.viewList}</span>
                </button>
              </div>
            </div>

            <div className="pos-chips" role="group" aria-label={posCopy.terminal.categoryFilterAria}>
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  className="pos-chip"
                  aria-pressed={selectedCategory === category}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <Panel>
              <p className="feature-empty">{posCopy.terminal.emptyCatalog}</p>
            </Panel>
          ) : viewMode === 'grid' ? (
            <div className="pos-catalog-grid">
              {filteredProducts.map((product) => {
                const disabled = product.sellable <= 0
                const matched = lastMatchedSku === product.sku
                return (
                  <button
                    key={product.id}
                    type="button"
                    className={`pos-product-card ${matched ? 'pos-product-card--matched' : ''}`}
                    disabled={disabled}
                    onClick={() => addProductToCart(product)}
                  >
                    <div className="pos-product-head">
                      <span className="pos-product-thumb" aria-hidden="true">
                        {productInitials(product.name)}
                      </span>
                      {stockBadgeFor(product)}
                    </div>
                    <div>
                      <div className="pos-product-name">{product.name}</div>
                      <div className="pos-product-meta">
                        <span>{product.sku}</span>
                        <span>{product.barcode}</span>
                      </div>
                    </div>
                    <div className="pos-product-foot">
                      <span className="pos-product-price">{rupiah(product.price)}</span>
                      <small className="feature-muted">/ {product.unit}</small>
                    </div>
                  </button>
                )
              })}
            </div>
          ) : (
            <Panel>
              <Table
                columns={posCopy.terminal.tableColumns}
                rows={filteredProducts.map((product) => ({
                  id: product.id,
                  cells: [
                    <>
                      <strong>{product.name}</strong>
                      <small className="rp-mono">{product.sku}</small>
                    </>,
                    <span className="rp-mono">{product.barcode}</span>,
                    <strong className="rp-numeric">{rupiah(product.price)}</strong>,
                    stockBadgeFor(product),
                    <Button
                      disabled={product.sellable <= 0}
                      onClick={() => addProductToCart(product)}
                    >
                      {product.sellable <= 0 ? posCopy.terminal.outOfStockAction : posCopy.terminal.addAction}
                    </Button>,
                  ],
                }))}
              />
            </Panel>
          )}

          <div className="pos-shortcut-strip" aria-label={posCopy.terminal.shortcutsAria}>
            {posCopy.terminal.shortcuts.map((shortcut) => (
              <span key={shortcut.key} className="pos-shortcut-item">
                <kbd className="pos-kbd">{shortcut.key}</kbd>
                <span>{shortcut.label}</span>
              </span>
            ))}
          </div>
        </section>

        <aside className="pos-cart pos-cart--desktop" aria-label={posCopy.cart.heading}>
          {cartBody}
        </aside>
      </div>

      {/* Responsive Mobile Sticky Checkout Dock (< 1024px) */}
      <div className="pos-mobile-dock">
        <div>
          <small className="feature-muted">{posCopy.cart.itemCount(cartUnits)}</small>
          <div className="pos-product-price"><span key={cartTotal} className="rp-value-feedback">{rupiah(cartTotal)}</span></div>
        </div>
        <div className="feature-actions">
          <Button onClick={() => setDrawer('mobile-cart')}>{posCopy.cart.viewCartMobileCta}</Button>
        </div>
      </div>

      {drawer === 'mobile-cart' && (
        <div className="pos-overlay-backdrop" role="presentation" onClick={() => setDrawer('none')}>
          <section
            ref={mobileCartRef}
            className="pos-drawer-panel"
            role="dialog"
        tabIndex={-1}
            aria-modal="true"
            aria-label={posCopy.cart.mobileCartTitle}
            onClick={(event) => event.stopPropagation()}
          >
            <header className="pos-drawer-head">
              <h2>{posCopy.cart.mobileCartTitle}</h2>
              <Button variant="ghost" aria-label={commonCopy.actions.close} onClick={() => setDrawer('none')}>
                <X size={18} strokeWidth={1.5} aria-hidden="true" />
              </Button>
            </header>
            <div className="pos-drawer-body">{cartBody}</div>
          </section>
        </div>
      )}

      {drawer === 'customer' && (
        <CustomerLookupDrawer
          customers={data.customers}
          selected={selectedCustomer}
          onSelect={(customer) => {
            setSelectedCustomer(customer)
            setDrawer('none')
          }}
          onClose={() => setDrawer('none')}
        />
      )}

      {drawer === 'drafts' && (
        <HoldDraftsDrawer
          drafts={data.holdDrafts}
          products={data.products}
          onResume={handleResumeDraft}
          onDelete={handleDeleteDraft}
          onClose={() => setDrawer('none')}
        />
      )}

      {paymentKey && (
        <CashPaymentDialog
          totalAmount={cartTotal}
          itemUnits={cartUnits}
          customerName={selectedCustomer?.name ?? posCopy.cart.anonymousCustomer}
          idempotencyKey={paymentKey}
          onSubmitPayment={handleCompleteSale}
          onCheckStatus={handleCheckPaymentStatus}
          onClose={() => setPaymentKey(null)}
        />
      )}
    </div>
  )
}

