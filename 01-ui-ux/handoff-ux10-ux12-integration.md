# Consolidated design review & cross-module integration — UX-10, UX-11 and UX-12

27 November 2026 · **DRAFT / PENDING REVIEW · Gate `G1` Pending**. Seluruh desain **UX-10 (Customer Storefront & AI Shopping Chat)**, **UX-11 (Authentication & Account)**, dan **UX-12 (Mobile Web App & Responsive Consolidation)** telah diselesaikan secara paralel dengan pemilik section terisolasi, diintegrasikan lintas modul bersama **UX-00..UX-09**, diverifikasi secara visual & terprogram, serta diserahkan untuk tinjauan Pemilik Produk dan Pengurus Koperasi. **Tidak ada kode frontend atau backend yang ditulis pada Stage 01, dan UX-13 belum dimulai.**

- **Figma File:** [Ritel POS — UI/UX](https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel-POS-UI-UX) (`e7EEYLU4Z3V6CxIwEXPoXw`)
- **Starter 3-Page Consolidation:**
  - `0:1` (`00 Foundations & Components`): Tokens (`76` Variables), Typography (`11` Text Styles: `Figtree` + `IBM Plex Mono`), **`106`** ikon **RAUT Tipis** (`1.5px` di `2:98`, termasuk `Icon/sparkles` `29:69524`, `Icon/send` `29:69528`, `Icon/map-pin` `29:69532`, `Icon/phone` `29:69535`), shared masters Back Office/POS/Inventory, dan **`Customer & Mobile Experience Patterns (UX-10 s.d. UX-12)` (`29:69778`)** (`7` master terkoordinasi: `CustomerDesktopHeader` `29:69779`, `CustomerMobileTopBar` `29:69816`, `CustomerBottomNav` `29:69983`, `ChatComposer` `29:69996`, `StickyCartBar` `29:69997`, `CustomerProductCard` `29:70032`, `AuthBrandHeader` `29:70045`).
  - `2:2` (`01 Platform Admin`): **`58`** frame (`11` section, `3` Flow Starting Points) — tetap utuh.
  - `2:3` (`02 Staff Admin`): Memelihara seluruh **`205`** frame staf `UX-02..UX-09` (`Sec 01–25`) plus **`62`** frame baru terisolasi secara spasial (`x >= 60000`) untuk **`UX-10`..`UX-12`** (`Sec 26–28`), sehingga total menjadi **`267`** frame layar terorganisir dalam **`28` Section** dan **`23` Flow Starting Points** bersih (memungkinkan navigasi prototipe native Figma satu halaman melintasi Customer ↔ Auth ↔ Mobile ↔ Fulfillment ↔ POS ↔ CRM).

---

## 1. Ownership, Exclusive Sections & Boundary Preservation

| Owner | Module | Exclusive Section (`2:3`) | Coordinates | Frames | Prototype Links | Primary Flows (`2:3`) | Handoff |
|---|---|---|---|---:|---:|---|---|
| **Subagent 01** | UX-10 · Customer Storefront & AI Shopping Chat | `26 — UX-10 · Etalase Pelanggan & Asisten Belanja AI` (`29:70046`) | `x: 60000..75000, y: 0..7200` | **24** (`21` `1440`, `2` `1280`, `1` `390`) | **230** (`0` unlinked / `0` broken) | `29:71851` (`1440`), `29:72085` (`390`) | [handoff-ux10.md](handoff-ux10.md) |
| **Subagent 02** | UX-11 · Authentication, Recovery & Customer Account / Membership | `27 — UX-11 · Autentikasi, Akun & Keanggotaan Pelanggan` (`29:70047`) | `x: 75600..90600, y: 0..7200` | **24** (`21` `1440`, `3` `390`) | **132** (`0` unlinked / `0` broken) | `29:70110` (`1440`), `29:70158` (`390`), `29:72661` (`Staff`) | [handoff-ux11.md](handoff-ux11.md) |
| **Subagent 03** | UX-12 · Dedicated Mobile Web App & Responsive Consolidation | `28 — UX-12 · Aplikasi Web Seluler & Konsolidasi Responsif` (`29:70048`) | `x: 91200..106200, y: 0..7200` | **14** (`10` `390`, `1` `360`, `1` `430`, `1` `1024`, `1` `768`) | **106** (`+ 17` koneksi dock `UX-02..09`, `0` broken) | `29:74184` (`Customer 390`), `29:76576` (`Staff Hub 390`) | [handoff-ux12.md](handoff-ux12.md) |
| **Coordinator** | Shared Customer Masters, Fixtures, Visual Audit & E2E Wiring | `0:1` (`2:98`, `29:69778`) & Lintas Section | Terpusat | **7** master baru + **4** ikon RAUT | Global cross-module handshakes | **23** Flow Starting Points kanonik | Dokumen ini |

---

## 2. Shared Customer Experience Contracts

1. **Original Conversational Customer Character (Not Astryx Back-Office Clones):**
   - Antarmuka pelanggan memakai navigasi atas minimalis (`CustomerDesktopHeader`) dan navigasi bawah nyaman ibu jari (`CustomerBottomNav`), ruang kosong lega, foto produk 8 SKU riil `Toko Harapan Pusat`, kartu katalog `CustomerProductCard`, karusel kartu chat interaktif `Size=ChatHorizontal`, serta komposer obrolan hangat (`ChatComposer`) — **tanpa** tabel administrasi padat maupun sidebar back-office Astryx.
2. **One Persistent Shared Cart (`Keranjang Bersama`):**
   - `UI-CU-03`/`04` (Chat Belanja), `UI-CU-06` (Katalog), `UI-CU-07` (Detail Produk), dan `UI-CU-08` (Keranjang) memakai status keranjang tunggal di `Toko Harapan Pusat` (`Beras Pandan Wangi 5 kg × 1 + Minyak Goreng 1 L × 2 = Rp 107.000`). Berpindah antara Chat AI, fallback `UI-CU-05`, dan Katalog tidak pernah menghapus draf keranjang.
   - `UI-CU-09` (Gabung Keranjang Tamu & Akun) selalu menjaga isolasi satu gerai (`Toko Harapan Pusat`), meminta pilihan eksplisit per item, dan **tidak pernah** mengonfirmasi pesanan otomatis.
3. **Authoritative Store, Stock, Pricing & Payment Guardrails:**
   - **Store & Catalog:** Seluruh nama produk, satuan bulat (`sak`, `botol`, `pouch`, `bungkus`, `kg`), harga IDR, foto, dan status `Toko Harapan Pusat` (`/s/harapan-pusat`, buka `07:00–21:00 WIB`, Jl. Kaliurang Km 8,5, telp `0274-558120`) vs `Unit Sembako Barat` (`Draf` tidak menerima order baru di `UI-CU-23`) sinkron 100% dengan `UX-04`, `UX-05`, `UX-06`, dan [fixture-ux10-ux12.md](fixture-ux10-ux12.md).
   - **Privacy Filter (`Zero Internal Data Leak`):** Pelanggan hanya melihat status publik (`Tersedia 97 sak`, `Sisa 3 pouch`, `Stok habis`). Angka `Fisik Layak`, `Direservasi (3 sak / 2 bungkus)`, `Barang Rusak`, `HPP Privat`, data staf/audit internal, maupun **catatan internal CRM** (`Budi Santoso` pada `#KLH-2026-042`) disaring sepenuhnya dari seluruh 62 layar pelanggan/auth.
   - **Cash-Only & Pilot Scope:** Pembayaran resmi hanya **Bayar Tunai di Kasir saat Ambil di Toko**. QRIS, pembayaran daring, ongkir/pengiriman kurir, poin loyalitas, kupon promo, NIK wajib, OAuth eksternal, dan OTP SMS/WhatsApp tidak dimunculkan.
4. **Authentication Boundary & 4-Frame Password Recovery Separation:**
   - `AuthBrandHeader Surface=Customer` (`Toko Harapan Pusat · Belanja Online`) terpisah tegas dari `AuthBrandHeader Surface=Staff` (`Portal Operasional Ritel`). Pendaftaran pelanggan (`UI-AU-03`) langsung aktif sebagai akun reguler tanpa peran staf dan tanpa kewajiban NIK.
   - Pemulihan kata sandi mengikuti aturan `DESIGN.md` dalam 4 frame terpisah: `UI-AU-05` Form Email (`29:70536`) → `UI-AU-06` Respons Netral *"Jika email terdaftar di sistem kami..."* (`29:70566`) → `UI-AU-07` Buat Sandi Baru (`29:70593`) → `UI-AU-08` Tautan Kedaluwarsa Aman (`29:70637`).

---

## 3. End-to-End Cross-Module User Journeys Verified in Figma Prototype (`2:3`)

Seluruh **8 perjalanan pengguna lintas modul** dapat dijalankan melalui tautan `ON_CLICK` aktif di dalam Page `2:3`:

| # | User Journey | Connected Prototype Chain (`Node ID`) | Verified Cross-Module Data |
|---|---|---|---|
| **1** | **Browse Catalog → Cart → Checkout → Pickup → Cashier → Receipt** | `29:71851` (`UI-CU-01`) → `29:77575` (`UI-CU-06`) → `29:78165` (`UI-CU-07`) → `29:78265` (`UI-CU-08`) → `29:79073` (`UI-CU-10`) → `29:79292` (`UI-CU-12`) → `29:80813` (`UI-CU-14` `AMB-4821`) → `19:28585` (`UX-04` Cash Settlement `#AMB-4821`) → `19:30473` (`UX-04`) / `29:82636` (`UI-CU-16`) | `Beras 5 kg × 1 + Minyak 1 L × 2 = Rp 107.000`, `AMB-4821`, tunai di kasir `Shift #SHF-081` |
| **2** | **AI Shopping Chat → Select Products → Shared Cart → Checkout** | `29:71851` (`UI-CU-01`) → `29:76815` (`UI-CU-03`) → `29:76947` (`UI-CU-04` disambiguasi & list) ↔ `29:77575` (`UI-CU-06` Katalog) → `29:78265` (`UI-CU-08`) → `29:79073` (`UI-CU-10`) | Sama persis dengan `Keranjang Bersama` (`Rp 107.000`), `Gula` habis dilewati otomatis |
| **3** | **Guest Shopping → Authenticate When Required → Merge & Resume** | `29:77575`/`29:76815` (`Masuk`) → `29:70110` (`UI-AU-01`) → `29:70334` (`UI-CU-09` Merge `Bapak Ahmad Fauzi`) → `29:79073` (`UI-CU-10`); + `29:72869` (`UI-AU-09` Sesi Berakhir) → `29:79073` | Draf tamu (`Rp 107.000`) + akun (`Kecap Rp 18.500`) di `Toko Harapan Pusat`, tanpa auto-confirm |
| **4** | **Register Account → Apply Membership → Staff Review → Customer Status** | `29:70204` (`UI-AU-03`) → `29:75554` (`UI-CU-21` `KSU-1048`) → `29:75437` (`UI-CU-20` `ANG-2026-0148`) → `7:24869` (`UX-03` Review Ibu Siti Aminah) / `5:10019` (`UX-02` Approval) → `29:75311` (`UI-CU-20` Aktif `Harga Reguler Default`) | Tanpa NIK wajib; `Harga Reguler Default` aktif; tarif khusus anggota terkunci |
| **5** | **Order Placed → Staff Prepare → Ready Pickup → POS Settlement → Completed** | `29:79292` (`UI-CU-12`) → `29:80683` (`UI-CU-13`) → `29:80813` (`UI-CU-14`) → `19:26558` (`UX-05` Queue) → `19:28796` (`Prepare`) → `19:27111` (`READY AMB-4821`) → `19:28585` (`POS Settle`) → `29:82636` (`UI-CU-16`) | `ORD-2026-0211` reservasi `Belum Lunas` sampai kasir `Shift #SHF-081` menyelesaikannya |
| **6** | **Product Unavailable / Price Change → Clear Customer Recovery** | `29:77575` (`Gula Stok habis` nonaktif) + `29:76947` (`Chat` lewati Gula & tawar ukuran Minyak) + `29:79073` → `29:79184` (`UI-CU-11`: `Minyak 2 L 4→3`, `Kecap Rp 18.000→Rp 18.500`, `Waktu tinjau habis`) → `29:79073` | Tombol `Konfirmasi Pesanan` terkunci sampai pelanggan menyetujui perubahan terbaru |
| **7** | **Network Interruption → Recover State Without Duplicate Orders** | `29:74740` (`UI-MB-CU-06`) → `29:76103` (`UI-MB-CU-10` `360×800` Offline Recovery) → `29:75793` (`UI-MB-CU-07` Cek Status `AMB-4821`); selaras dengan `19:32936` (`UX-04` POS Recovery) | Keranjang aman, copy natural bebas kode HTTP, cek pesanan sebelum kirim ulang |
| **8** | **Customer Complaint → CRM Follow-Up → Customer-Visible Resolution** | `29:82636` (`UI-CU-16` `ORD-2026-0194`) → `29:82764` (`UI-CU-17` `#KLH-2026-042`) ↔ `7:24179` (`UX-03` CRM `#KLH-2026-042` Split) ↔ `29:75891` (`UX-12` Akun Mobile) | Hanya balasan publik `Dewi Lestari` & solusi loket terlihat pelanggan; catatan `Budi Santoso` tersembunyi |

---

## 4. Coordinator Visual QA, Fixes Applied & Audit Verification

Seluruh layar utama pada `29:69778`, `29:70046`, `29:70047`, dan `29:70048` diperiksa melalui render PNG **`1×`** (`figma_capture_screenshot` + `read_file`) oleh koordinator dan subagent pemilik section, diikuti audit terprogram menyeluruh:

- **Perbaikan yang Diterapkan Koordinator Pasca-Inspeksi:**
  1. **Master Component Fix (`0:1`):** Menata ulang footer `CustomerProductCard Size=Mobile` (`29:70014`, `171px`) ke tata letak vertikal (`Rp 72.000` di atas tombol `+ Tambah` penuh lebar) setelah inspeksi `1×` mendeteksi tombol horizontal berpotensi terpotong di lebar kartu 2-kolom `390px`.
  2. **UX-10 Prototype Persistence Repair:** Audit independen koordinator mendeteksi `0` reaksi tersimpan pasca-keluar Subagent 01; koordinator memasang ulang serta memverifikasi **`230` tautan `ON_CLICK` aktif** (`0` rusak, `0` frame tanpa link) beserta tautan lintas modul ke `UX-11`, `UX-12`, dan `UX-04`.
  3. **UX-12 Consolidation & Copy Harmony:** Mengonversi `3` header strip non-layar (`29:74181`, `29:75790`, `29:76573`) agar `Section 28` tepat berisi **`14` frame UI terdefinisi** (`0` unlinked header frames), mengganti `"✓ 1/2 di Cart"` → `"✓ 1/2 di Keranjang"` (`29:74283`, `29:76143`), menyamakan `"Antrean (19)"` pada `UI-MB-ST-01` (`29:76576`) dengan `UI-OR-01` (`19:26558`), serta membersihkan `6` fragmen frame sisa eksekusi sementara (`29:70090..78580`) di luar section pada `2:3`.
  4. **`FlowStartingPoints` Normalization:** Merapikan daftar putar Page `2:3` menjadi tepat **`23` Flow Starting Points** terstruktur dari `UX-02` hingga `UX-12`.
- **Hasil Audit Terprogram Aktual Setelah Edit Terakhir (`2:3`, Sections `26–28`):**
  - **UX-10 (`29:70046`):** `24` frame, **`230` links**, `0` unlinked, `0` broken, `0` Inter, `0` hidden text, `0` prohibited/reserved leak, `0` text overflow, `0` frame overlap/OOB.
  - **UX-11 (`29:70047`):** `24` frame, **`132` links**, `0` unlinked, `0` broken, `0` Inter, `0` hidden text, `0` prohibited/reserved leak, `0` text overflow, `0` frame overlap/OOB.
  - **UX-12 (`29:70048`):** `14` frame, **`106` links** (`+17` navigasi dock mobile `UX-02..09`), `0` unlinked, `0` broken, `0` Inter, `0` hidden text, `0` prohibited/reserved leak, `0` frame overlap/OOB (`4` teks tepi pada kartu ke-2 karusel horizontal & chip filter yang disengaja di dalam `clipsContent: true` `29:74283`/`29:74428`).

---

## 5. Open Business Policy Proposals & Stage 02 Prerequisites (G1 Pending)

1. **Tarif Khusus Anggota Koperasi (`O-D` / `PD-06`):** `Harga Reguler Default` berlaku untuk semua pelanggan & anggota; pengaktifan tarif khusus anggota menunggu keputusan pengurus.
2. **Pembatalan Pasca-Siap & Kedaluwarsa No-Show (`O-E` / `PD-07`):** Pembatalan mandiri oleh pelanggan dibatasi sebelum `Disiapkan`; aturan pelepasan stok otomatis no-show (`ORD-2026-0209`) tetap menunggu kebijakan.
3. **Retensi Chat Belanja & Privasi Data (`PD-13`):** Durasi penyimpanan transkrip asisten belanja non-keluhan, mekanisme pengiriman email atur ulang sandi, dan batas sesi OTP/rate limit (`O-I`) memerlukan penetapan sebelum produksi.
4. **Kriteria Revisi & Pencabutan Anggota (`PD-11` / `GAP-10`):** Ketentuan frekuensi pengajuan ulang nomor buku induk setelah penolakan.
5. **Lisensi Ikon RAUT Tipis (`2:98`) & Upgrade Halaman Figma (`Figma Starter 3-Page Cap`):** Verifikasi izin komersial dari penulis `rikoarik/raut-icon-pack` serta evaluasi apakah perlu memecah file/paket Figma jika tim desain membutuhkan halaman terpisah pasca-review Stage 01.
6. **Validasi Ergonomi Seluler & Keamanan Nyata (Stage 02–04):** Desain Figma bersifat representasi produk Stage 01 dan **bukan bukti** pengujian aksesibilitas screen reader, kontrol otorisasi backend, transaksi database, atau uji coba perangkat kasir/mobile lapangan.

## Sign-off

- **Product Owner / Pengurus Koperasi / Tech Lead:** **Pending (`Gate G1` belum disetujui; tidak melanjutkan ke UX-13 atau implementasi Stage 02 sebelum review disetujui).**
