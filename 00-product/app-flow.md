# Ritel POS — Application Flow

Versi 0.7 · Alur kandidat untuk produk baru. Rujukan requirement: [TRD.md](../03-backend/TRD.md). State internal dan route adalah usulan; validasi kebijakan sebelum implementasi.

## F01 — Storefront dan akses (R01–R03)

Landing → masukkan slug → storefront gerai → katalog atau chat. Keputusan pengguna UX-13B untuk Unit Sembako Barat: `/s/sembako-barat` kanonik dan `/s/harapan-barat` alias lama menuju gerai yang sama; detail redirect teknis belum ditetapkan. Gerai non-publik: blokir pemesanan baru, tampilkan akses pesanan/struk lama hanya milik pengguna. Slug invalid: not found, kembali ke landing. Tamu dapat membuat draf cart, bukan akun staf. Ini rancangan alur, bukan bukti route sudah diimplementasi.

Login/daftar pelanggan → autentikasi → pilih cart merge eksplisit pada gerai yang sama → kembali ke langkah sebelumnya. D1 mewajibkan customer login dan email terverifikasi **sebelum quote**; akun staf bukan identitas customer. Undangan staf: token + identitas + kredensial → validasi token/scope → grant resmi → workspace. Token tidak valid/kedaluwarsa/terpakai: tidak memberi grant. Reset password: respons netral → token valid → password baru → login ulang; mock tidak mengirim email.

## F02 — AI dan katalog (R03–R05)

```mermaid
flowchart TD
 A[Storefront] --> B[Katalog]
 A --> C[Chat AI]
 B --> D[Detail produk dan qty]
 C --> E[Tool produk dan stok]
 E --> F[Pilih varian atau qty]
 D --> G[Shared draft cart]
 F --> G
 C --> H[Timeout / limit / gagal]
 H --> B
 G --> I[Checkout]
```

AI hanya mengambil data resmi gerai melalui tool terbatas; pertanyaan tentang order memerlukan ownership. Produk ambigu: minta pilihan; habis: tampilkan status, jangan tambahkan. Qty integer positif. Cart berubah melalui action server, versi cart terbaru ditampilkan baik di chat maupun katalog. AI failure: cart tetap dapat digunakan, retry opsional, buka katalog; bantuan petugas bila permintaan tidak didukung. Guest merge: tampilkan qty tamu dan akun per item, user memilih hasil akhir atau akun saja. Tidak merge lintas gerai; tidak diam-diam reserve atau confirm.

## F03 — Checkout & order customer (R06–R07)

Cart → server quote → review harga/item, gerai pickup, metode tunai, identitas → konfirmasi eksplisit → server reserve atomik → order detail + kode ambil. Quote memiliki versi dan expiry; countdown tidak menjadi otoritas server. Jika stok/harga berubah, tampilkan item terdampak, kembali edit atau kutip ulang, minta konfirmasi lagi. Retry idempotent dengan key sama; jika status tidak pasti, cek hasil sebelum submit baru. Belum lunas sampai pickup selesai.

| State internal usulan | Label UI | Aksi / syarat |
|---|---|---|
| NEW | Pesanan masuk | Reservasi aktif; pelanggan boleh cancel |
| PREPARING | Disiapkan | Petugas berizin; item sesuai snapshot |
| READY | Siap diambil | Kode ambil, alamat/jam; belum lunas |
| COMPLETED | Selesai · Lunas | POS settlement atomik, struk tersedia |
| CANCELLED | Dibatalkan | Release tepat sekali; alasan & actor |
| EXPIRED (usulan) | Melewati batas pengambilan | Hanya bila kebijakan no-show disetujui |

```mermaid
stateDiagram-v2
 [*] --> NEW
 NEW --> PREPARING
 PREPARING --> READY
 READY --> COMPLETED
 NEW --> CANCELLED
 PREPARING --> CANCELLED: petugas sesuai kebijakan
 READY --> CANCELLED: petugas sesuai kebijakan
 READY --> EXPIRED: kebijakan belum disetujui
```

Jangan mengaktifkan transition petugas/expiry sebelum O-E disetujui. Refund pasca-completed menggunakan transaksi retur terpisah, tidak membuka ulang order. Customer dapat melihat timeline, riwayat, struk, pesan ulang sebagai draf baru, bantuan/keluhan. Cancel sendiri hanya NEW; setelah itu arahkan petugas. Gerai non-publik tidak menghapus akses order lama.

## F04 — Kasir POS dan pickup (R08–R10)

Kasir login → scope gerai → buka shift dengan saldo awal → POS aktif. Direct sale: pilih produk, qty dari available, opsional tautkan customer/member → review total → input tender tunai → hitung kembalian → submit idempotent → struk. Hold draft: tidak reserve, tidak posting; saat dilanjutkan revalidasi. Pickup: cari kode order → pastikan READY, store dan shift valid → tampilkan snapshot serta tagihan → konfirmasi serah & bayar → konsumsi reservasi dan kurangi fisik layak secara atomik dengan sale/cash/receipt. Tambahan item pickup belum diputuskan (O-K); usulan buat direct sale terpisah sampai aturan disetujui.

Koneksi putus setelah submit: jangan konfirmasi bayar lagi; tampilkan status belum pasti dan tombol cek/retry key sama. Print gagal: transaksi tetap selesai; cetak ulang snapshot arsip tanpa stok atau cash tambahan. Retur/refund W03b dan close shift: aturan dan approval perlu persetujuan pengurus; usulan refund terkait sale line, qty maksimal belum diretur, disposition layak/rusak, cash entry reversal; rekonsiliasi opening + cash in - cash out vs actual, alasan selisih dan approval bila diperlukan.

## F05 — Inventory & procurement (R11–R13)

Master produk → kategori/SKU/satuan/harga/minimum → saldo per gerai. Ledger tampilkan ref, aktor, delta, saldo dan alasan. Available = fisik layak − reserved. Peringatan minimum dari available. Non-sellable dicatat terpisah.

Supplier → draft surat jalan → input qty layak dan rusak/ditolak + harga beli privat → verifikasi → posting sekali → saldo dan ledger. Retur supplier: catat alasan, referensi, qty dan disposition; jangan memasukkan barang ditolak ke stok jual. Opname W05c: draft hitung fisik + expected/version → catat selisih & alasan → ajukan SA-07 → approval → posting sekali; jika saldo berubah selama draft, recount/review. Dilarang menimpa stok yang masih direservasi tanpa penyelesaian konflik yang sah. Draft tidak mengubah saldo.

## F06 — CRM, member dan keluhan (R14–R15)

Customer daftar → akun reguler → ajukan nomor buku induk FL-05/C08 → review pengurus W08 → status verified atau rejected (pending/rejected UI perlu verifikasi) → kartu anggota. Tanpa kewajiban NIK. Harga reguler tetap berlaku sampai policy khusus diaktifkan. Profil W07 menautkan order online dan transaksi POS customer yang sama, segmen aktif/reguler/anonim, riwayat chat dan keluhan. Bantuan dari chat → keluhan terkait order → petugas menindaklanjuti → status tercatat (alur status detail usulan). Customer tidak melihat catatan internal/harga beli.

## F07 — Admin, policy, laporan (R16–R18)

Admin scope → staf/undangan, publication gerai, konfigurasi chatbot, minimum stock alert, in-app order notification, audit. Flag QRIS/delivery/tarif member tetap terkunci sesuai gate. Laporan berbasis sale selesai, bukan order unpaid; retur dan rekonsiliasi mengikuti kebijakan. Detail approval, dashboard, RBAC dan laporan belum diverifikasi. Setiap perubahan sensitif mencatat audit event.

## Navigasi usulan

Customer desktop: header Chat Belanja, Katalog, Pesanan, Akun + akses cart. Mobile: bottom nav Chat, Katalog, Keranjang, Pesanan, Akun; checkout/detail memakai back. Staf: Ringkasan, Kasir POS, Pesanan Online, Katalog & Stok, Pemasok, Pelanggan, Anggota, Laporan, Pengaturan; sembunyikan menu tidak berizin tetapi tetap enforce API. Canonical storefront `/s/{slug}` masih O-B. Detail route dan screen ID: [implementation-plan.md](../01-ui-ux/screen-registry.md).

## State global & recovery

Loading → success/empty/error. Search kosong → reset filter. 401 → login ulang, restore draf tanpa auto-submit. 403/404 → safe error tanpa bocor data. 409 → refresh versi dan review ulang. 503/timeout → retry aman; mutasi finansial menggunakan key awal. 429 chat → katalog fallback. Semua prioritas gap: [design-audit.md](../01-ui-ux/design-audit.md).

## F08 — Superadmin platform (R19 proposal)

Login platform → daftar organisasi → buat organisasi → buat gerai → undang admin organisasi → admin aktivasi → masuk workspace scope yang diizinkan. Akses platform tidak otomatis memberi akses data customer, sale atau stock detail. Perubahan status/grant dicatat audit, dengan konfirmasi dampak dan kebijakan lifecycle yang disetujui; tidak menghapus transaksi lama. Error duplikat, expired invitation, izin ditolak dan tenant mismatch mengikuti recovery global.


## Batas perubahan UX (v0.7)
Alur ini menetapkan fungsi, status dan aturan bisnis, bukan urutan klik atau layout final. Designer boleh mengonsolidasikan route, mengubah navigasi, mengurangi langkah dan memilih modal/drawer/page berdasarkan kebutuhan. Perubahan yang menyentuh BR, scope atau izin memerlukan persetujuan PRD/TRD. Rute dan state teknis bukan teks layar. Handoff UX wajib memperbarui mapping route final.

## Customer identity & checkout decision addendum — historical proposal

**Historical:** The following proposal is superseded within the mock scope by [approved D1–D12](customer-auth-checkout-approved.md). It is retained for traceability, not as a current implementation block.

1. Tamu dapat membuka katalog, memakai chat belanja, dan mengelola satu draft cart per gerai. Cart dan quote tidak memesan atau mengurangi stok. Lama penyimpanan cart tamu dan lokasi penyimpanannya belum diputuskan.
2. Jika aturan login wajib checkout disetujui (PD-03), konfirmasi checkout meminta autentikasi customer khusus. Staf login dan grant staf tidak dapat digunakan sebagai identitas customer.
3. Cart tamu dan cart akun pada gerai yang sama tidak digabung diam-diam. Customer memilih hasil merge; kebijakan kuantitas baris sama dan revalidasi ketersediaan masih perlu keputusan.
4. Server memperbarui harga dan ketersediaan, lalu customer memeriksa ulang jumlah, harga, total, gerai pickup dan pembayaran tunai. Harga/stok berubah atau quote kedaluwarsa: tidak ada order/reservasi; customer harus meninjau quote baru. TTL belum diputuskan.
5. Konfirmasi yang valid membuat satu order `NEW` dan belum dibayar, lalu menahan stok satu kali. Tidak ada pendapatan, transaksi kasir, pengurangan stok fisik, atau baris penjualan pada tahap ini.
6. Petugas menyiapkan dan menandai siap. Kasir memverifikasi pickup di gerai dan menerima tunai. Penyelesaian kasir yang berhasil menutup order dan memposting sale, kas, ledger, receipt serta revenue tepat satu kali.
7. Pembatalan sebelum persiapan dapat melepas reservasi satu kali jika PD-07 disetujui. Hak setelah persiapan, batas pickup, no-show dan pelepasan otomatis tetap menunggu keputusan pengurus/operasional.
8. Riwayat, status dan struk hanya dapat dibaca pemilik order. Kode pickup tidak menjadi izin transaksi kasir dengan sendirinya.

Aturan ini selaras dengan PRD PR-05/06/07/09/19 serta TRD R05/R06/R07/R08/R18 dan BR-02/03/04/05/06/09, tetapi login wajib, quote TTL, guest-cart retention/merge, pickup-code lifecycle dan cancel/expiry policy tetap belum final. Sampai keputusan tersebut disetujui, pertahankan login/checkout/history sebagai unavailable dan jangan simulasi keberhasilan order.

### Current authorized mock journey — D1–D12

Guest storefront → catalog/chat shared local store cart (seven days; IDs/qty only) → customer login → explicit same-store duplicate merge → verified email check → five-minute quote → affected-line review on conflict/expiry → explicit order confirmation → all-or-none reservation → NEW unpaid owner detail → Operations PREPARING → READY and pickup credential → authorized cashier code verification/cash settlement → paid receipt → physical/reserved ledger consumption → cash/revenue reports → owner history.

Quote/draft never reserve. Failed confirmation never partly reserves. NEW cancellation releases once; after preparation, no-show and automatic expiry actions remain unavailable. Code knowledge never authorizes settlement. Uncertain create/settlement retains its original key and checks status before retry; changed request with reused key conflicts. Session expiry restores drafts without automatic submission. Closed storefront blocks creation but not own historical orders/settled receipts. Production security values and the proposed 24-hour READY deadline remain review items. Stage 02 stops at G2, not backend execution.
