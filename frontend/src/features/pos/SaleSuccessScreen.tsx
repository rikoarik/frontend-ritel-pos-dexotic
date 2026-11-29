import { CheckCircle2, Printer } from 'lucide-react'
import { useState } from 'react'
import { type PosData, type StoreScope } from '../../application/contracts'
import { posCopy } from '../../copy/pos'
import { Badge, Button, LinkButton, Missing, Notice, Panel, rupiah, Table, workspace } from '../ui'
import { POSShiftTopBar } from './PosShiftTopBar'
import { safeWindowPrint } from './presentation'

export function SaleSuccessScreen({
  data,
  scope,
  saleId,
}: Readonly<{
  data: PosData
  scope: StoreScope
  saleId: string
}>) {
  const [printNotified, setPrintNotified] = useState(false)
  const sale = data.sales.find((item) => item.id === saleId)

  if (!sale) {
    return <Missing back={workspace(scope.storeId, 'pos/sales')} label={posCopy.success.backToHistory} />
  }

  return (
    <div className="pos-page">
      <POSShiftTopBar data={data} scope={scope} activeMode="other" />

      <div className="pos-centered-wrap">
        <Panel>
          <div className="feature-heading">
            <div className="feature-toolbar">
              <CheckCircle2 size={22} strokeWidth={1.5} aria-hidden="true" />
              <h1>{posCopy.success.title}</h1>
            </div>
            <Badge tone="success">{posCopy.success.paidBadge}</Badge>
          </div>

          <div className="pos-change-box">
            <span>{posCopy.success.changeLabel}</span>
            <strong className="pos-change-amount">{rupiah(sale.changeAmount)}</strong>
          </div>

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

          <h2>{posCopy.success.itemsHeading}</h2>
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

          <div className="pos-recon-list">
            <div className="pos-recon-row">
              <span>{posCopy.success.totalLabel}</span>
              <strong>{rupiah(sale.totalAmount)}</strong>
            </div>
            <div className="pos-recon-row">
              <span>{posCopy.success.tenderedLabel}</span>
              <strong>{rupiah(sale.cashTendered)}</strong>
            </div>
          </div>

          <div className="feature-actions">
            <LinkButton to={workspace(scope.storeId, 'pos')} primary>
              {posCopy.success.newTransactionCta}
            </LinkButton>
            <Button
              onClick={() => {
                safeWindowPrint()
                setPrintNotified(true)
              }}
            >
              <Printer size={15} strokeWidth={1.5} aria-hidden="true" />
              <span>{posCopy.success.printReceiptCta}</span>
            </Button>
            <LinkButton to={workspace(scope.storeId, `pos/sales/${sale.id}`)}>
              {posCopy.success.viewArchiveCta}
            </LinkButton>
          </div>

          {printNotified && <Notice tone="info">{posCopy.success.printTriggeredNotice}</Notice>}
          <Notice tone="info">{posCopy.success.printerFallbackNotice}</Notice>
        </Panel>
      </div>
    </div>
  )
}

