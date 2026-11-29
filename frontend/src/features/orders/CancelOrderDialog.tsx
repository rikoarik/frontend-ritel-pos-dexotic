import { X } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { type OnlineOrder } from '../../application/contracts'
import { commonCopy } from '../../copy/common'
import { ordersCopy } from '../../copy/orders'
import { Button, Notice, number, Select } from '../ui'
import { type OrdersContext } from './presentation'

export function CancelOrderDialog({
  order,
  api,
  session,
  scope,
  refresh,
}: OrdersContext & { order: OnlineOrder }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [reason, setReason] = useState<string>(ordersCopy.cancelDialog.reasonOptions[0])
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  function openDialog() {
    setReason(ordersCopy.cancelDialog.reasonOptions[0])
    setNote('')
    setError('')
    dialog.current?.showModal()
  }

  function closeDialog() {
    dialog.current?.close()
    trigger.current?.focus()
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const combinedReason = note.trim() ? `${reason} — ${note.trim()}` : reason
    try {
      api.cancelOnlineOrder(session, scope, { orderId: order.id, reason: combinedReason })
      dialog.current?.close()
      refresh()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : ordersCopy.cancelDialog.errorFallback)
    }
  }

  return (
    <>
      <button ref={trigger} type="button" className="feature-button" onClick={openDialog}>
        {ordersCopy.detail.cancelOrderAction}
      </button>
      <dialog ref={dialog} className="feature-dialog" aria-labelledby="orders-cancel-title">
        <div className="feature-heading">
          <div>
            <h2 id="orders-cancel-title">{ordersCopy.cancelDialog.title}</h2>
            <p>{ordersCopy.cancelDialog.description(order.id, order.customerName)}</p>
          </div>
          <button
            type="button"
            className="orders-close-btn"
            aria-label={commonCopy.actions.close}
            onClick={closeDialog}
          >
            <X size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <form className="feature-form" onSubmit={handleSubmit}>
          <Notice tone="warning">
            <strong>{ordersCopy.cancelDialog.releasePreviewTitle}</strong>
            <p>{ordersCopy.cancelDialog.releasePreviewFinancial}</p>
            <ul className="orders-release-list">
              {order.items.map((item) => (
                <li key={item.productId}>
                  {ordersCopy.cancelDialog.releaseLine(item.sku, item.name, number(item.qty), item.unit)}
                </li>
              ))}
            </ul>
          </Notice>

          <label>
            {ordersCopy.cancelDialog.reasonLabel}
            <Select
              className="feature-input"
              aria-label={ordersCopy.cancelDialog.reasonLabel}
              value={reason}
              options={ordersCopy.cancelDialog.reasonOptions.map((option) => ({
                value: option,
                label: option,
              }))}
              onChange={setReason}
            />
          </label>

          <label>
            {ordersCopy.cancelDialog.noteLabel}
            <textarea
              className="feature-input"
              value={note}
              placeholder={ordersCopy.cancelDialog.notePlaceholder}
              onChange={(event) => setNote(event.currentTarget.value)}
            />
          </label>

          {error && <Notice tone="error">{error}</Notice>}

          <div className="orders-dialog-actions">
            <Button onClick={closeDialog}>{commonCopy.actions.cancel}</Button>
            <Button type="submit" variant="destructive">
              {ordersCopy.cancelDialog.confirmAction}
            </Button>
          </div>
        </form>
      </dialog>
    </>
  )
}

