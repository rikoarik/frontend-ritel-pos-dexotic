import { useMemo, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ApiError,
  type CandidateApi,
  type OnlineOrder,
  type PosData,
  type Session,
  type StoreScope,
} from '../../application/contracts'
import { posCopy } from '../../copy/pos'
import { Badge, Button, LinkButton, Notice, Page, Panel, Table, rupiah, workspace } from '../ui'
import { POSShiftTopBar } from './PosShiftTopBar'
import { FIXED_CASH_DENOMS, makeIdempotencyKey, parseNonNegativeInt } from './presentation'

export function PickupSettlementScreen({
  data,
  session,
  scope,
  api,
  initialOrderId,
  onRefresh,
}: Readonly<{
  data: PosData
  session: Session
  scope: StoreScope
  api: CandidateApi
  initialOrderId?: string
  onRefresh: () => void
}>) {
  const navigate = useNavigate()
  const initialOrder = useMemo(() => {
    if (!initialOrderId) return null
    return (
      data.pickupLookupOrders.find(
        (order) => order.id === initialOrderId || order.pickupCode === initialOrderId,
      ) ?? null
    )
  }, [data.pickupLookupOrders, initialOrderId])

  const [codeInput, setCodeInput] = useState(initialOrder?.pickupCode ?? '')
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(
    initialOrder?.status === 'READY' ? initialOrder.id : null,
  )
  const [lookupFeedback, setLookupFeedback] = useState<{
    tone: 'warning' | 'error'
    message: string
    receiptId?: string
  } | null>(null)
  const [checkedIdentity, setCheckedIdentity] = useState(false)
  const [checkedItems, setCheckedItems] = useState(false)
  const [cashText, setCashText] = useState(initialOrder ? String(initialOrder.totalAmount) : '')
  const [settleError, setSettleError] = useState('')
  const [settlementKey, setSettlementKey] = useState(() => makeIdempotencyKey('pickup'))

  const selectedOrder: OnlineOrder | null = useMemo(
    () => data.readyOrders.find((order) => order.id === selectedOrderId) ?? null,
    [data.readyOrders, selectedOrderId],
  )

  function selectReadyOrder(order: OnlineOrder) {
    setSelectedOrderId(order.id)
    setCodeInput(order.pickupCode ?? order.id)
    setLookupFeedback(null)
    setCheckedIdentity(false)
    setCheckedItems(false)
    setCashText(String(order.totalAmount))
    setSettleError('')
    setSettlementKey(makeIdempotencyKey(`pickup-${order.id}`))
  }

  function handleLookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const raw = codeInput.trim()
    if (!raw) return
    const normalized = raw.toUpperCase()
    setSettleError('')

    const matched = data.pickupLookupOrders.find(
      (order) =>
        (order.pickupCode ?? '').toUpperCase() === normalized || order.id.toUpperCase() === normalized,
    )

    if (!matched) {
      setSelectedOrderId(null)
      setLookupFeedback({ tone: 'error', message: posCopy.pickup.notFoundNotice(raw) })
      return
    }
    if (matched.status === 'COMPLETED' || matched.paymentStatus === 'Lunas') {
      setSelectedOrderId(null)
      setLookupFeedback({
        tone: 'warning',
        message: posCopy.pickup.alreadySettledNotice(matched.id, matched.receiptId),
        receiptId: matched.receiptId,
      })
      return
    }
    if (matched.status === 'EXPIRED') {
      setSelectedOrderId(null)
      setLookupFeedback({ tone: 'error', message: posCopy.pickup.expiredNotice(matched.id) })
      return
    }
    if (matched.status !== 'READY') {
      setSelectedOrderId(null)
      setLookupFeedback({ tone: 'warning', message: posCopy.pickup.notReadyNotice(matched.id) })
      return
    }
    selectReadyOrder(matched)
  }

  const parsedCash = parseNonNegativeInt(cashText) ?? 0
  const isCashSufficient = selectedOrder ? parsedCash >= selectedOrder.totalAmount : false
  const canSettle =
    Boolean(data.activeShift) && Boolean(selectedOrder) && checkedIdentity && checkedItems && isCashSufficient

  function handleSettle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedOrder || !canSettle) return
    setSettleError('')
    try {
      const sale = api.settlePickupOrder(session, scope, {
        orderId: selectedOrder.id,
        idempotencyKey: settlementKey,
        cashTendered: parsedCash,
      })
      onRefresh()
      navigate(workspace(scope.storeId, `pos/sales/${sale.id}/success`))
    } catch (cause) {
      if (!(cause instanceof ApiError)) throw cause
      setSettleError(cause.message)
    }
  }

  return (
    <div className="pos-page">
      <POSShiftTopBar data={data} scope={scope} activeMode="pickup" />

      <Page title={posCopy.pickup.title} description={posCopy.pickup.description}>
        {!data.activeShift && <Notice tone="warning">{posCopy.pickup.noShiftLock}</Notice>}

        <div className="feature-split">
          <div className="feature-stack">
            <Panel title={posCopy.pickup.lookupTitle}>
              <form className="feature-toolbar" onSubmit={handleLookup}>
                <input
                  className="feature-input feature-search rp-mono"
                  aria-label={posCopy.pickup.lookupLabel}
                  placeholder={posCopy.pickup.lookupPlaceholder}
                  value={codeInput}
                  onChange={(event) => setCodeInput(event.currentTarget.value)}
                />
                <Button type="submit" primary>
                  {posCopy.pickup.lookupCta}
                </Button>
              </form>

              <div>
                <small className="feature-muted">{posCopy.pickup.readyQueueTitle}</small>
                <div className="pos-chips">
                  {data.readyOrders.length ? (
                    data.readyOrders.map((order) => (
                      <button
                        key={order.id}
                        type="button"
                        className="pos-chip"
                        aria-pressed={selectedOrder?.id === order.id}
                        onClick={() => selectReadyOrder(order)}
                      >
                        {order.pickupCode ?? order.id} · {order.customerName}
                        {order.locker ? ` · ${order.locker}` : ''}
                      </button>
                    ))
                  ) : (
                    <p className="feature-empty">{posCopy.pickup.noReadyOrders}</p>
                  )}
                </div>
              </div>

              {lookupFeedback && (
                <Notice tone={lookupFeedback.tone}>
                  <div className="feature-toolbar">
                    <span>{lookupFeedback.message}</span>
                    {lookupFeedback.receiptId && (
                      <LinkButton to={workspace(scope.storeId, `pos/sales/${lookupFeedback.receiptId}`)}>
                        {posCopy.pickup.viewReceiptLink}
                      </LinkButton>
                    )}
                  </div>
                </Notice>
              )}
            </Panel>

            {selectedOrder ? (
              <Panel
                title={posCopy.pickup.snapshotTitle}
                actions={
                  <div className="feature-actions">
                    <Badge tone="info">{posCopy.pickup.statusReadyBadge}</Badge>
                    <Badge tone="warning">{posCopy.pickup.statusUnpaidBadge}</Badge>
                  </div>
                }
              >
                <div className="feature-record">
                  <div>
                    <strong className="rp-mono">
                      {selectedOrder.id} · {selectedOrder.pickupCode}
                    </strong>
                    <div className="feature-muted">
                      {selectedOrder.customerName} ({selectedOrder.customerPhoneMasked})
                    </div>
                  </div>
                  <div className="feature-muted">
                    {selectedOrder.locker && (
                      <div>
                        {posCopy.pickup.lockerLabel}: <strong>{selectedOrder.locker}</strong>
                      </div>
                    )}
                    {selectedOrder.pickupDeadline && (
                      <div>
                        {posCopy.pickup.deadlineLabel}: {selectedOrder.pickupDeadline}
                      </div>
                    )}
                  </div>
                </div>

                <Table
                  columns={posCopy.success.itemColumns}
                  rows={selectedOrder.items.map((item) => ({
                    id: `${selectedOrder.id}-${item.productId}`,
                    cells: [
                      item.name,
                      `${item.qty} ${item.unit}`,
                      rupiah(item.unitPrice),
                      <strong>{rupiah(item.subtotal)}</strong>,
                    ],
                  }))}
                />

                <Notice tone="info">{posCopy.pickup.extraItemsNotice}</Notice>

                <div className="feature-stack">
                  <h3>{posCopy.pickup.checklistTitle}</h3>
                  <label className="pos-check-row">
                    <input
                      type="checkbox"
                      checked={checkedIdentity}
                      onChange={(event) => setCheckedIdentity(event.currentTarget.checked)}
                    />
                    <span>{posCopy.pickup.checkIdentityLabel}</span>
                  </label>
                  <label className="pos-check-row">
                    <input
                      type="checkbox"
                      checked={checkedItems}
                      onChange={(event) => setCheckedItems(event.currentTarget.checked)}
                    />
                    <span>{posCopy.pickup.checkItemsLabel}</span>
                  </label>
                </div>
              </Panel>
            ) : (
              <Panel>
                <p className="feature-empty">{posCopy.pickup.selectPrompt}</p>
              </Panel>
            )}
          </div>

          <Panel title={posCopy.pickup.settlementTitle}>
            {selectedOrder ? (
              <form className="feature-stack" onSubmit={handleSettle}>
                <div className="pos-total-row">
                  <span>{posCopy.paymentDialog.totalBillLabel}</span>
                  <strong className="pos-total-amount">{rupiah(selectedOrder.totalAmount)}</strong>
                </div>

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
                    onChange={(event) => {
                      const value = event.currentTarget.valueAsNumber
                      setCashText(Number.isFinite(value) ? String(Math.max(0, Math.trunc(value))) : '')
                    }}
                  />
                </label>

                <div className="pos-quick-cash" role="group" aria-label={posCopy.paymentDialog.quickCashAria}>
                  <button
                    type="button"
                    className="pos-quick-cash-btn"
                    onClick={() => setCashText(String(selectedOrder.totalAmount))}
                  >
                    {posCopy.paymentDialog.exactCashLabel}
                  </button>
                  <button
                    type="button"
                    className="pos-quick-cash-btn"
                    onClick={() => setCashText(String(selectedOrder.totalAmount + 10_000))}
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

                {isCashSufficient ? (
                  <div className="pos-change-box" role="status">
                    <span>{posCopy.paymentDialog.changeLabel}</span>
                    <strong className="pos-change-amount">{rupiah(parsedCash - selectedOrder.totalAmount)}</strong>
                  </div>
                ) : (
                  <Notice tone="warning">
                    {posCopy.paymentDialog.shortfallNotice(rupiah(selectedOrder.totalAmount - parsedCash))}
                  </Notice>
                )}

                {(!checkedIdentity || !checkedItems) && (
                  <small className="feature-muted">{posCopy.pickup.checklistRequiredHint}</small>
                )}

                {settleError && <Notice tone="error">{settleError}</Notice>}

                <Button type="submit" primary disabled={!canSettle}>
                  {posCopy.pickup.settleCta}
                </Button>
              </form>
            ) : (
              <p className="feature-empty">{posCopy.pickup.selectPrompt}</p>
            )}
          </Panel>
        </div>
      </Page>
    </div>
  )
}

