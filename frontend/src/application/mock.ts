import type { CandidateApi, CustomerApi, CustomerPreviewApi } from './contracts'
import { createMockContext } from './mock/context'
import type { MockContextOptions } from './mock/context'
import { createWorkspaceApi } from './mock/workspace'
import { createPosApi } from './mock/pos'
import { createSalesApi } from './mock/sales'
import { createOrdersApi } from './mock/orders'
import { createInventoryApi } from './mock/inventory'
import { createSuppliersApi } from './mock/suppliers'
import { createReportsApi } from './mock/reports'
import { createCustomerPreviewApi } from './mock/customerPreview'
import { createCustomerAuthApi } from './mock/customerAuth'
import { createCustomerCommerceApi } from './mock/customerCommerce'
import { createPickupApi } from './mock/pickup'

export type MockApi = CandidateApi & CustomerPreviewApi & CustomerApi

export function createMockApi(options: MockContextOptions = {}): MockApi {
  const context = createMockContext(options)
  return {
    ...createWorkspaceApi(context),
    ...createPosApi(context),
    ...createSalesApi(context),
    ...createOrdersApi(context),
    ...createInventoryApi(context),
    ...createSuppliersApi(context),
    ...createReportsApi(context),
    ...createCustomerPreviewApi(context),
    ...createCustomerAuthApi(context),
    ...createCustomerCommerceApi(context),
    ...createPickupApi(context),
  }
}
