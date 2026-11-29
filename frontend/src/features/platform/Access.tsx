import { useState } from 'react'
import { Link } from 'react-router-dom'
import { type PlatformData } from '../../application/contracts'
import { type PlatformDirectoryAccount } from '../../application/contracts/platformCore'
import { commonCopy, platformCopy } from '../../copy'
import { platformCoreCopy } from '../../copy/platformCore'
import { Button, Select } from '../../design'
import { Notice, Page, Panel, Search, Table, Tabs, useFilter } from '../ui'
import { accessNav, platform, SectionNav } from './navigation'
import { BlockedButton, DataPair, PaginationStrip, PlatformDialog, Status } from './presentation'
import { PlatformIcon } from './shell/PlatformIcon'

const PAGE_SIZE = 4

function normalizeAccounts(data: PlatformData): readonly PlatformDirectoryAccount[] {
  if (data.core?.accounts) return data.core.accounts
  return data.team.map((member) => ({
    id: member.id,
    name: member.name,
    email: member.email,
    kind: member.status === commonCopy.statuses.pendingInvite ? 'invite' : member.role === 'superadmin' ? 'operator' : 'admin',
    roleLabel: member.roleLabel,
    storeIds: member.storeIds,
    scopeLabel:
      member.storeIds
        .map((id) => data.stores.find((store) => store.id === id)?.name)
        .filter(Boolean)
        .join(', ') || platformCopy.access.platformScopeFallback,
    status: member.status === 'Nonaktif' ? 'Ditangguhkan' : member.status === 'Undangan Tertunda' ? 'Menunggu Aktivasi' : 'Aktif',
    mfa: member.role === 'superadmin' ? 'MFA Wajib' : 'Belum Aktif',
    securityNote: member.roleLabel,
    updatedAt: member.lastUpdated ?? platformCoreCopy.organizations.fallbackUpdated,
  }))
}

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function Access({ data, directory = false }: { data: PlatformData; directory?: boolean }) {
  const accounts = normalizeAccounts(data)
  const adminAccounts = accounts.filter((account) => account.kind === 'admin')
  const operatorAccounts = accounts.filter((account) => account.kind === 'operator')
  const inviteAccounts = accounts.filter((account) => account.kind === 'invite')

  const directoryTabs = [
    platformCoreCopy.usersDirectory.tabs.all(accounts.length),
    platformCoreCopy.usersDirectory.tabs.admins(adminAccounts.length),
    platformCoreCopy.usersDirectory.tabs.operators(operatorAccounts.length),
    platformCoreCopy.usersDirectory.tabs.invites(inviteAccounts.length),
  ] as const

  const [tab, setTab] = useState<string>(directory ? directoryTabs[0] : platformCopy.access.tabs[0])
  const filter = useFilter()
  const [roleFilter, setRoleFilter] = useState('')
  const [mfaFilter, setMfaFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)

  const [selected, setSelected] = useState<string>()
  const [drawerId, setDrawerId] = useState<string>()
  const [inviteOpen, setInviteOpen] = useState(false)
  const [inviteOrgId, setInviteOrgId] = useState<string>(
    data.organizations.find((org) => org.status === commonCopy.statuses.waitingActivation)?.id ??
      data.organizations[0]?.id ??
      '',
  )

  const selectedOrg = data.organizations.find((org) => org.id === inviteOrgId)
  const drawerAccount = accounts.find((account) => account.id === drawerId)
  const detail = accounts.find((account) => account.id === selected)

  const isOperatorsTab = directory && tab === directoryTabs[2]

  const filteredMembers = accounts.filter((member) => {
    if (!filter.matches(member.name, member.roleLabel, member.email, member.scopeLabel)) return false
    if (directory) {
      if (tab === directoryTabs[1] && member.kind !== 'admin') return false
      if (tab === directoryTabs[2] && member.kind !== 'operator') return false
      if (tab === directoryTabs[3] && member.kind !== 'invite') return false
      if (roleFilter && member.roleLabel !== roleFilter) return false
      if (mfaFilter && member.mfa !== mfaFilter) return false
      if (statusFilter && member.status !== statusFilter) return false
      return true
    }
    if (tab === platformCopy.access.tabs[0]) return member.kind === 'admin'
    if (tab === platformCopy.access.tabs[1]) return member.kind === 'invite'
    if (tab === platformCopy.access.tabs[2]) return member.kind === 'operator'
    return true
  })

  const totalPages = directory ? Math.max(1, Math.ceil(filteredMembers.length / PAGE_SIZE)) : 1
  const safePage = Math.min(page, totalPages)
  const pagedMembers = directory
    ? filteredMembers.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
    : filteredMembers

  const hasDirectoryFilters =
    Boolean(filter.query) || Boolean(roleFilter) || Boolean(mfaFilter) || Boolean(statusFilter)

  const uniqueRoles = [...new Set(accounts.map((account) => account.roleLabel))]
  const uniqueMfa = [...new Set(accounts.map((account) => account.mfa))]
  const uniqueStatuses = [...new Set(accounts.map((account) => account.status))]

  const inviteDialog = (
    <PlatformDialog
      open={inviteOpen}
      title={platformCoreCopy.access.inviteDialog.title}
      onClose={() => setInviteOpen(false)}
    >
      <form className="pl-dialog-form" onSubmit={(event) => event.preventDefault()}>
        <label className="rp-field">
          {platformCoreCopy.access.inviteDialog.nameLabel}
          <input placeholder={platformCoreCopy.access.inviteDialog.namePlaceholder} />
        </label>
        <label className="rp-field">
          {platformCoreCopy.access.inviteDialog.emailLabel}
          <input type="email" placeholder={platformCoreCopy.access.inviteDialog.emailPlaceholder} />
        </label>
        <label className="rp-field">
          {platformCoreCopy.access.inviteDialog.orgLabel}
          <Select
            aria-label={platformCoreCopy.access.inviteDialog.orgLabel}
            value={inviteOrgId}
            onChange={setInviteOrgId}
            options={data.organizations.map((org) => ({
              value: org.id,
              label: `${org.name} (${org.code})`,
            }))}
          />
        </label>
        <label className="rp-field">
          {platformCoreCopy.access.inviteDialog.scopeLabel}
          <Select
            aria-label={platformCoreCopy.access.inviteDialog.scopeLabel}
            defaultValue="all"
            options={[
              { value: 'all', label: platformCoreCopy.access.inviteDialog.scopeAll },
              ...(selectedOrg?.stores ?? []).map((store) => ({
                value: store.id,
                label: store.name,
              })),
            ]}
          />
          <small className="rp-muted">{platformCoreCopy.access.inviteDialog.scopeHelper}</small>
        </label>
        <Notice tone="info">
          <strong>{platformCoreCopy.access.inviteDialog.securityTitle}</strong>
          <p>{platformCoreCopy.access.inviteDialog.securityBody}</p>
          <p>{platformCopy.policyMessage}</p>
        </Notice>
        <div className="pl-dialog-actions">
          <Button onClick={() => setInviteOpen(false)}>{commonCopy.actions.cancel}</Button>
          <BlockedButton primary>{platformCoreCopy.access.inviteDialog.sendAction}</BlockedButton>
        </div>
      </form>
    </PlatformDialog>
  )

  if (directory) {
    return (
      <Page
        title={platformCopy.access.directoryTitle}
        description={platformCoreCopy.usersDirectory.description}
        actions={
          <>
            {isOperatorsTab && (
              <BlockedButton>{platformCoreCopy.usersDirectory.addOperatorAction}</BlockedButton>
            )}
            <Button variant="primary" onClick={() => setInviteOpen(true)}>
              {platformCopy.access.inviteOrgAdmin}
            </Button>
          </>
        }
      >
        <SectionNav label={platformCopy.sectionNav.accessAria} current="users" items={accessNav} />
        <Tabs
          label={platformCopy.access.tabsAria}
          items={directoryTabs}
          selected={tab}
          onSelect={(value) => {
            setTab(value)
            setPage(1)
            setDrawerId(undefined)
          }}
        />
        <div className="feature-toolbar">
          <Search
            label={platformCoreCopy.usersDirectory.searchLabel}
            value={filter.query}
            onChange={(value) => {
              filter.setQuery(value)
              setPage(1)
            }}
          />
          <Select
            className="feature-input"
            aria-label={platformCoreCopy.usersDirectory.roleFilterAria}
            value={roleFilter}
            onChange={(val) => {
              setRoleFilter(val)
              setPage(1)
            }}
            options={[
              { value: '', label: platformCoreCopy.usersDirectory.roleAllOption },
              ...uniqueRoles.map((role) => ({ value: role, label: role })),
            ]}
          />
          <Select
            className="feature-input"
            aria-label={platformCoreCopy.usersDirectory.mfaFilterAria}
            value={mfaFilter}
            onChange={(val) => {
              setMfaFilter(val)
              setPage(1)
            }}
            options={[
              { value: '', label: platformCoreCopy.usersDirectory.mfaAllOption },
              ...uniqueMfa.map((mfa) => ({ value: mfa, label: mfa })),
            ]}
          />
          <Select
            className="feature-input"
            aria-label={platformCoreCopy.usersDirectory.statusFilterAria}
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val)
              setPage(1)
            }}
            options={[
              { value: '', label: platformCoreCopy.usersDirectory.statusAllOption },
              ...uniqueStatuses.map((status) => ({ value: status, label: status })),
            ]}
          />
          {hasDirectoryFilters && (
            <Button
              variant="secondary"
              onClick={() => {
                filter.setQuery('')
                setRoleFilter('')
                setMfaFilter('')
                setStatusFilter('')
                setPage(1)
              }}
            >
              {commonCopy.actions.resetFilter}
            </Button>
          )}
        </div>

        {isOperatorsTab ? (
          <div className="pl-split-even">
            <Panel
              title={platformCoreCopy.usersDirectory.operatorsPanelTitle(filteredMembers.length)}
              actions={<Status value={platformCoreCopy.usersDirectory.operatorsMfaBadge} />}
            >
              <div className="pl-list-rows">
                {filteredMembers.map((operator) => (
                  <div className="pl-icon-row" key={operator.id}>
                    <div className="pl-icon-row-body">
                      <span className="pl-icon-badge" aria-hidden="true">
                        <PlatformIcon name="shield-check" size={15} />
                      </span>
                      <div className="pl-list-row-main">
                        <strong>
                          {operator.name} · {operator.email}
                        </strong>
                        <small className="rp-muted">
                          {operator.roleLabel} · {operator.securityNote} · {operator.updatedAt}
                        </small>
                      </div>
                    </div>
                    <div className="pl-list-row-meta">
                      <Status value={operator.mfa} dot={false} />
                      <Button variant="ghost" onClick={() => setDrawerId(operator.id)}>
                        {commonCopy.actions.detail}
                      </Button>
                    </div>
                  </div>
                ))}
                {!filteredMembers.length && (
                  <p className="feature-empty">{platformCopy.access.emptyUsers}</p>
                )}
              </div>
              <div className="pl-card-footer">
                <BlockedButton>{platformCoreCopy.usersDirectory.manageOperatorPolicy}</BlockedButton>
              </div>
            </Panel>
            <Panel title={platformCoreCopy.usersDirectory.matrixPanelTitle}>
              <p className="pl-section-label">{platformCoreCopy.usersDirectory.matrixAllowedHeading}</p>
              <div className="pl-list-rows">
                {platformCoreCopy.usersDirectory.matrixAllowedItems.map((item) => (
                  <div className="pl-icon-row" key={item.title}>
                    <div className="pl-icon-row-body">
                      <span className="pl-icon-badge pl-icon-badge--success" aria-hidden="true">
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
              <p className="pl-section-label pl-section-label--danger">
                {platformCoreCopy.usersDirectory.matrixDeniedHeading}
              </p>
              <div className="pl-list-rows">
                {platformCoreCopy.usersDirectory.matrixDeniedItems.map((item) => (
                  <div className="pl-icon-row" key={item.title}>
                    <div className="pl-icon-row-body">
                      <span className="pl-icon-badge pl-icon-badge--danger" aria-hidden="true">
                        <PlatformIcon name="close" size={15} />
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
            </Panel>
          </div>
        ) : (
          <>
            <Panel>
              <Table
                columns={platformCoreCopy.usersDirectory.columns}
                rows={pagedMembers.map((member) => ({
                  id: member.id,
                  cells: [
                    <div>
                      <strong>{member.name}</strong>
                      <div className="rp-muted">{member.email}</div>
                    </div>,
                    <Status value={member.roleLabel} dot={false} />,
                    member.scopeLabel,
                    <Status value={member.mfa} />,
                    <div>
                      <Status value={member.status} />
                      <small className="rp-muted">{member.updatedAt}</small>
                    </div>,
                    <Button variant="secondary" onClick={() => setDrawerId(member.id)}>
                      {member.kind === 'operator'
                        ? commonCopy.actions.detail
                        : platformCoreCopy.usersDirectory.manageAction}
                    </Button>,
                  ],
                }))}
                empty={platformCopy.access.emptyUsers}
              />
            </Panel>
            <PaginationStrip
              summary={platformCoreCopy.usersDirectory.showingAccounts(
                pagedMembers.length,
                filteredMembers.length,
              )}
              page={safePage}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </>
        )}

        <PlatformDialog
          open={Boolean(drawerAccount)}
          kind="drawer"
          title={platformCoreCopy.usersDirectory.drawer.title}
          onClose={() => setDrawerId(undefined)}
        >
          {drawerAccount && (
            <div className="pl-drawer-body">
              <div className="pl-drawer-identity">
                <span className="feature-avatar" aria-hidden="true">
                  {getInitials(drawerAccount.name)}
                </span>
                <div className="pl-list-row-main">
                  <strong>{drawerAccount.name}</strong>
                  <small className="rp-muted">
                    {drawerAccount.email} · {drawerAccount.roleLabel}
                  </small>
                </div>
              </div>

              <Notice tone="info">
                <strong>{platformCoreCopy.usersDirectory.drawer.noticeTitle}</strong>
                <p>{platformCoreCopy.usersDirectory.drawer.noticeBody}</p>
              </Notice>

              <dl className="pl-kv-list">
                <div className="pl-kv-row">
                  <dt>{platformCoreCopy.usersDirectory.drawer.scopeLabel}</dt>
                  <dd>{drawerAccount.scopeLabel}</dd>
                </div>
                <div className="pl-kv-row">
                  <dt>{platformCoreCopy.usersDirectory.drawer.mfaLabel}</dt>
                  <dd>
                    <Status value={drawerAccount.mfa} dot={false} />
                  </dd>
                </div>
                <div className="pl-kv-row">
                  <dt>{platformCoreCopy.usersDirectory.drawer.sessionsLabel}</dt>
                  <dd>{drawerAccount.sessions ?? platformCoreCopy.usersDirectory.drawer.sessionsDefault}</dd>
                </div>
                <div className="pl-kv-row">
                  <dt>{platformCoreCopy.usersDirectory.drawer.securityNoteLabel}</dt>
                  <dd>{drawerAccount.securityNote}</dd>
                </div>
              </dl>

              <div className="pl-subpanel">
                <strong>{platformCoreCopy.usersDirectory.drawer.actionsHeading}</strong>
                <BlockedButton>{platformCopy.access.revokeAccess}</BlockedButton>
                <BlockedButton>{platformCopy.access.resetPassword}</BlockedButton>
                <BlockedButton variant="destructive">
                  {platformCoreCopy.usersDirectory.drawer.resetMfaAction}
                </BlockedButton>
                <Link className="feature-text-link" to={`${platform}/audit`}>
                  {platformCoreCopy.usersDirectory.drawer.auditLink}
                </Link>
              </div>

              <div className="pl-drawer-footer">
                <Button onClick={() => setDrawerId(undefined)}>{commonCopy.actions.close}</Button>
              </div>
            </div>
          )}
        </PlatformDialog>

        {inviteDialog}
      </Page>
    )
  }

  return (
    <Page
      title={platformCopy.access.accessTitle}
      description={platformCopy.access.description}
      actions={
        <Button variant="primary" onClick={() => setInviteOpen(true)}>
          {platformCopy.access.inviteOrgAdmin}
        </Button>
      }
    >
      <SectionNav label={platformCopy.sectionNav.accessAria} current="access" items={accessNav} />
      <Tabs
        label={platformCopy.access.tabsAria}
        items={platformCopy.access.tabs}
        selected={tab}
        onSelect={(value) => {
          setTab(value)
          setSelected(undefined)
        }}
      />
      <Notice>
        <strong>{platformCopy.access.lastAdminTitle}</strong>
        <p>{platformCopy.access.lastAdminNotice}</p>
      </Notice>
      <div className="feature-toolbar">
        <Search label={platformCopy.access.searchLabel} value={filter.query} onChange={filter.setQuery} />
        {filter.query && (
          <Button variant="secondary" onClick={() => filter.setQuery('')}>
            {commonCopy.actions.resetFilter}
          </Button>
        )}
      </div>
      <Panel>
        <Table
          columns={platformCoreCopy.access.columnsWithUpdated}
          rows={filteredMembers.map((member) => ({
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
              member.scopeLabel,
              <Status value={member.status} />,
              member.updatedAt,
              <Button
                variant="ghost"
                aria-expanded={selected === member.id}
                onClick={() => setSelected(selected === member.id ? undefined : member.id)}
              >
                {commonCopy.actions.detail}
              </Button>,
            ],
          }))}
          empty={
            tab === platformCopy.access.tabs[1]
              ? platformCopy.access.emptyPending
              : platformCopy.access.emptyUsers
          }
        />
      </Panel>
      <PaginationStrip
        summary={platformCoreCopy.access.showingAdmins(filteredMembers.length, filteredMembers.length)}
      />

      {detail && (
        <Panel
          title={detail.name}
          actions={
            <Button variant="ghost" onClick={() => setSelected(undefined)}>
              {commonCopy.actions.close}
            </Button>
          }
        >
          <dl className="feature-stack">
            <DataPair label={platformCopy.access.contactLabel}>{detail.email}</DataPair>
            <DataPair label={platformCopy.access.roleLabel}>{detail.roleLabel}</DataPair>
            <DataPair label={platformCopy.access.statusLabel}>
              <Status value={detail.status} />
            </DataPair>
            <DataPair label={platformCoreCopy.access.securityNoteLabel}>{detail.securityNote}</DataPair>
          </dl>
          <div className="feature-toolbar">
            <BlockedButton>{platformCopy.access.revokeAccess}</BlockedButton>
            <BlockedButton>{platformCopy.access.resetPassword}</BlockedButton>
          </div>
        </Panel>
      )}

      {inviteAccounts.length > 0 && (
        <Panel
          title={platformCoreCopy.access.pendingSummaryTitle(inviteAccounts.length)}
          description={platformCoreCopy.access.pendingSummarySubtitle}
          actions={<Status value={platformCoreCopy.access.pendingSummaryBadge} dot={false} />}
        >
          <div className="pl-pending-grid">
            {inviteAccounts.map((invite) => (
              <div className="pl-pending-card" key={invite.id}>
                <div className="pl-list-row-main">
                  <strong>
                    {invite.name} · {invite.email}
                  </strong>
                  <small className="rp-muted">
                    {invite.roleLabel} · {invite.scopeLabel} · {invite.securityNote}
                  </small>
                </div>
                <Status value={invite.status} dot={false} />
              </div>
            ))}
          </div>
        </Panel>
      )}

      {inviteDialog}
    </Page>
  )
}
