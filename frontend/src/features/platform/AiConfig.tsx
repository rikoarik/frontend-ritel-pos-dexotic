import { useId, useState } from 'react'
import { Activity, KeyRound, RefreshCw, ShieldCheck, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { type PlatformData } from '../../application/contracts'
import { commonCopy, platformCopy } from '../../copy'
import { platformServicesCopy } from '../../copy/platformServices'
import { Button } from '../../design'
import { useModalFocus } from '../../design/useModalFocus'
import { Badge, Notice, number, Page, Panel, Table } from '../ui'
import { platform } from './navigation'
import { BlockedButton, Status } from './presentation'
import './platform-services.css'

export function AiConfig({ data }: { data: PlatformData }) {
  const [showTestPanel, setShowTestPanel] = useState(false)
  const [history, setHistory] = useState(() => [...data.aiConfig.testHistory])
  const [lastCheckMessage, setLastCheckMessage] = useState<string | null>(null)
  const drawerHeadingId = useId()
  const drawerRef = useModalFocus<HTMLElement>(() => setShowTestPanel(false), showTestPanel)

  function handleRunConnectionCheck() {
    const entry = {
      id: `TST-SIM-${history.length + 1}`,
      time: platformCopy.aiConfig.testNowTime,
      model: data.aiConfig.primaryModel,
      latencyMs: data.aiConfig.primaryLatencyMs,
      result: 'Berhasil' as const,
    }
    setHistory((prev) => [entry, ...prev])
    setLastCheckMessage(platformCopy.aiConfig.testNoticeSuccess(entry.model, entry.latencyMs))
  }

  return (
    <Page
      title={platformCopy.aiConfig.title}
      description={platformCopy.aiConfig.description}
      actions={
        <>
          <Button
            variant="secondary"
            aria-expanded={showTestPanel}
            onClick={() => setShowTestPanel((prev) => !prev)}
          >
            {showTestPanel ? platformCopy.aiConfig.closeTestPanel : platformCopy.aiConfig.openTestPanel}
          </Button>
          <BlockedButton primary>{platformCopy.aiConfig.saveConfigAction}</BlockedButton>
        </>
      }
    >
      <div className="pls-tabs" role="navigation" aria-label={platformCopy.sectionNav.featureAiAria}>
        <Link className="pls-tab" to={`${platform}/features`}>
          {platformServicesCopy.features.tabFeatures}
        </Link>
        <span className="pls-tab" aria-current="page">
          {platformServicesCopy.features.tabAiConfig}
        </span>
        <Link className="pls-tab" to={`${platform}/ai/usage`}>
          {platformServicesCopy.features.tabAiUsage}
        </Link>
        <Link className="pls-tab" to={`${platform}/features?tab=proposal`}>
          {platformServicesCopy.features.tabProposal}
        </Link>
      </div>

      <Notice>{platformCopy.aiConfig.policyNotice}</Notice>

      <div className="pl-split-wide">
        <div className="feature-stack">
          <Panel
            title={platformServicesCopy.aiConfig.providerSectionTitle}
            actions={
              <Badge tone="warning">
                <span className="pl-dot-badge">
                  <span className="pl-dot" aria-hidden="true" />
                  {commonCopy.statuses.degraded}
                </span>
              </Badge>
            }
          >
            <div className="pl-form-grid-2">
              <div className="feature-stack">
                <span className="rp-muted">{platformServicesCopy.aiConfig.providerLabel}</span>
                <div className="pls-readonly-select-display">
                  <span>{platformServicesCopy.aiConfig.providerValue}</span>
                </div>
              </div>
              <div className="feature-stack">
                <span className="rp-muted">{platformServicesCopy.aiConfig.primaryModelLabel}</span>
                <div className="pls-readonly-select-display">
                  <span className="rp-mono">{data.aiConfig.primaryModel}</span>
                  <span className="rp-mono">{platformCopy.aiConfig.latencyMs(data.aiConfig.primaryLatencyMs)}</span>
                </div>
              </div>
              <div className="feature-stack">
                <span className="rp-muted">{platformServicesCopy.aiConfig.fallbackModelLabel}</span>
                <div className="pls-readonly-select-display">
                  <span className="rp-mono">{data.aiConfig.fallbackModel}</span>
                  <span className="rp-mono">{platformCopy.aiConfig.latencyMs(data.aiConfig.fallbackLatencyMs)}</span>
                </div>
              </div>
              <div className="feature-form">
                <label>
                  {platformCopy.aiConfig.apiKeyLabel}
                  <input className="feature-input rp-mono" value={data.aiConfig.maskedApiKey} readOnly />
                </label>
                <small className="rp-muted">{platformServicesCopy.aiConfig.rotatedNote}</small>
              </div>
            </div>

            <div className="pls-well-card">
              <div className="pls-spec-row">
                <div className="feature-toolbar">
                  <Activity size={16} strokeWidth={1.5} aria-hidden="true" />
                  <div>
                    <strong>
                      {platformServicesCopy.aiConfig.lastTestLine(
                        history[0]?.time ?? '',
                        history[0]?.latencyMs ?? data.aiConfig.primaryLatencyMs,
                      )}
                    </strong>
                    <div className="rp-muted">
                      {platformServicesCopy.aiConfig.lastTestSummary(
                        data.aiConfig.fallbackModel,
                        data.aiConfig.fallbackLatencyMs,
                      )}
                    </div>
                  </div>
                </div>
                <Badge tone="warning">{platformServicesCopy.aiConfig.lastTestFallbackReady}</Badge>
              </div>
              <div className="feature-toolbar">
                <Button variant="secondary" onClick={() => setShowTestPanel(true)}>
                  <RefreshCw size={14} strokeWidth={1.5} aria-hidden="true" />
                  {platformServicesCopy.aiConfig.testApiButton}
                </Button>
                <BlockedButton>{platformServicesCopy.aiConfig.rotateKeyButton}</BlockedButton>
              </div>
            </div>
          </Panel>

          <Panel title={platformServicesCopy.aiConfig.safetyCardTitle}>
            <div>
              <div className="pl-switch-row">
                <div>
                  <strong>{platformServicesCopy.aiConfig.autoCatalogTitle}</strong>
                  <div className="rp-muted">{platformServicesCopy.aiConfig.autoCatalogDesc}</div>
                </div>
                <span
                  className="pl-switch-track"
                  data-on="true"
                  role="switch"
                  aria-checked={true}
                  aria-readonly="true"
                  aria-label={platformServicesCopy.aiConfig.autoCatalogTitle}
                >
                  <span className="pl-switch-thumb" />
                </span>
              </div>

              <div className="pl-switch-row">
                <div>
                  <strong>{platformServicesCopy.aiConfig.publicOnlyTitle}</strong>
                  <div className="rp-muted">{platformServicesCopy.aiConfig.publicOnlyDesc}</div>
                </div>
                <span
                  className="pl-switch-track"
                  data-on="true"
                  role="switch"
                  aria-checked={true}
                  aria-readonly="true"
                  aria-label={platformServicesCopy.aiConfig.publicOnlyTitle}
                >
                  <span className="pl-switch-thumb" />
                </span>
              </div>
            </div>

            <div className="pls-well-card">
              <div className="pls-spec-row">
                <div className="feature-toolbar">
                  <ShieldCheck size={16} strokeWidth={1.5} aria-hidden="true" />
                  <div>
                    <strong>{platformServicesCopy.aiConfig.recoveryConfigTitle}</strong>
                    <div className="rp-muted">
                      {platformServicesCopy.aiConfig.recoveryConfigDesc(data.aiConfig.timeoutSeconds)}
                    </div>
                  </div>
                </div>
                <Badge tone="success">{platformServicesCopy.aiConfig.recoveryActiveBadge}</Badge>
              </div>
            </div>
          </Panel>
        </div>

        <div className="feature-stack">
          <Panel title={platformServicesCopy.aiConfig.quotaCardTitle}>
            <div className="feature-form">
              <label>
                {platformCopy.aiConfig.timeoutLabel}
                <input
                  className="feature-input"
                  value={platformCopy.aiConfig.timeoutValue(data.aiConfig.timeoutSeconds)}
                  readOnly
                />
              </label>
              <label>
                {platformCopy.aiConfig.dailyQuotaLabel}
                <input
                  className="feature-input"
                  value={platformCopy.aiConfig.dailyQuotaValue(number(data.aiConfig.dailyQuotaLimit))}
                  readOnly
                />
              </label>
              <label>
                {platformServicesCopy.aiConfig.warningThresholdLabel}
                <input
                  className="feature-input"
                  value={platformServicesCopy.aiConfig.warningThresholdValue}
                  readOnly
                />
              </label>
              <label>
                {platformServicesCopy.aiConfig.budgetAlertLabel}
                <input
                  className="feature-input"
                  value={platformServicesCopy.aiConfig.budgetAlertValue}
                  readOnly
                />
              </label>
            </div>
          </Panel>

          <Notice>
            <strong>{platformServicesCopy.aiConfig.privacyTitle}</strong>
            <p>{platformServicesCopy.aiConfig.privacyBody}</p>
          </Notice>
        </div>
      </div>

      {showTestPanel && (
        <div
          className="pls-overlay pls-overlay--drawer"
          onClick={(event) => {
            if (event.target === event.currentTarget) setShowTestPanel(false)
          }}
        >
          <section
            ref={drawerRef}
            className="pls-drawer-surface"
            role="dialog"
            aria-modal="true"
            aria-labelledby={drawerHeadingId}
            tabIndex={-1}
          >
            <div className="pl-modal-head">
              <div>
                <h2 id={drawerHeadingId}>{platformCopy.aiConfig.testPanelTitle}</h2>
                <p className="rp-muted">{platformServicesCopy.aiConfig.drawerSubtitle}</p>
              </div>
              <Button
                variant="ghost"
                aria-label={platformServicesCopy.shared.closeModalAria}
                onClick={() => setShowTestPanel(false)}
              >
                <X size={16} strokeWidth={1.5} aria-hidden="true" />
              </Button>
            </div>

            <div className="pls-bordered-card">
              <div className="feature-panel-head">
                <strong>{platformServicesCopy.aiConfig.drawerLatestHeading}</strong>
                <Status value={commonCopy.statuses.degraded} />
              </div>
              <div className="pls-spec-row">
                <div>
                  <strong>{platformServicesCopy.aiConfig.drawerPrimaryTitle(data.aiConfig.primaryModel)}</strong>
                  <div className="rp-muted">{platformCopy.aiConfig.rolePrimaryNote}</div>
                </div>
                <Badge tone="warning">{platformCopy.aiConfig.latencyMs(data.aiConfig.primaryLatencyMs)}</Badge>
              </div>
              <div className="pls-spec-row">
                <div>
                  <strong>{platformServicesCopy.aiConfig.drawerFallbackTitle(data.aiConfig.fallbackModel)}</strong>
                  <div className="rp-muted">{platformServicesCopy.aiConfig.drawerFallbackDesc}</div>
                </div>
                <Badge tone="success">{platformCopy.aiConfig.latencyMs(data.aiConfig.fallbackLatencyMs)}</Badge>
              </div>
            </div>

            <div className="pls-bordered-card">
              <strong>{platformServicesCopy.aiConfig.drawerVerifyHeading}</strong>
              <div className="pls-spec-row">
                <div>
                  <strong>{platformServicesCopy.aiConfig.drawerTimeoutLabel(data.aiConfig.timeoutSeconds)}</strong>
                  <div className="rp-muted">{platformServicesCopy.aiConfig.drawerTimeoutDesc}</div>
                </div>
                <Badge tone="success">{platformServicesCopy.aiConfig.drawerVerifiedBadge}</Badge>
              </div>
            </div>

            {lastCheckMessage && (
              <Notice>
                <span role="status">{lastCheckMessage}</span>
              </Notice>
            )}

            <div className="feature-stack">
              <div className="feature-toolbar">
                <KeyRound size={15} strokeWidth={1.5} aria-hidden="true" />
                <h3>{platformServicesCopy.aiConfig.drawerHistoryHeading}</h3>
              </div>
              <Table
                columns={platformCopy.aiConfig.testColumns}
                rows={history.map((item) => ({
                  id: item.id,
                  cells: [
                    <span className="rp-mono">{item.time}</span>,
                    <span className="rp-mono">{item.model}</span>,
                    <span className="rp-mono">{platformCopy.aiConfig.latencyMs(item.latencyMs)}</span>,
                    <Status value={item.result} />,
                  ],
                }))}
                empty={platformCopy.aiConfig.testEmpty}
              />
            </div>

            <div className="pls-modal-footer">
              <Button variant="secondary" onClick={() => setShowTestPanel(false)}>
                {commonCopy.actions.close}
              </Button>
              <Button variant="primary" onClick={handleRunConnectionCheck}>
                {platformCopy.aiConfig.runTestAction}
              </Button>
            </div>
          </section>
        </div>
      )}
    </Page>
  )
}
