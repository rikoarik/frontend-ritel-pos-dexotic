import { useMemo, useState } from 'react'
import { type PosData, type StoreScope } from '../../application/contracts'
import { posCopy } from '../../copy/pos'
import { Badge, LinkButton, Metrics, Notice, Page, Panel, rupiah, Search, Table, Tabs, workspace } from '../ui'
import { POSShiftTopBar } from './PosShiftTopBar'

export function PosHistoryScreen({
  data,
  scope,
}: Readonly<{
  data: PosData
  scope: StoreScope
}>) {
  const [selectedTab, setSelectedTab] = useState<string>(posCopy.history.tabActiveSales)
  const [query, setQuery] = useState('')
  const [channelFilter, setChannelFilter] = useState<string>(posCopy.history.channelAll)

  const shift = data.activeShift
  const activeShiftSales = useMemo(
    () => (shift ? data.sales.filter((sale) => sale.shiftId === shift.id) : data.sales),
    [data.sales, shift],
  )

  const filteredSales = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('id')
    return activeShiftSales.filter((sale) => {
      if (channelFilter !== posCopy.history.channelAll && sale.channel !== channelFilter) return false
      if (!term) return true
      return (
        sale.id.toLocaleLowerCase('id').includes(term) ||
        sale.customerName.toLocaleLowerCase('id').includes(term) ||
        (sale.orderId ?? '').toLocaleLowerCase('id').includes(term)
      )
    })
  }, [activeShiftSales, channelFilter, query])

  return (
    <div className="pos-page">
      <POSShiftTopBar data={data} scope={scope} activeMode="other" />

      <Page title={posCopy.history.title} description={posCopy.history.description}>
        <Notice tone="info">
          {posCopy.history.unpaidSeparationNotice(data.unpaidOrdersCount, rupiah(data.unpaidOrdersTotal))}
        </Notice>

        <Metrics
          items={[
            {
              label: posCopy.history.metricPaidShift,
              value: rupiah(shift?.paidTotal ?? 0),
              detail: posCopy.history.metricTxCount(shift?.paidCount ?? 0),
            },
            {
              label: posCopy.history.metricDirectSales,
              value: rupiah(shift?.directSalesTotal ?? 0),
              detail: posCopy.history.metricTxCount(shift?.directSalesCount ?? 0),
            },
            {
              label: posCopy.history.metricPickupSales,
              value: rupiah(shift?.pickupSalesTotal ?? 0),
              detail: posCopy.history.metricTxCount(shift?.pickupSalesCount ?? 0),
            },
            {
              label: posCopy.history.metricUnpaidOrders,
              value: rupiah(data.unpaidOrdersTotal),
              detail: posCopy.history.metricUnpaidDetail(data.unpaidOrdersCount),
              badge: <Badge tone="warning">{posCopy.pickup.statusUnpaidBadge}</Badge>,
            },
          ]}
        />

        <Panel>
          <Tabs
            label={posCopy.history.tabsAria}
            items={[
              posCopy.history.tabActiveSales,
              posCopy.history.tabClosedShifts,
              posCopy.history.tabReturns,
            ]}
            selected={selectedTab}
            onSelect={setSelectedTab}
          />

          {selectedTab === posCopy.history.tabActiveSales && (
            <div className="feature-stack">
              <div className="feature-toolbar">
                <Search value={query} onChange={setQuery} label={posCopy.history.searchSalesLabel} />
                <div className="pos-chips" role="group" aria-label={posCopy.history.channelFilterAria}>
                  {[
                    posCopy.history.channelAll,
                    posCopy.history.channelDirect,
                    posCopy.history.channelPickup,
                  ].map((option) => (
                    <button
                      key={option}
                      type="button"
                      className="pos-chip"
                      aria-pressed={channelFilter === option}
                      onClick={() => setChannelFilter(option)}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <Table
                columns={posCopy.history.salesColumns}
                empty={posCopy.history.emptySales}
                rows={filteredSales.map((sale) => ({
                  id: sale.id,
                  cells: [
                    <strong className="rp-mono">{sale.id}</strong>,
                    <>
                      <Badge tone={sale.channel === 'Ambil Pesanan' ? 'info' : 'neutral'}>{sale.channel}</Badge>
                      {sale.orderId && <small className="rp-mono">{sale.orderId}</small>}
                    </>,
                    <>
                      <span>{sale.customerName}</span>
                      {sale.memberId && <small className="rp-mono">{sale.memberId}</small>}
                    </>,
                    sale.completedAt,
                    <strong className="rp-numeric">{rupiah(sale.totalAmount)}</strong>,
                    <LinkButton to={workspace(scope.storeId, `pos/sales/${sale.id}`)}>
                      {posCopy.history.viewReceiptCta}
                    </LinkButton>,
                  ],
                }))}
              />
            </div>
          )}

          {selectedTab === posCopy.history.tabClosedShifts && (
            <Table
              columns={posCopy.history.closedShiftsColumns}
              empty={posCopy.history.emptyClosedShifts}
              rows={data.closedShifts.map((closed) => ({
                id: closed.id,
                cells: [
                  <strong className="rp-mono">#{closed.id}</strong>,
                  closed.cashierName,
                  <>
                    <span>{closed.openedAt}</span>
                    {closed.closedAt && <small>{closed.closedAt}</small>}
                  </>,
                  rupiah(closed.openingCash),
                  <strong className="rp-numeric">{rupiah(closed.paidTotal)}</strong>,
                  <Badge tone={(closed.variance ?? 0) === 0 ? 'success' : 'warning'}>
                    {rupiah(closed.variance ?? 0)}
                  </Badge>,
                  <LinkButton to={workspace(scope.storeId, `pos/shifts/${closed.id}`)}>
                    {posCopy.history.viewShiftCta}
                  </LinkButton>,
                ],
              }))}
            />
          )}

          {selectedTab === posCopy.history.tabReturns && (
            <Table
              columns={posCopy.history.returnsColumns}
              empty={posCopy.history.emptyReturns}
              rows={data.returns.map((ret) => ({
                id: ret.id,
                cells: [
                  <strong className="rp-mono">{ret.id}</strong>,
                  <span className="rp-mono">{ret.saleId}</span>,
                  ret.productName,
                  `${ret.qty} ${ret.unit}`,
                  <strong className="rp-numeric">{rupiah(ret.refundAmount)}</strong>,
                  <Badge tone="warning">{ret.status}</Badge>,
                  <LinkButton to={workspace(scope.storeId, `pos/sales/${ret.saleId}/return`)}>
                    {posCopy.history.reviewReturnCta}
                  </LinkButton>,
                ],
              }))}
            />
          )}
        </Panel>
      </Page>
    </div>
  )
}

