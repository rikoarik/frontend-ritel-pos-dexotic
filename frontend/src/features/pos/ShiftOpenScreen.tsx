import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiError, type CandidateApi, type PosData, type Session, type StoreScope } from '../../application/contracts'
import { commonCopy } from '../../copy/common'
import { posCopy } from '../../copy/pos'
import { Button, FormField, LinkButton, Metrics, Notice, Page, Panel, rupiah, workspace } from '../ui'
import { integerInputText, parseNonNegativeInt, QUICK_OPENING_CASH } from './presentation'

export function ShiftOpenScreen({
  data,
  session,
  scope,
  api,
  onRefresh,
}: Readonly<{
  data: PosData
  session: Session
  scope: StoreScope
  api: CandidateApi
  onRefresh: () => void
}>) {
  const navigate = useNavigate()
  const [openingCashText, setOpeningCashText] = useState('300000')
  const [cashTouched, setCashTouched] = useState(false)
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const previousShift = data.closedShifts[0] ?? null
  const cashError = cashTouched && parseNonNegativeInt(openingCashText) === null
    ? posCopy.shiftOpen.invalidOpeningCash
    : undefined

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const parsed = parseNonNegativeInt(openingCashText)
    if (parsed === null) {
      setError(posCopy.shiftOpen.invalidOpeningCash)
      return
    }
    try {
      api.openPosShift(session, scope, { openingCash: parsed, note: note.trim() || undefined })
      onRefresh()
      navigate(workspace(scope.storeId, 'pos'))
    } catch (cause) {
      if (!(cause instanceof ApiError)) throw cause
      setError(cause.message)
    }
  }

  return (
    <Page title={posCopy.shiftOpen.title} description={posCopy.shiftOpen.description}>
      <div className="pos-centered-wrap">
        <Notice tone="info">{posCopy.shiftOpen.policyNotice}</Notice>

        {data.activeShift ? (
          <Panel
            title={posCopy.shiftOpen.activeAlreadyTitle(data.activeShift.id)}
            actions={
              <div className="feature-actions">
                <LinkButton to={workspace(scope.storeId, 'pos/shift')}>{posCopy.topBar.shiftSummaryLink}</LinkButton>
                <LinkButton to={workspace(scope.storeId, 'pos')} primary>
                  {posCopy.shiftOpen.openTerminalCta}
                </LinkButton>
              </div>
            }
          >
            <p>
              {posCopy.shiftOpen.activeAlreadyNotice(data.activeShift.cashierName, data.activeShift.openedAt)}
            </p>
            <Metrics
              items={[
                { label: posCopy.shiftSummary.openingCashLabel, value: rupiah(data.activeShift.openingCash) },
                {
                  label: posCopy.history.metricPaidShift,
                  value: rupiah(data.activeShift.paidTotal),
                  detail: posCopy.history.metricTxCount(data.activeShift.paidCount),
                },
              ]}
            />
          </Panel>
        ) : (
          <Panel title={posCopy.shiftOpen.formTitle}>
            <div className="feature-record">
              <span>{posCopy.shiftOpen.storeLabel}</span>
              <strong>{data.store.name}</strong>
            </div>
            <div className="feature-record">
              <span>{posCopy.shiftOpen.cashierLabel}</span>
              <strong>
                {session.name} · {session.roleLabel}
              </strong>
            </div>

            <form className="feature-form" noValidate onSubmit={handleSubmit}>
              <FormField label={posCopy.shiftOpen.openingCashLabel} error={cashError}>
                {(fieldProps) => (
                  <input
                    {...fieldProps}
                    className="feature-input rp-numeric"
                    type="number"
                    min={0}
                    step={1}
                    inputMode="numeric"
                    value={openingCashText}
                    placeholder={posCopy.shiftOpen.openingCashPlaceholder}
                    onBlur={() => setCashTouched(true)}
                    onChange={(event) => { setOpeningCashText(integerInputText(event.currentTarget)); setError('') }}
                  />
                )}
              </FormField>

              <div className="pos-quick-cash" role="group" aria-label={posCopy.shiftOpen.quickCashAria}>
                {QUICK_OPENING_CASH.map((amount) => (
                  <button
                    key={amount}
                    type="button"
                    className="pos-quick-cash-btn"
                    onClick={() => setOpeningCashText(String(amount))}
                  >
                    {rupiah(amount)}
                  </button>
                ))}
              </div>

              <label>
                {posCopy.shiftOpen.noteLabel}
                <textarea
                  className="feature-input"
                  value={note}
                  placeholder={posCopy.shiftOpen.notePlaceholder}
                  onChange={(event) => setNote(event.currentTarget.value)}
                />
              </label>

              {error && <Notice tone="error">{error}</Notice>}

              <div className="feature-actions">
                <Button type="submit" primary>
                  {posCopy.shiftOpen.submitCta}
                </Button>
                <LinkButton to={workspace(scope.storeId, 'pos')}>{commonCopy.actions.cancel}</LinkButton>
              </div>
            </form>
          </Panel>
        )}

        <Panel title={posCopy.shiftOpen.previousShiftTitle}>
          {previousShift ? (
            <div className="feature-record">
              <span>
                {posCopy.shiftOpen.previousShiftSummary(
                  previousShift.id,
                  previousShift.cashierName,
                  (previousShift.variance ?? 0) === 0
                    ? posCopy.shiftOpen.previousShiftMatch
                    : posCopy.shiftOpen.previousShiftVariance(rupiah(previousShift.variance ?? 0)),
                )}
              </span>
              <LinkButton to={workspace(scope.storeId, `pos/shifts/${previousShift.id}`)}>
                {posCopy.history.viewShiftCta}
              </LinkButton>
            </div>
          ) : (
            <p className="feature-empty">{posCopy.shiftOpen.noPreviousShift}</p>
          )}
        </Panel>
      </div>
    </Page>
  )
}

