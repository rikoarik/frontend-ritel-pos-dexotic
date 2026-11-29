import { Link } from 'react-router-dom'
import { type InventoryData } from '../../application/contracts'
import { commonCopy } from '../../copy/common'
import { inventoryCopy } from '../../copy/inventory'
import { Badge, LinkButton, Metrics, Missing, number, Page, Panel, rupiah, Table, workspace } from '../ui'
import { formatSigned, StockStatusBadge } from './presentation'

export function BalanceDetail({ data, productId, storeId }: Readonly<{ data: InventoryData; productId: string; storeId: string }>) {
  const to = (route: string) => workspace(storeId, route)
  const product = data.products.find((p) => p.id === productId)
  if (!product) {
    return <Missing back={to('inventory')} label={commonCopy.actions.backToList} />
  }

  const activeReservations = data.activeOrders
    .map((order) => {
      const line = order.items.find((item) => item.productId === product.id)
      return line ? { order, line } : null
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null)

  const productLedger = data.ledger.filter((entry) => entry.productId === product.id)

  return (
    <Page
      title={inventoryCopy.balanceDetail.title(product.name)}
      description={inventoryCopy.balanceDetail.description(product.sku, product.category)}
      actions={<StockStatusBadge product={product} />}
    >
      <div className="feature-breadcrumb">
        <Link to={to('inventory')}>{inventoryCopy.balanceDetail.breadcrumbBack}</Link>
        <span aria-hidden="true">›</span>
        <span className="rp-mono">{product.sku}</span>
      </div>

      <Metrics
        items={[
          {
            label: inventoryCopy.balanceDetail.metricPhysical,
            value: inventoryCopy.directory.qtyUnit(number(product.physical), product.unit),
          },
          {
            label: inventoryCopy.balanceDetail.metricReserved,
            value: inventoryCopy.directory.qtyUnit(number(product.reserved), product.unit),
          },
          {
            label: inventoryCopy.balanceDetail.metricSellable,
            value: inventoryCopy.directory.qtyUnit(number(product.sellable), product.unit),
          },
          {
            label: inventoryCopy.balanceDetail.metricDamaged,
            value: inventoryCopy.directory.qtyUnit(number(product.damaged), product.unit),
          },
        ]}
      />

      <div className="feature-split">
        <Panel
          title={inventoryCopy.balanceDetail.reservationsTitle}
          description={inventoryCopy.balanceDetail.reservationsDesc}
        >
          <Table
            columns={inventoryCopy.balanceDetail.reservationsColumns}
            empty={inventoryCopy.balanceDetail.reservationsEmpty}
            rows={activeReservations.map(({ order, line }) => ({
              id: order.id,
              cells: [
                <span key="id" className="rp-mono">{order.id}</span>,
                <span key="cust">{order.customerName}</span>,
                <Badge key="status" tone="info">{order.status}</Badge>,
                <span key="qty" className="rp-numeric">
                  {inventoryCopy.directory.qtyUnit(number(line.qty), line.unit)}
                </span>,
                <span key="deadline">{order.pickupDeadline ?? commonCopy.dash}</span>,
                <Link key="open" to={to(`orders/${order.id}`)}>
                  {inventoryCopy.balanceDetail.openOrderAction}
                </Link>,
              ],
            }))}
          />
        </Panel>

        {data.canViewPrivateHpp && (
          <Panel title={inventoryCopy.balanceDetail.valuationTitle}>
            <dl className="inv-kv-list">
              <div>
                <dt>{inventoryCopy.balanceDetail.valuationHpp}</dt>
                <dd className="rp-numeric">{rupiah(product.privateHpp)}</dd>
              </div>
              <div>
                <dt>{inventoryCopy.balanceDetail.valuationPrice}</dt>
                <dd className="rp-numeric">{rupiah(product.price)}</dd>
              </div>
              <div>
                <dt>{inventoryCopy.balanceDetail.valuationTotal}</dt>
                <dd className="rp-numeric">{rupiah(product.physical * product.privateHpp)}</dd>
              </div>
            </dl>
          </Panel>
        )}
      </div>

      <Panel
        title={inventoryCopy.balanceDetail.ledgerTitle}
        actions={<LinkButton to={to('inventory/ledger')}>{inventoryCopy.balanceDetail.ledgerAllAction}</LinkButton>}
      >
        <Table
          columns={inventoryCopy.balanceDetail.ledgerColumns}
          empty={inventoryCopy.balanceDetail.ledgerEmpty}
          rows={productLedger.map((entry) => ({
            id: entry.id,
            cells: [
              <span key="time">{entry.time}</span>,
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
      </Panel>
    </Page>
  )
}

