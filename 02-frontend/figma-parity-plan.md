# Plan audit Figma dan polish Stage 02

Audit dimulai 30 November 2026 dari `aa92fef` dengan perubahan checkout lokal yang sedang berjalan. Acuan audit baru adalah [Figma live Ritel POS — UI/UX](https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel%20POS%20%E2%80%94%20UI%2FUX). RC 1.1 versi `2426561221763865012` tetap baseline persetujuan menurut [delivery gates](../delivery-gates.md), dan belum berhasil dibandingkan sebagai versi historis. Bandingkan keduanya sebagai sumber terpisah bila versi historis tersedia.

## Temuan dan perubahan pertama

- Terminal POS `UI-POS-02` 1440×900 **berbeda** dari [frame Figma live 19:27776](https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel%20POS%20%E2%80%94%20UI%2FUX?node-id=19-27776). Pada state 1 beras dan 2 minyak, kedua tampilan menunjukkan Rp107.000. Figma memakai rail ciut, satu baris toolbar, foto produk, dan ringkasan keranjang yang menempel di bawah. Preview memakai sidebar terbuka, toolbar dua baris, inisial produk, dan panel keranjang setinggi kontennya. Badge stok panjang sudah dapat membungkus di dalam kartu; komposisi shell dan keranjang serta aset produk masih terbuka.
- Hub Tugas Staf `UI-MB-ST-01` pada 390×844 **berbeda** dari [frame Figma live 29:76576](https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel%20POS%20%E2%80%94%20UI%2FUX?node-id=29-76576). Figma menampilkan antrean dan konfirmasi pickup sebagai kelompok tugas dengan ringkasan, sedangkan preview menampilkan tautan sesuai role. Mobile sekarang memakai jarak lebih rapat dan tautan memberi umpan balik saat ditekan. Target sentuh minimal 50 px. Pengelompokan tugas, ringkasan operasional, dan pemetaan nav mobile ke desain masih terbuka. Masing-masing perlu dipasangkan dengan aksi dan data yang telah tersedia bagi role tersebut.
- Akun Staf nonadmin `/workspace/:storeId/account` kehilangan susunan visual saat dibuka langsung. Di browser, grid dan panel terhitung `display: block` karena stylesheet ikut dimuat oleh bundle fitur lain. Setelah CSS dimuat langsung bersama route workspace, keduanya terhitung `display: grid`, dengan dua kolom desktop dan satu kolom mobile. Chromium pada 1440×900 (kasir) dan 390×844 (CRM) tanpa overflow horizontal atau page error. [UI-AD-10 5:10649](https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel%20POS%20%E2%80%94%20UI%2FUX?node-id=5-10649) adalah referensi admin, sehingga kecocokan untuk varian baca saja nonadmin masih perlu dipetakan.
- Laporan lama dapat dipakai untuk mencari frame, fixture, dan cara membuka state. Hasilnya melekat pada build yang diuji saat itu. Checkout, pickup dan akun pelanggan perlu bukti baru karena ada perubahan lokal setelah laporan lama.
- Pertahankan selisih data yang terdokumentasi: SJ-2026-041 sebanyak 20 diterima di desain vs +40 ledger; SHF-080 48 vs 45; audit 24 vs 3. Catat dampak visualnya. Biarkan akses biaya, kemampuan ekspor, pengiriman email, integrasi AI, dan aksi kebijakan mengikuti kemampuan mock dan kontrak yang berlaku.

Typecheck dan build mock-preview lulus. Playwright UX-12 lulus 2/2, meliputi akses Operations dan penolakan lookup stok kasir. Pemeriksaan browser baru mencakup dua role Akun Staf, Hub Tugas admin, dan Terminal POS dengan keranjang terisi. Semua memakai Chromium dan reduced motion. Audit ini belum menjalankan regresi seluruh Stage 02.

## Urutan eksekusi

| Prioritas | Batch | Bukti awal dan titik pemeriksaan |
|---|---|---|
| 1 | Shell bersama, POS, Akun Staf, Hub Tugas | [Interaksi dan motion](interaction-motion-report.md), [handoff mobile](../01-ui-ux/handoff-ux12.md). Ulangi kunjungan langsung, notifikasi/menu, focus satu garis, ketik/paste nominal kas, Escape dan fokus kembali. Cocokkan shortcut, sidebar, kepadatan shift, dan empty cart dengan ukuran frame. |
| 2 | Storefront, Chat, Cart, Checkout, Auth, Akun pelanggan | [Closure FE-09/10](fe09-10-closure-report.md) dan [hasil audit pelanggan](customer-journey-audit.md). Bekukan commit checkout yang akan direview. Cocokkan katalog dan keranjang sinkron, guest/masuk, merge, kutipan harga, konfirmasi, kode ambil, status, struk, dan recovery. Periksa foto yang tersedia dan varian keyboard mobile. |
| 3 | Platform, Admin, CRM dan Membership | [Platform](platform-refinement-report.md), [Admin](admin-refinement-report.md), [CRM](crm-refinement-report.md) menyediakan export Figma live lama. Verifikasi ringkas shell/table/drawer lebih dulu, lalu retest varian seluler yang berbeda kepadatannya dan state operasional yang belum dipasangkan. |
| 4 | Orders, Products, Inventory | [Interaksi dan motion](interaction-motion-report.md) memuat bukti before/after lokal. Ambil frame Figma untuk preparation/shortage/ready/pickup, produk, ledger, stocktake, dan lookup. Cek role dan status fixture saat mengambil gambar. |
| 5 | Supplier, Receiving, Reports, Settings, Audit | [Supplier](supplier-refinement-report.md), [FE-08](fe08-closure-report.md). Cocokkan tampilan filter/detail/mismatch, masking, audit, dan pengaturan terkunci. Verifikasi tindakan berdampak stok dengan tes yang ada. |

## Cara menutup setiap baris

1. Catat ID, node, versi Figma, route, role, fixture, viewport dan state. Buka dialog atau drawer lewat pemicu normal. Satu ID logis bisa berisi beberapa varian.
2. Bandingkan tangkapan Figma dan build beku pada dimensi yang sama. Review shell, grid, jarak, hierarki, aset, isi, status, aksi dan breakpoint. Fokus 1440 desktop, 1024/768 tablet dan 390 mobile, dengan 360/430 untuk varian yang dirancang.
3. Tandai **sesuai untuk varian diuji**, **gap visual**, **perbedaan data/kebijakan**, **fitur belum tersedia**, atau **belum dibandingkan**. Tautkan bukti sebelum dan sesudah jika diubah.
4. Perbaiki penyebab dalam komponen pemilik dan token proyek. Cek keyboard, focus satu garis, Escape/restorasi fokus, reduced motion, input invalid, loading/empty/error yang nyata, overflow, dan role. Gunakan motion untuk menjelaskan perubahan state.
5. Setelah batch selesai, jalankan regresi pada build mock-preview beku dan catat hasil aktual. Gunakan check yang disepakati di [testing guide](testing-guide.md) sebelum handoff lintas modul. Serahkan daftar keputusan terbuka untuk review.

## Matriks kerja per screen dan varian

**Bukti lama** berarti ada laporan pada level modul. Ini belum menyatakan satu baris cocok. **Antrean** berarti pasangan visual untuk screen tersebut masih harus ditutup. Node dan langkah pemicu lengkap ada pada sumber yang ditautkan.

### Registry

[Sumber dan frame](../01-ui-ux/screen-registry.md)

| ID | Screen / varian | Status awal |
|---|---|---|
| UI-PL-01 | Ringkasan platform (+ Overlays & Mobile) | Bukti lama per modul |
| UI-PL-02 | Daftar organisasi | Bukti lama per modul |
| UI-PL-03 | Buat organisasi* | Bukti lama per modul |
| UI-PL-04 | Detail organisasi* | Bukti lama per modul |
| UI-PL-05 | Edit/status organisasi* | Bukti lama per modul |
| UI-PL-06 | Daftar seluruh gerai | Bukti lama per modul |
| UI-PL-07 | Buat/edit gerai* | Bukti lama per modul |
| UI-PL-08 | Detail gerai | Bukti lama per modul |
| UI-PL-09 | Akses platform dan admin organisasi* | Bukti lama per modul |
| UI-PL-10 | Audit platform & Pembatasan Akses | Bukti lama per modul |
| UI-PL-11 | Akun superadmin | Bukti lama per modul |
| UI-PL-12 | Siklus hidup & arsip organisasi* | Bukti lama per modul |
| UI-PL-13 | Direktori pengguna & Operator Platform* | Bukti lama per modul |
| UI-PL-14 | Manajemen fitur & proposal monetisasi* | Bukti lama per modul |
| UI-PL-15 | Konfigurasi penyedia AI & Riwayat Uji* | Bukti lama per modul |
| UI-PL-16 | Penggunaan & biaya AI | Bukti lama per modul |
| UI-PL-17 | Analitik platform | Bukti lama per modul |
| UI-PL-18 | Pusat bantuan & eskalasi organisasi | Bukti lama per modul |
| UI-PL-19 | Kesehatan sistem & Manajemen Insiden | Bukti lama per modul |
| UI-PL-20 | Pengumuman platform | Bukti lama per modul |
| UI-PL-21 | Kebijakan keamanan platform* | Bukti lama per modul |
| UI-PL-22 | Pengaturan global & Mode Pemeliharaan* | Bukti lama per modul |
| UI-AD-01 | Dashboard operasional (+ Switcher & Overlays) | Bukti lama per modul |
| UI-AD-02 | Notifikasi | Bukti lama per modul |
| UI-AD-03 | Tim dan staf | Bukti lama per modul |
| UI-AD-04 | Undang staf | Bukti lama per modul |
| UI-AD-05 | Detail staf dan akses* | Bukti lama per modul |
| UI-AD-06 | Role & permission* | Bukti lama per modul |
| UI-AD-07 | Approval inbox | Bukti lama per modul |
| UI-AD-08 | Detail approval | Bukti lama per modul |
| UI-AD-09 | Profil dan publikasi gerai | Bukti lama per modul |
| UI-AD-10 | Akun staf | Bukti lama admin · varian staf dicek responsif |
| UI-AD-11 | Riwayat aktivitas gerai | Bukti lama per modul |
| UI-CR-01 | Ringkasan, segmen & direktori pelanggan | Bukti lama per modul |
| UI-CR-02 | Detail pelanggan | Bukti lama per modul |
| UI-CR-03 | Tambah & edit data pelanggan* | Bukti lama per modul |
| UI-CR-04 | Riwayat transaksi pelanggan | Bukti lama per modul |
| UI-CR-05 | Percakapan pelanggan | Bukti lama per modul |
| UI-CR-06 | Daftar anggota koperasi | Bukti lama per modul |
| UI-CR-07 | Antrean pengajuan member | Bukti lama per modul |
| UI-CR-08 | Review pengajuan anggota | Bukti lama per modul |
| UI-CR-09 | Detail anggota, kebijakan harga & pencabutan | Bukti lama per modul |
| UI-CR-10 | Keluhan dan bantuan | Bukti lama per modul |
| UI-CR-11 | Detail keluhan | Bukti lama per modul |
| UI-CR-12 | Catat keluhan/tindak lanjut | Bukti lama per modul |
| UI-POS-03 (CRM lookup) | Pencarian pelanggan/member kasir | Antrean |
| UI-POS-01 | Buka shift | Antrean |
| UI-POS-02 | Terminal penjualan | Gap visual · dibandingkan 1440×900 |
| UI-POS-03 | Pilih pelanggan/member | Antrean |
| UI-POS-04 | Draf ditangguhkan | Antrean |
| UI-POS-05 | Pembayaran tunai | Antrean |
| UI-POS-06 | Transaksi berhasil | Antrean |
| UI-POS-07 | Riwayat penjualan | Antrean |
| UI-POS-08 | Detail penjualan/struk | Antrean |
| UI-POS-09 | Retur/refund* | Antrean |
| UI-POS-10 | Review retur* | Antrean |
| UI-POS-11 | Ringkasan shift | Antrean |
| UI-POS-12 | Tutup shift/rekonsiliasi* | Antrean |
| UI-POS-13 | Ringkasan shift selesai | Antrean |
| UI-OR-01 | Antrean pesanan | Antrean |
| UI-OR-02 | Detail pesanan staf | Antrean |
| UI-OR-03 | Siapkan pesanan | Antrean |
| UI-OR-04 | Konfirmasi siap diambil | Antrean |
| UI-OR-05 | Cari pickup di POS | Antrean |
| UI-OR-06 | Serah terima & pickup | Antrean |
| UI-OR-07 | Pembatalan oleh staf* | Antrean |
| UI-OR-08 | Pesanan lewat batas ambil* | Antrean |
| UI-IN-01 | Daftar produk | Antrean |
| UI-IN-02 | Buat produk | Antrean |
| UI-IN-03 | Detail/edit produk | Antrean |
| UI-IN-04 | Kategori | Antrean |
| UI-IN-05 | Satuan jual* | Antrean |
| UI-IN-06 | Saldo inventori | Antrean |
| UI-IN-07 | Detail saldo produk | Antrean |
| UI-IN-08 | Stock ledger | Antrean |
| UI-IN-09 | Daftar opname | Antrean |
| UI-IN-10 | Input opname | Antrean |
| UI-IN-11 | Detail/review opname | Antrean |
| UI-IN-12 | Barang rusak/kedaluwarsa | Antrean |
| UI-IN-13 | Catat penyesuaian* | Antrean |
| UI-IN-14 | Stok minimum | Antrean |
| UI-SU-01 | Ringkasan & daftar pemasok | Bukti lama per modul |
| UI-SU-02 | Buat/edit pemasok | Bukti lama per modul |
| UI-SU-03 | Detail pemasok | Bukti lama per modul |
| UI-SU-04 | Daftar penerimaan | Bukti lama per modul |
| UI-SU-05 | Penerimaan barang | Bukti lama per modul |
| UI-SU-06 | Detail & posting penerimaan | Bukti lama per modul |
| UI-SU-07 | Retur/penolakan pemasok* | Bukti lama per modul |
| UI-SU-08 | Riwayat retur pemasok | Bukti lama per modul |
| UI-RP-01 | Ringkasan laporan | Bukti lama per modul |
| UI-RP-02 | Laporan penjualan | Bukti lama per modul |
| UI-RP-03 | Laporan shift dan kas | Bukti lama per modul |
| UI-RP-04 | Laporan persediaan | Bukti lama per modul |
| UI-RP-11 & 18 | Performa produk & kategori | Bukti lama per modul |
| UI-RP-12 | Laporan retur & refund* | Bukti lama per modul |
| UI-RP-13 | Laporan pelanggan & anggota | Bukti lama per modul |
| UI-RP-14 | Laporan penerimaan pemasok | Bukti lama per modul |
| UI-RP-15 | Perbandingan antargerai | Bukti lama per modul |
| UI-RP-16 & 19 | Tren penjualan harian/bulanan | Bukti lama per modul |
| UI-RP-17 | Mutasi & selisih stok | Bukti lama per modul |
| UI-RP-20..23 | Definisi, ekspor*, guard izin, pesanan & detail `TRX` | Bukti lama per modul |
| UI-ST-01 | Indeks pengaturan terpadu | Bukti lama per modul |
| UI-ST-02 & 16 | Konfigurasi kasir & pratinjau struk 80mm | Bukti lama per modul |
| UI-ST-03 | Pengaturan pickup & inventori* | Bukti lama per modul |
| UI-ST-04 | Pengaturan pelanggan & keanggotaan* | Bukti lama per modul |
| UI-ST-05 & 15 | Preferensi notifikasi (+ tersimpan) | Bukti lama per modul |
| UI-ST-06 & 07 | Audit aktivitas organisasi & detail | Bukti lama per modul |
| UI-ST-08..11 | Pengaman akses & draf kotor | Bukti lama per modul |
| UI-ST-12 | Keamanan akun & sesi aktif | Bukti lama per modul |
| UI-ST-13 | Pengaturan asisten belanja | Bukti lama per modul |
| UI-ST-14 | Pengaturan tidak diizinkan | Bukti lama per modul |
| UI-AD-09/06 (Mob) | Adaptasi seluler form UX-02 | Bukti lama per modul |
| UI-CU-01 | Landing publik | Antrean |
| UI-CU-02 | Pilih/buka gerai | Antrean |
| UI-CU-03 | Chat awal | Antrean |
| UI-CU-04 | Chat aktif | Antrean |
| UI-CU-05 | AI tidak tersedia | Antrean |
| UI-CU-06 | Katalog | Antrean |
| UI-CU-07 | Detail produk | Antrean |
| UI-CU-08 | Keranjang | Antrean |
| UI-CU-09 | Gabung keranjang | Antrean |
| UI-CU-10 | Checkout | Antrean |
| UI-CU-11 | Konflik checkout | Antrean |
| UI-CU-12 | Pesanan berhasil | Antrean |
| UI-CU-13 | Daftar pesanan | Antrean |
| UI-CU-14 | Detail pesanan | Antrean |
| UI-CU-15 | Batalkan pesanan | Antrean |
| UI-CU-16 | Struk digital | Antrean |
| UI-CU-17 | Bantuan pesanan | Antrean |
| UI-CU-18 | Akun pelanggan | Antrean |
| UI-CU-19 | Edit profil | Antrean |
| UI-CU-20 | Portal anggota | Antrean |
| UI-CU-21 | Pengajuan anggota | Antrean |
| UI-CU-22 | Riwayat belanja & chat | Antrean |
| UI-CU-23 | Gerai tidak menerima pesanan | Antrean |
| UI-AU-01 | Masuk pelanggan | Antrean |
| UI-AU-02 | Masuk staf | Antrean |
| UI-AU-03 | Daftar pelanggan | Antrean |
| UI-AU-04 | Aktifkan undangan staf | Antrean |
| UI-AU-05 | Lupa kata sandi | Antrean |
| UI-AU-06 | Permintaan reset diterima | Antrean |
| UI-AU-07 | Buat kata sandi baru | Antrean |
| UI-AU-08 | Tautan reset tidak berlaku | Antrean |
| UI-AU-09 | Sesi berakhir | Antrean |
| UI-AU-10 | Pilih akses/gerai | Antrean |
| UI-AU-11 | Keamanan, sesi & privasi | Antrean |
| UI-AU-12 | Tidak punya akses | Antrean |
| UI-AU-13 | Halaman/gerai tak ditemukan | Antrean |
| UI-MB-CU-01..10 | Paket UX seluler pelanggan | Antrean |
| UI-MB-CU-11..12 | Transisi tablet pelanggan | Antrean |
| UI-MB-ST-01..02 | Hub seluler & lookup stok staf | Lihat varian UX-12 di bawah |

### UX-10

[Sumber dan frame](../01-ui-ux/handoff-ux10.md)

| ID | Screen / varian | Status awal |
|---|---|---|
| UI-CU-01 | `1440×900` — Landing Publik (Desktop) (`29:71851`) | Antrean |
| UI-CU-01 | `390×844` — Landing Publik (Mobile) (`29:72085`) | Antrean |
| UI-CU-02 | `1440×900` — Pilih & Info Gerai (Default) (`29:75666`) | Antrean |
| UI-CU-02 | `1440×900` — Gerai Tidak Ditemukan (`29:73847`) | Antrean |
| UI-CU-23 | `1440×900` — Gerai Belum Menerima Pesanan (`29:73982`) | Antrean |
| UI-CU-03 | `1440×900` — Chat Belanja Awal (`29:76815`) | Antrean |
| UI-CU-04 | `1440×900` — Chat Aktif (Daftar Belanja) (`29:76947`) | Antrean |
| UI-CU-04 | `1440×900` — Chat Aktif (Cek Status) (`29:77126`) | Antrean |
| UI-CU-05 | `1440×900` — Chat AI Tidak Tersedia (`29:77285`) | Antrean |
| UI-CU-04 | `1280×800` — Chat Belanja (Responsif) (`29:77413`) | Antrean |
| UI-CU-06 | `1440×900` — Katalog Produk (8 SKU) (`29:77575`) | Antrean |
| UI-CU-06 | `1440×900` — Katalog Pencarian Kosong (`29:77759`) | Antrean |
| UI-CU-06 | `1280×800` — Katalog Produk (Responsif) (`29:77999`) | Antrean |
| UI-CU-07 | `1440×900` — Detail Produk (`Beras 5 kg`) (`29:78165`) | Antrean |
| UI-CU-08 | `1440×900` — Keranjang Bersama (`29:78265`) | Antrean |
| UI-CU-10 | `1440×900` — Checkout & Tinjau Pesanan (`29:79073`) | Antrean |
| UI-CU-11 | `1440×900` — Konflik Checkout & Pemulihan (`29:79184`) | Antrean |
| UI-CU-12 | `1440×900` — Pesanan Diterima & Kode Ambil (`29:79292`) | Antrean |
| UI-CU-13 | `1440×900` — Daftar Pesanan Pelanggan (`29:80683`) | Antrean |
| UI-CU-14 | `1440×900` — Detail & Timeline (`AMB-4821`) (`29:80813`) | Antrean |
| UI-CU-14 / 15 | `1440×900` — Pesanan Masuk & Dialog Batal (`29:80943`) | Antrean |
| UI-CU-14 | `1440×900` — Melewati Batas Ambil (`29:82509`) | Antrean |
| UI-CU-16 | `1440×900` — Struk Digital (`TRX-079-018`) (`29:82636`) | Antrean |
| UI-CU-17 | `1440×900` — Bantuan Pesanan (`KLH-2026-042`) (`29:82764`) | Antrean |

### UX-11

[Sumber dan frame](../01-ui-ux/handoff-ux11.md)

| ID | Screen / varian | Status awal |
|---|---|---|
| UI-AU-01 | `UI-AU-01 / Masuk Pelanggan / 1440x900 / Konteks Keranjang` (`29:70110`) | Antrean |
| UI-AU-01 | `UI-AU-01 / Masuk Pelanggan / 390x844 / Mobile` (`29:70158`) | Antrean |
| UI-AU-03 | `UI-AU-03 / Daftar Akun Pelanggan / 1440x900 / Default` (`29:70204`) | Antrean |
| UI-AU-03 | `UI-AU-03 / Daftar Akun Pelanggan / 390x844 / Mobile` (`29:70274`) | Antrean |
| UI-CU-09 | `UI-CU-09 / Gabung Keranjang Tamu & Akun / 1440x900 / Dialog Merge` (`29:70334`) | Antrean |
| UI-CU-09 | `UI-CU-09 / Gabung Keranjang / 390x844 / Bottom Sheet` (`29:70473`) | Antrean |
| UI-AU-05 | `UI-AU-05 / Lupa Kata Sandi / 1440x900 / Form Email` (`29:70536`) | Antrean |
| UI-AU-06 | `UI-AU-06 / Permintaan Reset Diterima / 1440x900 / Netral` (`29:70566`) | Antrean |
| UI-AU-07 | `UI-AU-07 / Buat Kata Sandi Baru / 1440x900 / Reset Valid` (`29:70593`) | Antrean |
| UI-AU-08 | `UI-AU-08 / Tautan Reset Tidak Berlaku / 1440x900 / Kedaluwarsa` (`29:70637`) | Antrean |
| UI-AU-02 | `UI-AU-02 / Masuk Staf & Operator / 1440x900 / Selaras UX-00` (`29:72661`) | Antrean |
| UI-AU-04 | `UI-AU-04 / Aktivasi Undangan Staf / 1440x900 / Undangan Sah (Fajar)` (`29:72699`) | Antrean |
| UI-AU-04 | `UI-AU-04 / Undangan Tidak Berlaku / 1440x900 / Kedaluwarsa` (`29:72756`) | Antrean |
| UI-AU-10 | `UI-AU-10 / Pilih Gerai Kerja Staf / 1440x900 / Multi-Scope` (`29:72782`) | Antrean |
| UI-AU-09 | `UI-AU-09 / Sesi Berakhir / 1440x900 / Dialog Pemulihan Draf` (`29:72869`) | Antrean |
| UI-AU-12 | `UI-AU-12 / Akses Dibatasi (403) / 1440x900 / Aman` (`29:72952`) | Antrean |
| UI-AU-13 | `UI-AU-13 / Halaman Tidak Ditemukan (404) / 1440x900 / Aman` (`29:73003`) | Antrean |
| UI-CU-18 | `UI-CU-18 / Akun Pelanggan & Keluar / 1440x900 / Default (+ Konfirmasi Keluar)` (`29:74802`) | Antrean |
| UI-CU-19 | `UI-CU-19 / Edit Profil & Kontak / 1440x900 / Form Validasi` (`29:74954`) | Antrean |
| UI-AU-11 | `UI-AU-11 / Keamanan Akun, Sesi Aktif & Privasi / 1440x900 / Pelanggan` (`29:75058`) | Antrean |
| UI-CU-22 | `UI-CU-22 / Riwayat Belanja & Percakapan / 1440x900 / Pelanggan` (`29:75185`) | Antrean |
| UI-CU-20 | `UI-CU-20 / Portal Anggota Koperasi / 1440x900 / Status Aktif & Status Lain` (`29:75311`) | Antrean |
| UI-CU-20 (Varian) | `UI-CU-20 / Status Pengajuan Menunggu & Revisi / 1440x900 / Varian` (`29:75437`) | Antrean |
| UI-CU-21 | `UI-CU-21 / Ajukan & Revisi Nomor Buku Induk / 1440x900 / Form Pengajuan` (`29:75554`) | Antrean |

### UX-12

[Sumber dan frame](../01-ui-ux/handoff-ux12.md)

| ID | Screen / varian | Status awal |
|---|---|---|
| UI-MB-CU-01 | `UI-MB-CU-01 / Mobile Chat Awal & Bottom Nav / 390x844 / Default` | Antrean |
| UI-MB-CU-02 | `UI-MB-CU-02 / Mobile Chat Aktif & Keyboard Terbuka / 390x844 / Keyboard State` | Antrean |
| UI-MB-CU-03 | `UI-MB-CU-03 / Mobile Katalog & Sticky Keranjang / 390x844 / Grid 2 Kolom` | Antrean |
| UI-MB-CU-04 | `UI-MB-CU-04 / Mobile Filter & Pencarian / 430x932 / Bottom Sheet` | Antrean |
| UI-MB-CU-05 | `UI-MB-CU-05 / Mobile Keranjang Sheet & Checkout / 390x844 / Peek Sheet` | Antrean |
| UI-MB-CU-06 | `UI-MB-CU-06 / Mobile Checkout Tunai / 390x844 / Konfirmasi` | Antrean |
| UI-MB-CU-07 | `UI-MB-CU-07 / Mobile Kode Ambil & Tracking / 390x844 / AMB-4821` | Antrean |
| UI-MB-CU-08 | `UI-MB-CU-08 / Mobile Akun & Portal Anggota / 390x844 / Akun` | Antrean |
| UI-MB-CU-09 | `UI-MB-CU-09 / Mobile Loading & Empty State / 390x844 / Skeleton & Kosong` | Antrean |
| UI-MB-CU-10 | `UI-MB-CU-10 / Mobile Koneksi Terputus / 360x800 / Recovery Aman` | Antrean |
| UI-MB-CU-11 | `UI-MB-CU-11 / Etalase & Chat Pelanggan / 1024x768 / Tablet Lanskap` | Antrean |
| UI-MB-CU-12 | `UI-MB-CU-12 / Katalog & Laci Keranjang / 768x1024 / Tablet Potret` | Antrean |
| UI-MB-ST-01 | `UI-MB-ST-01 / Hub Tugas & Navigasi Staf Seluler / 390x844 / Default` | Gap visual · dibandingkan 390×844 |
| UI-MB-ST-02 | `UI-MB-ST-02 / Pencarian Produk & Cek Saldo Stok / 390x844 / Staff Lookup` | Bukti lama · audit ulang |

