import { useState } from 'react'
import { type WorkspaceScreenProps } from '../application/contracts'
import { commonCopy } from '../copy'
import { ComplaintDetail, Complaints } from './crm/Complaints'
import { Profile } from './crm/CustomerProfile'
import { Directory } from './crm/Directory'
import { MemberDetail, MemberReview, Members } from './crm/Members'
import { Missing, workspace } from './ui'

export function CrmScreens(props: WorkspaceScreenProps) {
  const { section, api, session, scope } = props
  const [, setRevision] = useState(0)
  const refresh = () => setRevision(revision => revision + 1)
  const data = api.crm(session, scope)
  const context = { ...props, data, refresh }
  const [group, sub, id] = section.split('/')

  if (group === 'customers') {
    if (!sub) return <Directory key={scope.storeId} {...context} />
    const customer = data.customers.find(item => item.id === sub)
    if (customer && !id) return <Profile key={`${scope.storeId}/${sub}`} {...context} customer={customer} />
  }
  if (group === 'members') {
    if (!sub || (sub === 'requests' && !id)) return <Members key={`${scope.storeId}/${section}`} {...context} />
    if (sub === 'requests') return <MemberReview {...context} id={id} />
    if (!id) return <MemberDetail {...context} id={sub} />
  }
  if (group === 'complaints') {
    if (!sub) return <Complaints key={scope.storeId} {...context} />
    const item = data.complaints.find(complaint => complaint.id === sub)
    if (item && !id) return <ComplaintDetail key={`${scope.storeId}/${sub}`} {...context} item={item} />
  }
  return <Missing back={workspace(scope.storeId, group === 'members' || group === 'complaints' ? group : 'customers')} label={commonCopy.actions.backToList} />
}

