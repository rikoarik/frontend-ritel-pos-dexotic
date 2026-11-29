import { X } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { type OnlineOrder } from '../../application/contracts'
import { commonCopy } from '../../copy/common'
import { ordersCopy } from '../../copy/orders'
import { Button, Notice } from '../ui'

export function EscalationDialog({
  order,
  complaintId,
  onSaved,
}: Readonly<{ order: OnlineOrder; complaintId: string; onSaved: (note: string) => void }>) {
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  function openDialog() {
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
    if (!note.trim()) {
      setError(ordersCopy.detail.escalationRequiredError)
      return
    }
    onSaved(note.trim())
    setNote('')
    dialog.current?.close()
    trigger.current?.focus()
  }

  return (
    <>
      <button ref={trigger} type="button" className="feature-button" onClick={openDialog}>
        {ordersCopy.detail.escalateComplaintAction}
      </button>
      <dialog ref={dialog} className="feature-dialog" aria-labelledby="orders-escalation-title">
        <div className="feature-heading">
          <div>
            <h2 id="orders-escalation-title">{ordersCopy.detail.escalationDialogTitle}</h2>
            <p>{ordersCopy.detail.escalationDialogSubtitle(order.id, complaintId)}</p>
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
          <label>
            {ordersCopy.detail.escalationNoteLabel}
            <textarea
              className="feature-input"
              value={note}
              placeholder={ordersCopy.detail.escalationNotePlaceholder}
              onChange={(event) => {
                setNote(event.currentTarget.value)
                setError('')
              }}
            />
          </label>
          {error && <Notice tone="error">{error}</Notice>}
          <div className="orders-dialog-actions">
            <Button onClick={closeDialog}>{commonCopy.actions.cancel}</Button>
            <Button type="submit" primary>
              {ordersCopy.detail.escalationSubmitAction}
            </Button>
          </div>
        </form>
      </dialog>
    </>
  )
}

