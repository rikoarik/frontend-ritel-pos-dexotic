import type { CrmData } from '../contracts'

export const emptyCrmData: CrmData = {
  customers: [], orders: [], sessions: [], complaints: [], memberRequests: [], pricing: 'REGULAR',
  summary: { customerCount: 0, memberCount: 0, paidTotal: 0, unpaidTotal: 0, unpaidCount: 0, walkInCount: 0, walkInTotal: 0, openComplaints: 0 },
}

export const crmSeed: CrmData = {
  pricing: 'REGULAR',
  summary: { customerCount: 182, memberCount: 34, paidTotal: 32740000, unpaidTotal: 542000, unpaidCount: 9, walkInCount: 216, walkInTotal: 14320000, openComplaints: 3 },
  customers: [
    { id: 'ahmad-fauzi', name: 'Bapak Ahmad Fauzi', phone: '08••-••••-3391', email: 'a•••@•••.test', status: 'Reguler', segment: 'Belanja Rutin', addressLabel: 'Sariharjo, Sleman', orderCount: 4, lastActivity: 'Hari ini 08:50 WIB', paidTotal: 512000, unpaidTotal: 107000 },
    { id: 'sri-wahyuni', name: 'Ibu Sri Wahyuni', phone: '08••-••••-9019', email: 's•••@•••.test', status: 'Anggota', segment: 'Anggota Aktif', addressLabel: 'Ngaglik, Sleman', orderCount: 11, lastActivity: 'Kemarin 16:40 WIB', paidTotal: 1890000, unpaidTotal: 0, memberId: 'KSU-ANG-0019', memberReviewer: 'Ratna Sari', memberSince: '12 Jan 2026' },
    { id: 'siti-aminah', name: 'Ibu Siti Aminah', phone: '08••-••••-1048', email: 's•••@•••.test', status: 'Review', segment: 'Reguler Sesekali', addressLabel: 'Condongcatur, Sleman', orderCount: 3, lastActivity: 'Hari ini 08:45 WIB', paidTotal: 0, unpaidTotal: 0 },
    { id: 'sugiarto', name: 'Bapak Sugiarto', phone: '08••-••••-1047', email: 's•••@•••.test', status: 'Review', segment: 'Pasif', addressLabel: 'Depok, Sleman', orderCount: 2, lastActivity: 'Kemarin 16:10 WIB', paidTotal: 0, unpaidTotal: 0 },
    { id: 'hendro-wijaya', name: 'Bapak Hendro Wijaya', phone: '08••-••••-0041', email: 'h•••@•••.test', status: 'Anggota', segment: 'Anggota Aktif', addressLabel: 'Jl. Kaliurang Km 7', orderCount: 14, lastActivity: 'Hari ini 09:15 WIB', paidTotal: 2415000, unpaidTotal: 0, memberId: 'KSU-ANG-0041', memberReviewer: 'Ratna Sari', memberSince: '05 Feb 2026' },
  ],
  orders: [
    { id: 'ORD-2026-0211', customerId: 'ahmad-fauzi', amount: 107000, status: 'Menunggu Bayar', source: 'Online', date: '27 Nov 2026', summary: 'Beras 5 kg + Minyak 2 L' },
    { id: 'ORD-2026-0194', customerId: 'ahmad-fauzi', amount: 142000, status: 'Lunas', source: 'Online', date: '24 Nov 2026', summary: 'Gula Pasir 2 kg + Telur 1 kg' },
    { id: 'TRX-081-029', customerId: 'sri-wahyuni', amount: 185000, status: 'Lunas', source: 'Kasir POS', date: '26 Nov 2026', summary: 'Kecap Manis 550 ml + Beras 5 kg' },
  ],
  sessions: [
    {
      id: 'SES-904',
      customerId: 'sri-wahyuni',
      complaintId: 'KLH-2026-042',
      date: '27 Nov 2026 · 10:05 WIB',
      excerpt: 'Pelanggan meminta bantuan terkait barang dalam pesanan. Informasi kontak disamarkan.',
      messages: [
        { id: 'msg-904-1', sender: 'Pelanggan', text: 'Halo, saya ingin memastikan kondisi kemasan beras pada pesanan terakhir saya.', time: '10:05 WIB' },
        { id: 'msg-904-2', sender: 'Asisten AI', text: 'Baik, permintaan Anda kami teruskan ke petugas layanan gerai sebagai keluhan #KLH-2026-042.', time: '10:06 WIB' },
      ],
    },
    { id: 'SES-881', customerId: 'sri-wahyuni', date: '21 Nov 2026 · 15:20 WIB' },
  ],
  complaints: [
    { id: 'KLH-2026-042', customerId: 'sri-wahyuni', title: 'Bantuan pesanan', status: 'Perlu Tindak Lanjut', channel: 'Storefront', assignee: 'Dewi Lestari', orderId: 'TRX-081-029', timeline: [
      { id: 'message-042-1', message: 'Permintaan bantuan telah diterima.', visibility: 'Publik', time: '27 Nov 2026 · 10:10 WIB' },
      { id: 'message-042-2', message: 'Tinjau detail pesanan yang terkait sebelum memberi balasan.', visibility: 'Internal', time: '27 Nov 2026 · 10:25 WIB' },
    ] },
  ],
  memberRequests: [
    {
      id: 'ANG-2026-0148',
      customerId: 'siti-aminah',
      name: 'Ibu Siti Aminah',
      bookId: 'KSU-1048',
      status: 'Menunggu',
      duplicateCheck: 'Unik',
      submittedAt: '27 Nov 2026 · 11:40 WIB',
      applicantNote: 'Terdaftar di buku induk koperasi KSU Harapan no. KSU-1048 atas nama Siti Aminah RT 04 Condongcatur.',
      publicPreview: 'Nomor buku induk KSU-1048 menunggu keputusan verifikasi pengurus KSU Harapan.',
      internalNotePreview: 'Catatan internal pengurus tidak ditampilkan ke pelanggan.',
    },
    {
      id: 'ANG-2026-0147',
      customerId: 'sugiarto',
      name: 'Bapak Sugiarto',
      bookId: 'KSU-1047',
      status: 'Menunggu',
      duplicateCheck: 'Unik',
      submittedAt: '27 Nov 2026 · 10:15 WIB',
      applicantNote: 'Pengajuan pencatatan nomor buku induk KSU-1047 untuk akun belanja toko pusat.',
      publicPreview: 'Menunggu pencocokan buku induk fisik KSU-1047.',
      internalNotePreview: 'Catatan internal pengurus tidak ditampilkan ke pelanggan.',
    },
  ],
}
