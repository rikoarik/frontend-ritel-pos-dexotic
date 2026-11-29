import { useState } from 'react'
import { Link } from 'react-router-dom'
import { type AdminData, type Activity } from '../../application/contracts'
import { adminCopy, commonCopy } from '../../copy'
import { Badge, Button, Page, Search, Select, Table, Tabs, useFilter, workspace } from '../ui'
import { alertCategory } from './Notifications'
import { SettingsLayout } from './settingsLayout'

const categoryOf = (item: Activity) => item.category ?? alertCategory(item)

const categoryTone = (category: string) => category === adminCopy.alertCategories.shift || category === 'Shift Kas' ? 'success'
  : category === adminCopy.alertCategories.lowStock ? 'warning'
    : category === adminCopy.alertCategories.team || category === 'Akses Staf' ? 'info'
      : 'neutral'

export function ActivityHistory({ data }: Readonly<{ data: AdminData }>) {
  const [category, setCategory] = useState<string>(commonCopy.statuses.all)
  const [period, setPeriod] = useState<string>(adminCopy.activityHistory.allPeriodsOption)
  const filter = useFilter()
  const categories = [commonCopy.statuses.all, ...new Set(data.activity.map(categoryOf))]
  const items = data.activity.filter(item =>
    (category === commonCopy.statuses.all || category === categoryOf(item))
    && (period === adminCopy.activityHistory.allPeriodsOption || item.period === period)
    && (!filter.query.trim() || filter.matches(item.title, item.description, item.time, item.actor ?? '', categoryOf(item))))
  const hasFilters = filter.query.trim().length > 0 || period !== adminCopy.activityHistory.allPeriodsOption || category !== commonCopy.statuses.all
  return <Page title={adminCopy.activityHistory.title} description={adminCopy.activityHistory.description}>
    <SettingsLayout storeId={data.store.id}>
      <Tabs items={categories} selected={category} onSelect={setCategory} label={adminCopy.activityHistory.categoryTabsAria} />
      <div className="feature-toolbar admin-list-toolbar admin-activity-toolbar">
        <div className="admin-filter-controls">
          <Search label={adminCopy.activityHistory.searchLabel} value={filter.query} onChange={filter.setQuery} />
          <Select
            aria-label={adminCopy.activityHistory.periodFilterAria}
            className="feature-input"
            value={period}
            onChange={setPeriod}
            options={[
              { value: adminCopy.activityHistory.allPeriodsOption, label: adminCopy.activityHistory.allPeriodsOption },
              ...adminCopy.activityHistory.periodOptions.map(option => ({ value: option, label: option })),
            ]}
          />
          {hasFilters && <Button onClick={() => { filter.setQuery(''); setPeriod(adminCopy.activityHistory.allPeriodsOption); setCategory(commonCopy.statuses.all) }}>{commonCopy.actions.resetFilter}</Button>}
        </div>
      </div>
      <div className="admin-activity-table"><Table columns={adminCopy.activityHistory.columns} rows={items.map(item => ({
        id: item.id,
        cells: [
          item.time,
          item.actor ?? commonCopy.dash,
          <Badge tone={categoryTone(categoryOf(item))}>{categoryOf(item)}</Badge>,
          item.targetPath
            ? <Link className="admin-activity-summary" to={workspace(data.store.id, item.targetPath)}><strong>{item.title}</strong><small>{item.description}</small></Link>
            : <><strong>{item.title}</strong><small>{item.description}</small></>,
          data.store.name,
        ],
      }))} empty={adminCopy.activityHistory.empty} /></div>
      <div className="admin-pagination">
        <span>{commonCopy.pagination.summary(items.length, data.activity.length, adminCopy.activityHistory.entityName)}</span>
        <span>{commonCopy.pagination.pageOne}</span>
      </div>
    </SettingsLayout>
  </Page>
}

