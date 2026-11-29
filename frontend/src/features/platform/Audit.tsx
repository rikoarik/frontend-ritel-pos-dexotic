import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Copy, ShieldAlert, X } from 'lucide-react'
import { type Activity, type PlatformData } from '../../application/contracts'
import { commonCopy, platformCopy } from '../../copy'
import { platformServicesCopy } from '../../copy/platformServices'
import { Button, Select } from '../../design'
import { Badge, Notice, Page, Panel, Search, Table, useFilter } from '../ui'
import { platform } from './navigation'
import { DataPair } from './presentation'
import './platform-services.css'

type AuditMeta = {
  actor: string
  actorRole: string
  organization: string
  category: string
  resultLabel: string
  tone: 'success' | 'warning' | 'danger' | 'info'
}

function deriveAuditMeta(event: Activity): AuditMeta {
  const titleLower = event.title.toLocaleLowerCase('id')
  const descLower = event.description.toLocaleLowerCase('id')
  if (event.id === 'AUD-20261127-0042' || titleLower.includes('dibatasi')) {
    return {
      actor: platformServicesCopy.audit.actorRestricted,
      actorRole: platformServicesCopy.audit.actorRestrictedRole,
      organization: platformServicesCopy.audit.orgCrossPlatform,
      category: platformServicesCopy.audit.categoryOptions[1],
      resultLabel: platformServicesCopy.audit.resultRestricted,
      tone: 'warning',
    }
  }
  if (event.id === 'AUD-20261127-0043' || descLower.includes('gemini') || titleLower.includes('ai')) {
    return {
      actor: platformServicesCopy.audit.actorSystem,
      actorRole: platformServicesCopy.audit.actorSystemRole,
      organization: platformServicesCopy.audit.orgCrossPlatform,
      category: platformServicesCopy.audit.categoryOptions[2],
      resultLabel: platformServicesCopy.audit.resultDegraded,
      tone: 'warning',
    }
  }
  return {
    actor: platformServicesCopy.audit.actorDefault,
    actorRole: platformServicesCopy.audit.actorDefaultRole,
    organization: platformServicesCopy.audit.orgHarapan,
    category: platformServicesCopy.audit.categoryOptions[0],
    resultLabel: platformServicesCopy.audit.resultSuccess,
    tone: 'success',
  }
}

export function Audit({ data }: { data: PlatformData }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialTab = searchParams.get('tab') === 'alerts' ? 'alerts' : 'log'
  const [activeTab, setActiveTab] = useState<'log' | 'alerts'>(initialTab)
  const filter = useFilter()
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [orgFilter, setOrgFilter] = useState<string>('all')
  const [periodFilter, setPeriodFilter] = useState<string>(platformServicesCopy.audit.periodOptions[0])
  const [selected, setSelected] = useState<string>()
  const [copiedId, setCopiedId] = useState<string | null>(null)

  function switchTab(next: 'log' | 'alerts') {
    setActiveTab(next)
    if (next === 'alerts') setSearchParams({ tab: 'alerts' })
    else setSearchParams({})
  }

  const enriched = data.audit.map((event) => ({
    event,
    meta: deriveAuditMeta(event),
  }))

  const filtered = enriched.filter(({ event, meta }) => {
    if (!filter.matches(event.title, event.description, meta.actor, meta.organization)) return false
    if (categoryFilter !== 'all' && meta.category !== categoryFilter) return false
    if (orgFilter !== 'all' && !event.description.includes(orgFilter) && !meta.organization.includes(orgFilter)) {
      return false
    }
    if (periodFilter === platformServicesCopy.audit.periodOptions[1] && event.period && event.period !== 'Hari Ini') {
      return false
    }
    return true
  })

  const hasFilters =
    Boolean(filter.query) ||
    categoryFilter !== 'all' ||
    orgFilter !== 'all' ||
    periodFilter !== platformServicesCopy.audit.periodOptions[0]

  const detailItem = enriched.find(({ event }) => event.id === selected)

  function handleReset() {
    filter.setQuery('')
    setCategoryFilter('all')
    setOrgFilter('all')
    setPeriodFilter(platformServicesCopy.audit.periodOptions[0])
  }

  function handleCopySafeSummary(item: { event: Activity; meta: AuditMeta }) {
    const summary = `${item.event.id} · ${item.event.title} · ${item.meta.actor} (${item.event.time})`
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(summary).catch(() => {})
    }
    setCopiedId(item.event.id)
  }

  return (
    <Page
      title={platformCopy.audit.title}
      description={platformCopy.audit.description}
      actions={<span className="pls-page-head-badge">{platformServicesCopy.audit.permanentBadge}</span>}
    >
      <div className="pls-tabs" role="navigation" aria-label={platformCopy.sectionNav.securityAuditAria}>
        <button
          type="button"
          className="pls-tab"
          aria-pressed={activeTab === 'log'}
          onClick={() => switchTab('log')}
        >
          {platformCopy.sectionNav.auditLabel}
        </button>
        <Link className="pls-tab" to={`${platform}/security`}>
          {platformCopy.sectionNav.securityLabel}
        </Link>
        <button
          type="button"
          className="pls-tab"
          aria-pressed={activeTab === 'alerts'}
          onClick={() => switchTab('alerts')}
        >
          {platformServicesCopy.audit.accessAlertsTab}
        </button>
      </div>

      {activeTab === 'alerts' ? (
        <Panel>
          <div className="pls-audit-403-card">
            <div className="feature-panel-head">
              <div className="feature-toolbar">
                <ShieldAlert size={18} strokeWidth={1.5} aria-hidden="true" />
                <h2>{platformServicesCopy.audit.restrictedTitle}</h2>
              </div>
              <Badge tone="warning">{platformServicesCopy.audit.restrictedBadge}</Badge>
            </div>
            <Notice tone="warning">
              <strong>{platformServicesCopy.audit.restrictedEventId}</strong>
              <p>{platformServicesCopy.audit.restrictedSummary}</p>
            </Notice>
            <div className="pls-well-card">
              <dl className="pl-kv-list">
                <div className="pl-kv-row">
                  <dt>{platformServicesCopy.audit.detailActorLabel}</dt>
                  <dd>{platformServicesCopy.audit.restrictedOperator}</dd>
                </div>
                <div className="pl-kv-row">
                  <dt>{platformServicesCopy.audit.detailStatusLabel}</dt>
                  <dd>{platformServicesCopy.audit.resultRestricted}</dd>
                </div>
              </dl>
              <p className="rp-muted">{platformServicesCopy.audit.restrictedScopeNote}</p>
            </div>
            <div className="feature-stack">
              <h3>{platformServicesCopy.audit.restrictedStepsHeading}</h3>
              <ol className="pls-step-list">
                {platformServicesCopy.audit.restrictedSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
            <div className="feature-toolbar">
              <Button variant="primary" onClick={() => switchTab('log')}>
                {platformServicesCopy.audit.backToAuditAction}
              </Button>
              <Link className="feature-button" to={`${platform}/security`}>
                {platformServicesCopy.audit.goToSecurityAction}
              </Link>
            </div>
          </div>
        </Panel>
      ) : (
        <div className={detailItem ? 'pl-split-wide' : undefined}>
          <div className="feature-stack">
            <div className="feature-toolbar">
              <Search label={platformCopy.audit.searchLabel} value={filter.query} onChange={filter.setQuery} />
              <Select
                className="pls-filter-select"
                aria-label={platformServicesCopy.audit.categoryFilterAria}
                value={categoryFilter}
                onChange={setCategoryFilter}
                options={[
                  { value: 'all', label: platformServicesCopy.audit.categoryAllOption },
                  ...platformServicesCopy.audit.categoryOptions.map((category) => ({
                    value: category,
                    label: category,
                  })),
                ]}
              />
              <Select
                className="pls-filter-select"
                aria-label={platformServicesCopy.audit.orgFilterAria}
                value={orgFilter}
                onChange={setOrgFilter}
                options={[
                  { value: 'all', label: platformServicesCopy.audit.orgAllOption },
                  ...data.organizations.map((org) => ({
                    value: org.name,
                    label: org.name,
                  })),
                ]}
              />
              <Select
                className="pls-filter-select"
                aria-label={platformServicesCopy.audit.periodFilterAria}
                value={periodFilter}
                onChange={setPeriodFilter}
                options={platformServicesCopy.audit.periodOptions.map((option) => ({
                  value: option,
                  label: option,
                }))}
              />
              {hasFilters && (
                <Button variant="secondary" onClick={handleReset}>
                  {commonCopy.actions.resetFilter}
                </Button>
              )}
            </div>

            <Panel>
              <Table
                columns={platformServicesCopy.audit.columns}
                rows={filtered.map(({ event, meta }) => ({
                  id: event.id,
                  cells: [
                    <span className="rp-mono">{event.time}</span>,
                    <div>
                      <strong>{meta.actor}</strong>
                      <div className="rp-muted">{meta.actorRole}</div>
                    </div>,
                    <div>
                      <strong>{event.title}</strong>
                      <div className="rp-muted">{event.description}</div>
                    </div>,
                    <div className="feature-toolbar">
                      <Badge tone={meta.tone}>
                        <span className="pl-dot-badge">
                          <span className="pl-dot" aria-hidden="true" />
                          {meta.resultLabel}
                        </span>
                      </Badge>
                      <Button
                        variant="ghost"
                        aria-expanded={selected === event.id}
                        onClick={() => {
                          setCopiedId(null)
                          setSelected(selected === event.id ? undefined : event.id)
                        }}
                      >
                        {commonCopy.actions.detail}
                      </Button>
                    </div>,
                  ],
                }))}
                empty={platformCopy.audit.empty}
              />
            </Panel>

            <div className="pl-pagination">
              <span>
                {filtered.length
                  ? platformServicesCopy.shared.pageShowingRange(
                      1,
                      filtered.length,
                      filtered.length,
                      platformServicesCopy.audit.eventsEntity,
                    )
                  : platformCopy.audit.empty}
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
          </div>

          {detailItem && (
            <Panel
              title={platformCopy.audit.detailTitle}
              actions={
                <Button
                  variant="ghost"
                  aria-label={platformServicesCopy.shared.closeModalAria}
                  onClick={() => setSelected(undefined)}
                >
                  <X size={16} strokeWidth={1.5} aria-hidden="true" />
                </Button>
              }
            >
              <div>
                <Badge tone="info">{platformServicesCopy.audit.detailPermanentBadge}</Badge>
              </div>
              <div className="pls-well-card">
                <strong>{detailItem.event.title}</strong>
                <dl className="pl-kv-list">
                  <div className="pl-kv-row">
                    <dt>{platformCopy.audit.timeLabel}</dt>
                    <dd className="rp-mono">{detailItem.event.time}</dd>
                  </div>
                  <div className="pl-kv-row">
                    <dt>{platformServicesCopy.audit.detailActorLabel}</dt>
                    <dd>{detailItem.meta.actor}</dd>
                  </div>
                  <div className="pl-kv-row">
                    <dt>{platformServicesCopy.audit.detailOrgLabel}</dt>
                    <dd>{detailItem.meta.organization}</dd>
                  </div>
                  <div className="pl-kv-row">
                    <dt>{platformServicesCopy.audit.detailRefLabel}</dt>
                    <dd className="rp-mono">{detailItem.event.id}</dd>
                  </div>
                </dl>
              </div>

              <div className="feature-stack">
                <h3>{platformServicesCopy.audit.detailSummaryHeading}</h3>
                <dl className="feature-stack">
                  <DataPair label={platformServicesCopy.audit.detailScopeLabel}>{detailItem.meta.category}</DataPair>
                  <DataPair label={platformCopy.audit.descriptionLabel}>{detailItem.event.description}</DataPair>
                  <DataPair label={platformServicesCopy.audit.detailTokenLabel}>
                    {platformServicesCopy.audit.detailTokenHidden}
                  </DataPair>
                </dl>
              </div>

              <Notice>
                <strong>{platformServicesCopy.audit.detailRedactionTitle}</strong>
                <p>{platformServicesCopy.audit.detailRedactionBody}</p>
              </Notice>

              {copiedId === detailItem.event.id && (
                <Notice>
                  <span role="status">{platformServicesCopy.shared.copiedNotice}</span>
                </Notice>
              )}

              <div className="pls-split-mobile-actions">
                <Button variant="secondary" onClick={() => handleCopySafeSummary(detailItem)}>
                  <Copy size={14} strokeWidth={1.5} aria-hidden="true" />
                  {platformServicesCopy.shared.copySummary}
                </Button>
                <Button variant="ghost" onClick={() => setSelected(undefined)}>
                  {commonCopy.actions.close}
                </Button>
              </div>
            </Panel>
          )}
        </div>
      )}
    </Page>
  )
}
