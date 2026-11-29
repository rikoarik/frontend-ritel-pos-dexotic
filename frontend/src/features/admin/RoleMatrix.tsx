import { useState } from 'react'
import { type AdminData } from '../../application/contracts'
import { adminCopy } from '../../copy'
import { Badge, Notice, Page, Table, Tabs } from '../ui'
import { SettingsLayout } from './settingsLayout'

export function RoleMatrix({ data }: Readonly<{ data: AdminData }>) {
  const [selectedRole, setSelectedRole] = useState<string>(adminCopy.permissionMatrix.allRolesOption)
  const roleFilterItems = [adminCopy.permissionMatrix.allRolesOption, ...adminCopy.roles]
  const focusedIndex = adminCopy.roles.indexOf(selectedRole as (typeof adminCopy.roles)[number])
  const columns = focusedIndex >= 0
    ? [adminCopy.permissionMatrix.areaColumn, selectedRole]
    : [adminCopy.permissionMatrix.areaColumn, ...adminCopy.roles]
  return <Page title={adminCopy.permissionMatrix.title} description={adminCopy.permissionMatrix.description}>
    <SettingsLayout storeId={data.store.id}>
      <Notice><strong>{adminCopy.permissionMatrix.policyTitle}</strong><br />{adminCopy.permissionMatrix.policyDescription}</Notice>
      <div className="admin-role-filter"><Tabs items={roleFilterItems} selected={selectedRole} onSelect={setSelectedRole} label={adminCopy.permissionMatrix.roleFilterAria} /></div>
      <Table columns={columns} rows={adminCopy.permissionMatrix.rows.map(([label, ...grants]) => {
        const visibleGrants = focusedIndex >= 0 ? [grants[focusedIndex]] : grants
        const same = (left: string, right: string) => left.toLocaleLowerCase('id') === right.toLocaleLowerCase('id')
        return {
          id: label,
          cells: [label, ...visibleGrants.map(grant => <Badge tone={grant === adminCopy.permissionMatrix.noGrantValue ? label === adminCopy.permissionMatrix.platformArea ? 'danger' : 'neutral' : same(grant, adminCopy.permissionMatrix.cashGrant) ? 'success' : same(grant, adminCopy.permissionMatrix.stockRequestGrant) ? 'warning' : 'info'}>{grant}</Badge>)],
        }
      })} />
    </SettingsLayout>
  </Page>
}

