import type { PosShift, PosSale, PosHoldDraft, PosReturnRequest } from '../contracts'

export const activePosShiftSeed: PosShift = {
  id: 'SHF-081',
  cashierName: 'Andi Wijaya',
  openedAt: '27 Nov 2026 · 07:05 WIB',
  status: 'Aktif',
  openingCash: 300000,
  directSalesCount: 34,
  directSalesTotal: 3975000,
  pickupSalesCount: 8,
  pickupSalesTotal: 850000,
  paidCount: 42,
  paidTotal: 4825000,
  expectedCash: 5125000,
}

export const closedPosShiftsSeed: readonly PosShift[] = [
  {
    id: 'SHF-080',
    cashierName: 'Dewi Lestari',
    openedAt: '26 Nov 2026 · 07:00 WIB',
    closedAt: '26 Nov 2026 · 20:45 WIB',
    status: 'Selesai',
    openingCash: 300000,
    directSalesCount: 38,
    directSalesTotal: 4320000,
    pickupSalesCount: 7,
    pickupSalesTotal: 820000,
    paidCount: 45,
    paidTotal: 5140000,
    expectedCash: 5440000,
    countedCash: 5440000,
    variance: 0,
  },
]

export const posSalesSeed: readonly PosSale[] = [
  {
    id: 'TRX-081-042',
    shiftId: 'SHF-081',
    channel: 'Penjualan Langsung',
    customerName: 'Pembeli Anonim',
    items: [
      { productId: 'brs-pnd-5kg', sku: 'BRS-PND-5KG', name: 'Beras Pandan Wangi 5 kg', unit: 'sak', qty: 1, unitPrice: 72000, subtotal: 72000 },
    ],
    totalAmount: 72000,
    cashTendered: 100000,
    changeAmount: 28000,
    completedAt: '27 Nov 2026 · 09:58 WIB',
    cashierName: 'Andi Wijaya',
  },
  {
    id: 'TRX-081-039',
    shiftId: 'SHF-081',
    channel: 'Penjualan Langsung',
    customerName: 'Bapak Hendro Wijaya',
    memberId: 'KSU-ANG-0041',
    items: [
      { productId: 'kcp-mns-550', sku: 'KCP-MNS-550', name: 'Kecap Manis 550 ml', unit: 'botol', qty: 2, unitPrice: 18500, subtotal: 37000 },
    ],
    totalAmount: 37000,
    cashTendered: 50000,
    changeAmount: 13000,
    completedAt: '27 Nov 2026 · 08:40 WIB',
    cashierName: 'Andi Wijaya',
  },
  {
    id: 'TRX-079-018',
    shiftId: 'SHF-080',
    channel: 'Ambil Pesanan',
    orderId: 'ORD-2026-0194',
    customerName: 'Ibu Sri Wahyuni',
    memberId: 'KSU-ANG-0019',
    items: [
      { productId: 'brs-pnd-5kg', sku: 'BRS-PND-5KG', name: 'Beras Pandan Wangi 5 kg', unit: 'sak', qty: 1, unitPrice: 72000, subtotal: 72000 },
      { productId: 'kcp-mns-550', sku: 'KCP-MNS-550', name: 'Kecap Manis 550 ml', unit: 'botol', qty: 2, unitPrice: 18500, subtotal: 37000 },
      { productId: 'tpg-trg-1kg', sku: 'TPG-TRG-1KG', name: 'Tepung Terigu 1 kg', unit: 'bungkus', qty: 2, unitPrice: 13000, subtotal: 26000 },
    ],
    totalAmount: 135000,
    cashTendered: 150000,
    changeAmount: 15000,
    completedAt: '24 Nov 2026 · 15:10 WIB',
    cashierName: 'Dewi Lestari',
  },
]

export const posHoldDraftsSeed: readonly PosHoldDraft[] = [
  {
    id: 'HLD-01',
    label: 'Draf #HLD-01',
    customerName: 'Pembeli Anonim',
    createdAt: '09:48 WIB',
    items: [
      { productId: 'brs-pnd-5kg', qty: 1 },
      { productId: 'myk-grg-1l', qty: 2 },
    ],
  },
  {
    id: 'HLD-02',
    label: 'Draf #HLD-02',
    customerName: 'Bapak Hendro Wijaya',
    createdAt: '09:35 WIB',
    items: [
      { productId: 'myk-grg-2l', qty: 4 },
    ],
  },
  {
    id: 'HLD-03',
    label: 'Draf #HLD-03',
    customerName: 'Pembeli Anonim',
    createdAt: '09:12 WIB',
    items: [
      { productId: 'gul-pas-1kg', qty: 1 },
    ],
  },
]

export const posReturnsSeed: readonly PosReturnRequest[] = [
  {
    id: 'RET-2026-004',
    saleId: 'TRX-081-039',
    productId: 'kcp-mns-550',
    sku: 'KCP-MNS-550',
    productName: 'Kecap Manis 550 ml',
    unit: 'botol',
    qty: 1,
    maxQty: 2,
    refundAmount: 18500,
    disposition: 'Barang Rusak / Tidak Layak Jual',
    reason: 'Segel tutup botol retak saat diterima pembeli.',
    status: 'Menunggu Persetujuan Kebijakan',
    submittedAt: '27 Nov 2026 · 09:50 WIB',
  },
]

export const retailTimestamp = '27 Nov 2026 · 10:15 WIB'
