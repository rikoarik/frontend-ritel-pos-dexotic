import { type AdminData } from '../../application/contracts'
import { adminCopy, commonCopy } from '../../copy'
import { Badge, Button, LinkButton, Notice, Page, Panel, Table, workspace } from '../ui'
import { PublicationBadge, SettingsLayout } from './settingsLayout'

export function Organization({ data }: Readonly<{ data: AdminData }>) {
  const { organization, store } = data
  const authorizedStores = organization.stores.filter(entry => entry.organizationId === organization.id)
  return <Page title={adminCopy.organization.title} description={adminCopy.organization.description(organization.name)}>
    <SettingsLayout storeId={store.id}>
      <Notice><strong>{adminCopy.organization.scopeNoticeTitle}</strong><br />{adminCopy.organization.scopeNoticeDescription}</Notice>
      <Panel title={organization.name} actions={<><Badge tone="success">{organization.status}</Badge><Button disabled>{adminCopy.organization.saveContactAction}</Button></>}>
        <p className="feature-muted">{adminCopy.organization.orgCodeSummary(organization.code)}{organization.region ? ` · ${organization.region}` : ''}</p>
        <div className="feature-form admin-org-form">
          <label>{adminCopy.organization.orgEmailLabel}<input className="feature-input" readOnly type="email" value={organization.email ?? commonCopy.dash} /></label>
          <label>{adminCopy.organization.orgPhoneLabel}<input className="feature-input" readOnly type="tel" value={organization.phone ?? commonCopy.dash} /></label>
          <label>{adminCopy.organization.orgCodeLabel}<input className="feature-input" readOnly value={organization.code} /></label>
        </div>
      </Panel>
      <Panel title={adminCopy.organization.authorizedStoresTitle(authorizedStores.length)}>
        <Table columns={adminCopy.organization.columns} rows={authorizedStores.map(entry => {
          const assigned = data.team.filter(member => member.storeIds.includes(entry.id))
          const active = assigned.filter(member => member.status === commonCopy.statuses.active).length
          const invited = assigned.filter(member => member.status === adminCopy.teamStates[1]).length
          return {
            id: entry.id,
            cells: [<><strong>{entry.name}</strong><small>/s/{entry.slug}</small></>, entry.serviceHours ?? commonCopy.dash, adminCopy.organization.staffSummary(active, invited),
              <PublicationBadge store={entry} />,
              <LinkButton to={workspace(entry.id, 'settings/store')}>{entry.id === store.id ? adminCopy.organization.manageCurrentStore : adminCopy.organization.switchAndManageStore}</LinkButton>],
          }
        })} />
      </Panel>
    </SettingsLayout>
  </Page>
}

