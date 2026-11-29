import { useState } from 'react'
import { Link } from 'react-router-dom'
import { type AdminData, type Approval, type Store as StoreRecord } from '../../application/contracts'
import { adminCopy, commonCopy } from '../../copy'
import { Badge, Button, LinkButton, Notice, Page, Panel, Search, Table, useFilter, workspace } from '../ui'

export function approvalBadge(item: Approval) {
  return <Badge tone={item.status === adminCopy.approvalStatuses.held ? 'warning' : item.status === adminCopy.approvalStatuses.approved ? 'success' : item.status === adminCopy.approvalStatuses.rejected ? 'danger' : 'info'}>{item.status}</Badge>
}

export function Approvals({ data }: Readonly<{ data: AdminData }>) {
  const [tab, setTab] = useState<string>(adminCopy.approvalStates[0])
  const [category, setCategory] = useState<string>(adminCopy.approvals.allCategories)
  const filter = useFilter()
  const items = data.approvals.filter(item => (item.status === tab || (tab === adminCopy.approvalStatuses.ready && item.status === adminCopy.approvalStatuses.held))
    && (category === adminCopy.approvals.allCategories || category === item.type)
    && filter.matches(item.id, item.title, item.requester, item.description))
  const categories = [adminCopy.approvals.allCategories, ...new Set(data.approvals.map(item => item.type))]
  const countFor = (state: string) => state === adminCopy.approvalStatuses.ready
    ? data.approvals.filter(item => item.status === adminCopy.approvalStatuses.ready || (item.status === adminCopy.approvalStatuses.held && item.type !== adminCopy.approvalTypes.return)).length
    : data.approvals.filter(item => item.status === state).length
  const categoryCount = (value: string) => value === adminCopy.approvals.allCategories
    ? data.approvals.length
    : data.approvals.filter(item => item.type === value).length
  const categoryLabel = (value: string) => value === adminCopy.approvals.allCategories ? value : adminCopy.approvals.typeLabel(value)
  const hasFilters = filter.query.trim().length > 0 || category !== adminCopy.approvals.allCategories || tab !== adminCopy.approvalStates[0]
  return <Page title={adminCopy.approvals.title} description={adminCopy.approvals.description}>
    <div className="feature-tabs" role="group" aria-label={adminCopy.approvals.statusTabsAria}>{adminCopy.approvalStates.map(state =>
      <button type="button" key={state} aria-pressed={state === tab} onClick={() => setTab(state)}>{state}<span aria-hidden="true"> ({countFor(state)})</span></button>,
    )}</div>
    <div className="feature-toolbar admin-list-toolbar">
      <div className="admin-filter-controls">
        <Search label={adminCopy.approvals.searchLabel} value={filter.query} onChange={filter.setQuery} />
        <div className="feature-tabs admin-approval-categories" role="group" aria-label={adminCopy.approvals.categoryTabsAria}>{categories.map(value =>
          <button type="button" key={value} aria-pressed={value === category} onClick={() => setCategory(value)}>{categoryLabel(value)}<span aria-hidden="true"> ({categoryCount(value)})</span></button>,
        )}</div>
        {hasFilters && <Button onClick={() => { filter.setQuery(''); setCategory(adminCopy.approvals.allCategories); setTab(adminCopy.approvalStates[0]) }}>{commonCopy.actions.resetFilter}</Button>}
      </div>
      <Badge>{adminCopy.approvals.storeContext(data.store.name)}</Badge>
    </div>
    <div className="admin-approvals-table"><Table columns={adminCopy.approvals.columns} rows={items.map(item => ({
      id: item.id,
      cells: [<><strong>{item.id}</strong><small>{item.title}</small></>, <Badge tone="info">{adminCopy.approvals.typeLabel(item.type)}</Badge>, item.requester, item.description, item.submittedAt ?? commonCopy.dash, approvalBadge(item),
        <LinkButton to={workspace(data.store.id, `approvals/${item.id}`)}>{item.status === adminCopy.approvalStatuses.held ? adminCopy.approvals.viewDetail : commonCopy.actions.review}</LinkButton>],
    }))} empty={adminCopy.approvals.empty} /></div>
    <div className="admin-approval-cards">{items.map(item => <article className="admin-approval-card" key={item.id}>
      <div className="admin-approval-card-head"><span>{item.id}</span><Badge tone={item.status === adminCopy.approvalStatuses.held ? 'warning' : 'info'}>{adminCopy.approvals.typeLabel(item.type)}</Badge></div>
      <strong>{item.title}</strong><p>{item.description}</p><small>{item.requester}{item.submittedAt && ` · ${item.submittedAt}`}</small>
      <LinkButton to={workspace(data.store.id, `approvals/${item.id}`)}>{item.status === adminCopy.approvalStatuses.held ? adminCopy.approvals.viewDetail : commonCopy.actions.review}</LinkButton>
    </article>)}</div>
    <div className="admin-pagination">
      <span>{commonCopy.pagination.summary(items.length, data.approvals.length, adminCopy.approvals.entityName)}</span>
      <span>{commonCopy.pagination.pageOne}</span>
    </div>
    {items.some(item => item.type === adminCopy.approvalTypes.return && item.status === adminCopy.approvalStatuses.held) && <Notice tone="warning"><strong>{adminCopy.approvals.heldReturnTitle}</strong><br />{adminCopy.approvals.heldReturnDescription}</Notice>}
  </Page>
}

export function ApprovalDetail({ item, store }: Readonly<{ item: Approval; store: StoreRecord }>) {
  const stock = item.type === adminCopy.approvalTypes.stockOpname
  const heldStock = stock && item.status === adminCopy.approvalStatuses.held
  return <Page title={adminCopy.approvals.detailTitle(adminCopy.approvals.typeLabel(item.type), item.id)} description={adminCopy.approvals.detailDescription} actions={approvalBadge(item)}>
    <Link className="feature-text-link" to={workspace(store.id, 'approvals')}>{adminCopy.approvals.backToQueueLink}</Link>
    {heldStock && <Notice tone="warning"><strong>{adminCopy.approvals.staleTitle}</strong><br />{adminCopy.approvals.staleDescription}</Notice>}
    <div className="feature-split">
      <div className="feature-stack">
        <Panel title={stock ? adminCopy.approvals.stockImpactTitle : adminCopy.approvals.defaultImpactTitle}>
          {item.snapshot && item.snapshot.length > 0 && <Table
            columns={stock ? adminCopy.approvals.stockImpactColumns : adminCopy.approvals.snapshotColumns}
            rows={item.snapshot.map(row => ({ id: row.id, cells: [row.label, row.before, row.after, row.delta] }))}
          />}
          {item.note && <div className="admin-requester-note"><strong>{adminCopy.approvals.requesterNoteTitle(item.requester)}</strong><p>“{item.note}”</p></div>}
          {!heldStock && <Notice tone={item.status === adminCopy.approvalStatuses.held ? 'warning' : 'info'}>{item.description}</Notice>}
        </Panel>
        <Panel title={adminCopy.approvals.decisionPanelTitle}>
          <div className="feature-form"><label>{adminCopy.approvals.decisionNoteLabel}<textarea className="feature-input" readOnly placeholder={adminCopy.approvals.decisionNotePlaceholder} /></label></div>
          <div className="admin-dialog-actions"><Button disabled>{adminCopy.approvals.rejectAction}</Button><Button primary disabled>{stock && heldStock ? adminCopy.approvals.reviewConflictAction : stock ? adminCopy.approvals.approveStockAction : adminCopy.approvals.approveDefaultAction}</Button></div>
        </Panel>
      </div>
      <div className="feature-stack">
        <Panel title={adminCopy.approvals.detailPanelTitle}><dl className="admin-detail-list">
          <div><dt>{adminCopy.approvals.submissionNumberLabel}</dt><dd>{item.id}</dd></div>
          <div><dt>{adminCopy.approvals.storeLabel}</dt><dd>{store.name}</dd></div>
          {item.product && <div><dt>{adminCopy.approvals.detailProductLabel}</dt><dd>{item.product}{item.sku ? ` (${item.sku})` : ''}</dd></div>}
          <div><dt>{adminCopy.approvals.requesterLabel}</dt><dd>{item.requester}{item.requesterRole ? ` · ${item.requesterRole}` : ''}</dd></div>
          {item.submittedAt && <div><dt>{adminCopy.approvals.submittedAtLabel}</dt><dd>{item.submittedAt}</dd></div>}
          {item.difference && <div><dt>{adminCopy.approvals.detailDifferenceLabel}</dt><dd>{item.difference}</dd></div>}
        </dl></Panel>
        {stock && <Notice><strong>{adminCopy.approvals.reservationNoticeTitle}</strong><br />{adminCopy.approvals.reservationNoticeDescription}</Notice>}
      </div>
    </div>
  </Page>
}

