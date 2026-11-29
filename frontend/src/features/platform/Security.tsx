import { ChevronDown } from 'lucide-react'
import { Link } from 'react-router-dom'
import { type PlatformData } from '../../application/contracts'
import { platformCopy } from '../../copy'
import { platformServicesCopy } from '../../copy/platformServices'
import { Notice, Page, Panel } from '../ui'
import { platform } from './navigation'
import { BlockedButton, Status } from './presentation'
import './platform-services.css'

export function Security({ data }: { data: PlatformData }) {
  const policy = data.securityPolicy

  return (
    <Page
      title={platformCopy.security.title}
      description={platformCopy.security.description}
      actions={<BlockedButton primary>{platformCopy.security.savePolicyAction}</BlockedButton>}
    >
      <div className="pls-tabs" role="navigation" aria-label={platformCopy.sectionNav.securityAuditAria}>
        <Link className="pls-tab" to={`${platform}/audit`}>
          {platformCopy.sectionNav.auditLabel}
        </Link>
        <span className="pls-tab" aria-current="page">
          {platformCopy.sectionNav.securityLabel}
        </span>
        <Link className="pls-tab" to={`${platform}/audit?tab=alerts`}>
          {platformServicesCopy.audit.accessAlertsTab}
        </Link>
      </div>

      <div className="pl-split-even">
        <Panel title={platformCopy.security.policyPanelTitle}>
          <div>
            <div className="pl-switch-row">
              <div>
                <strong>{platformCopy.security.mfaLabel}</strong>
                <div className="rp-muted">
                  {policy.mfaRequired
                    ? platformCopy.security.mfaRequiredValue
                    : platformCopy.security.mfaOptionalValue}
                </div>
              </div>
              <span
                className="pl-switch-track"
                data-on={String(policy.mfaRequired)}
                role="switch"
                aria-checked={policy.mfaRequired}
                aria-readonly="true"
                aria-label={platformCopy.security.mfaLabel}
              >
                <span className="pl-switch-thumb" />
              </span>
            </div>

            <div className="pl-switch-row">
              <div>
                <strong>{platformServicesCopy.security.mfaRecommendTitle}</strong>
                <div className="rp-muted">{platformServicesCopy.security.mfaRecommendDesc}</div>
              </div>
              <span
                className="pl-switch-track"
                data-on="true"
                role="switch"
                aria-checked={true}
                aria-readonly="true"
                aria-label={platformServicesCopy.security.mfaRecommendTitle}
              >
                <span className="pl-switch-thumb" />
              </span>
            </div>

            <div className="pl-switch-row">
              <div>
                <strong>{platformCopy.security.minPasswordLabel}</strong>
                <div className="rp-muted">
                  {platformCopy.security.minPasswordValue(policy.minPasswordLength)} ·{' '}
                  {platformServicesCopy.security.minPasswordDesc}
                </div>
              </div>
              <span
                className="pl-switch-track"
                data-on="true"
                role="switch"
                aria-checked={true}
                aria-readonly="true"
                aria-label={platformCopy.security.minPasswordLabel}
              >
                <span className="pl-switch-thumb" />
              </span>
            </div>
          </div>

          <div className="feature-stack">
            <span className="rp-muted">{platformCopy.security.minPasswordLabel}</span>
            <div className="pls-readonly-select-display">
              <span>{platformCopy.security.minPasswordValue(policy.minPasswordLength)}</span>
              <ChevronDown size={15} strokeWidth={1.5} aria-hidden="true" />
            </div>
          </div>

          <div className="feature-stack">
            <span className="rp-muted">{platformServicesCopy.security.inviteExpiryLabel}</span>
            <div className="pls-readonly-select-display">
              <span>{platformServicesCopy.security.inviteExpiryValue}</span>
              <ChevronDown size={15} strokeWidth={1.5} aria-hidden="true" />
            </div>
          </div>
        </Panel>

        <Panel title={platformCopy.security.redactionPanelTitle}>
          <div className="feature-stack">
            <span className="rp-muted">{platformCopy.security.sessionTtlLabel}</span>
            <div className="pls-readonly-select-display">
              <span>{platformCopy.security.sessionTtlValue(policy.sessionTtlHours)}</span>
              <ChevronDown size={15} strokeWidth={1.5} aria-hidden="true" />
            </div>
          </div>

          <div className="feature-stack">
            <span className="rp-muted">{platformServicesCopy.security.lockoutCountLabel}</span>
            <div className="pls-readonly-select-display">
              <span>{policy.lockoutRule}</span>
              <ChevronDown size={15} strokeWidth={1.5} aria-hidden="true" />
            </div>
          </div>

          <div className="pl-switch-row">
            <div>
              <strong>{platformCopy.security.redactionLabel}</strong>
              <div className="rp-muted">
                {policy.auditRedactionActive
                  ? platformCopy.security.redactionActiveValue
                  : platformCopy.security.redactionInactiveValue}
              </div>
              <div className="rp-muted">{platformCopy.security.redactionNote}</div>
            </div>
            <span
              className="pl-switch-track"
              data-on={String(policy.auditRedactionActive)}
              role="switch"
              aria-checked={policy.auditRedactionActive}
              aria-readonly="true"
              aria-label={platformCopy.security.redactionLabel}
            >
              <span className="pl-switch-thumb" />
            </span>
          </div>

          <Notice tone="warning">
            <div className="feature-stack">
              <strong>{platformServicesCopy.security.alertSummaryTitle}</strong>
              <p>{platformServicesCopy.security.alertCountNote}</p>
              {policy.alerts.length ? (
                policy.alerts.map((alert) => (
                  <div key={alert.id} className="pls-spec-row">
                    <div>
                      <strong>{alert.accountName}</strong>
                      <div className="rp-muted">{alert.detail}</div>
                      <small className="rp-mono">{alert.time}</small>
                    </div>
                    <Status value={alert.status} />
                  </div>
                ))
              ) : (
                <p>{platformCopy.security.alertsEmpty}</p>
              )}
            </div>
          </Notice>

          <div className="pls-modal-footer">
            <Link className="feature-button" to={`${platform}/users`}>
              {platformCopy.security.usersLinkLabel}
            </Link>
          </div>
        </Panel>
      </div>
    </Page>
  )
}
