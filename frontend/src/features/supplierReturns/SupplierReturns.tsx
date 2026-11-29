import { Link } from 'react-router-dom'
import { Notice, Page, Panel, Table, Badge, Button, workspace } from '../ui'
import { supplierReturnsCopy } from '../../copy/supplierReturns'

/** UI-SU-07: delivery rejection is recorded at receiving; post-posting returns remain policy locked. */
export function SupplierReturnRequest({ storeId }: Readonly<{ storeId: string }>) {
  return (
    <Page title={supplierReturnsCopy.request.title} description={supplierReturnsCopy.request.description}>
      <Notice tone="warning">{supplierReturnsCopy.request.rejectionNote}</Notice>
      <Panel title={supplierReturnsCopy.request.deliveryTitle} description={supplierReturnsCopy.request.deliveryDescription}>
        <dl className="feature-metrics">
          <div className="feature-metric"><dt>{supplierReturnsCopy.request.referenceLabel}</dt><dd className="rp-mono">{supplierReturnsCopy.fixture.knownId}</dd></div>
          <div className="feature-metric"><dt>{supplierReturnsCopy.request.supplierLabel}</dt><dd>{supplierReturnsCopy.fixture.supplier}</dd></div>
          <div className="feature-metric"><dt>{supplierReturnsCopy.request.rejectedLabel}</dt><dd>{supplierReturnsCopy.fixture.rejectedQty} · {supplierReturnsCopy.fixture.item}</dd></div>
          <div className="feature-metric"><dt>{supplierReturnsCopy.request.reasonLabel}</dt><dd>{supplierReturnsCopy.request.reason}</dd></div>
        </dl>
        <p className="feature-muted">{supplierReturnsCopy.request.stockNote}</p>
      </Panel>
      <Panel title={supplierReturnsCopy.request.lockTitle} description={supplierReturnsCopy.request.lockDescription}>
        <div className="feature-actions">
          <Button disabled title={supplierReturnsCopy.request.lockTitle}>{supplierReturnsCopy.request.lockAction}</Button>
          <Badge tone="warning">{supplierReturnsCopy.request.lockBadge}</Badge>
        </div>
      </Panel>
      <Link to={workspace(storeId, 'supplier-returns')}>{supplierReturnsCopy.request.historyLink}</Link>
    </Page>
  )
}

/** UI-SU-08: history surfaces fixture references without inventing missing details or financial effects. */
export function SupplierReturnsHistory({ storeId }: Readonly<{ storeId: string }>) {
  const rows = [
    {
      id: 'SJ-2026-042',
      cells: [
        <span key="ref" className="rp-mono">{supplierReturnsCopy.fixture.knownId}</span>,
        <span key="supplier">{supplierReturnsCopy.fixture.supplier}</span>,
        <span key="item">{supplierReturnsCopy.fixture.item}</span>,
        <span key="qty">{supplierReturnsCopy.fixture.rejectedQty}</span>,
        <Badge key="status" tone="warning">{supplierReturnsCopy.history.recordedStatus}</Badge>,
      ],
    },
    {
      id: supplierReturnsCopy.fixture.referenceId,
      cells: [
        <span key="ref" className="rp-mono">{supplierReturnsCopy.fixture.referenceId}</span>,
        <span key="supplier">{supplierReturnsCopy.fixture.historicalSupplier}</span>,
        <span key="item">{supplierReturnsCopy.fixture.historicalItem}</span>,
        <span key="qty">{supplierReturnsCopy.fixture.historicalQty}</span>,
        <Badge key="status" tone="neutral">{supplierReturnsCopy.fixture.historicalStatus}</Badge>,
      ],
    },
  ]
  return (
    <Page title={supplierReturnsCopy.history.title} description={supplierReturnsCopy.history.description}>
      <Notice>{supplierReturnsCopy.history.policyNotice}</Notice>
      <Link to={workspace(storeId, 'supplier-returns/new')}>{supplierReturnsCopy.request.openHistory}</Link>
      <Panel>
        <Table columns={supplierReturnsCopy.history.columns} rows={rows} empty={supplierReturnsCopy.history.empty} />
      </Panel>
      <Link to={workspace(storeId, 'receipts')}>{supplierReturnsCopy.history.receiptsLink}</Link>
    </Page>
  )
}
