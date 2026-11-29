import { Search, ArrowRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { StaffRole } from '../../application/contracts/identity'
import type { RetailProduct } from '../../application/contracts/retail'
import { inventoryCopy } from '../../copy/inventory'
import './staff-mobile-stock-lookup.css'

export type StockLookupItem = Pick<RetailProduct, 'id' | 'sku' | 'barcode' | 'name' | 'unit' | 'physical' | 'reserved' | 'sellable' | 'damaged'>
type StockLookupLink = Readonly<{ label: string; to: string }>

export function projectStockLookupItems(role: StaffRole, products: readonly RetailProduct[] | null): readonly StockLookupItem[] | null {
  if ((role !== 'admin' && role !== 'operations') || products === null) return null
  return products.map(({ id, sku, barcode, name, unit, physical, reserved, sellable, damaged }) => ({ id, sku, barcode, name, unit, physical, reserved, sellable, damaged }))
}

export function StaffMobileStockLookup({
  role,
  products,
  quickLinks = [],
}: Readonly<{
  role: StaffRole
  /** null means the caller could not obtain an authorized inventory response. */
  products: readonly StockLookupItem[] | null
  /** Only routes granted by the caller may be rendered as actions. */
  quickLinks?: readonly StockLookupLink[]
}>) {
  const [query, setQuery] = useState('')
  const authorizedProducts = role === 'admin' || role === 'operations' ? products : null
  const results = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('id')
    if (!term) return authorizedProducts ?? []
    return (authorizedProducts ?? []).filter((item) => `${item.name} ${item.sku} ${item.barcode}`.toLocaleLowerCase('id').includes(term))
  }, [authorizedProducts, query])

  return (
    <main className="staff-stock-lookup" aria-labelledby="staff-stock-lookup-title">
      <header>
        <h1 id="staff-stock-lookup-title">{inventoryCopy.mobileLookup.title}</h1>
        <p>{inventoryCopy.mobileLookup.description}</p>
      </header>
      <label className="staff-stock-lookup__search rp-input-shell">
        <Search size={18} aria-hidden="true" />
        <span className="staff-stock-lookup__sr">{inventoryCopy.mobileLookup.searchLabel}</span>
        <input type="search" aria-label={inventoryCopy.mobileLookup.searchLabel} placeholder={inventoryCopy.mobileLookup.searchPlaceholder} value={query} onChange={(event) => setQuery(event.currentTarget.value)} />
      </label>
      {authorizedProducts === null ? <p role="status" className="staff-stock-lookup__state">{inventoryCopy.mobileLookup.unavailable}</p> : results.length ? (
        <ul className="staff-stock-lookup__results" aria-label={inventoryCopy.mobileLookup.bucketsLabel}>
          {results.map((item) => (
            <li key={item.id} className="staff-stock-lookup__card">
              <header><div><h2>{item.name}</h2><p>{item.sku} · {item.barcode}</p></div><span>{item.unit}</span></header>
              <dl>
                <div><dt>{inventoryCopy.mobileLookup.physical}</dt><dd>{item.physical} {item.unit}</dd></div>
                <div><dt>{inventoryCopy.mobileLookup.reserved}</dt><dd>{item.reserved} {item.unit}</dd></div>
                <div><dt>{inventoryCopy.mobileLookup.sellable}</dt><dd>{item.sellable} {item.unit}</dd></div>
                <div><dt>{inventoryCopy.mobileLookup.damaged}</dt><dd>{item.damaged} {item.unit}</dd></div>
              </dl>
            </li>
          ))}
        </ul>
      ) : <p role="status" className="staff-stock-lookup__state">{inventoryCopy.mobileLookup.empty}</p>}
      {quickLinks.length > 0 && <nav className="staff-stock-lookup__actions" aria-label={inventoryCopy.mobileLookup.quickActions}>
        {quickLinks.map((link) => <Link key={`${link.to}-${link.label}`} to={link.to}>{link.label}<ArrowRight size={15} aria-hidden="true" /></Link>)}
      </nav>}
    </main>
  )
}
