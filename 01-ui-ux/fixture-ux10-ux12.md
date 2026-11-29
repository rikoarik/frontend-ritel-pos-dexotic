# Shared design fixture & Figma node contract — UX-10..12

27 November 2026 · Synthetic Indonesian retail fixtures & canonical Figma design references for **UX-10 (Customer Storefront & AI Chat)**, **UX-11 (Authentication & Account)**, and **UX-12 (Mobile Web App & Responsive Consolidation)**. All statuses remain **DRAFT / PENDING REVIEW · Gate G1 Pending**.

---

## 1. Figma File & Exclusive Section Allocation

- **Figma File Key:** `e7EEYLU4Z3V6CxIwEXPoXw` (`Ritel POS — UI/UX`)
- **Starter 3-Page Architecture:**
  - `0:1` (`00 Foundations & Components`): Shared tokens, typography (`Figtree` + `IBM Plex Mono`), `106` RAUT Tipis icons (`2:98`), back-office masters, plus **`Customer & Mobile Experience Patterns (UX-10 s.d. UX-12)` (`29:69778`)**. Subagents instantiate masters from `0:1`; **never modify master definitions on `0:1`**.
  - `2:2` (`01 Platform Admin`): Preserved read-only.
  - `2:3` (`02 Staff Admin`): Houses existing Staff `Sec 01–25` + isolated new sections at `x >= 60000` (enabling native same-page Figma interactive prototypes across Guest/Customer ↔ Auth/Account ↔ Mobile ↔ Fulfillment/POS/CRM without violating Figma's same-page `NAVIGATE` constraint):
    - **Subagent 01 (`UX-10`):** **`29:70046`** (`26 — UX-10 · Etalase Pelanggan & Asisten Belanja AI`, `x: 60000, y: 0, w: 15000, h: 7200`)
    - **Subagent 02 (`UX-11`):** **`29:70047`** (`27 — UX-11 · Autentikasi, Akun & Keanggotaan Pelanggan`, `x: 75600, y: 0, w: 15000, h: 7200`)
    - **Subagent 03 (`UX-12`):** **`29:70048`** (`28 — UX-12 · Aplikasi Web Seluler & Konsolidasi Responsif`, `x: 91200, y: 0, w: 15000, h: 7200`)

---

## 2. Canonical Shared Master Component Node IDs (`0:1`)

- **Semantic Color Variables:**
  - `color/accent` (`#3455EB`), `color/accent-hover` (`#2845CE`), `color/accent-muted` (`#E8EEFD`), `color/accent-subtle` (`#F3F6FE`), `color/on-accent` (`#FFFFFF`)
  - `color/background-body` (`#F6F7F9`), `color/background-surface` (`#FFFFFF`), `color/background-muted` (`#EDF0F5`)
  - `color/text-primary` (`#171A20`), `color/text-secondary` (`#5B6472`), `color/text-disabled` (`#919191`)
  - `color/border` (`#DDE1E7`), `color/border-emphasized` (`#D4D4D4`)
  - `color/success` (`#166534`) / `color/success-muted` (`#DCFCE7`)
  - `color/warning` (`#92400E`) / `color/warning-muted` (`#FEF3C7`)
  - `color/error` (`#B91C1C`) / `color/error-muted` (`#FEE2E2`)
  - `color/info` (`#1D4ED8`) / `color/info-muted` (`#DBEAFE`)
- **Customer & Mobile Masters (`29:69778`):**
  - `CustomerDesktopHeader`: `29:69779` (`1440×68`)
  - `CustomerMobileTopBar`: `29:69816` (`390×56`)
  - `CustomerBottomNav` (`29:69983`): `Active=Chat` (`29:69828`), `Active=Katalog` (`29:69859`), `Active=Keranjang` (`29:69890`), `Active=Pesanan` (`29:69921`), `Active=Akun` (`29:69952`)
  - `ChatComposer` (`29:69996`): `Viewport=Mobile` (`29:69984`, `358×56`), `Viewport=Desktop` (`29:69990`, `740×60`)
  - `StickyCartBar`: `29:69997` (`390×72`)
  - `CustomerProductCard` (`29:70032`): `Size=Desktop` (`29:70005`, `228px`), `Size=Mobile` (`29:70014`, `171px`), `Size=ChatHorizontal` (`29:70023`, `268×96`)
  - `AuthBrandHeader` (`29:70045`): `Surface=Customer` (`29:70033`), `Surface=Staff` (`29:70039`)
- **Existing Reusable Astryx Controls (`0:1`):**
  - `Button` (`2:361`), `Badge` (`2:392`), `Switch` (`3:5092`), `TextInput` (`2:414`), `SelectField` (`2:433`), `FilterChip` (`2:442`), `TabItem` (`2:466`), `Banner` (`2:491`), `EmptyState` (`2:499`), `Skeleton` (`6:16302`), `ErrorState` (`6:16356`), `ValidationMessage` (`6:16321`), `Toast` (`6:16275`), `Breadcrumb` (`6:16373`), `Dialog` (`6:16913`), `Drawer` (`6:16928`), `NumberStepper` (`17:26425`), `ProductThumb` (`17:26434`)
- **RAUT Tipis Icons (`2:98`, incl. 4 new icons):**
  - `Icon/sparkles` (`29:69524`), `Icon/send` (`29:69528`), `Icon/map-pin` (`29:69532`), `Icon/phone` (`29:69535`), plus existing `Icon/store` (`2:107`), `Icon/shopping-cart` (`2:272`), `Icon/package` (`2:278`), `Icon/search` (`2:149`), `Icon/filter` (`2:152`), `Icon/clock` (`2:257`), `Icon/receipt` (`2:299`), `Icon/printer` (`2:302`), `Icon/user` (`2:122`), `Icon/shield-check` (`2:113`), `Icon/lock` (`2:134`), `Icon/eye` (`2:239`), `Icon/check-circle` (`2:221`), `Icon/alert-triangle` (`2:227`), `Icon/info-circle` (`2:230`), `Icon/arrow-left` (`2:164`), `Icon/chevron-right` (`2:158`), `Icon/refresh` (`2:248`), `Icon/connection-lost` (`5:11356`), `Icon/session-expired` (`5:11380`), `Icon/log-out` (`2:182`), `Icon/help-circle` (`2:233`).

---

## 3. Canonical Store & Product Catalog (Public Customer View)

- **Active Public Store:** `Toko Harapan Pusat` (Organisasi: `Koperasi Serba Usaha Harapan`), URL `/s/harapan-pusat`, `Jl. Kaliurang Km 8,5, Ngaglik, Kab. Sleman`, `0274-558120`, Jam `Senin–Jumat 07:00–21:00`, `Sabtu 07:00–20:00`, `Minggu 08:00–17:00 WIB` (`Buka Sekarang` pada `10:10 WIB`). Metode bayar: **Ambil di Toko · Bayar Tunai di Kasir**.
- **Non-Public / Closed Store (`UI-CU-23`):** `Unit Sembako Barat` (`/s/sembako-barat` kanonik, `/s/harapan-barat` alias lama sesuai keputusan pengguna UX-13B — `Sementara belum menerima pesanan baru`, tetap memberi akses lihat pesanan lama milik pelanggan). Alias adalah kebutuhan kontrak, bukan redirect yang sudah diimplementasikan.
- **8-SKU Authoritative Catalog (`Toko Harapan Pusat`):**
  > **Privacy Rule:** Pelanggan HANYA melihat `Tersedia Jual`, harga eceran resmi IDR integer, kategori, dan foto produk. JANGAN menampilkan `Fisik`, `Direservasi`, `Non-layak`, `HPP Privat`, atau `SKU internal` sebagai angka operasional gudang.

| Product Name | Category | Unit | Customer Price | Customer Availability Label | Real Figma `imageHash` |
|---|---|---|---:|---|---|
| Beras Pandan Wangi 5 kg | Beras & Pokok | `sak` | `Rp 72.000` | `Tersedia 97 sak` | `4ea6f8ab3ad4b01fa4c02b67325a373a956dcbd8` |
| Minyak Goreng 1 L | Minyak & Bumbu | `botol` | `Rp 17.500` | `Tersedia 42 botol` | `585fbb57f28002a6ceba85655f934e46518441f4` |
| Minyak Goreng 2 L | Minyak & Bumbu | `pouch` | `Rp 34.000` | `Sisa 3 pouch` | `d41e6566cd87578b547ab6c9d8823cdf2f47c368` |
| Gula Pasir Putih 1 kg | Gula & Pemanis | `bungkus` | `Rp 17.000` | `Stok habis` (disabled) | `7e5846f4102277e0ff75fc90196f9d3f3290cade` |
| Kecap Manis 550 ml | Minyak & Bumbu | `botol` | `Rp 18.500` | `Tersedia 24 botol` | `a57766fab8420bf11931d86937f491c7d5bf1176` |
| Telur Ayam Negeri 1 kg | Protein Segar | `kg` | `Rp 28.000` | `Tersedia 16 kg` | `1ae75d135f3f3cdbdb345027e078e937294c853d` |
| Garam Dapur 500 g | Minyak & Bumbu | `bungkus` | `Rp 4.500` | `Tersedia 65 bungkus` | `e70423af73b5f77f1b45130fd367928bd5f1249d` |
| Tepung Terigu 1 kg | Bahan Kue | `bungkus` | `Rp 13.000` | `Tersedia 36 bungkus` | `7302804f44bf24d65b5e118dfdcd6e32fca5a340` |

*(Extra gallery hashes for Beras Pandan Wangi `UI-CU-07`: `d789015c81bb0cab2f35aae653fe1fc951de5c9d` `Butir Beras`, `feb01d5f8d33b5b5a1f412ea564b4c588e4ae49d` `Takaran Karung`.)*

---

## 4. Canonical Personas, Cart, Orders, Membership & Support Fixtures

- **Shared Active Cart / Order Canonical Fixture (`O-C` — Bapak Ahmad Fauzi `ahmad.fauzi@wargamandiri.id`, `0857-8812-3391`):**
  - `1 × Beras Pandan Wangi 5 kg` (`Rp 72.000`) + `2 × Minyak Goreng 1 L` (`Rp 35.000`) = **2 produk · 3 unit · Rp 107.000** (`Bayar Tunai di Kasir`).
  - Matching Order (`READY` / `Siap Diambil` di UX-05 `19:27111` & POS Pickup `19:28585`): **`ORD-2026-0211`**, kode ambil **`AMB-4821`**, Loker `B-04`, tagihan **`Rp 107.000 · Belum Lunas`**.
- **Active Cooperative Member + Historical Receipt & Complaint (`Ibu Sri Wahyuni` · `sri.wahyuni@wargamandiri.id`, `0812-4490-6120`, Anggota Aktif `KSU-ANG-0019` · `Harga Reguler Default`):**
  - Completed Order (`COMPLETED` · `19:27356`): **`ORD-2026-0194`**, Struk **`TRX-079-018`**, `Beras 5 kg × 1 (Rp 72.000) + Kecap Manis 550 ml × 2 @ Rp 22.000 historis (Rp 44.000) + Tepung Terigu 1 kg × 2 (Rp 26.000)` = **`Rp 142.000` (`Lunas Tunai · Tunai Rp 150.000 · Kembali Rp 8.000`)**.
  - Support Complaint (`#KLH-2026-042` · `7:24179` UX-03): Status **`Dalam Proses`** ("Selisih 1 botol Kecap Manis 550 ml saat ambil `ORD-2026-0194`"). Customer UI (`UI-CU-17`) displays ONLY Ibu Sri's report + Dewi Lestari's public reply + customer resolution notice ("1 botol Kecap telah diamankan di loket serah terima"); Budi Santoso's internal CRM note stays **hidden**.
- **Membership Application Variants (`UI-CU-20` / `UI-CU-21` synced with `UX-03` `7:24620` / `7:24869` / `7:25059`):**
  - **Menunggu Verifikasi (`ANG-2026-0148`):** `Ibu Siti Aminah`, No. Buku Induk **`KSU-1048`**, diajukan `27 Nov 2026, 08:50 WIB`, **NIK tidak wajib**. Juga punya pesanan **`ORD-2026-0214`** (`Pesanan Masuk` / `NEW`, `Rp 102.000` — boleh dibatalkan pelanggan via `UI-CU-15`).
  - **Anggota Aktif:** `Ibu Sri Wahyuni` (`KSU-ANG-0019`) & `Bapak Hendro Wijaya` (`KSU-ANG-0041`) — tarif `Harga Reguler Default`, tarif khusus anggota tetap **terkunci menunggu kebijakan (`O-D`/`PD-06`)**.
  - **Perlu Revisi / Ditolak / Dicabut:** Menampilkan status + alasan publik yang ditulis pengurus (mis. format nomor buku perlu disesuaikan atau pengunduran diri `KSU-ANG-0088`) tanpa menghapus riwayat belanja.
- **No-Show / Expired Order (`UI-CU-14` variant):** **`ORD-2026-0209`** (`Bapak Slamet Riyadi`, kode `AMB-4807`, status `Melewati batas pengambilan`, pesan ulang ke draf sesuai kebijakan).

---

## 5. Strict Scope & Copy Guardrails

- **Forbidden UI Features:** QRIS, online payments, courier delivery/shipping fees, loyalty points, promotions/coupons, third-party OAuth (Google/Apple) or mandatory WhatsApp/SMS OTP, NIK requirement on registration or membership, AI price/stock hallucination, or technical strings (`HTTP 409`, `GAP-*`, `O-*`, `idempotent`, `server quote`, `screen IDs` inside visible screens).
- **Mandatory Indonesian Natural Copy:**
  - Checkout conflicts: `"Stok beberapa barang berubah"`, `"Harga barang diperbarui"`, `"Waktu tinjau habis — Perbarui harga & stok"`.
  - Neutral forgot-password confirmation: `"Jika email terdaftar, kami akan mengirim tautan atur ulang sandi."`
  - Session expiration: `"Sesi berakhir — Masuk kembali untuk melanjutkan tanpa kehilangan keranjang."`
  - Cancel lock: Only `Pesanan Masuk` can be cancelled directly by customer (`UI-CU-15`); after `Disiapkan`, instruct customer to contact store staff via Bantuan Pesanan.
