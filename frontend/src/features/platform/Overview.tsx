import { Link } from 'react-router-dom'
import { type PlatformData } from '../../application/contracts'
import { commonCopy, platformCopy } from '../../copy'
import { platformCoreCopy } from '../../copy/platformCore'
import { LinkButton, Page, Panel, Table, Timeline } from '../ui'
import { orgPath, orgRoot, platform, storePath } from './navigation'
import { BlockedButton, Status, SummaryMetrics } from './presentation'

export function Overview({ data }: { data: PlatformData }) {
  const followUps =
    data.core?.followUps ??
    [
      ...data.organizations
        .filter((org) => org.status === commonCopy.statuses.waitingActivation)
        .map((org) => ({
          id: org.id,
          title: `${org.name} (${org.code})`,
          detail: org.code,
          status: org.status,
          to: orgPath(org.id),
          action: 'review' as const,
        })),
      ...data.stores
        .filter((store) => store.publication === commonCopy.statuses.draft)
        .map((store) => ({
          id: store.id,
          title: store.name,
          detail: platformCoreCopy.storeSlug(store.slug),
          status: store.publication,
          to: storePath(store.id),
          action: 'readiness' as const,
        })),
    ]

  const activeOrgs = data.organizations.filter((org) => org.status === commonCopy.statuses.active).length
  const waitingOrgs = data.organizations.filter((org) => org.status === commonCopy.statuses.waitingActivation).length
  const suspendedOrgs = data.organizations.filter((org) => org.status === commonCopy.statuses.suspended).length

  const aiService = data.serviceHealth.services.find((service) => service.id === 'srv-ai')
  const topAiOrg = [...data.aiUsage.byOrganization].sort((a, b) => b.quotaPercent - a.quotaPercent)[0]

  return (
    <Page
      title={platformCopy.overview.title}
      description={platformCopy.overview.description}
      actions={
        <>
          <Link className="feature-text-link" to={`${platform}/health`}>
            {platformCoreCopy.overview.healthLink}
          </Link>
          <BlockedButton>{platformCopy.overview.inviteAdmin}</BlockedButton>
          <LinkButton to={`${orgRoot}/new`} primary>
            {platformCopy.overview.addOrganization}
          </LinkButton>
        </>
      }
    >
      <SummaryMetrics data={data} />
      <div className="pl-split-wide">
        <Panel
          title={platformCopy.overview.queuePanelTitle}
          actions={
            <div className="feature-cluster">
              <Status value={platformCoreCopy.overview.queueBadge(followUps.length)} />
              <Link className="feature-text-link" to={`${platform}/access`}>
                {platformCopy.overview.manageAccessLink}
              </Link>
            </div>
          }
        >
          <Table
            columns={platformCopy.overview.queueColumns}
            rows={followUps.map((row) => ({
              id: row.id,
              cells: [
                <div>
                  <strong>{row.title}</strong>
                  <div className="rp-muted">{row.detail}</div>
                </div>,
                <Status value={row.status} />,
                <LinkButton to={row.to}>{platformCoreCopy.overview.queueActions[row.action]}</LinkButton>,
              ],
            }))}
            empty={platformCopy.overview.queueEmpty}
          />
        </Panel>
        <div className="feature-stack">
          <Panel
            title={platformCoreCopy.overview.servicePanelTitle}
            actions={
              <Link className="feature-text-link" to={`${platform}/health`}>
                {commonCopy.actions.viewAll}
              </Link>
            }
          >
            <div className="pl-list-rows">
              <div className="pl-list-row">
                <div className="pl-list-row-main">
                  <Link to={orgRoot}>
                    <strong>{platformCoreCopy.overview.orgReadinessTitle}</strong>
                  </Link>
                  <small className="rp-muted">
                    {platformCoreCopy.overview.orgReadinessSummary(activeOrgs, waitingOrgs, suspendedOrgs)}
                  </small>
                </div>
                <Status value={platformCoreCopy.overview.orgReadinessBadge(activeOrgs, data.organizations.length)} dot={false} />
              </div>
              <div className="pl-list-row">
                <div className="pl-list-row-main">
                  <Link to={`${platform}/ai/config`}>
                    <strong>{platformCoreCopy.overview.aiServiceTitle}</strong>
                  </Link>
                  <small className="rp-muted">
                    {platformCoreCopy.overview.aiServiceSummary(data.aiConfig.primaryLatencyMs)}
                  </small>
                </div>
                <Status value={aiService?.status ?? commonCopy.statuses.degraded} dot={false} />
              </div>
              {topAiOrg && (
                <div className="pl-list-row">
                  <div className="pl-list-row-main">
                    <Link to={`${platform}/ai/usage`}>
                      <strong>{platformCoreCopy.overview.aiQuotaTitle}</strong>
                    </Link>
                    <small className="rp-muted">
                      {platformCoreCopy.overview.aiQuotaSummary(topAiOrg.organizationName, topAiOrg.queries)}
                    </small>
                  </div>
                  <Status value={platformCoreCopy.overview.aiQuotaBadge(topAiOrg.quotaPercent)} dot={false} />
                </div>
              )}
              <div className="pl-list-row">
                <div className="pl-list-row-main">
                  <Link to={`${platform}/support`}>
                    <strong>{platformCoreCopy.overview.supportTitle}</strong>
                  </Link>
                  <small className="rp-muted">
                    {platformCoreCopy.overview.supportTicketJoin(data.supportTickets.map((ticket) => ticket.id))}
                  </small>
                </div>
                <Status value={platformCoreCopy.overview.supportBadge(data.supportTickets.length)} dot={false} />
              </div>
            </div>
          </Panel>
          <Panel
            title={platformCopy.overview.latestAuditTitle}
            actions={
              <Link className="feature-text-link" to={`${platform}/audit`}>
                {commonCopy.actions.viewAll}
              </Link>
            }
          >
            <Timeline items={data.audit.slice(0, 4)} />
          </Panel>
        </div>
      </div>
    </Page>
  )
}
