import { useState } from 'react'
import { type PlatformData } from '../../application/contracts'
import { commonCopy, platformCopy } from '../../copy'
import { platformServicesCopy } from '../../copy/platformServices'
import { Badge, LinkButton, Metrics, number, Page, Panel, rupiah } from '../ui'
import { platform } from './navigation'
import './platform-services.css'

const orgOrderFallback: Record<string, number> = {
  'ksu-harapan': 1840,
  'kts-jember': 1190,
  'knb-maros': 190,
  'kwm-bandung': 0,
}

export function Analytics({ data }: { data: PlatformData }) {
  const [period, setPeriod] = useState<'7 Hari' | '30 Hari' | '90 Hari'>(data.aiUsage.periods[1] ?? '30 Hari')
  const activeOrgs = data.organizations.filter((organization) => organization.status === commonCopy.statuses.active).length
  const waitingOrgs = data.organizations.filter(
    (organization) => organization.status === commonCopy.statuses.waitingActivation,
  ).length
  const suspendedOrgs = data.organizations.filter(
    (organization) => organization.status === commonCopy.statuses.suspended,
  ).length
  const publicStores = data.stores.filter((store) => store.publication === commonCopy.statuses.public).length
  const draftStores = data.stores.filter((store) => store.publication === commonCopy.statuses.draft).length
  const inactiveStores = data.stores.filter((store) => store.publication === commonCopy.statuses.inactive).length
  const aiSummary = data.aiUsage.summaryByPeriod[period]

  const orgActivityRows = data.organizations.map((org) => {
    const usage = data.aiUsage.byOrganization.find((item) => item.organizationId === org.id)
    const orders = orgOrderFallback[org.id] ?? 0
    const queries = usage?.queries ?? 0
    return { org, orders, queries }
  })
  const maxOrders = Math.max(1, ...orgActivityRows.map((row) => row.orders))

  return (
    <Page
      title={platformCopy.analytics.title}
      description={platformCopy.analytics.description}
      actions={
        <>
          <div className="pls-segmented" role="group" aria-label={platformCopy.analytics.periodTabsAria}>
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
          <LinkButton to={`${platform}/ai/usage`}>{platformCopy.analytics.aiUsageLinkLabel}</LinkButton>
        </>
      }
    >
      <Metrics
        items={[
          {
            label: platformCopy.metrics.activeOrganizations,
            value: platformCopy.metrics.ofTotal(activeOrgs, data.organizations.length),
            detail: platformServicesCopy.analytics.activeOrgDetail(waitingOrgs, suspendedOrgs),
          },
          {
            label: platformServicesCopy.analytics.publicStoresLabel,
            value: platformCopy.metrics.ofTotal(publicStores, data.stores.length),
            detail: platformServicesCopy.analytics.publicStoresDetail(draftStores, inactiveStores),
          },
          {
            label: platformCopy.analytics.completedOrdersLabel,
            value: number(data.analytics.completedOrders30d),
            detail: platformCopy.analytics.completedOrdersDetail,
          },
          {
            label: platformCopy.analytics.reliabilityLabel,
            value: data.analytics.reliabilityLabel,
            detail: platformCopy.analytics.reliabilityDetail,
          },
        ]}
      />

      <div className="pl-split-wide">
        <Panel
          title={platformServicesCopy.analytics.aggregateActivityTitle}
          description={platformServicesCopy.analytics.aggregateSourceLabel}
        >
          <div className="pls-org-bar-list">
            {orgActivityRows.map(({ org, orders, queries }) => {
              const pct = Math.round((orders / maxOrders) * 100)
              const fillClass =
                org.status === commonCopy.statuses.suspended
                  ? 'pl-progress-fill pl-progress-fill--danger'
                  : org.id === 'kts-jember'
                    ? 'pl-progress-fill pls-progress-fill--success'
                    : orders > 0
                      ? 'pl-progress-fill'
                      : 'pl-progress-fill pls-progress-fill--muted'
              const statLabel =
                org.status === commonCopy.statuses.suspended
                  ? platformServicesCopy.analytics.historicalStat(number(orders))
                  : orders > 0
                    ? platformServicesCopy.analytics.orderAndAiStat(number(orders), number(queries))
                    : platformServicesCopy.analytics.pendingStat

              return (
                <div key={org.id} className="pls-org-bar-item">
                  <div className="pls-org-bar-head">
                    <strong>
                      {org.name} ({platformServicesCopy.analytics.storeCountShort(org.stores.length)})
                    </strong>
                    <span className="rp-muted rp-numeric">{statLabel}</span>
                  </div>
                  <div className="pl-progress-track" aria-hidden="true">
                    <div className={fillClass} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </Panel>

        <Panel title={platformServicesCopy.analytics.channelSummaryTitle}>
          <div>
            <div className="pls-spec-row">
              <div className="pls-spec-meta">
                <span className="pls-spec-label">{platformServicesCopy.analytics.pickupCashLabel}</span>
                <span className="pls-spec-value">
                  {platformServicesCopy.analytics.pickupCashValue(number(data.analytics.pickupOrdersCount))}
                </span>
              </div>
              <Badge tone="success">{platformServicesCopy.analytics.pickupCashBadge}</Badge>
            </div>

            <div className="pls-spec-row">
              <div className="pls-spec-meta">
                <span className="pls-spec-label">{platformServicesCopy.analytics.pendingPayLabel}</span>
                <span className="pls-spec-value">{number(data.analytics.unpaidOrdersCount)}</span>
              </div>
              <Badge tone="warning">{platformServicesCopy.analytics.pendingPayBadge}</Badge>
            </div>

            <div className="pls-spec-row">
              <div className="pls-spec-meta">
                <span className="pls-spec-label">{platformServicesCopy.analytics.aiVsCatalogLabel}</span>
                <span className="pls-spec-value">{platformServicesCopy.analytics.aiVsCatalogValue}</span>
              </div>
              <Badge tone="info">{platformServicesCopy.analytics.aiVsCatalogBadge}</Badge>
            </div>

            <div className="pls-spec-row">
              <div className="pls-spec-meta">
                <span className="pls-spec-label">{platformServicesCopy.analytics.aiCostMonthLabel}</span>
                <span className="pls-spec-value">{rupiah(aiSummary.estimatedCost)}</span>
              </div>
              <Badge tone="info">{platformServicesCopy.analytics.aiCostMonthBadge}</Badge>
            </div>
          </div>

          <LinkButton to={`${platform}/ai/usage`}>
            {platformServicesCopy.analytics.openAiDetailAction}
          </LinkButton>
        </Panel>
      </div>
    </Page>
  )
}
