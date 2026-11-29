# UI/UX Handoff — UX-04 Cashier POS Workstation

Status: **DRAFT / PENDING REVIEW** (G1 not yet approved; return/refund cash & inventory disposition rules `O-J`/`PD-11`, cash variance tolerance & shift close approval policy `PD-11`, and extra items during pickup `O-K`/`PD-12` remain open decisions requiring product owner/pengurus sign-off before production activation).

- **Module:** UX-04 — Cashier POS Workstation (Shift Lifecycle, Direct Sale, Integrated Customer Lookup, Pickup Settlement, Hold Drafts, Cash Tender, Safe Reprint, Return Review & Recovery)
- **Figma File:** `Ritel POS — UI/UX` (`https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel%20POS%20%E2%80%94%20UI%2FUX`)
- **Figma Page:** `02 Staff Admin` (`2:3`), strictly consolidated within **`Sections 11–14`** (`17:26435`, `17:26436`, `17:26437`, `17:26438`).
- **Reused Shared Foundations (`00 Foundations & Components`, `0:1`):**
  - `WorkspaceSideNav` (`3:5908`): `Active=Kasir` (`3:5242`, `248×900`) and `Active=Collapsed` (`6:16698`, `72×900` rail with `RailItem-3` active highlight for high-density touchscreen/keyboard workstation).
  - `GlobalHeader` (`6:16544`): `Shell=Workspace, Width=1192` (`6:16476`), `Shell=Workspace, Width=1208` (`6:16543`), plus compact `56px` **`POSShiftTopBar`** on active terminal screens (`1368px` desktop, `952px` tablet landscape) embedding store context, live `Shift #SHF-081` paid counter, and explicit mode switcher (`Penjualan Langsung` vs `Ambil Pesanan #AMB`).
  - Operational & Catalog Primitives (`17:26405`): `NumberStepper` (`Size=md 32px` `17:26407`, `Size=lg 44px` `17:26416`), `ProductThumb` (`Size=sm 44×44` `17:26426`), `Icon/barcode` (`17:26389`), `Icon/minus` (`17:26387`), `Icon/rotate-ccw` (`17:26402`), `Icon/connection-lost` (`5:11356`).
  - Astryx Shared Controls & Patterns: `Button`, `Badge`, `Banner`, `FilterChip`, `TextInput`, `Tabs` (`6:16593`), `Pagination` (`6:16566`), `Breadcrumb` (`Depth=2` `6:16363`, `Depth=3` `6:16372`), and RAUT `tipis` (`1.5px`) icons (`2:98`).
- **Screens Delivered for UX-04:** **18 high-fidelity frames** across Sections `11`–`14` (**12** Desktop `1440×900`, **1** Compact Workstation `1280×800`, **2** Tablet `1024×768` & `768×1024`, **3** Mobile `390×844` & `360×800`), with **70** intra-module `ON_CLICK` content triggers (**167** total including cross-module links and `WorkspaceSideNav` rail navigation).
- **Related IDs:** `UI-POS-01` s.d. `UI-POS-13`, `UI-OR-05` & `UI-OR-06` (POS pickup entry) · `PR-08`, `PR-09`, `PR-10`, `PR-11`, `PR-19`, `PR-21` · `R08`, `R09`, `R10`, `R18` · `F04` · `GAP-05`, `GAP-06`, `GAP-07`, `GAP-17`, `GAP-18` · `O-J` (`PD-11`), `O-K` (`PD-12`), `O-D` (`PD-06`) · `BR-01`, `BR-04`, `BR-05`, `BR-06`, `BR-07`, `BR-09` · `T14`–`T20`, `T29`, `T30`, `T35`

---

## 1. Custom POS Workstation Architecture & Task Consolidation

Unlike back-office list/detail tables, **Kasir POS** uses a dedicated **custom operational terminal layout** built around rapid scanning, touch ergonomics, and strict separation of sale vs pickup vs post-sale governance:

- **Explicit Dual-Mode Separation (`Penjualan Langsung` vs `Ambil Pesanan #AMB`):**
  - Mode toggle sits centrally in `POSShiftTopBar` (and full-width segmented toggle on `390×844` mobile) so walk-in direct sales and pre-reserved online pickup orders (`AMB-4821` / `ORD-2026-0211`) **never mix** in the same cart.
  - Extra walk-in items requested during a pickup handover (`O-K` / `PD-12`) remain explicitly guided into a separate `Penjualan Langsung` transaction after pickup settlement completes.
- **Sticky Right Cart & Dominant Tabular Totals:**
  - Dedicated `420px` right sticky cart on `1440×900` (`384px` at `1280×800`, `340px` at `1024×768`, `420px` slide-over drawer at `768×1024`, and `78px` sticky checkout dock on `390×844`).
  - Large `NumberStepper` (`lg 44px` `17:26416`) touch targets, prominent barcode/SKU search bar (`Icon/barcode` `17:26389` + `F2 Cari` hint), keyboard shortcut strip (`F2`, `F4`, `F6`, `F8`, `F10`), and explicit stock availability (`Tersedia 97 sak`, `Menipis · 3`, and disabled `Gula Pasir Putih 1 kg` `Habis Jual · 2 Direservasi`).
- **Task Consolidation Rationale:**
  - Integrated **`UI-POS-02` (Compact SKU/Barcode List)** + **`UI-POS-03` (Cashier CRM Minimum Lookup Drawer)** directly over the active terminal (`19:28162`) so cashiers scan barcodes and link walk-in/member buyers (`Pembeli Anonim`, `Bapak Hendro Wijaya · KSU-ANG-0041`) without leaving the register, while strictly hiding CRM spend history, chats, complaints, and purchase costs (`HPP`).
  - Unified **`UI-OR-05` (Pickup Lookup)** + **`UI-OR-06` (Pickup Handover & Settlement)** into a single split screen (`19:28585`) under the `#AMB` mode so cashiers search `AMB-4821`, verify the read-only item snapshot, check off physical handover, and settle cash (`Rp 110.000` -> `Rp 3.000` change) in one flow.
  - Unified **`UI-POS-07` (Paid Sales History)** + **`UI-POS-13` (Closed Shift Summary Read-Only)** (`19:32242`), **`UI-POS-09` + `UI-POS-10` (Return & Authorized Policy Review)** (`19:32518`), and **`UI-POS-11` + `UI-POS-12` (Shift Cash Summary & Close Reconciliation)** (`19:32742`) to avoid fragmented sub-pages.
  - Placed **Stock Conflict Recovery (`T15`)** inline inside the `1280×800` workstation cart (`19:35765`) and **Network Interruption Check-Status Recovery (`T17`)** cleanly inside the payment modal (`19:32936`), using natural Indonesian copy with zero HTTP/GAP/technical jargon.

---

## 2. Screen Registry & Figma Node Mapping (`02 Staff Admin`, `2:3`)

### Section 11 (`17:26435`) — Shift Open, Active POS Terminal, Barcode/Customer Lookup & Pickup Settlement (`1440×900`)

| UI ID | Route / Surface | Figma Frame Name & Node ID | Scope & Operational Behavior |
|---|---|---|---|
| **UI-POS-01** | `/pos/shift/open` | `UI-POS-01 / Buka Shift Kasir / 1440x900 / Default` (`19:27605`) | Centered setup card over `WorkspaceSideNav Active=Kasir` (`3:5242`) + `GlobalHeader` (`6:16476`). Shows store/cashier context (`Toko Harapan Pusat`, `Andi Wijaya · 07:05 WIB`), single-active-shift policy banner, previous closed shift status (`#SHF-080 · Cocok`), non-negative integer opening cash input (`Rp 300.000`) with quick chips, and optional opening note. |
| **UI-POS-02 (Grid)** | `/pos` | `UI-POS-02 / Terminal Kasir Penjualan Langsung / 1440x900 / Grid & Keranjang` (`19:27776`) | Collapsed rail (`6:16698`), compact `POSShiftTopBar` (`Shift #SHF-081 · Rp 4.825.000 · 42`), explicit `Penjualan Langsung` vs `Ambil Pesanan #AMB` toggle, barcode/SKU search (`F2`), Grid/SKU switch, category chips, 8-product catalog grid (`Gula Pasir Putih 1 kg` disabled `Habis Jual · 2 Direservasi`), keyboard hints, and `420px` sticky cart (`1 × Beras 5 kg + 2 × Minyak 1 L = Rp 107.000`, `NumberStepper lg 44px`). |
| **UI-POS-02 / UI-POS-03** | `/pos` (SKU Mode + Drawer) | `UI-POS-02 / Daftar SKU Barcode & Tautkan Pelanggan / 1440x900 / List & Drawer` (`19:28162`) | Compact SKU/barcode table mode (`8991002100451` scan match highlight) behind 38% scrim + `440px` UX-03 restricted cashier lookup drawer (`Batasan Privasi Peran Kasir`, `Pembeli Anonim`, `Bapak Hendro Wijaya · Anggota Aktif KSU-ANG-0041 · Reguler`, `Bapak Ahmad Fauzi`, `Ibu Siti Aminah`). |
| **UI-OR-05 / UI-OR-06** | `/pos/pickup` | `UI-OR-05 / Ambil Pesanan & Serah Terima / 1440x900 / Lookup & Settlement` (`19:28585`) | Switched cleanly to `Ambil Pesanan #AMB` mode. Pickup code input (`AMB-4821`), ready order queue pills, read-only `ORD-2026-0211` snapshot (`Bapak Ahmad Fauzi · Siap Diambil · Belum Lunas`), extra-item separation notice (`O-K`), handover verification checklist, and `420px` cash tender panel (`Rp 107.000`, cash `Rp 110.000`, change `Rp 3.000`). |

### Section 12 (`17:26436`) — Hold Drafts, Cash Payment Calculator, Success Confirmation & Safe Reprint (`1440×900`)

| UI ID | Route / Surface | Figma Frame Name & Node ID | Scope & Operational Behavior |
|---|---|---|---|
| **UI-POS-04** | Drawer over `/pos` | `UI-POS-04 / Draf Ditangguhkan / 1440x900 / Laci & Revalidasi` (`19:29815`) | `520px` right drawer over active POS terminal showing non-reserving draft notice and 3 saved drafts (`#HLD-01` valid `Rp 107.000`, `#HLD-02` low stock revalidation warning `Minyak 2 L sisa 3`, `#HLD-03` out-of-stock adjustment warning `Gula Pasir habis jual`), `Hapus` destructive confirmation action, and `Lanjutkan`. |
| **UI-POS-05** | Dialog over `/pos` | `UI-POS-05 / Pembayaran Tunai & Kembalian / 1440x900 / Dialog` (`19:30158`) | `520px` centered cash calculator dialog over 45% scrim. Displays `Total Tagihan Rp 107.000`, `Uang Tunai Diterima Rp 110.000`, quick cash denomination pills (`Uang Pas`, `Rp 110.000`, `Rp 120.000`, `Rp 150.000`, `Rp 200.000`), high-contrast green **`Kembalian Rp 3.000`**, single-submit protection guard, and `Selesaikan Pembayaran (Enter)`. |
| **UI-POS-06** | `/pos/sales/:id/success` | `UI-POS-06 / Transaksi Berhasil & Struk / 1440x900 / Lunas` (`19:30473`) | Centered post-payment confirmation displaying incremented shift header (`Rp 4.932.000 · 43`), server receipt ID **`TRX-081-043`**, **`Kembalian Rp 3.000`**, item snapshot (`Rp 107.000`), primary `Transaksi Baru (Enter)`, `Cetak Struk (F10)`, `Arsip Struk`, and offline-printer fallback info banner (`GAP-17`). |
| **UI-POS-08** | `/pos/sales/:id` | `UI-POS-08 / Detail Transaksi & Cetak Ulang Struk / 1440x900 / Salinan Arsip` (`19:30614`) | `Breadcrumb Depth=3`, explicit no-mutation safe reprint info banner, immutable transaction snapshot (`TRX-081-043`), `Ajukan Retur` trigger, and right-hand 80mm thermal paper preview stamped **`SALINAN ARSIP · BUKAN PENJUALAN BARU`**. |

### Section 13 (`17:26437`) — Sales & Shift History, Policy-Gated Return Review, Close Shift & Connection Recovery (`1440×900`)

| UI ID | Route / Surface | Figma Frame Name & Node ID | Scope & Operational Behavior |
|---|---|---|---|
| **UI-POS-07 + UI-POS-13** | `/pos/sales` | `UI-POS-07 / Riwayat Penjualan & Shift Selesai / 1440x900 / Default` (`19:32242`) | Tabbed history (`Penjualan Shift Aktif #SHF-081 · 42`, `Riwayat Shift Selesai 12`, `Pengajuan Retur 1`), grounded channel strip separating unpaid pickup orders (`3 Pesanan Rp 420.000`) from paid cash (`Rp 4.825.000`), search + filter chips, 4-row table (`TRX-081-043..039`), `Pagination` (`6:16566`), and read-only closed shift card (`#SHF-080` Dewi Lestari, `Modal Rp 300.000`, `Lunas Rp 5.140.000`, `Selisih Rp 0`). |
| **UI-POS-09 + UI-POS-10** | `/pos/sales/:id/return` | `UI-POS-09 / Retur & Refund Terotorisasi / 1440x900 / Menunggu Kebijakan` (`19:32518`) | Split authorized review for **`RET-2026-004`** (`TRX-081-039`). Top warning banner flags **`Menunggu Persetujuan Kebijakan`**. Left: eligible return line (`1 × Kecap Manis 550 ml` `Rp 18.500`, `Maks. 2 btl`), separate disposition selector (`Layak Jual Kembali` vs selected **`Barang Rusak / Tidak Layak Jual`**), reason. Right: cash/stock impact summary (`0 tersedia`, `+1 non-layak`) with disabled **`Setujui & Proses Dana`** lock pending policy. |
| **UI-POS-11 + UI-POS-12** | `/pos/shift` & `/pos/shift/close` | `UI-POS-11 / Ringkasan & Tutup Shift Kasir / 1440x900 / Rekonsiliasi` (`19:32742`) | Split cash summary & close shift reconciliation for `#SHF-081`. Left: `Modal Awal Rp 300.000 + Langsung Rp 3.975.000 + Pickup Rp 850.000 = Kas Seharusnya Rp 5.125.000` (excluding 3 unpaid pickups). Right: active draft warning (`3 draf`), actual cash `Rp 5.120.000`, variance **`−Rp 5.000`**, mandatory reason field, and **`Menunggu Persetujuan Kebijakan`** notice. |
| **UI-POS-05 (Recovery `T17`)** | Modal over `/pos` | `UI-POS-05 / Pemulihan Pembayaran Koneksi Terputus / 1440x900 / Cek Status` (`19:32936`) | Natural recovery modal when connection drops after submit: `Status Pembayaran Belum Pasti` (`Koneksi Terputus`), clear instruction prohibiting double cash collection/resubmission, preserved snapshot (`Rp 107.000`), locked `Bayar Ulang (Terkunci)` button, and primary **`Cek Status Transaksi`** button. |

### Section 14 (`17:26438`) — Responsive Matrix & Stock Conflict Recovery (`1280`, Tablet `1024/768`, Mobile `390/360`)

| UI ID | Viewport & Frame Name | Node ID | Adaptation & Recovery Highlights |
|---|---|---|---|
| **UI-POS-02 (`1280` + `T15`)** | `UI-POS-02 / Terminal Kasir Ringkas & Konflik Stok / 1280x800 / Sidebar Ciut` (`19:35765`) | `WorkspaceSideNav Active=Collapsed` (`72px`), `GlobalHeader Width=1208` (`6:16543`), compact shift/mode strip, 2-col product grid + `384px` sticky cart demonstrating inline **Stock Conflict Recovery**: `Minyak Goreng 2 L` requested `4` vs `Maks. 3 tersedia`, red error banner, preserved draft (`Rp 208.000`), `Sesuaikan ke 3` quick fix, and locked Pay button until resolved. |
| **UI-POS-02 (`1024`)** | `UI-POS-02 / Terminal Kasir Tablet Lanskap / 1024x768 / Split Sentuh` (`19:36070`) | `72px` collapsed rail + compact `952×54` shift bar + 2-column large touch product cards (`>= 44px` hit targets) + `340px` sticky cart (`NumberStepper lg 44px`, `Rp 107.000`, `48px` `Bayar Tunai`). |
| **UI-POS-02 (`768`)** | `UI-POS-02 / Terminal Kasir Tablet Potret / 768x1024 / Laci Keranjang` (`19:36314`) | Portrait `768px` catalog grid behind 38% scrim with slide-over `420px` Cart Drawer (`Keranjang Penjualan · 3 unit`, `NumberStepper lg 44px`, `Rp 107.000`, `Bayar Tunai` & `Tahan ke Draf`). |
| **UI-POS-02 (`390` Terminal)** | `UI-POS-02 / Terminal Kasir Seluler / 390x844 / Mobile` (`19:36504`) | Single-column mobile terminal (`Kasir · #SHF-081`), explicit full-width mode toggle (`Penjualan Langsung` vs `Ambil Pesanan #AMB`), `44px` barcode search & touch product cards (`Gula Pasir` disabled), and `78px` sticky bottom checkout bar (`Rp 107.000` + `Bayar Tunai ->`). |
| **UI-POS-05 (`360` Payment)** | `UI-POS-05 / Ringkasan & Bayar Tunai Seluler / 360x800 / Mobile Kecil` (`19:36594`) | Narrow `360px` single-column cash payment summary (`← Pembayaran Tunai`, customer pill, `Rp 107.000` summary, `Rp 110.000` tender input + quick cash chips, `Kembalian Rp 3.000`, and `48px` sticky bottom `Selesaikan Pembayaran`). |
| **UI-OR-05 (`390` Pickup)** | `UI-OR-05 / Cek & Serah Terima Pickup / 390x844 / Mobile` (`19:36645`) | Mobile pickup lookup (`Ambil Pesanan #AMB` active), `AMB-4821` search, `ORD-2026-0211` snapshot card (`Bapak Ahmad Fauzi · Siap Diambil · Belum Lunas`), tender/change preview (`Rp 110.000` / `Rp 3.000`), and `78px` sticky `Serah & Bayar` CTA. |

---

## 3. Consolidated Screen Registry Mapping

> Reconciled inside [screen-registry.md](screen-registry.md) (`Fase 4 — Kasir POS`):

| Original UI ID(s) | Approved Route / Component / State | Frame Link (`02 Staff Admin`, `2:3`) | Actor | Test IDs | Status |
|---|---|---|---|---|---|
| `UI-POS-01` | `/pos/shift/open` (Open Shift Workstation) | `19:27605` | Kasir | T14, T29 | Draft Built (Visual QA Passed) |
| `UI-POS-02` | `/pos` (Grid/SKU Terminal + Sticky Cart + `1280/1024/768/390` + `T15` Stock Conflict) | `19:27776`, `19:28162`, `19:35765`, `19:36070`, `19:36314`, `19:36504` | Kasir | T14, T15, T29, T35 | Draft Built (Visual QA Passed) |
| `UI-POS-03` | Drawer over `/pos` (Minimum Identity Lookup + Privacy Guard) | `19:28162` (also `7:22647` UX-03) | Kasir | T14, T24, T28 | Draft Built (Visual QA Passed) |
| `UI-POS-04` | Drawer over `/pos` (Hold Drafts & Resume Revalidation) | `19:29815` | Kasir | T18, T35 | Draft Built (Visual QA Passed) |
| `UI-POS-05` | Dialog over `/pos` + `/pos/payment` (`360px` + `T17` Recovery) | `19:30158`, `19:32936`, `19:36594` | Kasir | T14, T17, T29, T30 | Draft Built (Visual QA Passed) |
| `UI-POS-06` | `/pos/sales/:id/success` (Success + Change + Print/Fallback) | `19:30473` | Kasir | T14, T16, T18 | Draft Built (Visual QA Passed) |
| `UI-POS-07` | `/pos/sales` (Shift Sales History + Channel Breakdown) | `19:32242` | Kasir / Admin | T18, T27, T28 | Draft Built (Visual QA Passed) |
| `UI-POS-08` | `/pos/sales/:id` (Receipt Detail & Safe Reprint 80mm Preview) | `19:30614` | Kasir / Admin | T18 | Draft Built (Visual QA Passed) |
| `UI-POS-09` + `UI-POS-10` | `/pos/sales/:id/return` (Consolidated Return Entry & Policy-Gated Review) | `19:32518` | Kasir / Pengurus | T19 | Policy-Gated (`O-J` / `PD-11`) |
| `UI-POS-11` + `UI-POS-12` | `/pos/shift` & `/pos/shift/close` (Shift Cash Summary & Close Reconciliation) | `19:32742` | Kasir / Pengurus | T20, T30 | Policy-Gated (`O-J` / `PD-11`) |
| `UI-POS-13` | `/pos/shifts/:id` (Read-Only Closed Shift Summary integrated in `/pos/sales`) | `19:32242` | Kasir / Admin | T20, T27 | Draft Built (Visual QA Passed) |
| `UI-OR-05` + `UI-OR-06` (POS Entry) | `/pos/pickup` (Mode `#AMB` Lookup + Handover + Cash Settlement) | `19:28585`, `19:36645` | Kasir | T16, T29, T30 | Draft Built (Visual QA Passed) |

---

## 4. Prototype Interactions, Visual QA & Open Policy Decisions

- **Interactive Prototype Coverage (`70` intra-module content triggers; `167` total incl. `WorkspaceSideNav` links inside `Sec 11`–`14`, Flows `19:27605` & `19:36504`):**
  - Connects `UI-POS-01` (`19:27605`) -> `UI-POS-02` Grid (`19:27776`) <-> `UI-POS-02/03` List + Customer Lookup (`19:28162`) <-> `UI-OR-05/06` Pickup Mode (`19:28585`) <-> `UI-POS-04` Hold Drafts (`19:29815`) -> `UI-POS-05` Cash Payment (`19:30158`) -> `UI-POS-06` Success (`19:30473`) -> `UI-POS-08` Safe Reprint (`19:30614`) -> `UI-POS-09/10` Return Review (`19:32518`) <-> `UI-POS-07/13` History (`19:32242`) <-> `UI-POS-11/12` Close Shift (`19:32742`), plus `T17` Connection Recovery (`19:32936` -> `19:30473`), `1280` Stock Conflict (`19:35765` -> `19:27776`), `390/360` mobile cashier <-> pickup <-> payment flows, and cross-module handoffs (`5:7722` & `5:10220` from UX-02, `19:29698` from UX-05, `19:37948` from UX-06).
- **Visual QA Inspection & Fixes Applied (`figma_capture_screenshot` + `read_file`):**
  - Inspected 1x PNG renders across Sections `11`–`14` and full-section exports (`17:26435`–`17:26438`).
  - Fixed scrim paint opacity (`0.38` / `0.45` raw solid overlay) on `19:28162`, fixed `Disabled` button background token (`color/background-muted`), highlighted `RailItem-3` (`Kasir`), hid trailing chevron/close icons on category and nominal quick-cash pills (`19:27745..757`, `19:28775..783`, `19:30437..453`), expanded `SumRows` (`5` frames) & `19:30561` (`19:30473`) bounds so nothing clips, stacked `19:32242` metrics subtexts (`Rp 3.975 rb langsung · Rp 850 rb pickup` / `Belum masuk penjualan lunas`), fixed `Icon/minus` (`17:26387`) `SCALE` constraint for `32px` steppers, unified `Tepung Terigu 1 kg` and `Gula Pasir Putih 1 kg` unit text to `bungkus`, populated all `ProductThumb` photos (`Beras`, `Minyak`, `Gula`, `Kecap`, `Telur`, `Garam`, `Tepung`), synced all 8 EAN-13 barcodes with UX-06 (`19:33357`), updated `19:36504` CTA arrow (`Bayar Tunai →`), and added quick-cash pills (`Uang Pas`, `Rp 110.000`, `Rp 150.000`) to `19:36645` Mobile Pickup.
  - Automated + visual audit verified `0` text bounds overflows, `0` broken destinations, and `0` prohibited copy tokens across all 18 frames.
- **Open Policy Decisions (Pending Owner / Pengurus Sign-Off):**
  1. **Return & Cash Drawer Policy (`O-J` / `PD-11` — `RET-2026-004`):** `Setujui & Proses Dana` remains visibly disabled (`19:32518`) until pengurus approve who may authorize cash refunds, whether approved returns deduct cash from the active drawer shift, and damaged stock handling rules.
  2. **Close Shift Variance Tolerance & Approval (`PD-11` — `UI-POS-12`):** Define variance thresholds (`−Rp 5.000` sample in `19:32742`), approver role for out-of-tolerance closes, and whether active held drafts (`#HLD-01..03`) block close or are auto-cleared.
  3. **Extra Items During Pickup Handover (`O-K` / `PD-12` — `UI-OR-06`):** Currently enforced as separate `Penjualan Langsung` post-handover so reserved order snapshots stay immutable (`19:28585`, `19:36645`).
  4. **Member Discount Tariff (`O-D` / `PD-06`):** Cashiers can link Cooperative Members (`Bapak Hendro Wijaya · KSU-ANG-0041`) via `UI-POS-03`, while pricing stays `Harga Reguler Default` from server rules until special member tariffs are approved.


## Integration correction — 27 November 2026, UX-07..09

History19:32242 is snapshotB10:14,43completed / Rp4.932.000 (direct35 / Rp4.082.000; pickup8 / Rp850.000), matching includedTRX081043. The terminal and close-shift example remain snapshotA10:10,42 / Rp4.825.000, expectedcashRp5.125.000, countedRp5.120.000 / variance−Rp5.000, not a post-sale close. Ready4 / Rp316.000 is distinct from totalunpaid9 / Rp542.000. TRX081042 is direct09:58, TRX081039 timestamp is27Nov08:40 within activeSHF081. Corrected Inter in390pickup toFigtree. Cashier sidebar hides organization management/report/cost destinations. G1 remains Pending; no runtime financial or security test is implied.
