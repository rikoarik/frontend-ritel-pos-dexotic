import { X } from 'lucide-react'
import { useModalFocus } from '../../design/useModalFocus'
import { useState } from 'react'
import { type PosCustomerLookup } from '../../application/contracts'
import { posCopy } from '../../copy/pos'
import { Badge, Button, Notice } from '../ui'

export function CustomerLookupDrawer({
  customers,
  selected,
  onSelect,
  onClose,
}: Readonly<{
  customers: readonly PosCustomerLookup[]
  selected: PosCustomerLookup | null
  onSelect: (customer: PosCustomerLookup | null) => void
  onClose: () => void
}>) {
  const modalRef = useModalFocus<HTMLElement>(onClose)
  const [query, setQuery] = useState('')
  const term = query.trim().toLocaleLowerCase('id')
  const filtered = customers.filter(
    (customer) =>
      !term ||
      customer.name.toLocaleLowerCase('id').includes(term) ||
      customer.phoneMasked.toLocaleLowerCase('id').includes(term) ||
      (customer.memberId ?? '').toLocaleLowerCase('id').includes(term),
  )

  return (
    <div className="pos-overlay-backdrop" role="presentation" onClick={onClose}>
      <section
        ref={modalRef}
        className="pos-drawer-panel"
        role="dialog"
        tabIndex={-1}
        aria-modal="true"
        aria-label={posCopy.customerDrawer.title}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="pos-drawer-head">
          <h2>{posCopy.customerDrawer.title}</h2>
          <Button variant="ghost" aria-label={posCopy.customerDrawer.closeAria} onClick={onClose}>
            <X size={18} strokeWidth={1.5} aria-hidden="true" />
          </Button>
        </header>

        <div className="pos-drawer-body">
          <Notice tone="info">{posCopy.customerDrawer.privacyNotice}</Notice>
          <div className="feature-toolbar">
            <Badge tone="neutral">{posCopy.cart.regularPricingBadge}</Badge>
            <small>{posCopy.customerDrawer.pricingNotice}</small>
          </div>

          <input
            className="feature-input"
            type="search"
            aria-label={posCopy.customerDrawer.searchLabel}
            placeholder={posCopy.customerDrawer.searchPlaceholder}
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
            autoFocus data-rp-autofocus
          />

          <div className={`pos-select-card ${selected === null ? 'pos-select-card--active' : ''}`}>
            <div className="pos-select-card-head">
              <div>
                <strong>{posCopy.customerDrawer.anonymousTitle}</strong>
                <p className="feature-muted">{posCopy.customerDrawer.anonymousDesc}</p>
              </div>
              {selected === null ? (
                <Badge tone="info">{posCopy.customerDrawer.selectedBadge}</Badge>
              ) : (
                <Button onClick={() => onSelect(null)}>{posCopy.customerDrawer.selectCta}</Button>
              )}
            </div>
          </div>

          {filtered.length ? (
            filtered.map((customer) => {
              const isSelected = selected?.id === customer.id
              return (
                <div
                  key={customer.id}
                  className={`pos-select-card ${isSelected ? 'pos-select-card--active' : ''}`}
                >
                  <div className="pos-select-card-head">
                    <div>
                      <strong>{customer.name}</strong>
                      <div className="pos-customer-meta">
                        <span>{customer.phoneMasked}</span>
                        {customer.memberId && <span className="rp-mono">{customer.memberId}</span>}
                        <Badge tone={customer.status === 'Anggota' ? 'success' : 'neutral'}>{customer.status}</Badge>
                      </div>
                    </div>
                    {isSelected ? (
                      <Badge tone="info">{posCopy.customerDrawer.selectedBadge}</Badge>
                    ) : (
                      <Button onClick={() => onSelect(customer)}>{posCopy.customerDrawer.selectCta}</Button>
                    )}
                  </div>
                </div>
              )
            })
          ) : (
            <p className="feature-empty">{posCopy.customerDrawer.empty}</p>
          )}
        </div>
      </section>
    </div>
  )
}

