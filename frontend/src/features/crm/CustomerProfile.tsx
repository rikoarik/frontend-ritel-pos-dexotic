import './customers.css'
import { X } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { type Customer } from '../../application/contracts'
import { commonCopy, crmCopy } from '../../copy'
import { Badge, Button, FormField, LinkButton, Metrics, Notice, number, Panel, rupiah, Tabs, Toast, workspace } from '../ui'
import { CustomerNotesTab, PurchaseHistoryTab, SupportChatsTab } from './CustomerRelationsTabs'
import { Pricing } from './Members'
import { Breadcrumb, contact, customerBadge, initials, memberPath, requestPath, type CrmContext } from './presentation'

function EditProfile({ customer, api, session, scope, refresh }: CrmContext & { customer: Customer }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [name, setName] = useState(customer.name)
  const [serviceNote, setServiceNote] = useState(customer.serviceNote ?? '')
  const [reason, setReason] = useState('')
  const [touched, setTouched] = useState({ name: false, reason: false })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const nameError =
    touched.name && !name.trim() && !error
      ? commonCopy.validation.required(crmCopy.editProfile.nameLabel)
      : undefined
  const reasonError =
    touched.reason && !reason.trim() && !error
      ? commonCopy.validation.required(crmCopy.editProfile.reasonLabel)
      : undefined

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formEl = event.currentTarget
    try {
      api.updateCustomer(session, scope, customer.id, {
        name,
        serviceNote,
        reason,
      })
      setError('')
      setTouched({ name: false, reason: false })
      setSuccess(crmCopy.editProfile.savedStatus)
      dialog.current?.close()
      refresh()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : crmCopy.editProfile.saveErrorFallback)
      queueMicrotask(() => {
        if (!name.trim()) {
          formEl.querySelector<HTMLElement>('input[name="name"]')?.focus()
        } else if (!reason.trim()) {
          formEl.querySelector<HTMLElement>('input[name="reason"]')?.focus()
        }
      })
    }
  }

  function closeDialog() {
    setError('')
    dialog.current?.close()
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className="feature-button"
        onClick={() => {
          setName(customer.name)
          setServiceNote(customer.serviceNote ?? '')
          setReason('')
          setTouched({ name: false, reason: false })
          setError('')
          setSuccess('')
          dialog.current?.showModal()
        }}
      >
        {crmCopy.editProfile.triggerAction}
      </button>
      {success && (
        <Toast
          tone="success"
          message={success}
          onDismiss={() => setSuccess('')}
          closeLabel={commonCopy.feedback.closeToast}
        />
      )}
      <dialog
        ref={dialog}
        className="feature-dialog crm-dialog"
        aria-labelledby="edit-profile-title"
        onCancel={() => setError('')}
        onClose={() => trigger.current?.focus()}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDialog()
        }}
      >
        <div className="crm-dialog-head">
          <h2 id="edit-profile-title">{crmCopy.editProfile.dialogTitle}</h2>
          <button
            type="button"
            className="rp-icon-control"
            aria-label={commonCopy.actions.close}
            onClick={closeDialog}
          >
            <X size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
        <form className="feature-form crm-dialog-body" noValidate onSubmit={save}>
          <FormField label={crmCopy.editProfile.nameLabel} error={nameError} required>
            {(fieldProps) => (
              <input
                {...fieldProps}
                className="feature-input"
                name="name"
                value={name}
                onBlur={() => setTouched((current) => ({ ...current, name: true }))}
                onChange={(event) => {
                  setName(event.currentTarget.value)
                  if (error) setError('')
                }}
                required
              />
            )}
          </FormField>
          <div className="crm-dialog-readonly">
            <span>{crmCopy.editProfile.maskedContactLabel}</span>
            <output className="feature-input">{contact(customer)}</output>
          </div>
          <label>
            {crmCopy.editProfile.serviceNoteLabel}
            <textarea
              className="feature-input"
              name="serviceNote"
              value={serviceNote}
              onChange={(event) => setServiceNote(event.currentTarget.value)}
            />
          </label>
          <FormField label={crmCopy.editProfile.reasonLabel} error={reasonError} required>
            {(fieldProps) => (
              <input
                {...fieldProps}
                className="feature-input"
                name="reason"
                value={reason}
                onBlur={() => setTouched((current) => ({ ...current, reason: true }))}
                onChange={(event) => {
                  setReason(event.currentTarget.value)
                  if (error) setError('')
                }}
                required
              />
            )}
          </FormField>
          <Notice>{crmCopy.editProfile.membershipNotice}</Notice>
          {error && <Notice tone="error">{error}</Notice>}
          <div className="feature-actions crm-dialog-actions">
            <Button onClick={closeDialog}>{commonCopy.actions.cancel}</Button>
            <Button type="submit" primary>
              {commonCopy.actions.saveChanges}
            </Button>
          </div>
        </form>
      </dialog>
    </>
  )
}

export function Profile({ customer, ...context }: CrmContext & { customer: Customer }) {
  const { data, scope } = context
  const [tab, setTab] = useState<string>(crmCopy.profile.tabs[0])
  const orders = data.orders.filter((item) => item.customerId === customer.id)
  const complaints = data.complaints.filter((item) => item.customerId === customer.id)
  const openComplaints = complaints.filter((item) => item.status !== crmCopy.statuses.completed).length
  const sessions = data.sessions.filter((item) => item.customerId === customer.id)
  const requests = data.memberRequests.filter((item) => item.customerId === customer.id)

  return (
    <div className="feature-page">
      <Breadcrumb to={workspace(scope.storeId, 'customers')} label={crmCopy.profile.breadcrumbRoot} current={customer.name} />

      <section className="crm-profile-hero">
        <div className="crm-profile-hero-main">
          <div className="feature-avatar crm-profile-hero-avatar" aria-hidden="true">
            {initials(customer.name)}
          </div>
          <div className="crm-profile-hero-meta">
            <div className="crm-profile-hero-title">
              <h1>{customer.name}</h1>
              {customerBadge(customer)}
              {customer.segment && <Badge tone="info">{customer.segment}</Badge>}
              {customer.memberId && <Badge>{customer.memberId}</Badge>}
            </div>
            <p className="feature-muted">{contact(customer)}</p>
          </div>
        </div>
        <div className="feature-actions crm-profile-actions">
          <EditProfile {...context} customer={customer} />
          <Button disabled>{crmCopy.profile.logComplaintAction}</Button>
          <Button primary disabled>
            {crmCopy.profile.requestVerificationAction}
          </Button>
        </div>
      </section>

      <Metrics
        items={[
          {
            label: crmCopy.profile.metrics.paidSpend,
            value: rupiah(customer.paidTotal),
            badge: <Badge tone="success">{crmCopy.statuses.paid}</Badge>,
            detail: crmCopy.profile.metrics.paidSpendDetail,
          },
          {
            label: crmCopy.profile.metrics.pendingPayment,
            value: rupiah(customer.unpaidTotal),
            badge: <Badge tone="warning">{crmCopy.statuses.unpaid}</Badge>,
            detail: crmCopy.profile.metrics.pendingPaymentDetail,
          },
          {
            label: crmCopy.profile.metrics.linkedTransactions,
            value: number(orders.length),
            detail: crmCopy.profile.metrics.linkedTransactionsDetail,
          },
          {
            label: crmCopy.profile.metrics.complaintsAndSupport,
            value: number(complaints.length),
            detail: crmCopy.profile.metrics.complaintsDetail(number(openComplaints)),
          },
        ]}
      />

      <Tabs items={crmCopy.profile.tabs} selected={tab} onSelect={setTab} label={crmCopy.profile.tabsAria} />

      {tab === crmCopy.profile.tabs[0] && <PurchaseHistoryTab orders={orders} complaints={complaints} />}
      {tab === crmCopy.profile.tabs[1] && (
        <Panel title={crmCopy.profile.membershipPanelTitle}>
          <Pricing />
          {customer.memberId && (
            <div>
              <LinkButton to={memberPath(scope.storeId, customer.memberId)}>
                {crmCopy.profile.memberDetailAction}
              </LinkButton>
            </div>
          )}
          {requests.map((request) => (
            <div className="feature-record" key={request.id}>
              <span>
                {request.id} · {request.status}
              </span>
              <LinkButton to={requestPath(scope.storeId, request.id)}>{commonCopy.actions.review}</LinkButton>
            </div>
          ))}
        </Panel>
      )}
      {tab === crmCopy.profile.tabs[2] && <SupportChatsTab sessions={sessions} scopeId={scope.storeId} />}
      {tab === crmCopy.profile.tabs[3] && (
        <CustomerNotesTab customer={customer} complaints={complaints} scopeId={scope.storeId} />
      )}
    </div>
  )
}
