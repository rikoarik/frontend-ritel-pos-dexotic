import { ClipboardList, Settings, UserPlus, UserRound, Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'
import { type AdminData, type Activity } from '../../application/contracts'
import { adminCopy, commonCopy } from '../../copy'
import { Badge, Button, LinkButton, Metrics, Notice, Page, Panel, rupiah, Table, workspace } from '../ui'
import { icons, PublicationBadge } from './settingsLayout'

const activityIcon = (item: Activity) => item.category === 'Shift Kas' ? <Wallet {...icons} />
  : item.category === 'Opname' ? <ClipboardList {...icons} />
    : item.category === 'Persetujuan' ? <UserRound {...icons} />
      : <UserPlus {...icons} />

export function Dashboard({ data, onInvite }: Readonly<{ data: AdminData; onInvite: () => void }>) {
  const { store, summary, approvals } = data
  const to = (segment: string) => workspace(store.id, segment)
  const pending = approvals.filter(item => item.status === adminCopy.approvalStatuses.ready || item.status === adminCopy.approvalStatuses.held)
  const operational = pending.filter(item => item.type !== adminCopy.approvalTypes.return)
  const readyCount = operational.length
  const heldReturns = pending.filter(item => item.type === adminCopy.approvalTypes.return && item.status === adminCopy.approvalStatuses.held).length
  const opnameCount = operational.filter(item => item.type === adminCopy.approvalTypes.stockOpname).length
  const memberCount = operational.filter(item => item.type === adminCopy.approvalTypes.membership).length
  const unavailableStock = data.stockAlerts.filter(item => item.status === adminCopy.stockStatuses.outOfStock).length
  return <Page
    title={adminCopy.dashboard.title(store.name)}
    description={adminCopy.dashboard.description}
    actions={<><LinkButton to={to('settings/store')}><Settings {...icons} />{adminCopy.dashboard.configureHoursAction}</LinkButton><Button primary onClick={onInvite}><UserPlus {...icons} />{adminCopy.dashboard.inviteStaffAction}</Button></>}
  >
    <Notice><strong>{adminCopy.dashboard.paidSalesNoticeTitle}</strong><br />{summary.unpaidCount
      ? adminCopy.dashboard.paidSalesNoticeWithUnpaid(summary.unpaidCount, rupiah(summary.unpaidTotal))
      : adminCopy.dashboard.paidSalesNoticeDefault}</Notice>
    <Metrics items={[
      { label: adminCopy.dashboard.metrics.paidSalesLabel, value: rupiah(summary.paidTotal), detail: adminCopy.dashboard.metrics.cashTransactions(summary.paidCount, summary.paidAsOf) },
      {
        label: adminCopy.dashboard.metrics.activeShiftLabel,
        value: summary.activeShift ? adminCopy.dashboard.metrics.oneActiveShift : adminCopy.dashboard.metrics.noActiveShift,
        detail: [summary.shiftCashier, summary.shiftOpenedAt && adminCopy.dashboard.metrics.shiftOpened(summary.shiftOpenedAt)].filter(Boolean).join(' · ')
          || (summary.activeShift ? adminCopy.dashboard.metrics.shiftNumber(summary.activeShift) : undefined),
      },
      {
        label: adminCopy.dashboard.metrics.pendingApprovalsLabel,
        value: adminCopy.dashboard.metrics.submissionsCount(readyCount),
        detail: operational.length ? adminCopy.dashboard.metrics.submissionBreakdown(opnameCount, memberCount, heldReturns) : undefined,
      },
      {
        label: adminCopy.dashboard.metrics.lowStockLabel,
        value: adminCopy.dashboard.metrics.productsCount(summary.lowStockCount),
        detail: data.stockAlerts.length ? adminCopy.dashboard.metrics.stockBreakdown(unavailableStock, data.stockAlerts.length - unavailableStock) : undefined,
      },
    ]} />
    <div className="feature-split admin-dashboard-grid">
      <div className="feature-stack">
        <Panel title={adminCopy.dashboard.followUpTitle} actions={<><Badge tone="warning">{adminCopy.dashboard.priorityCount(readyCount)}</Badge><Link className="feature-text-link" to={to('approvals')}>{adminCopy.dashboard.openQueueLink}</Link></>}>
          {operational.length > 0 && <div className="admin-mobile-priorities">{operational.slice(0, 2).map(item => <Link key={item.id} to={to(`approvals/${item.id}`)}><span><strong>{item.id}</strong><small>{item.description}</small></span><Badge tone={item.status === adminCopy.approvalStatuses.held ? 'warning' : 'info'}>{item.status}</Badge></Link>)}</div>}
          <div className="admin-priorities"><Table columns={adminCopy.dashboard.followUpColumns} rows={[...operational.slice(0, 2).map(item => ({
            id: item.id,
            cells: [<><strong>{item.id}</strong><small>{item.title}</small></>, item.description, <Badge tone={item.status === adminCopy.approvalStatuses.held ? 'warning' : 'info'}>{item.status}</Badge>, <Link to={to(`approvals/${item.id}`)}>{commonCopy.actions.review}</Link>],
          })), ...[...data.stockAlerts].sort((a, b) => Number(b.status === adminCopy.stockStatuses.outOfStock) - Number(a.status === adminCopy.stockStatuses.outOfStock)).map(item => ({
            id: item.sku,
            cells: [<><strong>{item.name}</strong><small>{item.sku}</small></>, item.detail, <Badge tone={item.status === adminCopy.stockStatuses.outOfStock ? 'danger' : 'warning'}>{adminCopy.stockStatusLabels[item.status] ?? item.status}</Badge>, <Link to={to('inventory/low-stock')}>{adminCopy.dashboard.checkStockAction}</Link>],
          }))]} empty={adminCopy.dashboard.followUpEmpty} /></div>
        </Panel>
        <Panel title={adminCopy.dashboard.storefrontPanelTitle} actions={<LinkButton to={to('settings/store')}>{adminCopy.dashboard.manageStoreAction}</LinkButton>}>
          <p><PublicationBadge store={store} /><span className="admin-store-slug">/s/{store.slug}</span></p>
          {data.storeProfile && <small>{adminCopy.dashboard.storefrontHours(data.storeProfile.hours[0]?.time ?? commonCopy.dash)}</small>}
        </Panel>
      </div>
      <div className="feature-stack">
        <Panel title={adminCopy.dashboard.activeShiftPanelTitle} actions={summary.activeShift && <Badge tone="success">{adminCopy.dashboard.shiftBadge(summary.activeShift)}</Badge>}>
          {summary.activeShift ? <dl className="admin-detail-list">
            {summary.shiftCashier && <div><dt>{adminCopy.dashboard.cashierOnDutyLabel}</dt><dd>{summary.shiftCashier}</dd></div>}
            {summary.shiftOpening !== undefined && <div><dt>{adminCopy.dashboard.openingCashLabel}</dt><dd>{rupiah(summary.shiftOpening)}</dd></div>}
            <div><dt>{adminCopy.dashboard.paidSalesLabel}</dt><dd>{rupiah(summary.paidTotal)}</dd></div>
            <div><dt>{adminCopy.dashboard.unpaidOrdersLabel}</dt><dd>{adminCopy.dashboard.unpaidOrdersValue(summary.unpaidCount, rupiah(summary.unpaidTotal))}</dd></div>
          </dl> : <p className="feature-empty">{adminCopy.dashboard.noActiveShiftEmpty}</p>}
        </Panel>
        <Panel title={adminCopy.dashboard.latestActivityTitle} actions={<Link className="feature-text-link" to={to('settings/activity')}>{adminCopy.dashboard.viewHistoryLink}</Link>}>
          {data.activity.length ? <ul className="admin-activity-compact">{data.activity.map(item =>
            <li key={item.id}>
              <span className="admin-activity-icon" aria-hidden="true">{activityIcon(item)}</span>
              <div><strong>{item.title}</strong><small>{[item.actor, item.time].filter(Boolean).join(' · ')}</small></div>
            </li>,
          )}</ul> : <p className="feature-empty">{commonCopy.empty.activity}</p>}
        </Panel>
      </div>
    </div>
  </Page>
}

