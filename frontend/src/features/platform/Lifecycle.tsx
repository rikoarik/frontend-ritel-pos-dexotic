import { useState } from 'react'
import { type Organization, type PlatformData } from '../../application/contracts'
import { commonCopy, platformCopy } from '../../copy'
import { platformCoreCopy } from '../../copy/platformCore'
import { Button } from '../../design'
import { Badge, Notice, Page, Panel, Table } from '../ui'
import { Breadcrumb, orgPath } from './navigation'
import { BlockedButton, PlatformDialog, Status } from './presentation'

export function Lifecycle({ organization, data }: { organization: Organization; data: PlatformData }) {
  const [archiveOpen, setArchiveOpen] = useState(false)
  const [confirmCode, setConfirmCode] = useState('')
  const [archiveReason, setArchiveReason] = useState('')

  const currentStageIndex =
    organization.status === commonCopy.statuses.active
      ? 2
      : organization.status === commonCopy.statuses.waitingActivation
        ? 1
        : organization.status === commonCopy.statuses.suspended
          ? 3
          : 0

  const history = data.core?.lifecycleHistory[organization.id] ?? []
  const coreOrg = data.core?.organizations[organization.id]
  const adminCount = data.core
    ? data.core.accounts.filter((acc) => acc.organizationId === organization.id && acc.kind === 'admin').length
    : data.team.filter((member) =>
        member.storeIds.some((storeId) => organization.stores.some((store) => store.id === storeId)),
      ).length
  const codeMatches = confirmCode.trim() === organization.code

  return (
    <Page
      title={platformCopy.lifecycle.title}
      description={`${organization.name} · ${organization.code}`}
      actions={
        <>
          <Status value={organization.status} />
          <Status value={platformCoreCopy.lifecycle.proposalTag} dot={false} />
          <BlockedButton>{platformCopy.lifecycle.changeStatus}</BlockedButton>
          <Button onClick={() => setArchiveOpen(true)}>{platformCopy.lifecycle.requestArchive}</Button>
        </>
      }
    >
      <Breadcrumb
        to={orgPath(organization.id)}
        back={organization.name}
        current={platformCopy.lifecycle.breadcrumbCurrent}
      />

      <Panel
        title={platformCopy.lifecycle.statusPanelTitle}
        actions={
          <span className="rp-muted">
            {platformCoreCopy.lifecycle.lastTransition(
              coreOrg?.updatedAt ?? platformCoreCopy.organizations.fallbackUpdated,
            )}
          </span>
        }
      >
        <ol className="pl-stepper" aria-label={platformCopy.lifecycle.stepperAria}>
          {platformCopy.lifecycle.stages.map((stage, index) => {
            const isCurrent = index === currentStageIndex
            const isProposal = index === platformCopy.lifecycle.stages.length - 1
            const isSuspended = isCurrent && organization.status === commonCopy.statuses.suspended
            const badgeLabel = isProposal
              ? platformCopy.lifecycle.stageProposalBadge
              : isCurrent
                ? platformCopy.lifecycle.stageCurrentBadge
                : index < currentStageIndex
                  ? platformCopy.lifecycle.stageCompletedBadge
                  : platformCopy.lifecycle.stageUpcomingBadge
            const badgeTone = isSuspended
              ? 'danger'
              : isProposal
                ? 'neutral'
                : isCurrent
                  ? 'info'
                  : index < currentStageIndex
                    ? 'success'
                    : 'neutral'

            return (
              <li
                key={stage.id}
                className={`pl-step ${isCurrent ? 'pl-step--current' : ''} ${isSuspended ? 'pl-step--suspended' : ''}`}
                aria-current={isCurrent ? 'step' : undefined}
              >
                <span className="pl-step-title">
                  {platformCopy.lifecycle.stageNumberLabel(index + 1, stage.label)}
                </span>
                <span className="pl-step-meta">{stage.detail}</span>
                <div>
                  <Badge tone={badgeTone}>{badgeLabel}</Badge>
                </div>
              </li>
            )
          })}
        </ol>
      </Panel>

      <Notice tone="warning">
        <strong>{platformCopy.lifecycle.impactSummaryLabel}</strong>
        <p>{platformCopy.lifecycle.impactSummaryText}</p>
        <p>{platformCopy.lifecycle.unavailableNotice}</p>
      </Notice>

      <div className="pl-split-wide">
        <Panel
          title={platformCopy.lifecycle.historyPanelTitle}
          actions={<Badge tone="neutral">{platformCoreCopy.lifecycle.historyAuditBadge}</Badge>}
        >
          <Table
            columns={platformCoreCopy.lifecycle.historyColumns}
            rows={history.map((item) => ({
              id: `${item.time}-${item.transition}`,
              cells: [
                <span className="rp-mono">{item.time}</span>,
                <strong>{item.transition}</strong>,
                item.reason,
              ],
            }))}
            empty={platformCopy.lifecycle.historyEmpty}
          />
        </Panel>
        <div className="feature-stack">
          <Panel title={platformCoreCopy.lifecycle.resourceTitle}>
            <dl className="pl-kv-list">
              <div className="pl-kv-row">
                <dt>{platformCoreCopy.lifecycle.storeLimitLabel}</dt>
                <dd>{platformCoreCopy.lifecycle.storeLimitValue(organization.stores.length)}</dd>
              </div>
              <div className="pl-kv-row">
                <dt>{platformCoreCopy.lifecycle.adminCountLabel}</dt>
                <dd>{platformCopy.orgDetail.adminCount(adminCount)}</dd>
              </div>
              <div className="pl-kv-row">
                <dt>{platformCoreCopy.lifecycle.dailyAiLabel}</dt>
                <dd>{platformCoreCopy.lifecycle.dailyAiValue}</dd>
              </div>
              <div className="pl-kv-row">
                <dt>{platformCoreCopy.lifecycle.subscriptionLabel}</dt>
                <dd>{platformCoreCopy.lifecycle.subscriptionValue}</dd>
              </div>
            </dl>
          </Panel>
          <Notice tone="info">
            <strong>{platformCoreCopy.lifecycle.archivePolicyTitle}</strong>
            <p>{platformCopy.lifecycle.retentionNote(data.globalSettings.auditRetentionYears)}</p>
          </Notice>
        </div>
      </div>

      <PlatformDialog
        open={archiveOpen}
        title={platformCoreCopy.lifecycle.archiveDialog.title(organization.name)}
        badge={<Status value={platformCoreCopy.lifecycle.proposalTag} dot={false} />}
        onClose={() => setArchiveOpen(false)}
      >
        <div className="pl-dialog-form">
          <p>{platformCoreCopy.lifecycle.archiveDialog.description}</p>
          <label className="rp-field">
            {platformCoreCopy.lifecycle.archiveDialog.codeLabel}
            <input
              className="rp-mono"
              placeholder={organization.code}
              value={confirmCode}
              onChange={(event) => setConfirmCode(event.currentTarget.value)}
            />
            <small className="rp-muted">
              {codeMatches
                ? platformCoreCopy.lifecycle.archiveDialog.codeMatched
                : platformCoreCopy.lifecycle.archiveDialog.codeHint}
            </small>
          </label>
          <label className="rp-field">
            {platformCoreCopy.lifecycle.archiveDialog.reasonLabel}
            <textarea
              rows={2}
              placeholder={platformCoreCopy.lifecycle.archiveDialog.reasonPlaceholder}
              value={archiveReason}
              onChange={(event) => setArchiveReason(event.currentTarget.value)}
            />
          </label>
          <Notice tone="warning">{platformCopy.lifecycle.unavailableNotice}</Notice>
          <div className="pl-dialog-actions">
            <Button onClick={() => setArchiveOpen(false)}>{commonCopy.actions.cancel}</Button>
            <BlockedButton variant="destructive">
              {platformCoreCopy.lifecycle.archiveDialog.confirmAction}
            </BlockedButton>
          </div>
        </div>
      </PlatformDialog>
    </Page>
  )
}
