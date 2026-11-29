import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import {
  Activity, Bell, Building2, CheckCheck, ChevronDown, ClipboardList, Headset,
  House, Layers, Menu, Package, PanelLeft, Search, Settings, ShieldCheck, Store, Users, X,
} from 'lucide-react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { commonCopy } from '../copy'
import { Button } from './components'

const icons = {
  home: House,
  building: Building2,
  store: Store,
  users: Users,
  audit: ShieldCheck,
  settings: Settings,
  activity: Activity,
  help: Headset,
  approvals: CheckCheck,
  orders: ClipboardList,
  products: Package,
  bell: Bell,
}

export type IconName = keyof typeof icons
export type NavItem = {
  label: string
  to: string
  group?: string
  icon?: IconName
  end?: boolean
  activePrefixes?: readonly string[]
  badge?: number
}

type AppShellProps = {
  surface: 'platform' | 'workspace'
  items: NavItem[]
  account: { name: string; role: string }
  accountPath?: string
  scope?: ReactNode
  organizationName?: string
  mobileTitle?: string
  mobileItems?: NavItem[]
  search?: ReactNode
  notifications?: ReactNode
  onSignOut?: () => void
  publication?: string
  notificationPreview?: readonly { id: string; title: string; description: string; targetPath?: string }[]
  children: ReactNode
}

function inferIcon(label: string): IconName {
  const key = label.toLocaleLowerCase('id-ID')
  if (key.includes('ringkasan')) return 'home'
  if (key.includes('organisasi')) return 'building'
  if (key.includes('gerai') || key.includes('kasir')) return 'store'
  if (key.includes('akses') || key.includes('audit') || key.includes('keamanan')) return 'audit'
  if (key.includes('bantuan') || key.includes('keluhan')) return 'help'
  if (key.includes('persetujuan')) return 'approvals'
  if (key.includes('pesanan')) return 'orders'
  if (key.includes('stok') || key.includes('produk') || key.includes('pemasok')) return 'products'
  if (key.includes('laporan') || key.includes('analitik') || key.includes('kesehatan')) return 'activity'
  if (key.includes('pengaturan') || key.includes('fitur')) return 'settings'
  return 'users'
}

function matchesPrefix(pathname: string, item: NavItem) {
  return item.activePrefixes?.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)) ?? false
}

function Navigation({ items, mobile = false, onNavigate }: {
  items: NavItem[]
  mobile?: boolean
  onNavigate?: () => void
}) {
  const { pathname } = useLocation()
  return (
    <nav className={mobile ? 'rp-mobile-nav' : 'rp-nav'} aria-label={mobile ? commonCopy.shell.navQuickAria : commonCopy.shell.navMainAria}>
      {items.map((item, index) => {
        const Icon = icons[item.icon ?? inferIcon(item.label)] ?? Users
        const showGroup = !mobile && item.group && items[index - 1]?.group !== item.group
        const prefixMatch = matchesPrefix(pathname, item)
        return (
          <div key={item.to} className="rp-nav-item">
            {showGroup && <div className="rp-nav-group">{item.group}</div>}
            {prefixMatch ? (
              <Link
                to={item.to}
                onClick={onNavigate}
                className="rp-nav-link rp-nav-link--active"
                aria-current="page"
                aria-label={item.label}
                title={mobile ? undefined : item.label}
              >
                <Icon size={17} strokeWidth={1.5} aria-hidden="true" />
                <span>{item.label}</span>
                {!mobile && item.badge != null && <span className="rp-nav-badge">{item.badge}</span>}
              </Link>
            ) : (
              <NavLink
                to={item.to}
                end={item.end ?? item.to === '/platform'}
                onClick={onNavigate}
                className={({ isActive }) => ['rp-nav-link', isActive && 'rp-nav-link--active'].filter(Boolean).join(' ')}
                aria-label={item.label}
                title={mobile ? undefined : item.label}
              >
                <Icon size={17} strokeWidth={1.5} aria-hidden="true" />
                <span>{item.label}</span>
                {!mobile && item.badge != null && <span className="rp-nav-badge">{item.badge}</span>}
              </NavLink>
            )}
          </div>
        )
      })}
    </nav>
  )
}

function SurfaceIdentity({ surface, organizationName }: Pick<AppShellProps, 'surface' | 'organizationName'>) {
  const platform = surface === 'platform'
  const Symbol = platform ? Layers : Store
  return (
    <div className="rp-side-brand">
      <span className="rp-mark"><Symbol size={16} strokeWidth={1.5} aria-hidden="true" /></span>
      <div className="rp-brand-label">
        <strong>{platform ? commonCopy.shell.platformBrand : organizationName ?? commonCopy.shell.workspaceBrandFallback}</strong>
        <small>{platform ? commonCopy.shell.platformSubtitle : commonCopy.shell.workspaceSubtitle}</small>
      </div>
    </div>
  )
}

function AccountMenu({ account, accountPath, onSignOut }: Pick<AppShellProps, 'account' | 'accountPath' | 'onSignOut'>) {
  const entry = useRef<HTMLDetailsElement>(null)
  const { pathname } = useLocation()
  const initials = account.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('')

  useEffect(() => {
    if (entry.current?.open) entry.current.open = false
  }, [pathname])

  useEffect(() => {
    const dismissOutside = (event: PointerEvent) => {
      if (entry.current?.open && event.target instanceof Node && !entry.current.contains(event.target)) {
        entry.current.open = false
      }
    }
    document.addEventListener('pointerdown', dismissOutside)
    return () => document.removeEventListener('pointerdown', dismissOutside)
  }, [])

  if (!onSignOut) {
    return <div className="rp-account-summary"><span className="rp-avatar">{initials}</span><span>{account.name}</span></div>
  }
  return (
    <details className="rp-account" ref={entry} onBlur={(event) => {
      if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) {
        event.currentTarget.open = false
      }
    }} onKeyDown={(event) => {
      if (event.key === 'Escape' && entry.current?.open) {
        entry.current.open = false
        entry.current.querySelector('summary')?.focus()
        event.stopPropagation()
      }
    }}>
      <summary className="rp-account-summary" aria-label={commonCopy.shell.accountMenuAria(account.name)}>
        <span className="rp-avatar" aria-hidden="true">{initials}</span>
        <span className="rp-account-name">{account.name}</span>
        <ChevronDown className="rp-account-chevron" size={15} strokeWidth={1.5} aria-hidden="true" />
      </summary>
      <div className="rp-account-menu">
        <div><strong>{account.name}</strong><div className="rp-muted">{account.role}</div></div>
        {accountPath && (
          <Link className="rp-account-item" to={accountPath} onClick={() => { if (entry.current) entry.current.open = false }}>
            {commonCopy.shell.accountAndSecurity}
          </Link>
        )}
        <Button variant="ghost" onClick={() => {
          if (entry.current) entry.current.open = false
          onSignOut()
        }}>{commonCopy.actions.signOut}</Button>
      </div>
    </details>
  )
}

export function AppShell({
  surface, items, account, accountPath, scope, organizationName, mobileTitle, mobileItems, search, notifications, onSignOut, publication, notificationPreview, children,
}: AppShellProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const [rail, setRail] = useState<boolean | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const drawer = useRef<HTMLDialogElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const railButton = useRef<HTMLButtonElement>(null)
  const drawerId = useId()
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [resultIndex, setResultIndex] = useState(0)
  const [readNoticeIds, setReadNoticeIds] = useState<ReadonlySet<string>>(new Set())
  const palette = useRef<HTMLDialogElement>(null)
  const popover = useRef<HTMLDialogElement>(null)
  const paletteTrigger = useRef<HTMLButtonElement>(null)
  const notificationTrigger = useRef<HTMLButtonElement>(null)
  const searchEntries = items.filter((item) => item.to !== accountPath)
  const filteredEntries = searchEntries.filter((item) => item.label.toLocaleLowerCase('id-ID').includes(query.trim().toLocaleLowerCase('id-ID')))
  const activeResult = Math.min(resultIndex, filteredEntries.length - 1)
  const workspace = surface === 'workspace'
  const adminWorkspace = workspace && Boolean(organizationName)
  const notificationPath = items[0]?.to.replace(/\/[^/]+$/, '/notifications')
  const preview = notificationPreview ?? []
  const unreadPreview = preview.filter((entry) => !readNoticeIds.has(entry.id)).length

  function closeDrawer() {
    if (drawer.current?.open) drawer.current.close()
    setDrawerOpen(false)
  }

  function closePalette() {
    setPaletteOpen(false)
    paletteTrigger.current?.focus({ preventScroll: true })
  }

  function closeNotifications() {
    setNotificationsOpen(false)
    notificationTrigger.current?.focus({ preventScroll: true })
  }

  useEffect(() => {
    if (drawer.current?.open) drawer.current.close()
    if (palette.current?.open) palette.current.close()
    if (popover.current?.open) popover.current.close()
    setPaletteOpen(false)
    setNotificationsOpen(false)
    setQuery('')
    setResultIndex(0)
  }, [location.pathname])

  useEffect(() => {
    if (!adminWorkspace) return
    const shortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setNotificationsOpen(false)
        if (popover.current?.open) popover.current.close()
        if (drawer.current?.open) drawer.current.close()
        setPaletteOpen((value) => !value)
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [adminWorkspace])

  useEffect(() => {
    const node = palette.current
    if (!node) return
    if (paletteOpen && !node.open) {
      if (typeof node.showModal === 'function') node.showModal()
      else node.setAttribute('open', '')
    } else if (!paletteOpen && node.open) {
      if (typeof node.close === 'function') node.close()
      else node.removeAttribute('open')
    }
  }, [paletteOpen])

  useEffect(() => {
    const node = popover.current
    if (!node) return
    if (notificationsOpen && !node.open) {
      if (typeof node.showModal === 'function') node.showModal()
      else node.setAttribute('open', '')
    } else if (!notificationsOpen && node.open) {
      if (typeof node.close === 'function') node.close()
      else node.removeAttribute('open')
    }
  }, [notificationsOpen])

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const media = window.matchMedia('(max-width: 1023px)')
    const dismissOnDesktop = (event: MediaQueryListEvent) => {
      if (!event.matches && drawer.current?.open) drawer.current.close()
    }
    media.addEventListener('change', dismissOnDesktop)
    return () => media.removeEventListener('change', dismissOnDesktop)
  }, [])

  useEffect(() => {
    if (!adminWorkspace || typeof window.matchMedia !== 'function') return
    const media = window.matchMedia('(max-width: 767px)')
    const dismissOnMobile = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setPaletteOpen(false)
        setNotificationsOpen(false)
      }
    }
    media.addEventListener('change', dismissOnMobile)
    return () => media.removeEventListener('change', dismissOnMobile)
  }, [adminWorkspace])

  const currentItem = items.find((item) => item.to === location.pathname || matchesPrefix(location.pathname, item))
  const mobileNav = mobileItems ?? items.slice(0, 4)
  const paletteEntries = filteredEntries.slice(0, 10)
  return (
    <div className="rp-app" data-rp-surface={surface} data-rail={rail ?? 'auto'}>
      <a className="rp-skip" href="#main-content">{commonCopy.shell.skipToContent}</a>
      <aside className="rp-side">
        <SurfaceIdentity surface={surface} organizationName={organizationName} />
        <Navigation items={items} />
        {surface === 'workspace' && <div className="rp-side-account">
          <Users size={17} strokeWidth={1.5} aria-hidden="true" />
          <div className="rp-brand-label"><strong>{account.name}</strong><small>{account.role}</small></div>
        </div>}
      </aside>
      <header className="rp-global-header">
        <div className="rp-header-start">
          <button className="rp-icon-control rp-rail-trigger" type="button" ref={railButton}
            aria-pressed={rail ?? undefined}
            aria-label={commonCopy.shell.toggleNavAria} onClick={() => setRail((value) => value == null ? !(typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 1359px)').matches) : !value)}>
            <PanelLeft size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>
          <button className="rp-icon-control rp-drawer-trigger" type="button" ref={menuButton}
            aria-label={commonCopy.shell.openNavAria} aria-expanded={drawerOpen} aria-controls={drawerId}
            onClick={() => {
              drawer.current?.showModal()
              setDrawerOpen(true)
            }}>
            <Menu size={20} strokeWidth={1.5} aria-hidden="true" />
          </button>
          {scope && <div className="rp-scope">{scope}</div>}
          {adminWorkspace && publication && <span className="rp-workspace-publication">{publication}</span>}
          <span className="rp-header-mobile-title">{mobileTitle ?? currentItem?.label}</span>
        </div>
        {adminWorkspace ? <button className="rp-header-search rp-workspace-search" ref={paletteTrigger}
          type="button" aria-haspopup="dialog" aria-expanded={paletteOpen}
          onClick={() => { setNotificationsOpen(false); setPaletteOpen(true) }}>
          <Search size={15} strokeWidth={1.5} aria-hidden="true" />
          <span>{commonCopy.shell.commandSearchPlaceholder}</span><kbd>{commonCopy.shell.commandShortcut}</kbd>
        </button> : search && <div className="rp-header-search">{search}</div>}
        <div className="rp-header-end">
          {adminWorkspace && notificationPath ? <button ref={notificationTrigger} type="button" className="rp-icon-control rp-workspace-bell"
            aria-label={commonCopy.shell.operationalNotificationsAria} aria-haspopup="dialog" aria-expanded={notificationsOpen}
            onClick={() => { setPaletteOpen(false); setNotificationsOpen((value) => !value) }}>
            <Bell size={17} strokeWidth={1.5} aria-hidden="true" />
            {unreadPreview > 0 && <span className="rp-workspace-bell-count">{unreadPreview}</span>}
          </button> : notifications}
          <AccountMenu account={account} accountPath={accountPath} onSignOut={onSignOut} />
        </div>
      </header>
      {adminWorkspace && <>
        <dialog ref={palette} className="rp-workspace-layer rp-workspace-palette" aria-label={commonCopy.shell.commandResults}
          onClose={() => { setPaletteOpen(false); paletteTrigger.current?.focus({ preventScroll: true }) }}
          onKeyDown={(event) => { if (event.key === 'Escape') { event.preventDefault(); closePalette() } }}
          onClick={(event) => { if (event.target === event.currentTarget) closePalette() }}>
          <div className="rp-workspace-palette-input rp-input-shell">
            <Search size={18} strokeWidth={1.5} aria-hidden="true" />
            <input aria-label={commonCopy.shell.commandSearchInput} autoFocus placeholder={commonCopy.shell.commandSearchPlaceholder}
              value={query} onChange={(event) => { setQuery(event.target.value); setResultIndex(0) }}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown' && paletteEntries.length) { event.preventDefault(); setResultIndex((value) => (value + 1) % paletteEntries.length) }
                if (event.key === 'ArrowUp' && paletteEntries.length) { event.preventDefault(); setResultIndex((value) => (value - 1 + paletteEntries.length) % paletteEntries.length) }
                if (event.key === 'Enter' && activeResult >= 0) { event.preventDefault(); setPaletteOpen(false); navigate(paletteEntries[activeResult].to) }
              }} />
            <button type="button" onClick={closePalette} aria-label={commonCopy.shell.closeSearch}>{commonCopy.shell.closeSearchKeyLabel}</button>
          </div>
          <div className="rp-workspace-palette-body">
            <small>{commonCopy.shell.commandResults}</small>
            {paletteEntries.length ? paletteEntries.map((item, index) => {
              const Icon = icons[item.icon ?? inferIcon(item.label)] ?? Users
              return <Link key={item.to} className="rp-workspace-result" data-active={index === activeResult} to={item.to}
                onMouseEnter={() => setResultIndex(index)} onClick={() => setPaletteOpen(false)}>
                <Icon size={17} strokeWidth={1.5} aria-hidden="true" />{item.label}
              </Link>
            }) : <p>{commonCopy.shell.commandEmpty}</p>}
          </div>
          <div className="rp-workspace-layer-foot">{commonCopy.shell.commandHelp}</div>
        </dialog>
        <dialog ref={popover} className="rp-workspace-layer rp-workspace-notifications" aria-label={commonCopy.shell.recentNotifications}
          onClose={() => { setNotificationsOpen(false); notificationTrigger.current?.focus({ preventScroll: true }) }}
          onKeyDown={(event) => { if (event.key === 'Escape') { event.preventDefault(); closeNotifications() } }}
          onClick={(event) => { if (event.target === event.currentTarget) closeNotifications() }}>
          <div className="rp-workspace-notice-heading"><strong>{commonCopy.shell.recentNotifications} ({preview.length})</strong>
            <button type="button" disabled={unreadPreview === 0} onClick={() => setReadNoticeIds(new Set(preview.map((entry) => entry.id)))}>{commonCopy.shell.markAllRead}</button>
          </div>
          {preview.length ? preview.slice(0, 4).map((entry) => <Link className="rp-workspace-notice" key={entry.id}
            to={entry.targetPath ? `${notificationPath?.replace(/\/notifications$/, '')}/${entry.targetPath}` : notificationPath ?? location.pathname}
            onClick={() => { setReadNoticeIds((current) => new Set([...current, entry.id])); closeNotifications() }}>
            <span className="rp-workspace-notice-dot" data-read={readNoticeIds.has(entry.id)} aria-hidden="true" />
            <span><strong>{entry.title}</strong><small>{entry.description}</small></span>
          </Link>) : <p className="rp-workspace-notice-empty">{commonCopy.shell.noNotifications}</p>}
          <Link className="rp-workspace-notice-footer" to={notificationPath ?? location.pathname} onClick={closeNotifications}>{commonCopy.shell.allNotifications}</Link>
        </dialog>
      </>}
      <main className="rp-main" id="main-content" tabIndex={-1}>{children}</main>
      {mobileNav.length > 0 && <Navigation items={mobileNav} mobile />}
      <dialog id={drawerId} ref={drawer} className="rp-drawer" aria-label={commonCopy.shell.navMainAria} onClose={() => {
        if (drawer.current?.open) return
        setDrawerOpen(false)
        const trigger = menuButton.current?.getClientRects().length ? menuButton.current : railButton.current
        trigger?.focus({ preventScroll: true })
      }} onClick={(event) => { if (event.target === event.currentTarget) closeDrawer() }}>
        <div className="rp-drawer-inner">
          <div className="rp-drawer-heading">
            <SurfaceIdentity surface={surface} organizationName={organizationName} />
            <button className="rp-icon-control" type="button" aria-label={commonCopy.shell.closeNavAria} onClick={closeDrawer}>
              <X size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
          <Navigation items={items} onNavigate={closeDrawer} />
          {surface === 'workspace' && <div className="rp-side-account">
            <Users size={17} strokeWidth={1.5} aria-hidden="true" />
            <div className="rp-brand-label"><strong>{account.name}</strong><small>{account.role}</small></div>
          </div>}
        </div>
      </dialog>
    </div>
  )
}

export function AuthShell({
  title, description, children, footer,
}: {
  title: string; description?: string; children: ReactNode; footer?: ReactNode
}) {
  return (
    <main className="rp-auth">
      <div className="rp-auth-wrap">
        <div className="rp-auth-brand">
          <span className="rp-mark"><Layers size={20} strokeWidth={1.5} aria-hidden="true" /></span>
          <strong>{commonCopy.shell.authBrandTitle}</strong>
          <small>{commonCopy.shell.authBrandSubtitle}</small>
        </div>
        <section className="rp-auth-panel" aria-labelledby="auth-title">
          <header>
            <h1 id="auth-title">{title}</h1>
            {description && <p>{description}</p>}
          </header>
          {children}
        </section>
        {footer && <div className="rp-auth-footer">{footer}</div>}
      </div>
    </main>
  )
}
