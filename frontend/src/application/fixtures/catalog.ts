import type { RetailProduct, ProductCategory, ProductUnitCode } from '../contracts'

export const retailProductsSeed: readonly RetailProduct[] = [
  { id: 'brs-pnd-5kg', sku: 'BRS-PND-5KG', barcode: '8991002100451', name: 'Beras Pandan Wangi 5 kg', category: 'Beras & Pokok', unit: 'sak', price: 72000, privateHpp: 64500, physical: 100, reserved: 3, sellable: 97, damaged: 2, minStock: 20, published: true, hasLedger: true },
  { id: 'myk-grg-1l', sku: 'MYK-GRG-1L', barcode: '8991002100112', name: 'Minyak Goreng 1 L', category: 'Minyak & Bumbu', unit: 'botol', price: 17500, privateHpp: 15200, physical: 48, reserved: 6, sellable: 42, damaged: 0, minStock: 15, published: true, hasLedger: true },
  { id: 'myk-grg-2l', sku: 'MYK-GRG-2L', barcode: '8991002100129', name: 'Minyak Goreng 2 L', category: 'Minyak & Bumbu', unit: 'pouch', price: 34000, privateHpp: 30800, physical: 5, reserved: 2, sellable: 3, damaged: 0, minStock: 10, published: true, hasLedger: true },
  { id: 'gul-pas-1kg', sku: 'GUL-PAS-1KG', barcode: '8991002100307', name: 'Gula Pasir Putih 1 kg', category: 'Gula & Pemanis', unit: 'bungkus', price: 17000, privateHpp: 15800, physical: 2, reserved: 2, sellable: 0, damaged: 1, minStock: 15, published: true, hasLedger: true },
  { id: 'kcp-mns-550', sku: 'KCP-MNS-550', barcode: '8991002100512', name: 'Kecap Manis 550 ml', category: 'Minyak & Bumbu', unit: 'botol', price: 18500, privateHpp: 19000, physical: 26, reserved: 2, sellable: 24, damaged: 0, minStock: 10, published: true, hasLedger: true },
  { id: 'tlr-aym-1kg', sku: 'TLR-AYM-1KG', barcode: '8991002100604', name: 'Telur Ayam Negeri 1 kg', category: 'Protein Segar', unit: 'kg', price: 28000, privateHpp: 24500, physical: 18, reserved: 2, sellable: 16, damaged: 1, minStock: 12, published: true, hasLedger: true },
  { id: 'grm-dpr-500', sku: 'GRM-DPR-500', barcode: '8991002100710', name: 'Garam Dapur 500 g', category: 'Minyak & Bumbu', unit: 'bungkus', price: 4500, privateHpp: 3400, physical: 65, reserved: 0, sellable: 65, damaged: 0, minStock: 15, published: true, hasLedger: true },
  { id: 'tpg-trg-1kg', sku: 'TPG-TRG-1KG', barcode: '8991002100826', name: 'Tepung Terigu 1 kg', category: 'Beras & Pokok', unit: 'bungkus', price: 13000, privateHpp: 10800, physical: 38, reserved: 2, sellable: 36, damaged: 3, minStock: 12, published: true, hasLedger: true },
]

export const productCategoriesSeed: readonly Omit<ProductCategory, 'productCount'>[] = [
  { id: 'cat-beras', name: 'Beras & Pokok', status: 'Aktif' },
  { id: 'cat-minyak', name: 'Minyak & Bumbu', status: 'Aktif' },
  { id: 'cat-gula', name: 'Gula & Pemanis', status: 'Aktif' },
  { id: 'cat-protein', name: 'Protein Segar', status: 'Aktif' },
  { id: 'cat-minuman', name: 'Minuman Kemasan', status: 'Draf' },
]

export const unitMetadata: Readonly<Record<ProductUnitCode, { label: string; packagingNote: string }>> = {
  sak: { label: 'Sak', packagingNote: 'Karung utuh integer (5 kg)' },
  kg: { label: 'Kilogram (Kemasan)', packagingNote: 'Satuan bulat per 1 kg' },
  botol: { label: 'Botol', packagingNote: 'Botol kemasan pabrik' },
  pouch: { label: 'Pouch', packagingNote: 'Kemasan isi ulang utuh' },
  bungkus: { label: 'Bungkus', packagingNote: 'Kemasan ritel utuh' },
}
