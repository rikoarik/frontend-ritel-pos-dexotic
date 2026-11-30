import { apiErrorCopy } from '../../copy/apiErrors'
import { ApiError } from '../contracts'
import type { CandidateApi, PosHoldDraft, PosShift } from '../contracts'
import { crmSeed } from '../fixtures'

import type { MockContext } from './context'
import { orderStoreId, stripPrivateHpp } from './helpers'

export function createPosApi(context: MockContext): Pick<CandidateApi, 'pos' | 'openPosShift' | 'savePosHoldDraft' | 'deletePosHoldDraft'> {
  const {
    products,
    onlineOrders,
    state,
    closedShifts,
    posSales,
    holdDrafts,
    posReturns,
    requireStore,
    isPrimaryFixture,
    nowLabel,
    computeUnpaidOrdersStats,
  } = context
  return {
    pos(session, scope) {
      const store = requireStore(session, scope, ['cashier', 'admin'])
      if (!isPrimaryFixture(scope)) {
        return structuredClone({
          store,
          activeShift: null,
          closedShifts: [],
          products: [],
          customers: [],
          readyOrders: [],
          pickupLookupOrders: [],
          sales: [],
          holdDrafts: [],
          returns: [],
          unpaidOrdersCount: 0,
          unpaidOrdersTotal: 0,
        })
      }
      const unpaid = computeUnpaidOrdersStats()
      const storeOrders = onlineOrders.filter((order) => orderStoreId(order) === scope.storeId)
      return structuredClone({
        store,
        activeShift: state.activeShift,
        closedShifts,
        products: products.map(stripPrivateHpp),
        customers: crmSeed.customers.map((c) => ({
          id: c.id,
          name: c.name,
          phoneMasked: c.phone,
          memberId: c.memberId,
          status: c.status,
        })),
        readyOrders: storeOrders.filter((o) => o.status === 'READY'),
        pickupLookupOrders: storeOrders.filter((o) => Boolean(o.pickupCode)),
        sales: posSales,
        holdDrafts,
        returns: posReturns,
        unpaidOrdersCount: unpaid.count,
        unpaidOrdersTotal: unpaid.total,
      })
    },

    openPosShift(session, scope, values) {
      requireStore(session, scope, ['cashier', 'admin'])
      if (!isPrimaryFixture(scope)) throw new ApiError('FORBIDDEN', apiErrorCopy.shiftStoreNotReady)
      if (state.activeShift) throw new ApiError('CONFLICT', apiErrorCopy.activeShiftExists(state.activeShift.id))
      if (!Number.isInteger(values.openingCash) || values.openingCash < 0) {
        throw new ApiError('VALIDATION_ERROR', apiErrorCopy.invalidOpeningCash)
      }
      const nextShift: PosShift = {
        id: `SHF-0${82 + closedShifts.length}`,
        cashierName: session.name,
        openedAt: nowLabel(),
        status: 'Aktif',
        openingCash: values.openingCash,
        directSalesCount: 0,
        directSalesTotal: 0,
        pickupSalesCount: 0,
        pickupSalesTotal: 0,
        paidCount: 0,
        paidTotal: 0,
        expectedCash: values.openingCash,
      }
      state.activeShift = nextShift
      return structuredClone(nextShift)
    },

    savePosHoldDraft(session, scope, values) {
      requireStore(session, scope, ['cashier', 'admin'])
      if (!isPrimaryFixture(scope)) throw new ApiError('FORBIDDEN', apiErrorCopy.inactiveStore)
      if (!values.items.length) throw new ApiError('VALIDATION_ERROR', apiErrorCopy.emptyHoldDraft)
      const nextNum = holdDrafts.length + 1
      const draft: PosHoldDraft = {
        id: `HLD-${String(nextNum).padStart(2, '0')}`,
        label: `Draf #HLD-${String(nextNum).padStart(2, '0')}`,
        customerName: values.customerName.trim() || 'Pembeli Anonim',
        createdAt: 'Baru saja',
        items: values.items.map((item) => ({ productId: item.productId, qty: item.qty })),
      }
      holdDrafts.unshift(draft)
      return structuredClone(draft)
    },

    deletePosHoldDraft(session, scope, draftId) {
      requireStore(session, scope, ['cashier', 'admin'])
      const index = holdDrafts.findIndex((item) => item.id === draftId)
      if (index === -1) throw new ApiError('NOT_FOUND', apiErrorCopy.draftNotFound)
      holdDrafts.splice(index, 1)
    },
  }
}
