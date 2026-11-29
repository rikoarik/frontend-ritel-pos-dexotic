import { History, LayoutGrid, Shield, Store, Users } from 'lucide-react'
import { type ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { type Store as StoreRecord } from '../../application/contracts'
import { adminCopy, commonCopy } from '../../copy'
import { Badge, workspace } from '../ui'

const settingsItems = [
  ['settings', adminCopy.settingsLabels.home, LayoutGrid],
  ['settings/store', adminCopy.settingsLabels.store, Store],
  ['settings/organization', adminCopy.settingsLabels.organization, LayoutGrid],
  ['settings/team', adminCopy.settingsLabels.team, Users],
  ['settings/roles', adminCopy.settingsLabels.roles, Shield],
  ['settings/activity', adminCopy.settingsLabels.activity, History],
] as const

export const icons = { size: 16, strokeWidth: 1.5, 'aria-hidden': true } as const

export function PublicationBadge({ store }: Readonly<{ store: StoreRecord }>) {
  return <Badge tone={store.publication === commonCopy.statuses.public ? 'success' : 'neutral'}>{store.publication}</Badge>
}

export function SettingsLayout({ storeId, children }: Readonly<{ storeId: string; children: ReactNode }>) {
  return <div className="admin-settings">
    <nav className="admin-settings-nav" aria-label={adminCopy.settingsNavAria}>
      {settingsItems.map(([path, label, Icon]) =>
        <NavLink key={path} to={workspace(storeId, path)} end={path === 'settings'}><Icon {...icons} />{label}</NavLink>,
      )}
    </nav>
    <div className="feature-stack">{children}</div>
  </div>
}

