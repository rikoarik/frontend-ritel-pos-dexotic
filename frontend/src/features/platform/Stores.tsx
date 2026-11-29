import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { type PlatformData, type Store } from '../../application/contracts'
import { commonCopy, platformCopy } from '../../copy'
import { platformCoreCopy } from '../../copy/platformCore'
import { Button, Select } from '../../design'
import { LinkButton, Notice, Page, Panel, Search, Table, useFilter } from '../ui'
import { Breadcrumb, orgPath, platform, storePath, storeRoot } from './navigation'
import { BlockedButton, PaginationStrip, Status } from './presentation'
import { PlatformIcon } from './shell/PlatformIcon'

export function StoreRows({ stores, data }: { stores: readonly Store[]; data?: PlatformData }) {
  const columns = data ? platformCoreCopy.stores.columnsWithOrg : platformCopy.stores.columnsWithoutOrg
  return (
    <Table
      columns={columns}
      rows={stores.map((store) => {
        const organization = data?.organizations.find((org) => org.id === store.organizationId)
        const storeMeta = data?.core?.stores[store.id] ?? platformCoreCopy.stores.fallbackStoreMeta[store.id]
        const timezone =
          storeMeta?.timezone ??
          (store.id === 'pesisir-maros'
            ? platformCoreCopy.stores.marosTimezone
            : platformCoreCopy.stores.defaultTimezone)

        return {
          id: store.id,
          cells: [
            <div>
              <Link to={storePath(store.id)}>{store.name}</Link>
              {storeMeta?.hours && <div className="rp-muted">{storeMeta.hours}</div>}
            </div>,
            ...(data
              ? [
                  organization ? (
                    <span>
                      {organization.name} ({organization.code})
                    </span>
                  ) : (
                    commonCopy.dash
                  ),
                ]
              : []),
            <span className="rp-mono">{platformCoreCopy.storeSlug(store.slug)}</span>,
            ...(data ? [<span className="rp-mono">{timezone}</span>] : []),
            <Status value={store.publication} />,
            ...(data ? [<Status value={organization?.status ?? commonCopy.statuses.active} />] : []),
            <LinkButton to={storePath(store.id)}>{commonCopy.actions.detail}</LinkButton>,
          ],
        }
      })}
      empty={platformCopy.stores.empty}
    />
  )
}

export function StoreList({ data }: { data: PlatformData }) {
  const filter = useFilter()
  const [organizationId, setOrganizationId] = useState('')
  const [publication, setPublication] = useState('')
  const hasFilter = Boolean(filter.query) || Boolean(organizationId) || Boolean(publication)

  const stores = data.stores.filter(
    (store) =>
      (!organizationId || store.organizationId === organizationId) &&
      (!publication || store.publication === publication) &&
      filter.matches(store.name, store.slug),
  )

  return (
    <Page
      title={platformCopy.stores.title}
      description={platformCopy.stores.description}
      actions={
        <LinkButton to={`${storeRoot}/new`} primary>
          {platformCopy.stores.addAction}
        </LinkButton>
      }
    >
      <div className="feature-toolbar">
        <Search label={platformCopy.stores.searchLabel} value={filter.query} onChange={filter.setQuery} />
        <Select
          className="feature-input"
          aria-label={platformCopy.stores.organizationFilterAria}
          value={organizationId}
          onChange={setOrganizationId}
          options={[
            { value: '', label: platformCopy.stores.organizationAllOption },
            ...data.organizations.map((organization) => ({
              value: organization.id,
              label: organization.name,
            })),
          ]}
        />
        <Select
          className="feature-input"
          aria-label={platformCopy.stores.publicationFilterAria}
          value={publication}
          onChange={setPublication}
          options={[
            { value: '', label: platformCopy.stores.publicationAllOption },
            { value: commonCopy.statuses.public, label: commonCopy.statuses.public },
            { value: commonCopy.statuses.draft, label: commonCopy.statuses.draft },
            { value: commonCopy.statuses.inactive, label: commonCopy.statuses.inactive },
          ]}
        />
        {hasFilter && (
          <Button
            variant="secondary"
            onClick={() => {
              filter.setQuery('')
              setOrganizationId('')
              setPublication('')
            }}
          >
            {commonCopy.actions.resetFilter}
          </Button>
        )}
      </div>
      <Panel>
        <StoreRows stores={stores} data={data} />
      </Panel>
      <PaginationStrip summary={platformCopy.stores.showingCount(stores.length, data.stores.length)} />
    </Page>
  )
}

export function StoreDetail({ store, data }: { store: Store; data: PlatformData }) {
  const organization = data.organizations.find((org) => org.id === store.organizationId)
  const storeMeta =
    data.core?.stores[store.id] ??
    platformCoreCopy.stores.fallbackStoreMeta[store.id] ??
    platformCoreCopy.stores.genericMeta

  const coreAccounts = data.core?.accounts.filter((account) => account.storeIds.includes(store.id))
  const admins = coreAccounts
    ? coreAccounts.map((acc) => ({
        id: acc.id,
        name: acc.name,
        email: acc.email,
        roleLabel: acc.scopeLabel,
        status: acc.status,
      }))
    : data.team
        .filter((member) => member.storeIds.includes(store.id))
        .map((member) => ({
          id: member.id,
          name: member.name,
          email: member.email,
          roleLabel: member.roleLabel,
          status: member.status,
        }))

  const activeAdminCount = admins.filter((member) => member.status === commonCopy.statuses.active).length
  const isPublic = store.publication === commonCopy.statuses.public
  const readinessCount = 2 + (activeAdminCount > 0 ? 1 : 0) + (isPublic ? 1 : 0)

  const subtitle = [
    organization ? `${organization.name} (${organization.code})` : undefined,
    platformCoreCopy.storeSlug(store.slug),
    storeMeta.timezone,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <Page
      title={store.name}
      description={subtitle}
      actions={
        <>
          <Status value={store.publication} />
          <LinkButton to={`${platform}/access`}>{platformCopy.storeDetail.viewAccess}</LinkButton>
          <BlockedButton primary>{platformCopy.storeDetail.editMetadata}</BlockedButton>
        </>
      }
    >
      <Breadcrumb to={storeRoot} back={commonCopy.navLabels.stores} current={store.name} />
      <div className="pl-split-even">
        <Panel title={platformCopy.storeDetail.identityPanelTitle}>
          <dl className="pl-kv-list">
            <div className="pl-kv-row">
              <dt>{platformCopy.storeDetail.parentOrgLabel}</dt>
              <dd>{organization ? <Link to={orgPath(organization.id)}>{organization.name}</Link> : commonCopy.dash}</dd>
            </div>
            <div className="pl-kv-row">
              <dt>{platformCopy.storeDetail.storefrontLinkLabel}</dt>
              <dd className="rp-mono">{platformCoreCopy.storeSlug(store.slug)}</dd>
            </div>
            <div className="pl-kv-row">
              <dt>{platformCoreCopy.stores.detail.addressLabel}</dt>
              <dd>{storeMeta.address}</dd>
            </div>
            <div className="pl-kv-row">
              <dt>{platformCoreCopy.stores.detail.hoursLabel}</dt>
              <dd>{storeMeta.hours}</dd>
            </div>
            <div className="pl-kv-row">
              <dt>{platformCopy.storeDetail.storefrontStatusLabel}</dt>
              <dd>
                <Status value={store.publication} />
              </dd>
            </div>
          </dl>
          <Notice tone="info">
            <strong>{platformCoreCopy.stores.detail.isolationBannerTitle}</strong>
            <p>{platformCoreCopy.stores.detail.isolationBannerBody}</p>
          </Notice>
        </Panel>
        <Panel title={platformCopy.storeDetail.assignedAdminsTitle}>
          <Table
            columns={platformCopy.storeDetail.assignedAdminsColumns}
            rows={admins.map((member) => ({
              id: member.id,
              cells: [
                <div>
                  <strong>{member.name}</strong>
                  <div className="rp-muted">{member.email}</div>
                </div>,
                member.roleLabel,
                <Status value={member.status} />,
              ],
            }))}
            empty={platformCopy.storeDetail.assignedAdminsEmpty}
          />
        </Panel>
      </div>
      <Panel
        title={platformCopy.storeDetail.readinessTitle}
        description={platformCoreCopy.stores.detail.readinessNote}
        actions={<Status value={platformCoreCopy.stores.detail.readinessBadge(readinessCount)} />}
      >
        <div className="pl-form-grid-2">
          <div className="pl-icon-row">
            <div className="pl-icon-row-body">
              <span className="pl-icon-badge" aria-hidden="true">
                <PlatformIcon name="check" size={15} />
              </span>
              <div className="pl-list-row-main">
                <strong>{platformCoreCopy.orgDetail.storesTab.checkIdentityTitle}</strong>
                <small className="rp-muted">
                  {storeMeta.address} · {platformCoreCopy.storeSlug(store.slug)}
                </small>
              </div>
            </div>
            <Status value={platformCoreCopy.orgDetail.storesTab.statusFilled} dot={false} />
          </div>
          <div className="pl-icon-row">
            <div className="pl-icon-row-body">
              <span className="pl-icon-badge" aria-hidden="true">
                <PlatformIcon name="check" size={15} />
              </span>
              <div className="pl-list-row-main">
                <strong>{platformCoreCopy.orgDetail.storesTab.checkHoursTitle}</strong>
                <small className="rp-muted">
                  {storeMeta.hours} ({storeMeta.timezone})
                </small>
              </div>
            </div>
            <Status value={platformCoreCopy.orgDetail.storesTab.statusFilled} dot={false} />
          </div>
          <div className="pl-icon-row">
            <div className="pl-icon-row-body">
              <span className="pl-icon-badge" aria-hidden="true">
                <PlatformIcon name="users" size={15} />
              </span>
              <div className="pl-list-row-main">
                <strong>{platformCoreCopy.orgDetail.storesTab.checkAdminsTitle}</strong>
                <small className="rp-muted">
                  {admins.length
                    ? admins.map((a) => `${a.name} (${a.status})`).join(' · ')
                    : platformCoreCopy.orgDetail.storesTab.checkAdminsEmpty}
                </small>
              </div>
            </div>
            <Status
              value={
                activeAdminCount > 0
                  ? platformCoreCopy.orgDetail.storesTab.statusFulfilled
                  : platformCoreCopy.orgDetail.storesTab.statusWaiting
              }
              dot={false}
            />
          </div>
          <div className="pl-icon-row">
            <div className="pl-icon-row-body">
              <span className="pl-icon-badge" aria-hidden="true">
                <PlatformIcon name="store" size={15} />
              </span>
              <div className="pl-list-row-main">
                <strong>{platformCoreCopy.orgDetail.storesTab.checkPublicationTitle(store.publication)}</strong>
                <small className="rp-muted">
                  {isPublic
                    ? platformCoreCopy.orgDetail.storesTab.checkPublicationPublic
                    : store.publication === commonCopy.statuses.draft
                      ? platformCoreCopy.orgDetail.storesTab.checkPublicationDraft
                      : platformCoreCopy.orgDetail.storesTab.checkPublicationInactive}
                </small>
              </div>
            </div>
            <Status value={store.publication} dot={false} />
          </div>
        </div>
      </Panel>
    </Page>
  )
}

export function NewStore({ data }: { data: PlatformData }) {
  const [params] = useSearchParams()
  const [slug, setSlug] = useState('')
  return (
    <Page title={platformCopy.newStore.title}>
      <Breadcrumb to={storeRoot} back={commonCopy.navLabels.stores} current={platformCopy.newStore.title} />
      <div className="pl-split-wide">
        <Panel title={platformCopy.newStore.panelTitle}>
          <form className="feature-form" onSubmit={(event) => event.preventDefault()}>
            <label>
              {platformCopy.newStore.parentOrgLabel}
              <Select
                className="feature-input"
                aria-label={platformCopy.newStore.parentOrgLabel}
                defaultValue={params.get('organization') ?? ''}
                required
                options={[
                  { value: '', label: platformCopy.newStore.selectOrgPlaceholder },
                  ...data.organizations.map((org) => ({
                    value: org.id,
                    label: `${org.name} (${org.code})`,
                  })),
                ]}
              />
            </label>
            <div className="pl-form-grid-2">
              <label>
                {platformCopy.newStore.storeNameLabel}
                <input required className="feature-input" />
              </label>
              <label>
                {platformCopy.newStore.slugLabel}
                <input
                  required
                  className="feature-input rp-mono"
                  value={slug}
                  onChange={(event) => setSlug(event.currentTarget.value)}
                />
                {slug.trim() && <small className="rp-muted">{platformCopy.newStore.customerLinkPreview(slug.trim())}</small>}
              </label>
            </div>
            <label>
              {platformCopy.newStore.addressLabel}
              <input required className="feature-input" />
            </label>
            <div className="pl-form-grid-2">
              <label>
                {platformCopy.newStore.hoursLabel}
                <input required className="feature-input" />
              </label>
              <label>
                {platformCopy.newStore.timezoneLabel}
                <Select
                  className="feature-input"
                  aria-label={platformCopy.newStore.timezoneLabel}
                  defaultValue={platformCopy.newStore.timezones[0].value}
                  options={platformCopy.newStore.timezones}
                />
              </label>
            </div>
            <label>
              {platformCopy.newStore.initialPublicationLabel}
              <input className="feature-input" readOnly value={platformCopy.newStore.initialPublicationValue} />
            </label>
            <div className="pl-dialog-actions">
              <LinkButton to={storeRoot}>{commonCopy.actions.cancel}</LinkButton>
              <BlockedButton primary>{platformCopy.newStore.saveAction}</BlockedButton>
            </div>
          </form>
        </Panel>
        <Panel
          title={platformCopy.newStore.previewTitle}
          description={platformCoreCopy.stores.newStore.subtitle}
          actions={<Status value={commonCopy.statuses.draft} />}
        >
          <div className="pl-list-rows">
            {platformCopy.newStore.checklist.map((item, index) => (
              <div className="pl-icon-row" key={item}>
                <div className="pl-icon-row-body">
                  <span className="pl-icon-badge" aria-hidden="true">
                    <PlatformIcon name={index === 2 ? 'users' : 'check'} size={15} />
                  </span>
                  <strong>{item}</strong>
                </div>
                <Status
                  value={
                    index < 2
                      ? platformCoreCopy.stores.newStore.statusReady
                      : index === 2
                        ? platformCoreCopy.stores.newStore.statusNext
                        : platformCoreCopy.stores.newStore.statusSuggested
                  }
                  dot={false}
                />
              </div>
            ))}
          </div>
          <Notice tone="info">
            <strong>{platformCoreCopy.stores.newStore.safeNoticeTitle}</strong>
            <p>{platformCoreCopy.stores.newStore.safeNoticeBody}</p>
            <p>{platformCopy.newStore.unavailableNotice}</p>
          </Notice>
        </Panel>
      </div>
    </Page>
  )
}
