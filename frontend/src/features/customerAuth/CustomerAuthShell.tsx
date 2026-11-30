import type { ReactNode } from 'react'
import { ArrowLeft, Store } from 'lucide-react'
import { Link } from 'react-router-dom'
import { customerAuthCopy as copy } from '../../copy/customerAuth'
import './customerAuth.css'

export function CustomerAuthShell({
  title,
  description,
  storeName,
  storeSlug,
  children,
  footer,
}: Readonly<{
  title: string
  description?: string
  storeName: string
  storeSlug: string
  children: ReactNode
  footer?: ReactNode
}>) {
  return <main className="customer-auth-page">
    <div className="customer-auth-wrap">
      <header className="customer-auth-topbar">
        <Link className="customer-auth-brand" to={`/s/${storeSlug}`}>
          <span className="customer-auth-mark"><Store size={18} strokeWidth={1.6} aria-hidden="true" /></span>
          <span><strong>{storeName}</strong><small>{copy.storeTagline}</small></span>
        </Link>
        <Link className="customer-auth-back" to={`/s/${storeSlug}`}>
          <ArrowLeft size={15} strokeWidth={1.6} aria-hidden="true" />
          <span>{copy.backToStore}</span>
        </Link>
      </header>
      <section className="customer-auth-panel" aria-labelledby="customer-auth-title">
        <header>
          <h1 id="customer-auth-title">{title}</h1>
          {description && <p>{description}</p>}
        </header>
        {children}
      </section>
      {footer && <div className="customer-auth-footer">{footer}</div>}
      <p className="customer-auth-boundary">{copy.mockBoundary}</p>
    </div>
  </main>
}
