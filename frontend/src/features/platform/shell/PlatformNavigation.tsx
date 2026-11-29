import { Link, useLocation } from 'react-router-dom'
import type { NavItem } from '../../../design'
import { commonCopy } from '../../../copy'
import { PlatformIcon, type PlatformIconName } from './PlatformIcon'

export const platformRouteIcons: Record<string, PlatformIconName> = {
  '/platform': 'home',
  '/platform/analytics': 'chart-line',
  '/platform/organizations': 'building',
  '/platform/stores': 'store',
  '/platform/access': 'users',
  '/platform/users': 'users',
  '/platform/features': 'flag',
  '/platform/support': 'messages',
  '/platform/announcements': 'bell',
  '/platform/health': 'service-healthy',
  '/platform/audit': 'shield-check',
  '/platform/settings': 'settings',
  '/platform/account': 'users',
  '/platform/ai/config': 'settings',
  '/platform/ai/usage': 'chart-line',
  '/platform/security': 'shield-check',
}

export function PlatformIdentity() {
  return (
    <div className="pl-shell-brand">
      <span className="pl-shell-mark">
        <PlatformIcon name="layers" size={18} />
      </span>
      <div className="pl-shell-brand-copy">
        <strong>{commonCopy.shell.platformBrand}</strong>
        <small>{commonCopy.shell.platformSubtitle}</small>
      </div>
    </div>
  )
}

export function isPlatformNavActive(pathname: string, item: NavItem): boolean {
  if (pathname === item.to) return true
  if (item.to === '/platform' && pathname === '/platform/dashboard') return true
  if (!item.end && item.to !== '/platform' && pathname.startsWith(`${item.to}/`)) return true
  return item.activePrefixes?.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)) ?? false
}

export function PlatformNavigation({
  items,
  mobile = false,
  onNavigate,
}: {
  items: readonly NavItem[]
  mobile?: boolean
  onNavigate?: () => void
}) {
  const { pathname } = useLocation()
  return (
    <nav
      className={mobile ? 'pl-shell-bottom-nav' : 'pl-shell-navigation'}
      aria-label={mobile ? commonCopy.shell.navQuickAria : commonCopy.shell.navMainAria}
    >
      {items.map((item, index) => {
        const active = isPlatformNavActive(pathname, item)
        const showGroup = !mobile && item.group && item.group !== items[index - 1]?.group
        return (
          <div key={item.to} className="pl-shell-nav-item">
            {showGroup && <div className="pl-shell-nav-group">{item.group}</div>}
            <Link
              to={item.to}
              className="pl-shell-nav-link"
              aria-current={active ? 'page' : undefined}
              aria-label={item.label}
              title={mobile ? undefined : item.label}
              onClick={onNavigate}
            >
              <PlatformIcon name={platformRouteIcons[item.to] ?? 'users'} size={17} />
              <span>{item.label}</span>
            </Link>
          </div>
        )
      })}
    </nav>
  )
}
