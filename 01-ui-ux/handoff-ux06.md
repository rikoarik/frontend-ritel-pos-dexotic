# UI/UX Handoff — UX-06 Products & Inventory Management

Status: **DRAFT / PENDING REVIEW** (`G1` not yet approved; wholesale/retail unit conversion & fractional quantities remain pending policy `O-F`/`O-H`, stock adjustment approval policy `O-09` stays routed through Pengurus review, and supplier receiving creation routes into unbuilt **UX-07 Pemasok & Penerimaan** as a prepared entry handoff).

- **Module:** UX-06 — Products & Inventory Management (Product Master, Categories & Integer Units, Multi-Bucket Store Inventory Balances, Balance Detail, Read-Only Stock Ledger, Stocktake Drafts & Conflict Resolution, Damaged/Non-Sellable Registry, Guarded Adjustments & Minimum Stock Alerts)
- **Figma File:** `Ritel POS — UI/UX` (`https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel%20POS%20%E2%80%94%20UI%2FUX`)
- **Figma Page:** `02 Staff Admin` (`2:3`), consolidated inside **Sections `19`–`22`** (`17:26443`, `17:26444`, `17:26445`, `17:26446`).
- **Reused Shared Foundations (`00 Foundations & Components`, `0:1`):**
  - `WorkspaceSideNav` (`3:5908`): `Active=Produk` (`3:5390`, `248×900`) and `Active=Collapsed` (`6:16698`, `72×900` rail with `RailItem-5` active highlight on `1280×800` & `1024×768`).
  - `GlobalHeader` (`6:16544`): `Shell=Workspace, Width=1192` (`6:16476`) and `Width=1208` (`6:16543`), keeping active store scope (`Toko Harapan Pusat`) pinned in the workspace context bar.
  - Shared Astryx Back-Office Patterns: `DataTable`, `TableToolbar`, `Tabs`, `FilterChip`, `Pagination` (`6:16566`), `Breadcrumb` (`6:16363` / `6:16372`), `Switch` (`3:5086` disabled policy gates), `ValidationMessage` (`6:16310`), `Banner`, `Badge`, `Button`, `Dialog`, and `102` RAUT `tipis` (`1.5px`) icons (`2:98`).
  - Astryx Operational & Catalog Primitives (`17:26405`): `ProductThumb` (`17:26434`, `Size=sm 44×44` `17:26426` and `Size=lg 88×88` + neutral `Icon/image` `17:26396` fallback), and `NumberStepper` (`17:26425`, integer stocktake & adjustment counters).
- **Screens Delivered for UX-06:** **20 high-fidelity frames** across Sections `19`–`22` (**14** Desktop `1440×900` covering `UI-IN-01`..`UI-IN-14`, **1** `1280×800` collapsed rail, **2** Tablet `1024×768` & `768×1024`, **3** Mobile `390×844` & `360×800`), with **120** intra-module `ON_CLICK` content triggers (**231** total including `WorkspaceSideNav` module navigation links).
- **Related IDs:** `UI-IN-01` s.d. `UI-IN-14` · `PR-03`, `PR-11`, `PR-12`, `PR-21` · `R03`, `R11`, `R12`, `R18` · `F05` · `GAP-16`, `GAP-18` · `O-F`, `O-H`, `O-09` · `BR-01` s.d. `BR-05`, `BR-09` · `T04`, `T21`, `T22`, `T23`, `T30`

---

## 1. Domain Architecture & Stock Integrity Rules

- **Strict Stock Bucket Formula (`UI-IN-06`, `UI-IN-07`):**
  - Every store inventory screen displays the immutable formula: **`Tersedia Jual = Fisik Layak − Direservasi Order`**.
  - **`Non-Layak / Barang Rusak`** (torn sacks, expired goods, spilled sugar, broken eggs) sits in a dedicated separated bucket (`UI-IN-12`) and never inflates `Fisik Layak` or `Tersedia Jual` for POS (`UX-04`) or customer storefront (`UX-09`).
- **No Direct Balance Overwrite:**
  - Product detail (`UI-IN-03`) and Balance detail (`UI-IN-07`) display read-only inventory metrics; mutations occur exclusively through reviewed **Stocktake (`UI-IN-09..11`)**, guarded **Adjustments (`UI-IN-13`)**, POS sales (`UX-04`), online order reservations (`UX-05`), or future supplier receipts (**UX-07**).
- **Reservation Protection Guard (`GAP-16`, `T22`):**
  - On `UI-IN-10`, `UI-IN-11`, and `UI-IN-13`, physical counts and loss adjustments cannot undercut active customer reservations (e.g., `Beras Pandan Wangi 5 kg` locks minimum physical count at `>= 3 sak` for `ORD-2026-0211` + `ORD-2026-0208`; `Gula Pasir Putih 1 kg` blocks `Pindahkan Layak → Rusak` when all `2 bungkus` physical stock are reserved so `Tersedia Jual = 0 bungkus`).
- **Version-Conflict Stocktake Review (`UI-IN-11` — `OPN-2026-019`):**
  - If POS or fulfillment changes system stock while a draft is open (`TRX-081-042 (-1 sak)` drops `101 → 100 sak` after `09:20 WIB`), auto-approval locks with `Konflik Versi · Hitung Ulang`, routing reviewers to recount or synchronize cleanly with UX-02 `UI-AD-07` / `UI-AD-08` (`5:10019` / `5:10244`).
- **Role-Scoped Private Costing (`HPP Privat`) & Product Photography:**
  - `HPP Privat` appears **only** on authorized Admin/Stock screens (`UI-IN-01`, `UI-IN-02`, `UI-IN-03`, `UI-IN-07`) and stays completely excluded from Kasir POS (`UX-04`) and Pesanan Online (`UX-05`).
  - Real `1:1` product photos are mounted across `ProductThumb` slots while `UI-IN-02` and `UI-IN-03` explicitly define the neutral `Icon/image` fallback behavior (`44×44` / `88×88`) — zero alphabet initials.

### Canonical 8-SKU Fixture Inventory (`Toko Harapan Pusat`)

| SKU | Product Name | EAN-13 Barcode | Integer Unit | Retail Price | Private HPP | Fisik Layak | Direservasi | Tersedia Jual | Non-Layak | Min. Stock | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `BRS-PND-5KG` | Beras Pandan Wangi 5 kg | `8991002100451` | `sak` | `Rp 72.000` | `Rp 64.500` | `100` | `3` | `97` | `2` | `20` | Aman |
| `MYK-GRG-1L` | Minyak Goreng 1 L | `8991002100112` | `botol` | `Rp 17.500` | `Rp 15.200` | `48` | `6` | `42` | `0` | `15` | Aman |
| `MYK-GRG-2L` | Minyak Goreng 2 L | `8991002100129` | `pouch` | `Rp 34.000` | `Rp 30.800` | `5` | `2` | `3` | `0` | `10` | **Menipis** |
| `GUL-PAS-1KG` | Gula Pasir Putih 1 kg | `8991002100307` | `bungkus` | `Rp 17.000` | `Rp 15.800` | `2` | `2` | `0` | `1` | `15` | **Habis Jual** |
| `KCP-MNS-550` | Kecap Manis 550 ml | `8991002100512` | `botol` | `Rp 18.500` | `Rp 19.000` | `26` | `2` | `24` | `0` | `10` | Aman |
| `TLR-AYM-1KG` | Telur Ayam Negeri 1 kg | `8991002100604` | `kg` | `Rp 28.000` | `Rp 24.500` | `18` | `2` | `16` | `1` | `12` | Buffer +4 |
| `GRM-DPR-500` | Garam Dapur 500 g | `8991002100710` | `bungkus` | `Rp 4.500` | `Rp 3.400` | `65` | `0` | `65` | `0` | `15` | Aman |
| `TPG-TRG-1KG` | Tepung Terigu 1 kg | `8991002100826` | `bungkus` | `Rp 13.000` | `Rp 10.800` | `38` | `2` | `36` | `3` | `12` | Aman |

---

## 2. Screen Registry & Figma Node Mapping (`02 Staff Admin`, `2:3`)

### Section 19 (`17:26443`) — Product Master, Create Form Validation, Detail/Edit & Photo Media (`1440×900`)

| UI ID | Route / Surface | Figma Frame Name & Node ID | Scope & Operational Behavior |
|---|---|---|---|
| **UI-IN-01** | `/products` | `UI-IN-01 / Direktori Produk & Katalog SKU / 1440x900 / Default` (`19:33357`) | Unified top navigation tabs (`Direktori Produk`, `Kategori & Satuan`, `Saldo Inventori`, `Stock Ledger`, `Opname & Penyesuaian`), search/filter toolbar, private HPP visibility chip, 8-SKU catalog table with synced barcodes & product photos, and `Pagination`. |
| **UI-IN-02** | `/products/new` | `UI-IN-02 / Buat Produk Baru / 1440x900 / Form & Validasi` (`19:33797`) | `Breadcrumb`, duplicate-SKU inline error validation (`BRS-PND-5KG`), optional EAN-13 field, integer unit dropdown (`bungkus — Kemasan Utuh`), private HPP input, minimum stock threshold (`<= 10 bungkus`), catalog photo upload/neutral fallback preview, and zero-initial-stock guardrail banner. |
| **UI-IN-03 (Info)** | `/products/:id` | `UI-IN-03 / Detail & Edit Produk / 1440x900 / Default` (`19:34731`) | Edit metadata and regular price (`Rp 72.000` for future sales without mutating historical receipts), locked SKU/unit once ledger history exists, read-only store balance summary card (`100 sak`, `3 sak`, `97 sak`, `2 rusak`), and direct links to media & ledger. |
| **UI-IN-03 (Media)** | `/products/:id` (Tab Media) | `UI-IN-03 / Galeri Foto & Kelola Media Produk / 1440x900 / Tab Media` (`19:34995`) | Primary photo gallery (`Foto Utama`, `Butir Beras`, `Takaran Karung`, `Fallback Netral`), printable EAN-13 label preview (`8991002100451`), and neutral icon size standards (`44 px` POS/table, `88 px` detail). |

### Section 20 (`17:26444`) — Categories, Integer Units, Inventory Balances & Minimum Stock Alerts (`1440×900`)

| UI ID | Route / Surface | Figma Frame Name & Node ID | Scope & Operational Behavior |
|---|---|---|---|
| **UI-IN-04** | `/products/categories` | `UI-IN-04 / Kelola Kategori Produk / 1440x900 / Default` (`19:35236`) | 5-category table (`Beras & Pokok`, `Minyak & Bumbu`, `Gula & Pemanis`, `Protein Segar`, `Minuman Kemasan` draft `0 produk`), locked delete button on categories with active SKUs, and right-hand quick edit form. |
| **UI-IN-05** | `/products/units` | `UI-IN-05 / Kelola Satuan Jual Integer / 1440x900 / Kebijakan Satuan` (`19:35502`) | Integer packaging unit directory summing strictly to 8 SKUs (`sak: 1`, `kg: 1`, `botol: 2`, `pouch: 1`, `bungkus: 3`) paired with disabled `Kebijakan Ditunda` toggles for wholesale/retail conversion (`O-F`) and decimal weight (`O-H`). |
| **UI-IN-06** | `/inventory` | `UI-IN-06 / Ringkasan & Saldo Inventori Lintas Gerai / 1440x900 / Default` (`19:36764`) | Store-scoped inventory table showing separate `Fisik Layak`, `Direservasi`, `Tersedia Jual`, `Non-Layak/Rusak`, `Batas Minimum`, and action links to `Stok Minimum (2)`, `Barang Rusak (4)`, `Penyesuaian`, and `Mulai Opname`. |
| **UI-IN-14** | `/inventory/low-stock` | `UI-IN-14 / Peringatan Stok Minimum & Entry UX-07 / 1440x900 / Filter Aktif` (`19:37186`) | Evaluates alert eligibility strictly against `Tersedia Jual <= Minimum`: flags `Gula Pasir Putih 1 kg` (`0 bungkus`, `-15 bungkus`) and `Minyak Goreng 2 L` (`3 pouch`, `-7 pouch`), watches buffer item `Telur Ayam Negeri 1 kg` (`16 kg`, `+4`), and prepares direct handoff entry to UX-07 (`Catat Penerimaan →` / `Siapkan Penerimaan Pemasok →`). |

### Section 21 (`17:26445`) — Balance Detail, Read-Only Stock Ledger, Stocktake Entry & Conflict Review (`1440×900`)

| UI ID | Route / Surface | Figma Frame Name & Node ID | Scope & Operational Behavior |
|---|---|---|---|
| **UI-IN-07** | `/inventory/:productId` | `UI-IN-07 / Detail Saldo Produk — Beras Pandan Wangi 5 kg / 1440x900 / Default` (`19:37522`) | 4-card breakdown (`100 sak` physical / `3 sak` reserved / `97 sak` available / `2 sak` damaged), live active customer reservations (`ORD-2026-0211` `1 sak`, `ORD-2026-0208` `2 sak`), private control meta (`HPP Rp 64.500`, stock value `Rp 6.450.000`), and latest read-only ledger snippet. |
| **UI-IN-08** | `/inventory/ledger` | `UI-IN-08 / Stock Ledger (Buku Mutasi Read-Only) / 1440x900 / Read-Only` (`19:37766`) | Append-only chronological mutation ledger tracking POS sales (`TRX-081-042`), order reservations (`ORD-2026-0211`, `ORD-2026-0208`), supplier receipts (`SJ-2026-041`), damaged transfers (`ADJ-2026-014` `-1 bungkus`), and stocktake postings (`OPN-2026-018`) with `F / R / T` balance trail and cross-links. |
| **UI-IN-09 + UI-IN-10** | `/inventory/stocktakes` & `/new` | `UI-IN-09 & UI-IN-10 / Daftar & Input Hitung Fisik Opname / 1440x900 / Draf OPN-2026-019` (`19:38074`) | Left: stocktake document queue (`OPN-2026-019` Draft, `OPN-2026-018`, `OPN-2026-017` `-3 bungkus`, `OPN-2026-016` Rejected). Right: integer count workbench (`NumberStepper` `98 sak` `-2 sak`, `48 botol` `0 botol`) enforcing `Hitung Fisik >= 3 sak` reservation floor. |
| **UI-IN-11** | `/inventory/stocktakes/:id` | `UI-IN-11 / Review & Approval Konflik Opname / 1440x900 / Stale Version Conflict` (`19:38348`) | Stale-version guard when `TRX-081-042 (-1 sak)` lowers baseline `101 → 100 sak` mid-draft. Compares `Awal Draf (09:20)` vs `Sistem Kini` vs `Hitung Fisik` vs `Dampak Posting`, locks `Setujui & Posting Stok` disabled, offers `Minta Hitung Ulang` & `Tolak Pengajuan`, and links directly to UX-02 `OPN-2026-019` (`5:10244`). |

### Section 22 (`17:26446`) — Damaged Goods, Guarded Adjustments & Dedicated Responsive Matrix (`1440..360`)

| UI ID | Viewport & Frame Name | Node ID | Adaptation & Operational Highlights |
|---|---|---|---|
| **UI-IN-12** | `/inventory/damaged` (`1440×900`) | `19:39021` | `UI-IN-12 / Barang Rusak & Kedaluwarsa (Non-Sellable) / 1440x900 / Default` — 4 non-sellable SKU entries (`7 unit` total: `Beras 2 sak`, `Tepung 3 bungkus`, `Gula 1 bungkus`, `Telur 1 kg`), origin doc links (`OPN-2026-019/017`, `ADJ-2026-014/012`), `Tidak Dijual` lock badge, and `Sesuaikan` triggers. |
| **UI-IN-13** | Dialog (`1440×900`) | `19:39300` | `UI-IN-13 / Dialog Catat Penyesuaian Stok / 1440x900 / Dialog & Guard` — Guarded disposition modal for `Gula Pasir Putih 1 kg` (`Fisik 2 bungkus · Res 2 bungkus · Tersedia 0 bungkus · Rusak 1 bungkus`) locking `Ajukan Penyesuaian` when reserved stock would be breached, routing valid adjustments to `Pending Approval Pengurus`. |
| **UI-IN-06 (1280)** | `/inventory` (`1280×800`) | `19:39484` | `UI-IN-06 / Saldo Inventori / 1280x800 / Sidebar Ciut` — `WorkspaceSideNav Active=Collapsed` (`72px` `RailItem-5`), `GlobalHeader Width=1208` (`6:16543`), and full 8-column balance table with unified `bungkus` unit on `Gula Pasir Putih 1 kg`. |
| **UI-IN-10 (1024)** | Tablet Split (`1024×768`) | `19:39836` | `UI-IN-10 / Input & Review Opname Split / 1024x768 / Tablet Lanskap` — `72px` rail + landscape split pairing touch `NumberStepper` input (`98 sak`) with live `TRX-081-042` conflict impact summary and `Hitung Ulang & Ajukan`. |
| **UI-IN-06 (768)** | Tablet Portrait (`768×1024`) | `21:40306` | `UI-IN-06 / Saldo Inventori / 768x1024 / Tablet Potret` — Compact drawer trigger header (`4 Produk Dipantau`, `Mulai Opname`), formula banner, filter chips (`Semua SKU (8)`, `Stok <= Minimum (2)`, `Ada Reservasi (7)`, `Barang Rusak (4)`), and 2×2 card grid replacing dense desktop tables. |
| **UI-IN-14 (390)** | Mobile (`390×844`) | `19:39947` | `UI-IN-14 / Peringatan Stok Minimum / 390x844 / Mobile` — `Stok Minimum (2)` alert cards for `Gula Pasir Putih 1 kg` (`0 bungkus`, `-15 bungkus`) and `Minyak Goreng 2 L` (`3 pouch`) + `4`-tab bottom dock (`Ringkasan`, `Produk`, `Stok Min.`, `Opname`). |
| **UI-IN-10 (390)** | Mobile Opname (`390×844`) | `19:40029` | `UI-IN-10 / Hitung Fisik Opname / 390x844 / Mobile Opname` — Reservation floor notice (`>= 3 sak`), touch `NumberStepper` cards (`Beras 98 sak`, `Minyak 1 L 48 botol`), reason field, and `44px` sticky `Simpan Draf` / `Ajukan Review` footer. |
| **UI-IN-11 (360)** | Mobile Kecil (`360×800`) | `21:40448` | `UI-IN-11 / Review Konflik Opname / 360x800 / Mobile Kecil` — Compact single-column conflict card (`Awal -> Hitung`, `Tetap 3 sak` guard), and crisp `44px` sticky `Tolak` / `Hitung Ulang` action bar. |

---

## 3. Proposed `screen-registry.md` Mapping Table (`UI-IN-01..14`)

> Consolidated cleanly with live `02 Staff Admin` (`2:3`, Sections `19–22`) nodes inside `01-ui-ux/screen-registry.md`:

| Original UI ID(s) | Approved Route / Surface | Frame Node IDs (`2:3`) | Actor | Test IDs | Status |
|---|---|---|---|---|---|
| `UI-IN-01` | `/products` (Product Catalog Directory) | `19:33357` | Admin, Stok | T04, T21, T28 | Draft (Review Selesai, Menunggu G1) |
| `UI-IN-02` | `/products/new` (Create Product & Validation) | `19:33797` | Admin, Stok | T21 | Draft (Review Selesai, Menunggu G1) |
| `UI-IN-03` | `/products/:id` (Edit Info & Media Tab) | `19:34731`, `19:34995` | Admin, Stok | T04, T21 | Draft (Review Selesai, Menunggu G1) |
| `UI-IN-04` | `/products/categories` (Categories) | `19:35236` | Admin, Stok | T21 | Draft (Review Selesai, Menunggu G1) |
| `UI-IN-05` | `/products/units` (Integer Units + Policy Gates) | `19:35502` | Admin, Stok | T21 | Policy-Gated (`O-F`, `O-H`) |
| `UI-IN-06` | `/inventory` (Store Inventory Balances) | `19:36764`, `19:39484` (`1280`), `21:40306` (`768`) | Admin, Stok | T04, T21, T22, T29 | Draft (Review Selesai, Menunggu G1) |
| `UI-IN-07` | `/inventory/:productId` (Balance Detail) | `19:37522` | Admin, Stok | T21, T22 | Draft (Review Selesai, Menunggu G1) |
| `UI-IN-08` | `/inventory/ledger` (Read-Only Stock Ledger) | `19:37766` | Admin, Stok | T21, T22, T30 | Draft (Review Selesai, Menunggu G1) |
| `UI-IN-09` + `UI-IN-10` | `/inventory/stocktakes` & `/new` (Draft Queue + Count) | `19:38074`, `19:39836` (`1024`), `19:40029` (`390`) | Stok, Admin | T22, T29 | Draft (Review Selesai, Menunggu G1) |
| `UI-IN-11` | `/inventory/stocktakes/:id` (Conflict Review) | `19:38348`, `21:40448` (`360`) | Pengurus, Admin | T22, T30 | Draft (Review Selesai, Menunggu G1) |
| `UI-IN-12` | `/inventory/damaged` (Damaged / Expired) | `19:39021` | Admin, Stok | T21, T22 | Draft (Review Selesai, Menunggu G1) |
| `UI-IN-13*` | Dialog `/inventory/adjustments/new` (Guarded Adjustment) | `19:39300` | Stok, Pengurus | T22, T30 | Policy-Gated (`O-09` Approval) |
| `UI-IN-14` | `/inventory/low-stock` (Minimum Stock & UX-07 Entry) | `19:37186`, `19:39947` (`390`) | Stok, Admin | T21, T23 | Draft (Review Selesai, Menunggu G1) |

---

## 4. Prototype Coverage, Review Fixes & Open Policy Decisions

- **Interactive Prototype Links (`120` intra-module content triggers; `231` total incl. `WorkspaceSideNav` links across `Sec 19–22`):**
  - Clean named Flow Starting Points on Page `2:3`: Desktop `19:33357` (`UX-06 Produk & Inventori (Desktop 1440)`) & Mobile `19:39947` (`UX-06 Inventori & Opname (Mobile 390)`).
  - Shared `TabsBar` links across `19:33357` ↔ `19:35236` ↔ `19:36764` ↔ `19:37766` ↔ `19:38074`.
  - Cross-module handshakes verified (`0` broken destinations): `19:37522` & `19:37766` reservations -> `19:27111` (`UX-05` `ORD-2026-0211`); `19:37766` `TRX-081-043` -> `19:30614` (`UX-04` Safe Reprint); `19:38348` `OPN-2026-019` -> `5:10244` (`UX-02` Approval Detail); `19:39300` submit -> `5:10019` (`UX-02` Approval Queue); `5:7663` / `5:7689` / `5:10164` (`UX-02`) -> `19:38348` & `19:37186`.
- **Visual & Programmatic QA Fixes Verified on `1×` Screenshots:**
  - Replaced all placeholder boxes in `ProductThumb` across `Sec 11–22` with crisp `1:1` product photos (`berasScoop`, `berasGrains`, `minyak1l`, `minyak2l`, `gula1kg`, `kecap550`, `tepung1kg`, `garam500`, `telur1kg`).
  - Fixed white-on-white input text contrast in `19:33797` (`UI-IN-02`: `BRS-PND-5KG`, `Beras & Pokok`, `bungkus — Kemasan Utuh`).
  - Compacted `UnitTable` rows (`19:35502`), aligned all 5 integer unit counts (`1+1+2+1+3=8 SKU`), compacted `ImpactTable11` (`19:38348`) to reveal `"Awal Draf (09:20)"` and bring the decision bar above `y=900`, aligned `DamagedTable` header (`"Dampak Jual"`, `19:39021`), fixed row CTA clipping (`"Catat Penerimaan →"`, `19:37186`), synced all 8 EAN-13 barcodes with POS `19:28162` and unified `Gula Pasir Putih 1 kg` unit to `bungkus`, and added Tablet Portrait `768×1024` (`21:40306`) + Mobile Kecil `360×800` (`21:40448`) with `44px` sticky buttons.
  - Programmatic verification across all `20` frames (`Sec 19–22`): **`0` overflows**, **`0` banned copy/IDs**, **`0` broken destinations**.
- **Open Policy Decisions (Pending Owner / Pengurus Sign-Off):**
  1. **Wholesale/Retail Conversion & Decimal Weights (`O-F` / `O-H` — `UI-IN-05` `19:35502`):** Conversion toggles stay disabled (`Kebijakan Ditunda`) so pilot POS, orders, and opname accept integer packaging counts only.
  2. **Manual Stock Adjustment Authorization (`O-09` — `UI-IN-13` `19:39300`):** Adjustments require reason codes and pengurus approval without bypassing active order reservations.
  3. **UX-07 Receiving Continuity (`UI-IN-14`):** `Siapkan Penerimaan Pemasok →` / `Catat Penerimaan →` buttons stand ready for **UX-07** `/receipts/new` routing once Stage 01 advances after review.

## Sign-off

- Product Owner / Pengurus / Frontend Lead: **Pending (`G1` belum disetujui; tidak melanjutkan ke UX-07 sebelum review UX-04..06 selesai).**


## Integration correction — 27 November 2026, UX-07..09

The existing20frames were retained. Tablet76821:40306 and mobile36021:40448 corrected fromInter toFigtree; IBM Plex Mono retained. LedgerTRX081042 timestamp09:58 agrees withPOS history. UX02stale-opname approval routing now respectsUX06recount instead of bypassing it. Supplier receiving is implemented as a Stage01draft inUX07section25:41038; final UX06entry links are recorded in consolidated integration handoff. UX09nowmeansSettings, customerUI-CU remainsdeferred. G1 Pending.
