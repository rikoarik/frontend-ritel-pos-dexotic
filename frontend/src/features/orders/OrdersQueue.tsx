import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { commonCopy } from '../../copy/common'
import { ordersCopy } from '../../copy/orders'
import {
  Badge,
  Button,
  LinkButton,
  Metrics,
  Notice,
  Page,
  Panel,
  Search,
  Table,
  Tabs,
  number,
  rupiah,
  useFilter,
} from '../ui'
import {
  type OrdersContext,
  PaymentPill,
  StatusPill,
  matchesTab,
  orderPath,
  posPickupPath,
  preparePath,
  totalUnits,
} from './presentation'

export function OrdersQueue({ data, scope, session }: OrdersContext) {
  const [tab, setTab] = useState<string>(ordersCopy.queue.filterTabs[0])
  const filter = useFilter()
  const scopeId = scope.storeId
  const canUsePos = session.role === 'cashier' || session.role === 'admin'
  const canFulfill = session.role === 'operations' || session.role === 'admin'

  const filtered = data.orders.filter(
    (order) =>
      matchesTab(order, tab) &&
      filter.matches(order.id, order.customerName, order.pickupCode ?? '', order.locker ?? '', order.customerPhoneMasked),
  )

  return (
    <Page
      title={ordersCopy.queue.title}
      description={ordersCopy.queue.description}
      actions={
        canUsePos ? (
          <LinkButton primary to={posPickupPath(scopeId)}>
            {ordersCopy.queue.pickupLookupAction}
          </LinkButton>
        ) : undefined
      }
    >
      <Metrics
        items={[
          {
            label: ordersCopy.queue.metrics.incomingLabel,
            value: number(data.summary.newCount),
            detail: ordersCopy.queue.metrics.incomingDetail,
            badge: <Badge tone="info">{ordersCopy.statusLabels.NEW}</Badge>,
          },
          {
            label: ordersCopy.queue.metrics.preparingLabel,
            value: number(data.summary.preparingCount),
            detail: ordersCopy.queue.metrics.preparingDetail,
            badge: <Badge tone="warning">{ordersCopy.statusLabels.PREPARING}</Badge>,
          },
          {
            label: ordersCopy.queue.metrics.readyLabel,
            value: number(data.summary.readyCount),
            detail: ordersCopy.queue.metrics.readyDetail,
            badge: <Badge tone="success">{ordersCopy.statusLabels.READY}</Badge>,
          },
          {
            label: ordersCopy.queue.metrics.completedLabel,
            value: number(data.summary.completedCount),
            detail: ordersCopy.queue.metrics.completedDetail(rupiah(data.summary.completedPaidTotal)),
            badge: <Badge tone="success">{ordersCopy.paymentLabels.paid}</Badge>,
          },
        ]}
      />

      <Notice tone="warning">
        <strong>{ordersCopy.queue.integrityTitle}</strong>
        <p>{ordersCopy.queue.integrityBody(number(data.summary.unpaidCount), rupiah(data.summary.unpaidTotal))}</p>
      </Notice>

      <Panel>
        <Tabs items={ordersCopy.queue.filterTabs} selected={tab} onSelect={setTab} label={ordersCopy.queue.filterTabsAria} />

        <div className="feature-toolbar">
          <Search value={filter.query} onChange={filter.setQuery} label={ordersCopy.queue.searchLabel} />
          <Button
            onClick={() => {
              setTab(ordersCopy.queue.filterTabs[0])
              filter.setQuery('')
            }}
          >
            {commonCopy.actions.resetFilter}
          </Button>
        </div>

        {!data.orders.length ? (
          <Notice>{ordersCopy.queue.storeEmptyNotice}</Notice>
        ) : (
          <div className="orders-queue-table">
            <Table
              columns={ordersCopy.queue.columns}
              empty={ordersCopy.queue.empty}
              rows={filtered.map((order) => {
                const units = totalUnits(order)
                const reservationNote =
                  order.status === 'COMPLETED'
                    ? ordersCopy.queue.settledStockNote
                    : order.status === 'CANCELLED'
                      ? ordersCopy.queue.releasedReservationNote
                      : ordersCopy.queue.activeReservationNote

                let primaryAction: ReactNode = null
                if (order.status === 'NEW' && canFulfill) {
                  primaryAction = (
                    <LinkButton primary to={orderPath(scopeId, order.id)}>
                      {ordersCopy.queue.actionPrepare}
                      <span className="feature-sr"> {order.id}</span>
                    </LinkButton>
                  )
                } else if (order.status === 'PREPARING' && canFulfill) {
                  primaryAction = (
                    <LinkButton primary to={preparePath(scopeId, order.id)}>
                      {ordersCopy.queue.actionContinuePrepare}
                      <span className="feature-sr"> {order.id}</span>
                    </LinkButton>
                  )
                } else if (order.status === 'READY' && canUsePos) {
                  primaryAction = (
                    <LinkButton primary to={posPickupPath(scopeId, order.id)}>
                      {ordersCopy.queue.actionPosHandover}
                      <span className="feature-sr"> {order.id}</span>
                    </LinkButton>
                  )
                }

                return {
                  id: order.id,
                  cells: [
                    <>
                      <Link to={orderPath(scopeId, order.id)} className="orders-code">
                        {order.id}
                      </Link>
                      <small>{order.createdAt}</small>
                    </>,
                    <>
                      <strong>{order.customerName}</strong>
                      <small>{order.customerPhoneMasked}</small>
                    </>,
                    <>
                      <span>{ordersCopy.queue.unitsSummary(number(units), number(order.items.length))}</span>
                      <small>
                        {rupiah(order.totalAmount)} · {reservationNote}
                      </small>
                    </>,
                    <PaymentPill status={order.paymentStatus} />,
                    <StatusPill status={order.status} />,
                    order.pickupCode ? (
                      <>
                        <span className="orders-code">{order.pickupCode}</span>
                        {order.locker && <small>{order.locker}</small>}
                      </>
                    ) : (
                      commonCopy.dash
                    ),
                    <div className="orders-row-actions">
                      {primaryAction}
                      <LinkButton to={orderPath(scopeId, order.id)}>
                        {commonCopy.actions.detail}
                        <span className="feature-sr"> {order.id}</span>
                      </LinkButton>
                    </div>,
                  ],
                }
              })}
            />
          </div>
        )}

        <div className="orders-toolbar-meta">
          <p className="feature-muted">
            {commonCopy.pagination.summary(filtered.length, data.orders.length, ordersCopy.queue.paginationEntity)}
          </p>
          <span className="feature-muted">{commonCopy.pagination.pageOne}</span>
        </div>
      </Panel>
    </Page>
  )
}

