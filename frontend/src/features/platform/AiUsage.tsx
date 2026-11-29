import { useState } from 'react'
import { Link } from 'react-router-dom'
import { type PlatformData } from '../../application/contracts'
import { commonCopy, platformCopy } from '../../copy'
import { platformServicesCopy } from '../../copy/platformServices'
import { Badge, LinkButton, Metrics, number, Page, Panel, rupiah, Table } from '../ui'
import { orgPath, platform } from './navigation'
import { BlockedButton } from './presentation'
import './platform-services.css'

export function AiUsage({ data }: { data: PlatformData }) {
  const [period, setPeriod] = useState<'7 Hari' | '30 Hari' | '90 Hari'>(data.aiUsage.periods[1] ?? '30 Hari')
  const summary = data.aiUsage.summaryByPeriod[period]

  return (
    <Page
      title={platformCopy.aiUsage.title}
      description={platformCopy.aiUsage.description}
      actions={
        <>
          <div className="pls-segmented" role="group" aria-label={platformCopy.aiUsage.periodTabsAria}>
            {data.aiUsage.periods.map((item) => (
              <button
                key={item}
                type="button"
                className="pls-segmented-btn"
                aria-pressed={period === item}
                onClick={() => setPeriod(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <LinkButton to={`${platform}/ai/config`}>{platformCopy.aiUsage.configLinkLabel}</LinkButton>
        </>
      }
    >
      <div className="pls-tabs" role="navigation" aria-label={platformCopy.sectionNav.featureAiAria}>
        <Link className="pls-tab" to={`${platform}/features`}>
          {platformServicesCopy.features.tabFeatures}
        </Link>
        <Link className="pls-tab" to={`${platform}/ai/config`}>
          {platformServicesCopy.features.tabAiConfig}
        </Link>
        <span className="pls-tab" aria-current="page">
          {platformServicesCopy.features.tabAiUsage}
        </span>
        <Link className="pls-tab" to={`${platform}/features?tab=proposal`}>
          {platformServicesCopy.features.tabProposal}
        </Link>
      </div>

      <Metrics
        items={[
          {
            label: platformCopy.aiUsage.queriesLabel,
            value: number(summary.queries),
            detail: platformCopy.aiUsage.periodDetail(period),
          },
          {
            label: platformCopy.aiUsage.tokensLabel,
            value: summary.tokensLabel,
            detail: platformCopy.aiUsage.periodDetail(period),
          },
          {
            label: platformCopy.aiUsage.estimatedCostLabel,
            value: rupiah(summary.estimatedCost),
            detail: platformCopy.aiUsage.periodDetail(period),
          },
          {
            label: platformCopy.aiUsage.nearLimitLabel,
            value: platformCopy.aiUsage.nearLimitValue(summary.nearLimitStores),
            detail: platformCopy.aiUsage.nearLimitDetail(summary.nearLimitPercent),
          },
        ]}
      />

      <Panel
        title={platformCopy.aiUsage.tablePanelTitle}
        description={platformServicesCopy.aiUsage.tableSubtitle}
      >
        <Table
          columns={platformServicesCopy.aiUsage.columns}
          rows={data.aiUsage.byOrganization.map((row) => {
            const org = data.organizations.find((item) => item.id === row.organizationId)
            const isSuspended = org?.status === commonCopy.statuses.suspended
            const modelText =
              row.queries > 0
                ? platformServicesCopy.aiUsage.activePilotModel
                : isSuspended
                  ? platformServicesCopy.aiUsage.pausedModel
                  : platformServicesCopy.aiUsage.inactiveModel
            const quotaTone =
              row.quotaPercent >= 80
                ? 'warning'
                : row.quotaPercent > 0
                  ? 'success'
                  : isSuspended
                    ? 'danger'
                    : 'neutral'
            const quotaLabel =
              row.quotaPercent > 0
                ? platformServicesCopy.aiUsage.statusUsed(row.quotaPercent)
                : isSuspended
                  ? platformServicesCopy.aiUsage.statusSuspended
                  : platformServicesCopy.aiUsage.statusInactive
            const fillClass =
              row.quotaPercent >= 80
                ? 'pl-progress-fill pl-progress-fill--warning'
                : row.quotaPercent > 0
                  ? 'pl-progress-fill pls-progress-fill--success'
                  : 'pl-progress-fill pls-progress-fill--muted'
            const primaryStoreName = org?.stores[0]?.name

            return {
              id: row.organizationId,
              cells: [
                <div>
                  <Link to={orgPath(row.organizationId)}>{row.organizationName}</Link>
                  {primaryStoreName && <div className="rp-muted">{primaryStoreName}</div>}
                </div>,
                <span className={row.queries > 0 ? 'rp-mono' : 'rp-muted'}>{modelText}</span>,
                <span className="rp-mono">{number(row.queries)}</span>,
                <span className="rp-mono">{row.tokensLabel}</span>,
                <div className="pls-quota-cell">
                  <Badge tone={quotaTone}>
                    <span className="pl-dot-badge">
                      <span className="pl-dot" aria-hidden="true" />
                      {quotaLabel}
                    </span>
                  </Badge>
                  <div className="pl-progress-track" aria-hidden="true">
                    <div className={fillClass} style={{ width: `${Math.min(100, row.quotaPercent)}%` }} />
                  </div>
                </div>,
                <span className="rp-mono">{rupiah(row.estimatedCost)}</span>,
                <BlockedButton>{platformServicesCopy.aiUsage.manageQuotaAction}</BlockedButton>,
              ],
            }
          })}
          empty={platformCopy.aiUsage.empty}
        />
      </Panel>

      <div className="pl-pagination">
        <span>
          {platformServicesCopy.shared.pageShowingRange(
            1,
            data.aiUsage.byOrganization.length,
            data.aiUsage.byOrganization.length,
            platformServicesCopy.aiUsage.organizationsEntity,
          )}
        </span>
        <nav className="pl-pagination-controls" aria-label={platformServicesCopy.shared.paginationAria}>
          <button type="button" className="pl-page-btn" disabled>
            {platformServicesCopy.shared.prevPage}
          </button>
          <button type="button" className="pl-page-btn" aria-current="page">
            {platformServicesCopy.shared.firstPage}
          </button>
          <button type="button" className="pl-page-btn" disabled>
            {platformServicesCopy.shared.nextPage}
          </button>
        </nav>
      </div>
    </Page>
  )
}
