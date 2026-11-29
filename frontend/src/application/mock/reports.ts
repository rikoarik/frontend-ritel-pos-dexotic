import { apiErrorCopy } from '../../copy/apiErrors'
import { activePosShiftSeed, closedPosShiftsSeed, reportDailySalesSeed, reportProductSalesSeed, reportSnapshotA, reportThirtyDaySalesTotal } from '../fixtures'
import { crmSeed } from '../fixtures'
import { primaryStore, stores } from '../fixtures'
import { ApiError } from '../contracts'
import type { CandidateApi, ReportPeriodKind, ReportQuery } from '../contracts'
import type { MockContext } from './context'
import { sameStore } from './helpers'

function periodKind(query: ReportQuery): ReportPeriodKind {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(query.fromDate) || !/^\d{4}-\d{2}-\d{2}$/.test(query.toDate)
    || query.fromDate >= query.toDate || Number.isNaN(Date.parse(`${query.fromDate}T00:00:00Z`))
    || Number.isNaN(Date.parse(`${query.toDate}T00:00:00Z`))) {
    throw new ApiError('VALIDATION_ERROR', apiErrorCopy.invalidDateRange)
  }
  if (query.fromDate === '2026-11-27' && query.toDate === '2026-11-28') return 'day'
  if (query.fromDate === '2026-11-21' && query.toDate === '2026-11-28') return 'week'
  if (query.fromDate === '2026-10-29' && query.toDate === '2026-11-28') return 'month'
  return 'unsupported'
}

export function createReportsApi(context: MockContext): Pick<CandidateApi, 'reports'> {
  return {
    reports(session, scope, query) {
      const store = context.requireStore(session, scope, ['admin'])
      const period = periodKind(query)
      const permittedStores = stores.filter((candidate) => candidate.organizationId === scope.organizationId
        && session.stores.some((grant) => sameStore(grant, candidate)))
      const primary = sameStore(scope, primaryStore)
      const periodValues = period === 'day' ? reportSnapshotA : null
      const summary = primary && periodValues ? {
        paidTotal: periodValues.paidTotal,
        paidCount: periodValues.paidCount,
        directTotal: periodValues.directTotal,
        directCount: periodValues.directCount,
        pickupTotal: periodValues.pickupTotal,
        pickupCount: periodValues.pickupCount,
        unpaidTotal: periodValues.unpaidTotal,
        unpaidCount: periodValues.unpaidCount,
        approvedRefundTotal: periodValues.approvedRefundTotal,
        expectedCash: periodValues.expectedCash,
        countedCash: periodValues.countedCash,
        variance: periodValues.variance,
      } : null
      const transaction = primary && periodValues ? context.posSales.find((sale) => sale.id === 'TRX-081-042') : undefined
      const transactionMutations = transaction ? context.stockLedger
        .filter((entry) => entry.referenceId === transaction.id && entry.type === 'POS_SALE')
        .map((entry) => ({ label: entry.productName, delta: entry.deltaPhysical, unit: entry.unit })) : []
      const categoryTotals = new Map<string, number>()
      if (primary && period === 'day') {
        for (const row of reportProductSalesSeed) {
          const category = context.products.find((product) => product.id === row.productId)?.category
          if (category) categoryTotals.set(category, (categoryTotals.get(category) ?? 0) + row.salesAmount)
        }
      }
      const activityOrders = primary
        ? context.onlineOrders.filter((order) => order.paymentStatus === 'Belum Lunas' && !['CANCELLED', 'EXPIRED'].includes(order.status))
        : []
      const asIsoDate = (label: string) => {
        const match = label.match(/(\d{1,2}) (Jan|Feb|Mar|Apr|Mei|May|Jun|Jul|Agu|Aug|Sep|Okt|Oct|Nov|Des|Dec) (\d{4})/)
        if (!match) return undefined
        const months: Record<string, string> = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', Mei: '05', May: '05', Jun: '06', Jul: '07', Agu: '08', Aug: '08', Sep: '09', Okt: '10', Oct: '10', Nov: '11', Des: '12', Dec: '12' }
        return `${match[3]}-${months[match[2] ?? ''] ?? '01'}-${(match[1] ?? '').padStart(2, '0')}`
      }
      const inRange = (label: string) => {
        const date = asIsoDate(label)
        return Boolean(date && date >= query.fromDate && date < query.toDate)
      }
      return structuredClone({
        scope,
        store,
        storeOptions: permittedStores,
        generatedAt: primary && periodValues ? reportSnapshotA.generatedAt : '—',
        periodKind: primary ? period : 'unsupported',
        summary,
        hourlySales: primary && period === 'day' ? reportSnapshotA.hourlySales : [],
        productSales: primary && period === 'day' ? reportProductSalesSeed : [],
        categorySales: [...categoryTotals].map(([category, salesAmount]) => ({ category, salesAmount })),
        inventory: primary ? context.products.map(({ sku, name, unit, physical, reserved, sellable, damaged, minStock }) => ({
          sku, name, unit, physical, reserved, available: sellable, damaged, minStock,
        })) : [],
        shifts: primary ? [
          { ...activePosShiftSeed, countedCash: reportSnapshotA.countedCash, variance: reportSnapshotA.variance },
          ...closedPosShiftsSeed,
        ].filter((shift) => inRange(shift.openedAt)) : [],
        refundRequests: primary ? context.posReturns.filter((request) => inRange(request.submittedAt)) : [],
        customerSummary: primary && period === 'month' ? crmSeed.summary : null,
        receivingDocuments: primary ? context.receivingDocuments
          .filter((document) => document.status === 'Tercatat')
          .filter((document) => inRange(document.receivedAt))
          .map(({ id, status, receivedAt, summary: receiptSummary }) => ({ id, status, createdAt: receivedAt, summary: receiptSummary })) : [],
        dailySales: primary && period === 'week' ? reportDailySalesSeed : [],
        monthlySalesTotal: primary && period === 'month' ? reportThirtyDaySalesTotal : 0,
        stockLedger: primary ? context.stockLedger.filter((entry) => inRange(entry.time)) : [],
        stocktakes: primary ? context.stocktakes.filter((document) => inRange(document.createdAt)) : [],
        unpaidOrders: activityOrders.map(({ id, status, totalAmount, createdAt }) => ({ id, status, amount: totalAmount, createdAt })),
        transactionDetail: transaction && period === 'day' ? {
          id: transaction.id,
          timestamp: transaction.completedAt,
          channel: transaction.channel,
          status: 'Lunas Tunai' as const,
          totalAmount: transaction.totalAmount,
          storeName: store.name,
          cashierName: transaction.cashierName,
          shiftId: transaction.shiftId,
          refundAmount: reportSnapshotA.approvedRefundTotal,
          stockMutations: transactionMutations,
          viewedBy: { name: session.name, roleLabel: session.roleLabel },
          lines: transaction.items.map((item) => ({
            label: `${item.name} · ${item.qty} ${item.unit}`,
            value: `Rp ${item.subtotal.toLocaleString('id-ID')}`,
          })),
        } : undefined,
        storeComparison: permittedStores.map((candidate) => ({
          id: candidate.id,
          name: candidate.name,
          publication: candidate.publication,
          paidTotal: candidate.id === primaryStore.id && period === 'day' ? reportSnapshotA.paidTotal : null,
          paidCount: candidate.id === primaryStore.id && period === 'day' ? reportSnapshotA.paidCount : null,
        })),
      })
    },
  }
}
