import { useId, useState } from 'react'
import { AlertTriangle, CreditCard, Database, SlidersHorizontal, X } from 'lucide-react'
import { type PlatformData } from '../../application/contracts'
import { commonCopy, platformCopy } from '../../copy'
import { platformServicesCopy } from '../../copy/platformServices'
import { Button } from '../../design'
import { useModalFocus } from '../../design/useModalFocus'
import { Badge, Notice, Page, Panel } from '../ui'
import { BlockedButton, DataPair } from './presentation'
import './platform-services.css'

const tabIcons = [SlidersHorizontal, Database, AlertTriangle, CreditCard] as const

export function Settings({ data }: { data: PlatformData }) {
  const [tab, setTab] = useState<string>(platformCopy.settings.tabs[0])
  const [confirmText, setConfirmText] = useState('')
  const [reasonDraft, setReasonDraft] = useState('')
  const [showMaintenanceDialog, setShowMaintenanceDialog] = useState(false)
  const settings = data.globalSettings
  const phraseMatches = confirmText.trim() === settings.maintenanceConfirmPhrase
  const dialogHeadingId = useId()
  const dialogRef = useModalFocus<HTMLElement>(
    () => setShowMaintenanceDialog(false),
    showMaintenanceDialog,
  )

  return (
    <Page
      title={platformCopy.settings.title}
      description={platformCopy.settings.description}
      actions={<BlockedButton primary>{platformServicesCopy.settings.saveGlobalAction}</BlockedButton>}
    >
      <div className="pl-settings-grid">
        <div className="pl-vertical-tabs" role="group" aria-label={platformCopy.settings.tabsAria}>
          {platformCopy.settings.tabs.map((item, index) => {
            const Icon = tabIcons[index] ?? SlidersHorizontal
            return (
              <button
                key={item}
                type="button"
                className="pl-vertical-tab"
                aria-pressed={tab === item}
                onClick={() => setTab(item)}
              >
                <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
                <span>{item}</span>
              </button>
            )
          })}
        </div>

        <div className="feature-stack">
          {tab === platformCopy.settings.tabs[0] && (
            <>
              <Panel title={platformServicesCopy.settings.generalCardTitle}>
                <div className="pl-form-grid-2">
                  <div className="feature-form">
                    <label>
                      {platformServicesCopy.settings.platformNameLabel}
                      <input
                        className="feature-input"
                        value={platformServicesCopy.settings.platformNameValue}
                        readOnly
                      />
                    </label>
                  </div>
                  <div className="feature-form">
                    <label>
                      {platformServicesCopy.settings.supportEmailLabel}
                      <input
                        className="feature-input"
                        value={platformServicesCopy.settings.supportEmailValue}
                        readOnly
                      />
                    </label>
                  </div>
                  <div className="feature-form">
                    <label>
                      {platformCopy.settings.currencyLabel}
                      <input className="feature-input" value={settings.defaultCurrency} readOnly />
                    </label>
                  </div>
                  <div className="feature-form">
                    <label>
                      {platformCopy.settings.timezoneLabel}
                      <input className="feature-input" value={settings.defaultTimezone} readOnly />
                    </label>
                  </div>
                </div>
                <div>
                  <BlockedButton primary>{commonCopy.actions.saveChanges}</BlockedButton>
                </div>
              </Panel>

              <Panel
                title={platformServicesCopy.settings.retentionQuickTitle}
                actions={<Badge tone="success">{platformServicesCopy.settings.operationalNormalBadge}</Badge>}
              >
                <dl className="feature-stack">
                  <DataPair label={platformCopy.settings.retentionYearsLabel}>
                    {platformCopy.settings.retentionYearsValue(settings.auditRetentionYears)}
                  </DataPair>
                </dl>
                <div className="pl-switch-row">
                  <div>
                    <strong>{platformServicesCopy.settings.maintenanceToggleLabel}</strong>
                    <div className="rp-muted">{platformServicesCopy.settings.maintenanceToggleDesc}</div>
                  </div>
                  <span
                    className="pl-switch-track"
                    data-on="false"
                    role="switch"
                    aria-checked={false}
                    aria-readonly="true"
                    aria-label={platformServicesCopy.settings.maintenanceToggleLabel}
                  >
                    <span className="pl-switch-thumb" />
                  </span>
                </div>
                <div>
                  <Button variant="secondary" onClick={() => setTab(platformCopy.settings.tabs[2])}>
                    {platformServicesCopy.settings.openMaintenanceTabAction}
                  </Button>
                </div>
              </Panel>
            </>
          )}

          {tab === platformCopy.settings.tabs[1] && (
            <Panel title={platformCopy.settings.retentionPanelTitle}>
              <dl className="feature-stack">
                <DataPair label={platformCopy.settings.retentionYearsLabel}>
                  {platformCopy.settings.retentionYearsValue(settings.auditRetentionYears)}
                </DataPair>
              </dl>
              <p className="rp-muted">{platformCopy.settings.retentionDescription}</p>
            </Panel>
          )}

          {tab === platformCopy.settings.tabs[2] && (
            <Panel title={platformCopy.settings.maintenancePanelTitle}>
              <Notice tone="warning">
                <strong>{platformCopy.settings.maintenanceWarningTitle}</strong>
                <p>{platformCopy.settings.maintenanceWarningBody(settings.activeOrdersCount)}</p>
              </Notice>
              <div className="feature-form">
                <label>
                  {platformCopy.settings.confirmPhraseLabel(settings.maintenanceConfirmPhrase)}
                  <input
                    className="feature-input rp-mono"
                    placeholder={platformCopy.settings.confirmPhrasePlaceholder(settings.maintenanceConfirmPhrase)}
                    value={confirmText}
                    onChange={(event) => setConfirmText(event.currentTarget.value)}
                  />
                </label>
                <Notice tone={phraseMatches ? 'warning' : 'info'}>
                  {phraseMatches ? platformCopy.settings.confirmMatchedNote : platformCopy.settings.confirmPendingNote}
                </Notice>
                <div className="feature-toolbar">
                  <Button variant="secondary" onClick={() => setShowMaintenanceDialog(true)}>
                    {platformServicesCopy.settings.previewMaintenanceDialogAction}
                  </Button>
                  {!showMaintenanceDialog && (
                    <BlockedButton primary>{platformCopy.settings.activateMaintenanceAction}</BlockedButton>
                  )}
                </div>
              </div>
            </Panel>
          )}

          {tab === platformCopy.settings.tabs[3] && (
            <Panel title={platformCopy.settings.monetizationPanelTitle}>
              <Notice tone="warning">
                <strong>{platformCopy.settings.monetizationNoticeTitle}</strong>
                <p>{platformCopy.settings.monetizationNoticeBody}</p>
              </Notice>
              <div>
                <BlockedButton>{platformCopy.settings.monetizationAction}</BlockedButton>
              </div>
            </Panel>
          )}
        </div>
      </div>

      {showMaintenanceDialog && (
        <div
          className="pls-overlay"
          onClick={(event) => {
            if (event.target === event.currentTarget) setShowMaintenanceDialog(false)
          }}
        >
          <section
            ref={dialogRef}
            className="pls-dialog-surface"
            role="dialog"
            aria-modal="true"
            aria-labelledby={dialogHeadingId}
            tabIndex={-1}
          >
            <div className="pl-modal-head">
              <div className="feature-toolbar">
                <h2 id={dialogHeadingId}>{platformServicesCopy.settings.maintenanceDialogTitle}</h2>
                <Badge tone="danger">{platformServicesCopy.settings.maintenanceDialogStepBadge}</Badge>
              </div>
              <Button
                variant="ghost"
                aria-label={platformServicesCopy.shared.closeModalAria}
                onClick={() => setShowMaintenanceDialog(false)}
              >
                <X size={16} strokeWidth={1.5} aria-hidden="true" />
              </Button>
            </div>

            <p className="rp-muted">{platformServicesCopy.settings.maintenanceDialogLead}</p>

            <div className="pls-danger-box">
              <strong>{platformServicesCopy.settings.maintenanceDialogImpactTitle}</strong>
              <ul>
                <li>{platformServicesCopy.settings.maintenanceDialogImpactBullet1(settings.activeOrdersCount)}</li>
                <li>{platformServicesCopy.settings.maintenanceDialogImpactBullet2}</li>
              </ul>
            </div>

            <div className="feature-form">
              <label>
                {platformCopy.settings.confirmPhraseLabel(settings.maintenanceConfirmPhrase)}
                <input
                  className="feature-input rp-mono"
                  placeholder={platformCopy.settings.confirmPhrasePlaceholder(settings.maintenanceConfirmPhrase)}
                  value={confirmText}
                  onChange={(event) => setConfirmText(event.currentTarget.value)}
                />
              </label>
              <label>
                {platformServicesCopy.settings.maintenanceReasonLabel}
                <input
                  className="feature-input"
                  placeholder={platformServicesCopy.settings.maintenanceReasonPlaceholder}
                  value={reasonDraft}
                  onChange={(event) => setReasonDraft(event.currentTarget.value)}
                />
              </label>
            </div>

            <div className="pls-modal-footer">
              <Button variant="secondary" onClick={() => setShowMaintenanceDialog(false)}>
                {commonCopy.actions.cancel}
              </Button>
              <BlockedButton primary>{platformCopy.settings.activateMaintenanceAction}</BlockedButton>
            </div>
          </section>
        </div>
      )}
    </Page>
  )
}
