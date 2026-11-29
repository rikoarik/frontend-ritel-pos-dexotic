import { Check, Lock, X } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { type OnlineOrder } from '../../application/contracts'
import { commonCopy } from '../../copy/common'
import { ordersCopy } from '../../copy/orders'
import { Badge, Button, LinkButton, Notice, number, Page, Panel, Select, workspace } from '../ui'
import { Breadcrumb, orderPath, PaymentPill, StatusPill, type OrdersContext } from './presentation'

export function OrderPrepare(ctx: OrdersContext & { order: OnlineOrder }) {
  const { order, api, session, scope, refresh } = ctx
  const navigate = useNavigate()
  const scopeId = scope.storeId
  const readyDialog = useRef<HTMLDialogElement>(null)
  const readyTrigger = useRef<HTMLButtonElement>(null)

  const [shortageResolved, setShortageResolved] = useState(!order.shortageSku)
  const [checkedIds, setCheckedIds] = useState<ReadonlySet<string>>(() => {
    const initial = new Set<string>()
    for (const item of order.items) {
      if (order.shortageSku && item.sku !== order.shortageSku) {
        initial.add(item.productId)
      }
    }
    return initial
  })
  const [prepNote, setPrepNote] = useState('')
  const [locker, setLocker] = useState<string>(ordersCopy.prepare.lockerOptions[0])
  const [error, setError] = useState('')

  const canFulfill = session.role === 'operations' || session.role === 'admin'
  const verifiedCount = order.items.filter((item) => checkedIds.has(item.productId)).length
  const totalCount = order.items.length
  const hasActiveShortage = Boolean(order.shortageSku && !shortageResolved)
  const allVerified = verifiedCount === totalCount && !hasActiveShortage
  const progressPercent = totalCount > 0 ? Math.round((verifiedCount / totalCount) * 100) : 0

  function toggleItem(productId: string, isShortage: boolean) {
    if (isShortage) return
    setCheckedIds((prev) => {
      const next = new Set(prev)
      if (next.has(productId)) next.delete(productId)
      else next.add(productId)
      return next
    })
  }

  function resolveShortage(productId: string) {
    setShortageResolved(true)
    setCheckedIds((prev) => {
      const next = new Set(prev)
      next.add(productId)
      return next
    })
  }

  function openReadyDialog() {
    if (!allVerified) return
    setError('')
    readyDialog.current?.showModal()
  }

  function closeReadyDialog() {
    readyDialog.current?.close()
    readyTrigger.current?.focus()
  }

  function confirmReady(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    try {
      api.markOrderReady(session, scope, { orderId: order.id, locker })
      readyDialog.current?.close()
      refresh()
      navigate(orderPath(scopeId, order.id))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : ordersCopy.errors.actionFailed)
    }
  }

  if (order.status !== 'PREPARING') {
    return (
      <Page title={ordersCopy.prepare.title(order.id)}>
        <Breadcrumb
          items={[
            { label: ordersCopy.breadcrumbRoot, to: workspace(scopeId, 'orders') },
            { label: order.id, to: orderPath(scopeId, order.id) },
            { label: ordersCopy.prepare.breadcrumbCurrent },
          ]}
        />
        <Notice tone="warning">{ordersCopy.prepare.invalidStatusNotice}</Notice>
        <div>
          <LinkButton to={orderPath(scopeId, order.id)}>{ordersCopy.prepare.backToDetailAction}</LinkButton>
        </div>
      </Page>
    )
  }

  const shortageItem = hasActiveShortage ? order.items.find((item) => item.sku === order.shortageSku) : undefined

  return (
    <Page
      title={ordersCopy.prepare.title(order.id)}
      description={ordersCopy.prepare.description(order.customerName)}
      actions={
        <>
          <StatusPill status={order.status} />
          <PaymentPill status={order.paymentStatus} />
        </>
      }
    >
      <Breadcrumb
        items={[
          { label: ordersCopy.breadcrumbRoot, to: workspace(scopeId, 'orders') },
          { label: order.id, to: orderPath(scopeId, order.id) },
          { label: ordersCopy.prepare.breadcrumbCurrent },
        ]}
      />

      <Notice tone="info">{ordersCopy.prepare.nonDeductionNotice}</Notice>

      {shortageItem && (
        <Notice tone="error">
          <strong>{ordersCopy.prepare.shortageBannerTitle}</strong>
          <p>
            {ordersCopy.prepare.shortageBannerBody(
              shortageItem.name,
              number(order.shortageAvailable ?? 0),
              number(shortageItem.qty),
              shortageItem.unit,
            )}
          </p>
        </Notice>
      )}

      <Panel
        title={ordersCopy.prepare.checklistPanelTitle}
        description={ordersCopy.prepare.checklistPanelDescription}
      >
        <div className="orders-progress-wrap">
          <div className="orders-toolbar-meta">
            <strong>{ordersCopy.prepare.progressLabel(number(verifiedCount), number(totalCount))}</strong>
            <span className="orders-code" role="status"><span key={progressPercent} className="rp-value-feedback">{progressPercent}%</span></span>
          </div>
          <div className="orders-progress-track" aria-hidden="true">
            <div className="orders-progress-fill" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>

        <div className="orders-checklist">
          {order.items.map((item) => {
            const isShortage = Boolean(hasActiveShortage && item.sku === order.shortageSku)
            const isChecked = checkedIds.has(item.productId)
            const itemClass = isShortage
              ? 'orders-check-item orders-check-item--shortage'
              : isChecked
                ? 'orders-check-item orders-check-item--done'
                : 'orders-check-item'

            return (
              <div key={item.productId} className={itemClass}>
                <div className="orders-check-control">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={isChecked}
                    aria-label={ordersCopy.prepare.checkItemAria(item.name)}
                    disabled={isShortage || !canFulfill}
                    className="orders-check-box"
                    onClick={() => toggleItem(item.productId, isShortage)}
                  >
                    {isChecked && <Check size={18} strokeWidth={2} aria-hidden="true" />}
                  </button>
                  <div className="orders-check-info">
                    <strong>{item.name}</strong>
                    <small className="orders-code">
                      {item.sku} · {ordersCopy.detail.itemQty(number(item.qty), item.unit)}
                    </small>
                  </div>
                </div>

                <div className="orders-check-actions">
                  {isShortage ? (
                    <>
                      <Badge tone="danger">
                        {ordersCopy.prepare.itemShortageBadge(number(order.shortageAvailable ?? 0), number(item.qty))}
                      </Badge>
                      {canFulfill && (
                        <Button onClick={() => resolveShortage(item.productId)}>
                          {ordersCopy.prepare.reverifyShelfAction}
                        </Button>
                      )}
                    </>
                  ) : isChecked ? (
                    <Badge tone="success">{ordersCopy.prepare.itemVerifiedBadge}</Badge>
                  ) : (
                    <Badge tone="neutral">{ordersCopy.prepare.itemPendingBadge}</Badge>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        <div className="feature-form">
          <label>
            {ordersCopy.prepare.noteLabel}
            <textarea
              className="feature-input"
              value={prepNote}
              placeholder={ordersCopy.prepare.notePlaceholder}
              onChange={(event) => setPrepNote(event.currentTarget.value)}
            />
          </label>
        </div>

        {!allVerified && <p className="feature-muted">{ordersCopy.prepare.markReadyLockedHint}</p>}

        <div className="orders-sticky-bar">
          <div className="feature-actions">
            <LinkButton to={orderPath(scopeId, order.id)}>{ordersCopy.prepare.backToDetailAction}</LinkButton>
            <Button disabled title={ordersCopy.detail.postPrepareCancelPolicyBody}>
              <Lock size={14} strokeWidth={1.5} aria-hidden="true" />
              {ordersCopy.detail.cancelOrderAction}
            </Button>
          </div>
          <button
            ref={readyTrigger}
            type="button"
            className="feature-button feature-button--primary"
            disabled={!allVerified || !canFulfill}
            onClick={openReadyDialog}
          >
            {ordersCopy.prepare.markReadyAction}
          </button>
        </div>
      </Panel>

      <dialog ref={readyDialog} className="feature-dialog" aria-labelledby="orders-ready-dialog-title">
        <div className="feature-heading">
          <div>
            <h2 id="orders-ready-dialog-title">{ordersCopy.prepare.readyDialogTitle}</h2>
            <p>{ordersCopy.prepare.readyDialogDescription(order.id, order.customerName)}</p>
          </div>
          <button
            type="button"
            className="orders-close-btn"
            aria-label={commonCopy.actions.close}
            onClick={closeReadyDialog}
          >
            <X size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <form className="feature-form" onSubmit={confirmReady}>
          <label>
            {ordersCopy.prepare.lockerSelectLabel}
            <Select
              className="feature-input"
              aria-label={ordersCopy.prepare.lockerSelectLabel}
              value={locker}
              options={ordersCopy.prepare.lockerOptions.map((option) => ({
                value: option,
                label: option,
              }))}
              onChange={setLocker}
            />
          </label>

          <Notice tone="info">
            <strong>{ordersCopy.prepare.readyDialogNoticeTitle}</strong>
            <p>{ordersCopy.prepare.readyDialogNoticeBody}</p>
          </Notice>

          {error && <Notice tone="error">{error}</Notice>}

          <div className="orders-dialog-actions">
            <Button onClick={closeReadyDialog}>{commonCopy.actions.cancel}</Button>
            <Button type="submit" primary>
              {ordersCopy.prepare.readyDialogConfirmAction}
            </Button>
          </div>
        </form>
      </dialog>
    </Page>
  )
}

