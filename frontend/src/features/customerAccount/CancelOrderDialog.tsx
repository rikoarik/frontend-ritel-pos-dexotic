import { useEffect, useId } from 'react'
import { useModalFocus } from '../../design/useModalFocus'
import { customerAccountCopy as copy } from '../../copy/customerAccount'
import { Button } from '../ui'

export function CancelOrderDialog({ orderId, onDismiss, onConfirm }: Readonly<{
  orderId: string
  onDismiss: () => void
  onConfirm: () => void
}>) {
  const titleId = useId()
  const descriptionId = useId()
  const ref = useModalFocus<HTMLDialogElement>(onDismiss)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (typeof dialog.showModal === 'function') dialog.showModal()
    else dialog.setAttribute('open', '')
    dialog.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true })
    return () => {
      if (typeof dialog.close === 'function' && dialog.open) dialog.close()
      else dialog.removeAttribute('open')
    }
  }, [ref])

  return <dialog ref={ref} className="feature-dialog customer-cancel-dialog" aria-labelledby={titleId} aria-describedby={descriptionId} onCancel={event => { event.preventDefault(); onDismiss() }}>
    <h2 id={titleId}>{copy.cancelConfirmation.title}</h2>
    <p className="customer-code">{orderId}</p>
    <p id={descriptionId}>{copy.cancelConfirmation.description}</p>
    <div className="customer-action">
      <Button onClick={onDismiss}>{copy.cancelConfirmation.dismiss}</Button>
      <Button variant="destructive" onClick={onConfirm}>{copy.cancelConfirmation.confirm}</Button>
    </div>
  </dialog>
}
