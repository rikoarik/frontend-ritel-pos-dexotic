import './crm.css'
import { Link } from 'react-router-dom'
import { type CrmData, type Customer, type WorkspaceScreenProps } from '../../application/contracts'
import { commonCopy, crmCopy } from '../../copy'
import { Badge, workspace } from '../ui'

export type CrmContext = WorkspaceScreenProps & { data: CrmData; refresh: () => void }

export const contact = (customer: Customer) => [customer.phone, customer.email, customer.addressLabel].filter(Boolean).join(' · ')

export const initials = (name: string) =>
  name
    .replace(/^(Bapak|Ibu|Mbak|Mas)\s+/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')

export const customerBadge = (customer: Customer) => (
  <Badge tone={customer.status === crmCopy.statuses.member ? 'success' : customer.status === crmCopy.statuses.review ? 'warning' : 'info'}>
    {customer.status}
  </Badge>
)

export const customerPath = (scopeId: string, id: string) => workspace(scopeId, `customers/${encodeURIComponent(id)}`)

export const memberPath = (scopeId: string, id: string) => workspace(scopeId, `members/${encodeURIComponent(id)}`)

export const requestPath = (scopeId: string, id: string) => workspace(scopeId, `members/requests/${encodeURIComponent(id)}`)

export const complaintPath = (scopeId: string, id: string) => workspace(scopeId, `complaints/${encodeURIComponent(id)}`)

export function Breadcrumb({ to, label, current }: Readonly<{ to: string; label: string; current: string }>) {
  return (
    <nav className="feature-breadcrumb" aria-label={crmCopy.breadcrumbAria}>
      <Link to={to}>{label}</Link>
      <span aria-hidden="true">›</span>
      <span aria-current="page">{current}</span>
    </nav>
  )
}

export function PaginationSummary({ shown, total, entity }: Readonly<{ shown: number; total: number; entity: string }>) {
  return (
    <div className="crm-pagination">
      <p className="feature-muted">{commonCopy.pagination.summary(shown, total, entity)}</p>
      <span className="crm-page-pill">{commonCopy.pagination.pageOne}</span>
    </div>
  )
}
