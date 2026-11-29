import { useId, useState } from 'react'
import { AlertTriangle, CheckCircle2, Clock, RefreshCw, X } from 'lucide-react'
import { type PlatformData } from '../../application/contracts'
import { commonCopy, platformCopy } from '../../copy'
import { platformServicesCopy } from '../../copy/platformServices'
import { Button } from '../../design'
import { useModalFocus } from '../../design/useModalFocus'
import { Badge, LinkButton, Notice, Page, Panel, Table, Timeline } from '../ui'
import { platform } from './navigation'
import { BlockedButton, Status } from './presentation'
import './platform-services.css'

export function Health({ data }: { data: PlatformData }) {
  const [showIncidentDetail, setShowIncidentDetail] = useState(false)
  const { activeIncident } = data.serviceHealth
  const aiService = data.serviceHealth.services.find((srv) => srv.id === 'srv-ai')
  const drawerHeadingId = useId()
  const drawerRef = useModalFocus<HTMLElement>(() => setShowIncidentDetail(false), showIncidentDetail)

  return (
    <Page
      title={platformCopy.health.title}
      description={platformCopy.health.description}
      actions={
        <>
          <LinkButton to={`${platform}/ai/config`}>{platformCopy.health.aiConfigLinkLabel}</LinkButton>
          <LinkButton to={`${platform}/announcements`}>{platformCopy.health.announcementsLinkLabel}</LinkButton>
        </>
      }
    >
      <div className="pls-health-banner">
        <CheckCircle2 size={20} strokeWidth={1.5} aria-hidden="true" />
        <div className="pls-health-banner-body">
          <strong>
            {platformServicesCopy.health.bannerTitle('')}
            <span className="rp-numeric">{data.serviceHealth.uptimeSummary}</span>
          </strong>
          <p>
            {platformServicesCopy.health.bannerDetail(
              activeIncident.affectedService,
              aiService?.latencyLabel ?? '',
              aiService?.status ?? '',
            )}
          </p>
        </div>
      </div>

      <Panel title={platformCopy.health.servicesPanelTitle}>
        <Table
          columns={platformServicesCopy.health.servicesColumns}
          rows={data.serviceHealth.services.map((service) => ({
            id: service.id,
            cells: [
              <div>
                <strong>{service.name}</strong>
                {platformServicesCopy.health.serviceDescriptions[service.id] && (
                  <div className="rp-muted">{platformServicesCopy.health.serviceDescriptions[service.id]}</div>
                )}
              </div>,
              <Status value={service.status} />,
              <span className="rp-mono">{service.latencyLabel}</span>,
              <span className="rp-mono">{service.uptimeLabel}</span>,
              service.id === 'srv-ai' ? (
                <LinkButton to={`${platform}/ai/config`}>{platformServicesCopy.health.checkAiAction}</LinkButton>
              ) : service.id === 'srv-audit' ? (
                <LinkButton to={`${platform}/audit`}>{platformServicesCopy.health.viewAuditAction}</LinkButton>
              ) : (
                <Badge tone="neutral">{platformServicesCopy.health.readOnlyStatusLabel}</Badge>
              ),
            ],
          }))}
        />
      </Panel>

      <Panel>
        <div className="pls-incident-card">
          <div className="feature-stack">
            <div className="feature-toolbar">
              <AlertTriangle size={18} strokeWidth={1.5} aria-hidden="true" />
              <h2>
                {platformCopy.health.incidentPanelTitle} · <span className="rp-mono">{activeIncident.id}</span>
              </h2>
              <Status value={activeIncident.status} />
            </div>
            <div>
              <strong>{activeIncident.title}</strong>
              <div className="rp-muted">
                {platformCopy.health.affectedServiceLabel}: {activeIncident.affectedService} ·{' '}
                {platformCopy.health.severityLabel}: {activeIncident.severity}
              </div>
            </div>
          </div>

          <div className="feature-toolbar">
            {activeIncident.failoverVerified && (
              <Badge tone="success">{platformServicesCopy.health.recoveryReadyBadge}</Badge>
            )}
            <Button
              variant="primary"
              aria-expanded={showIncidentDetail}
              onClick={() => setShowIncidentDetail((prev) => !prev)}
            >
              {showIncidentDetail ? platformCopy.health.closeIncidentAction : platformCopy.health.manageIncidentAction}
            </Button>
          </div>
        </div>
      </Panel>

      {showIncidentDetail && (
        <div
          className="pls-overlay pls-overlay--drawer"
          onClick={(event) => {
            if (event.target === event.currentTarget) setShowIncidentDetail(false)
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
                <div className="feature-toolbar">
                  <h2 id={drawerHeadingId}>{platformServicesCopy.health.drawerTitle(activeIncident.id)}</h2>
                  <Status value={activeIncident.status} />
                </div>
                <p className="rp-muted">{activeIncident.title}</p>
              </div>
              <Button
                variant="ghost"
                aria-label={platformServicesCopy.shared.closeModalAria}
                onClick={() => setShowIncidentDetail(false)}
              >
                <X size={16} strokeWidth={1.5} aria-hidden="true" />
              </Button>
            </div>

            <div className="pls-bordered-card">
              <strong>{platformServicesCopy.health.drawerAffectedHeading}</strong>
              <div className="pls-spec-row">
                <div>
                  <strong>{activeIncident.affectedService}</strong>
                  <div className="rp-muted">{activeIncident.severity}</div>
                </div>
                <Status value={aiService?.status ?? commonCopy.statuses.degraded} />
              </div>
              <div className="pls-spec-row">
                <div>
                  <strong>{platformServicesCopy.health.drawerPosTitle}</strong>
                  <div className="rp-muted">{platformServicesCopy.health.drawerPosDesc}</div>
                </div>
                <Badge tone="success">{platformServicesCopy.health.drawerPosStatus}</Badge>
              </div>
            </div>

            <div className="pls-bordered-card">
              <strong>{platformServicesCopy.health.drawerFallbackHeading}</strong>
              <div className="pls-spec-row">
                <div className="feature-toolbar">
                  <RefreshCw size={15} strokeWidth={1.5} aria-hidden="true" />
                  <div>
                    <strong>{platformServicesCopy.health.drawerFallbackTitle}</strong>
                    <div className="rp-muted">
                      {activeIncident.failoverVerified
                        ? platformCopy.health.failoverVerified
                        : platformCopy.health.failoverPending}
                    </div>
                  </div>
                </div>
                <Badge tone={activeIncident.failoverVerified ? 'success' : 'warning'}>
                  {activeIncident.failoverVerified
                    ? platformServicesCopy.aiConfig.drawerVerifiedBadge
                    : platformCopy.health.failoverPending}
                </Badge>
              </div>
            </div>

            <div className="pls-bordered-card">
              <div className="feature-toolbar">
                <Clock size={15} strokeWidth={1.5} aria-hidden="true" />
                <strong>{platformCopy.health.timelineHeading}</strong>
              </div>
              <Timeline items={activeIncident.timeline} />
            </div>

            <Notice tone="warning">{platformCopy.health.incidentPolicyNotice}</Notice>

            <div className="pls-modal-footer">
              <Button variant="secondary" onClick={() => setShowIncidentDetail(false)}>
                {commonCopy.actions.close}
              </Button>
              <BlockedButton primary>{platformCopy.health.resolveIncidentAction}</BlockedButton>
            </div>
          </section>
        </div>
      )}
    </Page>
  )
}
