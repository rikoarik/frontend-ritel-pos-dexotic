import { Bell } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { type Activity, type AdminData } from '../../application/contracts'
import { adminCopy, commonCopy } from '../../copy'
import { Badge, Button, LinkButton, Page, Panel, Tabs, workspace } from '../ui'
import { icons } from './settingsLayout'

export function alertCategory(activity: Activity) {
  if (activity.id.startsWith('shift')) return adminCopy.alertCategories.shift
  if (activity.id.startsWith('stock')) return adminCopy.alertCategories.lowStock
  if (activity.id.startsWith('staff')) return adminCopy.alertCategories.team
  return adminCopy.alertCategories.approvals
}

export function Notifications({ data }: Readonly<{ data: AdminData }>) {
  const [filter, setFilter] = useState<string>(commonCopy.statuses.all)
  const [read, setRead] = useState<ReadonlySet<string>>(new Set())
  const items = data.notifications.filter(item => filter === commonCopy.statuses.all || filter === alertCategory(item))
  const unreadCount = data.notifications.filter(item => !read.has(item.id)).length
  const to = (route: string) => workspace(data.store.id, route)
  return <Page title={adminCopy.notifications.title} description={adminCopy.notifications.description}
    actions={<>
      <Badge tone={unreadCount ? 'info' : 'neutral'}>{adminCopy.notifications.unreadBadge(unreadCount)}</Badge>
      <Button disabled={unreadCount === 0} onClick={() => setRead(new Set(data.notifications.map(item => item.id)))}>{adminCopy.notifications.markAllRead}</Button>
    </>}>
    <Link className="feature-text-link" to={to('overview')}>{adminCopy.notifications.backToOverview}</Link>
    <Tabs items={adminCopy.notifications.filterItems} label={adminCopy.notifications.filterAria} selected={filter} onSelect={setFilter} />
    <Panel>
      {items.length ? <ul className="admin-notifications">{items.map(item => <li key={item.id} data-unread={!read.has(item.id)}>
        <span className="admin-notification-icon"><Bell {...icons} /></span>
        <div><strong>{item.title}</strong> <Badge tone="info">{alertCategory(item)}</Badge><p>{item.description}</p><small>{item.time}</small></div>
        <div className="admin-notification-actions">
          {item.targetPath && <LinkButton to={to(item.targetPath)}>{adminCopy.notifications.openLinkAction}</LinkButton>}
          {!read.has(item.id) && <Button onClick={() => setRead(new Set([...read, item.id]))}>{adminCopy.notifications.markRead}</Button>}
        </div>
      </li>)}</ul> : <div className="admin-empty-state">
        <p className="feature-empty">{adminCopy.notifications.empty}</p>
        {filter !== commonCopy.statuses.all && <Button onClick={() => setFilter(commonCopy.statuses.all)}>{commonCopy.actions.resetFilter}</Button>}
      </div>}
    </Panel>
  </Page>
}

