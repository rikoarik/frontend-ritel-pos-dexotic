import { Printer } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { type PosData, type PosSale, type StoreScope } from '../../application/contracts'
import { commonCopy } from '../../copy/common'
import { posCopy } from '../../copy/pos'
import { Badge, Button, LinkButton, Missing, Notice, Page, Panel, Table, rupiah, workspace } from '../ui'
import { POSShiftTopBar } from './PosShiftTopBar'
import { safeWindowPrint } from './presentation'

export function ReceiptDetailScreen({
  data,
  scope,
  saleId,
}: Readonly<{
  data: PosData
  scope: StoreScope
  saleId: string
}>) {
  const [reprintNotified, setReprintNotified] = useState(false)
  const sale: PosSale | undefined = data.sales.find((item) => item.id === saleId)

  if (!sale) {
    return <Missing back={workspace(scope.storeId, 'pos/sales')} label={posCopy.success.backToHistory} />
  }

  return (
    <div className="pos-page">
      <POSShiftTopBar data={data} scope={scope} activeMode="other" />

      <nav className="feature-breadcrumb" aria-label={commonCopy.shell.navQuickAria}>
        <Link to={workspace(scope.storeId, 'pos/sales')}>{posCopy.receiptDetail.breadcrumbRoot}</Link>
        <span aria-hidden="true">›</span>
        <span className="rp-mono">{sale.id}</span>
      </nav>

      <Page
        title={posCopy.receiptDetail.title(sale.id)}
        actions={
          <div className="feature-actions">
            <Button
              primary
              onClick={() => {
                safeWindowPrint()
                setReprintNotified(true)
              }}
            >
              <Printer size={15} strokeWidth={1.5} aria-hidden="true" />
              <span>{posCopy.receiptDetail.reprintCta}</span>
            </Button>
            <LinkButton to={workspace(scope.storeId, `pos/sales/${sale.id}/return`)}>
              {posCopy.receiptDetail.returnCta}
            </LinkButton>
          </div>
        }
      >
        <Notice tone="info">{posCopy.receiptDetail.safeReprintNotice}</Notice>
        {reprintNotified && <Notice tone="info">{posCopy.receiptDetail.reprintTriggered}</Notice>}

        <div className="feature-split">
          <Panel title={posCopy.receiptDetail.detailsHeading}>
            <div className="pos-recon-list">
              <div className="pos-recon-row">
                <span>{posCopy.success.receiptIdLabel}</span>
                <strong className="rp-mono">{sale.id}</strong>
              </div>
              <div className="pos-recon-row">
                <span>{posCopy.success.channelLabel}</span>
                <Badge tone="info">{sale.channel}</Badge>
              </div>
              {sale.orderId && (
                <div className="pos-recon-row">
                  <span>{posCopy.success.orderRefLabel}</span>
                  <strong className="rp-mono">{sale.orderId}</strong>
                </div>
              )}
              <div className="pos-recon-row">
                <span>{posCopy.success.customerLabel}</span>
                <strong>
                  {sale.customerName}
                  {sale.memberId ? ` · ${sale.memberId}` : ''}
                </strong>
              </div>
              <div className="pos-recon-row">
                <span>{posCopy.success.cashierLabel}</span>
                <span>{sale.cashierName}</span>
              </div>
              <div className="pos-recon-row">
                <span>{posCopy.success.timeLabel}</span>
                <span>{sale.completedAt}</span>
              </div>
            </div>

            <Table
              columns={posCopy.success.itemColumns}
              rows={sale.items.map((item) => ({
                id: `${sale.id}-${item.productId}`,
                cells: [
                  item.name,
                  `${item.qty} ${item.unit}`,
                  rupiah(item.unitPrice),
                  <strong>{rupiah(item.subtotal)}</strong>,
                ],
              }))}
            />
          </Panel>

          <Panel title={posCopy.receiptDetail.thermalHeading}>
            <article className="pos-receipt-paper">
              <div className="pos-receipt-stamp">{posCopy.receiptDetail.archiveStamp}</div>
              <div>
                <strong>{data.store.name}</strong>
                <div>{sale.id} · #{sale.shiftId}</div>
                <div>{sale.completedAt}</div>
                <div>{sale.cashierName}</div>
              </div>
              <hr className="pos-receipt-divider" />
              {sale.items.map((item) => (
                <div key={item.productId} className="pos-receipt-row">
                  <span>
                    {item.qty}× {item.name}
                  </span>
                  <span>{rupiah(item.subtotal)}</span>
                </div>
              ))}
              <hr className="pos-receipt-divider" />
              <div className="pos-receipt-row">
                <strong>{posCopy.success.totalLabel}</strong>
                <strong>{rupiah(sale.totalAmount)}</strong>
              </div>
              <div className="pos-receipt-row">
                <span>{posCopy.success.tenderedLabel}</span>
                <span>{rupiah(sale.cashTendered)}</span>
              </div>
              <div className="pos-receipt-row">
                <span>{posCopy.success.changeLabel}</span>
                <span>{rupiah(sale.changeAmount)}</span>
              </div>
              <hr className="pos-receipt-divider" />
              <div>{posCopy.receiptDetail.receiptFooter}</div>
            </article>
          </Panel>
        </div>
      </Page>
    </div>
  )
}

