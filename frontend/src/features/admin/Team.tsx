import { UserPlus } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { type AdminData, type TeamMember } from '../../application/contracts'
import { adminCopy, commonCopy } from '../../copy'
import { Badge, Button, LinkButton, Notice, Page, Search, Select, Table, Tabs, useFilter, workspace } from '../ui'
import { ReviewDialog } from './ReviewDialog'
import { icons, SettingsLayout } from './settingsLayout'

function memberBadge(member: TeamMember) {
  return <Badge tone={member.status === commonCopy.statuses.active ? 'success' : member.status === commonCopy.statuses.pendingInvite ? 'warning' : 'neutral'}>{member.status}</Badge>
}

const initials = (name: string) => name.split(' ').filter(Boolean).slice(0, 2).map(part => part[0]).join('').toLocaleUpperCase('id')

export function Team({ data, member, onInvite }: Readonly<{ data: AdminData; member?: TeamMember; onInvite: () => void }>) {
  const [status, setStatus] = useState<string>(adminCopy.teamStates[0])
  const [role, setRole] = useState('')
  const [storeId, setStoreId] = useState('')
  const filter = useFilter()
  const to = (route: string) => workspace(data.store.id, route)
  const navigate = useNavigate()
  const close = () => navigate(to('settings/team'))
  const rows = data.team.filter(item => item.status === status && (!role || item.roleLabel === role) && (!storeId || item.storeIds.includes(storeId)) && filter.matches(item.name, item.email))
  const pending = data.team.filter(item => item.status === commonCopy.statuses.pendingInvite)
  const storeNames = (item: TeamMember) => {
    const assigned = data.organization.stores.filter(store => item.storeIds.includes(store.id))
    if (assigned.length === data.organization.stores.length) return adminCopy.team.allStores(assigned.length)
    return assigned.map(store => store.name).join(', ') || commonCopy.dash
  }
  return <Page title={adminCopy.team.title} description={adminCopy.team.description}
    actions={<Button primary onClick={onInvite}><UserPlus {...icons} />{adminCopy.team.inviteAction}</Button>}>
    <SettingsLayout storeId={data.store.id}>
      <div className="admin-team-tabs"><Tabs items={adminCopy.teamStates.map(item => adminCopy.team.tabLabel(item, data.team.filter(member => member.status === item).length))} selected={adminCopy.team.tabLabel(status, data.team.filter(item => item.status === status).length)} onSelect={label => setStatus(adminCopy.teamStates.find(item => label.startsWith(item)) ?? adminCopy.teamStates[0])} label={adminCopy.team.statusTabsAria} /></div>
      <div className="feature-toolbar admin-list-toolbar">
        <Search label={adminCopy.team.searchLabel} value={filter.query} onChange={filter.setQuery} />
        <Select
          aria-label={adminCopy.team.roleFilterAria}
          className="feature-input"
          value={role}
          onChange={setRole}
          options={[
            { value: '', label: adminCopy.team.roleAllOption },
            ...adminCopy.roles.map(item => ({ value: item, label: item })),
          ]}
        />
        <Select
          aria-label={adminCopy.team.storeFilterAria}
          className="feature-input"
          value={storeId}
          onChange={setStoreId}
          options={[
            { value: '', label: adminCopy.team.storeAllOption },
            ...data.organization.stores.map(item => ({ value: item.id, label: item.name })),
          ]}
        />
        {(filter.query.trim().length > 0 || role || storeId) && (
          <Button onClick={() => { filter.setQuery(''); setRole(''); setStoreId('') }}>{commonCopy.actions.resetFilter}</Button>
        )}
      </div>
      <Table columns={adminCopy.team.columns} rows={rows.map(item => ({
        id: item.id,
        cells: [<><strong>{item.name}</strong><small>{item.email}</small></>, <Badge tone={item.role === 'admin' ? 'info' : 'neutral'}>{item.roleLabel}</Badge>,
          storeNames(item),
          <>{item.id === 'andi' && data.summary.activeShift ? <Badge tone="success">{adminCopy.team.shiftBadge(data.summary.activeShift)}</Badge> : memberBadge(item)}{item.lastUpdated && <small>{adminCopy.team.lastUpdatedLabel(item.lastUpdated)}</small>}</>,
          <LinkButton to={to(`settings/team/${item.id}`)}>{adminCopy.team.manageAccessAction}</LinkButton>],
      }))} empty={adminCopy.team.empty} />
      <div className="admin-team-cards">{rows.map(item => <article className="admin-team-card" key={item.id}>
        <div><strong>{item.name}</strong><Badge tone={item.role === 'admin' ? 'info' : 'neutral'}>{item.roleLabel}</Badge></div>
        <p>{storeNames(item)}</p><p className="admin-team-card-status">{item.id === 'andi' && data.summary.activeShift ? <Badge tone="success">{adminCopy.team.shiftBadge(data.summary.activeShift)}</Badge> : memberBadge(item)}</p>
        <LinkButton to={to(`settings/team/${item.id}`)}>{adminCopy.team.manageAccessAction}</LinkButton>
      </article>)}</div>
      <div className="admin-pagination"><span>{commonCopy.pagination.summary(rows.length, data.team.length, adminCopy.team.entityName)}</span><span>{commonCopy.pagination.pageOne}</span></div>
      {status === commonCopy.statuses.active && pending.map(item => <div className="admin-invite-row" key={item.id}>
        <div><strong>{adminCopy.team.pendingInviteTitle(item.name)}</strong><small>{item.roleLabel} · {item.email} · {storeNames(item)}</small></div>
        <div className="feature-actions"><Button disabled>{adminCopy.team.revokeAction}</Button><Button disabled>{adminCopy.team.resendAction}</Button></div>
      </div>)}
    </SettingsLayout>
    {member && <ReviewDialog title={member.name} onClose={close} drawer>
      <div className="feature-form admin-staff-detail">
        <div className="admin-staff-identity"><span className="admin-avatar" aria-hidden="true">{initials(member.name)}</span><div><strong>{member.name}</strong><small>{member.roleLabel} · {member.email}</small></div></div>
        {member.role === 'cashier' && data.summary.activeShift && member.id === 'andi' && <Notice tone="warning">{adminCopy.team.activeShiftNotice(data.summary.activeShift)}</Notice>}
        <label>{adminCopy.team.roleLabel}<input className="feature-input" readOnly value={member.roleLabel} /></label>
        <fieldset className="admin-checklist"><legend>{adminCopy.team.assignedStoresLegend}</legend>
          {data.organization.stores.map(store => <label key={store.id}><input type="checkbox" checked={member.storeIds.includes(store.id)} disabled />{store.name}<small className="admin-checklist-meta">{adminCopy.team.storeAssignment(store.publication, member.storeIds.includes(store.id))}</small></label>)}
        </fieldset>
        <p className="admin-status-row">{adminCopy.team.accountStatusPrefix}{memberBadge(member)}</p>
        <div className="admin-dialog-actions"><Button disabled>{adminCopy.team.deactivateAction}</Button><Button onClick={close}>{commonCopy.actions.close}</Button><Button disabled primary>{commonCopy.actions.saveChanges}</Button></div>
      </div>
    </ReviewDialog>}
  </Page>
}

