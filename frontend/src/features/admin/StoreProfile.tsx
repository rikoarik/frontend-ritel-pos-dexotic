import { CalendarClock } from 'lucide-react'
import { type AdminData } from '../../application/contracts'
import { adminCopy, commonCopy } from '../../copy'
import { Button, Page, Panel } from '../ui'
import { PublicationBadge, SettingsLayout, icons } from './settingsLayout'

export function StoreProfile({ data }: Readonly<{ data: AdminData }>) {
  const { store, storeProfile } = data
  return <Page title={adminCopy.storeProfile.title} description={adminCopy.storeProfile.description(store.name)}
    actions={<><Button disabled>{adminCopy.storeProfile.viewPublicLinkAction}</Button><Button primary disabled>{commonCopy.actions.saveChanges}</Button></>}>
    <SettingsLayout storeId={store.id}>
      <Panel title={adminCopy.storeProfile.publicationPanelTitle} actions={<PublicationBadge store={store} />}>
        <div className="admin-publication">
          <p>{adminCopy.storeProfile.storeLinkPrefix}<code className="admin-store-link">/s/{store.slug}</code></p>
          <label><input type="checkbox" role="switch" checked={store.publication === commonCopy.statuses.public} disabled />{adminCopy.storeProfile.publicationSwitchLabel}</label>
        </div>
        {store.publication === commonCopy.statuses.public && <p className="feature-muted">{adminCopy.storeProfile.publicDescription}</p>}
        <p className={store.publication === commonCopy.statuses.public ? 'admin-publication-impact feature-muted' : 'admin-publication-impact'}>{adminCopy.storeProfile.nonPublicWarningDescription}</p>
      </Panel>
      <div className="feature-split">
        <Panel title={adminCopy.storeProfile.identityPanelTitle}>
          <div className="feature-form admin-store-form">
            <label>{adminCopy.storeProfile.storeNameLabel}<input className="feature-input" readOnly value={store.name} /></label>
            <label>{adminCopy.storeProfile.publicSlugLabel}<input className="feature-input" readOnly value={store.slug} /></label>
            {storeProfile && <>
              <label>{adminCopy.storeProfile.storePhoneLabel}<input className="feature-input" type="tel" readOnly value={storeProfile.phone} /></label>
              <label className="admin-store-address">{adminCopy.storeProfile.storeAddressLabel}<input className="feature-input" readOnly value={storeProfile.address} /></label>
            </>}
            <label>{adminCopy.storeProfile.timezonePanelLabel}<input className="feature-input" readOnly value={adminCopy.storeProfile.timezoneValue} /></label>
          </div>
        </Panel>
        <Panel title={adminCopy.storeProfile.hoursPanelTitle} actions={<span className="admin-open-badge">{adminCopy.storeProfile.openNowBadge}</span>}>
          {storeProfile ? <dl className="admin-hours">{storeProfile.hours.map(({ day, time }) => <div key={day}>
            <dt>{day}</dt><dd>{time}</dd>
            <input type="checkbox" role="switch" checked disabled aria-label={day} />
          </div>)}</dl> : <p className="feature-muted">{adminCopy.storeProfile.hoursUnavailable}</p>}
          <div className="admin-holiday-row"><span>{adminCopy.storeProfile.nationalHolidayLabel}</span><span>{adminCopy.storeProfile.nationalHolidayValue}</span><input type="checkbox" role="switch" disabled aria-label={adminCopy.storeProfile.nationalHolidayLabel} /></div>
          <p className="feature-muted">{adminCopy.storeProfile.hoursPolicyNote}</p>
          <Button disabled><CalendarClock {...icons} />{adminCopy.storeProfile.editHoursAction}</Button>
        </Panel>
      </div>
    </SettingsLayout>
  </Page>
}

