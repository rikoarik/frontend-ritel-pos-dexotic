import { useState } from 'react'
import { type PosData, type StoreScope } from '../../application/contracts'
import { posCopy } from '../../copy/pos'
import { Badge, Button, LinkButton, Notice, Page, Panel, rupiah, workspace } from '../ui'
import { POSShiftTopBar } from './PosShiftTopBar'
import { integerInputText, parseNonNegativeInt } from './presentation'

export function ShiftSummaryScreen({
  data,
  scope,
}: Readonly<{
  data: PosData
  scope: StoreScope
}>) {
  const shift = data.activeShift
  const [countedText, setCountedText] = useState(shift ? String(shift.expectedCash) : '0')
  const [varianceReason, setVarianceReason] = useState('')

  if (!shift) {
    return (
      <div className="pos-page">
        <POSShiftTopBar data={data} scope={scope} activeMode="other" />
        <Page title={posCopy.shiftSummary.title} description={posCopy.shiftSummary.description}>
          <Notice tone="warning">{posCopy.shiftSummary.noActiveShiftNotice}</Notice>
          <div className="feature-actions">
            <LinkButton to={workspace(scope.storeId, 'pos/shift/open')} primary>
              {posCopy.topBar.openShiftCta}
            </LinkButton>
            <LinkButton to={workspace(scope.storeId, 'pos/sales')}>{posCopy.topBar.historyLink}</LinkButton>
          </div>
        </Page>
      </div>
    )
  }

  const countedCash = parseNonNegativeInt(countedText) ?? 0
  const variance = countedCash - shift.expectedCash

  return (
    <div className="pos-page">
      <POSShiftTopBar data={data} scope={scope} activeMode="other" />

      <Page
        title={posCopy.shiftSummary.title}
        description={posCopy.shiftSummary.description}
        actions={
          <div className="feature-actions">
            <LinkButton to={workspace(scope.storeId, 'pos/sales')}>{posCopy.topBar.historyLink}</LinkButton>
            <LinkButton to={workspace(scope.storeId, 'pos')} primary>
              {posCopy.shiftOpen.openTerminalCta}
            </LinkButton>
          </div>
        }
      >
        <div className="feature-split">
          <Panel title={posCopy.shiftSummary.reconciliationTitle}>
            <div className="feature-record">
              <strong>
                {posCopy.topBar.shiftLabel(shift.id)} · {shift.cashierName}
              </strong>
              <span className="feature-muted">{shift.openedAt}</span>
            </div>

            <div className="pos-recon-list">
              <div className="pos-recon-row">
                <span>{posCopy.shiftSummary.openingCashLabel}</span>
                <strong>{rupiah(shift.openingCash)}</strong>
              </div>
              <div className="pos-recon-row">
                <span>{posCopy.shiftSummary.directSalesLabel(shift.directSalesCount)}</span>
                <strong>{rupiah(shift.directSalesTotal)}</strong>
              </div>
              <div className="pos-recon-row">
                <span>{posCopy.shiftSummary.pickupSalesLabel(shift.pickupSalesCount)}</span>
                <strong>{rupiah(shift.pickupSalesTotal)}</strong>
              </div>
              <div className="pos-recon-row pos-recon-row--total">
                <span>{posCopy.shiftSummary.expectedCashLabel}</span>
                <strong>{rupiah(shift.expectedCash)}</strong>
              </div>
            </div>

            <Notice tone="info">
              {posCopy.shiftSummary.unpaidExclusionNotice(data.unpaidOrdersCount, rupiah(data.unpaidOrdersTotal))}
            </Notice>
          </Panel>

          <Panel title={posCopy.shiftSummary.closeSectionTitle}>
            {data.holdDrafts.length > 0 && (
              <Notice tone="warning">{posCopy.shiftSummary.activeDraftsWarning(data.holdDrafts.length)}</Notice>
            )}

            <label className="rp-field">
              {posCopy.shiftSummary.countedCashLabel}
              <input
                className="feature-input rp-numeric"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                value={countedText}
                placeholder={posCopy.shiftSummary.countedCashPlaceholder}
                onChange={(event) => setCountedText(integerInputText(event.currentTarget))}
              />
            </label>

            <div className="feature-record">
              <span>{posCopy.shiftSummary.varianceLabel}</span>
              {variance === 0 ? (
                <Badge tone="success">{posCopy.shiftSummary.varianceMatch}</Badge>
              ) : variance < 0 ? (
                <Badge tone="danger">{posCopy.shiftSummary.varianceShort(rupiah(Math.abs(variance)))}</Badge>
              ) : (
                <Badge tone="warning">{posCopy.shiftSummary.varianceOver(rupiah(variance))}</Badge>
              )}
            </div>

            {variance !== 0 && (
              <div className="feature-stack">
                <label className="rp-field">
                  {posCopy.shiftSummary.varianceReasonLabel}
                  <textarea
                    className="feature-input"
                    value={varianceReason}
                    placeholder={posCopy.shiftSummary.varianceReasonPlaceholder}
                    aria-invalid={varianceReason.trim().length === 0 ? 'true' : undefined}
                    onChange={(event) => setVarianceReason(event.currentTarget.value)}
                  />
                </label>
                {varianceReason.trim().length === 0 && (
                  <small className="feature-muted">{posCopy.shiftSummary.varianceReasonRequired}</small>
                )}
              </div>
            )}

            <Notice tone="warning">{posCopy.shiftSummary.policyLockNotice}</Notice>

            <Button primary disabled>
              {posCopy.shiftSummary.closeShiftLockedCta}
            </Button>
          </Panel>
        </div>
      </Page>
    </div>
  )
}

