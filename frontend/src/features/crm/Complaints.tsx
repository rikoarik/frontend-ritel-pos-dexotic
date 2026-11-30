import './relations.css'
import { useCallback, useEffect, useId, useState, useSyncExternalStore, type FormEvent } from 'react'
import { type Complaint } from '../../application/contracts'
import { commonCopy, crmCopy } from '../../copy'
import { useModalFocus } from '../../design/useModalFocus'
import {
  Badge,
  Button,
  FormField,
  LinkButton,
  Notice,
  Page,
  Panel,
  Search,
  Select,
  Table,
  Tabs,
  Toast,
  useFilter,
  workspace,
} from '../ui'
import { Breadcrumb, complaintPath, customerPath, PaginationSummary, type CrmContext } from './presentation'

const mobileQuery = '(max-width: 620px)'
const subscribeMobile = (callback: () => void) => {
  const query = window.matchMedia(mobileQuery)
  query.addEventListener('change', callback)
  return () => query.removeEventListener('change', callback)
}
const isMobile = () => window.matchMedia(mobileQuery).matches
const isServer = () => false

function complaintStatusTone(status: Complaint['status']) {
  if (status === crmCopy.statuses.completed) return 'success' as const
  if (status === crmCopy.statuses.inProgress) return 'info' as const
  return 'warning' as const
}

export function Complaints({ data, scope }: CrmContext) {
  const filter = useFilter()
  const [status, setStatus] = useState<string>(commonCopy.statuses.all)
  const [channel, setChannel] = useState<string>(crmCopy.complaints.channelOptions[0])
  const hasFilter =
    filter.query.trim().length > 0 ||
    status !== commonCopy.statuses.all ||
    channel !== crmCopy.complaints.channelOptions[0]
  const items = data.complaints.filter(
    (item) =>
      (status === commonCopy.statuses.all || status === item.status) &&
      (channel === crmCopy.complaints.channelOptions[0] || item.channel === channel) &&
      filter.matches(item.title, item.id, item.assignee, item.orderId ?? '', item.channel ?? ''),
  )

  return (
    <Page
      title={crmCopy.complaints.title}
      description={crmCopy.complaints.description}
      actions={<Button primary disabled>{crmCopy.complaints.newComplaintAction}</Button>}
    >
      <div className="crm-complaints-toolbar">
        <Search value={filter.query} onChange={filter.setQuery} label={crmCopy.complaints.searchLabel} />
        <Tabs
          items={crmCopy.complaints.statusTabs}
          selected={status}
          onSelect={setStatus}
          label={crmCopy.complaints.statusTabsAria}
        />
        <Select
          className="feature-input crm-channel-select"
          aria-label={crmCopy.complaints.channelSelectAria}
          value={channel}
          onChange={setChannel}
          options={crmCopy.complaints.channelOptions.map((option) => ({ value: option, label: option }))}
        />
        {hasFilter && (
          <Button
            onClick={() => {
              filter.setQuery('')
              setStatus(commonCopy.statuses.all)
              setChannel(crmCopy.complaints.channelOptions[0])
            }}
          >
            {commonCopy.actions.resetFilter}
          </Button>
        )}
      </div>
      <Table
        columns={crmCopy.complaints.columns}
        empty={crmCopy.complaints.empty}
        rows={items.map((item) => {
          const customer = data.customers.find((person) => person.id === item.customerId)
          return {
            id: item.id,
            cells: [
              <div className="crm-order-meta">
                <strong>{item.id}</strong>
                <small>{item.title}</small>
                {customer && <small>{customer.name}</small>}
              </div>,
              item.channel ? <Badge tone="info">{item.channel}</Badge> : commonCopy.dash,
              item.orderId ?? commonCopy.dash,
              item.assignee,
              <Badge tone={complaintStatusTone(item.status)}>{item.status}</Badge>,
              <LinkButton to={complaintPath(scope.storeId, item.id)}>{commonCopy.actions.open}</LinkButton>,
            ],
          }
        })}
      />
      <Notice>
        <strong>{crmCopy.complaints.isolationNoticeTitle}</strong>
        <p>{crmCopy.complaints.isolationNoticeBody}</p>
      </Notice>
      <PaginationSummary shown={items.length} total={data.complaints.length} entity={crmCopy.complaints.paginationEntity} />
    </Page>
  )
}

export function ComplaintDetail({ data, scope, session, api, refresh, item }: CrmContext & { item: Complaint }) {
  const visibilitySelectId = useId()
  const followUpHeadingId = useId()
  const customer = data.customers.find((person) => person.id === item.customerId)
  const [visibility, setVisibility] = useState<'Publik' | 'Internal'>('Internal')
  const [message, setMessage] = useState('')
  const [messageTouched, setMessageTouched] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [sheetOpen, setSheetOpen] = useState(false)
  const mobile = useSyncExternalStore(subscribeMobile, isMobile, isServer)

  const messageLabel =
    visibility === commonCopy.statuses.public
      ? crmCopy.complaints.publicOption
      : crmCopy.complaints.internalOption
  const messageError =
    (submitted || messageTouched) && !message.trim()
      ? commonCopy.validation.required(messageLabel)
      : undefined

  const closeSheet = useCallback(() => setSheetOpen(false), [])
  useEffect(() => {
    if (!mobile && sheetOpen) setSheetOpen(false)
  }, [mobile, sheetOpen])
  const sheetRef = useModalFocus<HTMLDivElement>(closeSheet, sheetOpen && mobile)

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSubmitted(true)
    if (!message.trim()) {
      const form = event.currentTarget
      queueMicrotask(() => {
        form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      })
      return
    }
    try {
      api.appendComplaintFollowUp(session, scope, item.id, { message, visibility })
      setMessage('')
      setMessageTouched(false)
      setSubmitted(false)
      setSuccess(crmCopy.complaints.savedStatus)
      setSheetOpen(false)
      refresh()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : crmCopy.complaints.saveErrorFallback)
    }
  }

  return (
    <div className="crm-complaint-detail-page">
      <Page
        title={`${item.id} — ${item.title}`}
        description={[customer?.name, item.orderId, item.assignee].filter(Boolean).join(' · ')}
        actions={
          <>
            <LinkButton to={customerPath(scope.storeId, item.customerId)}>
              {crmCopy.complaints.viewCustomerAction}
            </LinkButton>
            <Button primary disabled>{crmCopy.complaints.markCompletedAction}</Button>
          </>
        }
      >
        <Breadcrumb to={workspace(scope.storeId, 'complaints')} label={crmCopy.complaints.breadcrumbRoot} current={item.id} />
        {success && <Toast tone="success" message={success} onDismiss={() => setSuccess('')} closeLabel={commonCopy.feedback.closeToast} />}
        <div className="feature-toolbar">
          <Badge tone={complaintStatusTone(item.status)}>{item.status}</Badge>
          {item.channel && <Badge tone="info">{item.channel}</Badge>}
        </div>
        <div className="feature-split">
          <Panel title={crmCopy.complaints.timelineTitle}>
            <ol className="crm-note-timeline">
              {item.timeline.map((note) => {
                const isPublic = note.visibility === commonCopy.statuses.public
                return (
                  <li key={note.id} className={`crm-note-card ${isPublic ? '' : 'crm-note-card--internal'}`}>
                    <div className="crm-note-card-head">
                      {isPublic ? (
                        <Badge tone="info">{crmCopy.complaints.publicNoteBadge}</Badge>
                      ) : (
                        <Badge tone="warning">{crmCopy.complaints.internalNoteBadge}</Badge>
                      )}
                      {note.time && <small>{note.time}</small>}
                    </div>
                    <p className="crm-note-body">{note.message}</p>
                  </li>
                )
              })}
            </ol>
          </Panel>
          <div
            ref={sheetRef}
            className={sheetOpen && mobile ? 'crm-followup-slot crm-followup-slot--open' : 'crm-followup-slot'}
            role={sheetOpen && mobile ? 'dialog' : undefined}
            aria-modal={sheetOpen && mobile ? true : undefined}
            aria-labelledby={sheetOpen && mobile ? followUpHeadingId : undefined}
          >
            <div className="crm-sheet-backdrop" aria-hidden="true" onClick={closeSheet} />
            <section className="feature-panel crm-followup-panel">
              <div className="crm-sheet-handle" aria-hidden="true" />
              <header className="feature-panel-head">
                <h2 id={followUpHeadingId}>
                  {sheetOpen && mobile
                    ? crmCopy.complaints.mobileFollowUpSheetTitle(item.id)
                    : crmCopy.complaints.followUpTitle}
                </h2>
              </header>
              <form className="feature-form" noValidate onSubmit={save}>
                <div className="rp-field">
                  <label htmlFor={visibilitySelectId}>{crmCopy.complaints.visibilityLabel}</label>
                  <Select
                    id={visibilitySelectId}
                    className="feature-input"
                    aria-label={crmCopy.complaints.visibilityLabel}
                    value={visibility}
                    onChange={(value) => setVisibility(value === 'Publik' ? 'Publik' : 'Internal')}
                    options={[
                      { value: 'Internal', label: crmCopy.complaints.internalOption },
                      { value: 'Publik', label: crmCopy.complaints.publicOption },
                    ]}
                  />
                </div>
                <label>
                  {crmCopy.complaints.statusLabel}
                  <input className="feature-input" value={item.status} readOnly />
                </label>
                <FormField label={messageLabel} error={messageError} required>
                  {(fieldProps) => (
                    <textarea
                      {...fieldProps}
                      className="feature-input"
                      required
                      value={message}
                      onBlur={() => setMessageTouched(true)}
                      onChange={(e) => setMessage(e.currentTarget.value)}
                    />
                  )}
                </FormField>
                <Notice tone="warning">
                  <strong>{crmCopy.complaints.noStockCashTitle}</strong>
                  <p>{crmCopy.complaints.noStockCashDescription}</p>
                </Notice>
                {error && <Notice tone="error">{error}</Notice>}
                <div className="feature-actions crm-followup-actions">
                  {sheetOpen && mobile && <Button onClick={closeSheet}>{commonCopy.actions.cancel}</Button>}
                  <Button type="submit" primary disabled={!message.trim()}>
                    {crmCopy.complaints.saveFollowUpAction}
                  </Button>
                </div>
              </form>
            </section>
          </div>
        </div>
        <div className="crm-mobile-followup-bar">
          <Button primary onClick={() => setSheetOpen(true)}>
            {crmCopy.complaints.mobileFollowUpTrigger}
          </Button>
        </div>
      </Page>
    </div>
  )
}
