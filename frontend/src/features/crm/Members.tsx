import { useEffect, useId, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { commonCopy, crmCopy } from '../../copy'
import {
  Badge,
  Button,
  LinkButton,
  Missing,
  Notice,
  Page,
  Panel,
  Search,
  Table,
  Tabs,
  number,
  rupiah,
  useFilter,
  workspace,
} from '../ui'
import './members.css'
import {
  Breadcrumb,
  type CrmContext,
  PaginationSummary,
  contact,
  customerBadge,
  customerPath,
  memberPath,
  requestPath,
} from './presentation'

export function Pricing() {
  return <Notice><strong>{crmCopy.pricing.title}</strong><p>{crmCopy.pricing.description}</p></Notice>
}

export function Members({ data, scope, section }: CrmContext) {
  const filter = useFilter()
  const [memberStatus, setMemberStatus] = useState<string>(crmCopy.members.memberStatusTabs[0])
  const requests = section === 'members/requests'
  const all = workspace(scope.storeId, 'members')
  const queue = workspace(scope.storeId, 'members/requests')
  const hasFilter = filter.query.trim().length > 0 || (!requests && memberStatus !== crmCopy.members.memberStatusTabs[0])

  const pendingRequests = data.memberRequests.filter(item => item.status !== crmCopy.statuses.rejected)
  const rejectedRequests = data.memberRequests.filter(item => item.status === crmCopy.statuses.rejected)
  const requestsInView = requests ? pendingRequests : rejectedRequests
  const filteredRequests = requestsInView.filter(item => filter.matches(item.name, item.id, item.bookId))
  const activeMembers = data.customers.filter(item => item.status === crmCopy.statuses.member && item.memberId)
  const filteredMembers = memberStatus === crmCopy.members.memberStatusTabs[0]
    ? activeMembers.filter(item => filter.matches(item.name, item.memberId ?? '', item.memberReviewer ?? ''))
    : []
  const showRequestRows = requests || memberStatus === crmCopy.statuses.rejected
  const memberEmptyCopy = memberStatus === crmCopy.statuses.rejected
    ? crmCopy.members.rejectedMembersEmpty
    : memberStatus === crmCopy.statuses.revoked
      ? crmCopy.members.revokedMembersEmpty
      : crmCopy.members.memberEmpty

  return (
    <Page
      title={requests ? crmCopy.members.requestsTitle : crmCopy.members.listTitle}
      description={crmCopy.members.description}
      actions={requests ? <LinkButton to={all}>{crmCopy.members.backToMemberListAction}</LinkButton> : undefined}
    >
      <nav className="crm-subnav" aria-label={crmCopy.members.listTitle}>
        <Link className="crm-subnav-link" to={all} aria-current={!requests ? 'page' : undefined}>
          {crmCopy.members.activeMembersTab}
        </Link>
        <Link className="crm-subnav-link" to={queue} aria-current={requests ? 'page' : undefined}>
          {crmCopy.members.requestsTab}
        </Link>
      </nav>
      {requests && <Notice>{crmCopy.members.nikNotice}</Notice>}
      <div className="feature-toolbar crm-members-toolbar">
        <div className="crm-members-filters">
          <Search value={filter.query} onChange={filter.setQuery} label={crmCopy.members.searchLabel} />
          {!requests && (
            <Tabs
              items={crmCopy.members.memberStatusTabs}
              selected={memberStatus}
              onSelect={setMemberStatus}
              label={crmCopy.members.memberStatusTabsAria}
            />
          )}
          {hasFilter && (
            <Button onClick={() => { filter.setQuery(''); setMemberStatus(crmCopy.members.memberStatusTabs[0]) }}>
              {commonCopy.actions.resetFilter}
            </Button>
          )}
        </div>
        <span className="crm-toolbar-pill">
          <Badge tone={requests ? 'success' : 'info'}>
            {requests ? crmCopy.members.nikNotRequiredBadge : crmCopy.members.activePilotTariffBadge}
          </Badge>
        </span>
      </div>
      {showRequestRows ? (
        <>
          <div className="crm-member-table-wrap crm-member-table-wrap--requests">
            <Table
              columns={crmCopy.members.requestColumns}
              empty={requests ? crmCopy.members.requestEmpty : memberEmptyCopy}
              rows={filteredRequests.map(item => ({
                id: item.id,
                cells: [
                  <><strong>{item.id}</strong>{item.submittedAt && <small>{item.submittedAt}</small>}</>,
                  <strong>{item.name}</strong>,
                  <span className="crm-mono">{item.bookId}</span>,
                  item.duplicateCheck
                    ? <Badge tone={item.duplicateCheck === crmCopy.statuses.unique ? 'success' : 'warning'}>{item.duplicateCheck}</Badge>
                    : commonCopy.dash,
                  <Badge tone={item.status === crmCopy.statuses.rejected ? 'danger' : 'warning'}>{item.status}</Badge>,
                  <LinkButton to={requestPath(scope.storeId, item.id)}>
                    {item.status === crmCopy.statuses.rejected ? commonCopy.actions.detail : commonCopy.actions.review}
                  </LinkButton>,
                ],
              }))}
            />
          </div>
          {requests && <Notice>
            <div className="crm-notice-body">
              <strong>{crmCopy.members.syncQueueNoticeTitle}</strong>
              <p>{crmCopy.members.syncQueueNoticeBody}</p>
            </div>
          </Notice>}
          <PaginationSummary shown={filteredRequests.length} total={requestsInView.length} entity={crmCopy.members.requestPaginationEntity} />
        </>
      ) : (
        <>
          <div className="crm-member-table-wrap crm-member-table-wrap--members">
            <Table
              columns={crmCopy.members.memberColumns}
              empty={memberEmptyCopy}
              rows={filteredMembers.map(item => ({
                id: item.id,
                cells: [
                  <><strong>{item.name}</strong><small>{contact(item)}</small></>,
                  <span className="crm-mono">{item.memberId}</span>,
                  <Badge tone="info">{crmCopy.pricing.title}</Badge>,
                  <><strong>{item.memberReviewer ?? commonCopy.dash}</strong>{item.memberSince && <small>{item.memberSince}</small>}</>,
                  customerBadge(item),
                  item.memberId && <LinkButton to={memberPath(scope.storeId, item.memberId)}>{commonCopy.actions.detail}</LinkButton>,
                ],
              }))}
            />
          </div>
          <Notice>
            <div className="crm-notice-body">
              <strong>{crmCopy.members.memberSeparationNoticeTitle}</strong>
              <p>{crmCopy.members.memberSeparationNoticeBody}</p>
            </div>
          </Notice>
          <PaginationSummary shown={filteredMembers.length} total={activeMembers.length} entity={crmCopy.members.memberPaginationEntity} />
        </>
      )}
    </Page>
  )
}

function ReviewDetails({ children }: Readonly<{ children: ReactNode }>) {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(max-width: 620px)').matches
      : false,
  )

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const media = window.matchMedia('(max-width: 620px)')
    const update = () => setIsMobile(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  return <details className="crm-review-details" open={!isMobile} key={String(isMobile)}>
    <summary>{crmCopy.members.reviewMoreDetailsAction}</summary>
    <div className="crm-review-details-content">{children}</div>
  </details>
}

export function MemberReview({ data, scope, id }: CrmContext & { id: string }) {
  const applicantMsgId = useId()
  const internalNoteId = useId()
  const item = data.memberRequests.find(request => request.id === id)
  const back = workspace(scope.storeId, 'members/requests')
  if (!item) return <Missing back={back} label={crmCopy.members.requestsTab} />
  const linkedCustomer = data.customers.find(customer => customer.id === item.customerId)
  const linkedOrders = data.orders.filter(order => order.customerId === item.customerId)

  return (
    <div className="crm-review-page">
    <Page
      title={crmCopy.members.reviewTitle}
      description={item.id}
      actions={<Badge tone={item.status === crmCopy.statuses.rejected ? 'danger' : 'warning'}>{item.status}</Badge>}
    >
      <Breadcrumb to={back} label={crmCopy.members.requestsTab} current={item.id} />
      <div className="feature-split crm-review-layout">
        <div className="feature-stack crm-review-applicant-stack">
          <Panel title={crmCopy.members.applicantDataTitle}>
            <div className="crm-review-summary">
              <strong>{item.name}</strong>
              <span className="crm-mono">{crmCopy.members.bookIdLabel}: {item.bookId}</span>
              <span>{item.duplicateCheck && `${crmCopy.members.duplicateCheckLabel}: ${item.duplicateCheck} · `}{crmCopy.members.nikNotUsedNote}</span>
            </div>
            <ReviewDetails>
            <dl className="crm-detail-list">
              <div><dt>{crmCopy.members.applicantAccountLabel}</dt><dd>{item.name}</dd></div>
              <div><dt>{crmCopy.members.applicantContactLabel}</dt><dd>{linkedCustomer ? contact(linkedCustomer) : commonCopy.dash}</dd></div>
              <div><dt>{crmCopy.members.bookIdLabel}</dt><dd className="crm-mono">{item.bookId}</dd></div>
              {item.duplicateCheck && (
                <div>
                  <dt>{crmCopy.members.duplicateCheckLabel}</dt>
                  <dd><Badge tone={item.duplicateCheck === crmCopy.statuses.unique ? 'success' : 'warning'}>{item.duplicateCheck}</Badge></dd>
                </div>
              )}
              {item.submittedAt && <div><dt>{crmCopy.members.submittedAtLabel}</dt><dd>{item.submittedAt}</dd></div>}
              <div><dt>{crmCopy.members.nikRequirementLabel}</dt><dd>{crmCopy.members.nikNotUsedNote}</dd></div>
            </dl>
            {item.applicantNote && (
              <blockquote className="crm-review-note">
                <strong>{crmCopy.members.applicantNoteLabel}</strong>
                <p>{item.applicantNote}</p>
              </blockquote>
            )}
            <Notice>
              <div className="crm-notice-body">
                <strong>{crmCopy.members.versionLockTitle}</strong>
                <p>{crmCopy.members.versionLockNotice}</p>
              </div>
            </Notice>
            <div><LinkButton to={customerPath(scope.storeId, item.customerId)}>{crmCopy.members.viewCustomerProfileAction}</LinkButton></div>
            </ReviewDetails>
          </Panel>
          {linkedCustomer && (
            <Panel title={crmCopy.members.shoppingSnapshotTitle}>
              <dl className="crm-detail-list">
                <div><dt>{crmCopy.members.shoppingPaidLabel}</dt><dd>{rupiah(linkedCustomer.paidTotal)}</dd></div>
                <div><dt>{crmCopy.members.shoppingUnpaidLabel}</dt><dd>{rupiah(linkedCustomer.unpaidTotal)}</dd></div>
                <div><dt>{crmCopy.members.shoppingOrdersLabel}</dt><dd>{number(linkedOrders.length)}</dd></div>
              </dl>
            </Panel>
          )}
        </div>
        <Panel title={crmCopy.members.decisionTitle}>
          <Notice tone="warning">{item.status === crmCopy.statuses.rejected ? crmCopy.members.decisionRejectedNotice : crmCopy.members.decisionPendingNotice}</Notice>
          <div className="feature-form">
            <div className="crm-review-field">
              <div className="crm-field-head">
                <label htmlFor={applicantMsgId}>{crmCopy.members.applicantMessageLabel}</label>
                <Badge tone="info">{crmCopy.members.applicantMessageBadge}</Badge>
              </div>
              <textarea
                id={applicantMsgId}
                className="feature-input"
                readOnly
                value={item.publicPreview ?? ''}
                placeholder={crmCopy.members.applicantMessagePlaceholder}
              />
            </div>
            <div className="crm-review-internal-details"><ReviewDetails>
              <div className="crm-review-field crm-internal-field">
                <div className="crm-field-head">
                  <label htmlFor={internalNoteId}>{crmCopy.members.internalNoteLabel}</label>
                  <Badge tone="warning">{crmCopy.members.internalNoteBadge}</Badge>
                </div>
                <textarea
                  id={internalNoteId}
                  className="feature-input"
                  readOnly
                  placeholder={crmCopy.members.internalNotePlaceholder}
                />
              </div>
            </ReviewDetails></div>
          </div>
          <div className="feature-actions crm-review-actions">
            <Button disabled>{crmCopy.members.requestRevisionAction}</Button>
            <Button disabled>{crmCopy.members.rejectAction}</Button>
            <Button primary disabled>{crmCopy.members.approveAction}</Button>
          </div>
        </Panel>
      </div>
    </Page>
    </div>
  )
}

export function MemberDetail({ data, scope, id }: CrmContext & { id: string }) {
  const customer = data.customers.find(item => item.status === crmCopy.statuses.member && item.memberId === id)
  const back = workspace(scope.storeId, 'members')
  if (!customer) return <Missing back={back} label={crmCopy.members.memberListLabel} />

  return (
    <Page
      title={customer.name}
      description={contact(customer)}
      actions={<Button disabled>{crmCopy.members.revokeMembershipAction}</Button>}
    >
      <Breadcrumb to={back} label={crmCopy.members.memberListLabel} current={customer.name} />
      <div className="feature-split">
        <div className="feature-stack">
          <Panel
            title={crmCopy.members.membershipStatusTitle}
            actions={<LinkButton to={customerPath(scope.storeId, customer.id)}>{crmCopy.members.viewProfileAction}</LinkButton>}
          >
            <div className="feature-toolbar">{customerBadge(customer)}</div>
            <dl className="crm-detail-list">
              <div><dt>{crmCopy.members.bookIdLabel}</dt><dd className="crm-mono">{customer.memberId}</dd></div>
              <div><dt>{crmCopy.members.memberSinceLabel}</dt><dd>{customer.memberSince ?? commonCopy.dash}</dd></div>
              <div><dt>{crmCopy.members.memberReviewerLabel}</dt><dd>{customer.memberReviewer ?? commonCopy.dash}</dd></div>
            </dl>
          </Panel>
          <Panel title={crmCopy.members.pricingPolicyTitle}>
            <div className="crm-policy-list">
              <div className="crm-policy-row">
                <div className="crm-policy-copy">
                  <strong>{crmCopy.pricing.title}</strong>
                  <p className="feature-muted">{crmCopy.pricing.description}</p>
                </div>
                <div className="crm-policy-controls">
                  <Badge tone="success">{crmCopy.members.tariffActiveLockedBadge}</Badge>
                  <input
                    type="checkbox"
                    role="switch"
                    className="crm-switch"
                    checked
                    disabled
                    aria-label={crmCopy.members.regularTariffSwitchAria}
                  />
                </div>
              </div>
              <div className="crm-policy-row">
                <div className="crm-policy-copy">
                  <strong>{crmCopy.members.memberTariffTitle}</strong>
                  <p className="feature-muted">{crmCopy.members.memberTariffDescription}</p>
                </div>
                <div className="crm-policy-controls">
                  <Badge tone="warning">{crmCopy.members.tariffProposalLockedBadge}</Badge>
                  <input
                    type="checkbox"
                    role="switch"
                    className="crm-switch"
                    checked={false}
                    disabled
                    aria-label={crmCopy.members.memberTariffSwitchAria}
                  />
                </div>
              </div>
            </div>
          </Panel>
        </div>
        <Panel title={crmCopy.members.revocationAuditTitle} description={crmCopy.members.revocationAuditDescription}>
          <div className="crm-audit-list">
            <div className="crm-audit-item">
              <strong>{crmCopy.members.revocationReasonLabel}</strong>
              <p className="feature-muted">{crmCopy.members.revocationReasonValue}</p>
            </div>
            <div className="crm-audit-item">
              <strong>{crmCopy.members.revocationReceiptLabel}</strong>
              <p className="feature-muted">{crmCopy.members.revocationReceiptValue}</p>
            </div>
          </div>
        </Panel>
      </div>
    </Page>
  )
}
