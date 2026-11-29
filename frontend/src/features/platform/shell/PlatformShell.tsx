import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import type { Organization, PlatformData, Session } from '../../../application/contracts'
import { commonCopy } from '../../../copy'
import { platformShellCopy } from '../../../copy/platformShell'
import { Button, StatusBadge, type NavItem } from '../../../design'
import { PlatformIcon, type PlatformIconName } from './PlatformIcon'
import { PlatformLayer } from './PlatformLayer'
import { PlatformIdentity, PlatformNavigation, platformRouteIcons } from './PlatformNavigation'
import './platform-shell.css'

type ActiveLayer = 'organizations' | 'command' | 'notifications' | null

type CommandEntry = Readonly<{
  id: string
  group: 'org' | 'menu'
  label: string
  badge: string
  to: string
  icon: PlatformIconName
  searchText: string
}>

type NotificationEntry = Readonly<{
  id: string
  title: string
  detail: string
  to: string
}>

const numberFormat = new Intl.NumberFormat('id-ID')

function maskEmail(email: string): string {
  const [local, domain] = email.split('@')
  if (!local || !domain) return email
  if (local.includes('***')) return email
  const head = local.slice(0, 1)
  const tail = local.length > 1 ? local.slice(-1) : ''
  return `${head}***${tail}@${domain}`
}

function organizationStatusTone(status: string): 'success' | 'warning' | 'danger' | 'neutral' {
  if (status === commonCopy.statuses.active) return 'success'
  if (status === commonCopy.statuses.waitingActivation) return 'warning'
  if (status === commonCopy.statuses.suspended) return 'danger'
  return 'neutral'
}

function formatOrganizationStores(organization: Organization): string {
  const publicCount = organization.stores.filter((store) => store.publication === commonCopy.statuses.public).length
  const draftCount = organization.stores.filter((store) => store.publication === commonCopy.statuses.draft).length
  const inactiveCount = organization.stores.filter((store) => store.publication === commonCopy.statuses.inactive).length
  const parts: string[] = []
  if (publicCount > 0) parts.push(platformShellCopy.orgPublicCount(publicCount))
  if (draftCount > 0) parts.push(platformShellCopy.orgDraftCount(draftCount))
  if (inactiveCount > 0) parts.push(platformShellCopy.orgInactiveCount(inactiveCount))
  return platformShellCopy.orgStoreSummary(organization.code, organization.stores.length, parts.join(', '))
}

function buildNotifications(data: PlatformData): readonly NotificationEntry[] {
  const entries: NotificationEntry[] = []
  const leadFollowUp = data.core?.followUps[0]
  if (leadFollowUp) {
    entries.push({
      id: `followup-${leadFollowUp.id}`,
      title: leadFollowUp.title,
      detail: leadFollowUp.detail,
      to: leadFollowUp.to,
    })
  }
  const topAiOrg = [...data.aiUsage.byOrganization]
    .filter((entry) => entry.quotaPercent > 0)
    .sort((a, b) => b.quotaPercent - a.quotaPercent)[0]
  if (topAiOrg) {
    entries.push({
      id: `ai-${topAiOrg.organizationId}`,
      title: platformShellCopy.aiUsage(topAiOrg.organizationName, topAiOrg.quotaPercent),
      detail: platformShellCopy.aiUsageDescription(numberFormat.format(topAiOrg.queries)),
      to: '/platform/ai/usage',
    })
  }
  const leadTicket =
    data.supportTickets.find((ticket) => ticket.status === 'Terbuka') ?? data.supportTickets[0]
  if (leadTicket) {
    entries.push({
      id: `ticket-${leadTicket.id}`,
      title: platformShellCopy.supportNotification(leadTicket.id),
      detail: `${leadTicket.organizationName} · ${leadTicket.subject}`,
      to: '/platform/support',
    })
  }
  return entries
}

function useCompactRailMedia(): boolean {
  const [compact, setCompact] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(max-width: 1359px)').matches
      : false,
  )
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const media = window.matchMedia('(max-width: 1359px)')
    const sync = () => setCompact(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])
  return compact
}

function PlatformAccountDropdown({
  session,
  maskedEmail,
  onSignOut,
}: {
  session: Session
  maskedEmail: string
  onSignOut: () => void
}) {
  const detailsRef = useRef<HTMLDetailsElement>(null)
  const { pathname } = useLocation()
  const initials = session.name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? '')
    .join('')
    .toUpperCase()

  function closeMenu() {
    if (detailsRef.current?.open) detailsRef.current.open = false
  }

  useEffect(() => {
    closeMenu()
  }, [pathname])

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (detailsRef.current?.open && event.target instanceof Node && !detailsRef.current.contains(event.target)) {
        detailsRef.current.open = false
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [])

  return (
    <details
      ref={detailsRef}
      className="rp-account"
      onBlur={(event) => {
        if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) {
          event.currentTarget.open = false
        }
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && detailsRef.current?.open) {
          detailsRef.current.open = false
          detailsRef.current.querySelector('summary')?.focus()
          event.stopPropagation()
        }
      }}
    >
      <summary className="rp-account-summary" aria-label={commonCopy.shell.accountMenuAria(session.name)}>
        <span className="rp-avatar" aria-hidden="true">
          {initials}
        </span>
        <span className="rp-account-name">{session.name}</span>
        <PlatformIcon name="chevron-down" size={14} className="rp-account-chevron" />
      </summary>
      <div className="rp-account-menu pl-shell-account-menu">
        <div className="pl-shell-account-head">
          <strong>{session.name}</strong>
          <div className="rp-muted pl-shell-account-email">{maskedEmail}</div>
          <span className="pl-shell-account-role">{platformShellCopy.accountRole(session.roleLabel)}</span>
        </div>
        <div className="pl-shell-divider" role="separator" />
        <Link className="rp-account-item pl-shell-account-link" to="/platform/account" onClick={closeMenu}>
          <PlatformIcon name="users" size={15} />
          <span>{commonCopy.shell.accountAndSecurity}</span>
        </Link>
        <Link className="rp-account-item pl-shell-account-link" to="/platform/support" onClick={closeMenu}>
          <PlatformIcon name="help-circle" size={15} />
          <span>{commonCopy.navLabels.supportCenter}</span>
        </Link>
        <div className="pl-shell-divider" role="separator" />
        <Button
          variant="ghost"
          className="pl-shell-signout-btn"
          onClick={() => {
            closeMenu()
            onSignOut()
          }}
        >
          <PlatformIcon name="log-out" size={15} />
          <span>{commonCopy.actions.signOut}</span>
        </Button>
      </div>
    </details>
  )
}

function PlatformCommandPalette({
  data,
  items,
  onNavigate,
  onClose,
}: {
  data: PlatformData
  items: readonly NavItem[]
  onNavigate: (to: string) => void
  onClose: () => void
}) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const listboxId = useId()
  const optionPrefix = useId()

  const entries = useMemo<readonly CommandEntry[]>(() => {
    const orgEntries: CommandEntry[] = data.organizations.map((org) => ({
      id: `org-${org.id}`,
      group: 'org',
      label: `${org.name} (${org.code})`,
      badge: platformShellCopy.organizationResult,
      to: `/platform/organizations/${encodeURIComponent(org.id)}`,
      icon: 'building',
      searchText: `${org.name} ${org.code} ${org.status}`,
    }))
    const storeEntries: CommandEntry[] = data.stores.map((store) => ({
      id: `store-${store.id}`,
      group: 'org',
      label: `${store.name} · /s/${store.slug}`,
      badge: platformShellCopy.storeResult,
      to: `/platform/stores/${encodeURIComponent(store.id)}`,
      icon: 'store',
      searchText: `${store.name} ${store.slug} ${store.publication}`,
    }))
    const ticketEntries: CommandEntry[] = data.supportTickets.map((ticket) => ({
      id: `ticket-${ticket.id}`,
      group: 'org',
      label: `#${ticket.id} · ${ticket.subject}`,
      badge: platformShellCopy.ticketResult,
      to: '/platform/support',
      icon: 'messages',
      searchText: `${ticket.id} ${ticket.organizationName} ${ticket.subject}`,
    }))
    const navEntries: CommandEntry[] = items.map((item) => ({
      id: `nav-${item.to}`,
      group: 'menu',
      label: item.label,
      badge: platformShellCopy.menuResult,
      to: item.to,
      icon: platformRouteIcons[item.to] ?? 'users',
      searchText: `${item.label} ${item.group ?? ''} ${item.to}`,
    }))
    const quickEntries: CommandEntry[] = [
      {
        id: 'quick-org-new',
        group: 'menu',
        label: platformShellCopy.actionNewOrganization,
        badge: platformShellCopy.actionDialog,
        to: '/platform/organizations/new',
        icon: 'building',
        searchText: platformShellCopy.actionNewOrganization,
      },
      {
        id: 'quick-store-new',
        group: 'menu',
        label: platformShellCopy.actionNewStore,
        badge: platformShellCopy.actionDialog,
        to: '/platform/stores/new',
        icon: 'store',
        searchText: platformShellCopy.actionNewStore,
      },
      {
        id: 'quick-ai-config',
        group: 'menu',
        label: platformShellCopy.actionAiConfig,
        badge: platformShellCopy.menuResult,
        to: '/platform/ai/config',
        icon: 'settings',
        searchText: platformShellCopy.actionAiConfig,
      },
      {
        id: 'quick-ai-usage',
        group: 'menu',
        label: platformShellCopy.actionAiUsage,
        badge: platformShellCopy.menuResult,
        to: '/platform/ai/usage',
        icon: 'chart-line',
        searchText: platformShellCopy.actionAiUsage,
      },
      {
        id: 'quick-security',
        group: 'menu',
        label: platformShellCopy.actionSecurityPolicy,
        badge: platformShellCopy.menuResult,
        to: '/platform/security',
        icon: 'shield-check',
        searchText: platformShellCopy.actionSecurityPolicy,
      },
      {
        id: 'quick-account',
        group: 'menu',
        label: platformShellCopy.actionAccount,
        badge: platformShellCopy.menuResult,
        to: '/platform/account',
        icon: 'users',
        searchText: platformShellCopy.actionAccount,
      },
    ]
    return [...orgEntries, ...storeEntries, ...ticketEntries, ...navEntries, ...quickEntries]
  }, [data.organizations, data.stores, data.supportTickets, items])

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('id-ID')
    if (!term) {
      const topOrgs = entries.filter((entry) => entry.group === 'org').slice(0, 4)
      const topMenus = entries.filter((entry) => entry.group === 'menu').slice(0, 4)
      return [...topOrgs, ...topMenus]
    }
    return entries.filter((entry) => entry.searchText.toLocaleLowerCase('id-ID').includes(term)).slice(0, 10)
  }, [entries, query])

  const boundedIndex = filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : -1
  const activeEntry = boundedIndex >= 0 ? filtered[boundedIndex] : undefined
  const orgMatches = filtered.filter((entry) => entry.group === 'org')
  const menuMatches = filtered.filter((entry) => entry.group === 'menu')

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (filtered.length === 0) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((prev) => (prev + 1) % filtered.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length)
    } else if (event.key === 'Enter' && activeEntry) {
      event.preventDefault()
      onNavigate(activeEntry.to)
    }
  }

  function renderOption(entry: CommandEntry) {
    const flatIndex = filtered.indexOf(entry)
    const selected = flatIndex === boundedIndex
    return (
      <button
        key={entry.id}
        id={`${optionPrefix}-${entry.id}`}
        type="button"
        role="option"
        aria-selected={selected}
        className={`pl-shell-command-item${selected ? ' is-selected' : ''}`}
        onMouseEnter={() => setActiveIndex(flatIndex)}
        onClick={() => onNavigate(entry.to)}
      >
        <span className="pl-shell-command-item-main">
          <PlatformIcon name={entry.icon} size={16} />
          <span>{entry.label}</span>
        </span>
        <span className="pl-shell-command-tag">{entry.badge}</span>
      </button>
    )
  }

  return (
    <div className="pl-shell-command" onKeyDown={handleKeyDown}>
      <div className="pl-shell-command-input-row">
        <PlatformIcon name="search" size={16} className="pl-shell-command-search-icon" />
        <input
          type="search"
          autoFocus
          role="combobox"
          aria-expanded="true"
          aria-controls={listboxId}
          aria-activedescendant={activeEntry ? `${optionPrefix}-${activeEntry.id}` : undefined}
          aria-label={platformShellCopy.commandSearchAria}
          placeholder={platformShellCopy.commandPlaceholder}
          className="pl-shell-command-input"
          value={query}
          onChange={(event) => {
            setQuery(event.currentTarget.value)
            setActiveIndex(0)
          }}
        />
        <button type="button" className="pl-shell-esc-btn" onClick={onClose}>
          {platformShellCopy.escapeShortcut}
        </button>
      </div>
      <div id={listboxId} role="listbox" aria-label={platformShellCopy.commandResults} className="pl-shell-command-body">
        {filtered.length === 0 ? (
          <p className="pl-shell-popover-empty">{platformShellCopy.commandEmpty}</p>
        ) : (
          <>
            {orgMatches.length > 0 && (
              <div className="pl-shell-command-group">
                <div className="pl-shell-command-heading">{platformShellCopy.commandGroupOrgAndStore}</div>
                {orgMatches.map(renderOption)}
              </div>
            )}
            {menuMatches.length > 0 && (
              <div className="pl-shell-command-group">
                <div className="pl-shell-command-heading">{platformShellCopy.commandGroupMenu}</div>
                {menuMatches.map(renderOption)}
              </div>
            )}
          </>
        )}
      </div>
      <div className="pl-shell-command-footer">
        <span className="rp-muted">{platformShellCopy.commandHint}</span>
        <span className="pl-shell-command-boundary">{platformShellCopy.commandBoundary}</span>
      </div>
    </div>
  )
}

export function PlatformShell({
  data,
  session,
  section,
  items,
  mobileItems,
  onSignOut,
  children,
}: {
  data: PlatformData
  session: Session
  section: string
  items: readonly NavItem[]
  mobileItems?: readonly NavItem[]
  onSignOut: () => void
  children: ReactNode
}) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [rail, setRail] = useState<boolean | null>(null)
  const [activeLayer, setActiveLayer] = useState<ActiveLayer>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [anchorStyle, setAnchorStyle] = useState<CSSProperties | undefined>(undefined)
  const [readIds, setReadIds] = useState<readonly string[]>([])

  const orgTriggerRef = useRef<HTMLButtonElement>(null)
  const bellTriggerRef = useRef<HTMLButtonElement>(null)
  const railTriggerRef = useRef<HTMLButtonElement>(null)
  const menuTriggerRef = useRef<HTMLButtonElement>(null)
  const drawerRef = useRef<HTMLDialogElement>(null)
  const drawerId = useId()
  const compactViewport = useCompactRailMedia()
  const isRail = rail ?? compactViewport

  const [area, resource] = section.split('/')
  const selectedOrg =
    area === 'organizations' && resource && resource !== 'new'
      ? data.organizations.find((organization) => organization.id === resource)
      : undefined

  const notifications = useMemo(() => buildNotifications(data), [data])
  const unreadCount = notifications.filter((entry) => !readIds.includes(entry.id)).length

  const coreAccount = data.core?.accounts.find((account) => account.id === session.id)
  const maskedEmail = coreAccount?.email ?? maskEmail(session.email)

  const mobileNav = mobileItems ?? items.slice(0, 4)
  const currentItem = items.find(
    (item) => pathname === item.to || (item.to !== '/platform' && pathname.startsWith(`${item.to}/`)),
  )
  const mobileTitle =
    pathname === '/platform' || pathname === '/platform/dashboard'
      ? commonCopy.shell.platformOverviewMobileTitle
      : currentItem?.label ?? commonCopy.shell.platformBrand

  function closeDrawer() {
    if (drawerRef.current?.open) drawerRef.current.close()
    else setDrawerOpen(false)
  }

  useEffect(() => {
    setActiveLayer(null)
    if (drawerRef.current?.open) drawerRef.current.close()
    setDrawerOpen(false)
  }, [pathname])

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const media = window.matchMedia('(max-width: 1023px)')
    const onChange = (event: MediaQueryListEvent) => {
      if (!event.matches && drawerRef.current?.open) {
        drawerRef.current.close()
      }
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setAnchorStyle(undefined)
        setActiveLayer((prev) => (prev === 'command' ? null : 'command'))
      }
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [])

  function openAnchoredPopover(kind: 'organizations' | 'notifications', trigger: HTMLButtonElement | null) {
    if (activeLayer === kind) {
      setActiveLayer(null)
      return
    }
    const rect = trigger?.getBoundingClientRect()
    if (rect && rect.width > 0 && typeof window !== 'undefined') {
      const top = Math.round(rect.bottom + 8)
      if (kind === 'organizations') {
        const left = Math.max(12, Math.min(Math.round(rect.left), window.innerWidth - 372))
        setAnchorStyle({ '--pl-popover-top': `${top}px`, '--pl-popover-left': `${left}px` } as CSSProperties)
      } else {
        const right = Math.max(12, Math.round(window.innerWidth - rect.right))
        setAnchorStyle({ '--pl-popover-top': `${top}px`, '--pl-popover-right': `${right}px` } as CSSProperties)
      }
    } else {
      setAnchorStyle(undefined)
    }
    setActiveLayer(kind)
  }

  function navigateAndClose(to: string) {
    setActiveLayer(null)
    navigate(to)
  }

  function closeLayer() {
    setActiveLayer(null)
  }

  return (
    <div className="pl-shell rp-app" data-rp-surface="platform" data-rail={rail === null ? 'auto' : String(rail)}>
      <a className="rp-skip" href="#main-content">
        {commonCopy.shell.skipToContent}
      </a>
      <aside className="pl-shell-side">
        <div className="pl-shell-side-head">
          <PlatformIdentity />
        </div>
        <PlatformNavigation items={items} />
      </aside>

      <header className="pl-shell-header">
        <div className="pl-shell-header-start">
          <button
            ref={railTriggerRef}
            type="button"
            className="pl-shell-icon-btn pl-shell-rail-toggle"
            aria-label={commonCopy.shell.toggleNavAria}
            title={isRail ? platformShellCopy.expandSidebarTitle : platformShellCopy.collapseSidebarTitle}
            aria-expanded={!isRail}
            onClick={() => setRail(!isRail)}
          >
            <PlatformIcon name="panel-left" size={16} />
          </button>

          <button
            ref={menuTriggerRef}
            type="button"
            className="pl-shell-icon-btn pl-shell-drawer-trigger"
            aria-label={commonCopy.shell.openNavAria}
            aria-expanded={drawerOpen}
            aria-controls={drawerId}
            onClick={() => {
              setActiveLayer(null)
              if (typeof drawerRef.current?.showModal === 'function') drawerRef.current.showModal()
              else drawerRef.current?.setAttribute('open', '')
              setDrawerOpen(true)
            }}
          >
            <PlatformIcon name="menu" size={18} />
          </button>

          <div className="pl-shell-scope">
            <button
              ref={orgTriggerRef}
              type="button"
              className="pl-shell-scope-btn"
              aria-label={platformShellCopy.switchOrganization}
              aria-haspopup="dialog"
              aria-expanded={activeLayer === 'organizations'}
              onClick={() => openAnchoredPopover('organizations', orgTriggerRef.current)}
            >
              <PlatformIcon name="building" size={15} className="pl-shell-scope-icon" />
              <span className="pl-shell-scope-label">
                {selectedOrg ? selectedOrg.name : platformShellCopy.allOrganizations(data.organizations.length)}
              </span>
              <PlatformIcon name="chevron-down" size={14} className="pl-shell-scope-chevron" />
            </button>
            <span className="pl-shell-scope-pill">
              {selectedOrg ? selectedOrg.code : platformShellCopy.crossOrganization}
            </span>
          </div>

          <span className="pl-shell-mobile-title">{mobileTitle}</span>
        </div>

        <button
          type="button"
          className="pl-shell-search-trigger"
          aria-label={platformShellCopy.commandTitle}
          aria-haspopup="dialog"
          aria-expanded={activeLayer === 'command'}
          onClick={() => {
            setAnchorStyle(undefined)
            setActiveLayer('command')
          }}
        >
          <span className="pl-shell-search-placeholder">
            <PlatformIcon name="search" size={15} />
            <span>{platformShellCopy.searchPlaceholder}</span>
          </span>
          <kbd className="pl-shell-kbd">{platformShellCopy.commandShortcut}</kbd>
        </button>

        <div className="pl-shell-header-end">
          <button
            ref={bellTriggerRef}
            type="button"
            className="pl-shell-bell-btn"
            aria-label={platformShellCopy.notificationUnreadAria(unreadCount)}
            aria-haspopup="dialog"
            aria-expanded={activeLayer === 'notifications'}
            onClick={() => openAnchoredPopover('notifications', bellTriggerRef.current)}
          >
            <PlatformIcon name="bell" size={16} />
            {unreadCount > 0 && <span className="pl-shell-badge">{unreadCount}</span>}
          </button>

          <PlatformAccountDropdown session={session} maskedEmail={maskedEmail} onSignOut={onSignOut} />
        </div>
      </header>

      <main className="pl-shell-main" id="main-content" tabIndex={-1}>
        {children}
      </main>

      {mobileNav.length > 0 && <PlatformNavigation items={mobileNav} mobile />}

      {activeLayer === 'organizations' && (
        <PlatformLayer
          kind="organizations"
          title={platformShellCopy.scopeTitle}
          anchorStyle={anchorStyle}
          onClose={closeLayer}
        >
          <div className="pl-shell-popover">
            <div className="pl-shell-popover-label">{platformShellCopy.scopeTitle}</div>
            <button
              type="button"
              className={`pl-shell-org-option pl-shell-org-option--all${!selectedOrg ? ' is-selected' : ''}`}
              onClick={() => navigateAndClose('/platform')}
            >
              <span className="pl-shell-org-icon">
                <PlatformIcon name="layers" size={16} />
              </span>
              <span className="pl-shell-org-copy">
                <strong>{platformShellCopy.allOrganizationsTitle}</strong>
                <small>{platformShellCopy.scopeSummary(data.organizations.length, data.stores.length)}</small>
              </span>
              {!selectedOrg && (
                <span className="pl-shell-org-check">
                  <PlatformIcon name="check" size={15} />
                </span>
              )}
            </button>
            <div className="pl-shell-org-list">
              {data.organizations.map((organization) => {
                const isSelected = selectedOrg?.id === organization.id
                return (
                  <button
                    key={organization.id}
                    type="button"
                    className={`pl-shell-org-option${isSelected ? ' is-selected' : ''}`}
                    onClick={() => navigateAndClose(`/platform/organizations/${encodeURIComponent(organization.id)}`)}
                  >
                    <span className="pl-shell-org-icon">
                      <PlatformIcon name="building" size={16} />
                    </span>
                    <span className="pl-shell-org-copy">
                      <strong>{organization.name}</strong>
                      <small>{formatOrganizationStores(organization)}</small>
                    </span>
                    <StatusBadge tone={organizationStatusTone(organization.status)}>
                      {organization.status}
                    </StatusBadge>
                  </button>
                )
              })}
            </div>
            <div className="pl-shell-popover-footer">{platformShellCopy.isolation}</div>
          </div>
        </PlatformLayer>
      )}

      {activeLayer === 'command' && (
        <PlatformLayer kind="command" title={platformShellCopy.commandTitle} onClose={closeLayer}>
          <PlatformCommandPalette data={data} items={items} onNavigate={navigateAndClose} onClose={closeLayer} />
        </PlatformLayer>
      )}

      {activeLayer === 'notifications' && (
        <PlatformLayer
          kind="notifications"
          title={platformShellCopy.notifications}
          anchorStyle={anchorStyle}
          onClose={closeLayer}
        >
          <div className="pl-shell-popover pl-shell-notifications">
            <div className="pl-shell-notif-header">
              <strong>{platformShellCopy.notificationTitle(unreadCount)}</strong>
              <button
                type="button"
                className="pl-shell-mark-read"
                disabled={unreadCount === 0}
                onClick={() => setReadIds(notifications.map((entry) => entry.id))}
              >
                {platformShellCopy.markRead}
              </button>
            </div>
            <div className="pl-shell-notif-list">
              {notifications.length === 0 ? (
                <p className="pl-shell-popover-empty">{platformShellCopy.notificationEmpty}</p>
              ) : (
                notifications.map((entry) => {
                  const isUnread = !readIds.includes(entry.id)
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      className={`pl-shell-notif-item${isUnread ? ' is-unread' : ''}`}
                      onClick={() => {
                        setReadIds((prev) => (prev.includes(entry.id) ? prev : [...prev, entry.id]))
                        navigateAndClose(entry.to)
                      }}
                    >
                      <span className={`pl-shell-notif-dot${isUnread ? ' is-unread' : ''}`} aria-hidden="true" />
                      <span className="pl-shell-notif-copy">
                        <strong>{entry.title}</strong>
                        <small>{entry.detail}</small>
                      </span>
                    </button>
                  )
                })
              )}
            </div>
            {unreadCount === 0 && notifications.length > 0 && (
              <div className="pl-shell-notif-status" role="status">
                {platformShellCopy.markedRead}
              </div>
            )}
            <div className="pl-shell-notif-footer">
              <Link to="/platform/support" onClick={closeLayer}>
                {platformShellCopy.notificationFooter}
              </Link>
            </div>
          </div>
        </PlatformLayer>
      )}

      <dialog
        id={drawerId}
        ref={drawerRef}
        className="pl-shell-layer pl-shell-layer--drawer rp-drawer"
        aria-label={commonCopy.shell.navMainAria}
        onClose={() => {
          if (drawerRef.current?.open) return
          setDrawerOpen(false)
          const trigger = menuTriggerRef.current?.getClientRects().length ? menuTriggerRef.current : railTriggerRef.current
          trigger?.focus({ preventScroll: true })
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDrawer()
        }}
      >
        <div className="pl-shell-layer-card">
          <button
            type="button"
            className="pl-shell-layer-close"
            aria-label={commonCopy.shell.closeNavAria}
            onClick={closeDrawer}
          >
            <PlatformIcon name="close" size={18} />
          </button>
          <div className="pl-shell-drawer-head">
            <PlatformIdentity />
          </div>
          <PlatformNavigation items={items} onNavigate={closeDrawer} />
        </div>
      </dialog>
    </div>
  )
}
