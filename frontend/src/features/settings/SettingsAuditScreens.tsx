import { ArrowLeft, ArrowRight, Building2, ClipboardList, ReceiptText, Shield, Users, UserRound, Bell, Bot, Store, Boxes, BadgeCheck } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Activity, AdminData } from '../../application/contracts'
import { settingsCopy } from '../../copy/settings'
import { Badge, Button, LinkButton, Notice, Page, Panel, Search, Select, Table, workspace } from '../ui'
import './settings.css'

export type SettingsAuditScreenProps = Readonly<{
  section: string
  data: AdminData
  storeId: string
}>

const iconByRoute = {
  'settings/organization': Building2,
  'settings/store': Store,
  'settings/team': Users,
  'settings/roles': Shield,
  'account/security': UserRound,
  'settings/pos': ReceiptText,
  'settings/policies': Boxes,
  'settings/membership': BadgeCheck,
  'settings/notifications': Bell,
  'settings/chat': Bot,
  audit: ClipboardList,
} as const

function SettingsIndex({ storeId }: Readonly<{ storeId: string }>) {
  const copy = settingsCopy.index
  return <Page title={copy.title} description={copy.description}>
    <div className="settings-hub">
      {copy.groups.map((group) => <section className="settings-group" key={group.title} aria-labelledby={`settings-${group.title}`}>
        <h2 id={`settings-${group.title}`}>{group.title}</h2>
        <div className="settings-card-grid">
          {group.items.map((item) => {
            const Icon = iconByRoute[item.route]
            return <Link className="settings-card" key={item.route} to={workspace(storeId, item.route)}>
              <span className="settings-card-icon"><Icon size={18} strokeWidth={1.5} aria-hidden="true" /></span>
              <span className="settings-card-copy"><strong>{item.title}</strong><small>{item.description}</small></span>
              <ArrowRight className="settings-card-arrow" size={16} strokeWidth={1.5} aria-hidden="true" />
            </Link>
          })}
        </div>
      </section>)}
    </div>
  </Page>
}

function PolicySwitch({ label, checked, locked = false }: Readonly<{ label: string; checked: boolean; locked?: boolean }>) {
  return <label className="settings-policy-row">
    <span>{label}{locked && <small>{settingsCopy.policies.lockedNote}</small>}</span>
    <input type="checkbox" role="switch" aria-label={label} checked={checked} disabled readOnly />
  </label>
}

function PosSettings({ storeName }: Readonly<{ storeName: string }>) {
  const copy = settingsCopy.pos
  return <Page title={copy.title} description={copy.description}>
    <div className="settings-content-grid">
      <Panel title={copy.identityTitle} description={storeName}>
        <div className="settings-form-preview">
          <label>{copy.receiptTitle}<input className="feature-input" disabled placeholder={copy.valueUnavailable} /></label>
          <label>{copy.closingMessage}<textarea className="feature-input" disabled placeholder={copy.valueUnavailable} /></label>
        </div>
        <div className="settings-policy-list">
          <PolicySwitch label={copy.paymentPolicy} checked />
          <PolicySwitch label={copy.shiftPolicy} checked />
        </div>
        <Button primary disabled>{copy.save}</Button>
        <p className="settings-muted">{copy.unavailable}</p>
      </Panel>
      <Panel title={copy.previewTitle} description={copy.transaction}>
        <div className="settings-receipt-preview" aria-label={`Pratinjau struk ${copy.transaction}`}>
          <strong>{storeName}</strong>
          <small>{copy.transaction}</small>
          <div><span>{copy.productRice}</span><span>{copy.productRicePrice}</span></div>
          <div><span>{copy.productOil}</span><span>{copy.productOilPrice}</span></div>
          <div className="settings-receipt-total"><strong>{settingsCopy.audit.totalLabel}</strong><strong>{copy.total}</strong></div>
          <p>{settingsCopy.audit.receiptClosing}</p>
        </div>
      </Panel>
    </div>
  </Page>
}

function PolicySettings() {
  const copy = settingsCopy.policies
  return <Page title={copy.title} description={copy.description}>
    <div className="settings-content-grid">
      <Panel title={copy.activeTitle}>
        <div className="settings-policy-list">
          <PolicySwitch label={copy.pickup} checked />
          <PolicySwitch label={copy.separateItems} checked />
          <PolicySwitch label={copy.integerQuantity} checked />
        </div>
      </Panel>
      <Panel title={copy.lockedTitle}>
        <div className="settings-policy-list">
          <PolicySwitch label={copy.expiry} checked={false} locked />
          <PolicySwitch label={copy.postPrepareCancel} checked={false} locked />
        </div>
        <Notice tone="warning">{copy.lockedNote}</Notice>
      </Panel>
    </div>
  </Page>
}

function MembershipSettings() {
  const copy = settingsCopy.membership
  return <Page title={copy.title} description={copy.description}>
    <div className="settings-content-grid">
      <Panel title={copy.activeTitle}>
        <ul className="settings-facts"><li>{copy.anonymous}</li><li>{copy.memberNumber}</li><li>{copy.regularPrice}</li></ul>
      </Panel>
      <Panel title={copy.lockedTitle}>
        <PolicySwitch label={copy.specialPrice} checked={false} locked />
        <Notice tone="warning">{copy.lockedNote}</Notice>
      </Panel>
    </div>
  </Page>
}

function UnavailableSettings({ page }: Readonly<{ page: 'notifications' | 'chat' }>) {
  const copy = settingsCopy[page]
  return <Page title={copy.title} description={copy.description}>
    <Panel title={copy.unavailableTitle}><Notice>{copy.unavailable}</Notice></Panel>
  </Page>
}

function categoryOf(item: Activity) {
  return item.category ?? settingsCopy.audit.unknownAction
}

function activityDate(value: string) {
  const match = value.match(/^(\d{1,2}) (Jan|Feb|Mar|Apr|Mei|May|Jun|Jul|Agu|Aug|Sep|Okt|Oct|Nov|Des|Dec) (\d{4})$/)
  if (!match) return ''
  const months: Record<string, string> = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', Mei: '05', May: '05', Jun: '06', Jul: '07', Agu: '08', Aug: '08', Sep: '09', Okt: '10', Oct: '10', Nov: '11', Des: '12', Dec: '12' }
  return `${match[3]}-${months[match[2] ?? ''] ?? '01'}-${(match[1] ?? '').padStart(2, '0')}`
}

function AuditLog({ data, storeId }: Readonly<{ data: AdminData; storeId: string }>) {
  const copy = settingsCopy.audit
  const [query, setQuery] = useState('')
  const [actor, setActor] = useState<string>(copy.all)
  const [action, setAction] = useState<string>(copy.all)
  const [fromDate, setFromDate] = useState('2026-11-21')
  const [toDate, setToDate] = useState('2026-11-27')
  const actors = useMemo(() => [copy.all, ...new Set(data.activity.map((item) => item.actor).filter((value): value is string => Boolean(value)))], [data.activity, copy.all])
  const actions = useMemo(() => [copy.all, ...new Set(data.activity.map(categoryOf))], [data.activity, copy.all])
  const term = query.trim().toLocaleLowerCase('id')
  const items = data.activity.filter((item) =>
    (actor === copy.all || item.actor === actor)
    && (action === copy.all || categoryOf(item) === action)
    && (!fromDate || activityDate(item.time) >= fromDate)
    && (!toDate || activityDate(item.time) <= toDate)
    && (!term || [item.id, item.title, item.description, item.actor ?? '', categoryOf(item)].some((value) => value.toLocaleLowerCase('id').includes(term))),
  )
  const reset = () => { setQuery(''); setActor(copy.all); setAction(copy.all); setFromDate('2026-11-21'); setToDate('2026-11-27') }
  return <Page title={copy.title} description={copy.description(data.store.name)}>
    <div className="settings-audit-tools">
      <label className="settings-audit-date"><span>{copy.fromDate}</span><input type="date" value={fromDate} onChange={(event) => setFromDate(event.currentTarget.value)} /></label>
      <label className="settings-audit-date"><span>{copy.toDate}</span><input type="date" value={toDate} onChange={(event) => setToDate(event.currentTarget.value)} /></label>
      <Search label={copy.search} value={query} onChange={setQuery} />
      <Select aria-label={copy.actor} value={actor} onChange={setActor} options={actors.map((value) => ({ value, label: value === copy.all ? `${copy.actor}: ${value}` : value }))} />
      <Select aria-label={copy.action} value={action} onChange={setAction} options={actions.map((value) => ({ value, label: value === copy.all ? `${copy.action}: ${value}` : value }))} />
      {(query || actor !== copy.all || action !== copy.all || fromDate !== '2026-11-21' || toDate !== '2026-11-27') && <button className="feature-button" type="button" onClick={reset}>{copy.resetFilter}</button>}
    </div>
    <Panel>
      <Table columns={copy.columns} empty={copy.empty} rows={items.map((item) => ({
        id: item.id,
        cells: [item.time, item.actor ?? copy.dash, <Badge key={`${item.id}-category`}>{categoryOf(item)}</Badge>,
          <Link className="settings-audit-link" to={workspace(storeId, `audit/${encodeURIComponent(item.id)}`)}><strong>{item.title}</strong><small>{item.description}</small></Link>, data.store.name],
      }))} />
      <div className="settings-audit-foot"><span>{copy.count(items.length, data.activity.length)}</span><span>{copy.readOnly}</span></div>
    </Panel>
  </Page>
}

function AuditDetail({ data, storeId, activityId }: Readonly<{ data: AdminData; storeId: string; activityId: string }>) {
  const copy = settingsCopy.audit
  const item = data.activity.find((entry) => entry.id === activityId)
  if (!item) return <Page title={copy.detailTitle}><Panel><Notice tone="warning">{copy.missing}</Notice><LinkButton to={workspace(storeId, 'audit')}>{copy.back}</LinkButton></Panel></Page>
  const facts = [
    [copy.eventId, item.id], [copy.time, item.time], [copy.actorLabel, item.actor ?? copy.dash],
    [copy.actionLabel, categoryOf(item)], [copy.storeLabel, data.store.name], [copy.summaryLabel, `${item.title} · ${item.description}`],
  ]
  return <Page title={copy.detailTitle}>
    <Link className="settings-back-link" to={workspace(storeId, 'audit')}><ArrowLeft size={16} aria-hidden="true" />{copy.back}</Link>
    <Panel>
      <dl className="settings-audit-detail">{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      <p className="settings-muted">{copy.readOnly}</p>
    </Panel>
  </Page>
}

export function SettingsAuditScreens({ section, data, storeId }: SettingsAuditScreenProps) {
  const normalized = section.replace(/^\/+|\/+$/g, '')
  if (normalized === 'settings') return <SettingsIndex storeId={storeId} />
  if (normalized === 'settings/pos') return <PosSettings storeName={data.store.name} />
  if (normalized === 'settings/policies') return <PolicySettings />
  if (normalized === 'settings/membership') return <MembershipSettings />
  if (normalized === 'settings/notifications') return <UnavailableSettings page="notifications" />
  if (normalized === 'settings/chat') return <UnavailableSettings page="chat" />
  if (normalized === 'audit') return <AuditLog data={data} storeId={storeId} />
  const detailMatch = normalized.match(/^audit\/([^/]+)$/)
  if (detailMatch) return <AuditDetail data={data} storeId={storeId} activityId={decodeURIComponent(detailMatch[1])} />
  return <Page title={settingsCopy.access.deniedTitle}><Notice tone="warning">{settingsCopy.access.denied}</Notice></Page>
}
