import { Lock } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { type OnlineOrder } from '../../application/contracts'
import { commonCopy } from '../../copy/common'
import { ordersCopy } from '../../copy/orders'
import { Badge, Button, LinkButton, Notice, number, Page, Panel, rupiah, Timeline, workspace } from '../ui'
import { CancelOrderDialog } from './CancelOrderDialog'
import { EscalationDialog } from './EscalationDialog'
import {
  Breadcrumb,
  type OrdersContext,
  PaymentPill,
  posPickupPath,
  posReceiptPath,
  preparePath,
  StatusPill,
  totalUnits,
} from './presentation'

export function OrderDetail(ctx: OrdersContext & { order: OnlineOrder }) {
  const { order, data, api, session, scope, refresh } = ctx
  const navigate = useNavigate()
  const [actionError, setActionError] = useState('')
  const [escalationNote, setEscalationNote] = useState('')
  const scopeId = scope.storeId
  const canFulfill = session.role === 'operations' || session.role === 'admin'
  const canUsePos = session.role === 'cashier' || session.role === 'admin'
  const units = totalUnits(order)

  function handleStartPreparation() {
    setActionError('')
    try {
      api.startOrderPreparation(session, scope, order.id)
      refresh()
      navigate(preparePath(scopeId, order.id))
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : ordersCopy.errors.actionFailed)
    }
  }

  return (
    <Page
      title={ordersCopy.detail.titlePrefix(order.id)}
      description={ordersCopy.detail.subtitle(order.createdAt, data.store.name)}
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
          { label: order.id },
        ]}
      />

      {actionError && <Notice tone="error">{actionError}</Notice>}

      {(order.status === 'NEW' || order.status === 'PREPARING' || order.status === 'READY') && (
        <Notice tone="info">
          <strong>{ordersCopy.detail.reservationBannerTitle}</strong>
          <p>{ordersCopy.detail.reservationBannerBody(number(units))}</p>
        </Notice>
      )}

      {order.status === 'CANCELLED' && (
        <Notice tone="warning">
          <strong>{ordersCopy.detail.cancelledBannerTitle}</strong>
          <p>{ordersCopy.detail.cancelledBannerBody}</p>
        </Notice>
      )}

      {order.status === 'EXPIRED' && (
        <Notice tone="error">
          <strong>{ordersCopy.detail.expiredBannerTitle}</strong>
          <p>{ordersCopy.detail.expiredBannerBody}</p>
        </Notice>
      )}

      {order.status === 'READY' && (
        <section className="orders-pickup-hero">
          <div className="feature-panel-head">
            <div>
              <h2>{ordersCopy.detail.readyHeroTitle}</h2>
              <p>{ordersCopy.detail.readyHeroHint(data.activeShiftId, data.activeShiftCashier)}</p>
            </div>
            {canUsePos ? (
              <LinkButton primary to={posPickupPath(scopeId, order.id)}>
                {ordersCopy.detail.handoverToPosAction}
              </LinkButton>
            ) : (
              <Button primary disabled title={ordersCopy.detail.handoverPosRoleHint}>
                {ordersCopy.detail.handoverToPosAction}
              </Button>
            )}
          </div>
          <div className="orders-pickup-hero-grid">
            <div className="orders-pickup-meta">
              <span>{ordersCopy.detail.readyHeroCodeLabel}</span>
              <span className="orders-pickup-code-display">{order.pickupCode ?? commonCopy.dash}</span>
            </div>
            <div className="orders-pickup-meta">
              <span>{ordersCopy.detail.readyHeroLockerLabel}</span>
              <strong>{order.locker ?? commonCopy.dash}</strong>
            </div>
            <div className="orders-pickup-meta">
              <span>{ordersCopy.detail.fields.totalAmount}</span>
              <strong className="rp-numeric">{rupiah(order.totalAmount)}</strong>
            </div>
          </div>
        </section>
      )}

      <div className="feature-split">
        <div className="feature-stack">
          <Panel title={ordersCopy.detail.customerPanelTitle}>
            <dl className="orders-customer-grid">
              <div className="orders-customer-item">
                <dt>{ordersCopy.detail.fields.customer}</dt>
                <dd>{order.customerName}</dd>
              </div>
              <div className="orders-customer-item">
                <dt>{ordersCopy.detail.fields.phone}</dt>
                <dd>{order.customerPhoneMasked}</dd>
              </div>
              <div className="orders-customer-item">
                <dt>{ordersCopy.detail.fields.memberId}</dt>
                <dd>{order.memberId ? { 'KSU-1048': 'Ajuan KSU-1048 (Menunggu Review)', 'KSU-ANG-0019': 'Anggota KSU-ANG-0019' }[order.memberId] ?? order.memberId : commonCopy.dash}</dd>
              </div>
              <div className="orders-customer-item">
                <dt>{ordersCopy.detail.fields.locker}</dt>
                <dd>{data.store.name}</dd>
              </div>
              <div className="orders-customer-item">
                <dt>{ordersCopy.detail.fields.deadline}</dt>
                <dd>{order.pickupDeadline ?? commonCopy.dash}</dd>
              </div>
              <div className="orders-customer-item">
                <dt>{ordersCopy.detail.fields.paymentStatus}</dt>
                <dd>Tunai di Kasir ({order.paymentStatus})</dd>
              </div>
            </dl>
          </Panel>

          <Panel
            title={ordersCopy.detail.itemsPanelTitle}
            description={ordersCopy.detail.itemsPanelDescription}
            actions={<Badge tone="success">Reservasi Aktif · {number(units)} unit</Badge>}
          >
            <div className="orders-detail-items">
              {order.items.map((item) => (
                <article key={item.productId} className="orders-detail-item">
                  <div>
                    <strong>{item.name}</strong>
                    <span>SKU: {item.sku} · {rupiah(item.unitPrice)} × {number(item.qty)} {item.unit}</span>
                  </div>
                  <div>
                    <strong>{rupiah(item.subtotal)}</strong>
                    <span className="orders-detail-item-note">Reservasi {number(item.qty)} {item.unit} · Di rak {number(item.qty)}, bebas 0</span>
                  </div>
                </article>
              ))}
            </div>
            <div className="orders-total-bar">
              <span>{ordersCopy.detail.totalRowLabel} ({number(order.items.length)} jenis produk, {number(units)} unit)</span>
              <strong>{rupiah(order.totalAmount)}</strong>
            </div>
          </Panel>

          {order.status === 'NEW' && (
            <Panel title={ordersCopy.detail.rulesPanelTitle}>
              <ul className="orders-rules">
                <li>{ordersCopy.detail.rulesBulletOne}</li>
                <li>{ordersCopy.detail.rulesBulletTwo}</li>
              </ul>
            </Panel>
          )}
        </div>

        <div className="feature-stack">
          <Panel title={ordersCopy.detail.actionsPanelTitle}>
            {order.status === 'NEW' && (
              <div className="feature-stack">
                {canFulfill ? (
                  <div className="feature-actions">
                    <Button primary onClick={handleStartPreparation}>
                      {ordersCopy.detail.acceptAndPrepareAction}
                    </Button>
                    <CancelOrderDialog {...ctx} order={order} />
                  </div>
                ) : (
                  <Notice>{ordersCopy.detail.operationsOnlyNotice}</Notice>
                )}
              </div>
            )}

            {order.status === 'PREPARING' && (
              <div className="feature-stack">
                <div className="feature-actions">
                  {canFulfill && (
                    <LinkButton primary to={preparePath(scopeId, order.id)}>
                      {ordersCopy.detail.continuePrepareAction}
                    </LinkButton>
                  )}
                  <Button disabled title={ordersCopy.detail.postPrepareCancelPolicyBody}>
                    <Lock size={14} strokeWidth={1.5} aria-hidden="true" />
                    {ordersCopy.detail.cancelOrderAction}
                  </Button>
                </div>
                <Notice tone="warning">
                  <strong>{ordersCopy.detail.postPrepareCancelPolicyTitle}</strong>
                  <p>{ordersCopy.detail.postPrepareCancelPolicyBody}</p>
                </Notice>
              </div>
            )}

            {order.status === 'READY' && (
              <div className="feature-stack">
                <div className="feature-actions">
                  {canUsePos ? (
                    <LinkButton primary to={posPickupPath(scopeId, order.id)}>
                      {ordersCopy.detail.handoverToPosAction}
                    </LinkButton>
                  ) : (
                    <Button primary disabled title={ordersCopy.detail.handoverPosRoleHint}>
                      {ordersCopy.detail.handoverToPosAction}
                    </Button>
                  )}
                  <Button disabled title={ordersCopy.detail.postPrepareCancelPolicyBody}>
                    <Lock size={14} strokeWidth={1.5} aria-hidden="true" />
                    {ordersCopy.detail.cancelOrderAction}
                  </Button>
                </div>
                <Notice tone="info">
                  <strong>{ordersCopy.detail.addonNoticeTitle}</strong>
                  <p>{ordersCopy.detail.addonNoticeBody}</p>
                </Notice>
                <Notice tone="warning">
                  <strong>{ordersCopy.detail.postPrepareCancelPolicyTitle}</strong>
                  <p>{ordersCopy.detail.postPrepareCancelPolicyBody}</p>
                </Notice>
              </div>
            )}

            {order.status === 'COMPLETED' && (
              <div className="feature-stack">
                <Notice tone="info">
                  <strong>{ordersCopy.detail.completedReceiptTitle}</strong>
                  <p>{ordersCopy.detail.completedReceiptBody(order.receiptId ?? commonCopy.dash, rupiah(order.totalAmount))}</p>
                </Notice>
                <div className="feature-actions">
                  {order.receiptId && canUsePos && (
                    <LinkButton primary to={posReceiptPath(scopeId, order.receiptId)}>
                      {ordersCopy.detail.openReceiptAction}
                    </LinkButton>
                  )}
                  <Button disabled>
                    <Lock size={14} strokeWidth={1.5} aria-hidden="true" />
                    {ordersCopy.detail.lockedCompletedCancelAction}
                  </Button>
                </div>
              </div>
            )}

            {order.status === 'EXPIRED' && (
              <div className="feature-stack">
                <div className="orders-switch-row">
                  <div className="orders-switch-text">
                    <div className="feature-actions">
                      <strong>{ordersCopy.detail.expiredPolicyPanelTitle}</strong>
                      <Badge tone="warning">{ordersCopy.detail.expiredPolicyBadge}</Badge>
                    </div>
                    <p className="feature-muted">{ordersCopy.detail.expiredAutoReleaseHelp}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked="false"
                    aria-label={ordersCopy.detail.expiredAutoReleaseLabel}
                    disabled
                    className="orders-switch-control"
                  >
                    <span className="orders-switch-thumb" aria-hidden="true" />
                  </button>
                </div>
                <Notice tone="warning">
                  <strong>{ordersCopy.detail.expiredManualReviewTitle}</strong>
                  <p>{ordersCopy.detail.expiredManualReviewBody}</p>
                </Notice>
              </div>
            )}

            {order.status === 'CANCELLED' && (
              <div className="feature-actions">
                <LinkButton to={workspace(scopeId, 'orders')}>{ordersCopy.missingBackLabel}</LinkButton>
              </div>
            )}
          </Panel>

          {order.status === 'COMPLETED' && order.complaintId && (
            <Panel title={ordersCopy.detail.complaintCardTitle}>
              <p className="feature-muted">{ordersCopy.detail.complaintCardBody(order.complaintId)}</p>
              {escalationNote && (
                <Notice tone="info">{ordersCopy.detail.escalationSavedNotice(order.complaintId, escalationNote)}</Notice>
              )}
              <div className="feature-actions">
                <EscalationDialog
                  order={order}
                  complaintId={order.complaintId}
                  onSaved={(savedNote) => setEscalationNote(savedNote)}
                />
              </div>
            </Panel>
          )}

          <Panel title={ordersCopy.detail.timelinePanelTitle}>
            <Timeline
              items={order.timeline.map((entry) => ({
                id: entry.id,
                title: entry.title,
                description: entry.detail,
                time: entry.time,
              }))}
            />
          </Panel>
        </div>
      </div>
    </Page>
  )
}

