import { useEffect, useId, type ReactNode } from 'react'
import { type PlatformData } from '../../application/contracts'
import { commonCopy, platformCopy } from '../../copy'
import { platformCoreCopy } from '../../copy/platformCore'
import { Button } from '../../design'
import { useModalFocus } from '../../design/useModalFocus'
import { Badge, Metrics } from '../ui'
import { PlatformIcon } from './shell/PlatformIcon'
import './platform-core.css'

const SUCCESS_STATUSES = new Set<string>([
  commonCopy.statuses.active,
  commonCopy.statuses.normal,
  platformCopy.statuses.done,
  platformCopy.statuses.published,
  platformCopy.statuses.succeeded,
  'Terpenuhi',
  'Siap',
  'Berjalan',
  'Diizinkan',
  'MFA Aktif',
  'MFA Wajib',
  platformCoreCopy.account.mfaBadge,
  'Terisi',
  'Publik Aktif',
  'Selesai',
])

const INFO_STATUSES = new Set<string>([
  commonCopy.statuses.public,
  commonCopy.statuses.pilotLimited,
  platformCopy.statuses.scheduled,
  platformCopy.statuses.fallbackActive,
  'Pilot Aktif',
  'Pra-Draf',
  'Disarankan',
  'Min. 1 Aktif',
  'Tautan 72 Jam',
])

const DANGER_STATUSES = new Set<string>([
  commonCopy.statuses.suspended,
  commonCopy.statuses.expired,
  platformCopy.statuses.outage,
  platformCopy.statuses.tempLocked,
  'Terkunci',
  'Dilarang Keras',
])

const WARNING_STATUSES = new Set<string>([
  commonCopy.statuses.pendingInvite,
  commonCopy.statuses.degraded,
  commonCopy.statuses.monitoring,
  platformCopy.statuses.open,
  platformCopy.statuses.monitored,
  'Perlu Tinjau',
  'Belum Aktif',
  'Usulan Kebijakan',
  'Usulan Belum Aktif',
  'Usulan Kebijakan — Belum Aktif',
  'Opsional',
  'Langkah Berikutnya',
])

export function Status({ value, dot = true }: { value: string; dot?: boolean }) {
  const tone =
    SUCCESS_STATUSES.has(value) || value.endsWith('Siap Operasional')
      ? 'success'
      : INFO_STATUSES.has(value) || value.endsWith('Gerai') || value.endsWith('Kuota') || value.endsWith('Aktif')
        ? 'info'
        : DANGER_STATUSES.has(value) || value.startsWith('Terkunci')
          ? 'danger'
          : WARNING_STATUSES.has(value) ||
              value.startsWith(commonCopy.statuses.pendingPrefix) ||
              value.endsWith('Tiket') ||
              value.endsWith('perlu tindakan')
            ? 'warning'
            : 'neutral'

  return (
    <Badge tone={tone}>
      {dot ? (
        <span className="pl-dot-badge">
          <span className="pl-dot" aria-hidden="true" />
          {value}
        </span>
      ) : (
        value
      )}
    </Badge>
  )
}

export function BlockedButton({
  children,
  primary = false,
  variant,
}: {
  children: string
  primary?: boolean
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive'
}) {
  return (
    <Button
      disabled
      variant={variant ?? (primary ? 'primary' : 'secondary')}
      title={platformCopy.policyMessage}
    >
      {children}
    </Button>
  )
}

export function DataPair({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="feature-cluster">
      <dt className="rp-muted">{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}

export function SummaryMetrics({ data }: { data: PlatformData }) {
  const activeOrgs = data.organizations.filter((org) => org.status === commonCopy.statuses.active).length
  const waitingOrgs = data.organizations.filter((org) => org.status === commonCopy.statuses.waitingActivation).length
  const suspendedOrgs = data.organizations.filter((org) => org.status === commonCopy.statuses.suspended).length

  const publicStores = data.stores.filter((store) => store.publication === commonCopy.statuses.public).length
  const draftStores = data.stores.filter((store) => store.publication === commonCopy.statuses.draft).length
  const inactiveStores = data.stores.filter((store) => store.publication === commonCopy.statuses.inactive).length

  const accounts = data.core?.accounts
  const pendingInvites = accounts
    ? accounts.filter((account) => account.kind === 'invite').length
    : data.team.filter((member) => member.status === commonCopy.statuses.pendingInvite).length
  const expiredInvites = accounts
    ? accounts.filter((account) => account.status === commonCopy.statuses.expired).length
    : 0
  const lockedAccounts = accounts
    ? accounts.filter((account) => account.status === platformCopy.statuses.tempLocked).length
    : 0

  const aiService = data.serviceHealth.services.find((service) => service.id === 'srv-ai')

  return (
    <Metrics
      items={[
        {
          label: platformCopy.metrics.activeOrganizations,
          badge: (
            <span className="pl-metric-icon" aria-hidden="true">
              <PlatformIcon name="building" size={16} />
            </span>
          ),
          value: platformCopy.metrics.ofTotal(activeOrgs, data.organizations.length),
          detail: platformCoreCopy.overview.orgMetricDetail(waitingOrgs, suspendedOrgs),
        },
        {
          label: platformCopy.metrics.publicStores,
          badge: (
            <span className="pl-metric-icon" aria-hidden="true">
              <PlatformIcon name="store" size={16} />
            </span>
          ),
          value: platformCopy.metrics.ofTotal(publicStores, data.stores.length),
          detail: platformCoreCopy.overview.storeMetricDetail(draftStores, inactiveStores),
        },
        {
          label: platformCopy.metrics.invitesAndAccess,
          badge: (
            <span className="pl-metric-icon" aria-hidden="true">
              <PlatformIcon name="users" size={16} />
            </span>
          ),
          value: platformCopy.metrics.pendingCount(pendingInvites),
          detail: platformCoreCopy.overview.accessMetricDetail(expiredInvites, lockedAccounts),
        },
        {
          label: platformCoreCopy.overview.aiMetricLabel,
          badge: (
            <span className="pl-metric-icon" aria-hidden="true">
              <PlatformIcon name="chart-line" size={16} />
            </span>
          ),
          value: aiService?.status ?? commonCopy.statuses.degraded,
          detail: platformCoreCopy.overview.aiMetricDetail(
            data.aiConfig.primaryLatencyMs,
            data.supportTickets.length,
          ),
        },
      ]}
    />
  )
}

export function PaginationStrip({
  summary,
  page = 1,
  totalPages = 1,
  onPageChange,
}: {
  summary: string
  page?: number
  totalPages?: number
  onPageChange?: (nextPage: number) => void
}) {
  const pages = Array.from({ length: Math.max(1, totalPages) }, (_, index) => index + 1)
  return (
    <div className="pl-pagination">
      <span>{summary}</span>
      <nav className="pl-pagination-controls" aria-label={platformCoreCopy.pagination.navAria}>
        <button
          type="button"
          className="pl-page-btn"
          disabled={page <= 1}
          onClick={() => onPageChange?.(page - 1)}
        >
          {platformCoreCopy.pagination.previous}
        </button>
        {pages.map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            className="pl-page-btn"
            aria-label={platformCoreCopy.pagination.pageAria(pageNumber)}
            aria-current={pageNumber === page ? 'page' : undefined}
            onClick={() => onPageChange?.(pageNumber)}
          >
            {pageNumber}
          </button>
        ))}
        <button
          type="button"
          className="pl-page-btn"
          disabled={page >= pages.length}
          onClick={() => onPageChange?.(page + 1)}
        >
          {platformCoreCopy.pagination.next}
        </button>
      </nav>
    </div>
  )
}

export function PlatformDialog({
  open,
  title,
  badge,
  kind = 'dialog',
  onClose,
  children,
}: {
  open: boolean
  title: string
  badge?: ReactNode
  kind?: 'dialog' | 'drawer'
  onClose: () => void
  children: ReactNode
}) {
  const titleId = useId()
  const ref = useModalFocus<HTMLDialogElement>(onClose, open)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (open) {
      if (!node.hasAttribute('open')) {
        if (typeof node.showModal === 'function') node.showModal()
        else node.setAttribute('open', '')
      }
      return () => {
        if (typeof node.close === 'function') {
          if (node.hasAttribute('open')) node.close()
        } else {
          node.removeAttribute('open')
        }
      }
    }
    return undefined
  }, [open, ref])

  if (!open) return null

  return (
    <dialog
      ref={ref}
      className={kind === 'drawer' ? 'pl-drawer-right' : 'pl-dialog'}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="pl-modal-head">
        <div className="feature-cluster">
          <h2 id={titleId}>{title}</h2>
          {badge}
        </div>
        <button
          type="button"
          className="pl-dialog-close"
          aria-label={commonCopy.actions.close}
          onClick={onClose}
        >
          <PlatformIcon name="close" size={18} />
        </button>
      </div>
      {children}
    </dialog>
  )
}
