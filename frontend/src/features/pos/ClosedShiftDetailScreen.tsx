import { type PosData, type PosShift, type StoreScope } from '../../application/contracts'
import { posCopy } from '../../copy/pos'
import { Badge, LinkButton, Missing, Notice, Page, Panel, rupiah, Table, workspace } from '../ui'
import { POSShiftTopBar } from './PosShiftTopBar'

export function ClosedShiftDetailScreen({
  data,
  scope,
  shiftId,
}: Readonly<{
  data: PosData
  scope: StoreScope
  shiftId: string
}>) {
  const allShifts: readonly PosShift[] = [
    ...(data.activeShift ? [data.activeShift] : []),
    ...data.closedShifts,
  ]
  const shift = allShifts.find((item) => item.id === shiftId)

  if (!shift) {
    return <Missing back={workspace(scope.storeId, 'pos/sales')} label={posCopy.closedShift.backToHistory} />
  }

  const shiftSales = data.sales.filter((sale) => sale.shiftId === shift.id)

  return (
    <div className="pos-page">
      <POSShiftTopBar data={data} scope={scope} activeMode="other" />

      <Page
        title={posCopy.closedShift.title(shift.id)}
        actions={
          <LinkButton to={workspace(scope.storeId, 'pos/sales')}>{posCopy.closedShift.backToHistory}</LinkButton>
        }
      >
        <Notice tone="info">{posCopy.closedShift.readonlyNotice}</Notice>

        <Panel>
          <div className="pos-recon-list">
            <div className="pos-recon-row">
              <span>{posCopy.closedShift.cashierLabel}</span>
              <strong>{shift.cashierName}</strong>
            </div>
            <div className="pos-recon-row">
              <span>{posCopy.closedShift.openedAtLabel}</span>
              <span>{shift.openedAt}</span>
            </div>
            {shift.closedAt && (
              <div className="pos-recon-row">
                <span>{posCopy.closedShift.closedAtLabel}</span>
                <span>{shift.closedAt}</span>
              </div>
            )}
            <div className="pos-recon-row">
              <span>{posCopy.closedShift.openingCashLabel}</span>
              <strong>{rupiah(shift.openingCash)}</strong>
            </div>
            <div className="pos-recon-row">
              <span>{posCopy.closedShift.directSalesLabel}</span>
              <strong>{rupiah(shift.directSalesTotal)}</strong>
            </div>
            <div className="pos-recon-row">
              <span>{posCopy.closedShift.pickupSalesLabel}</span>
              <strong>{rupiah(shift.pickupSalesTotal)}</strong>
            </div>
            <div className="pos-recon-row">
              <span>{posCopy.closedShift.expectedCashLabel}</span>
              <strong>{rupiah(shift.expectedCash)}</strong>
            </div>
            {shift.countedCash !== undefined && (
              <div className="pos-recon-row">
                <span>{posCopy.closedShift.countedCashLabel}</span>
                <strong>{rupiah(shift.countedCash)}</strong>
              </div>
            )}
            {shift.variance !== undefined && (
              <div className="pos-recon-row pos-recon-row--total">
                <span>{posCopy.closedShift.varianceLabel}</span>
                <Badge tone={shift.variance === 0 ? 'success' : 'warning'}>{rupiah(shift.variance)}</Badge>
              </div>
            )}
          </div>
        </Panel>

        <Panel title={posCopy.closedShift.salesHeading}>
          <Table
            columns={posCopy.history.salesColumns}
            empty={posCopy.history.emptySales}
            rows={shiftSales.map((sale) => ({
              id: sale.id,
              cells: [
                <strong className="rp-mono">{sale.id}</strong>,
                <Badge tone={sale.channel === 'Ambil Pesanan' ? 'info' : 'neutral'}>{sale.channel}</Badge>,
                sale.customerName,
                sale.completedAt,
                <strong>{rupiah(sale.totalAmount)}</strong>,
                <LinkButton to={workspace(scope.storeId, `pos/sales/${sale.id}`)}>
                  {posCopy.history.viewReceiptCta}
                </LinkButton>,
              ],
            }))}
          />
        </Panel>
      </Page>
    </div>
  )
}

