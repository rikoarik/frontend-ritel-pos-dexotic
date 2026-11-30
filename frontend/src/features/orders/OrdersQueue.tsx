import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { commonCopy } from '../../copy/common'
import { ordersCopy } from '../../copy/orders'
import {
  Badge,
  Button,
  LinkButton,
  Notice,
  Page,
  Pagination,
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
  StatusPill,
  matchesTab,
  orderPath,
  posPickupPath,
  queueCounts,
  preparePath,
  totalUnits,
} from './presentation'

function accountsLabel(count: number) {
  return `${number(count)} pesanan`
}

export function OrdersQueue({ data, scope, session }: OrdersContext) {
  const counts = queueCounts(data.orders)
  const [tab, setTab] = useState<string>(ordersCopy.queue.filterTabValues[0])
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
      <div className="orders-metric-grid">
        <div className="orders-metric">
          <span>{ordersCopy.queue.metrics.incomingLabel}</span>
          <Badge tone="info">Baru</Badge>
        </div>
        <strong>{accountsLabel(counts.incoming)}</strong>
        <small>{ordersCopy.queue.metrics.incomingDetail}</small>

        <div className="orders-metric">
          <span>{ordersCopy.queue.metrics.preparingLabel}</span>
          <Badge tone="warning">Diproses</Badge>
        </div>
        <strong>{accountsLabel(counts.preparing)}</strong>
        <small>{ordersCopy.queue.metrics.preparingDetail}</small>

        <div className="orders-metric">
          <span>{ordersCopy.queue.metrics.readyLabel}</span>
          <Badge tone="success">Siap</Badge>
        </div>
        <strong>{accountsLabel(counts.ready)} · {rupiah(data.orders.filter(order => order.status === 'READY').reduce((sum, order) => sum + order.totalAmount, 0))}</strong>
        <small>{ordersCopy.queue.metrics.readyDetail}</small>

        <div className="orders-metric">
          <span>{ordersCopy.queue.metrics.completedLabel}</span>
          <Badge tone="success">Lunas</Badge>
        </div>
        <strong>{accountsLabel(counts.completed)} · {rupiah(data.summary.completedPaidTotal)}</strong>
        <small>{ordersCopy.queue.metrics.completedDetail(rupiah(data.summary.completedPaidTotal))}</small>
      </div>

      <Notice tone="info">
        <strong>{ordersCopy.queue.integrityTitle}</strong>
        <p>{ordersCopy.queue.integrityBody(number(data.summary.unpaidCount), rupiah(data.summary.unpaidTotal))}</p>
      </Notice>

      <Panel>
        <Tabs items={ordersCopy.queue.filterTabs(counts)} selected={tab} onSelect={setTab} label={ordersCopy.queue.filterTabsAria} />

        <div className="orders-filter-bar">
          <Search value={filter.query} onChange={filter.setQuery} label={ordersCopy.queue.searchLabel} />
          <Button
            onClick={() => {
              setTab(ordersCopy.queue.filterTabValues[0])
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
                } else if (order.status === 'EXPIRED' && canFulfill) {
                  primaryAction = (
                    <LinkButton primary to={orderPath(scopeId, order.id)}>
                      {ordersCopy.queue.actionReviewDeadline}
                      <span className="feature-sr"> {order.id}</span>
                    </LinkButton>
                  )
                } else if (order.status === 'COMPLETED') {
                  primaryAction = (
                    <LinkButton primary to={orderPath(scopeId, order.id)}>
                      {ordersCopy.queue.actionReceipt}
                      <span className="feature-sr"> {order.id}</span>
                    </LinkButton>
                  )
                }

                const deadline = order.pickupDeadline ? order.pickupDeadline : commonCopy.dash
                const deadlineToday = order.pickupDeadline && /hari ini/i.test(order.pickupDeadline)
                const deadlineYesterday = order.pickupDeadline && /kemarin/i.test(order.pickupDeadline)
                return {
                  id: order.id,
                  cells: [
                    <>
                      <Link to={orderPath(scopeId, order.id)} className="orders-code">
                        {order.id}
                      </Link>
                      <small>{order.customerName} · {order.customerPhoneMasked}</small>
                    </>,
                    <>
                      <span>{order.items.map((item) => `${item.name.split(' ').slice(0, 2).join(' ')} ${number(item.qty)} ${item.unit}`).join(' + ')}</span>
                      <small>{ordersCopy.queue.unitsSummary(number(units), number(order.items.length))}</small>
                    </>,
                    <span className={deadlineYesterday ? 'orders-deadline--overdue' : !deadlineToday ? '' : 'orders-deadline'}>{deadline}</span>,
                    <StatusPill status={order.status} />,
                    <>
                      <span className={order.paymentStatus === 'Lunas' ? 'orders-payment--paid' : 'orders-payment--unpaid'}>{order.paymentStatus}</span>
                      <small>{order.locker ? ordersCopy.queue.readyLockerNote(order.locker) : reservationNote}</small>
                    </>,
                    <strong className="orders-total">{rupiah(order.totalAmount)}</strong>,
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
          <Pagination />
        </div>
      </Panel>
    </Page>
  )
}

