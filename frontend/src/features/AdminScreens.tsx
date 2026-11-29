import { ClipboardList } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { ApiError, type AdminData, type WorkspaceScreenProps } from '../application/contracts'
import { adminCopy, commonCopy } from '../copy'
import './admin.css'
import { Account } from './admin/Account'
import { ActivityHistory } from './admin/ActivityHistory'
import { ApprovalDetail, Approvals } from './admin/Approvals'
import { Dashboard } from './admin/Dashboard'
import { Notifications } from './admin/Notifications'
import { Organization } from './admin/Organization'
import { InviteStaff } from './admin/ReviewDialog'
import { RoleMatrix } from './admin/RoleMatrix'
import { icons } from './admin/settingsLayout'
import { StoreProfile } from './admin/StoreProfile'
import { Team } from './admin/Team'
import { LinkButton, Missing, Notice, Page, workspace } from './ui'

export function AdminScreens({ section, ...props }: Readonly<WorkspaceScreenProps>) {
  return <AdminView key={`${props.session.id}:${props.scope.organizationId}:${props.scope.storeId}`} section={section.replace(/^\/+|\/+$/g, '')} {...props} />
}

function AdminView({ section, session, api, scope }: Readonly<WorkspaceScreenProps>) {
  const [invite, setInvite] = useState(false)
  const to = (route: string) => workspace(scope.storeId, route)
  let data: AdminData
  try {
    data = api.admin(session, scope)
  } catch (error: unknown) {
    if (error instanceof ApiError && error.code === 'FORBIDDEN') {
      return <Page title={adminCopy.errors.forbiddenTitle}><Notice tone="warning">{adminCopy.errors.forbiddenNotice}</Notice></Page>
    }
    return <Missing back={to('overview')} label={commonCopy.actions.backToOverview} />
  }
  const [first, second, third, extra] = section.split('/')
  let page: ReactNode
  const teamMode = first === 'settings' && second === 'team' && !extra
  const dashboardMode = !section || section === 'overview'

  if (dashboardMode) page = <Dashboard data={data} onInvite={() => setInvite(true)} />
  else if (section === 'notifications') page = <Notifications data={data} />
  else if (teamMode) {
    const selected = third ? data.team.find(item => item.id === third) : undefined
    page = third && !selected
      ? <Missing back={to('settings/team')} label={adminCopy.team.backToTeam} />
      : <Team data={data} member={selected} onInvite={() => setInvite(true)} />
  } else if (section === 'settings/roles') page = <RoleMatrix data={data} />
  else if (section === 'settings/organization') page = <Organization data={data} />
  else if (section === 'settings/store' || section === 'settings') page = <StoreProfile data={data} />
  else if (section === 'settings/activity') page = <ActivityHistory data={data} />
  else if (section === 'approvals') page = <Approvals data={data} />
  else if (first === 'approvals' && second && !third) {
    const selected = data.approvals.find(item => item.id === second)
    page = selected ? <ApprovalDetail item={selected} store={data.store} /> : <Missing back={to('approvals')} label={adminCopy.approvals.backToQueue} />
  } else if (section === 'account') page = <Account data={data} session={session} />
  else page = <Page title={adminCopy.errors.unavailableTitle}><Notice><ClipboardList {...icons} />{adminCopy.errors.unavailableNotice}</Notice><div><LinkButton to={to('overview')}>{commonCopy.actions.backToOverview}</LinkButton></div></Page>

  return <>{page}{invite && (teamMode || dashboardMode) && <div className="feature-page admin-dialog-host"><InviteStaff stores={data.organization.stores} onClose={() => setInvite(false)} /></div>}</>
}

