import { useState } from 'react'
import { Link } from 'react-router-dom'
import { type Organization, type PlatformData } from '../../application/contracts'
import { commonCopy, platformCopy } from '../../copy'
import { platformCoreCopy } from '../../copy/platformCore'
import { Button, Select } from '../../design'
import { LinkButton, Notice, Page, Panel, rupiah, Search, Table, Tabs, useFilter } from '../ui'
import { Breadcrumb, orgPath, orgRoot, platform, storePath, storeRoot } from './navigation'
import { BlockedButton, PaginationStrip, PlatformDialog, Status } from './presentation'
import { PlatformIcon } from './shell/PlatformIcon'
import { StoreRows } from './Stores'

export function OrganizationList({ data }: { data: PlatformData }) {
  const filter = useFilter()
  const [status, setStatus] = useState<string>(commonCopy.statuses.all)
  const [adminFilter, setAdminFilter] = useState<string>('')
  const hasFilter = Boolean(filter.query) || status !== commonCopy.statuses.all || Boolean(adminFilter)

  const organizations = data.organizations.filter((organization) => {
    const coreOrg = data.core?.organizations[organization.id]
    const adminCount = data.core
      ? data.core.accounts.filter((acc) => acc.organizationId === organization.id && acc.kind === 'admin' && acc.status === commonCopy.statuses.active).length
      : data.team.filter((m) => m.storeIds.some((id) => organization.stores.some((s) => s.id === id)) && m.status === commonCopy.statuses.active).length

    const matchesStatus = status === commonCopy.statuses.all || organization.status === status
    const matchesAdmin =
      !adminFilter ||
      (adminFilter === 'active' && adminCount > 0) ||
      (adminFilter === 'none' && adminCount === 0)
    const matchesSearch = filter.matches(organization.name, organization.code, coreOrg?.region ?? '')
    return matchesStatus && matchesAdmin && matchesSearch
  })

  return (
    <Page
      title={platformCopy.organizations.title}
      description={platformCoreCopy.organizations.subtitle}
      actions={
        <LinkButton to={`${orgRoot}/new`} primary>
          {platformCopy.organizations.addAction}
        </LinkButton>
      }
    >
      <div className="feature-toolbar">
        <Search label={platformCopy.organizations.searchLabel} value={filter.query} onChange={filter.setQuery} />
        <Select
          className="feature-input"
          aria-label={platformCoreCopy.organizations.adminFilterAria}
          value={adminFilter}
          onChange={setAdminFilter}
          options={[
            { value: '', label: platformCoreCopy.organizations.adminAllOption },
            { value: 'active', label: platformCoreCopy.organizations.adminActiveOption },
            { value: 'none', label: platformCoreCopy.organizations.adminPendingOption },
          ]}
        />
        {hasFilter && (
          <Button
            variant="secondary"
            onClick={() => {
              filter.setQuery('')
              setStatus(commonCopy.statuses.all)
              setAdminFilter('')
            }}
          >
            {commonCopy.actions.resetFilter}
          </Button>
        )}
      </div>
      <Tabs
        label={platformCopy.organizations.statusTabsAria}
        items={platformCopy.organizations.statusTabs}
        selected={status}
        onSelect={setStatus}
      />
      <Panel>
        <Table
          columns={platformCoreCopy.organizations.columns}
          rows={organizations.map((org) => {
            const coreOrg = data.core?.organizations[org.id]
            const fallbackAdmins = data.team.filter((member) =>
              member.storeIds.some((storeId) => org.stores.some((store) => store.id === storeId)),
            ).length
            return {
              id: org.id,
              cells: [
                <div>
                  <Link to={orgPath(org.id)}>{org.name}</Link>
                  {coreOrg?.region && <div className="rp-muted">{coreOrg.region}</div>}
                </div>,
                <span className="rp-mono">{org.code}</span>,
                <Status value={org.status} />,
                platformCopy.organizations.storeCount(org.stores.length),
                coreOrg?.adminSummary ?? platformCoreCopy.organizations.fallbackAdminSummary(fallbackAdmins),
                coreOrg?.updatedAt ?? platformCoreCopy.organizations.fallbackUpdated,
                <LinkButton to={orgPath(org.id)}>{commonCopy.actions.detail}</LinkButton>,
              ],
            }
          })}
          empty={platformCopy.organizations.empty}
        />
      </Panel>
      <PaginationStrip summary={platformCopy.organizations.showingCount(organizations.length, data.organizations.length)} />
    </Page>
  )
}

export function OrganizationDetail({ organization, data }: { organization: Organization; data: PlatformData }) {
  const [tab, setTab] = useState<string>(platformCopy.orgDetail.tabs[0])
  const [statusDialogOpen, setStatusDialogOpen] = useState(false)
  const [statusReason, setStatusReason] = useState<string>(platformCoreCopy.orgDetail.statusDialog.reasonDefault)

  const coreOrg = data.core?.organizations[organization.id]
  const coreAccounts = data.core?.accounts.filter((account) => account.organizationId === organization.id)
  const legacyAdmins = data.team.filter((member) =>
    member.storeIds.some((storeId) => organization.stores.some((store) => store.id === storeId)),
  )

  const adminRows = coreAccounts
    ? coreAccounts.map((account) => ({
        id: account.id,
        name: account.name,
        email: account.email,
        roleLabel: account.roleLabel,
        scopeLabel: account.scopeLabel,
        status: account.status,
        securityNote: account.securityNote,
      }))
    : legacyAdmins.map((member) => ({
        id: member.id,
        name: member.name,
        email: member.email,
        roleLabel: member.roleLabel,
        scopeLabel: platformCopy.organizations.storeCount(member.storeIds.length),
        status: member.status,
        securityNote: member.roleLabel,
      }))

  const activeAdminCount = adminRows.filter(
    (row) => row.status === commonCopy.statuses.active,
  ).length
  const publicCount = organization.stores.filter((store) => store.publication === commonCopy.statuses.public).length

  const readinessItems =
    coreOrg?.readiness ??
    platformCoreCopy.orgDetail.readinessFallback(organization.stores.length, publicCount, activeAdminCount)
  const readyCount = readinessItems.filter(
    (item) => item.status !== commonCopy.statuses.pendingPrefix && item.status !== platformCoreCopy.orgDetail.storesTab.statusWaiting,
  ).length

  const aiOrgUsage = data.aiUsage.byOrganization.find((item) => item.organizationId === organization.id)
  const aiQuotaPercent = aiOrgUsage?.quotaPercent ?? 0
  const maxStoresLimit = 5
  const storeQuotaPercent = Math.min(100, Math.round((organization.stores.length / maxStoresLimit) * 100))

  const subtitle = coreOrg
    ? platformCoreCopy.orgDetail.description(
        organization.code,
        organization.stores.length,
        coreOrg.adminSummary,
        coreOrg.region,
      )
    : platformCopy.orgDetail.description(organization.code, organization.stores.length)

  return (
    <Page
      title={organization.name}
      description={subtitle}
      actions={
        <>
          <Status value={organization.status} />
          <Button onClick={() => setStatusDialogOpen(true)}>{platformCopy.orgDetail.changeStatus}</Button>
          <BlockedButton>{platformCopy.orgDetail.editMetadata}</BlockedButton>
          <LinkButton to={`${storeRoot}/new?organization=${encodeURIComponent(organization.id)}`} primary>
            {platformCopy.orgDetail.addStore}
          </LinkButton>
        </>
      }
    >
      <Breadcrumb to={orgRoot} back={commonCopy.navLabels.organizations} current={organization.name} />
      <Tabs
        label={platformCopy.orgDetail.tabsAria}
        items={platformCopy.orgDetail.tabs}
        selected={tab}
        onSelect={setTab}
      />

      {tab === platformCopy.orgDetail.tabs[0] && (
        <>
          <div className="pl-split-even">
            <Panel title={platformCopy.orgDetail.metadataTitle}>
              <dl className="pl-kv-list">
                <div className="pl-kv-row">
                  <dt>{platformCopy.orgDetail.uniqueCodeLabel}</dt>
                  <dd className="rp-mono">{organization.code}</dd>
                </div>
                {coreOrg?.region && (
                  <div className="pl-kv-row">
                    <dt>{platformCoreCopy.orgDetail.regionLabel}</dt>
                    <dd>{coreOrg.region}</dd>
                  </div>
                )}
                {coreOrg?.createdAt && (
                  <div className="pl-kv-row">
                    <dt>{platformCoreCopy.orgDetail.createdLabel}</dt>
                    <dd>{coreOrg.createdAt}</dd>
                  </div>
                )}
                <div className="pl-kv-row">
                  <dt>{platformCoreCopy.orgDetail.updatedLabel}</dt>
                  <dd>{coreOrg?.updatedAt ?? platformCoreCopy.organizations.fallbackUpdated}</dd>
                </div>
                <div className="pl-kv-row">
                  <dt>{platformCoreCopy.orgDetail.policyStatusLabel}</dt>
                  <dd>{platformCoreCopy.orgDetail.policyStatusValue(organization.status)}</dd>
                </div>
              </dl>
              <p className="rp-muted">{platformCopy.orgDetail.workspaceIsolationNote}</p>
            </Panel>
            <Panel
              title={platformCopy.orgDetail.readinessTitle}
              actions={<Status value={platformCoreCopy.orgDetail.readinessBadge(readyCount, readinessItems.length)} />}
            >
              <div className="pl-list-rows">
                {readinessItems.map((item) => (
                  <div className="pl-icon-row" key={item.id}>
                    <div className="pl-icon-row-body">
                      <span className="pl-icon-badge" aria-hidden="true">
                        <PlatformIcon name="check" size={15} />
                      </span>
                      <div className="pl-list-row-main">
                        <strong>{platformCoreCopy.orgDetail.readinessLabels[item.id]}</strong>
                        <small className="rp-muted">{item.detail}</small>
                      </div>
                    </div>
                    <Status value={item.status} dot={false} />
                  </div>
                ))}
              </div>
            </Panel>
          </div>
          <div className="pl-split-even">
            <Panel
              title={platformCopy.orgDetail.storesPanelTitle}
              actions={
                <Button variant="ghost" onClick={() => setTab(platformCopy.orgDetail.tabs[1])}>
                  {platformCoreCopy.orgDetail.manageReadinessLink}
                </Button>
              }
            >
              <StoreRows stores={organization.stores} />
            </Panel>
            <Panel
              title={platformCopy.orgDetail.adminsPanelTitle}
              actions={
                <Button variant="ghost" onClick={() => setTab(platformCopy.orgDetail.tabs[3])}>
                  {platformCopy.orgDetail.lifecycleAndAccessLink}
                </Button>
              }
            >
              <Table
                columns={platformCopy.orgDetail.adminsColumns}
                rows={adminRows.map((member) => ({
                  id: member.id,
                  cells: [
                    <div>
                      <strong>{member.name}</strong>
                      <div className="rp-muted">{member.email}</div>
                    </div>,
                    member.scopeLabel,
                    <Status value={member.status} />,
                  ],
                }))}
                empty={platformCopy.orgDetail.adminsEmpty}
              />
            </Panel>
          </div>
        </>
      )}

      {tab === platformCopy.orgDetail.tabs[1] && (
        <div className="pl-split-even">
          {organization.stores.map((store) => {
            const storeMeta =
              data.core?.stores[store.id] ??
              platformCoreCopy.stores.fallbackStoreMeta[store.id] ??
              platformCoreCopy.stores.genericMeta
            const storeAdmins = adminRows.filter((row) => {
              const coreAcc = data.core?.accounts.find((a) => a.id === row.id)
              return coreAcc ? coreAcc.storeIds.includes(store.id) : true
            })
            const hasActiveAdmin = storeAdmins.some((row) => row.status === commonCopy.statuses.active)
            const isPublic = store.publication === commonCopy.statuses.public
            const readyChecks = 2 + (hasActiveAdmin ? 1 : 0) + (isPublic ? 1 : 0)

            return (
              <Panel
                key={store.id}
                title={store.name}
                description={`${platformCoreCopy.storeSlug(store.slug)} · ${storeMeta.hours} · ${storeMeta.timezone}`}
                actions={
                  <div className="feature-cluster">
                    <Status value={store.publication} />
                    <Status value={platformCoreCopy.orgDetail.storesTab.readyBadge(readyChecks)} dot={false} />
                  </div>
                }
              >
                <div className="pl-list-rows">
                  <div className="pl-icon-row">
                    <div className="pl-icon-row-body">
                      <span className="pl-icon-badge" aria-hidden="true">
                        <PlatformIcon name="check" size={15} />
                      </span>
                      <div className="pl-list-row-main">
                        <strong>{platformCoreCopy.orgDetail.storesTab.checkIdentityTitle}</strong>
                        <small className="rp-muted">{storeMeta.address}</small>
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
                        <small className="rp-muted">{storeMeta.hours}</small>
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
                          {storeAdmins.length
                            ? storeAdmins.map((a) => `${a.name} (${a.status})`).join(' · ')
                            : platformCoreCopy.orgDetail.storesTab.checkAdminsEmpty}
                        </small>
                      </div>
                    </div>
                    <Status
                      value={
                        hasActiveAdmin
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
                        <Link to={storePath(store.id)}>
                          <strong>{store.name}</strong>
                        </Link>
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
                <div className="pl-card-footer">
                  <BlockedButton variant="ghost">{platformCopy.orgDetail.editMetadata}</BlockedButton>
                  <LinkButton to={storePath(store.id)}>{platformCoreCopy.orgDetail.storesTab.openDetail}</LinkButton>
                </div>
              </Panel>
            )
          })}
        </div>
      )}

      {tab === platformCopy.orgDetail.tabs[2] && (
        <div className="pl-split-even">
          <Panel title={platformCoreCopy.orgDetail.quotaTab.quotaPanelTitle}>
            <div className="feature-stack">
              <div className="feature-stack">
                <div className="pl-progress-head">
                  <span>{platformCoreCopy.orgDetail.quotaTab.maxStoresLabel(organization.stores.length, maxStoresLimit)}</span>
                  <span className="rp-mono">{storeQuotaPercent}%</span>
                </div>
                <div className="pl-progress-track">
                  <div className="pl-progress-fill" style={{ width: `${storeQuotaPercent}%` }} />
                </div>
                <small className="rp-muted">
                  {platformCoreCopy.orgDetail.quotaTab.maxStoresDetail(
                    organization.stores.map((s) => s.name).join(' & '),
                  )}
                </small>
              </div>
              <div className="feature-stack">
                <div className="pl-progress-head">
                  <span>{platformCoreCopy.orgDetail.quotaTab.dailyAiLabel(aiQuotaPercent)}</span>
                  <span className="rp-mono">{aiQuotaPercent}%</span>
                </div>
                <div className="pl-progress-track">
                  <div
                    className={`pl-progress-fill ${aiQuotaPercent >= 80 ? 'pl-progress-fill--warning' : ''}`}
                    style={{ width: `${aiQuotaPercent}%` }}
                  />
                </div>
                <small className="rp-muted">
                  {platformCoreCopy.orgDetail.quotaTab.dailyAiSummary(
                    aiOrgUsage?.queries ?? 0,
                    aiOrgUsage?.tokensLabel ?? '0',
                    rupiah(aiOrgUsage?.estimatedCost ?? 0),
                    data.aiConfig.primaryModel,
                  )}
                </small>
              </div>
              <div className="feature-toolbar">
                <LinkButton to={`${platform}/ai/usage`}>{platformCoreCopy.orgDetail.quotaTab.openCostDetail}</LinkButton>
                <BlockedButton variant="ghost">{platformCoreCopy.orgDetail.quotaTab.manageAiLimit}</BlockedButton>
              </div>
            </div>
          </Panel>
          <Panel title={platformCoreCopy.orgDetail.quotaTab.featuresPanelTitle}>
            <div className="pl-list-rows">
              {data.features.map((feature) => (
                <div className="pl-icon-row" key={feature.id}>
                  <div className="pl-list-row-main">
                    <strong>{feature.name}</strong>
                    <small className="rp-muted">{feature.description}</small>
                  </div>
                  <Status value={feature.status} dot={false} />
                </div>
              ))}
              <div className="pl-icon-row">
                <div className="pl-list-row-main">
                  <strong>{platformCoreCopy.orgDetail.quotaTab.proposalFeatureTitle}</strong>
                  <small className="rp-muted">{platformCoreCopy.orgDetail.quotaTab.proposalFeatureDesc}</small>
                </div>
                <Status value={platformCoreCopy.orgDetail.quotaTab.proposalStatus} dot={false} />
              </div>
            </div>
            <Notice tone="warning">
              <strong>{platformCoreCopy.orgDetail.quotaTab.proposalNoticeTitle}</strong>
              <p>{platformCoreCopy.orgDetail.quotaTab.proposalNoticeBody}</p>
            </Notice>
          </Panel>
        </div>
      )}

      {tab === platformCopy.orgDetail.tabs[3] && (
        <div className="pl-split-wide">
          <Panel
            title={platformCoreCopy.orgDetail.accessTab.panelTitle(organization.code, adminRows.length)}
            actions={<BlockedButton>{platformCoreCopy.orgDetail.accessTab.inviteAction}</BlockedButton>}
          >
            <Table
              columns={platformCopy.orgDetail.lifecycleAdminColumns}
              rows={adminRows.map((member) => ({
                id: member.id,
                cells: [
                  <div>
                    <strong>{member.name}</strong>
                    <div className="rp-muted">{member.email}</div>
                  </div>,
                  <div>
                    <div>{member.roleLabel}</div>
                    <small className="rp-muted">{member.securityNote}</small>
                  </div>,
                  <Status value={member.status} />,
                ],
              }))}
              empty={platformCopy.orgDetail.adminsEmpty}
            />
            <div className="pl-card-footer">
              <Link className="feature-text-link" to={`${platform}/users`}>
                {platformCoreCopy.orgDetail.accessTab.manageInDirectory}
              </Link>
            </div>
          </Panel>
          <Panel
            title={platformCoreCopy.orgDetail.accessTab.lifecycleCardTitle}
            actions={<Status value={organization.status} />}
          >
            <div className="pl-list-rows">
              <div className="pl-icon-row">
                <div className="pl-icon-row-body">
                  <span className="pl-icon-badge" aria-hidden="true">
                    <PlatformIcon name="check" size={15} />
                  </span>
                  <div className="pl-list-row-main">
                    <strong>{platformCoreCopy.orgDetail.accessTab.stage13Title}</strong>
                    <small className="rp-muted">
                      {platformCoreCopy.orgDetail.accessTab.stage13Detail(
                        coreOrg?.createdAt ?? platformCoreCopy.organizations.fallbackUpdated,
                        organization.stores.length,
                      )}
                    </small>
                  </div>
                </div>
                <Status value={platformCoreCopy.orgDetail.accessTab.stage13Status} dot={false} />
              </div>
              <div className="pl-icon-row">
                <div className="pl-icon-row-body">
                  <span className="pl-icon-badge" aria-hidden="true">
                    <PlatformIcon name="help-circle" size={15} />
                  </span>
                  <div className="pl-list-row-main">
                    <strong>{platformCoreCopy.orgDetail.accessTab.stage45Title}</strong>
                    <small className="rp-muted">{platformCoreCopy.orgDetail.accessTab.stage45Detail}</small>
                  </div>
                </div>
                <Status value={platformCoreCopy.orgDetail.accessTab.stage45Status} dot={false} />
              </div>
            </div>
            <Notice tone="warning">
              <strong>{platformCoreCopy.orgDetail.accessTab.noticeTitle}</strong>
              <p>{platformCoreCopy.orgDetail.accessTab.noticeBody}</p>
            </Notice>
            <div className="feature-toolbar">
              <Button onClick={() => setStatusDialogOpen(true)}>{platformCopy.orgDetail.changeStatus}</Button>
              <LinkButton to={`${orgPath(organization.id)}/lifecycle`} primary>
                {platformCopy.orgDetail.viewLifecycle}
              </LinkButton>
            </div>
          </Panel>
        </div>
      )}

      <PlatformDialog
        open={statusDialogOpen}
        title={
          organization.status === commonCopy.statuses.active
            ? platformCoreCopy.orgDetail.statusDialog.titleSuspend
            : platformCoreCopy.orgDetail.statusDialog.titleActivate
        }
        badge={<Status value={platformCoreCopy.orgDetail.statusDialog.policyTag} dot={false} />}
        onClose={() => setStatusDialogOpen(false)}
      >
        <div className="pl-dialog-form">
          <p>{platformCoreCopy.orgDetail.statusDialog.subtitle(organization.name, organization.code)}</p>
          <Notice tone="warning">
            <strong>{platformCoreCopy.orgDetail.statusDialog.impactTitle}</strong>
            <ul>
              <li>{platformCoreCopy.orgDetail.statusDialog.impactPoints[0](organization.stores.length)}</li>
              <li>{platformCoreCopy.orgDetail.statusDialog.impactPoints[1]}</li>
              <li>{platformCoreCopy.orgDetail.statusDialog.impactPoints[2]}</li>
            </ul>
          </Notice>
          <label className="rp-field">
            {platformCoreCopy.orgDetail.statusDialog.reasonLabel}
            <textarea
              rows={3}
              placeholder={platformCoreCopy.orgDetail.statusDialog.reasonPlaceholder}
              value={statusReason}
              onChange={(event) => setStatusReason(event.currentTarget.value)}
            />
          </label>
          <Notice tone="info">{platformCopy.policyMessage}</Notice>
          <div className="pl-dialog-actions">
            <Button onClick={() => setStatusDialogOpen(false)}>{commonCopy.actions.cancel}</Button>
            <BlockedButton primary>{platformCoreCopy.orgDetail.statusDialog.confirmAction}</BlockedButton>
          </div>
        </div>
      </PlatformDialog>
    </Page>
  )
}

export function NewOrganization() {
  const [slug, setSlug] = useState('')
  return (
    <Page title={platformCoreCopy.newOrganization.title}>
      <Breadcrumb to={orgRoot} back={commonCopy.navLabels.organizations} current={platformCopy.newOrganization.title} />
      <div className="pl-split-wide">
        <Panel>
          <form className="feature-form" onSubmit={(event) => event.preventDefault()}>
            <h3>{platformCoreCopy.newOrganization.identitySection}</h3>
            <label>
              {platformCopy.newOrganization.nameLabel}
              <input required className="feature-input" placeholder={platformCoreCopy.newOrganization.namePlaceholder} />
              <small className="rp-muted">{platformCoreCopy.newOrganization.nameHint}</small>
            </label>
            <div className="pl-form-grid-2">
              <label>
                {platformCopy.newOrganization.codeLabel}
                <input required className="feature-input rp-mono" placeholder={platformCoreCopy.newOrganization.codePlaceholder} />
                <small className="rp-muted">{platformCoreCopy.newOrganization.codeHint}</small>
              </label>
              <label>
                {platformCoreCopy.newOrganization.initialStatusLabel}
                <input className="feature-input" readOnly value={platformCoreCopy.newOrganization.initialStatusValue} />
                <small className="rp-muted">{platformCoreCopy.newOrganization.initialStatusHint}</small>
              </label>
            </div>
            <label>
              {platformCopy.newOrganization.regionLabel}
              <input className="feature-input" placeholder={platformCoreCopy.newOrganization.regionPlaceholder} />
            </label>

            <h3>{platformCoreCopy.newOrganization.adminSection}</h3>
            <label>
              {platformCoreCopy.newOrganization.firstAdminEmailLabel}
              <input
                type="email"
                className="feature-input"
                placeholder={platformCoreCopy.newOrganization.firstAdminEmailPlaceholder}
              />
              <small className="rp-muted">{platformCoreCopy.newOrganization.firstAdminEmailHint}</small>
            </label>
            <label>
              {platformCoreCopy.newOrganization.initialQuotaLabel}
              <input className="feature-input" readOnly value={platformCoreCopy.newOrganization.initialQuotaValue} />
            </label>

            <div className="pl-subpanel">
              <div className="pl-progress-head">
                <strong>{platformCoreCopy.newOrganization.initialStoreSection}</strong>
                <Status value={platformCoreCopy.newOrganization.initialStoreBadge} dot={false} />
              </div>
              <div className="pl-form-grid-2">
                <label>
                  {platformCoreCopy.newOrganization.initialStoreNameLabel}
                  <input
                    className="feature-input"
                    placeholder={platformCoreCopy.newOrganization.initialStoreNamePlaceholder}
                  />
                </label>
                <label>
                  {platformCoreCopy.newOrganization.initialStoreSlugLabel}
                  <input
                    className="feature-input rp-mono"
                    placeholder={platformCoreCopy.newOrganization.initialStoreSlugPlaceholder}
                    value={slug}
                    onChange={(event) => setSlug(event.currentTarget.value)}
                  />
                </label>
              </div>
              {slug.trim() && (
                <small className="rp-muted">{platformCopy.newStore.customerLinkPreview(slug.trim())}</small>
              )}
            </div>

            <div className="pl-dialog-actions">
              <LinkButton to={orgRoot}>{commonCopy.actions.cancel}</LinkButton>
              <BlockedButton>{platformCoreCopy.newOrganization.saveAndAddStore}</BlockedButton>
              <BlockedButton primary>{platformCopy.newOrganization.saveAction}</BlockedButton>
            </div>
          </form>
        </Panel>

        <Panel
          title={platformCoreCopy.newOrganization.checklistTitle}
          description={platformCoreCopy.newOrganization.checklistSubtitle}
          actions={<Status value={platformCoreCopy.newOrganization.checklistBadge} />}
        >
          <div className="pl-list-rows">
            {platformCoreCopy.newOrganization.checklistItems.map((item) => (
              <div className="pl-icon-row" key={item.title}>
                <div className="pl-icon-row-body">
                  <span className="pl-icon-badge" aria-hidden="true">
                    <PlatformIcon name="check" size={15} />
                  </span>
                  <div className="pl-list-row-main">
                    <strong>{item.title}</strong>
                    <small className="rp-muted">{item.detail}</small>
                  </div>
                </div>
                <Status value={item.status} dot={false} />
              </div>
            ))}
          </div>
          <Notice tone="info">
            <strong>{platformCoreCopy.newOrganization.isolationTitle}</strong>
            <p>{platformCoreCopy.newOrganization.isolationBody}</p>
            <p>{platformCopy.newOrganization.unavailableNotice}</p>
          </Notice>
        </Panel>
      </div>
    </Page>
  )
}
