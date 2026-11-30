import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Badge, Button, FormField, Metrics, Notice, Page, Panel, Timeline, Toast, rupiah } from '../ui'
import { isValidPhone } from '../../design'
import { customerAccountCopy as copy } from '../../copy/customerAccount'
import { commonCopy } from '../../copy/common'
import { EmptyStateArtwork } from '../../design/EmptyStateArtwork'
import type { CustomerAccountScreensProps, CustomerOrderView } from './types'
import './customerAccount.css'
import { CancelOrderDialog } from './CancelOrderDialog'

const path = (basePath: string | undefined, section: string) => `${(basePath ?? '/customer').replace(/\/$/, '')}/${section}`

function OrderCard({ order, basePath }: Readonly<{ order: CustomerOrderView; basePath?: string }>) {
  const detail = path(basePath, `orders/${encodeURIComponent(order.id)}`)
  return <article className="customer-order-card">
    <header><div><Link to={detail} className="customer-code">{order.id}</Link><p>{order.createdAt}</p></div><Badge tone={order.paymentStatus === copy.status.paid ? 'success' : 'warning'}>{order.status}</Badge></header>
    <div className="customer-order-card__summary"><span>{order.items.length} {copy.labels.types}</span><strong>{rupiah(order.total)}</strong></div>
    <Link className="customer-inline-link" to={detail}>{copy.orders.detail} <span aria-hidden="true">→</span></Link>
  </article>
}

function Orders({ orders = [], basePath }: Pick<CustomerAccountScreensProps, 'orders' | 'basePath'>) {
  return <Page title={copy.orders.title} description={copy.account.intro}>
    <Panel title={copy.orders.title}>
      {orders.length ? <div className="customer-order-list">{orders.map(order => <OrderCard key={order.id} order={order} basePath={basePath} />)}</div> : <div className="customer-empty"><EmptyStateArtwork kind="orders" /><p>{copy.orders.empty}</p></div>}
    </Panel>
  </Page>
}

function OrderDetail({ order, onCancelOrder, basePath }: Readonly<{ order?: CustomerOrderView; onCancelOrder?: (id: string) => void; basePath?: string }>) {
  const [confirmCancel, setConfirmCancel] = useState(false)
  if (!order) return <Page title={copy.orders.detail}><Notice>{copy.orders.unavailable}</Notice></Page>
  const canCancel = order.status === copy.status.new && order.canCancel !== false && Boolean(onCancelOrder)
  return <Page title={`${copy.orders.detail} ${order.id}`} description={order.createdAt}>
    <div className="customer-detail-grid">
      <Panel title={copy.orders.detail}>
        <div className="customer-status-row"><Badge tone={order.status === copy.status.ready ? 'info' : order.status === copy.status.completed ? 'success' : 'warning'}>{order.status}</Badge><span>{order.paymentStatus}</span></div>
        {order.pickupCode && <div className="customer-pickup"><span>{copy.labels.pickupCode}</span><strong>{order.pickupCode}</strong>{order.locker && <small>{copy.labels.locker} {order.locker}</small>}</div>}
        <h3>{copy.orders.items}</h3>
        <ul className="customer-item-list">{order.items.map((item, i) => <li key={`${item.name}-${i}`}><span>{item.name}<small>{item.quantity} {item.unit} × {rupiah(item.unitPrice)}</small></span><strong>{rupiah(item.subtotal)}</strong></li>)}</ul>
        <div className="customer-total"><span>{copy.receipt.total}</span><strong>{rupiah(order.total)}</strong></div>
        {order.paymentStatus === copy.status.unpaid && <p className="customer-muted">{copy.labels.storeCash}</p>}
        {order.status === copy.status.new && <div className="customer-action"><Button variant="destructive" disabled={!canCancel} onClick={() => setConfirmCancel(true)}>{copy.orders.cancel}</Button>{!canCancel && <small>{copy.orders.cancelLocked}</small>}</div>}
        {order.status !== copy.status.new && <p className="customer-muted">{copy.orders.cancelLocked}</p>}
        {order.receiptId && order.paymentStatus === copy.status.paid && <Link className="customer-inline-link" to={path(basePath, `orders/${encodeURIComponent(order.id)}/receipt`)}>{copy.orders.receipt} · {order.receiptId}</Link>}
      </Panel>
      <Panel title={copy.orders.timeline}><Timeline items={(order.timeline ?? []).map(item => ({ id: item.id, title: item.title, description: item.detail ?? '', time: item.time }))} empty={copy.orders.unavailable} /></Panel>
    </div>
    {confirmCancel && canCancel && <CancelOrderDialog orderId={order.id} onDismiss={() => setConfirmCancel(false)} onConfirm={() => {
      setConfirmCancel(false)
      onCancelOrder?.(order.id)
    }} />}
  </Page>
}

function Receipt({ order }: Readonly<{ order?: CustomerOrderView }>) {
  if (!order?.receiptId || order.paymentStatus !== copy.status.paid) return <Page title={copy.receipt.title}><Notice>{copy.orders.unavailable}</Notice></Page>
  return <Page title={copy.receipt.title} description={`${order.id} · ${order.receiptId}`}>
    <Panel title={copy.receipt.title} description={copy.receipt.readOnly}>
      <div className="customer-receipt-head"><strong>{order.id}</strong><span>{order.createdAt}</span></div>
      <ul className="customer-item-list">{order.items.map((item, i) => <li key={`${item.name}-${i}`}><span>{item.name}<small>{item.quantity} {item.unit} × {rupiah(item.unitPrice)}</small></span><strong>{rupiah(item.subtotal)}</strong></li>)}</ul>
      <div className="customer-total"><span>{copy.receipt.total}</span><strong>{rupiah(order.total)}</strong></div>
      {order.cashTendered !== undefined && <div className="customer-receipt-money"><span>{copy.receipt.paid}</span><strong>{rupiah(order.cashTendered)}</strong></div>}
      {order.change !== undefined && <div className="customer-receipt-money"><span>{copy.receipt.change}</span><strong>{rupiah(order.change)}</strong></div>}
      <p className="customer-muted">{copy.receipt.readOnly}</p>
    </Panel>
  </Page>
}

function Membership({ membership }: Pick<CustomerAccountScreensProps, 'membership'>) {
  const value = membership
  return <Page title={copy.membership.title} description={copy.account.intro}>
    <div className="customer-detail-grid">
      <Panel title={copy.membership.title}>
        {value ? <><div className="customer-status-row"><Badge tone={value.status === copy.membership.active ? 'success' : 'info'}>{value.status}</Badge>{value.memberId && <code className="customer-code">{value.memberId}</code>}</div>
          {value.applicationId && <dl className="customer-facts"><div><dt>{copy.labels.number}</dt><dd>{value.applicationId}</dd></div>{value.bookNumber && <div><dt>{copy.labels.bookNumber}</dt><dd>{value.bookNumber}</dd></div>}{value.submittedAt && <div><dt>{copy.labels.submitted}</dt><dd>{value.submittedAt}</dd></div>}</dl>}
          {value.publicReason && <Notice>{value.publicReason}</Notice>}
        </> : <p className="customer-empty">{copy.labels.noMembership}</p>}
        <div className="customer-policy-card"><span>{copy.membership.special}</span><strong>{copy.membership.locked}</strong><p>{copy.membership.policy}</p></div>
        <p className="customer-muted">{copy.membership.reviewLocked}</p>
      </Panel>
      <Panel title={copy.labels.benefits}><Metrics items={[{ label: copy.labels.currentRate, value: copy.membership.regular }, { label: copy.labels.specialRate, value: copy.membership.locked }]} /><p className="customer-muted">{copy.membership.nik}</p></Panel>
    </div>
  </Page>
}

function AccountHome({ profile, membership, onSignOut, basePath }: Pick<CustomerAccountScreensProps, 'profile' | 'membership' | 'onSignOut' | 'basePath'>) {
  return <Page title={copy.account.title} description={copy.account.intro}>
    <Panel title={profile.name} description={profile.email} actions={<Badge tone="success">{membership?.status ?? profile.membershipStatus ?? copy.account.active}</Badge>}>
      <dl className="customer-facts customer-facts--grid"><div><dt>{copy.profile.phone}</dt><dd>{profile.phone}</dd></div>{profile.address && <div><dt>{copy.profile.address}</dt><dd>{profile.address}</dd></div>}<div><dt>{copy.account.member}</dt><dd>{membership?.memberId ?? profile.memberId ?? '—'}</dd></div></dl>
    </Panel>
    <div className="customer-account-links">
      <Link to={path(basePath, 'account/membership')}><span className="customer-link-icon">01</span><span><strong>{copy.account.member}</strong><small>{membership?.status ?? copy.membership.regular}</small></span><b aria-hidden="true">→</b></Link>
      <Link to={path(basePath, 'account/history')}><span className="customer-link-icon">02</span><span><strong>{copy.account.history}</strong><small>{copy.labels.historyHint}</small></span><b aria-hidden="true">→</b></Link>
      <Link to={path(basePath, 'account/edit')}><span className="customer-link-icon">03</span><span><strong>{copy.account.edit}</strong><small>{profile.phone}</small></span><b aria-hidden="true">→</b></Link>
      <Link to={path(basePath, 'account/security')}><span className="customer-link-icon">04</span><span><strong>{copy.account.security}</strong><small>{copy.labels.securityHint}</small></span><b aria-hidden="true">→</b></Link>
    </div>
    <Panel title={copy.account.signOut}><p>{copy.account.privacy}</p><Button variant="secondary" disabled={!onSignOut} onClick={onSignOut}>{copy.account.signOut}</Button>{!onSignOut && <small className="customer-muted">{copy.account.signOutLocked}</small>}</Panel>
  </Page>
}

function EditProfile({ profile, onSaveProfile, basePath }: Pick<CustomerAccountScreensProps, 'profile' | 'onSaveProfile' | 'basePath'>) {
  const [name, setName] = useState(profile.name); const [phone, setPhone] = useState(profile.phone); const [address, setAddress] = useState(profile.address ?? '')
  const [touched, setTouched] = useState<{ name?: boolean; phone?: boolean }>({})
  const [submitted, setSubmitted] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [failed, setFailed] = useState(false)
  const nameError = (touched.name || submitted) && !name.trim() ? commonCopy.validation.required(copy.profile.name) : undefined
  const phoneError = (touched.phone || submitted)
    ? (!phone.trim() ? commonCopy.validation.required(copy.profile.phone) : !isValidPhone(phone) ? commonCopy.validation.invalidPhone : undefined)
    : undefined
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    if (!name.trim() || !phone.trim() || !isValidPhone(phone)) {
      event.currentTarget.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      return
    }
    if (!onSaveProfile) return
    try { onSaveProfile({ name, phone, address }); setFailed(false); setFeedback(copy.profile.saved) }
    catch { setFailed(true); setFeedback(copy.profile.failed) }
  }
  return <Page title={copy.profile.title}>
    <Panel title={copy.profile.title}><form className="customer-form" noValidate onSubmit={submit}>
      <FormField label={copy.profile.name} error={nameError}>
        {(fieldProps) => <input {...fieldProps} required value={name} onBlur={() => setTouched(current => ({ ...current, name: true }))} onChange={e => setName(e.currentTarget.value)} />}
      </FormField>
      <label>{copy.profile.email}<input type="email" value={profile.email} readOnly aria-describedby="customer-email-policy" /></label>
      <small id="customer-email-policy">{copy.profile.emailImmutable}</small>
      <FormField label={copy.profile.phone} error={phoneError}>
        {(fieldProps) => <input {...fieldProps} required type="tel" value={phone} onBlur={() => setTouched(current => ({ ...current, phone: true }))} onChange={e => setPhone(e.currentTarget.value)} />}
      </FormField>
      <label>{copy.labels.address}<textarea value={address} onChange={e => setAddress(e.currentTarget.value)} /></label>
      <div className="customer-form-actions"><Button type="submit" primary disabled={!onSaveProfile}>{copy.profile.save}</Button><Link className="customer-inline-link" to={path(basePath, 'account')}>{copy.profile.cancel}</Link></div>
      {feedback && <Toast tone={failed ? 'error' : 'success'} message={feedback} onDismiss={() => setFeedback('')} closeLabel={commonCopy.feedback.closeToast} />}
      {!onSaveProfile && <Notice>{copy.profile.locked}</Notice>}
    </form></Panel>
  </Page>
}

function History({ orders = [], supportThreads = [], basePath }: Pick<CustomerAccountScreensProps, 'orders' | 'supportThreads' | 'basePath'>) {
  return <Page title={copy.account.history} description={copy.account.intro}>
    <Panel title={copy.orders.title}>{orders.length ? <div className="customer-order-list">{orders.map(order => <OrderCard key={order.id} order={order} basePath={basePath} />)}</div> : <div className="customer-empty"><EmptyStateArtwork kind="orders" /><p>{copy.orders.empty}</p></div>}</Panel>
    <Panel title={copy.support.title} description={copy.support.publicOnly}>
      {supportThreads.length ? supportThreads.map(thread => <article className="customer-support-thread" key={thread.id}><header><strong>{thread.id}</strong><Badge>{thread.status}</Badge></header><h3>{thread.title}</h3>{thread.messages.map(message => <div className="customer-message" key={message.id}><strong>{message.author}</strong>{message.sentAt && <small>{message.sentAt}</small>}<p>{message.body}</p></div>)}</article>) : <div className="customer-empty"><EmptyStateArtwork kind="support" compact /><p>{copy.support.empty}</p></div>}
    </Panel>
  </Page>
}

function Security() {
  return <Page title={copy.security.title}><div className="customer-detail-grid"><Panel title={copy.labels.password}><Notice>{copy.security.passwordLocked}</Notice><Link className="customer-inline-link" to="/customer/recovery">{copy.security.reset}</Link></Panel><Panel title={copy.labels.devices}><Notice>{copy.security.sessionsLocked}</Notice></Panel></div><Panel title={copy.labels.privacy}><p>{copy.security.retention}</p></Panel></Page>
}

export function CustomerAccountScreens(props: CustomerAccountScreensProps) {
  const { section, profile, orders = [], membership, supportThreads, onSaveProfile, onCancelOrder, basePath } = props
  const id = section.startsWith('orders/') ? decodeURIComponent(section.split('/')[1] ?? '') : ''
  const order = orders.find(item => item.id === id)
  if (section === 'orders') return <Orders orders={orders} basePath={basePath} />
  if (section === 'orders/history' || section === 'account/history') return <History orders={orders} supportThreads={supportThreads} basePath={basePath} />
  if (section.endsWith('/receipt')) return <Receipt order={order} />
  if (section.endsWith('/support')) return <History orders={[]} supportThreads={supportThreads?.filter(thread => thread.id === id)} />
  if (section.startsWith('orders/')) return <OrderDetail order={order} onCancelOrder={onCancelOrder} basePath={basePath} />
  if (section === 'account/membership') return <Membership membership={membership} />
  if (section === 'account/security') return <Security />
  if (section === 'account/edit') return <EditProfile key={profile.email} profile={profile} onSaveProfile={onSaveProfile} basePath={basePath} />
  return <AccountHome profile={profile} membership={membership} onSignOut={props.onSignOut} basePath={basePath} />
}
