import { Link } from 'react-router-dom'
import { platformCopy } from '../../copy'

export const platform = '/platform'

export const orgRoot = `${platform}/organizations`

export const storeRoot = `${platform}/stores`

export const orgPath = (id: string) => `${orgRoot}/${encodeURIComponent(id)}`

export const storePath = (id: string) => `${storeRoot}/${encodeURIComponent(id)}`

export const accessNav = [
  { id: 'access', to: `${platform}/access`, label: platformCopy.sectionNav.accessLabel },
  { id: 'users', to: `${platform}/users`, label: platformCopy.sectionNav.usersLabel },
] as const

export const featureAiNav = [
  { id: 'features', to: `${platform}/features`, label: platformCopy.sectionNav.featuresLabel },
  { id: 'ai/config', to: `${platform}/ai/config`, label: platformCopy.sectionNav.aiConfigLabel },
  { id: 'ai/usage', to: `${platform}/ai/usage`, label: platformCopy.sectionNav.aiUsageLabel },
] as const

export const securityAuditNav = [
  { id: 'audit', to: `${platform}/audit`, label: platformCopy.sectionNav.auditLabel },
  { id: 'security', to: `${platform}/security`, label: platformCopy.sectionNav.securityLabel },
] as const

export function SectionNav({ label, current, items }: {
  label: string
  current: string
  items: readonly { id: string; to: string; label: string }[]
}) {
  return (
    <nav className="feature-toolbar" aria-label={label}>
      {items.map((item) => {
        const active = item.id === current
        return (
          <Link
            key={item.to}
            to={item.to}
            className={`feature-button ${active ? 'feature-button--primary' : ''}`}
            aria-current={active ? 'page' : undefined}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

export function Breadcrumb({ to, back, current }: { to: string; back: string; current: string }) {
  return (
    <nav className="feature-breadcrumb" aria-label={platformCopy.breadcrumbAria}>
      <Link to={to}>{back}</Link><span aria-hidden="true">›</span><span>{current}</span>
    </nav>
  )
}

