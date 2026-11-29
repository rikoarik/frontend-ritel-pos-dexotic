import type { RetailProduct } from './retail'
export type SupplierProduct = Omit<RetailProduct, 'privateHpp'> & { privateHpp?: number }

export type Supplier = Readonly<{
  id: string; code: string; name: string; contactName: string; phone: string; email: string; address: string
  status: 'Aktif' | 'Nonaktif'; notes: string; productSummary?: string; lastReceipt?: string
  catalog?: readonly SupplierPriceEntry[]
}>
export type SupplierPriceEntry = Readonly<{ productId: string; productName: string; sku: string; barcode?: string; unit: string; sellPrice?: number; unitCost?: number; sourceReceipt?: string; receivedQty?: number }>
export type ReceivingLine = Readonly<{
  productId: string; sku: string; productName: string; unit: string
  deliveredQty: number; inspectedQty: number; acceptedQty: number; rejectedQty: number; unitCost?: number
}>
export type ReceivingDocument = Readonly<{
  id: string; supplierId: string; supplierName: string; deliveryNote: string; receivedAt: string; summary?: string
  status: 'Draf' | 'Tercatat'; createdBy: string; lines: readonly ReceivingLine[]; idempotencyKey?: string
}>
export type SupplierRejection = Readonly<{ id: string; documentId: string; supplierName: string; productName: string; qty: number; unit: string; reason: string; recordedAt: string }>
export type SupplierData = Readonly<{
  suppliers: readonly Supplier[]; documents: readonly ReceivingDocument[]; rejections: readonly SupplierRejection[]
  products: readonly SupplierProduct[]; canManageSuppliers: boolean; canViewCosts: boolean; canPostReceiving: boolean
}>
