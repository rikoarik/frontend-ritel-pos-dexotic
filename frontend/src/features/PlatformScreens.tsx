import { type PlatformScreenProps } from '../application/contracts'
import { commonCopy, platformCopy } from '../copy'
import { Access } from './platform/Access'
import { Account } from './platform/Account'
import { AiConfig } from './platform/AiConfig'
import { AiUsage } from './platform/AiUsage'
import { Analytics } from './platform/Analytics'
import { Announcements } from './platform/Announcements'
import { Audit } from './platform/Audit'
import { Features } from './platform/Features'
import { Health } from './platform/Health'
import { Lifecycle } from './platform/Lifecycle'
import { orgRoot, platform, storeRoot } from './platform/navigation'
import { NewOrganization, OrganizationDetail, OrganizationList } from './platform/Organizations'
import { Overview } from './platform/Overview'
import { Security } from './platform/Security'
import { Settings } from './platform/Settings'
import { NewStore, StoreDetail, StoreList } from './platform/Stores'
import { Support } from './platform/Support'
import { Missing } from './ui'
import './platform/platform.css'

export function PlatformScreens({ section, session, api }: PlatformScreenProps) {
  const data = api.platform(session)
  const [area, resource, view] = section.split('/')
  if (!section || section === 'dashboard') return <Overview data={data} />
  if (area === 'organizations') {
    if (!resource) return <OrganizationList data={data} />
    if (resource === 'new') return <NewOrganization />
    const org = data.organizations.find((organization) => organization.id === resource)
    if (!org) return <Missing back={orgRoot} label={platformCopy.organizations.backLabel} />
    return view === 'lifecycle'
      ? <Lifecycle organization={org} data={data} />
      : <OrganizationDetail key={org.id} organization={org} data={data} />
  }
  if (area === 'stores') {
    if (!resource) return <StoreList data={data} />
    if (resource === 'new') return <NewStore data={data} />
    const store = data.stores.find((candidate) => candidate.id === resource)
    return store ? <StoreDetail store={store} data={data} /> : <Missing back={storeRoot} label={platformCopy.stores.backLabel} />
  }
  if (section === 'access' || section === 'users') return <Access key={section} data={data} directory={section === 'users'} />
  if (section === 'audit') return <Audit data={data} />
  if (section === 'account') return <Account session={session} />
  if (section === 'analytics') return <Analytics data={data} />
  if (section === 'features') return <Features data={data} />
  if (section === 'ai/config') return <AiConfig data={data} />
  if (section === 'ai/usage') return <AiUsage data={data} />
  if (section === 'support') return <Support data={data} session={session} api={api} />
  if (section === 'health') return <Health data={data} />
  if (section === 'announcements') return <Announcements data={data} />
  if (section === 'security') return <Security data={data} />
  if (section === 'settings') return <Settings data={data} />
  return <Missing back={platform} label={commonCopy.actions.backToOverview} />
}

