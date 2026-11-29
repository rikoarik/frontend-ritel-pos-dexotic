import { AlertTriangle, ArrowLeftRight, ClipboardCheck, ShieldAlert } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { type InventoryData } from '../../application/contracts'
import { commonCopy } from '../../copy/common'
import { inventoryCopy } from '../../copy/inventory'
import { Button, LinkButton, Notice, number, Page, Panel, Search, Table, useFilter, workspace } from '../ui'
import { iconProps, StockStatusBadge } from './presentation'

export function InventoryBalances({
  data,
  storeId,
  onOpenAdjust,
}: Readonly<{
  data: InventoryData
  storeId: string
  onOpenAdjust: (productId?: string) => void
}>) {
  const { query, setQuery, matches } = useFilter()
  const [chip, setChip] = useState<'all' | 'low' | 'reserved' | 'damaged'>('all')
  const to = (route: string) => workspace(storeId, route)

  const filtered = data.products.filter((product) => {
    const queryOk = !query.trim() || matches(product.name, product.sku, product.category)
    const chipOk =
      chip === 'all' ||
      (chip === 'low' && product.sellable <= product.minStock) ||
      (chip === 'reserved' && product.reserved > 0) ||
      (chip === 'damaged' && product.damaged > 0)
    return queryOk && chipOk
  })

  const chips = [
    { key: 'all', label: inventoryCopy.balances.filterAll },
    { key: 'low', label: inventoryCopy.balances.filterLowStock },
    { key: 'reserved', label: inventoryCopy.balances.filterReserved },
    { key: 'damaged', label: inventoryCopy.balances.filterDamaged },
  ] as const

  return (
    <Page
      title={inventoryCopy.balances.title}
      description={inventoryCopy.balances.description}
      actions={
        <>
          <LinkButton to={to('inventory/low-stock')}>
            <AlertTriangle {...iconProps} />
            {inventoryCopy.balances.lowStockAction(number(data.summary.lowStockCount))}
          </LinkButton>
          <LinkButton to={to('inventory/damaged')}>
            <ShieldAlert {...iconProps} />
            {inventoryCopy.balances.damagedAction(number(data.damagedRecords.length))}
          </LinkButton>
          <Button onClick={() => onOpenAdjust()}>
            <ArrowLeftRight {...iconProps} />
            {inventoryCopy.balances.adjustAction}
          </Button>
          <LinkButton to={to('inventory/stocktakes/new')} primary>
            <ClipboardCheck {...iconProps} />
            {inventoryCopy.balances.startStocktakeAction}
          </LinkButton>
        </>
      }
    >
      <Notice tone="info">
        <strong>{inventoryCopy.balances.formulaTitle}:</strong>{' '}
        <span className="rp-mono">{inventoryCopy.balances.formulaText}</span>
        <br />
        {inventoryCopy.balances.formulaSubtext}
      </Notice>

      <Panel>
        <div className="inv-toolbar">
          <div className="inv-chips" role="group" aria-label={inventoryCopy.balances.filterAria}>
            {chips.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                className="inv-chip"
                aria-pressed={chip === key}
                onClick={() => setChip(key)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="inv-filter-group">
            <Search value={query} onChange={setQuery} label={inventoryCopy.balances.searchPlaceholder} />
            {(query.trim() || chip !== 'all') && (
              <Button
                onClick={() => {
                  setQuery('')
                  setChip('all')
                }}
              >
                {commonCopy.actions.resetFilter}
              </Button>
            )}
          </div>
        </div>

        <Table
          columns={inventoryCopy.balances.columns}
          empty={inventoryCopy.balances.empty}
          rows={filtered.map((product) => ({
            id: product.id,
            cells: [
              <div key="product" className="inv-product-meta">
                <strong>{product.name}</strong>
                <small className="rp-mono">{product.sku}</small>
              </div>,
              <span key="physical" className="rp-numeric">
                {inventoryCopy.directory.qtyUnit(number(product.physical), product.unit)}
              </span>,
              <span key="reserved" className="rp-numeric">
                {inventoryCopy.directory.qtyUnit(number(product.reserved), product.unit)}
              </span>,
              <strong key="sellable" className="rp-numeric">
                {inventoryCopy.directory.qtyUnit(number(product.sellable), product.unit)}
              </strong>,
              <span key="damaged" className="rp-numeric">
                {inventoryCopy.directory.qtyUnit(number(product.damaged), product.unit)}
              </span>,
              <span key="min" className="rp-numeric">
                {inventoryCopy.directory.qtyUnit(number(product.minStock), product.unit)}
              </span>,
              <StockStatusBadge key="status" product={product} />,
              <Link key="action" to={to(`inventory/${product.id}`)}>
                {commonCopy.actions.detail}
              </Link>,
            ],
          }))}
        />

        <div className="inv-pagination">
          <span>{commonCopy.pagination.summary(filtered.length, data.products.length, inventoryCopy.balances.entityLabel)}</span>
          <span>{commonCopy.pagination.pageOne}</span>
        </div>
      </Panel>
    </Page>
  )
}

