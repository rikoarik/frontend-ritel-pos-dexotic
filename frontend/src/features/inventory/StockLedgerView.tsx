import { useState } from 'react'
import { type InventoryData, type StockLedgerEntry } from '../../application/contracts'
import { commonCopy } from '../../copy/common'
import { inventoryCopy } from '../../copy/inventory'
import { Badge, Button, Notice, number, Page, Panel, Search, Select, Table, useFilter } from '../ui'
import { formatSigned } from './presentation'

export function StockLedgerView({ data }: Readonly<{ data: InventoryData }>) {
  const { query, setQuery, matches } = useFilter()
  const [typeFilter, setTypeFilter] = useState<'ALL' | StockLedgerEntry['type']>('ALL')

  const filtered = data.ledger.filter((entry) => {
    const queryOk = !query.trim() || matches(entry.productName, entry.sku, entry.referenceId, entry.actor, entry.note)
    const typeOk = typeFilter === 'ALL' || entry.type === typeFilter
    return queryOk && typeOk
  })

  return (
    <Page title={inventoryCopy.ledger.title} description={inventoryCopy.ledger.description}>
      <Notice tone="info">{inventoryCopy.ledger.auditNotice}</Notice>

      <Panel>
        <div className="inv-toolbar">
          <div className="inv-filter-group">
            <Search value={query} onChange={setQuery} label={inventoryCopy.ledger.searchPlaceholder} />
            <Select
              className="feature-input"
              aria-label={inventoryCopy.ledger.typeFilterAria}
              value={typeFilter}
              options={(Object.keys(inventoryCopy.ledgerTypes) as Array<'ALL' | StockLedgerEntry['type']>).map((key) => ({
                value: key,
                label: inventoryCopy.ledgerTypes[key],
              }))}
              onChange={(value) => setTypeFilter(value as 'ALL' | StockLedgerEntry['type'])}
            />
          </div>
          {(query.trim() || typeFilter !== 'ALL') && (
            <Button
              onClick={() => {
                setQuery('')
                setTypeFilter('ALL')
              }}
            >
              {commonCopy.actions.resetFilter}
            </Button>
          )}
        </div>

        <Table
          columns={inventoryCopy.ledger.columns}
          empty={inventoryCopy.ledger.empty}
          rows={filtered.map((entry) => ({
            id: entry.id,
            cells: [
              <span key="time">{entry.time}</span>,
              <div key="product" className="inv-product-meta">
                <strong>{entry.productName}</strong>
                <small className="rp-mono">{entry.sku}</small>
              </div>,
              <Badge key="type" tone="neutral">{inventoryCopy.ledgerTypes[entry.type]}</Badge>,
              <span key="delta" className="rp-mono">
                {inventoryCopy.ledger.deltaPair(formatSigned(entry.deltaPhysical), formatSigned(entry.deltaReserved))}
              </span>,
              <span key="after" className="rp-mono">
                {inventoryCopy.ledger.afterTriple(
                  number(entry.physicalAfter),
                  number(entry.reservedAfter),
                  number(entry.sellableAfter),
                )}
              </span>,
              <span key="ref" className="rp-mono">{entry.referenceId}</span>,
              <span key="actor">{entry.actor}</span>,
            ],
          }))}
        />

        <div className="inv-pagination">
          <span>{commonCopy.pagination.summary(filtered.length, data.ledger.length, inventoryCopy.ledger.entityLabel)}</span>
          <span>{commonCopy.pagination.pageOne}</span>
        </div>
      </Panel>
    </Page>
  )
}

