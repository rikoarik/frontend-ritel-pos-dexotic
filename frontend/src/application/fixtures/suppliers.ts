import type { ReceivingDocument, Supplier, SupplierRejection } from '../contracts/suppliers'

export const supplierSeed: Supplier[] = [{
  id: 'cv-sumber-pangan', code: 'SUP-001', name: 'CV Sumber Pangan', contactName: 'Ibu Wati', phone: '0812 3456 7001',
  email: '—', address: '—', status: 'Aktif', notes: '', productSummary: 'Beras, gula, minyak', lastReceipt: '26 Nov · SJ-2026-041', catalog: [
    { productId: 'brs-pnd-5kg', productName: 'Beras Pandan Wangi 5 kg', sku: 'BRS-PND-5KG', barcode: '8991002100451', unit: 'sak', sellPrice: 72000, unitCost: 64500, sourceReceipt: 'SJ-2026-041', receivedQty: 20 },
    { productId: 'gul-pas-1kg', productName: 'Gula Pasir Putih 1 kg', sku: 'GUL-PAS-1KG', barcode: '8991002100307', unit: 'bungkus', sellPrice: 17000, unitCost: 15800 },
    { productId: 'myk-grg-2l', productName: 'Minyak Goreng 2 L', sku: 'MYK-GRG-2L', barcode: '8991002100129', unit: 'pouch', sellPrice: 34000, unitCost: 30800 },
  ],
}, {
  id: 'ud-berkah-minyak', code: 'SUP-002', name: 'UD Berkah Minyak', contactName: 'Pak Darman', phone: '0812 3456 7002', email: '—', address: '—', status: 'Aktif', notes: '', productSummary: 'Minyak & bumbu', lastReceipt: '25 Nov · SJ-2026-040',
}, {
  id: 'tani-makmur', code: 'SUP-003', name: 'Tani Makmur', contactName: 'Pak Yusuf', phone: '0812 3456 7003', email: '—', address: '—', status: 'Aktif', notes: '', productSummary: 'Telur ayam', lastReceipt: '24 Nov · SJ-2026-039',
}, {
  id: 'ud-sinar-lama', code: 'SUP-004', name: 'UD Sinar Lama', contactName: 'Ibu Nani', phone: '0812 3456 7004', email: '—', address: '—', status: 'Nonaktif', notes: '', productSummary: 'Tidak ada produk aktif',
}]

export const receivingSeed: ReceivingDocument[] = [{
  id: 'SJ-2026-042', supplierId: 'cv-sumber-pangan', supplierName: 'CV Sumber Pangan', deliveryNote: 'SJ-2026-042',
  receivedAt: '27 Nov 2026 · 10:12 WIB', summary: '2 SKU · Belum tercatat', status: 'Draf', createdBy: 'Petugas Stok', lines: [
    { productId: 'gul-pas-1kg', sku: 'GUL-PAS-1KG', productName: 'Gula Pasir Putih 1 kg', unit: 'bungkus', deliveredQty: 20, inspectedQty: 20, acceptedQty: 19, rejectedQty: 1, unitCost: 15800 },
    { productId: 'myk-grg-2l', sku: 'MYK-GRG-2L', productName: 'Minyak Goreng 2 L', unit: 'pouch', deliveredQty: 12, inspectedQty: 12, acceptedQty: 12, rejectedQty: 0, unitCost: 30800 },
  ],
}, {
  id: 'SJ-2026-041', supplierId: 'cv-sumber-pangan', supplierName: 'CV Sumber Pangan', deliveryNote: 'SJ-2026-041',
  receivedAt: '26 Nov 2026 · 16:40 WIB', summary: '20 sak layak', status: 'Tercatat', createdBy: 'Budi Santoso', lines: [],
}, {
  id: 'SJ-2026-040', supplierId: 'ud-berkah-minyak', supplierName: 'UD Berkah Minyak', deliveryNote: 'SJ-2026-040', receivedAt: '25 Nov 2026 · 14:20 WIB', summary: '24 botol layak', status: 'Tercatat', createdBy: 'Riwayat', lines: [],
}, {
  id: 'SJ-2026-039', supplierId: 'tani-makmur', supplierName: 'Tani Makmur', deliveryNote: 'SJ-2026-039', receivedAt: '24 Nov 2026 · 10:15 WIB', summary: '20 kg layak · 1 ditolak', status: 'Tercatat', createdBy: 'Riwayat', lines: [],
}]

export const supplierRejectionsSeed: SupplierRejection[] = [{
  id: 'RJ-SJ-2026-042-01', documentId: 'SJ-2026-042', supplierName: 'CV Sumber Pangan',
  productName: 'Gula Pasir Putih 1 kg', qty: 1, unit: 'bungkus', reason: 'Kemasan sobek', recordedAt: '27 Nov 2026 · 10:12 WIB',
}, {
  id: 'RJ-SJ-2026-039-01', documentId: 'SJ-2026-039', supplierName: 'Tani Makmur', productName: 'Telur', qty: 1, unit: 'kg', reason: 'Ditolak saat penerimaan', recordedAt: '24 Nov 2026',
}]
