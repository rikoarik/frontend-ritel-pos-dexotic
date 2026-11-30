import { ArrowRight, ClipboardList } from 'lucide-react'
import { Link } from 'react-router-dom'
import { adminCopy } from '../../copy/admin'
import './staff-mobile-hub.css'

export type StaffMobileLink = Readonly<{ label: string; to: string }>

export function StaffMobileHub({
  storeName,
  roleLabel,
  links,
  isCashier = false,
}: Readonly<{
  storeName: string
  roleLabel: string
  links: readonly StaffMobileLink[]
  isCashier?: boolean
}>) {
  return (
    <section className="staff-mobile-hub" aria-labelledby="staff-mobile-hub-title">
      <header className="staff-mobile-hub__header">
        <span>{storeName}</span>
        <h1 id="staff-mobile-hub-title">{adminCopy.mobileHub.title}</h1>
        <p>{adminCopy.mobileHub.roleLabel(roleLabel)}</p>
      </header>
      {isCashier && <p className="staff-mobile-hub__boundary" role="note">{adminCopy.mobileHub.cashierBoundary}</p>}
      <section aria-label={adminCopy.mobileHub.quickTasks}>
        <h2>{adminCopy.mobileHub.quickTasks}</h2>
        {links.length > 0 ? (
          <ul className="staff-mobile-hub__links">
            {links.map((link) => (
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
