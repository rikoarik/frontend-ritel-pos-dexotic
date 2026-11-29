import './customers.css'
import { Info, MessageSquareWarning, UserCheck, UserPlus, Users, Wallet } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { type Customer, type CustomerSegment } from '../../application/contracts'
import { commonCopy, crmCopy } from '../../copy'
import {
  Badge,
  Button,
  LinkButton,
  Notice,
  number,
  Page,
  Panel,
  rupiah,
  Search,
  Select,
  Table,
  Tabs,
  useFilter,
  workspace,
} from '../ui'
import {
  complaintPath,
  contact,
  type CrmContext,
  customerBadge,
  customerPath,
  PaginationSummary,
  requestPath,
} from './presentation'

function useIsMobile(query = '(max-width: 620px)') {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(query).matches
      : false,
  )

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const media = window.matchMedia(query)
    const update = () => setMatches(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [query])

  return matches
}

function MobileCustomerCard({ customer, scopeId }: Readonly<{ customer: Customer; scopeId: string }>) {
  return (
    <article className="crm-card-item">
      <div className="crm-card-top">
        <span className="crm-card-name">{customer.name}</span>
        {customerBadge(customer)}
      </div>
      <div className="crm-card-sub">
        {customer.phone}
        {(customer.memberId ?? customer.addressLabel) && ` · ${customer.memberId ?? customer.addressLabel}`}
      </div>
      <div className="crm-card-amounts">
        <span>
          <span className="crm-card-sub">{crmCopy.directory.tableColumns[3]}: </span>
          <span className="rp-numeric">{rupiah(customer.paidTotal)}</span>
        </span>
        {customer.unpaidTotal > 0 && (
          <span>
            <span className="crm-card-sub">{crmCopy.directory.tableColumns[4]}: </span>
            <Badge tone="warning">{rupiah(customer.unpaidTotal)}</Badge>
          </span>
        )}
        {customer.orderCount != null && (
          <span className="crm-card-sub">{crmCopy.directory.linkedOrdersCount(number(customer.orderCount))}</span>
        )}
      </div>
      <div className="crm-card-actions">
        <span className="crm-card-sub">{customer.lastActivity ?? commonCopy.dash}</span>
        <LinkButton to={customerPath(scopeId, customer.id)}>
          {commonCopy.actions.detail}
          {' '}
          <span className="feature-sr">{customer.name}</span>
        </LinkButton>
      </div>
    </article>
  )
}

export function Directory({ data, scope }: CrmContext) {
  const [view, setView] = useState<string>(crmCopy.directory.viewTabs[0])
  const [segment, setSegment] = useState<string>(commonCopy.statuses.all)
  const [behaviorSegment, setBehaviorSegment] = useState<string>(crmCopy.directory.behaviorOptions[0])
  const [sort, setSort] = useState<string>(crmCopy.directory.sortHighestSpend)
  const filter = useFilter()
  const isMobile = useIsMobile()
  const { customers, summary, complaints, memberRequests } = data
  const scopeId = scope.storeId

  const sorted = customers
    .filter(
      (customer) =>
        (segment === commonCopy.statuses.all || customer.status === segment) &&
        (behaviorSegment === crmCopy.directory.behaviorOptions[0] || customer.segment === behaviorSegment) &&
        filter.matches(customer.name, customer.phone, customer.email, customer.memberId ?? '', customer.segment ?? ''),
    )
    .sort((a, b) =>
      sort === crmCopy.directory.sortHighestSpend ? b.paidTotal - a.paidTotal : a.name.localeCompare(b.name, 'id'),
    )

  const openComplaints = complaints.filter((item) => item.status !== crmCopy.statuses.completed)
  const queueItemsCount = memberRequests.slice(0, 2).length + openComplaints.slice(0, 2).length
  const countByBehavior = (value: CustomerSegment) => customers.filter((customer) => customer.segment === value).length

  const openDirectory = (value?: CustomerSegment) => {
    setSegment(commonCopy.statuses.all)
    setBehaviorSegment(value ?? crmCopy.directory.behaviorOptions[0])
    setView(crmCopy.directory.viewTabs[1])
  }

  const resetFilters = () => {
    filter.setQuery('')
    setSegment(commonCopy.statuses.all)
    setBehaviorSegment(crmCopy.directory.behaviorOptions[0])
    setSort(crmCopy.directory.sortHighestSpend)
  }

  const kpiCards: readonly {
    key: string
    icon: typeof Users
    label: string
    badge?: ReactNode
    value: string
    detail: string
  }[] = [
    {
      key: 'registered',
      icon: Users,
      label: crmCopy.directory.metrics.registeredCustomers,
      badge: <Badge tone="info">{crmCopy.directory.metrics.activeStoreBadge}</Badge>,
      value: crmCopy.directory.metrics.accountsValue(number(summary.customerCount)),
      detail: crmCopy.directory.metrics.accountsDetail(number(customers.length)),
    },
    {
      key: 'members',
      icon: UserCheck,
      label: crmCopy.directory.metrics.activeMembers,
      value: crmCopy.directory.metrics.membersValue(number(summary.memberCount)),
      detail: crmCopy.directory.metrics.membersDetail(number(memberRequests.length)),
    },
    {
      key: 'paid',
      icon: Wallet,
      label: crmCopy.directory.metrics.linkedPaidSpend,
      badge: <Badge tone="success">{crmCopy.statuses.paid}</Badge>,
      value: rupiah(summary.paidTotal),
      detail: crmCopy.directory.metrics.linkedPaidDetail(number(summary.customerCount)),
    },
    {
      key: 'complaints',
      icon: MessageSquareWarning,
      label: crmCopy.directory.metrics.openComplaints,
      value: crmCopy.directory.metrics.complaintsValue(number(summary.openComplaints)),
      detail: crmCopy.directory.metrics.complaintsDetail(number(summary.openComplaints)),
    },
  ]

  const segmentRows = [
    { id: 'active-member', name: crmCopy.directory.segmentRows.activeMemberName, criteria: crmCopy.directory.segmentRows.activeMemberCriteria, value: crmCopy.directory.behaviorOptions[1] as CustomerSegment },
    { id: 'frequent-buyer', name: crmCopy.directory.segmentRows.frequentBuyerName, criteria: crmCopy.directory.segmentRows.frequentBuyerCriteria, value: crmCopy.directory.behaviorOptions[2] as CustomerSegment },
    { id: 'occasional', name: crmCopy.directory.segmentRows.occasionalName, criteria: crmCopy.directory.segmentRows.occasionalCriteria, value: crmCopy.directory.behaviorOptions[3] as CustomerSegment },
    { id: 'passive', name: crmCopy.directory.segmentRows.passiveName, criteria: crmCopy.directory.segmentRows.passiveCriteria, value: crmCopy.directory.behaviorOptions[4] as CustomerSegment },
  ]

  return (
    <div className="crm-directory-page">
    <Page
      title={view === crmCopy.directory.viewTabs[0] ? crmCopy.directory.overviewTitle : crmCopy.directory.directoryTitle}
      description={crmCopy.directory.description}
      actions={
        <>
          <LinkButton to={workspace(scopeId, 'members/requests')}><span className="crm-directory-queue-label">{crmCopy.directory.viewMemberQueueAction}</span><span className="crm-directory-queue-label-mobile">{crmCopy.directory.viewMemberQueueMobileAction}</span></LinkButton>
          <Button primary disabled>
            <UserPlus size={15} strokeWidth={1.5} aria-hidden="true" />
            {crmCopy.directory.addCustomerAction}
          </Button>
        </>
      }
    >
      <div className="crm-subtabs">
        <Tabs
          items={crmCopy.directory.viewTabs}
          selected={view}
          onSelect={setView}
          label={crmCopy.directory.viewTabsAria}
        />
        <Link className="feature-text-link" to={workspace(scopeId, 'complaints')}>
          {crmCopy.directory.complaintsLink}
        </Link>
      </div>

      {view === crmCopy.directory.viewTabs[0] ? (
        <>
          <dl className="feature-metrics crm-kpi-grid">
            {kpiCards.map(({ key, icon: Icon, label, badge, value, detail }) => (
              <div className="feature-metric" key={key}>
                <dt>
                  <span className="crm-metric-label">
                    <Icon size={15} strokeWidth={1.5} aria-hidden="true" />
                    {label}
                  </span>
                  {badge}
                </dt>
                <dd className="rp-numeric">{value}</dd>
                <dd className="feature-metric-detail">{detail}</dd>
              </div>
            ))}
          </dl>

          <Notice>
            <div className="crm-notice-body">
              <Info size={16} strokeWidth={1.5} aria-hidden="true" />
              <div>
                <strong>{crmCopy.directory.revenueSeparationTitle}</strong>
                <p>
                  {crmCopy.directory.revenueSeparationBody(
                    number(summary.unpaidCount),
                    rupiah(summary.unpaidTotal),
                    number(summary.walkInCount),
                    rupiah(summary.walkInTotal),
                  )}
                </p>
              </div>
            </div>
          </Notice>

          <div className="feature-split">
            <Panel
              title={crmCopy.directory.segmentationTitle}
              description={crmCopy.directory.segmentationSubtitle}
              actions={
                <Button variant="ghost" onClick={() => openDirectory()}>
                  {crmCopy.directory.openDirectoryAction}
                </Button>
              }
            >
              <div className="crm-segment-table">
                <Table
                  columns={crmCopy.directory.segmentationColumns}
                  rows={[
                    ...segmentRows.map((row) => ({
                      id: row.id,
                      cells: [
                        <strong>{row.name}</strong>,
                        row.criteria,
                        crmCopy.directory.segmentRows.accountsCount(number(countByBehavior(row.value))),
                        <Button variant="ghost" onClick={() => openDirectory(row.value)}>
                          {crmCopy.directory.segmentRows.viewAction}
                        </Button>,
                      ],
                    })),
                    {
                      id: 'walk-in',
                      cells: [
                        <strong>{crmCopy.directory.segmentRows.walkInName}</strong>,
                        crmCopy.directory.segmentRows.walkInCriteria,
                        crmCopy.directory.segmentRows.transactionsCount(number(summary.walkInCount)),
                        <Badge>{crmCopy.directory.segmentRows.aggregateBadge}</Badge>,
                      ],
                    },
                  ]}
                />
              </div>
            </Panel>

            <div className="feature-stack">
              <Panel
                title={crmCopy.directory.queueTitle}
                actions={
                  queueItemsCount > 0 ? (
                    <Badge tone="warning">{crmCopy.directory.queueCountBadge(number(queueItemsCount))}</Badge>
                  ) : undefined
                }
              >
                {memberRequests.slice(0, 2).map((request) => (
                  <div className="feature-record crm-queue-record" key={request.id}>
                    <div>
                      <strong>{request.name}</strong>
                      <p>
                        {request.id} · {request.status}
                      </p>
                    </div>
                    <LinkButton to={requestPath(scopeId, request.id)}>{commonCopy.actions.review}</LinkButton>
                  </div>
                ))}
                {openComplaints.slice(0, 2).map((item) => (
                  <div className="feature-record crm-queue-record" key={item.id}>
                    <div>
                      <strong>{item.id}</strong>
                      <p>{item.title}</p>
                    </div>
                    <LinkButton to={complaintPath(scopeId, item.id)}>{commonCopy.actions.open}</LinkButton>
                  </div>
                ))}
                {queueItemsCount === 0 && <p className="feature-empty">{crmCopy.directory.queueEmpty}</p>}
              </Panel>

              <Panel title={crmCopy.directory.privacyTitle}>
                <dl className="crm-kv-list">
                  <div>
                    <dt>{crmCopy.directory.privacyRows.linkedOrdersLabel}</dt>
                    <dd>{crmCopy.directory.privacyRows.linkedOrdersValue(number(data.orders.length))}</dd>
                  </div>
                  <div>
                    <dt>{crmCopy.directory.privacyRows.restrictedChatLabel}</dt>
                    <dd>{crmCopy.directory.privacyRows.restrictedChatValue}</dd>
                  </div>
                  <div>
                    <dt>{crmCopy.directory.privacyRows.pricingPolicyLabel}</dt>
                    <dd>{crmCopy.directory.privacyRows.pricingPolicyValue}</dd>
                  </div>
                  <div>
                    <dt>{crmCopy.directory.privacyRows.nikCollectionLabel}</dt>
                    <dd>{crmCopy.directory.privacyRows.nikCollectionValue}</dd>
                  </div>
                </dl>
              </Panel>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="feature-toolbar crm-directory-toolbar">
            <Search value={filter.query} onChange={filter.setQuery} label={crmCopy.directory.searchLabel} />
            <Select
              className="feature-input"
              aria-label={crmCopy.directory.segmentSelectAria}
              value={segment}
              onChange={setSegment}
              options={crmCopy.directory.segmentOptions.map((item) => ({ value: item, label: item }))}
            />
            <Select
              className="feature-input"
              aria-label={crmCopy.directory.behaviorSelectAria}
              value={behaviorSegment}
              onChange={setBehaviorSegment}
              options={crmCopy.directory.behaviorOptions.map((item) => ({ value: item, label: item }))}
            />
            <Select
              className="feature-input"
              aria-label={crmCopy.directory.sortSelectAria}
              value={sort}
              onChange={setSort}
              options={[
                { value: crmCopy.directory.sortHighestSpend, label: crmCopy.directory.sortHighestSpend },
                { value: crmCopy.directory.sortNameAsc, label: crmCopy.directory.sortNameAsc },
              ]}
            />
            <Button onClick={resetFilters}>{commonCopy.actions.resetFilter}</Button>
          </div>

          {sorted.length === 0 ? (
            <p className="feature-empty">{crmCopy.directory.tableEmpty}</p>
          ) : isMobile ? (
            <div className="crm-mobile-cards">
              {sorted.map((customer) => (
                <MobileCustomerCard key={customer.id} customer={customer} scopeId={scopeId} />
              ))}
            </div>
          ) : (
            <div className="crm-desktop-table">
              <Table
                columns={crmCopy.directory.tableColumns}
                empty={crmCopy.directory.tableEmpty}
                rows={sorted.map((customer) => ({
                  id: customer.id,
                  cells: [
                    <>
                      <strong>{customer.name}</strong>
                      <small>{contact(customer)}</small>
                    </>,
                    <>
                      {customerBadge(customer)}
                      {customer.segment && <small>{customer.segment}</small>}
                      {customer.memberId && <small>{customer.memberId}</small>}
                    </>,
                    <>
                      <span>
                        {customer.orderCount
                          ? crmCopy.directory.linkedOrdersCount(number(customer.orderCount))
                          : commonCopy.dash}
                      </span>
                      {customer.lastActivity && <small>{customer.lastActivity}</small>}
                    </>,
                    <strong className="rp-numeric">{rupiah(customer.paidTotal)}</strong>,
                    customer.unpaidTotal ? <Badge tone="warning">{rupiah(customer.unpaidTotal)}</Badge> : commonCopy.dash,
                    <LinkButton to={customerPath(scopeId, customer.id)}>
                      {commonCopy.actions.detail}
                      {' '}
                      <span className="feature-sr">{customer.name}</span>
                    </LinkButton>,
                  ],
                }))}
              />
            </div>
          )}

          <div className="crm-walkin-strip">
            <span className="crm-walkin-copy">
              <Users size={15} strokeWidth={1.5} aria-hidden="true" />
              <span>{crmCopy.directory.walkInNotice(number(summary.walkInCount), rupiah(summary.walkInTotal))}</span>
            </span>
            <Badge>{crmCopy.directory.walkInAggregateBadge}</Badge>
          </div>

          <PaginationSummary shown={sorted.length} total={customers.length} entity={crmCopy.directory.paginationEntity} />
        </>
      )}
    </Page>
    </div>
  )
}
