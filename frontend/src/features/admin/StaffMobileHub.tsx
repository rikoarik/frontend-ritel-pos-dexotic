import { ArrowRight, ClipboardList } from 'lucide-react'
import { Link } from 'react-router-dom'
import { adminCopy } from '../../copy/admin'
import './staff-mobile-hub.css'

export type StaffMobileLink = Readonly<{ label: string; to: string }>

export type StaffMobileSummary = Readonly<{
  customers?: number
  memberships?: number
  shiftId?: string | null
  paidTotal?: number
  incoming?: number
  ready?: number
}>

export function StaffMobileHub({
  storeName,
  roleLabel,
  links,
  isCashier = false,
  summary,
}: Readonly<{
  storeName: string
  roleLabel: string
  links: readonly StaffMobileLink[]
  isCashier?: boolean
  summary?: StaffMobileSummary
}>) {
  const visibleLinks = isCashier
    ? links.filter((link) => /(pos|pickup|history|shift)/i.test(link.to))
    : links.filter((link) => !/mobile-hub/.test(link.to))

  return (
    <section className="staff-mobile-hub" aria-labelledby="staff-mobile-hub-title">
      <header className="staff-mobile-hub__header">
        <span>{storeName}</span>
        <h1 id="staff-mobile-hub-title">{adminCopy.mobileHub.title}</h1>
        <p>{adminCopy.mobileHub.roleLabel(roleLabel)}</p>
      </header>
      {isCashier && <p className="staff-mobile-hub__boundary" role="note">{adminCopy.mobileHub.cashierBoundary}</p>}
      {!isCashier && (
        <section className="staff-mobile-hub__summary" aria-label={adminCopy.mobileHub.summaryTitle}>
          {summary?.incoming !== undefined && (
            <article className="staff-mobile-hub__summary-card">
              <h3>{adminCopy.mobileHub.summary.ordersTitle}</h3>
              <strong>{summary.incoming} pesanan</strong>
              <span>{adminCopy.mobileHub.summary.ordersDetail}</span>
            </article>
          )}
          {summary?.shiftId && (
            <article className="staff-mobile-hub__summary-card">
              <h3>{adminCopy.mobileHub.summary.shiftTitle}</h3>
              <strong>Shift #{summary.shiftId}</strong>
              <span>{summary.paidTotal !== undefined ? adminCopy.mobileHub.summary.shiftPaid(summary.paidTotal) : ''}</span>
            </article>
          )}
        </section>
      )}
      <section aria-label={adminCopy.mobileHub.quickTasks}>
        <h2>{adminCopy.mobileHub.quickTasks}</h2>
        {visibleLinks.length > 0 ? (
          <ul className="staff-mobile-hub__links">
            {visibleLinks.map((link) => (
              <li key={`${link.to}-${link.label}`}>
                <Link to={link.to} className="staff-mobile-hub__link">
                  <span className="staff-mobile-hub__icon"><ClipboardList size={18} aria-hidden="true" /></span>
                  <span>{link.label}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        ) : <p className="staff-mobile-hub__empty">{adminCopy.mobileHub.emptyLinks}</p>}
      </section>
    </section>
  )
}
