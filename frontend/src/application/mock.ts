import type { CandidateApi } from './contracts'
import { createMockContext } from './mock/context'
import { createWorkspaceApi } from './mock/workspace'
import { createPosApi } from './mock/pos'
import { createSalesApi } from './mock/sales'
import { createOrdersApi } from './mock/orders'
import { createInventoryApi } from './mock/inventory'
import { createSuppliersApi } from './mock/suppliers'
import { createReportsApi } from './mock/reports'

export function createMockApi(): CandidateApi {
  const context = createMockContext()
  return {
    ...createWorkspaceApi(context),
    ...createPosApi(context),
    ...createSalesApi(context),
    ...createOrdersApi(context),
    ...createInventoryApi(context),
    ...createSuppliersApi(context),
    ...createReportsApi(context),
  }
}
