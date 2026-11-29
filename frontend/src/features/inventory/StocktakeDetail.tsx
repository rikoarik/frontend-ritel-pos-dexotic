import { Link } from 'react-router-dom'
import { type InventoryData, type WorkspaceScreenProps } from '../../application/contracts'
import { commonCopy } from '../../copy/common'
import { inventoryCopy } from '../../copy/inventory'
import { Button, LinkButton, Missing, Notice, Page, Panel, Table, number, workspace } from '../ui'
import { StocktakeStatusBadge, formatSigned } from './presentation'

export function StocktakeDetail({
  data,
  stocktakeId,
  session,
  storeId,
}: Readonly<{
  data: InventoryData
  stocktakeId: string
  session: WorkspaceScreenProps['session']
  storeId: string
}>) {
  const to = (route: string) => workspace(storeId, route)
  const doc = data.stocktakes.find((item) => item.id === stocktakeId)
  if (!doc) {
    return <Missing back={to('inventory/stocktakes')} label={commonCopy.actions.backToList} />
  }

  return (
    <Page
      title={inventoryCopy.stocktakeDetail.title(doc.id)}
      description={inventoryCopy.stocktakeDetail.description(doc.createdAt, doc.createdBy)}
      actions={<StocktakeStatusBadge status={doc.status} />}
    >
      <div className="feature-breadcrumb">
        <Link to={to('inventory/stocktakes')}>{inventoryCopy.stocktakeDetail.breadcrumbBack}</Link>
        <span aria-hidden="true">›</span>
        <span className="rp-mono">{doc.id}</span>
      </div>

      {doc.status === 'Konflik Versi' && (
        <Notice tone="error">
          <strong>{inventoryCopy.stocktakeDetail.conflictTitle}</strong>
          <br />
          {doc.conflictReason}
          {doc.conflictReferenceId && (
            <>
              <br />
              <span className="rp-mono">
                {inventoryCopy.stocktakeDetail.conflictRefLabel(doc.conflictReferenceId)}
              </span>
            </>
          )}
        </Notice>
      )}

      {doc.status === 'Draf' && <Notice tone="warning">{inventoryCopy.stocktakeDetail.draftNotice}</Notice>}
      {doc.status === 'Selesai' && <Notice tone="info">{inventoryCopy.stocktakeDetail.doneNotice}</Notice>}

      <Panel title={inventoryCopy.stocktakeDetail.linesTitle} description={doc.note}>
        <Table
          columns={inventoryCopy.stocktakeDetail.columns}
          rows={doc.lines.map((line) => {
            const diff = line.countedPhysical - line.currentSystemPhysical
            return {
              id: line.productId,
              cells: [
                <div key="product" className="inv-product-meta">
                  <strong>{line.productName}</strong>
                  <small className="rp-mono">{line.sku}</small>
                </div>,
                <span key="draft" className="rp-numeric">
                  {inventoryCopy.directory.qtyUnit(number(line.draftBaselinePhysical), line.unit)}
                </span>,
                <span key="current" className="rp-numeric">
                  {inventoryCopy.directory.qtyUnit(number(line.currentSystemPhysical), line.unit)}
                </span>,
                <strong key="counted" className="rp-numeric">
                  {inventoryCopy.directory.qtyUnit(number(line.countedPhysical), line.unit)}
                </strong>,
                <span key="reserved" className="rp-numeric">
                  {inventoryCopy.directory.qtyUnit(number(line.reserved), line.unit)}
                </span>,
                <span key="diff" className="rp-mono">
                  {inventoryCopy.directory.qtyUnit(formatSigned(diff), line.unit)}
                </span>,
              ],
            }
          })}
        />

        <div className="inv-row-actions">
          <Button primary disabled>
            {inventoryCopy.stocktakeDetail.approveAction}
          </Button>
          <LinkButton to={to('inventory/stocktakes/new')}>
            {inventoryCopy.stocktakeDetail.recountAction}
          </LinkButton>
          {session.role === 'admin' && (
            <LinkButton to={to(`approvals/${doc.id}`)}>
              {inventoryCopy.stocktakeDetail.openApprovalAction}
            </LinkButton>
          )}
        </div>
      </Panel>
    </Page>
  )
}

