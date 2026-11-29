import { X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { type RetailProduct } from '../../application/contracts'
import { commonCopy } from '../../copy/common'
import { inventoryCopy } from '../../copy/inventory'
import { Button, Notice, number, Select } from '../ui'
import { iconProps } from './presentation'

export function GuardedAdjustmentDialog({
  products,
  initialProductId,
  onClose,
}: Readonly<{
  products: readonly RetailProduct[]
  initialProductId?: string
  onClose: () => void
}>) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const defaultProductId =
    initialProductId ??
    products.find((p) => p.sku === 'GUL-PAS-1KG')?.id ??
    products[0]?.id ??
    ''
  const [selectedId, setSelectedId] = useState(defaultProductId)
  const [adjustType, setAdjustType] = useState<'toDamaged' | 'writeOff'>('toDamaged')
  const [qty, setQty] = useState('1')
  const [reason, setReason] = useState('')

  useEffect(() => {
    const element = dialogRef.current
    if (!element) return
    const invoker = document.activeElement
    element.showModal()
    return () => {
      element.close()
      if (invoker instanceof HTMLElement && invoker.isConnected) invoker.focus()
    }
  }, [])

  const product = products.find((p) => p.id === selectedId) ?? products[0]
  const parsedQty = Number.parseInt(qty, 10)
  const blockedByReservation =
    Boolean(product) &&
    adjustType === 'toDamaged' &&
    (product.sellable === 0 || (Number.isInteger(parsedQty) && parsedQty > product.sellable))

  return (
    <dialog
      ref={dialogRef}
      className="feature-dialog"
      aria-labelledby="inv-adjustment-dialog-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          onClose()
        }
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="inv-dialog-head">
        <h2 id="inv-adjustment-dialog-title">{inventoryCopy.adjustmentDialog.title}</h2>
        <button
          type="button"
          className="inv-icon-btn"
          aria-label={commonCopy.actions.close}
          onClick={onClose}
        >
          <X {...iconProps} />
        </button>
      </div>
      <div className="feature-form">
        <label>
          {inventoryCopy.adjustmentDialog.productLabel}
          <Select
            className="feature-input"
            aria-label={inventoryCopy.adjustmentDialog.productLabel}
            value={selectedId}
            options={products.map((item) => ({ value: item.id, label: `${item.sku} · ${item.name}` }))}
            onChange={setSelectedId}
          />
        </label>

        {product && (
          <dl className="inv-kv-list">
            <div>
              <dt>{inventoryCopy.productDetail.physicalLabel}</dt>
              <dd className="rp-numeric">{inventoryCopy.directory.qtyUnit(number(product.physical), product.unit)}</dd>
            </div>
            <div>
              <dt>{inventoryCopy.productDetail.reservedLabel}</dt>
              <dd className="rp-numeric">{inventoryCopy.directory.qtyUnit(number(product.reserved), product.unit)}</dd>
            </div>
            <div>
              <dt>{inventoryCopy.productDetail.sellableLabel}</dt>
              <dd className="rp-numeric">{inventoryCopy.directory.qtyUnit(number(product.sellable), product.unit)}</dd>
            </div>
            <div>
              <dt>{inventoryCopy.productDetail.damagedLabel}</dt>
              <dd className="rp-numeric">{inventoryCopy.directory.qtyUnit(number(product.damaged), product.unit)}</dd>
            </div>
          </dl>
        )}

        <label>
          {inventoryCopy.adjustmentDialog.typeLabel}
          <Select
            className="feature-input"
            aria-label={inventoryCopy.adjustmentDialog.typeLabel}
            value={adjustType}
            options={[
              { value: 'toDamaged', label: inventoryCopy.adjustmentDialog.typeToDamaged },
              { value: 'writeOff', label: inventoryCopy.adjustmentDialog.typeWriteOff },
            ]}
            onChange={(value) => setAdjustType(value as 'toDamaged' | 'writeOff')}
          />
        </label>

        <label>
          {inventoryCopy.adjustmentDialog.qtyLabel}
          <input
            className="feature-input rp-numeric"
            type="number"
            min={1}
            step={1}
            value={qty}
            onChange={(event) => setQty(event.currentTarget.value)}
          />
        </label>

        <label>
          {inventoryCopy.adjustmentDialog.reasonLabel}
          <textarea
            className="feature-input"
            placeholder={inventoryCopy.adjustmentDialog.reasonPlaceholder}
            value={reason}
            onChange={(event) => setReason(event.currentTarget.value)}
          />
        </label>

        {product && blockedByReservation && (
          <Notice tone="error">
            <strong>{inventoryCopy.adjustmentDialog.reservationBlockTitle}</strong>
            <br />
            {inventoryCopy.adjustmentDialog.reservationBlockBody(
              product.name,
              number(product.physical),
              number(product.reserved),
              product.unit,
            )}
          </Notice>
        )}

        <Notice tone="warning">
          <strong>{inventoryCopy.adjustmentDialog.policyNoticeTitle}</strong>
          <br />
          {inventoryCopy.adjustmentDialog.policyNoticeBody}
        </Notice>

        <div className="inv-dialog-actions">
          <Button onClick={onClose}>{commonCopy.actions.cancel}</Button>
          <Button primary disabled>
            {inventoryCopy.adjustmentDialog.submitAction}
          </Button>
        </div>
      </div>
    </dialog>
  )
}

