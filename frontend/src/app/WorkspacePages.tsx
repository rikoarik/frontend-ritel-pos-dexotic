import { lazy, Suspense, useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { Check, ChevronDown, Store as StoreIcon } from 'lucide-react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { AppShell, PageHeader, PageSkeleton, Panel } from '../design'
import type { CandidateApi, Session } from '../application/contracts'
import { canOpenArea, getWorkspaceArea, workspaceHome } from '../application/access'
import type { Store } from '../application/contracts'
import { adminCopy, commonCopy, inventoryCopy } from '../copy'
import { suppliersCopy } from '../copy/suppliers'
import { MessagePage } from './AuthPages'
import { platformLinks, platformMobileLinks, accountLabel, getWorkspaceLinks } from './navigation'
import type { PageProps } from './types'
import './staff-account.css'

const PlatformShell = lazy(() => import('../features/platform/shell/PlatformShell').then(({ PlatformShell }) => ({ default: PlatformShell })))
const PlatformScreens = lazy(() => import('../features/PlatformScreens').then(({ PlatformScreens }) => ({ default: PlatformScreens })))
const AdminScreens = lazy(() => import('../features/AdminScreens').then(({ AdminScreens }) => ({ default: AdminScreens })))
const CrmScreens = lazy(() => import('../features/CrmScreens').then(({ CrmScreens }) => ({ default: CrmScreens })))
const PosScreens = lazy(() => import('../features/PosScreens').then(({ PosScreens }) => ({ default: PosScreens })))
const OrdersScreens = lazy(() => import('../features/OrdersScreens').then(({ OrdersScreens }) => ({ default: OrdersScreens })))
const InventoryScreens = lazy(() => import('../features/InventoryScreens').then(({ InventoryScreens }) => ({ default: InventoryScreens })))
const SupplierScreens = lazy(() => import('../features/SupplierScreens').then(({ SupplierScreens }) => ({ default: SupplierScreens })))
const ReportsScreens = lazy(() => import('../features/ReportsScreens').then(({ ReportsWorkspace }) => ({ default: ReportsWorkspace })))
const SettingsAuditScreens = lazy(() => import('../features/settings/SettingsAuditScreens').then(({ SettingsAuditScreens }) => ({ default: SettingsAuditScreens })))
const StaffMobileHub = lazy(() => import('../features/admin/StaffMobileHub').then(({ StaffMobileHub }) => ({ default: StaffMobileHub })))
const StaffMobileStockLookup = lazy(() => import('../features/inventory/StaffMobileStockLookup').then(({ StaffMobileStockLookup }) => ({ default: StaffMobileStockLookup })))

function LoadingScreen() {
  return <PageSkeleton variant="section" label={commonCopy.loading} />
}

export function PlatformPage({ api, session, onSignOut }: PageProps) {
  const params = useParams()
  if (!session) return null
  if (session.role !== 'superadmin') return <MessagePage forbidden session={session} />
  const section = (params['*'] ?? '').replace(/\/+$/, '')
  return (
    <Suspense fallback={<LoadingScreen />}>
      <PlatformShell data={api.platform(session)} session={session} section={section}
        items={platformLinks} mobileItems={platformMobileLinks} onSignOut={onSignOut}>
        <PlatformScreens api={api} session={session} section={section} />
      </PlatformShell>
    </Suspense>
  )
}

function ScopePicker({ api, session, stores, current, organizationName, manageHref, onChange }: {
  api: CandidateApi
  session: Session
  stores: readonly Store[]
  current: Store
  organizationName?: string
  manageHref: string
  onChange: (storeId: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const listId = useId()
  const entries = stores.map((store) => ({
    store,
    shift: session.role === 'admin'
      ? api.admin(session, { organizationId: store.organizationId, storeId: store.id }).summary.activeShift
      : null,
  }))

  useEffect(() => {
    if (!open) return
    const dismiss = (event: PointerEvent) => {
      if (root.current && event.target instanceof Node && !root.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])

  if (stores.length <= 1) return <span>{current.name}</span>

  function openMenu() {
    setActive(Math.max(0, entries.findIndex((entry) => entry.store.id === current.id)))
    setOpen(true)
  }

  function commit(index: number) {
    const entry = entries[index]
    if (!entry) return
    setOpen(false)
    if (entry.store.id !== current.id) onChange(entry.store.id)
    trigger.current?.focus({ preventScroll: true })
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape' && open) {
      event.preventDefault()
      event.stopPropagation()
      setOpen(false)
      trigger.current?.focus()
      return
    }
    if (event.key === 'Tab' && open) { setOpen(false); return }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (open) setActive((value) => (value + 1) % entries.length)
      else openMenu()
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (open) setActive((value) => (value - 1 + entries.length) % entries.length)
      else openMenu()
      return
    }
    if ((event.key === 'Enter' || event.key === ' ') && open) {
      event.preventDefault()
      commit(active)
    }
  }

  return (
    <div ref={root} className="rp-store-switcher" onKeyDown={onKeyDown}>
      <button ref={trigger} type="button" role="combobox" aria-haspopup="listbox" aria-expanded={open}
        aria-controls={listId} aria-activedescendant={open ? `${listId}-${active}` : undefined}
        aria-label={commonCopy.shell.switchStoreAria} className="rp-store-switcher-trigger" data-open={open || undefined}
        onClick={() => (open ? setOpen(false) : openMenu())}>
        <StoreIcon size={16} strokeWidth={1.5} aria-hidden="true" />
        <span>{current.name}</span>
        <ChevronDown size={15} strokeWidth={1.5} aria-hidden="true" className="rp-store-switcher-chevron" />
      </button>
      {open && <div className="rp-store-switcher-panel">
        <small>{commonCopy.shell.storePickerHeading(organizationName)}</small>
        <ul id={listId} role="listbox" aria-label={commonCopy.shell.switchStoreAria}>
          {entries.map(({ store, shift }, index) => (
            <li key={store.id} id={`${listId}-${index}`} role="option" aria-selected={store.id === current.id}
              data-active={index === active || undefined} className="rp-store-option"
              onMouseEnter={() => setActive(index)} onClick={() => commit(index)}>
              <StoreIcon size={17} strokeWidth={1.5} aria-hidden="true" />
              <span className="rp-store-option-label">
                <strong>{store.name}</strong>
                <small>/s/{store.slug} · {store.publication} · {shift ? commonCopy.shell.activeShift : commonCopy.shell.noActiveShift}</small>
              </span>
              {store.id === current.id
                ? <Check size={17} strokeWidth={1.75} aria-hidden="true" />
                : store.publication !== 'Publik' && <span className="rp-store-option-state">{store.publication}</span>}
            </li>
          ))}
        </ul>
        <div className="rp-store-switcher-foot"><span>{commonCopy.shell.storePickerScopeNote}</span><Link to={manageHref}>{commonCopy.shell.storePickerScopeLink}</Link></div>
      </div>}
    </div>
  )
}

export function WorkspacePage({ api, session, onSignOut }: PageProps) {
  const navigate = useNavigate()
  const params = useParams()
  if (!session) return null

  const stores = api.availableStores(session)
  const store = stores.find((item) => item.id === params.storeId)
  if (!store) return <MessagePage forbidden session={session} />

  const section = (params['*'] ?? '').replace(/\/+$/, '')
  const base = `/workspace/${store.id}`
  if (!section) return <Navigate replace to={workspaceHome(session.role, store.id)} />

  const area = section === 'mobile-hub' ? 'account' : getWorkspaceArea(section)
  if (!area) return <MessagePage session={session} />
  if (!canOpenArea(session.role, area)) return <MessagePage forbidden session={session} />
  const props = { api, scope: { organizationId: store.organizationId, storeId: store.id }, session, section }
  let content: ReactNode
  const screenKey = `${store.organizationId}/${store.id}/${section}`
  if (section === 'mobile-hub') {
    const roleLinks = getWorkspaceLinks(session, base)
    const links = (session.role === 'cashier'
      ? roleLinks.filter(({ to }) => to === `${base}/pos` || to === `${base}/pos/pickup`)
      : roleLinks).map(({ label, to }) => ({ label, to }))
    if (session.role === 'admin' || session.role === 'operations') links.splice(Math.min(2, links.length), 0, { label: adminCopy.mobileHub.stockLookup, to: `${base}/inventory/lookup` })
    const ordersData = api.orders(session, props.scope)
    const posData = api.pos(session, props.scope)
    content = <StaffMobileHub storeName={store.name} roleLabel={session.roleLabel} links={links} isCashier={session.role === 'cashier'}
      summary={{ incoming: ordersData.summary.newCount, ready: ordersData.summary.readyCount, paidTotal: posData.activeShift?.paidTotal, shiftId: posData.activeShift?.id }} />
  } else if (section === 'inventory/lookup') {
    const inventory = api.inventory(session, props.scope)
    const products = (session.role === 'admin' || session.role === 'operations')
      ? inventory.products.map(({ id, sku, barcode, name, unit, physical, reserved, sellable, damaged }) => ({ id, sku, barcode, name, unit, physical, reserved, sellable, damaged }))
      : null
    const quickLinks = session.role === 'admin' || session.role === 'operations' ? [
      { label: inventoryCopy.stocktakes.newDraftAction, to: `${base}/inventory/stocktakes/new` },
      { label: suppliersCopy.overview.receiving, to: `${base}/receipts/new` },
    ] : []
    content = <StaffMobileStockLookup role={session.role} products={products} quickLinks={quickLinks} />
  } else if (area === 'reports') content = <ReportsScreens key={screenKey} {...props} />
  else if (area === 'settings') content = <SettingsAuditScreens key={screenKey} section={section} data={api.admin(session, props.scope)} storeId={store.id} />
  else if (area === 'crm') content = <CrmScreens key={screenKey} {...props} />
  else if (area === 'pos') content = <PosScreens key={screenKey} {...props} />
  else if (area === 'orders') content = <OrdersScreens key={screenKey} {...props} />
  else if (area === 'inventory') content = <InventoryScreens key={screenKey} {...props} />
  else if (area === 'suppliers') content = <SupplierScreens key={screenKey} {...props} />
  else if (session.role === 'admin') content = <AdminScreens key={screenKey} {...props} section={section === 'account/security' ? 'account' : section} />
  else {
    const initials = session.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('')
    content = (
      <section className="staff-account-page">
        <PageHeader title={commonCopy.staffAccount.title} description={commonCopy.staffAccount.description} />
        <div className="staff-account-grid">
          <Panel className="staff-account-identity">
            <div className="staff-account-hero">
              <span className="staff-account-avatar" aria-hidden="true">{initials}</span>
              <div><strong>{session.name}</strong><span>{session.roleLabel}</span></div>
            </div>
            <h2>{commonCopy.staffAccount.identityHeading}</h2>
            <dl className="staff-account-facts">
              <div><dt>{commonCopy.staffAccount.nameLabel}</dt><dd>{session.name}</dd></div>
              <div><dt>{commonCopy.staffAccount.roleLabel}</dt><dd>{session.roleLabel}</dd></div>
              <div><dt>{commonCopy.staffAccount.emailLabel}</dt><dd>{session.email}</dd></div>
            </dl>
          </Panel>
          <Panel className="staff-account-access">
            <h2>{commonCopy.staffAccount.accessHeading}</h2>
            <div className="staff-account-store"><StoreIcon size={18} aria-hidden="true" /><strong>{store.name}</strong></div>
            <p>{commonCopy.staffAccount.readOnlyNote}</p>
          </Panel>
        </div>
      </section>
    )
  }

  const items = getWorkspaceLinks(session, base).filter(item => item.to !== `${base}/account`)
  const mobileItems = session.role === 'admin'
    ? [
        { label: commonCopy.navLabels.overview, to: `${base}/overview` },
        { label: commonCopy.navLabels.approvals, to: `${base}/approvals` },
        { label: commonCopy.navLabels.reports, to: `${base}/reports` },
        { label: commonCopy.navLabels.suppliers, to: `${base}/suppliers` },
        { label: commonCopy.navLabels.settings, to: `${base}/settings/store` },
      ]
    : items
  const adminData = session.role === 'admin' ? api.admin(session, props.scope) : undefined
  const organizationName = adminData?.organization.shortName ?? adminData?.organization.name
  const adminItems = adminData ? items.map((item) => item.to === `${base}/approvals`
    ? { ...item, badge: adminData.approvals.filter((approval) => approval.status === adminCopy.approvalStatuses.ready || (approval.status === adminCopy.approvalStatuses.held && approval.type !== adminCopy.approvalTypes.return)).length }
    : item) : items

  return (
    <AppShell
      surface="workspace"
      items={adminItems}
      mobileItems={mobileItems}
      account={accountLabel(session)}
      accountPath={`${base}/account`}
      organizationName={organizationName}
      publication={adminData ? store.publication : undefined}
      notificationPreview={adminData?.notifications}
      scope={<ScopePicker api={api} session={session} stores={stores} current={store} organizationName={organizationName}
        manageHref={session.role === 'admin' ? `${base}/settings/organization` : `${base}/settings/store`}
        onChange={(storeId) => navigate(workspaceHome(session.role, storeId))} />}
      onSignOut={onSignOut}
    >
      <Suspense fallback={<LoadingScreen />}>{content}</Suspense>
    </AppShell>
  )
}

