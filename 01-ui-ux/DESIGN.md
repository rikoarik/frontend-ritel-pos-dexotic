# DESIGN — Product UI/UX standards

Empty state frontend memakai ilustrasi keranjang belanja, pencarian produk, paket dan struk pesanan, atau percakapan bantuan sesuai konteks. Panel sempit memakai ukuran ringkas. Teks dan aksi yang tersedia tetap menyampaikan informasi lengkap tanpa bergantung pada gambar.

> **Status 29 November 2026:** desain greenfield mencakup UX-00..UX-12 sebagai draft editable di Figma (`e7EEYLU4Z3V6CxIwEXPoXw`), handoff per modul, serta refinement terarah. UX-13 menyiapkan **DESIGN RELEASE CANDIDATE — PENDING APPROVAL**. G1 global tetap Pending. Mock frontend Stage 02 mencakup batch yang dicatat di bawah; belum ada backend/integrasi produksi.

> **Catatan implementasi 29 November 2026:** FE-07 (`UI-SU-01`–`UI-SU-08`) mengimplementasikan UX-07 hanya sebagai mock frontend dalam [`02-frontend/supplier-refinement-report.md`](../02-frontend/supplier-refinement-report.md). Figma live UX-07 frames and existing `--rp-*` tokens, Astryx components and Raut thin icon conventions informed the refinement. This scoped implementation does not change the design-release or G1 gate status and does not claim historical RC 1.1 parity.

> **Catatan implementasi 29 November 2026:** UX-10 Storefront & Shopping, UX-11 Authentication & Account, dan UX-12 Responsive Consolidation telah diimplementasikan dalam lingkup mock FE-09/10 dan dihentikan untuk review pada [`02-frontend/fe09-10-closure-report.md`](../02-frontend/fe09-10-closure-report.md). Live Figma compositions informed the layout; approved local product photography was unavailable, so neutral placeholders remain. Customer auth/order history and checkout confirmation remain unavailable because credentials/session fixtures and an authorized checkout action do not exist. No G1 status or product policy was changed.

> **Pembaruan UX-12 29 November 2026:** staff mobile hub and stock lookup (`UI-MB-ST-01/02`) are implemented at the mock frontend layer following Section 28. Operations/Admin use existing inventory access; Cashier remains denied. HPP is omitted. Evidence is in [`02-frontend/stage02-final-handoff.md`](../02-frontend/stage02-final-handoff.md); live Figma was the reference, historical RC 1.1 parity remains unverified.

Versi 0.9 (baseline UX-10..12; UX-13 adalah paket audit, bukan perubahan versi produk). Nama brand/logo final belum ditentukan. Ritel POS adalah label proyek. Lanjutkan draft Figma yang ada; gunakan Figtree dan IBM Plex Mono yang sudah ditetapkan. Tujuan: high-fidelity interface produk, bukan tutorial, dokumen teknis, ataupun showcase test.

## Strategi visual per surface

| Surface | Pendekatan | Batas |
|---|---|---|
| Superadmin, Admin, CRM, Membership, Inventory, Supplier, Reports, Settings, Audit | Reuse template/pola Astryx yang tersedia resmi di internet | Satu shell/pattern back office, buang demo feature, sesuaikan workflow dan role |
| POS, shift, hold, pembayaran, struk, retur, fulfillment | Custom workstation baru dari nol | Rancang flow, navigasi, grouping, hierarchy dan density berdasarkan kebutuhan kasir |
| Customer, landing, chat, katalog, cart, checkout, portal member | Custom conversational commerce, mobile-first | Foto produk, bahasa alami, jalur katalog tanpa AI, desktop adaptif |
| Mobile staf | Custom responsive patterns menggunakan komponen Astryx | List/detail, bottom sheet atau halaman form; jangan meminiaturkan desktop |

Astryx by Meta: https://github.com/meta/astryx ; https://astryx.atmeta.com/ . Gunakan dokumentasi/template yang benar-benar tersedia sebagai referensi desain. CLI dan skills resmi digunakan pada tahap frontend, bukan kewajiban memasang npm di tahap Figma. Raut Icon Pack gaya tipis: https://raut-icon-pack.vercel.app/?gaya=tipis ; periksa lisensi/aset. Template tidak menentukan requirement. Jika pola tidak tersedia, komposisikan sendiri. Jangan mencampur sistem template tanpa keputusan.

Referensi lokal tersedia di [references/](references/README.md). Semua token/layout di bawah kandidat, bukan angka final. Desainer wajib memilih layout terbaik untuk pekerjaan pengguna dan menguji flow; perubahan business rule diajukan ke PRD/TRD, bukan diubah diam-diam.

## 1. Design direction

- Customer: conversational shopping, mobile-first, ramah dan mudah dipakai. Foto produk sungguhan atau aset contoh berlisensi, harga mudah dipindai, CTA alami. Chat sebagai entry point utama setelah memilih gerai; katalog alternatif yang setara. Landing publik menjual manfaat, bukan diagram backend. Halaman masuk staf bukan bagian navigasi belanja utama.
- Superadmin: workspace platform yang tenang, dense secukupnya; organisasi, gerai, akses dan audit. Jangan menampilkan data pelanggan seluruh tenant secara default. Tidak ada grafik KPI tanpa sumber.
- Admin/pengurus: dashboard operasional berbasis tindakan, antrean pekerjaan, approval, stok, kas dan laporan; bukan kumpulan kartu dekoratif.
- CRM: list-detail yang nyaman, profil, timeline transaksi, status membership dan keluhan; PII minimum.
- Kasir: terminal kerja cepat; produk dan cart side-by-side, tombol besar, keyboard/touch support, total terlihat terus; minim distraksi. Mode transaksi dan pickup berbeda secara eksplisit.
- Inventory: tabel yang dapat dipindai, filter, angka rata kanan, edit melalui form/detail, ledger read-only. Jangan menduplikasi data yang sudah tampil.
- Semua surface berbagi tokens, icon, typography, komponen, dan semantik status. Jangan menyeragamkan layout seluruh peran secara paksa. Hindari gradient dekoratif, sidebar berlapis, border/card berlebihan, glassmorphism, fake analytics, placeholder singkatan sebagai visual utama.

## 2. Foundations (kandidat, bukan token final Figma)

### Focus state untuk field

Field input aktif hanya boleh menampilkan satu garis fokus. Input tunggal memakai border kontrol berwarna aksen; input di dalam wadah berbingkai memindahkan warna fokus ke border wadah melalui `.rp-input-shell`. Jangan menumpuk outline pada input dengan border wadah, ring `focus-within`, atau bayangan kedua. Fokus keyboard tetap harus terlihat; aturan ini tidak menghapus indikator fokus tombol, tautan, checkbox, radio, atau switch.

| Token | Nilai awal |
|---|---|
| Brand/action | #3455EB; hover #2845CE |
| Canvas / surface | #F6F7F9 / #FFFFFF |
| Text / muted | #171A20 / #5B6472 |
| Border | #DDE1E7 |
| Positive | #166534 / #DCFCE7 |
| Caution | #92400E / #FEF3C7 |
| Critical | #B91C1C / #FEE2E2 |
| Information | #1D4ED8 / #DBEAFE |
| Spacing | 4, 8, 12, 16, 24, 32, 48, 64 |
| Radius | 6–8 input, 8–12 panel, 12–16 dialog |
| Type | sans yang readable; 12 caption, 14 table/body staff, 16 body customer, 20–28 heading, 36–48 desktop hero |

Angka uang tabular, bahasa Indonesia, IDR integer: Rp 107.000. Gunakan warna status hanya bila bermakna, selalu disertai label. Verifikasi kontras, fokus, zoom 200%, keyboard, screen reader. Icon dari [Raut Icon Pack gaya tipis](https://raut-icon-pack.vercel.app/?gaya=tipis); pastikan aset dan lisensi; jangan menebak nama glyph. Icon 16–20 staff, 20–24 customer; target sentuh utama minimum rekomendasi 44 px. Brand mark sementara netral, tanpa menggunakan nama produk lama.

## 3. Layout dan responsive

| Surface | Desktop (`1440×900` / `1280×800`) | Tablet (`1024×768` & `768×1024`) | Mobile (`360×800` / `390×844` / `430×932`) |
|---|---|---|---|
| Platform/admin | `PlatformSideNav` / `WorkspaceSideNav` (`248px` di `1440`, `72px` ciut di `1280`), `GlobalHeader` (`56px`, `1192/1208px`), content gutter `24–32px`, `Pagination` di footer tabel | `1024px` lanskap: icon rail `72px` + KPI grid 2-kolom; `768px` potret: header ringkas + pemicu drawer + daftar kartu penuh | Laci navigasi geser `260px` di atas pratinjau teredup (`130px` scrim), ringkasan & approval sederhana, bottom-sheet form (`430px`), sticky action bar (`>= 44px` target sentuh) |
| POS | Area produk fleksibel + cart 340–420, sticky total, shift indicator | Split jika cukup; cart drawer bila sempit | Rancang mode smartphone untuk tugas kasir yang disetujui; prioritaskan tablet/desktop untuk transaksi padat, validasi perangkat sebelum pilot |
| CRM/inventory | Search/filter bar, tabel, detail route/drawer | Collapsible filter, detail full page | Detail ringkas, form single column, CTA sticky bila sesuai |
| Customer | Header minimal, chat + cart panel, katalog grid 3–5 | Grid 2–3, cart drawer | Bottom nav Chat/Katalog/Keranjang/Pesanan/Akun, safe area dan composer mengikuti keyboard, grid 2 |
| Landing/auth | Hero jelas, CTA, auth form terfokus | Stack adaptif | CTA utama terlihat, tanpa horizontal scroll |

Breakpoints kandidat `360/390/430` (mobile), `768/1024` (tablet), `1280/1440` (desktop). Uji viewport aktual dan keyboard mobile. Jangan mengecilkan seluruh desktop menjadi miniatur. Gunakan auto layout, constraints, dan variants tanpa resizing instance lebih sempit dari anak tetapnya (`CommandPalette` `560px`, `NotificationPopover` `380px`, `AccountMenu` `268px`). Detail mobile menjadi halaman/bottom sheet; modal desktop tidak dipaksa menjadi dialog kecil.

## 4. Component inventory

- Foundations (`0:1`): Astryx Neutral & Semantic color tokens (`Light` mode), `Figtree` + `IBM Plex Mono` typography scale, elevation/border/focus ring tokens, **106** `RAUT Tipis` (`1.5px`) vector icons tergrid (`2:98`, mencakup `Icon/minus` `17:26387`, `Icon/barcode` `17:26389`, `Icon/image` `17:26396`, `Icon/tag` `17:26399`, `Icon/rotate-ccw` `17:26402`).
- Navigation & AppShell (`2:754`, `3:5908`, `6:16357`, `6:16699`, `2:507`): `AppShell`, `PlatformSideNav` (`2:754`, 13 variants incl. `Active=Collapsed` `72px`; grup `ORGANISASI & PENGGUNA`, tanpa blok akun ganda di footer karena dikonsolidasikan ke header), `WorkspaceSideNav` (`3:5908`, 12 variants incl. `Active=Collapsed` `72px`), `SidebarGroup`, `GlobalHeader` (`6:16544`, 4 variants `Shell=Platform|Workspace`, `Width=1192|1208`; varian Platform memakai cakupan `Semua Organisasi (4)`), `POSShiftTopBar` (shift-aware `56px` terminal header), `Breadcrumb`, `PageHeader`, `OrganizationSwitcher` (`6:16829`, `4 organisasi · 5 gerai`), `StoreSwitcher` (`6:16852`), Platform-isolated overlays (`PlatformCommandPalette` `29:73885`, `PlatformNotificationPopover` `29:74020`, `PlatformAccountMenu` `29:74079` pada `6:16699`) terpisah dari overlay Workspace (`6:16797`, `6:16878`, `6:16898` pada `02 Staff Admin`), mobile platform shell (`PlatformMobileTopBar` `29:74098` & `PlatformMobileBottomNav` `29:74179` 4 varian pada `2:507`), `Tabs`, `SegmentedControl`, `Pagination`, `BottomNav`.
- Controls & Overlays (`2:312`, `3:5092`, `6:16222`, `6:16699`, `17:26405`): `Button` (primary/secondary/ghost/destructive + disabled/loading), `Input`, `PasswordField`, `Search`, `Select`, `Switch` (`Checked=False|True`, `State=Default|Disabled`), `Checkbox`, `Radio`, `FilterChip`, `NumberStepper` (`17:26425` `Size=md 32px` / `lg 44px`), `DropdownMenu`, `ContextMenu`, `Popover`, `Tooltip`, `Dialog`, `Drawer`, `Avatar`.
- Data, Feedback & Forms (`2:393`, `6:16222`, `6:16357`, `17:26405`): `DataTable`, `TableToolbar`, `ListRow`, `ProductThumb` (`17:26434` `Size=sm 44px` / `lg 88px` + fallback netral `Icon/image`), `Stat`, `Badge`/`StatusLabel`, `FormField`, `ValidationMessage`, `Banner`, `Toast` (`Status=Info|Success|Warning|Error`), `Skeleton`, `ProgressIndicator`, `EmptyState`, `ErrorState`, `Timeline`, `ConfirmAction`.
- Craftsmanship rules: hindari kartu hias atau banner informasional statis yang mengulang judul halaman; gunakan batas tipis (`#DDE1E7`), pemisahan permukaan yang tenang (`#F6F7F9` vs `#FFFFFF`), dan satukan kondisi kosong/validasi/tab di screen induknya (tanpa menduplikasi halaman showcase).
- Commerce & Operational Patterns (UX-03..06): `ProductCard`, `CartLine`, `CartSummary`, `PickupCode` (`AMB-xxxx`), `OrderTimeline`, 80mm `Receipt` (`SALINAN ARSIP`), `CashTender`, `ShiftBadge`, `StockBalanceCell` (`Fisik | Reservasi | Tersedia | Rusak`), `LedgerRow` (read-only `F / R / T`), `MemberCard`, `ComplaintTimeline`.
- State variants: default/hover/focus/disabled/loading/error; success/empty/no-results/permission denied/offline pada screen yang relevan. Disabled perlu alasan bila tidak jelas. Error form di dekat field; toast bukan satu-satunya penanda hasil finansial.

## 5. Copywriting dan larangan eksplisit

| Jangan tampilkan | Copy yang dipakai |
|---|---|
| HTTP 409, GAP-01 | Stok tidak mencukupi |
| Authoritative Server Pricing, quote v3 | Harga barang berubah |
| NON-ENUMERASI | Jika email terdaftar, kami akan mengirim tautan reset. |
| Idempoten 1× | Pesanan sudah dibuat / pembayaran sudah tercatat |
| Session expired 401 | Silakan masuk kembali |
| Return-to-cart | Lanjutkan belanja |
| Reservasi dilepas atomik | Pesanan dibatalkan. Barang kembali tersedia. |
| W03, SA-07, C05 | Nama fitur yang dipahami pengguna |

Jangan menampilkan kode API, ID screen, requirement, test case, debug payload, instruksi designer, nama state internal, nomor fase, atau penjelasan locking transaksi di UI. ID hanya untuk nama frame/layer dan dokumen eksternal. Jangan menggabungkan lupa sandi + reset + token expired + checkout conflict dalam satu halaman. Setiap keadaan adalah varian realistis dari screen yang sama atau dialog/form tersendiri. Landing produk tidak perlu memaparkan aturan reservasi atau rekonsiliasi. Fitur ditunda disembunyikan dari pelanggan; di pengaturan admin boleh ditandai belum aktif apabila memang ada kebutuhan pengelolaan. Jangan membuat tombol palsu.

## 6. Deliverable dan review

Halaman Figma pada paket **Figma Starter (batas 3 halaman)** dikonsolidasikan di file `Ritel POS — UI/UX`: `00 Foundations & Components` (`0:1`, termasuk Auth masuk staf `UI-AU-02`, 3 seksi extended system `6:16222`, `6:16357`, `6:16699`, seksi primitives UX-04..06 `17:26405`, **`106`** ikon RAUT Tipis `2:98`, Platform overlays `29:73885`, `29:74020`, `29:74079` pada `6:16699`, mobile shell `29:74098`, `29:74179` pada `2:507`, serta `Customer & Mobile Experience Patterns (UX-10 s.d. UX-12)` `29:69778`), `01 Platform Admin` (`2:2`, **55 frame** dalam **11 Section**, **3** `flowStartingPoints`, & **1.029** pemicu interaktif: UX-01, UX-01B, layar 403/pemulihan `29:78807`, drawer insiden `29:86290`, dan matriks responsif Section 11 — detail di [handoff-platform-refinement.md](handoff-platform-refinement.md)), dan `02 Staff Admin` (`2:3`, **tidak diubah pada pass Platform Refinement**, **28 Section** & **23** `flowStartingPoints` bersih: UX-02 Sections `01–06`, UX-03 Sections `07–10`, UX-04 Sections `11–14`, UX-05 Sections `15–18`, UX-06 Sections `19–22`, UX-07 Section `23` [`25:41038`, 39 frame], UX-08 Section `24` [`25:41039`, 31 frame], UX-09 Section `25` [`25:41040`, 33 frame], UX-10 Section `26` [`29:70046`, 24 frame], UX-11 Section `27` [`29:70047`, 24 frame], dan UX-12 Section `28` [`29:70048`, 14 frame]). Frame naming `<ID> / <screen> / <viewport> / <state>`; ID tidak ikut render. Satu frame = satu screen atau state (hindari duplikasi screen untuk kasus validasi/pencarian kosong minor); visual annotation terpisah di luar frame. Gunakan realistic seeded data, prototype interaksi utama, empty/error variants terhubung ke screen asal. Handoff berisi token, asset, responsive rules, component variants, state map, data requirements dan acceptance criteria. Screenshot test bukan pengganti usability testing.

Review setiap modul: hierarchy, interaction, copy, role, responsive, a11y, loading/error, real data mapping, dan konsistensi. Semua main action bisa dicoba melalui prototype atau mock UI; implementasi production harus memakai API yang benar. Detail urutan dan screen registry ada di [screen-registry.md](screen-registry.md).

## 7. UX-07..09 integration standards (27 November 2026)

Batch memakai section terisolasi di page `2:3`: Supplier `25:41038`, Reports `25:41039`, Settings `25:41040`. Tidak menambah page. Shared component masters tetap dimiliki koordinator; reuse instance, token binding, typography dan RAUT Tipis yang ada. Hak komersial RAUT tetap belum disetujui.

Pola Astryx resmi diverifikasi dari upstream `plugins/astryx/skills/astryx/SKILL.md` serta template `table-filter`, `detail-page`, `dashboard`, dan `settings-sidebar` di `packages/cli/assets/templates/pages/`. Pada tahap Figma pola ini menjadi sumber komposisi visual; tidak menjalankan scaffolding/frontend. Sumber dan alasan pemilihan dicatat per handoff.

Data contoh wajib mengikuti [fixture-ux07-ux09.md](fixture-ux07-ux09.md). Setiap metrik menyebut periode/scope dan memiliki definisi di laporan atau drawer definisi. Penjualan lunas, pesanan belum lunas, pengembalian dana yang sudah tercatat, dan pengajuan retur dipisahkan. Jangan menjumlahkan satuan stok berbeda atau menampilkan laba/utang/performance pemasok tanpa data pendukung.

Pengaturan memiliki satu indeks; gunakan ulang profil/publikasi, tim, undangan, grant preset, akun/sesi UX-02 dan membership UX-03. Audit organisasi terpisah dari audit platform. Custom role tetap proposal, bukan editor aktif. Navigasi kasir tidak membuka laporan organisasi, biaya beli, CRM lengkap atau pengaturan; UI adalah rancangan pembatasan, bukan bukti enforcement backend.

Perbaikan predecessor bersifat terbatas: Figtree pada tiga layout yang keliru memakai Inter; ringkasan 43 transaksi setelah TRX-081-043 terpisah dari 42 sebelum transaksi; stok rendah dua SKU dan satuan sesuai katalog; sembilan unpaid/Rp542.000 sesuai reservasi; stale opname mengarah tinjau ulang dan tidak menyatakan sudah disetujui.

## 8. UX-10..12 customer, auth & mobile standards (27 November 2026)

- **Karakter Visual Pelanggan (`29:69778`, `29:70046`–`29:70048`):** Mengadopsi pengalaman belanja percakapan mobile-first yang minimal, ramah, dan editorial (bukan salinan tabel atau sidebar Astryx), dengan `CustomerDesktopHeader`, `CustomerBottomNav`, karusel kartu chat horizontal (`Size=ChatHorizontal`), daftar belanja terstruktur, foto produk 8 SKU riil `Toko Harapan Pusat`, dan `Figtree` `16px` customer scale.
- **Keranjang Bersama & Privasi Pelanggan:** Chat dan Katalog terhubung ke satu status keranjang (`Rp 107.000`). Pelanggan hanya melihat stok tersedia publik (`Tersedia 97`, `Sisa 3`, `Stok habis`), tagihan tunai saat ambil, kode `AMB-xxxx`, serta balasan keluhan publik (`#KLH-2026-042`) — menyaring penuh `HPP Privat`, reservasi internal, dan catatan internal staf.
- **Pemulihan Kata Sandi & Batas Autentikasi:** `AuthBrandHeader Surface=Customer` terpisah dari `Surface=Staff`. Keempat state lupa/atur ulang sandi (`UI-AU-05..08`) berdiri sebagai layar terpisah dengan respons netral anti-enumerasi, mempertahankan keranjang tamu lintas login & merge (`UI-CU-09`) tanpa fitur di luar cakupan pilot (OAuth pihak ketiga, OTP, QRIS, ongkir, NIK wajib).
- **Ergonomi Seluler (`UX-12` `29:70048`):** Menjaga target sentuh `>= 44px`, area aman bawah (`env(safe-area-inset-bottom)`), menyembunyikan bottom nav saat keyboard chat aktif (`UI-MB-CU-02`), menghindari penumpukan dua bar sticky sekaligus, serta menggabungkan navigasi tugas/cek stok seluler staf (`UI-MB-ST-01`/`02`) dengan layar seluler `UX-02..09` yang sudah ada. Rujukan lengkap pada [fixture-ux10-ux12.md](fixture-ux10-ux12.md) dan [handoff-ux10-ux12-integration.md](handoff-ux10-ux12-integration.md).

## Frontend interaction and motion standard — 28 November 2026

This standard polishes the implemented FE-00–FE-06 preview without redesigning screens or approving future features. See [the interaction report](../02-frontend/interaction-motion-report.md).

| Purpose | Shared duration | Behavior |
|---|---|---|
| Control / press / exit | 120 ms | Immediate response with short settling; no busy lock for motion |
| State/value feedback | 160 ms | Quiet opacity feedback tied to actual state |
| Overlay entrance | 200 ms | Ease out; limited travel (4 px), no large sliding panel |
| Reduced preference | Near-instant token fallback | Travel 0, scale 1; labels/focus/errors remain available |

CSS tokens in frontend/src/design/motion.css are the implementation source; layout remains based on RC 1.1. Existing Astryx controls retain their own popup-anchor, disabled and coarse-pointer press rules. Raw controls consume equivalent shared motion values. No bouncing, ambient loops, parallax, mass row entrances or delayed cashier operations. Prefer opacity/transform; do not tween layout widths/heights.

Dialogs and drawers preserve keyboard trapping, meaningful focus entry and restoration, scroll, Escape policy and background isolation. Uncertain payment cannot be dismissed as if completed. Filter, quantity and total changes respond to current inputs; completed payment/stock/order feedback follows the authoritative mock response. Loading decoration appears only at a real loading boundary. A missing component in the frontend is recorded as not applicable rather than built during polish.

Review normal and reduced motion in desktop, tablet and mobile Chromium using recordings plus in-flight assertions. Also inspect settled screenshots for layout regressions. Video is evidence of sampled interactions, not exhaustive browser, device, accessibility or historical Figma-version parity.

## Beranda gerai Harapan Pusat — 30 November 2026

Beranda publik memakai Figtree dan aksen biru yang sudah ada. Foto editorial kebutuhan pokok menjadi satu visual utama. Etalase menampilkan nama, harga, dan stok dari data katalog publik. Gambar editorial tidak dipakai sebagai foto SKU. Aksi utama membuka katalog dan aksi kedua membuka Chat Belanja. Informasi pengambilan memuat alamat dan jam operasional gerai dari data publik. Foto masuk dengan perubahan opasitas singkat melalui token bersama saat preferensi gerak mengizinkan.

Sinkronisasi Figma 30 November 2026: `UI-CU-01` `29:71851` (1440×900) dan `29:72085` (390×844) mengikuti komposisi implementasi di atas; masing-masing memuat halaman penuh sebagai child (`109:32550` 1440×1800, `110:32706` 390×1833) dengan scroll vertikal. Gaya teks landing ditambahkan sebagai `Display/Landing` 84/86, `Heading/Landing` 52/56, `Body/Landing` 18/28, `Title/Landing` 18/24, `Caption/Landing` 13/20, serta versi mobile 40/40 dan 28/32. Kartu produk landing memakai komponen lokal `LandingProductCard` (Desktop 311×190, Mobile 173×196) karena kartu katalog bersama berbentuk horizontal. Ritme 80 px gutter, 112 px section padding, 54 px hero gap, dan 14 px button padding mengikuti `store-landing.css`; nilai tersebut bukan token baru. Hasil lint 0 critical, audit adherence 86/100 dengan 0 error; rincian dan batasan ada di [`handoff-ux10.md`](handoff-ux10.md).
