# UI/UX Handoff — UX-12 Mobile Web App & Responsive Consolidation

Status: **DRAFT / PENDING REVIEW** (Gate `G1` belum disetujui; tidak ada persetujuan implementasi produksi ataupun klaim keamanan runtime. Fitur di luar cakupan pilot seperti pembayaran QRIS, pengiriman kurir, promosi/poin loyalitas, dan transaksi POS/checkout offline tetap dikecualikan.)

- **Module:** UX-12 — Dedicated Mobile Web App & Responsive Consolidation (Customer Mobile-First Commerce + Tablet Transitions + Staff Mobile Operational Companion & Consolidation)
- **Owner / Revision:** Subagent 03 (UX-12) · 27 November 2026
- **Figma File:** `Ritel POS — UI/UX` (`https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel%20POS%20%E2%80%94%20UI%2FUX`)
- **Figma Page & Exclusive Section:** `02 Staff Admin` (`2:3`) → **`Section 28`** (`29:70048`, `28 — UX-12 · Aplikasi Web Seluler & Konsolidasi Responsif`, koordinat `x: 91200..106200, y: 0..7200`)
- **Flow Starting Points (`2:3`):**
  - `UX-12 Pelanggan Seluler (Mobile 390)` → `29:74184` (`UI-MB-CU-01`)
  - `UX-12 Hub Operasional Staf (Mobile 390)` → `29:76576` (`UI-MB-ST-01`)
- **Related IDs & Docs:** `UI-MB-CU-01` s.d. `UI-MB-CU-12`, `UI-MB-ST-01`, `UI-MB-ST-02` · Konsolidasi `UI-CU-03..22`, `UI-AD-01/03/07/08/09`, `UI-CR-01`, `UI-POS-02/05`, `UI-OR-01/03/05`, `UI-IN-10/14`, `UI-SU-01/05`, `UI-RP-01/02`, `UI-ST-01` · `R01`–`R18` · `GAP-05`, `GAP-06`, `GAP-09`, `GAP-18` · [fixture-ux10-ux12.md](fixture-ux10-ux12.md) · [DESIGN.md](DESIGN.md) · [screen-registry.md](screen-registry.md).

---

## 1. Non-Duplication & Mobile Ergonomics Architecture

- **Strict Consolidation Scope:**
  - Tidak menduplikasi storefront desktop (`UX-10`, `29:70046`) ataupun layar auth/akun desktop (`UX-11`, `29:70047`), dan tidak membangun ulang modul staf `UX-02..09`.
  - Seluruh layar baru pada `29:70048` berfokus pada pola mobile web & transisi tablet (`390×844` primer, `360×800` sempit, `430×932` bottom sheet, plus `1024×768` & `768×1024` transisi pelanggan) serta **2 layar staf yang belum ada pada `UX-02..09`**: **`UI-MB-ST-01`** (Hub Tugas & Navigasi Staf Seluler) dan **`UI-MB-ST-02`** (Pencarian Produk & Cek Saldo Stok 4 Bucket).
- **Mobile Grocery & PWA-Free Web Ergonomics:**
  - **Touch Targets `>= 44px`:** Semua kontrol interaksi utama (baris prompt, chip kategori, tombol filter, `NumberStepper Size=lg` `17:26416`, `SearchTrigger`, tombol sheet/footer, baris menu akun `56px`, kartu tugas staf & tombol cepat `44–48px`) memenuhi minimum target sentuh `44px`. *(Catatan implementasi Stage 02: tombol `+ Tambah` di dalam master `CustomerProductCard Size=Mobile` `29:70014` berdimensi visual `36px`; saat implementasi CSS di React/Astryx, perluas area sentuh `min-height: 44px` atau `hit-slop` tanpa mengubah proporsi visual kartu).*
  - **Safe-Area Behavior (`env(safe-area-inset-bottom)`):** `CustomerBottomNav` (`29:69828..952`), footer sheet (`UI-MB-CU-04`, `05`), footer checkout (`UI-MB-CU-06`, `10`), keyboard QWERTY virtual (`UI-MB-CU-02`), dan `StaffMobileDock` (`UI-MB-ST-01`, `02`) semuanya menyertakan `SafeAreaIndicator` (`134×4px`) dan bantalan bawah `env(safe-area-inset-bottom)`.
  - **Keyboard-Open Chat Ergonomics (`UI-MB-CU-02`):** Ketika keyboard virtual aktif, **`CustomerBottomNav` disembunyikan** agar papan ketik QWERTY Indonesia (`292px`), `ChatComposer` (`76px`), daftar belanja ringkas, dan karusel `ChatHorizontal` tetap terbaca tanpa menumpuk dua bar bawah.
  - **Single-Purpose Sticky Bar Rule:** Tidak menumpuk dua bar sticky yang bersaing di atas navigasi bawah. `StickyCartBar` (`29:69997`) hanya muncul pada katalog aktif (`UI-MB-CU-03`) tepat di atas `CustomerBottomNav Active=Katalog` (`29:69859`); saat sheet keranjang (`UI-MB-CU-05`) atau checkout (`UI-MB-CU-06`) terbuka, hanya satu CTA sticky bawah yang tampil.
  - **No Native App Banners / No Offline Transactions:** Tidak ada banner *"Pasang Aplikasi / Download APK"* dan tidak ada klaim transaksi/checkout/POS offline. `UI-MB-CU-10` (`360×800`) menerapkan pemulihan aman saat jaringan terputus (*"Koneksi terputus sebelum status diterima. Keranjang Anda aman. Periksa pesanan sebelum mencoba lagi."*) dengan tombol **`Cek Status Pesanan`** & **`Coba Lagi`** guna mencegah pesanan ganda.

---

## 2. Shared Masters, Tokens, Typography & Media Assets

- **Foundations (`00 Foundations & Components`, `0:1`):**
  - **Semantic Color Variables:** `color/accent` (`#3455EB`), `color/accent-muted` (`#E8EEFD`), `color/accent-subtle` (`#F3F6FE`), `color/on-accent` (`#FFFFFF`), `color/background-body` (`#F6F7F9`), `color/background-surface` (`#FFFFFF`), `color/background-muted` (`#EDF0F5`), `color/text-primary` (`#171A20`), `color/text-secondary` (`#5B6472`), `color/text-disabled` (`#919191`), `color/border` (`#DDE1E7`), `color/border-emphasized` (`#D4D4D4`), `color/success` (`#166534`) / `color/success-muted` (`#DCFCE7`), `color/warning` (`#92400E`) / `color/warning-muted` (`#FEF3C7`), `color/error` (`#B91C1C`) / `color/error-muted` (`#FEE2E2`), `color/info` (`#1D4ED8`) / `color/info-muted` (`#DBEAFE`), `color/teal` / `color/teal-muted`.
  - **Typography:** `Figtree` (`Regular`, `Medium`, `SemiBold`, `Bold`) dan `IBM Plex Mono` (`Regular`, `Medium`, `SemiBold`, `Bold`) untuk kode ambil (`AMB-4821`), nomor pesanan (`ORD-2026-0211`), nomor anggota (`KSU-ANG-0019`), SKU (`BRS-PND-5KG`), dan barcode EAN-13 (`8991002100451`).
  - **Customer & Mobile Shared Masters (`29:69778`):** `CustomerMobileTopBar` (`29:69816`), `CustomerBottomNav` (`29:69983` — varian `Active=Chat` `29:69828`, `Active=Katalog` `29:69859`, `Active=Pesanan` `29:69921`, `Active=Akun` `29:69952`), `ChatComposer Viewport=Mobile` (`29:69984`), `StickyCartBar` (`29:69997`), `CustomerProductCard` (`29:70032` — `Size=Mobile` `29:70014`, `Size=ChatHorizontal` `29:70023`, `Size=Desktop` `29:70005` pada tablet portrait).
  - **Astryx Controls (`0:1`):** `Switch Checked=True` (`3:5088`), `Avatar Size=lg` (`6:16233`), `Skeleton` (`6:16302`), `NumberStepper Size=lg` (`17:26416`), plus ikon vektor **RAUT Tipis** (`1.5px` stroke, `2:98`; status lisensi komersial tetap dicatat menunggu verifikasi pra-rilis).
  - **Real 8-SKU Product Photo Hashes (`Toko Harapan Pusat`):** Seluruh foto produk memakai 8 `imageHash` kanonik dari [fixture-ux10-ux12.md](fixture-ux10-ux12.md) tanpa inisial alfabet.

---

## 3. Screen Registry & Figma Node Mapping (`29:70048`)

### Part A — Customer Mobile Experience (`390×844`, `430×932`, `360×800`) & Tablet Transitions (`1024×768`, `768×1024`)

| UI ID | Figma Frame Name & Viewport | Node ID (`2:3`) | Scope, Data & Behavioral Rules |
|---|---|---|---|
| **UI-MB-CU-01** | `UI-MB-CU-01 / Mobile Chat Awal & Bottom Nav / 390x844 / Default` | `29:74184` | `CustomerMobileTopBar`, strip jam buka gerai (`07:00–21:00 WIB · Ambil di Toko, Bayar Tunai di Kasir`), sapaan AI ramah, 4 prompt cepat `44px`, kartu alternatif `Buka Katalog →`, `ChatComposer` (`29:69984`), dan `CustomerBottomNav Active=Chat` (`29:69828`, badge keranjang disembunyikan saat keranjang awal kosong). |
| **UI-MB-CU-02** | `UI-MB-CU-02 / Mobile Chat Aktif & Keyboard Terbuka / 390x844 / Keyboard State` | `29:74283` | Gelembung percakapan belanja (`Beras 5 kg × 1 + Minyak 1 L × 2 = Rp 107.000`), ringkasan daftar belanja, karusel horizontal `ChatHorizontal` (`Beras Pandan Wangi 5 kg`, `Minyak Goreng 1 L`, `Minyak Goreng 2 L · Sisa 3`), pil keranjang ringkas di TopBar (`3 · Rp 107.000`), `ChatComposer` fokus menempel di atas papan ketik QWERTY Indonesia (`292px` + baris prediksi `"telur" \| "Telur Ayam 1 kg" \| "gula pasir"`), dan **`CustomerBottomNav` disembunyikan**. |
| **UI-MB-CU-03** | `UI-MB-CU-03 / Mobile Katalog & Sticky Keranjang / 390x844 / Grid 2 Kolom` | `29:74428` | `SearchTriggerPill` (`44px`), tombol `FilterSheet` (`44×44`), chip kategori `44px`, label jumlah produk, grid 2-kolom `CustomerProductCard Size=Mobile` (`Beras`, `Minyak 1 L`, `Minyak 2 L · Sisa 3`, `Gula Pasir Putih 1 kg · Stok habis` nonaktif, `Kecap`, `Telur`), plus satu `StickyCartBar` (`2 produk · 3 unit · Rp 107.000 · Lihat Keranjang →`) tepat di atas `CustomerBottomNav Active=Katalog` (`29:69859`). |
| **UI-MB-CU-04** | `UI-MB-CU-04 / Mobile Filter & Pencarian / 430x932 / Bottom Sheet` | `29:74553` | Latar katalog teredup (`#171A20` 45% scrim) + bottom sheet sudut membulat `16px`: input cari `44px`, sakelar `Hanya stok tersedia` (`Switch 3:5088`), chip kategori `44px`, opsi urut `44px` (`Terpopuler`, `Harga Terendah`, `Harga Tertinggi`, `Nama A–Z`), dan footer safe-area dengan tombol `48px` `Terapkan Filter (7 Produk)`. |
| **UI-MB-CU-05** | `UI-MB-CU-05 / Mobile Keranjang Sheet & Checkout / 390x844 / Peek Sheet` | `29:74640` | Bottom sheet peek di atas katalog teredup menampilkan lencana `2 produk · 3 unit`, lokasi ambil `Toko Harapan Pusat · Bayar Tunai di Kasir`, baris item berfoto asli dengan `NumberStepper Size=lg` (`44px`), tombol hapus `44×44`, total `Rp 107.000`, dan footer safe-area `Lanjut Checkout →`. |
| **UI-MB-CU-06** | `UI-MB-CU-06 / Mobile Checkout Tunai / 390x844 / Konfirmasi` | `29:74740` | Header kembali `44×44`, banner batas waktu tinjau alami (`14:40 menit`), kartu pemesan `Bapak Ahmad Fauzi · 0857-8812-3391`, rincian item `Rp 107.000`, kartu metode `Bayar Tunai di Kasir Toko` (tanpa QRIS/ongkir), tautan simulasi pemulihan jaringan, dan footer safe-area `Buat Pesanan`. |
| **UI-MB-CU-07** | `UI-MB-CU-07 / Mobile Kode Ambil & Tracking / 390x844 / AMB-4821` | `29:75793` | Pelacakan `ORD-2026-0211` (`Siap Diambil` · `Belum Lunas`), kartu kode mono besar **`AMB-4821`** (`Loker B-04 · Toko Harapan Pusat`), progres 4 tahap, ringkasan item `Rp 107.000`, tombol `Lihat Rincian` & `Bantuan Pesanan` (`#KLH-2026-042`, pembatalan langsung dikunci pasca-siap sesuai aturan), plus `CustomerBottomNav Active=Pesanan` (`29:69921`). |
| **UI-MB-CU-08** | `UI-MB-CU-08 / Mobile Akun & Portal Anggota / 390x844 / Akun` | `29:75891` | Profil **`Ibu Sri Wahyuni`** (`sri.wahyuni@wargamandiri.id`), kartu keanggotaan aktif **`KSU-ANG-0019`** dengan status tarif **`Harga Reguler Default`** (tarif khusus anggota terkunci), tautan `Portal & Ajuan Anggota →` (UX-11), baris menu `56px` (profil, struk `ORD-2026-0194 / TRX-079-018`, keluhan `#KLH-2026-042 · Proses`, keamanan sandi), tombol `Keluar Akun`, dan `CustomerBottomNav Active=Akun` (`29:69952`). |
| **UI-MB-CU-09** | `UI-MB-CU-09 / Mobile Loading & Empty State / 390x844 / Skeleton & Kosong` | `29:76013` | Pencarian kosong `"Kopi Luwak"` dengan `EmptyState` (`Produk tidak ditemukan`) + aksi pemulihan `44px` (`Atur Ulang Filter` & `Tanya Asisten AI`), diikuti blok pemuatan tenang `Skeleton` (`6:16302`) dan grid shimmer 2-kolom `171px`, di atas `CustomerBottomNav Active=Katalog`. |
| **UI-MB-CU-10** | `UI-MB-CU-10 / Mobile Koneksi Terputus / 360x800 / Recovery Aman` | `29:76103` | Layar sempit `360×800` saat koneksi terputus pasca-submit checkout: kartu pemulihan (`Icon/connection-lost 5:11356`) dengan copy wajib *"Koneksi terputus sebelum status diterima. Keranjang Anda aman. Periksa pesanan sebelum mencoba lagi."*, lencana anti-duplikasi, ringkasan keranjang `Rp 107.000` tersimpan, serta CTA safe-area `Cek Status Pesanan` (`48px`) & `Coba Lagi` (`44px`). |
| **UI-MB-CU-11** | `UI-MB-CU-11 / Etalase & Chat Pelanggan / 1024x768 / Tablet Lanskap` | `29:76143` | Transisi tablet lanskap membagi area Chat AI kiri (`684px`, konten `620px` + `ChatHorizontal` & composer) dan panel **`Shared Cart` persisten** di kanan (`340px`, stepper `44px`, total `Rp 107.000`, `Lanjut Checkout →`). |
| **UI-MB-CU-12** | `UI-MB-CU-12 / Katalog & Laci Keranjang / 768x1024 / Tablet Potret` | `29:76275` | Transisi tablet potret berlatar grid katalog 3-kolom (`CustomerProductCard Size=Desktop` `29:70005` `228px`) di balik scrim 42%, dengan laci geser kanan **`Cart Drawer`** (`400px`, stepper `44px`, `Lanjut Checkout →` & `Tanya Asisten via Chat`). |

### Part B — Staff Mobile Operational Companion & UX-02..09 Consolidation (`390×844`)

| UI ID | Figma Frame Name & Viewport | Node ID (`2:3`) | Scope, Role Guard & Connected UX-02..09 Screens |
|---|---|---|---|
| **UI-MB-ST-01** | `UI-MB-ST-01 / Hub Tugas & Navigasi Staf Seluler / 390x844 / Default` | `29:76576` | Launcher pendamping staf harian (`44px+` target sentuh) dengan banner eksplisit **pembatasan peran Kasir** (Kasir hanya membuka Terminal Shift, Pickup `#AMB`, & Cek Stok Tersedia — tanpa laporan org, HPP beli, atau pengaturan). Kartu tugas menghubungkan langsung ke layar seluler `UX-02..09` eksisting (`19:34528`, `19:34624`, `19:34681`, `19:36645`, `19:36504`, `19:39947`, `19:40029`, `5:10913`, `5:11001`, `5:10838`, `25:60793`, `7:25963`, `25:50770`) + `UI-MB-ST-02`. |
| **UI-MB-ST-02** | `UI-MB-ST-02 / Pencarian Produk & Cek Saldo Stok / 390x844 / Staff Lookup` | `29:76709` | Mengisi celah tugas seluler staf (*Mobile product and stock lookup*): input cari SKU/barcode (`BRS-PND-5KG · 8991002100451`) + tombol scan (`Icon/barcode 17:26389`), chip filter `44px`, kartu rincian **4 bucket stok** (`Fisik Layak: 100 sak`, `Direservasi: 3 sak`, `Tersedia Jual: 97 sak`, `Rusak / Non-Layak: 2 sak`), tombol cepat `Input Opname` (`19:40029`) & `Penerimaan` (`25:58961`), serta pantauan cepat `Gula` & `Minyak 2 L` (`19:39947`). *(Catatan privasi: `HPP Privat` tidak diekspos di layar lookup umum ini).* |

---

## 4. Prototype Wiring & `UX-02..09` Mobile Dead-End Consolidation

Total **123** koneksi `ON_CLICK` aktif (`106` di `29:70048` + `17` koneksi integrasi pada layar seluler `UX-02..09`, `0` broken destinations) telah dipasang pada `29:70048` serta navigasi dock/header seluler `UX-02..09` **tanpa mengubah tata letak atau teks pada frame eksisting `UX-02..09`**:

- **Customer Mobile & Tablet Flow (`29:74184`):**
  - `CustomerBottomNav` pada `CU-01/03/07/08/09` menautkan seluruh 5 tab (`Chat ↔ Katalog ↔ Keranjang Peek ↔ Pesanan ↔ Akun`) dan `SearchTrigger` (`→ CU-04`).
  - `CU-01` prompt/composer `→ CU-02` (keyboard terbuka) `→ TopCartPill / SumFoot → CU-05` (Peek Cart) `→ CU-06` (Checkout Tunai) `→ CU-07` (`AMB-4821` Tracking) atau `CU-10` (Simulasi Pemulihan Koneksi Terputus `360×800`).
  - `CU-03` Search `→ CU-09` (Empty + Skeleton); `CU-03` Filter `→ CU-04` (`430×932` Bottom Sheet); `CU-08` terhubung ke layar akun/keanggotaan `UX-11` (`29:74954`, `29:75311`, `29:75185`, `29:75058`, `29:70158`).
  - `CU-11` (`1024×768`) `↔ CU-12` (`768×1024`) terhubung dengan `CU-06/07/08`.
- **Staff Mobile Hub & `UX-02..09` Mobile Dock/Header Repairs (Zero Dead Ends):**
  - `19:34528` (`UI-OR-01` mobile): `Icon/menu` (`19:34531`) `→ 29:76576` (`UI-MB-ST-01`); `Dock_Ringkasan` (`19:34603`) `→ 5:10838`; `Dock_Stok` (`19:34620`) `→ 29:76709` (`UI-MB-ST-02`).
  - `19:39947` (`UI-IN-14` mobile): `Icon/menu` (`19:39950`) `→ 29:76576`; `Dock_Ringkasan` (`19:40013`) `→ 5:10838`; `Dock_Produk` (`19:40017`) `→ 29:76709`; `Dock_Opname` (`19:40025`) `→ 19:40029`.
  - `19:36504` (`UI-POS-02` mobile) & `19:36645` (`UI-OR-05` `390`): `Icon/menu` (`19:36507`, `19:36648`) `→ 29:76576`.
  - `5:10838` `MobBell` (`5:10850`) `→ 5:10913`; `5:10913` / `5:11043` / `5:11106` `Icon/menu` (`5:10916`, `5:11046`, `5:11109`) `→ 6:19756` (Mobile Drawer).
  - `25:60793` (`UI-RP-01`) `Action/‹` (`25:60795`) `→ 29:76576`; `25:60825` (`UI-RP-02`) `Action/‹` (`25:60827`) `→ 25:60793`.
  - `25:58893` (`UI-SU-01`) & `25:58961` (`UI-SU-05`): `NavMenuHotspot` (`25:68338`, `25:68340`) `→ 29:76576`.

---

## 5. Visual & Programmatic QA Verification (`1×` Screenshots)

Seluruh **14 frame** pada `29:70048` plus ikhtisar section telah dirender melalui `figma_capture_screenshot` pada skala `1×` dan diaudit visual melalui `read_file` serta pengecekan otomatis:
- **Hasil Audit Otomatis:** `0` teks non-`Figtree`/`IBM Plex Mono`, `0` token terlarang (`HTTP`, `GAP-*`, `O-*`, `idempotent`, `QRIS`, `ongkir`, `NIK`, `APK`, `offline payment`), `0` foto produk kosong, dan `0` tautan rusak (`106` reaksi dalam `29:70048` + `17` koneksi integrasi pada mobile `UX-02..09`, serta 3 label header non-layar telah dirapikan ke teks kanvas sehingga tepat **`14` frame UI** di `29:70048`).
- **Perbaikan Pasca-Inspeksi `1×` yang Diterapkan & Diverifikasi Ulang:**
  1. Memperbaiki helper `mkFrame` agar mode `AUTO` hug vertikal diterapkan *setelah* `resize()` sehingga `AIWelcomeCard` (`CU-01`), `AIReplyCard` (`CU-02`), `CatSection`/`SortSection` (`CU-04`), `CartLine` (`CU-05`), dan `RincianCard` (`CU-06`) mengembang penuh tanpa tumpang tindih.
  2. Menambahkan `CatalogMetaRow` pada `CU-03` agar baris produk ke-2 terpotong rapi di bawah harga tanpa membelah tombol `+ Tambah` di balik `StickyCartBar`.
  3. Memperbesar hit-target tautan `Ubah` pada `CU-06` menjadi `44px`, mengubah lebar batang `Skeleton` (`6:16302`) pada `CU-09` ke `FILL` agar tidak melebihi batas kartu `358px`, memperbaiki badge `Toko Pusat` pada `CU-10` dari token gelap ke `color/background-muted`, dan mengganti border 4-sisi menjadi border pemisah satu sisi pada panel/footer `CU-11` dan `CU-12`.
  4. Merapikan kepadatan padding kartu tugas pada `UI-MB-ST-01` (`bottom: 652px <= 714px`) agar baris pintasan bawah (`Ringkasan | Laporan | CRM | Setelan`, `44px`) tampil utuh di atas `StaffMobileDock`.

---

## 6. Consolidated Registry Mapping Table

| Original / Consolidated ID | Approved Route / Surface | Figma Node ID (`2:3`) | Actor | Test IDs | Status |
|---|---|---|---|---|---|
| `UI-CU-03` (Mobile) | `/s/:slug/chat` (Initial Chat + BottomNav) | `29:74184` (`UI-MB-CU-01`) | Pelanggan / Tamu | T01, T04, T29 | Draft (Pending G1) |
| `UI-CU-04` (Mobile) | `/s/:slug/chat` (Active Chat + QWERTY Keyboard) | `29:74283` (`UI-MB-CU-02`) | Pelanggan / Tamu | T04, T05, T29 | Draft (Pending G1) |
| `UI-CU-06` (Mobile) | `/s/:slug/catalog` (2-Col Grid + `StickyCartBar`) | `29:74428` (`UI-MB-CU-03`) | Pelanggan / Tamu | T04, T06, T29 | Draft (Pending G1) |
| `UI-CU-06` (Filter Sheet) | Bottom Sheet Filter & Sort (`430×932`) | `29:74553` (`UI-MB-CU-04`) | Pelanggan / Tamu | T04, T29 | Draft (Pending G1) |
| `UI-CU-08` (Mobile) | `/s/:slug/cart` (Peek Cart Sheet) | `29:74640` (`UI-MB-CU-05`) | Pelanggan / Tamu | T06, T07, T29 | Draft (Pending G1) |
| `UI-CU-10` (Mobile) | `/s/:slug/checkout` (Cash Confirmation) | `29:74740` (`UI-MB-CU-06`) | Pelanggan | T08, T09, T29 | Draft (Pending G1) |
| `UI-CU-12/14/15` (Mobile) | `/s/:slug/orders/:id` (`AMB-4821` Tracking & Help) | `29:75793` (`UI-MB-CU-07`) | Pelanggan | T09, T11, T25 | Draft (Pending G1) |
| `UI-CU-18/20` (Mobile) | `/s/:slug/account` (Member `KSU-ANG-0019`) | `29:75891` (`UI-MB-CU-08`) | Pelanggan / Anggota | T24, T25, T31 | Draft (Pending G1) |
| `UI-CU-06` (Empty/Load) | Mobile Empty Search & `Skeleton` State | `29:76013` (`UI-MB-CU-09`) | Pelanggan / Tamu | T04, T29 | Draft (Pending G1) |
| `UI-CU-10` (Network Drop) | `360×800` Safe Network Recovery | `29:76103` (`UI-MB-CU-10`) | Pelanggan | T11, T29, T30 | Draft (Pending G1) |
| `UI-CU-04/08` (Tablet `1024`) | `1024×768` Chat Split + Persistent `Shared Cart` | `29:76143` (`UI-MB-CU-11`) | Pelanggan / Tamu | T04, T06, T29 | Draft (Pending G1) |
| `UI-CU-06/08` (Tablet `768`) | `768×1024` 3-Col Grid + Slide-Over `Cart Drawer` | `29:76275` (`UI-MB-CU-12`) | Pelanggan / Tamu | T04, T06, T29 | Draft (Pending G1) |
| Staff Mobile Consolidation | `/workspace/:storeId/mobile-hub` (Hub Tugas & Peran) | `29:76576` (`UI-MB-ST-01`) | Staf / Pengurus / Kasir* | T28, T29 | Draft (Pending G1) |
| Staff Mobile Stock Lookup | `/workspace/:storeId/inventory/lookup` (4 Bucket Stok) | `29:76709` (`UI-MB-ST-02`) | Staf Stok / Kasir / Admin | T21, T22, T29 | Draft (Pending G1) |

---

## 7. Sign-off & Open Decisions

- **Open Policy Decisions:** Mengikuti keputusan tertunda modul induk (`O-D`/`PD-06` tarif khusus anggota terkunci di `UI-MB-CU-08`; `O-E` batas pembatalan pasca-siap dikunci di `UI-MB-CU-07`; batasan peran kasir di `UI-MB-ST-01` hanya rancangan UI yang wajib ditegakkan server pada Stage 03).
- **Commercial Icon License Check:** Verifikasi lisensi komersial paket ikon RAUT Tipis tetap terbuka sebelum rilis produksi.
- **Approval:** Designer / Product Owner / Frontend Lead — **Pending (`G1` belum disetujui)**.
