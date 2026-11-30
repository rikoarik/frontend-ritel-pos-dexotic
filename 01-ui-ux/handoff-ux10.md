# UI/UX Handoff — UX-10 Customer Storefront & AI Shopping Chat

Status: **DRAFT / PENDING REVIEW** (Gate `G1` Pending; automatic no-show stock release and member-tier pricing rules remain policy-gated; QRIS, online payments, courier delivery/shipping fees, loyalty points, promotions/coupons, and NIK requirements remain excluded from scope).

- **Module:** UX-10 — Customer Storefront & AI Shopping Chat (`UI-CU-01` s.d. `UI-CU-08`, `UI-CU-10` s.d. `UI-CU-17`, `UI-CU-23`)
- **Figma File:** `Ritel POS — UI/UX` (`https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel%20POS%20%E2%80%94%20UI%2FUX`)
- **Figma Page & Section:** `02 Staff Admin` (`2:3`) → **`Section 26 — UX-10 · Etalase Pelanggan & Asisten Belanja AI`** (`29:70046`, `x: 60000..75000, y: 0..7200`)
- **Shared Foundations Reused (`0:1`):**
  - Customer & Mobile Masters (`29:69778`): `CustomerDesktopHeader` (`29:69779`), `CustomerMobileTopBar` (`29:69816`), `ChatComposer` (`29:69990`), `CustomerProductCard` (`29:70005` Desktop, `29:70014` Mobile, `29:70023` ChatHorizontal)
  - Astryx Controls (`0:1`): `Button` (`2:361`), `Badge` (`2:392`), `TabItem` (`2:466`), `Breadcrumb` (`6:16373`), `NumberStepper` (`17:26425`), `ProductThumb` (`17:26434`)
  - Tokens & Type: Semantic Color Variables (`VariableCollectionId:2:71`), `Figtree` (`16px` customer base, `12–36px` scale) + `IBM Plex Mono` (`13–36px` pickup/receipt/slug codes), `Elevation/Low`, `Elevation/High`, and `RAUT Tipis` icons (`2:98`, commercial license pending).
- **Screens Delivered (`24` frames total):** **`21`** Desktop `1440×900`, **`2`** Responsive Desktop/Tablet `1280×800` (`UI-CU-04` Chat & `UI-CU-06` Catalog), and **`1`** Mobile `390×844` (`UI-CU-01` Landing Publik), connected via **`230`** `ON_CLICK` prototype triggers pasca-integrasi koordinator across **`2`** UX-10 Flow Starting Points (`0` unlinked frames).
- **Cross-Module Consolidation Boundaries:**
  - `UI-CU-09` (Post-login Cart Merge dialog/bottom sheet) is sequenced with Authentication & Account in **`UX-11`** (`29:70047`).
  - Mobile app shell, bottom navigation (`CustomerBottomNav`), sticky cart bar (`StickyCartBar`), and bottom-sheet adaptations (`390/360/430`) are consolidated in **`UX-12`** (`29:70048`).
- **Related IDs:** `UI-CU-01` s.d. `UI-CU-08`, `UI-CU-10` s.d. `UI-CU-17`, `UI-CU-23` · `R01–R07`, `R14`, `R15`, `R18` · `T01–T13`, `T24`, `T25`, `T29` · [fixture-ux10-ux12.md](fixture-ux10-ux12.md).

---

## 1. Domain Contracts, Privacy Guardrails & Cross-Module Parity

- **Public Storefront & Closed-Store Gate:**
  - Active Store (`UI-CU-01`, `UI-CU-02`): **`Toko Harapan Pusat`** (`Koperasi Serba Usaha Harapan`), `/s/harapan-pusat`, `Jl. Kaliurang Km 8,5, Ngaglik, Kab. Sleman`, `0274-558120`, `Senin–Jumat 07:00–21:00`, `Sabtu 07:00–20:00`, `Minggu 08:00–17:00 WIB` (`Buka Sekarang`). Payment & fulfillment strictly **Ambil di Toko · Bayar Tunai di Kasir** (zero QRIS, online checkout, or delivery/shipping fee).
  - Store Lookup & Privacy (`UI-CU-02`): Supports direct slug lookup (`/s/harapan-pusat`) and safe not-found guidance (`/s/toko-tidak-terdaftar`) without exposing a public tenant/internal directory.
  - Non-Public Store Gate (`UI-CU-23`): **`Unit Sembako Barat`** (`/s/sembako-barat`) blocks new cart/checkout orders while keeping direct access to customer's own existing orders (`Lihat Pesanan Saya`).
- **8-SKU Public Catalog & Gallery Parity (`UI-CU-06`, `UI-CU-07`):**
  - Displays customer-safe availability (`Tersedia 97 sak`, `Sisa 3 pouch`, `Stok habis`), IDR integer pricing, unit labels (`sak`, `botol`, `pouch`, `bungkus`, `kg`), and all 8 verified Figma product `imageHash`es (`4ea6f8ab...`, `585fbb57...`, `d41e6566...`, `7e5846f4...`, `a57766fa...`, `1ae75d13...`, `e70423af...`, `7302804f...`), plus `UI-CU-07` 3-photo gallery (`Kemasan 5 kg`, `Butir Beras` `d789015c...`, `Takaran Karung` `feb01d5f...`).
  - **Public Visibility Rule:** Internal SKU codes, HPP/cost prices, physical vs damaged stock, and warehouse reservation counts (`2 Direservasi`) are strictly hidden; `Gula Pasir Putih 1 kg` renders `Stok habis` with disabled action.
- **AI Shopping Chat + Persistent Shared Cart (`UI-CU-03`, `UI-CU-04`, `UI-CU-05`, `UI-CU-08`):**
  - Chat and Catalog share one persistent **`Keranjang Bersama`** (`380px` right panel on `1440×900`, `340px` on `1280×800`).
  - Disambiguates multi-variant queries (`Minyak Goreng 1 L` `Rp 17.500` vs `Minyak Goreng 2 L` `Rp 34.000 · Sisa 3`), builds structured parsed lists (`Beras 5 kg × 1`, `Minyak 1 L × 2`, `Gula Pasir 1 kg` skipped automatically with out-of-stock notice), answers own-order status inquiries (`ORD-2026-0211 · AMB-4821 · Loker B-04`), and gracefully falls back to `UI-CU-05` (`Asisten belanja sedang sibuk` → `Lanjut lewat Katalog`) while keeping the active cart intact.
- **Authoritative Checkout, Recovery & Post-Order Lifecycle (`UI-CU-10`..`UI-CU-17`):**
  - `UI-CU-10` (`Bapak Ahmad Fauzi`, `Rp 107.000`) shows natural review countdown (`14:20`), cash-only payment summary, and explicit single-submit `Konfirmasi Pesanan`.
  - `UI-CU-11` blocks auto-confirmation when stock drops (`Minyak Goreng 2 L`: `4` requested vs `3` available → `Stok tidak mencukupi` + `Sesuaikan ke 3`), prices update (`Kecap Manis 550 ml`: `Rp 18.000 → Rp 18.500` → `Harga barang berubah`), or review time expires (`Waktu tinjau habis — Perbarui harga & stok`). Zero technical strings (`HTTP 409`, `GAP-*`, `server quote`).
  - `UI-CU-12` confirms `Pesanan Diterima · Belum Lunas` with prominent `IBM Plex Mono` pickup code **`AMB-4821`** without falsely stating payment completed.
  - `UI-CU-13` / `UI-CU-14` / `UI-CU-15` track `ORD-2026-0211` (`Siap Diambil`, cancel locked after `Disiapkan`), `ORD-2026-0214` (`Pesanan Masuk`, direct customer cancel dialog `UI-CU-15` active), `ORD-2026-0194` (`Selesai · Lunas`), and `ORD-2026-0209` (`Melewati batas pengambilan`, `Pesan Ulang sebagai Draf`, neutral `ProductThumb` fallback for `Kopi Bubuk 250 g`).
  - `UI-CU-16` renders read-only digital receipt **`TRX-079-018`** (`Ibu Sri Wahyuni`, `KSU-ANG-0019`, historic `Kecap Manis @ Rp 22.000`, total `Rp 142.000`, `Tunai Rp 150.000`, `Kembali Rp 8.000`).
  - `UI-CU-17` renders support ticket **`#KLH-2026-042`** showing **ONLY customer-visible messages** (`Ibu Sri Wahyuni`, `Dewi Lestari`, and pickup counter resolution); internal staff/CRM notes remain strictly hidden.

---

## 2. Screen Registry & Figma Node Mapping (`Section 26`, `29:70046`)

| UI ID | Viewport & Frame Name | Figma Node ID | Scope & Behavior |
|---|---|---|---|
| `UI-CU-01` | `1440×900` — Landing Publik (Desktop) | `29:71851` | Editorial hero photo, `Lihat katalog` primary + `Belanja lewat chat` secondary, store address; compact 4-product catalog; `Cara belanja` + opening hours; footer. Outer frame scrolls vertically; full-page child `109:32550` is 1440×1800. |
| `UI-CU-01` | `390×844` — Landing Publik (Mobile) | `29:72085` | Single-column editorial hero, 2 CTAs, 2×2 catalog cards, `Cara belanja`, footer. Outer frame scrolls vertically; full-page child `110:32706` is 390×1833. |
| `UI-CU-02` | `1440×900` — Pilih & Info Gerai (Default) | `29:75666` | Pencarian slug `/s/harapan-pusat`, kartu detail gerai publik (`Jl. Kaliurang Km 8,5`, `0274-558120`, jam buka), tautan ke `Unit Sembako Barat`. |
| `UI-CU-02` | `1440×900` — Gerai Tidak Ditemukan | `29:73847` | Validasi input tautan tak dikenal (`/s/toko-tidak-terdaftar`), pesan bantu aman tanpa membocorkan direktori gerai internal. |
| `UI-CU-23` | `1440×900` — Gerai Belum Menerima Pesanan | `29:73982` | Status `Unit Sembako Barat` (`/s/sembako-barat`) menonaktifkan checkout baru sambil menjaga akses `Lihat Pesanan Saya`. |
| `UI-CU-03` | `1440×900` — Chat Belanja Awal | `29:76815` | Rail riwayat kiri, sapaan ramah + jam buka, 4 suggestion chips, penafian harga/stok resmi gerai, `ChatComposer`, panel `Keranjang Bersama` kosong siap pakai. |
| `UI-CU-04` | `1440×900` — Chat Aktif (Daftar Belanja) | `29:76947` | Parsing daftar belanja alami, kartu disambiguasi `Minyak Goreng 1 L` vs `2 L`, ringkasan terstruktur (Gula `Stok habis` dilewati otomatis), sinkron keranjang `Rp 107.000`. |
| `UI-CU-04` | `1440×900` — Chat Aktif (Cek Status) | `29:77126` | Pertanyaan status `#ORD-2026-0211` menampilkan kartu pesanan milik sendiri (`Siap Diambil`, kode `AMB-4821`, `Loker B-04`) + catatan batas akses akun. |
| `UI-CU-05` | `1440×900` — Chat AI Tidak Tersedia | `29:77285` | Status sibuk yang tenang, tombol `Lanjut lewat Katalog` & `Coba Lagi`, panel `Keranjang Bersama` (`Rp 107.000`) tetap utuh 100%. |
| `UI-CU-04` | `1280×800` — Chat Belanja (Responsif) | `29:77413` | Adaptasi `1280×800`: rail riwayat ringkas (`200px`), kolom chat adaptif, dan panel keranjang `340px`. |
| `UI-CU-06` | `1440×900` — Katalog Produk (8 SKU) | `29:77575` | Pencarian, 6 filter chip kategori, seluruh 8 kartu produk berfoto asli (`Gula Pasir 1 kg` `Stok habis` nonaktif), sinkron `Keranjang Bersama`. |
| `UI-CU-06` | `1440×900` — Katalog Pencarian Kosong | `29:77759` | Empty state untuk pencarian `"Kopi susu saset"` dengan aksi `Reset Filter` & `Tanyakan lewat Chat Belanja`; keranjang kanan tetap terjaga. |
| `UI-CU-06` | `1280×800` — Katalog Produk (Responsif) | `29:77999` | Grid katalog 3-kolom pada `1280×800` berdampingan dengan panel keranjang `340px`. |
| `UI-CU-07` | `1440×900` — Detail Produk (`Beras 5 kg`) | `29:78165` | `Breadcrumb`, galeri 3 foto (`Kemasan 5 kg`, `Butir Beras`, `Takaran Karung`), deskripsi alami, `NumberStepper`, CTA `Tambah ke Keranjang · Rp 72.000`, tanpa SKU/HPP/reservasi. |
| `UI-CU-08` | `1440×900` — Keranjang Bersama | `29:78265` | Halaman keranjang penuh (`Beras 5 kg × 1`, `Minyak 1 L × 2`), kontrol kuantitas + hapus, ringkasan pickup gerai, CTA `Lanjut ke Checkout →`. |
| `UI-CU-10` | `1440×900` — Checkout & Tinjau Pesanan | `29:79073` | Info pemesan (`Bapak Ahmad Fauzi`), bayar tunai di kasir, hitung mundur alami `14:20`, total `Rp 107.000`, tombol tunggal `Konfirmasi Pesanan`. |
| `UI-CU-11` | `1440×900` — Konflik Checkout & Pemulihan | `29:79184` | Gabungan konflik realistis: stok `Minyak 2 L` (`4 → 3` + `Sesuaikan ke 3`), harga `Kecap` (`Rp 18.000 → Rp 18.500`), spanduk kedaluwarsa, konfirmasi terkunci sampai disetujui. |
| `UI-CU-12` | `1440×900` — Pesanan Diterima & Kode Ambil | `29:79292` | Konfirmasi `Pesanan Diterima · Belum Lunas`, lencana mono **`AMB-4821`**, lokasi & jam gerai, total tunai `Rp 107.000`, CTA pantau pesanan. |
| `UI-CU-13` | `1440×900` — Daftar Pesanan Pelanggan | `29:80683` | Tab `Semua (4)` / `Aktif (2)` / `Selesai (1)` serta daftar kartu untuk `ORD-2026-0211`, `ORD-2026-0214`, `ORD-2026-0194`, dan `ORD-2026-0209`. |
| `UI-CU-14` | `1440×900` — Detail & Timeline (`AMB-4821`) | `29:80813` | Timeline 4 tahap, kode ambil `AMB-4821` (`Loker B-04`), snapshot item, kartu pengunci pembatalan mandiri setelah `Disiapkan`. |
| `UI-CU-14` / `15` | `1440×900` — Pesanan Masuk & Dialog Batal | `29:80943` | Detail `ORD-2026-0214` (`Pesanan Masuk`) beserta scrim transparan & dialog konfirmasi pembatalan `UI-CU-15`. |
| `UI-CU-14` | `1440×900` — Melewati Batas Ambil | `29:82509` | Varian `ORD-2026-0209` (`AMB-4807`), status `Melewati batas pengambilan`, fallback `ProductThumb` untuk `Kopi Bubuk 250 g`, CTA `Pesan Ulang sebagai Draf`. |
| `UI-CU-16` | `1440×900` — Struk Digital (`TRX-079-018`) | `29:82636` | Struk baca-saja resmi `ORD-2026-0194` (`Ibu Sri Wahyuni`, `Lunas Tunai Rp 142.000`, `Tunai Rp 150.000`, `Kembali Rp 8.000`), cetak PDF, pesan ulang, link bantuan. |
| `UI-CU-17` | `1440×900` — Bantuan Pesanan (`KLH-2026-042`) | `29:82764` | Utas pesan publik-saja (`Ibu Sri Wahyuni` + `Dewi Lestari` + info botol diamankan di loket), komposer tindak lanjut, tanpa catatan internal CRM. |

### Landing polish — 30 November 2026

- `UI-CU-01` desktop (`29:71851`) and mobile (`29:72085`) were rebuilt to follow the implemented editorial landing in [`frontend/src/features/storefront/store-landing.css`](../frontend/src/features/storefront/store-landing.css): editorial pantry hero photo, `Lihat katalog` primary, `Belanja lewat chat` secondary, store address, compact 4-product catalog, `Cara belanja`, opening hours, and footer.
- Frame IDs and both flow starting points were preserved. Each outer frame remains the stated viewport and contains one full-page child (`LandingPage · Desktop · Full` `109:32550`, `LandingPage · Mobile · Full` `110:32706`) with `clipsContent=true` and `overflowDirection=VERTICAL`; the prototype scrolls the page inside the viewport.
- **36** landing prototype reactions were reattached: **19** desktop and **17** mobile. `Cara belanja` and the address use `SCROLL_TO`; navigation, CTAs, product names, `Tambah`, and footer links use `NAVIGATE`. The previously recorded global 230-trigger count predates this landing rebuild and was not re-audited.
- New local component `LandingProductCard` (`Size=Desktop` 311×190, `Size=Mobile` 173×196), intentionally local because the shared product card is horizontal/thumbnail-sized and the landing uses a vertical card. It carries an annotation and is not in the shared library. New landing text styles: `Display/Landing` 84/86, `Heading/Landing` 52/56, `Body/Landing` 18/28, `Title/Landing` 18/24, `Caption/Landing` 13/20, `Display/Landing-Mobile` 40/40, `Heading/Landing-Mobile` 28/32.
- Verification in Figma: `figma_lint_design` reports **0 critical** / 22 warnings per frame. Warnings are negative display/heading tracking (intentional), heading-level inference from text-style names (canvas has no DOM heading levels), image-alt annotation not recognised by the linter, default icon vector names from the shared RAUT instances, the project screen-name slash convention, and empty dividers/spacers (intentional). `figma_audit_adherence` reports **86/100 with 0 errors**; 55 spacing/radius properties were bound to existing tokens. Remaining hardcoded spacing is the landing-specific 80 px gutter, 112 px section padding, 54 px hero gap and 14 px button padding used by the implemented page; this is not a full token-conformance claim.
- The hero photo is the existing frontend asset `frontend/public/storefront/pantry-still-life.webp`, converted to PNG for the Figma fill. Its source/licence record is still missing; an alt annotation was added, but the Figma linter does not read annotations. PNG exports were produced for both viewports; independent visual review, 400% zoom reflow and cross-browser checks were not performed in this session. `G1` remains pending.

---

## 3. Prototype Flows, Visual QA & Acceptance Checklist

- **Prototype Verification:** Flow Starting Points `29:71851` (`UX-10 Etalase Pelanggan & Asisten AI (Desktop 1440)`) & `29:72085` (`UX-10 Landing Publik (Mobile 390)`); the 30 November landing rebuild reattached **36** landing triggers (**19** desktop, **17** mobile) across landing navigation, CTAs, catalog cards, chat/catalog destinations, store picker, orders, and staff entry. The earlier **230**-trigger global count predates this rebuild and was not re-audited.
- **Visual QA Fixes Applied (Verified via 1x PNG Screenshots):**
  1. Added resolved fallback RGB mapping (`VAR_RGB`) alongside Semantic variable aliases in `pVar()` after 1x screenshot audit caught white-on-white override renders on instance child text (`Tersedia 97 sak` on `29:71851` and header nav pills on `29:73847` / `29:73982`).
  2. Balanced vertical whitespace on `UI-CU-01` Desktop (`29:71851`) and enforced equal card height across side-by-side mobile showcase cards on `UI-CU-01` Mobile (`29:72085`).
  3. Replaced `DialogScrim` variable opacity paint with explicit `0.45` translucent dark overlay on `29:80943` so underlying `ORD-2026-0214` context remains clearly legible behind `UI-CU-15`.
  4. Automated structural audit across `29:70046` passed with **`0` overlaps**, **`0` out-of-bounds**, **`0` Inter fonts**, **`0` hidden text nodes**, **`0` text overflows**, and **`0` forbidden technical/scope terms**.
- **Open Policies (Pending):** Approval of `G1` Gate, automatic stock release rules for expired orders (`ORD-2026-0209`), member-tier special pricing activation, and commercial licensing for `RAUT Tipis`.

## Sign-off

- Product Owner / Pengurus / Frontend Lead: **Pending (`G1` belum disetujui).**
