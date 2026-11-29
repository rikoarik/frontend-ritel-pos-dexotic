import { useState } from 'react'
import { Check } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { type PlatformData } from '../../application/contracts'
import { platformCopy } from '../../copy'
import { platformServicesCopy } from '../../copy/platformServices'
import { Button } from '../../design'
import { Badge, Notice, Page, Panel, Table } from '../ui'
import { platform } from './navigation'
import { BlockedButton } from './presentation'
import './platform-services.css'

export function Features({ data }: { data: PlatformData }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialIsProposal = searchParams.get('tab') === 'proposal'
  const [view, setView] = useState<'flags' | 'proposal'>(initialIsProposal ? 'proposal' : 'flags')
  const [filterChip, setFilterChip] = useState<string>(platformCopy.features.tabs[0])

  const filterChips = [
    platformCopy.features.tabs[0],
    platformCopy.features.tabs[1],
    platformCopy.features.tabs[2],
  ] as const

  const featureRows = [
    ...data.features.map((feature) => ({
      id: feature.id,
      name: feature.name,
      description: feature.description,
      scopeSummary: feature.scopeSummary,
      status: feature.status,
      policyLocked: feature.policyLocked,
      isProposal: false,
      switchOn: !feature.policyLocked,
      tone: (feature.status === 'Aktif'
        ? 'success'
        : feature.status === 'Pilot Terbatas'
          ? 'info'
          : 'neutral') as 'success' | 'info' | 'neutral',
    })),
    {
      id: 'subscription-proposal',
      name: platformServicesCopy.features.proposalRowName,
      description: platformServicesCopy.features.proposalRowDesc,
      scopeSummary: platformServicesCopy.features.proposalRowScope,
      status: platformServicesCopy.features.proposalRowStatus,
      policyLocked: true,
      isProposal: true,
      switchOn: false,
      tone: 'warning' as const,
    },
  ]

  const filteredFeatures = featureRows.filter((feature) => {
    if (filterChip === platformCopy.features.tabs[1]) return !feature.policyLocked
    if (filterChip === platformCopy.features.tabs[2]) return feature.policyLocked
    return true
  })

  function openView(next: 'flags' | 'proposal') {
    setView(next)
    if (next === 'proposal') setSearchParams({ tab: 'proposal' })
    else setSearchParams({})
  }

  return (
    <Page
      title={view === 'proposal' ? platformServicesCopy.features.proposalHeaderTitle : platformCopy.features.title}
      description={
        view === 'proposal' ? platformServicesCopy.features.proposalHeaderDesc : platformCopy.features.description
      }
      actions={
        <BlockedButton>
          {view === 'proposal'
            ? platformServicesCopy.features.recordProposalAction
            : platformServicesCopy.features.releaseTargetAction}
        </BlockedButton>
      }
    >
      <div className="pls-tabs" role="navigation" aria-label={platformCopy.sectionNav.featureAiAria}>
        <button
          type="button"
          className="pls-tab"
          aria-pressed={view === 'flags'}
          onClick={() => openView('flags')}
        >
          {platformServicesCopy.features.tabFeatures}
        </button>
        <Link className="pls-tab" to={`${platform}/ai/config`}>
          {platformServicesCopy.features.tabAiConfig}
        </Link>
        <Link className="pls-tab" to={`${platform}/ai/usage`}>
          {platformServicesCopy.features.tabAiUsage}
        </Link>
        <button
          type="button"
          className="pls-tab"
          aria-pressed={view === 'proposal'}
          onClick={() => openView('proposal')}
        >
          {platformServicesCopy.features.tabProposal}
        </button>
      </div>

      {view === 'proposal' ? (
        <div className="feature-stack">
          <Notice tone="warning">
            <strong>{platformServicesCopy.features.proposalBannerTitle}</strong>
            <p>{platformCopy.features.proposalNoticeTitle}</p>
            <p>{platformCopy.features.proposalNoticeBody}</p>
          </Notice>

          <div className="pls-proposal-grid">
            {platformServicesCopy.features.proposalTiers.map((tier) => (
              <section key={tier.id} className="pls-tier-card">
                <div className="feature-stack">
                  <div className="feature-panel-head">
                    <h2>{tier.name}</h2>
                    <Badge tone={tier.tone}>{tier.badge}</Badge>
                  </div>
                  <div className="pls-tier-price">{tier.price}</div>
                  <ul className="pls-tier-list">
                    {tier.features.map((item) => (
                      <li key={item}>
                        <Check size={14} strokeWidth={1.5} aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="pls-tier-foot">
                  <small className="rp-muted">{tier.simulationCount}</small>
                  <BlockedButton>{platformServicesCopy.features.previewBillingAction}</BlockedButton>
                </div>
              </section>
            ))}
          </div>

          <Panel title={platformServicesCopy.features.billingModuleTitle}>
            <p className="rp-muted">{platformServicesCopy.features.billingModuleDesc}</p>
            <div>
              <BlockedButton>{platformCopy.features.proposalAction}</BlockedButton>
            </div>
          </Panel>
        </div>
      ) : (
        <Panel title={platformCopy.features.tablePanelTitle}>
          <div className="pls-chip-row" role="group" aria-label={platformServicesCopy.features.filterAria}>
            {filterChips.map((chip) => (
              <button
                key={chip}
                type="button"
                className="pls-chip"
                aria-pressed={filterChip === chip}
                onClick={() => setFilterChip(chip)}
              >
                {chip}
              </button>
            ))}
          </div>

          <Notice>{platformCopy.features.policyNotice}</Notice>

          <Table
            columns={platformServicesCopy.features.columns}
            rows={filteredFeatures.map((feature) => ({
              id: feature.id,
              cells: [
                <div>
                  <strong>{feature.name}</strong>
                  <div className="rp-muted">{feature.description}</div>
                </div>,
                feature.scopeSummary,
                <Badge tone={feature.tone}>
                  <span className="pl-dot-badge">
                    <span className="pl-dot" aria-hidden="true" />
                    {feature.status}
                  </span>
                </Badge>,
                <span
                  className="pl-switch-track"
                  data-on={String(feature.switchOn)}
                  role="switch"
                  aria-checked={feature.switchOn}
                  aria-readonly="true"
                  aria-label={feature.name}
                >
                  <span className="pl-switch-thumb" />
                </span>,
                feature.isProposal ? (
                  <Button variant="secondary" onClick={() => openView('proposal')}>
                    {platformServicesCopy.features.reviewProposalAction}
                  </Button>
                ) : (
                  <BlockedButton>
                    {feature.policyLocked
                      ? platformServicesCopy.features.switchPolicyAction
                      : platformServicesCopy.features.switchManageAction}
                  </BlockedButton>
                ),
              ],
            }))}
            empty={platformCopy.features.empty}
          />
        </Panel>
      )}
    </Page>
  )
}
