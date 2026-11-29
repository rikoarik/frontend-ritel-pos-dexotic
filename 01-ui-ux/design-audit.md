# Greenfield — coverage & decision checklist

Status: rancangan UX-00..UX-12 sudah ada sebagai draf Figma; UX-13 melakukan audit release candidate, tetapi Gate G1 belum disetujui dan aplikasi belum diimplementasikan. Dokumen ini adalah checklist kebutuhan dan keputusan, bukan audit runtime. ID GAP dan O dipertahankan untuk traceability; temuan terbaru ada di `final-design-audit.md` dan `unresolved-issues.md`.

## 2. Gap register

Gap adalah skenario yang harus dirancang dan diuji dalam produk baru, bukan defect dari aplikasi existing. P0 = penghalang pilot jika belum terpenuhi. P1 = penyempurnaan atau aturan yang tetap harus diputus sebelum fitur terkait diaktifkan. P2 = minor. Tidak semua gap perlu halaman baru.

| ID | P | Skenario | UI minimum dan acceptance |
|---|---|---|---|
| GAP-01 | P0 | Stok berubah saat checkout | Inline item conflict, jumlah tersedia terbaru, edit cart; tidak reserve sebagian |
| GAP-02 | P0 | Harga berubah saat checkout | Banding harga lama/baru, minta konfirmasi ulang |
| GAP-03 | P0 | Quote expired | Countdown dari server, tombol kutip ulang, jangan membuat order otomatis |
| GAP-04 | P0 | Pickup melewati batas / no-show | Status dan tindakan sesuai kebijakan; release hanya sekali, jejak audit |
| GAP-05 | P0 | Double submit order/sale | Loading/disabled, idempotent backend, tampilkan hasil asli saat retry |
| GAP-06 | P0 | Putus koneksi setelah kasir submit | Status belum pasti, cek hasil/retry key sama; jangan bayar/post ulang |
| GAP-07 | P0 | POS dan online berebut stok | Error stok tersedia, draf dipertahankan, tidak oversell |
| GAP-08 | P0 | Lupa password | Request/reset, token expired/invalid, sukses tanpa account enumeration |
| GAP-09 | P0 | Auth mobile | Login/register/guest merge dan return-to-cart, form error |
| GAP-10 | P1 | Review member | Pending/verified/rejected, alasan yang boleh dilihat, ajukan ulang sesuai kebijakan |
| GAP-11 | P1 | Undangan staf gagal | Token invalid/expired/used, hubungi admin |
| GAP-12 | P1 | Session expired | Login ulang dan restore draf aman; tidak auto-submit aksi sensitif |
| GAP-13 | P1 | Permission denied | Pesan aman tanpa bocor data, navigasi kembali |
| GAP-14 | P1 | Keluhan pelanggan | Detail status/riwayat tindak lanjut dan bantuan petugas |
| GAP-15 | P1 | Profil & keamanan | Edit profil yang diizinkan, perubahan password, logout |
| GAP-16 | P1 | Opname konflik transaksi | Deteksi versi/stok berubah, recount/review; jangan menimpa ledger |
| GAP-17 | P1 | Cetak struk gagal | Print retry dari arsip, transaksi tetap lunas tanpa mutasi tambahan |
| GAP-18 | P2 | Produk tidak ditemukan | Empty search, reset filter atau tanya AI |

**Coverage operasional wajib:** direct sale, antrean pickup, retur/refund, tutup shift, rekonsiliasi, review anggota, permission, approval, laporan, audit dan recovery. Validasi kebijakan dengan pemilik produk.

## 3. Inkonsistensi dan keputusan terbuka

| ID | Topik keputusan | Keputusan yang harus dicatat (belum dianggap disetujui) |
|---|---|---|
| O-A | Durasi quote | Tetapkan TTL server dan UI countdown |
| O-B | Routing storefront | Pilih canonical route; usulan /s/{slug}; alias/redirect hanya bila dibutuhkan |
| O-C | Contoh order 2 item vs cart 3 item | Gunakan 2 jenis produk, 3 unit; bedakan label pada struk/cart |
| O-D | Harga anggota | Backend policy sebagai sumber; jangan memberi diskon tanpa approval O-05 |
| O-E | Pembatalan dan batas pengambilan | Tentukan petugas yang berwenang setelah prepare, no-show, expiry, batas waktu |
| O-F | Stok layak jual dan stok rusak | Definisikan fisik layak jual vs fisik total; jangan masukkan barang rusak ke available |
| O-G | Penggabungan cart | Verifikasi paritas mobile; jangan merge lintas gerai |
| O-H | Satuan jual | Tegaskan apakah kg hanya integer pada pilot; timbang pecahan ditunda jika belum disetujui |
| O-I | Batas sesi dan timeout AI | Validasi parameter konfigurasi, fallback tanpa kehilangan cart |
| O-J | Retur, approval dan kas | Tetapkan matriks role, aturan refund, approval dan kas |
| O-K | Tambahan item saat pickup | Bedakan fixture order/pickup/direct sale dan aturan tambahan item |

## 4. Readiness

- [ ] Desain baru mencakup task utama dan state yang relevan.
- [ ] Kebijakan P0 disetujui atau tindakan terkait diblokir.
- [ ] PRD, TRD, flow, registry dan test sinkron.
- [ ] Scope pilot: pickup tunai; tidak ada QRIS, delivery, PO formal, simpan pinjam atau SHU tanpa persetujuan.
