import { ArrowLeftRight } from 'lucide-react'
import { type InventoryData } from '../../application/contracts'
import { commonCopy } from '../../copy/common'
import { inventoryCopy } from '../../copy/inventory'
import { Badge, Button, Notice, Page, Panel, Table, number } from '../ui'
import { iconProps } from './presentation'

export function DamagedGoods({
  data,
  onOpenAdjust,
}: Readonly<{
  data: InventoryData
  onOpenAdjust: (productId?: string) => void
}>) {
  return (
    <Page
      title={inventoryCopy.damaged.title}
      description={inventoryCopy.damaged.description}
      actions={
        <Button primary onClick={() => onOpenAdjust()}>
          <ArrowLeftRight {...iconProps} />
          {inventoryCopy.damaged.recordAction}
        </Button>
      }
    >
      <Notice tone="warning">{inventoryCopy.damaged.isolationNotice}</Notice>

      <Panel>
        <Table
          columns={inventoryCopy.damaged.columns}
          empty={inventoryCopy.damaged.empty}
          rows={data.damagedRecords.map((record) => ({
            id: record.id,
            cells: [
              <div key="product" className="inv-product-meta">
                <strong>{record.productName}</strong>
                <small className="rp-mono">{record.sku}</small>
              </div>,
              <span key="qty" className="rp-numeric">
                {inventoryCopy.directory.qtyUnit(number(record.qty), record.unit)}
              </span>,
              <Badge key="lock" tone="danger">{inventoryCopy.damaged.notForSaleBadge}</Badge>,
              <span key="doc" className="rp-mono">{record.sourceDoc}</span>,
              <span key="reason">{record.reason}</span>,
              <span key="date">{record.recordedAt}</span>,
              <Button key="action" onClick={() => onOpenAdjust(record.productId)}>
                {inventoryCopy.damaged.adjustRowAction}
              </Button>,
            ],
          }))}
        />

        <div className="inv-pagination">
          <span>
            {commonCopy.pagination.summary(
              data.damagedRecords.length,
              data.damagedRecords.length,
              inventoryCopy.damaged.entityLabel,
            )}
          </span>
          <span>{commonCopy.pagination.pageOne}</span>
        </div>
      </Panel>
    </Page>
  )
}

