import { Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { type InventoryData } from '../../application/contracts'
import { commonCopy } from '../../copy/common'
import { inventoryCopy } from '../../copy/inventory'
import { Badge, Button, Notice, Page, Panel, Table, number, workspace } from '../ui'
import { StockStatusBadge, formatSigned, iconProps } from './presentation'

export function LowStockAlerts({ data, storeId }: Readonly<{ data: InventoryData; storeId: string }>) {
  const to = (route: string) => workspace(storeId, route)
  const lowStockProducts = data.products.filter((product) => product.sellable <= product.minStock)

  return (
    <Page title={inventoryCopy.lowStock.title} description={inventoryCopy.lowStock.description}>
      <Notice tone="warning">{inventoryCopy.lowStock.ruleNotice}</Notice>

      <Panel>
        <Table
          columns={inventoryCopy.lowStock.columns}
          empty={inventoryCopy.lowStock.empty}
          rows={lowStockProducts.map((product) => {
            const delta = product.sellable - product.minStock
            return {
              id: product.id,
              cells: [
                <div key="product" className="inv-product-meta">
                  <strong>{product.name}</strong>
                  <small className="rp-mono">{product.sku}</small>
                </div>,
                <strong key="sellable" className="rp-numeric">
                  {inventoryCopy.directory.qtyUnit(number(product.sellable), product.unit)}
                </strong>,
                <span key="min" className="rp-numeric">
                  {inventoryCopy.directory.qtyUnit(number(product.minStock), product.unit)}
                </span>,
                <span key="delta" className="rp-mono inv-shortage">
                  {inventoryCopy.directory.qtyUnit(formatSigned(delta), product.unit)}
                </span>,
                <StockStatusBadge key="status" product={product} />,
                <Link key="action" to={to(`inventory/${product.id}`)}>
                  {inventoryCopy.lowStock.detailAction}
                </Link>,
              ],
            }
          })}
        />

        <div className="inv-pagination">
          <span>
            {commonCopy.pagination.summary(
              lowStockProducts.length,
              lowStockProducts.length,
              inventoryCopy.lowStock.entityLabel,
            )}
          </span>
          <span>{commonCopy.pagination.pageOne}</span>
        </div>
      </Panel>

      <section className="feature-panel inv-handoff-panel">
        <header className="feature-panel-head">
          <div>
            <h2>{inventoryCopy.lowStock.handoffTitle}</h2>
            <p>{inventoryCopy.lowStock.handoffDescription}</p>
          </div>
          <Badge tone="info">{inventoryCopy.lowStock.handoffBadge}</Badge>
        </header>
        <div className="inv-row-actions">
          <Button disabled>
            <Truck {...iconProps} />
            {inventoryCopy.lowStock.handoffButton}
          </Button>
        </div>
      </section>
    </Page>
  )
}

