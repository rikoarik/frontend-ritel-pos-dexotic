import { ArrowDownToLine, CalendarDays, ChevronRight, FileBarChart2, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ApiError, type CandidateApi, type ReportData, type Session, type StoreScope } from '../application/contracts'
import { useModalFocus } from '../design/useModalFocus'
import { Button, Notice, Page, Panel, Select, type SelectOption, workspace } from './ui'
import { reportsCopy } from '../copy/reports'
import type { ReportsFilters, ReportsScreenProps, ReportsViewModel } from './reports/types'
import './reports.css'

const reportRoutes = [
  ['overview', 'reports'], ['sales', 'reports/sales'], ['shifts', 'reports/shifts'], ['inventory', 'reports/inventory'],
  ['products', 'reports/products'], ['returns', 'reports/returns'], ['customers', 'reports/customers'], ['receiving', 'reports/receiving'],
  ['stores', 'reports/stores'], ['trends', 'reports/trends'], ['movements', 'reports/stock-movements'],
] as const

function routeKey(section: string) {
  const clean = section.replace(/^\/+|\/+$/g, '')
  if (clean === 'reports') return 'overview'
  const reportSection = clean.startsWith('reports/') ? clean.slice('reports/'.length) : clean
  return reportSection === 'stock-movements' ? 'movements' : reportSection
}

function DateFilters({ data, onFilterChange }: Pick<ReportsScreenProps, 'data' | 'onFilterChange'>) {
  const [fromDate, setFromDate] = useState(data.fromDate)
  const [toDate, setToDate] = useState(data.toDate)
  const [storeId, setStoreId] = useState(data.storeId)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    setFromDate(data.fromDate)
    setToDate(data.toDate)
    setStoreId(data.storeId)
    setSubmitted(false)
  }, [data.fromDate, data.toDate, data.storeId])

  const invalidRange = Boolean(fromDate && toDate && fromDate > toDate)
  const options: SelectOption[] = useMemo(() => data.storeOptions.map((store) => ({ value: store.id, label: store.name })), [data.storeOptions])
  function apply() {
    setSubmitted(true)
    if (!fromDate || !toDate || invalidRange || !storeId) return
    onFilterChange({ fromDate, toDate, storeId })
  }

  return <form className="report-filter" aria-label={reportsCopy.filterLegend} onSubmit={(event) => { event.preventDefault(); apply() }}>
    <label className="rp-field report-filter-date">
      <span>{reportsCopy.fromDate}</span>
      <span className="report-date-control rp-input-shell"><CalendarDays size={16} aria-hidden="true" /><input type="date" value={fromDate} onChange={(event) => setFromDate(event.currentTarget.value)} required aria-invalid={submitted && (!fromDate || invalidRange) || undefined} /></span>
    </label>
    <label className="rp-field report-filter-date">
      <span>{reportsCopy.toDate}</span>
      <span className="report-date-control rp-input-shell"><CalendarDays size={16} aria-hidden="true" /><input type="date" value={toDate} onChange={(event) => setToDate(event.currentTarget.value)} required aria-invalid={submitted && (!toDate || invalidRange) || undefined} /></span>
    </label>
    {options.length > 1 && <label className="rp-field report-filter-store"><span>{reportsCopy.store}</span><Select options={options} value={storeId} onChange={setStoreId} aria-label={reportsCopy.store} /></label>}
    {options.length === 1 && <p className="report-filter-scope"><span>{reportsCopy.store}</span><strong>{options[0]?.label}</strong></p>}
    <Button type="submit" variant="secondary">{reportsCopy.applyFilters}</Button>
    {submitted && (!fromDate || !toDate || invalidRange) && <p className="report-filter-error" role="alert">{invalidRange ? reportsCopy.invalidRange : reportsCopy.noData}</p>}
  </form>
}

export function ReportsScreens({ section, data, onFilterChange, onExport }: ReportsScreenProps) {
  const [detailOpen, setDetailOpen] = useState(false)
  const activeKey = routeKey(section)
  const selectedRoute = reportRoutes.find(([key]) => key === activeKey)?.[1] ?? 'reports'
  const selectedPermission = data.permissionState ?? 'allowed'

  if (selectedPermission !== 'allowed') {
    const revoked = selectedPermission === 'revoked'
    const unavailable = selectedPermission === 'unavailable'
    return <Page title={revoked ? reportsCopy.accessRevokedTitle : unavailable ? reportsCopy.unavailableTitle : reportsCopy.permissionDeniedTitle}>
      <Notice tone="warning">{revoked ? reportsCopy.accessRevoked : unavailable ? reportsCopy.unavailable : reportsCopy.permissionDenied}</Notice>
      <Link className="report-back-link" to={workspace(data.storeId, 'reports')}>{reportsCopy.backToOverview}</Link>
    </Page>
  }

  const maximum = Math.max(0, ...(data.series ?? []).map((item) => item.value))
  return <div className="report-workspace">
    <Page title={data.title} description={data.description} actions={<Button variant="secondary" disabled={!data.exportEnabled || !onExport} title={!data.exportEnabled ? data.exportReason ?? reportsCopy.exportUnavailable : undefined} onClick={onExport}><ArrowDownToLine size={16} aria-hidden="true" />{reportsCopy.export}</Button>}>
      <nav className="report-navigation" aria-label={reportsCopy.navigationLabel}>
        {reportRoutes.map(([key, route]) => <Link key={key} to={workspace(data.storeId, route)} aria-current={selectedRoute === route ? 'page' : undefined}>
          <span>{reportsCopy.labels[key]}</span><ChevronRight size={14} aria-hidden="true" />
        </Link>)}
      </nav>
      <Panel>
        <DateFilters data={data} onFilterChange={onFilterChange} />
        <p className="report-date-hint">{data.timezoneLabel ?? reportsCopy.timezoneHint}</p>
        {data.asOfLabel && <p className="report-date-hint">{data.asOfLabel}</p>}
      </Panel>
      {data.notices?.map((notice, index) => <Notice key={`${notice.text}-${index}`} tone={notice.tone}>{notice.text}</Notice>)}
      {data.metrics.length > 0 && <dl className="feature-metrics report-metrics">{data.metrics.map((metric) => <div className="feature-metric" key={metric.label}>
        <dt>{metric.label}</dt><dd>{metric.value}</dd>{metric.detail && <dd className="feature-metric-detail">{metric.detail}</dd>}
      </div>)}</dl>}
      {data.series && data.series.length > 0 && <div className="report-series-panel"><Panel title={data.seriesTitle ?? reportsCopy.labels.trends}>
        <ul className="report-series">{data.series.map((item) => <li key={item.label}>
          <span className="report-series-label">{item.label}</span>
          <span className="report-series-track" aria-hidden="true"><span style={{ width: maximum ? `${Math.max(0, item.value) / maximum * 100}%` : '0%' }} /></span>
          <strong>{item.displayValue}</strong>
        </li>)}</ul>
      </Panel></div>}
      {activeKey === 'sales' && data.transactionDetail && <div className="report-drilldown-link">
        <span>{reportsCopy.readOnlyDetail}</span>
        <Button variant="ghost" onClick={() => setDetailOpen(true)}>{reportsCopy.openTransactionDetail(data.transactionDetail.id)}<ChevronRight size={15} aria-hidden="true" /></Button>
      </div>}
      {[{ title: data.tableTitle ?? data.title, columns: data.columns, rows: data.rows, emptyMessage: data.emptyMessage }, ...(data.tables ?? [])].map((table, tableIndex) => <div className="report-table-panel" key={`${table.title}-${tableIndex}`}><Panel>
        <div className="report-table-heading"><div><h2>{table.title}</h2><p>{table.rows.length ? reportsCopy.rowCount(table.rows.length) : ''}</p></div><FileBarChart2 size={18} aria-hidden="true" /></div>
        {table.rows.length === 0 ? <p className="feature-empty" role="status">{table.emptyMessage ?? reportsCopy.noData}</p> : <div className="feature-table-wrap"><table className="feature-table">
          <thead><tr>{table.columns.map((column) => <th scope="col" key={column}>{column}</th>)}</tr></thead>
          <tbody>{table.rows.map((row) => <tr key={row.id}>{row.cells.map((cell, index) => <td key={`${row.id}-${table.columns[index] ?? index}`} data-label={table.columns[index]}>{cell}</td>)}</tr>)}</tbody>
        </table></div>}
      </Panel></div>)}
    </Page>
    {detailOpen && activeKey === 'sales' && data.transactionDetail && <ReportTransactionDrawer detail={data.transactionDetail} onClose={() => setDetailOpen(false)} />}
  </div>
}

function ReportTransactionDrawer({ detail, onClose }: Readonly<{ detail: NonNullable<ReportsViewModel['transactionDetail']>; onClose: () => void }>) {
  const drawerRef = useModalFocus<HTMLElement>(onClose)
  return <div className="report-drawer-backdrop" role="presentation" onClick={onClose}>
    <section ref={drawerRef} className="report-drawer" role="dialog" aria-modal="true" aria-label={reportsCopy.readOnlyTransactionTitle} tabIndex={-1} onClick={(event) => event.stopPropagation()}>
      <header className="report-drawer-header"><div><h2>{reportsCopy.readOnlyTransactionTitle}</h2><p className="rp-mono">{detail.id}</p></div>
        <Button variant="ghost" aria-label={reportsCopy.closeTransactionDetail} onClick={onClose}><X size={18} aria-hidden="true" /></Button>
      </header>
      <div className="report-drawer-body">
        <dl className="report-detail-list">
          <div><dt>{reportsCopy.columns.store}</dt><dd>{detail.storeName}</dd></div>
          <div><dt>{reportsCopy.columns.createdAt}</dt><dd>{detail.timestamp}</dd></div>
          <div><dt>{reportsCopy.columns.channel}</dt><dd>{detail.channel}</dd></div>
          <div><dt>{reportsCopy.columns.status}</dt><dd>{detail.status}</dd></div>
          <div><dt>{reportsCopy.columns.cashierName}</dt><dd>{detail.cashierName}</dd></div>
          <div><dt>{reportsCopy.columns.shift}</dt><dd className="rp-mono">{detail.shiftId}</dd></div>
          <div><dt>{reportsCopy.columns.amount}</dt><dd>{money(detail.totalAmount)}</dd></div>
          <div><dt>{reportsCopy.columns.refund}</dt><dd>{money(detail.refundAmount)}</dd></div>
        </dl>
        <ul className="report-detail-lines">{detail.lines.map((line) => <li key={`${line.label}-${line.value}`}><span>{line.label}</span><strong>{line.value}</strong></li>)}</ul>
        <div className="report-stock-mutation"><Panel title={reportsCopy.columns.stockMutation}>
          <ul className="report-detail-lines">{detail.stockMutations.map((mutation) => <li key={`${mutation.label}-${mutation.delta}-${mutation.unit}`}><span>{mutation.label}</span><strong>{mutation.delta} {mutation.unit}</strong></li>)}</ul>
        </Panel></div>
        <p className="report-readonly-note">{reportsCopy.columns.viewedBy}: {detail.viewedBy.name} · {detail.viewedBy.roleLabel}</p>
        <p className="report-readonly-note">{reportsCopy.readOnlyDetail}</p>
      </div>
    </section>
  </div>
}

const money = (value: number) => `Rp ${new Intl.NumberFormat('id-ID').format(value)}`
const count = (value: number) => new Intl.NumberFormat('id-ID').format(value)

function makeDefaultDates(key: string): ReportsFilters {
  if (key === 'trends') return { fromDate: '2026-11-21', toDate: '2026-11-27', storeId: '' }
  if (key === 'customers') return { fromDate: '2026-10-29', toDate: '2026-11-27', storeId: '' }
  return { fromDate: '2026-11-27', toDate: '2026-11-27', storeId: '' }
}

function queryDates(search: URLSearchParams, key: string, storeId: string): ReportsFilters {
  const fromDate = search.get('fromDate') ?? ''
  const toDate = search.get('toDate') ?? ''
  if (/^\d{4}-\d{2}-\d{2}$/.test(fromDate) && /^\d{4}-\d{2}-\d{2}$/.test(toDate) && fromDate <= toDate) {
    return { fromDate, toDate, storeId }
  }
  return { ...makeDefaultDates(key), storeId }
}

function nextDate(inclusiveDate: string) {
  const [year, month, day] = inclusiveDate.split('-').map(Number)
  return new Date(Date.UTC(year ?? 2026, (month ?? 1) - 1, (day ?? 1) + 1)).toISOString().slice(0, 10)
}

function titleFor(key: string) {
  const titles = reportsCopy.titles
  return titles[key as keyof typeof titles] ?? titles.overview
}

function unavailableModel(section: string, scope: StoreScope, dates: ReportsFilters, state: ReportsViewModel['permissionState']): ReportsViewModel {
  return {
    section, title: titleFor(routeKey(section)), fromDate: dates.fromDate, toDate: dates.toDate,
    storeId: scope.storeId, storeOptions: [], metrics: [], columns: [], rows: [],
    emptyMessage: reportsCopy.noData, permissionState: state, exportEnabled: false,
  }
}

function toViewModel(data: ReportData, section: string, dates: ReportsFilters): ReportsViewModel {
  const key = routeKey(section)
  const summary = data.summary
  const customerSummary = data.customerSummary
  const metrics: ReportsViewModel['metrics'][number][] = []
  const columns: string[] = []
  const rows: { id: string; cells: string[] }[] = []
  const notices: { tone: 'info' | 'warning'; text: string }[] = []
  let series: ReportsViewModel['series']
  let seriesTitle: ReportsViewModel['seriesTitle']
  let tableTitle: ReportsViewModel['tableTitle']
  let tables: ReportsViewModel['tables']
  let transactionDetail: ReportsViewModel['transactionDetail']

  if (key === 'overview' && summary && data.periodKind === 'day') {
    metrics.push(
      { label: reportsCopy.metrics.paidSales, value: money(summary.paidTotal), detail: reportsCopy.metricDetails.transactionCount(count(summary.paidCount)) },
      { label: reportsCopy.metrics.unpaidOrders, value: money(summary.unpaidTotal), detail: reportsCopy.metricDetails.orderCount(count(summary.unpaidCount)) },
      { label: reportsCopy.metrics.recordedRefunds, value: money(summary.approvedRefundTotal), detail: reportsCopy.metricDetails.approvedOnly },
      { label: reportsCopy.metrics.expectedCash, value: money(summary.expectedCash) },
    )
    series = data.hourlySales.map((item) => ({ label: item.label, value: item.amount, displayValue: money(item.amount) }))
    seriesTitle = reportsCopy.tableTitles.hourlySales
    tableTitle = reportsCopy.tableTitles.unpaidOrders
    columns.push(reportsCopy.columns.id, reportsCopy.columns.status, reportsCopy.columns.amount, reportsCopy.columns.createdAt)
    rows.push(...data.unpaidOrders.map((order) => ({ id: order.id, cells: [order.id, order.status, money(order.amount), order.createdAt] })))
  } else if (key === 'sales' && summary && data.periodKind === 'day') {
    metrics.push(
      { label: reportsCopy.metrics.paidSales, value: money(summary.paidTotal), detail: reportsCopy.metricDetails.transactionCount(count(summary.paidCount)) },
      { label: reportsCopy.metrics.directSales, value: money(summary.directTotal), detail: reportsCopy.metricDetails.transactionCount(count(summary.directCount)) },
      { label: reportsCopy.metrics.pickupSales, value: money(summary.pickupTotal), detail: reportsCopy.metricDetails.transactionCount(count(summary.pickupCount)) },
      { label: reportsCopy.metrics.recordedRefunds, value: money(summary.approvedRefundTotal), detail: reportsCopy.metricDetails.approvedOnly },
    )
    columns.push(reportsCopy.columns.sku, reportsCopy.columns.product, reportsCopy.columns.quantity, reportsCopy.columns.amount)
    tableTitle = reportsCopy.tableTitles.productSales
    rows.push(...data.productSales.map((item) => ({ id: item.productId, cells: [item.sku, item.name, `${count(item.quantity)} ${item.unit}`, money(item.salesAmount)] })))
  } else if (key === 'shifts' && data.periodKind === 'day') {
    columns.push(reportsCopy.columns.id, reportsCopy.columns.cashier, reportsCopy.columns.status, reportsCopy.columns.opening,
      reportsCopy.columns.paidCount, reportsCopy.columns.direct, reportsCopy.columns.pickup, reportsCopy.columns.expected,
      reportsCopy.columns.counted, reportsCopy.columns.variance)
    rows.push(...data.shifts.map((shift) => ({ id: shift.id, cells: [shift.id, shift.cashierName, shift.status, money(shift.openingCash), count(shift.paidCount), money(shift.directSalesTotal), money(shift.pickupSalesTotal), money(shift.expectedCash), shift.countedCash === undefined ? reportsCopy.asOfUnavailable : money(shift.countedCash), shift.variance === undefined ? reportsCopy.asOfUnavailable : money(shift.variance)] })))
  } else if (key === 'inventory') {
    columns.push(reportsCopy.columns.sku, reportsCopy.columns.product, reportsCopy.columns.physical,
      reportsCopy.columns.reserved, reportsCopy.columns.available, reportsCopy.columns.damaged, reportsCopy.columns.minimum)
    rows.push(...data.inventory.map((item) => ({ id: item.sku, cells: [item.sku, item.name, `${count(item.physical)} ${item.unit}`, `${count(item.reserved)} ${item.unit}`, `${count(item.available)} ${item.unit}`, `${count(item.damaged)} ${item.unit}`, `${count(item.minStock)} ${item.unit}`] })))
  } else if (key === 'products') {
    if (summary && data.periodKind === 'day') metrics.push({ label: reportsCopy.metrics.paidSales, value: money(summary.paidTotal), detail: reportsCopy.metricDetails.productAmount })
    columns.push(reportsCopy.columns.sku, reportsCopy.columns.product, reportsCopy.columns.quantity, reportsCopy.columns.amount)
    rows.push(...data.productSales.map((item) => ({ id: item.productId, cells: [item.sku, item.name, `${count(item.quantity)} ${item.unit}`, money(item.salesAmount)] })))
    tableTitle = reportsCopy.tableTitles.productSales
    if (data.periodKind === 'day') {
      tables = [{ title: reportsCopy.tableTitles.categorySales, columns: [reportsCopy.columns.category, reportsCopy.columns.amount], rows: data.categorySales.map((item) => ({ id: item.category, cells: [item.category, money(item.salesAmount)] })) }]
      notices.push({ tone: 'info', text: reportsCopy.categoryVelocityUnavailable })
    }
  } else if (key === 'returns' && summary && data.periodKind === 'day') {
    metrics.push({ label: reportsCopy.metrics.recordedRefunds, value: money(summary.approvedRefundTotal), detail: reportsCopy.metricDetails.approvedOnly })
    columns.push(reportsCopy.columns.id, reportsCopy.columns.status, reportsCopy.columns.refund, reportsCopy.columns.createdAt)
    rows.push(...data.refundRequests.map((request) => ({ id: request.id, cells: [request.id, request.status, money(request.refundAmount), request.submittedAt] })))
    notices.push(...data.refundRequests.map((request) => ({ tone: 'warning' as const, text: reportsCopy.pendingRefund(request.id, money(request.refundAmount), request.status) })))
  } else if (key === 'customers' && customerSummary && data.periodKind === 'month') {
    metrics.push(
      { label: reportsCopy.metrics.linkedBuyers, value: money(customerSummary.paidTotal) },
      { label: reportsCopy.metrics.anonymousReceipts, value: money(customerSummary.walkInTotal), detail: reportsCopy.metricDetails.receiptCount(count(customerSummary.walkInCount)) },
      { label: reportsCopy.metrics.customerProfiles, value: count(customerSummary.customerCount) },
      { label: reportsCopy.metrics.members, value: count(customerSummary.memberCount) },
      { label: reportsCopy.metrics.openComplaints, value: count(customerSummary.openComplaints) },
      { label: reportsCopy.metrics.unpaidOrders, value: money(customerSummary.unpaidTotal), detail: reportsCopy.metricDetails.orderCount(count(customerSummary.unpaidCount)) },
    )
  } else if (key === 'receiving') {
    columns.push(reportsCopy.columns.document, reportsCopy.columns.status, reportsCopy.columns.description, reportsCopy.columns.createdAt)
    rows.push(...data.receivingDocuments.map((item) => ({ id: item.id, cells: [item.id, item.status, item.summary ?? reportsCopy.asOfUnavailable, item.createdAt] })))
  } else if (key === 'stores' && data.periodKind === 'day') {
    columns.push(reportsCopy.columns.store, reportsCopy.columns.publication, reportsCopy.columns.paidSales, reportsCopy.columns.paidTransactions)
    rows.push(...data.storeComparison.map((store) => ({ id: store.id, cells: [store.name, store.publication, store.paidTotal === null ? reportsCopy.asOfUnavailable : money(store.paidTotal), store.paidCount === null ? reportsCopy.asOfUnavailable : count(store.paidCount)] })))
  } else if (key === 'trends') {
    if (data.periodKind === 'week') {
      series = data.dailySales.map((item) => ({ label: item.date, value: item.total, displayValue: money(item.total) }))
      seriesTitle = reportsCopy.tableTitles.weeklyTrend
      columns.push(reportsCopy.columns.date, reportsCopy.columns.amount)
      rows.push(...data.dailySales.map((item) => ({ id: item.date, cells: [item.date, money(item.total)] })))
    } else if (data.periodKind === 'month') {
      metrics.push({ label: reportsCopy.metrics.monthlySales, value: money(data.monthlySalesTotal) })
    }
  } else if (key === 'movements') {
    columns.push(reportsCopy.columns.reference, reportsCopy.columns.movement, reportsCopy.columns.product, reportsCopy.columns.delta, reportsCopy.columns.after, reportsCopy.columns.createdAt)
    rows.push(...data.stockLedger.map((entry) => ({ id: entry.id, cells: [entry.referenceId, entry.type, entry.productName, `${entry.deltaPhysical} ${entry.unit}`, `${entry.physicalAfter} ${entry.unit}`, entry.time] })))
    tables = [{ title: reportsCopy.tableTitles.stocktakes, columns: [reportsCopy.columns.id, reportsCopy.columns.status, reportsCopy.columns.createdAt], rows: data.stocktakes.map((doc) => ({ id: doc.id, cells: [doc.id, doc.status, doc.createdAt] })) }]
  }

  const supported = key === 'inventory'
    || (key === 'trends' && (data.periodKind === 'week' || data.periodKind === 'month'))
    || (key === 'customers' && data.periodKind === 'month' && customerSummary !== null)
    || ((key === 'overview' || key === 'sales' || key === 'shifts' || key === 'products' || key === 'returns' || key === 'stores') && data.periodKind === 'day' && summary !== null)
    || ((key === 'receiving' || key === 'movements') && data.periodKind !== 'unsupported')
  if (!supported) notices.push({ tone: 'info', text: reportsCopy.unavailableDateRange })
  if (!supported && key !== 'inventory') {
    metrics.splice(0)
    series = undefined
    rows.splice(0)
    columns.splice(0)
    tables = undefined
    transactionDetail = undefined
  }
  if (key === 'customers' && customerSummary && customerSummary.unpaidTotal > 0) {
    notices.push({ tone: 'info', text: reportsCopy.metricDetails.unpaidExcluded })
  }
  if (key === 'sales' && supported) transactionDetail = data.transactionDetail ? {
    id: data.transactionDetail.id,
    timestamp: data.transactionDetail.timestamp,
    storeName: data.transactionDetail.storeName,
    channel: data.transactionDetail.channel,
    status: data.transactionDetail.status,
    cashierName: data.transactionDetail.cashierName,
    shiftId: data.transactionDetail.shiftId,
    totalAmount: data.transactionDetail.totalAmount,
    refundAmount: data.transactionDetail.refundAmount,
    stockMutations: data.transactionDetail.stockMutations,
    viewedBy: data.transactionDetail.viewedBy,
    lines: data.transactionDetail.lines,
  } : undefined

  return {
    section,
    title: titleFor(key),
    description: reportsCopy.descriptions[key as keyof typeof reportsCopy.descriptions],
    fromDate: dates.fromDate,
    toDate: dates.toDate,
    storeId: data.store.id,
    storeOptions: data.storeOptions.map((store) => ({ id: store.id, name: store.name })),
    metrics,
    series,
    seriesTitle,
    tableTitle,
    columns,
    rows,
    tables,
    notices,
    emptyMessage: data.periodKind === 'unsupported' ? reportsCopy.unavailableDateRange : reportsCopy.noData,
    timezoneLabel: reportsCopy.timezoneHint,
    asOfLabel: key === 'inventory' ? reportsCopy.inventoryAsOf(data.generatedAt) : undefined,
    exportEnabled: false,
    exportReason: reportsCopy.exportUnavailable,
    transactionDetail,
  }
}

export function ReportsWorkspace({ api, session, scope, section }: Readonly<{ api: CandidateApi; session: Session; scope: StoreScope; section: string }>) {
  const key = routeKey(section)
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState<ReportsFilters>(() => queryDates(searchParams, key, scope.storeId))
  const [data, setData] = useState<ReportsViewModel>(() => {
    try {
      return toViewModel(api.reports(session, scope, { fromDate: query.fromDate, toDate: nextDate(query.toDate) }), section, query)
    } catch (error) {
      return unavailableModel(section, scope, query, error instanceof ApiError && error.code === 'FORBIDDEN' ? 'denied' : 'unavailable')
    }
  })

  useEffect(() => {
    setQuery((current) => ({ ...current, storeId: scope.storeId }))
  }, [scope.storeId])

  function applyFilters(filters: ReportsFilters) {
    const targetScope = session.stores.find((store) => store.storeId === filters.storeId)
    if (!targetScope) {
      setData(unavailableModel(section, scope, filters, 'denied'))
      return
    }
    if (filters.storeId !== scope.storeId) {
      const params = new URLSearchParams({ fromDate: filters.fromDate, toDate: filters.toDate })
      navigate(`${workspace(filters.storeId, section)}?${params.toString()}`)
      return
    }
    setQuery(filters)
    const params = new URLSearchParams({ fromDate: filters.fromDate, toDate: filters.toDate })
    setSearchParams(params)
    try {
      setData(toViewModel(api.reports(session, targetScope, { fromDate: filters.fromDate, toDate: nextDate(filters.toDate) }), section, filters))
    } catch (error) {
      setData(unavailableModel(section, targetScope, filters, error instanceof ApiError && error.code === 'FORBIDDEN' ? 'denied' : 'unavailable'))
    }
  }

  return <ReportsScreens section={section} data={data} onFilterChange={applyFilters} />
}
