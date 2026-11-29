import { apiErrorCopy } from '../../copy/apiErrors'
import type { CandidateApi, ReceivingDocument, ReceivingLine, SupplierData, SupplierProduct, StockLedgerEntry } from '../contracts'
import { ApiError } from '../contracts'
import type { MockContext } from './context'
import { recomputeSellable } from './helpers'

function stripSupplierProductCost(product: SupplierProduct): SupplierProduct {
  return Object.fromEntries(Object.entries(product).filter(([key]) => key !== 'privateHpp')) as SupplierProduct
}
function receiptForRole(document: ReceivingDocument, canViewCosts: boolean): ReceivingDocument {
  if (canViewCosts) return structuredClone(document)
  return structuredClone({ ...document, lines: document.lines.map((line) => Object.fromEntries(Object.entries(line).filter(([key]) => key !== 'unitCost')) as ReceivingLine) })
}

export function createSuppliersApi(context: MockContext): Pick<CandidateApi, 'suppliers' | 'saveSupplier' | 'deactivateSupplier' | 'saveReceivingDraft' | 'postReceiving' | 'checkReceiving'> {
  const { requireStore, isPrimaryFixture, suppliers, receivingDocuments, supplierRejections, receivingByKey, products, stockLedger, nowLabel } = context
  return {
    suppliers(session, scope): SupplierData {
      requireStore(session, scope, ['operations', 'admin'])
      // Match the existing inventory adapter's explicit HPP grant for inventory roles.
      const canViewCosts = session.role === 'admin' || session.role === 'operations'
      const docs = receivingDocuments.map((doc) => ({ ...doc, lines: doc.lines.map((line) => canViewCosts ? line : Object.fromEntries(Object.entries(line).filter(([key]) => key !== 'unitCost')) as ReceivingLine) }))
      const supplierRows = suppliers.map((supplier) => ({ ...supplier, catalog: supplier.catalog?.map((price) => canViewCosts ? price : Object.fromEntries(Object.entries(price).filter(([key]) => key !== 'unitCost')) as NonNullable<typeof price>) }))
      return structuredClone({
        suppliers: supplierRows,
        documents: docs,
        rejections: supplierRejections,
        products: products.map((product) => canViewCosts ? product : stripSupplierProductCost(product)),
        canManageSuppliers: session.role === 'admin', canViewCosts, canPostReceiving: session.role === 'admin',
      })
    },
    saveSupplier(session, scope, values) {
      requireStore(session, scope, ['admin'])
      if (!isPrimaryFixture(scope)) throw new ApiError('FORBIDDEN', apiErrorCopy.inventoryStoreNotReady)
      const name = values.name.trim()
      const phone = values.phone.trim()
      const email = values.email.trim()
      if (!name || !phone) throw new ApiError('VALIDATION_ERROR', apiErrorCopy.supplierNameAndPhoneRequired)
      if (suppliers.some((item) => item.id !== values.id && (item.name.toLocaleLowerCase('id') === name.toLocaleLowerCase('id') || (email && item.email.toLocaleLowerCase('id') === email.toLocaleLowerCase('id'))))) {
        throw new ApiError('CONFLICT', apiErrorCopy.duplicateSupplier)
      }
      const current = values.id ? suppliers.find((item) => item.id === values.id) : undefined
      if (values.id && !current) throw new ApiError('NOT_FOUND', apiErrorCopy.supplierNotFound)
      const saved = { ...values, catalog: current?.catalog ?? values.catalog, code: values.code || `SUP-${String(suppliers.length + 1).padStart(3, '0')}`, id: current?.id ?? `supplier-${String(suppliers.length + 1).padStart(3, '0').toLowerCase()}`, name, phone, email, address: values.address.trim(), contactName: values.contactName.trim(), notes: values.notes.trim() }
      if (current) suppliers[suppliers.indexOf(current)] = saved
      else suppliers.unshift(saved)
      return structuredClone(saved)
    },
    deactivateSupplier(session, scope, supplierId) {
      requireStore(session, scope, ['admin'])
      const current = suppliers.find((item) => item.id === supplierId)
      if (!current) throw new ApiError('NOT_FOUND', apiErrorCopy.supplierNotFound)
      const saved = { ...current, status: 'Nonaktif' as const }
      suppliers[suppliers.indexOf(current)] = saved
      return structuredClone(saved)
    },
    saveReceivingDraft(session, scope, values) {
      requireStore(session, scope, ['operations', 'admin'])
      if (!isPrimaryFixture(scope)) throw new ApiError('FORBIDDEN', apiErrorCopy.inventoryStoreNotReady)
      const supplier = suppliers.find((item) => item.id === values.supplierId && item.status === 'Aktif')
      if (!supplier) throw new ApiError('VALIDATION_ERROR', apiErrorCopy.supplierActiveRequired)
      if (!values.deliveryNote.trim() || !values.lines.length) throw new ApiError('VALIDATION_ERROR', apiErrorCopy.supplierDeliveryRequired)
      const seen = new Set<string>()
      const lines: ReceivingLine[] = values.lines.map((line) => {
        const product = products.find((item) => item.id === line.productId)
        if (!product || seen.has(product.id)) throw new ApiError('VALIDATION_ERROR', apiErrorCopy.invalidReceivingLine)
        seen.add(product.id)
        const deliveredQty = 'deliveredQty' in line ? line.deliveredQty : 0
        const inspectedQty = 'inspectedQty' in line ? line.inspectedQty : 0
        const acceptedQty = line.acceptedQty
        const rejectedQty = line.rejectedQty
        if (![deliveredQty, inspectedQty, acceptedQty, rejectedQty].every((n) => Number.isInteger(n) && n >= 0) || deliveredQty !== inspectedQty || inspectedQty !== acceptedQty + rejectedQty) {
          throw new ApiError('VALIDATION_ERROR', apiErrorCopy.receivingMismatch)
        }
        const unitCost = (session.role === 'admin' || session.role === 'operations') && 'unitCost' in line && Number.isInteger(line.unitCost) ? line.unitCost : product.privateHpp
        return { productId: product.id, sku: product.sku, productName: product.name, unit: product.unit, deliveredQty, inspectedQty, acceptedQty, rejectedQty, unitCost }
      })
      const duplicate = receivingDocuments.some((doc) => doc.deliveryNote.toLowerCase() === values.deliveryNote.trim().toLowerCase() && doc.id !== ('id' in values ? values.id : undefined))
      if (duplicate) throw new ApiError('CONFLICT', apiErrorCopy.duplicateDeliveryNote)
      const existing = 'id' in values && values.id ? receivingDocuments.find((doc) => doc.id === values.id && doc.status === 'Draf') : undefined
      const doc: ReceivingDocument = { id: existing?.id ?? `SJ-DRAF-${String(receivingDocuments.length + 1).padStart(3, '0')}`, supplierId: supplier.id, supplierName: supplier.name,
        deliveryNote: values.deliveryNote.trim(), receivedAt: values.receivedAt, status: 'Draf', createdBy: session.name, lines }
      if (existing) receivingDocuments[receivingDocuments.indexOf(existing)] = doc
      else receivingDocuments.unshift(doc)
      return receiptForRole(doc, session.role === 'admin' || session.role === 'operations')
    },
    postReceiving(session, scope, documentId, { idempotencyKey }) {
      requireStore(session, scope, ['admin'])
      if (!isPrimaryFixture(scope)) throw new ApiError('FORBIDDEN', apiErrorCopy.inventoryStoreNotReady)
      if (!idempotencyKey.trim()) throw new ApiError('VALIDATION_ERROR', apiErrorCopy.receivingKeyRequired)
      const doc = receivingDocuments.find((item) => item.id === documentId)
      if (!doc) throw new ApiError('NOT_FOUND', apiErrorCopy.receivingNotFound)
      const priorId = receivingByKey.get(idempotencyKey)
      if (priorId && priorId !== documentId) throw new ApiError('CONFLICT', apiErrorCopy.receivingKeyConflict)
      if (doc.status === 'Tercatat') {
        if (doc.idempotencyKey !== idempotencyKey) throw new ApiError('CONFLICT', apiErrorCopy.receivingAlreadyPosted)
        return structuredClone(doc)
      }
      for (const line of doc.lines) {
        if (line.inspectedQty !== line.acceptedQty + line.rejectedQty || line.deliveredQty !== line.inspectedQty) throw new ApiError('VALIDATION_ERROR', apiErrorCopy.receivingLineMismatch)
      }
      for (const line of doc.lines) {
        if (line.acceptedQty <= 0) continue
        const productIndex = products.findIndex((item) => item.id === line.productId)
        const product = products[productIndex]
        if (!product) throw new ApiError('NOT_FOUND', apiErrorCopy.receivingProductNotFound)
        const updated = recomputeSellable({ ...product, physical: product.physical + line.acceptedQty })
        products[productIndex] = updated
        const entry: StockLedgerEntry = { id: `LED-${doc.id}-${line.sku}`, time: nowLabel(), productId: product.id, sku: product.sku, productName: product.name,
          unit: product.unit, type: 'SUPPLIER_RECEIPT', deltaPhysical: line.acceptedQty, deltaReserved: 0, physicalAfter: updated.physical, reservedAfter: updated.reserved,
          sellableAfter: updated.sellable, referenceId: doc.id, actor: session.name, note: `Penerimaan ${doc.deliveryNote}` }
        if (!stockLedger.some((item) => item.id === entry.id)) stockLedger.unshift(entry)
      }
      const posted = { ...doc, status: 'Tercatat' as const, idempotencyKey }
      receivingDocuments[receivingDocuments.indexOf(doc)] = posted
      receivingByKey.set(idempotencyKey, doc.id)
      return receiptForRole(posted, true)
    },
    checkReceiving(session, scope, idempotencyKey) {
      requireStore(session, scope, ['admin', 'operations'])
      const id = receivingByKey.get(idempotencyKey)
      const doc = receivingDocuments.find((item) => item.id === id)
      return doc ? receiptForRole(doc, session.role === 'admin' || session.role === 'operations') : null
    },
  }
}
