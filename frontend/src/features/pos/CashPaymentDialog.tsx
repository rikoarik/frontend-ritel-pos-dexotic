import { RotateCcw, WifiOff, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { useModalFocus } from '../../design/useModalFocus'
import { ApiError } from '../../application/contracts'
import { commonCopy } from '../../copy/common'
import { posCopy } from '../../copy/pos'
import { Badge, Button, Notice, rupiah } from '../ui'
import { FIXED_CASH_DENOMS, integerInputText, parseNonNegativeInt } from './presentation'

export function CashPaymentDialog({
  totalAmount,
  itemUnits,
  customerName,
  idempotencyKey,
  onSubmitPayment,
  onCheckStatus,
  onClose,
}: Readonly<{
  totalAmount: number
  itemUnits: number
  customerName: string
  idempotencyKey: string
  onSubmitPayment: (cashTendered: number, simulateNetworkDrop: boolean) => void
  onCheckStatus: () => boolean
  onClose: () => void
}>) {
  const [cashText, setCashText] = useState(String(totalAmount))
  const [simulateDrop, setSimulateDrop] = useState(false)
  const [error, setError] = useState('')
  const [networkUncertain, setNetworkUncertain] = useState(false)
  const [statusFeedback, setStatusFeedback] = useState('')
  const modalRef = useModalFocus<HTMLElement>(networkUncertain ? undefined : onClose)
  useEffect(() => {
    const modal = modalRef.current
    if (modal && !modal.contains(document.activeElement)) modal.focus({ preventScroll: true })
  }, [networkUncertain, modalRef])

  const parsedCash = parseNonNegativeInt(cashText) ?? 0
  const changeAmount = parsedCash - totalAmount
  const isSufficient = parsedCash >= totalAmount

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (networkUncertain) return
    setError('')
    setStatusFeedback('')
    if (!isSufficient) {
      setError(posCopy.paymentDialog.shortfallNotice(rupiah(totalAmount - parsedCash)))
      return
    }
    try {
      onSubmitPayment(parsedCash, simulateDrop)
    } catch (cause) {
      if (cause instanceof ApiError && cause.code === 'NETWORK_UNCERTAIN') {
        setNetworkUncertain(true)
        return
      }
      if (cause instanceof ApiError) {
        setError(cause.message)
        return
      }
      throw cause
    }
  }

  function handleCheckStatus() {
    setStatusFeedback('')
    const recovered = onCheckStatus()
    if (!recovered) {
      setNetworkUncertain(false)
      setStatusFeedback(posCopy.paymentDialog.recoveryNotRecorded)
    }
  }

  return (
    <div
      className="pos-modal-backdrop"
      role="presentation"
      onClick={() => {
        if (!networkUncertain) onClose()
      }}
    >
      <section
        ref={modalRef}
        className="pos-modal-panel"
        role="dialog"
        tabIndex={-1}
        aria-modal="true"
        aria-label={networkUncertain ? posCopy.paymentDialog.recoveryTitle : posCopy.paymentDialog.title}
        onClick={(event) => event.stopPropagation()}
      >
        {networkUncertain ? (
          <>
            <header className="pos-modal-head">
              <div className="feature-toolbar">
                <WifiOff size={18} strokeWidth={1.5} aria-hidden="true" />
                <h2>{posCopy.paymentDialog.recoveryTitle}</h2>
              </div>
              <Badge tone="danger">{posCopy.paymentDialog.recoveryBadge}</Badge>
            </header>

            <Notice tone="error">{posCopy.paymentDialog.recoveryWarning}</Notice>

            <div className="pos-select-card">
              <strong>{posCopy.paymentDialog.recoverySnapshotTitle}</strong>
              <div className="pos-recon-row">
                <span>{posCopy.paymentDialog.customerLabel}</span>
                <strong>{customerName}</strong>
              </div>
              <div className="pos-recon-row">
                <span>{posCopy.paymentDialog.totalBillLabel}</span>
                <strong>{rupiah(totalAmount)}</strong>
              </div>
              <div className="pos-recon-row pos-recon-row--total">
                <span>{posCopy.paymentDialog.recoveryCashLabel}</span>
                <strong>{rupiah(parsedCash)}</strong>
              </div>
            </div>

            <div className="feature-actions">
              <Button disabled>{posCopy.paymentDialog.recoveryRetryLockedCta}</Button>
              <Button primary onClick={handleCheckStatus}>
                <RotateCcw size={15} strokeWidth={1.5} aria-hidden="true" />
                <span>{posCopy.paymentDialog.recoveryCheckStatusCta}</span>
              </Button>
            </div>
          </>
        ) : (
          <>
            <header className="pos-modal-head">
              <h2>{posCopy.paymentDialog.title}</h2>
              <Button variant="ghost" aria-label={posCopy.paymentDialog.closeAria} onClick={onClose}>
                <X size={18} strokeWidth={1.5} aria-hidden="true" />
              </Button>
            </header>

            <div className="feature-record">
              <span>
                {posCopy.paymentDialog.customerLabel}: <strong>{customerName}</strong> ({posCopy.cart.itemCount(itemUnits)})
              </span>
              <strong className="rp-numeric">{rupiah(totalAmount)}</strong>
            </div>

            <form className="feature-stack" onSubmit={handleFormSubmit} data-checkout-key={idempotencyKey}>
              <label className="rp-field">
                {posCopy.paymentDialog.cashTenderedLabel}
                <input
                  className="feature-input rp-numeric"
                  type="number"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  value={cashText}
                  placeholder={posCopy.paymentDialog.cashTenderedPlaceholder}
                  onChange={(event) => setCashText(integerInputText(event.currentTarget))}
                  autoFocus data-rp-autofocus
                />
              </label>

              <div className="pos-quick-cash" role="group" aria-label={posCopy.paymentDialog.quickCashAria}>
                <button type="button" className="pos-quick-cash-btn" onClick={() => setCashText(String(totalAmount))}>
                  {posCopy.paymentDialog.exactCashLabel}
                </button>
                <button
                  type="button"
                  className="pos-quick-cash-btn"
                  onClick={() => setCashText(String(totalAmount + 10_000))}
                >
                  {posCopy.paymentDialog.plusTenThousandLabel}
                </button>
                {FIXED_CASH_DENOMS.map((denom) => (
                  <button
                    key={denom}
                    type="button"
                    className="pos-quick-cash-btn"
                    onClick={() => setCashText(String(denom))}
                  >
                    {rupiah(denom)}
                  </button>
                ))}
              </div>

              {isSufficient ? (
                <div className="pos-change-box" role="status">
                  <span>{posCopy.paymentDialog.changeLabel}</span>
                  <strong className="pos-change-amount"><span key={changeAmount} className="rp-value-feedback">{rupiah(changeAmount)}</span></strong>
                </div>
              ) : (
                <Notice tone="warning">{posCopy.paymentDialog.shortfallNotice(rupiah(totalAmount - parsedCash))}</Notice>
              )}

              <label className="pos-check-row">
                <input
                  type="checkbox"
                  checked={simulateDrop}
                  onChange={(event) => setSimulateDrop(event.currentTarget.checked)}
                />
                <span>{posCopy.paymentDialog.simulateDropLabel}</span>
              </label>

              <small className="feature-muted">{posCopy.paymentDialog.singleSubmitNote}</small>

              {statusFeedback && <Notice key={statusFeedback} tone="info"><span role="status">{statusFeedback}</span></Notice>}
              {error && <Notice key={error} tone="error">{error}</Notice>}

              <div className="feature-actions">
                <Button type="submit" primary disabled={!isSufficient}>
                  {posCopy.paymentDialog.submitCta}
                </Button>
                <Button onClick={onClose}>{commonCopy.actions.cancel}</Button>
              </div>
            </form>
          </>
        )}
      </section>
    </div>
  )
}

