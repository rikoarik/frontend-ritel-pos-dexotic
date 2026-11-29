import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { type InventoryData } from '../../application/contracts'
import { commonCopy } from '../../copy/common'
import { inventoryCopy } from '../../copy/inventory'
import { LinkButton, Page, Panel, Table, workspace } from '../ui'
import { iconProps, StocktakeStatusBadge } from './presentation'

export function StocktakesList({ data, storeId }: Readonly<{ data: InventoryData; storeId: string }>) {
  const to = (route: string) => workspace(storeId, route)

  return (
    <Page
      title={inventoryCopy.stocktakes.title}
      description={inventoryCopy.stocktakes.description}
      actions={
        <LinkButton to={to('inventory/stocktakes/new')} primary>
          <Plus {...iconProps} />
          {inventoryCopy.stocktakes.newDraftAction}
        </LinkButton>
      }
    >
      <Panel>
        <Table
          columns={inventoryCopy.stocktakes.columns}
          empty={inventoryCopy.stocktakes.empty}
          rows={data.stocktakes.map((doc) => ({
            id: doc.id,
            cells: [
              <span key="id" className="rp-mono">{doc.id}</span>,
              <StocktakeStatusBadge key="status" status={doc.status} />,
              <span key="meta">{inventoryCopy.stocktakes.createdMeta(doc.createdAt, doc.createdBy)}</span>,
              <span key="note">{doc.note}</span>,
              <Link key="open" to={to(`inventory/stocktakes/${doc.id}`)}>
                {commonCopy.actions.review}
              </Link>,
            ],
          }))}
        />
        <div className="inv-pagination">
          <span>{commonCopy.pagination.summary(data.stocktakes.length, data.stocktakes.length, inventoryCopy.stocktakes.entityLabel)}</span>
          <span>{commonCopy.pagination.pageOne}</span>
        </div>
      </Panel>
    </Page>
  )
}

