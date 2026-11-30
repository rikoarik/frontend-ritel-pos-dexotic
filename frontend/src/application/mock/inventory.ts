import { apiErrorCopy } from '../../copy/apiErrors'
import { ApiError } from '../contracts'
import type { CandidateApi, RetailProduct, StocktakeDocument } from '../contracts'

import type { MockContext } from './context'
import { orderStoreId } from './helpers'

export function createInventoryApi(context: MockContext): Pick<CandidateApi, 'inventory' | 'createProduct' | 'updateProduct' | 'saveProductCategory' | 'deleteProductCategory' | 'createStocktakeDraft'> {
  const {
    products,
    categories,
    onlineOrders,
    stockLedger,
    stocktakes,
    damagedRecords,
    requireStore,
    isPrimaryFixture,
    nowLabel,
    buildUnitsSummary,
    buildCategoriesSummary,
  } = context
  return {
    inventory(session, scope) {
      const store = requireStore(session, scope, ['operations', 'admin'])
      if (!isPrimaryFixture(scope)) {
        return structuredClone({
          store,
          canViewPrivateHpp: true,
          products: [],
          categories: [],
          units: [],
          activeOrders: [],
          ledger: [],
          stocktakes: [],
          damagedRecords: [],
          summary: { totalSkus: 0, lowStockCount: 0, outOfStockCount: 0, reservedSkuCount: 0, damagedTotalUnits: 0 },
        })
      }
      return structuredClone({
        store,
        canViewPrivateHpp: true,
        products,
        categories: buildCategoriesSummary(),
        units: buildUnitsSummary(),
        activeOrders: onlineOrders.filter((o) => orderStoreId(o) === scope.storeId && (o.status === 'NEW' || o.status === 'PREPARING' || o.status === 'READY')),
        ledger: stockLedger,
        stocktakes,
        damagedRecords,
        summary: {
          totalSkus: products.length,
          lowStockCount: products.filter((p) => p.sellable <= p.minStock).length,
          outOfStockCount: products.filter((p) => p.sellable === 0).length,
          reservedSkuCount: products.filter((p) => p.reserved > 0).length,
          damagedTotalUnits: products.reduce((sum, p) => sum + p.damaged, 0),
        },
      })
    },

    createProduct(session, scope, values) {
      requireStore(session, scope, ['operations', 'admin'])
      if (!isPrimaryFixture(scope)) throw new ApiError('FORBIDDEN', apiErrorCopy.productStoreNotReady)
      const sku = values.sku.trim().toUpperCase()
      const name = values.name.trim()
      if (!sku || !name) throw new ApiError('VALIDATION_ERROR', apiErrorCopy.productIdentityRequired)
      if (products.some((p) => p.sku.toUpperCase() === sku)) {
        throw new ApiError('CONFLICT', apiErrorCopy.duplicateSku(sku))
      }
      if (!Number.isInteger(values.price) || values.price <= 0) {
        throw new ApiError('VALIDATION_ERROR', apiErrorCopy.invalidProductPrice)
      }
      if (!Number.isInteger(values.minStock) || values.minStock < 0) {
        throw new ApiError('VALIDATION_ERROR', apiErrorCopy.invalidMinimumStock)
      }
      const created: RetailProduct = {
        id: sku.toLowerCase(),
        sku,
        barcode: values.barcode.trim(),
        name,
        category: values.category,
        unit: values.unit,
        price: values.price,
        privateHpp: Math.max(0, Math.trunc(values.privateHpp)),
        physical: 0,
        reserved: 0,
        sellable: 0,
        damaged: 0,
        minStock: values.minStock,
        published: values.published,
        hasLedger: false,
      }
      products.unshift(created)
      return structuredClone(created)
    },

    updateProduct(session, scope, productId, values) {
      requireStore(session, scope, ['operations', 'admin'])
      if (!isPrimaryFixture(scope)) throw new ApiError('FORBIDDEN', apiErrorCopy.inventoryStoreNotReady)
      const idx = products.findIndex((p) => p.id === productId)
      if (idx === -1) throw new ApiError('NOT_FOUND', apiErrorCopy.productNotFound)
      const name = values.name.trim()
      if (!name) throw new ApiError('VALIDATION_ERROR', apiErrorCopy.productNameRequired)
      if (!Number.isInteger(values.price) || values.price <= 0) {
        throw new ApiError('VALIDATION_ERROR', apiErrorCopy.positiveProductPriceRequired)
      }
      const current = products[idx]
      const updated: RetailProduct = {
        ...current,
        name,
        category: values.category,
        price: values.price,
        privateHpp: values.privateHpp !== undefined ? Math.max(0, Math.trunc(values.privateHpp)) : current.privateHpp,
        minStock: Math.max(0, Math.trunc(values.minStock)),
        published: values.published,
      }
      products[idx] = updated
      return structuredClone(updated)
    },

    saveProductCategory(session, scope, values) {
      requireStore(session, scope, ['operations', 'admin'])
      if (!isPrimaryFixture(scope)) throw new ApiError('FORBIDDEN', apiErrorCopy.inventoryStoreNotReady)
      const name = values.name.trim()
      if (!name) throw new ApiError('VALIDATION_ERROR', apiErrorCopy.categoryNameRequired)
      if (values.id) {
        const idx = categories.findIndex((c) => c.id === values.id)
        if (idx === -1) throw new ApiError('NOT_FOUND', apiErrorCopy.categoryNotFound)
        const oldName = categories[idx].name
        categories[idx] = { ...categories[idx], name, status: values.status }
        for (let i = 0; i < products.length; i += 1) {
          if (products[i].category === oldName) products[i] = { ...products[i], category: name }
        }
        return structuredClone({ ...categories[idx], productCount: products.filter((p) => p.category === name).length })
      }
      if (categories.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
        throw new ApiError('CONFLICT', apiErrorCopy.duplicateCategory(name))
      }
      const created = { id: `cat-${categories.length + 1}`, name, status: values.status }
      categories.push(created)
      return structuredClone({ ...created, productCount: 0 })
    },

    deleteProductCategory(session, scope, categoryId) {
      requireStore(session, scope, ['operations', 'admin'])
      if (!isPrimaryFixture(scope)) throw new ApiError('FORBIDDEN', apiErrorCopy.inventoryStoreNotReady)
      const idx = categories.findIndex((c) => c.id === categoryId)
      if (idx === -1) throw new ApiError('NOT_FOUND', apiErrorCopy.categoryNotFound)
      const count = products.filter((p) => p.category === categories[idx].name).length
      if (count > 0) {
        throw new ApiError('CONFLICT', apiErrorCopy.categoryInUse(count))
      }
      categories.splice(idx, 1)
    },

    createStocktakeDraft(session, scope, values) {
      requireStore(session, scope, ['operations', 'admin'])
      if (!isPrimaryFixture(scope)) throw new ApiError('FORBIDDEN', apiErrorCopy.inventoryStoreNotReady)
      const product = products.find((p) => p.id === values.productId)
      if (!product) throw new ApiError('NOT_FOUND', apiErrorCopy.productNotFound)
      if (!Number.isInteger(values.countedPhysical) || values.countedPhysical < 0) {
        throw new ApiError('VALIDATION_ERROR', apiErrorCopy.invalidPhysicalCount)
      }
      if (values.countedPhysical < product.reserved) {
        throw new ApiError(
          'CONFLICT',
          apiErrorCopy.belowReservation(product.reserved, product.unit),
        )
      }
      const doc: StocktakeDocument = {
        id: `OPN-2026-0${20 + stocktakes.length}`,
        status: 'Draf',
        createdAt: nowLabel(),
        createdBy: session.name,
        note: values.note.trim() || 'Draf hitung fisik baru.',
        lines: [
          {
            productId: product.id,
            sku: product.sku,
            productName: product.name,
            unit: product.unit,
            draftBaselinePhysical: product.physical,
            currentSystemPhysical: product.physical,
            reserved: product.reserved,
            countedPhysical: values.countedPhysical,
          },
        ],
      }
      stocktakes.unshift(doc)
      return structuredClone(doc)
    },
  }
}
