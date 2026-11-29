import { X } from 'lucide-react'
import { useModalFocus } from '../../design/useModalFocus'
import { useMemo } from 'react'
import { type PosHoldDraft, type PosProduct } from '../../application/contracts'
import { posCopy } from '../../copy/pos'
import { Badge, Button, Notice, rupiah } from '../ui'

export function HoldDraftsDrawer({
  drafts,
  products,
  onResume,
  onDelete,
  onClose,
}: Readonly<{
  drafts: readonly PosHoldDraft[]
  products: readonly PosProduct[]
  onResume: (draft: PosHoldDraft) => void
  onDelete: (draftId: string) => void
  onClose: () => void
}>) {
  const modalRef = useModalFocus<HTMLElement>(onClose)
  const productById = useMemo(() => new Map(products.map((product) => [product.id, product])), [products])

  return (
    <div className="pos-overlay-backdrop" role="presentation" onClick={onClose}>
      <section
        ref={modalRef}
        className="pos-drawer-panel"
        role="dialog"
        tabIndex={-1}
        aria-modal="true"
        aria-label={posCopy.draftsDrawer.title}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="pos-drawer-head">
          <h2>{posCopy.draftsDrawer.title}</h2>
          <Button variant="ghost" aria-label={posCopy.draftsDrawer.closeAria} onClick={onClose}>
            <X size={18} strokeWidth={1.5} aria-hidden="true" />
          </Button>
        </header>

        <div className="pos-drawer-body">
          <Notice tone="info">{posCopy.draftsDrawer.nonReservingNotice}</Notice>

          {drafts.length ? (
            drafts.map((draft) => {
              let hasOutOfStock = false
              let hasShortage = false
              let hasLowStock = false
              let estimatedTotal = 0

              for (const line of draft.items) {
                const product = productById.get(line.productId)
                if (!product) continue
                estimatedTotal += product.price * line.qty
                if (product.sellable <= 0) hasOutOfStock = true
                else if (line.qty > product.sellable) hasShortage = true
                else if (product.sellable <= product.minStock) hasLowStock = true
              }

              const statusBadge = hasOutOfStock ? (
                <Badge tone="danger">{posCopy.draftsDrawer.statusOutOfStock}</Badge>
              ) : hasShortage ? (
                <Badge tone="warning">{posCopy.draftsDrawer.statusNeedsAdjust}</Badge>
              ) : hasLowStock ? (
                <Badge tone="warning">{posCopy.draftsDrawer.statusLowStock}</Badge>
              ) : (
                <Badge tone="success">{posCopy.draftsDrawer.statusReady}</Badge>
              )

              return (
                <article key={draft.id} className="pos-select-card">
                  <div className="pos-select-card-head">
                    <div>
                      <strong>{draft.label}</strong>
                      <small className="feature-muted">
                        {' '}
                        · {draft.customerName} · {draft.createdAt}
                      </small>
                    </div>
                    {statusBadge}
                  </div>
                  <p className="feature-muted">
                    {posCopy.draftsDrawer.itemsSummary(draft.items.length, rupiah(estimatedTotal))}
                  </p>
                  <div className="feature-actions">
                    <Button primary onClick={() => onResume(draft)}>
                      {posCopy.draftsDrawer.resumeCta}
                    </Button>
                    <Button variant="ghost" onClick={() => onDelete(draft.id)}>
                      {posCopy.draftsDrawer.deleteCta}
                    </Button>
                  </div>
                </article>
              )
            })
          ) : (
            <p className="feature-empty">{posCopy.draftsDrawer.empty}</p>
          )}
        </div>
      </section>
    </div>
  )
}

