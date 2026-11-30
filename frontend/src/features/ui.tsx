import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { commonCopy } from '../copy'
import { Button as DesignButton, ErrorState, FormField, Select, StatusBadge, Toast } from '../design'
import type { FeedbackTone, SelectOption } from '../design'
import './features.css'

export { ErrorState, FormField, Select, Toast }
export type { FeedbackTone, SelectOption }

const integer = new Intl.NumberFormat('id-ID')
export const number = (value: number) => integer.format(value)
export const rupiah = (value: number) => `Rp ${number(value)}`
export const workspace = (storeId: string, route: string) => `/workspace/${encodeURIComponent(storeId)}/${route}`

export function Page({ title, description, actions, children }: Readonly<{ title: string; description?: string; actions?: ReactNode; children: ReactNode }>) {
  return <div className="feature-page">
    <header className="feature-heading">
      <div><h1>{title}</h1>{description && <p>{description}</p>}</div>
      {actions && <div className="feature-actions">{actions}</div>}
    </header>
    {children}
  </div>
}

export function Panel({ title, description, actions, children }: Readonly<{ title?: string; description?: string; actions?: ReactNode; children: ReactNode }>) {
  return <section className="feature-panel">
    {(title || actions) && <header className="feature-panel-head">
      <div>{title && <h2>{title}</h2>}{description && <p>{description}</p>}</div>
      {actions}
    </header>}
    {children}
  </section>
}

export function Notice({ children, tone = 'info' }: Readonly<{ children: ReactNode; tone?: 'info' | 'success' | 'warning' | 'error' }>) {
  return <div className={`feature-notice feature-notice--${tone}`} role={tone === 'error' ? 'alert' : tone === 'success' ? 'status' : undefined}>{children}</div>
}

export function Badge({ children, tone = 'neutral' }: Readonly<{ children: ReactNode; tone?: 'neutral' | 'success' | 'warning' | 'info' | 'danger' }>) {
  return <StatusBadge tone={tone}>{children}</StatusBadge>
}

export function Metrics({ items }: Readonly<{ items: readonly { label: string; value: ReactNode; detail?: ReactNode; badge?: ReactNode }[] }>) {
  return <dl className="feature-metrics">{items.map(({ label, value, detail, badge }) =>
    <div className="feature-metric" key={label}>
      <dt>{label} {badge}</dt><dd>{value}</dd>{detail && <dd className="feature-metric-detail">{detail}</dd>}
    </div>)}</dl>
}

export function Pagination({ page = 1, pageCount = 3 }: Readonly<{ page?: number; pageCount?: number }>) {
  return (
    <div className="feature-pagination">
      <Button disabled={page <= 1}>{commonCopy.actions.previousPage}</Button>
      <span aria-current="page">{page}</span>
      <Button disabled={page >= pageCount}>{commonCopy.actions.nextPage}</Button>
    </div>
  )
}

export function LinkButton({ to, children, primary = false }: Readonly<{ to: string; children: ReactNode; primary?: boolean }>) {
  return <Link className={`feature-button ${primary ? 'feature-button--primary' : ''}`} to={to}>{children}</Link>
}

export function Button({
  children, onClick, disabled, loading, primary, variant, type = 'button', title, 'aria-label': ariaLabel,
}: Readonly<{
  children: ReactNode
  onClick?: () => void
  disabled?: boolean
  loading?: boolean
  primary?: boolean
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive'
  type?: 'button' | 'submit'
  title?: string
  'aria-label'?: string
}>) {
  const resolvedVariant = variant ?? (primary ? 'primary' : 'secondary')
  return <DesignButton aria-label={ariaLabel} type={type} className={`feature-button ${resolvedVariant === 'primary' ? 'feature-button--primary' : ''}`} variant={resolvedVariant} onClick={onClick} disabled={disabled} loading={loading} title={title}>{children}</DesignButton>
}

export function Table({ columns, rows, empty = commonCopy.empty.data }: Readonly<{ columns: readonly string[]; rows: readonly { id: string; cells: readonly ReactNode[] }[]; empty?: string }>) {
  if (!rows.length) return <p className="feature-empty">{empty}</p>
  return <div className="feature-table-wrap"><table className="feature-table" role="table">
    <thead role="rowgroup"><tr role="row">{columns.map(column => <th scope="col" role="columnheader" key={column}>{column}</th>)}</tr></thead>
    <tbody role="rowgroup">{rows.map(row => <tr key={row.id} role="row">{row.cells.map((cell, index) =>
      <td key={columns[index]} role="cell" data-label={columns[index]}>{cell}</td>,
    )}</tr>)}</tbody>
  </table></div>
}

export function Tabs({ items, selected, onSelect, label }: Readonly<{ items: readonly string[]; selected: string; onSelect: (value: string) => void; label: string }>) {
  return <div className="feature-tabs" role="group" aria-label={label}>{items.map(item =>
    <button type="button" key={item} aria-pressed={item === selected} onClick={() => onSelect(item)}>{item}</button>,
  )}</div>
}

export function Search({ value, onChange, label }: Readonly<{ value: string; onChange: (value: string) => void; label: string }>) {
  return <input className="feature-input feature-search" aria-label={label} placeholder={label} type="search" value={value} onChange={e => onChange(e.currentTarget.value)} />
}

export function Timeline({ items, empty }: Readonly<{ items: readonly { id: string; title: ReactNode; description: ReactNode; time?: string }[]; empty?: string }>) {
  return items.length ? <ol className="feature-timeline">{items.map(item =>
    <li key={item.id}>{item.time && <small>{item.time}</small>}<strong>{item.title}</strong><p>{item.description}</p></li>,
  )}</ol> : <p className="feature-empty">{empty || commonCopy.empty.activity}</p>
}

export function useFilter(initial = '') {
  const [query, setQuery] = useState(initial)
  return { query, setQuery, matches: (...fields: readonly string[]) => {
    const term = query.trim().toLocaleLowerCase('id')
    return fields.some(field => field.toLocaleLowerCase('id').includes(term))
  } }
}

export function Missing({ back, label }: Readonly<{ back: string; label: string }>) {
  return <Page title={commonCopy.empty.missingTitle}><Notice>{commonCopy.empty.missingNotice}</Notice><div><LinkButton to={back}>{label}</LinkButton></div></Page>
}
