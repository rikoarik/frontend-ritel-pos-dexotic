import type { ProductUnitCode } from '../contracts'

// Explicit design snapshot sourced from UX-08 / fixture-ux07-ux09.md.
// These synthetic aggregates are not reconstructed from the partial transaction seed.
export const reportSnapshotA = {
  generatedAt: '27 Nov 2026 · 10:10 WIB',
  paidTotal: 4_825_000,
  paidCount: 42,
  directTotal: 3_975_000,
  directCount: 34,
  pickupTotal: 850_000,
  pickupCount: 8,
  unpaidTotal: 542_000,
  unpaidCount: 9,
  approvedRefundTotal: 0,
  openingCash: 300_000,
  expectedCash: 5_125_000,
  countedCash: 5_120_000,
  variance: -5_000,
  hourlySales: [
    { label: '07', amount: 240_000 },
    { label: '08', amount: 950_000 },
    { label: '09', amount: 3_360_000 },
    { label: '10:10', amount: 275_000 },
  ],
} as const

export const reportDailySalesSeed = [
  { date: '21 Nov', total: 480_000 },
  { date: '22 Nov', total: 620_000 },
  { date: '23 Nov', total: 350_000 },
  { date: '24 Nov', total: 583_000 },
  { date: '25 Nov', total: 1_000_000 },
  { date: '26 Nov', total: 5_282_000 },
  { date: '27 Nov', total: 4_825_000 },
] as const

export const reportThirtyDaySalesTotal = 47_060_000

export const reportProductSalesSeed: readonly Readonly<{
  productId: string; sku: string; name: string; unit: ProductUnitCode; quantity: number; salesAmount: number
}>[] = [
  { productId: 'brs-pnd-5kg', sku: 'BRS-PND-5KG', name: 'Beras Pandan Wangi 5 kg', unit: 'sak', quantity: 29, salesAmount: 2_088_000 },
  { productId: 'myk-grg-1l', sku: 'MYK-GRG-1L', name: 'Minyak Goreng 1 L', unit: 'botol', quantity: 37, salesAmount: 647_500 },
  { productId: 'myk-grg-2l', sku: 'MYK-GRG-2L', name: 'Minyak Goreng 2 L', unit: 'pouch', quantity: 15, salesAmount: 510_000 },
  { productId: 'gul-pas-1kg', sku: 'GUL-PAS-1KG', name: 'Gula Pasir Putih 1 kg', unit: 'bungkus', quantity: 20, salesAmount: 340_000 },
  { productId: 'kcp-mns-550', sku: 'KCP-MNS-550', name: 'Kecap Manis 550 ml', unit: 'botol', quantity: 12, salesAmount: 222_000 },
  { productId: 'tlr-aym-1kg', sku: 'TLR-AYM-1KG', name: 'Telur Ayam Negeri 1 kg', unit: 'kg', quantity: 23, salesAmount: 644_000 },
  { productId: 'grm-dpr-500', sku: 'GRM-DPR-500', name: 'Garam Dapur 500 g', unit: 'bungkus', quantity: 31, salesAmount: 139_500 },
  { productId: 'tpg-trg-1kg', sku: 'TPG-TRG-1KG', name: 'Tepung Terigu 1 kg', unit: 'bungkus', quantity: 18, salesAmount: 234_000 },
]
