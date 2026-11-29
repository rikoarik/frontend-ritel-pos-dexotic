# UI/UX Handoff — UX-05 Online Order Management & Fulfillment

Status: **DRAFT / PENDING REVIEW** (G1 not yet approved; staff post-prepare cancellation & pickup expiry no-show rules `O-E`/`GAP-04` and additional pickup items `O-K` remain pending product owner/pengurus sign-off before production activation).

- **Module:** UX-05 — Online Order Management & Fulfillment (Staff Workspace & POS Pickup Handover)
- **Figma File:** `Ritel POS — UI/UX` (`https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel%20POS%20%E2%80%94%20UI%2FUX`)
- **Figma Page:** `02 Staff Admin` (`2:3`), placed strictly inside pre-allocated Sections **`15`–`18`** (`17:26439`, `17:26440`, `17:26441`, `17:26442`).
- **Reused Shared Foundations (`00 Foundations & Components`, `0:1`):**
  - `WorkspaceSideNav` (`3:5908`): `Active=Pesanan` (`3:5316`, `248×900`, badge `5`), `Active=Kasir` (`3:5242`, `248×900` for POS pickup counter `UI-OR-05`/`06`), and `Active=Collapsed` (`6:16698`, `72×900`).
  - `GlobalHeader` (`6:16544`, `Shell=Workspace`, `Width=1192` `6:16476` & `Width=1208` `6:16543`), `Breadcrumb` (`6:16363` Depth=2, `6:16372` Depth=3), `TabItem` (`2:460`/`2:463`), `FilterChip` (`2:434`/`2:438`), `Pagination` (`6:16566`), `ProductThumb` (`17:26426` `Size=sm`), `Banner` (`2:467`/`2:473`/`2:479`), `Switch` (`3:5086` `Checked=False, State=Disabled`), `ValidationMessage` (`6:16310`), `Button` (`2:361`), `Badge` (`2:392`), and RAUT `tipis` icons (`2:98`).
- **Screens Delivered for UX-05:** **18 high-fidelity frames** across Sections `15`–`18` (**12** Desktop `1440×900` across `UI-OR-01..08` + guard modals, **1** `1280×800` collapsed rail, **2** Tablet `1024×768` & `768×1024`, **3** Mobile `390×844` & `360×800`), with **61** intra-module `ON_CLICK` content triggers (**163** total including cross-module links and `WorkspaceSideNav` navigation).
- **Related IDs:** `UI-OR-01` s.d. `UI-OR-08` · `PR-07`, `PR-09`, `PR-18`, `PR-19`, `PR-21` · `R06`, `R07`, `R08`, `R18` · `F03`, `F04` · `GAP-04`, `GAP-05`, `GAP-07`, `GAP-14`, `GAP-17`, `GAP-18` · `O-E`, `O-K` · `BR-01` s.d. `BR-05`, `BR-09`

---

## 1. Workflow Architecture & Strict Operational Isolation

- **Custom Operational Workstation + Back-Office Shell Continuity:**
  - Uses the shared `WorkspaceSideNav` + `GlobalHeader` (`Toko Harapan Pusat · Publik`) so staff switch effortlessly between fulfillment queues (`Active=Pesanan`) and POS pickup verification (`Active=Kasir`), while keeping fulfillment tasks cleanly separated from cash settlement.
- **Strict Separation from UX-04 Cashier POS & Inventory Mutation (`BR-01`–`BR-05`):**
  - **Reservation vs. Paid Revenue:** `Pesanan Masuk` (`NEW`), `Disiapkan` (`PREPARING`), `Siap Diambil` (`READY`), and `Melewati Batas Ambil` (`EXPIRED`) orders remain explicitly marked **`Belum Lunas`** with active stock reservations and are **never** counted as paid sales revenue.
  - **Non-Mutating Preparation (`UI-OR-03` / `UI-OR-04`):** Starting preparation and confirming `Siap Diambil` maintain active stock reservations without deducting physical sellable stock (`sellable_on_hand`) or recording cash/POS sales.
  - **Shortage Guard (`UI-OR-03`):** `ORD-2026-0213` demonstrates shelf shortage detection (`Tepung Terigu 1 kg` only `1/2` sellable) locking `Tandai Siap Diambil` in `Disabled` state with inline error guard and escalation/cancellation pathways.
  - **POS Handover Without Duplicating Tender Calculator (`UI-OR-05` / `UI-OR-06`):** `UI-OR-05` verifies pickup code `AMB-4821` (`ORD-2026-0211`) alongside safe rejection logs (`AMB-9910` invalid/wrong store, `AMB-4789` already settled `ORD-2026-0194`, `AMB-4807` expired `ORD-2026-0209`). `UI-OR-06` presents the locked verified snapshot (`Rp 107.000`) handed off to `Shift #SHF-081` (`Andi Wijaya`) **without** duplicating the POS cash-tender / kembalian calculator.
  - **Staff Cancellation & Expiry Policy Gates (`UI-OR-07` / `UI-OR-08`):** `UI-OR-07` releases reservation cleanly once for eligible open orders, blocks cancellation for `COMPLETED` (`ORD-2026-0194`), and flags post-prepare cancellation as policy-gated (`O-E`). `UI-OR-08` (`ORD-2026-0209`) visibly flags `Usulan Kebijakan` with a locked toggle requiring pengurus approval before automatic no-show expiry release.
  - **No Purchase Costs / Prohibited Terms:** Zero HPP/purchase costs and zero technical/test terms (`HTTP`, `GAP-04`, `O-E`, `UI-OR-*`, `idempoten`, `server`, `peramban`) appear on any rendered UI layer.

### Shared Master Fixture Alignment (`Toko Harapan Pusat`)

- **Staff:** `Budi Santoso` (Petugas Pesanan & Stok), `Andi Wijaya` (Kasir `Shift #SHF-081`), `Dewi Lestari` (Petugas CRM), `Ratna Sari` (Admin Organisasi).
- **Orders:**
  - `ORD-2026-0214` (`Pesanan Masuk` / `NEW`) — **Ibu Siti Aminah** · `Gula Pasir Putih 1 kg × 2 + Minyak Goreng 2 L × 2` (`4 unit · Rp 102.000`, `Belum Lunas · Reservasi Aktif`).
  - `ORD-2026-0213` (`Disiapkan` / `PREPARING`) — **Mbak Rina Kusuma** · `Telur Ayam Negeri 1 kg × 1 + Tepung Terigu 1 kg × 2` (`3 unit · Rp 54.000`, shortage guard on `1/2` Tepung).
  - `ORD-2026-0211` (`Siap Diambil` / `READY`, kode **`AMB-4821`**, Loker `B-04`) — **Bapak Ahmad Fauzi** · `Beras Pandan Wangi 5 kg × 1 + Minyak Goreng 1 L × 2` (`3 unit · Rp 107.000`, `Belum Lunas · Reservasi Aktif`).
  - `ORD-2026-0209` (`Melewati Batas Ambil` / `EXPIRED`, kode `AMB-4807`, Loker `C-01`) — **Bapak Slamet Riyadi** · `Beras Pandan Wangi 5 kg × 1 + Kopi Bubuk 250 g × 1` (`2 unit · Rp 96.000`, overdue `26 Nov 18:00 WIB`).
  - `ORD-2026-0194` (`Selesai · Lunas` / `COMPLETED`, Struk **`TRX-079-018`**) — **Ibu Sri Wahyuni** (`KSU-ANG-0019`) · `Beras 5 kg × 1 + Kecap Manis 550 ml × 2 + Tepung Terigu 1 kg × 2` (`5 unit · Rp 142.000 Lunas Tunai`), linked directly to UX-03 complaint **`#KLH-2026-042`**.

---

## 2. Figma Node Mapping (`02 Staff Admin`, `2:3`)

### Section 15 (`17:26439`) — Ringkasan, Antrean Status, Filter & Detail Pesanan (`1440×900`)

| UI ID | Route / Surface | Figma Frame Name & Node ID | Scope & Operational Guardrails |
|---|---|---|---|
| **UI-OR-01** | `/orders` | `UI-OR-01 / Antrean Pesanan Online / 1440x900 / Default` (`19:26558`) | 4 live status KPIs, explicit unpaid-vs-paid integrity banner, status tabs (`Semua (14)`, `Pesanan Masuk (3)`, `Disiapkan (2)`, `Siap Diambil (4)`, `Selesai`, `Batal / Kedaluwarsa`), search + `FilterChip` bar, 5-row fixture table, and `Pagination`. |
| **UI-OR-02 (`NEW`)** | `/orders/ORD-2026-0214` | `UI-OR-02 / Detail Pesanan Masuk (NEW) / 1440x900 / ORD-2026-0214` (`19:26893`) | `Breadcrumb`, Ibu Siti Aminah order (`Rp 102.000`, `Gula 1 kg × 2 + Minyak 2 L × 2`), active reservation badge (`4 unit`), non-deduction reservation banner, customer/pickup schedule card, and `Terima & Siapkan` CTA. |
| **UI-OR-02 (`READY`)** | `/orders/ORD-2026-0211` | `UI-OR-02 / Detail Pesanan Siap Diambil (READY) / 1440x900 / ORD-2026-0211` (`19:27111`) | Bapak Ahmad Fauzi order with prominent mono pickup code **`AMB-4821`** (`Loker B-04`, `Belum Lunas · Rp 107.000`), verified snapshot (`Beras 5 kg × 1 + Minyak 1 L × 2`), `NEW → PREPARING → READY` timeline, CRM profile link, addon policy card, and direct link to `UI-OR-05` Pos Pickup. |
| **UI-OR-02 (`COMPLETED`)** | `/orders/ORD-2026-0194` | `UI-OR-02 / Detail Pesanan Selesai & Struk / 1440x900 / ORD-2026-0194` (`19:27356`) | Ibu Sri Wahyuni settled order (`Lunas Tunai Rp 142.000 · Struk TRX-079-018`), receipt archive summary, blocked cancellation button (`Terkunci · Sudah Lunas`), complaint warning banner (`#KLH-2026-042`), and direct escalation action. |

### Section 16 (`17:26440`) — Checklist Persiapan, Konfirmasi Siap Diambil, Lookup Pickup & Serah Terima POS (`1440×900`)

| UI ID | Route / Surface | Figma Frame Name & Node ID | Scope & Operational Guardrails |
|---|---|---|---|
| **UI-OR-03** | `/orders/ORD-2026-0213/prepare` | `UI-OR-03 / Menyiapkan Pesanan & Checklist Item / 1440x900 / ORD-2026-0213` (`19:28796`) | Mbak Rina Kusuma checklist (`Telur Ayam 1 kg` collected `1/1` vs `Tepung Terigu 1 kg` short `1/2`), error guard locking `Tandai Siap Diambil` disabled until `2/2` complete, audit note box, escalation/cancellation triggers, and preview link to `UI-OR-04`. |
| **UI-OR-04** | Dialog over `UI-OR-03` | `UI-OR-04 / Konfirmasi Siap Diambil / 1440x900 / Dialog` (`19:29025`) | Centered `520px` modal over `2/2` verified checklist (`ORD-2026-0213`), storage shelf selector (`Rak Serah Terima A-02`), and info banner confirming order remains `Belum Lunas` and physical stock is NOT deducted during preparation. |
| **UI-OR-05** | `/pos/pickup` (`Active=Kasir`) | `UI-OR-05 / Cari Pickup di POS / 1440x900 / Lookup Kode Ambil` (`19:29274`) | Cashier shift `#SHF-081` pickup lookup searching `AMB-4821` → `ORD-2026-0211` (`Toko Harapan Pusat`, `Loker B-04`, `Rp 107.000`) plus right-hand lookup verification log showing safe handling for invalid/wrong-store (`AMB-9910`), already-settled (`AMB-4789`), and expired (`AMB-4807`) codes. |
| **UI-OR-06** | `/pos/pickup/ORD-2026-0211` (`Active=Kasir`) | `UI-OR-06 / Panel Serah Terima ke Kasir POS / 1440x900 / ORD-2026-0211` (`19:29487`) | Verified snapshot handover summary (`Beras 5 kg × 1 + Minyak 1 L × 2 = Rp 107.000`) forwarded to Kasir `Shift #SHF-081` (`Andi Wijaya`) with physical handover checklist and addon separation banner, intentionally excluding POS tender/kembalian UI. |

### Section 17 (`17:26441`) — Pembatalan Staf, Lewat Batas Ambil, Eskalasi Bantuan & Tambahan Item Guard (`1440×900`)

| UI ID | Route / Surface | Figma Frame Name & Node ID | Scope & Operational Guardrails |
|---|---|---|---|
| **UI-OR-07** | Dialog from `UI-OR-02`/`03` | `UI-OR-07 / Pembatalan Pesanan oleh Staf / 1440x900 / Dialog` (`19:30847`) | Centered `540px` staff cancellation modal for `ORD-2026-0213` (`Disiapkan`), showing post-prepare policy warning, one-time stock reservation release preview (`+1 kg Telur`, `+2 pcs Tepung`, `Rp 0` financial impact), completed-order block note, reason dropdown, and audit note. |
| **UI-OR-08** | `/orders/ORD-2026-0209` | `UI-OR-08 / Pesanan Lewat Batas Ambil (No-Show) / 1440x900 / ORD-2026-0209` (`19:31083`) | Bapak Slamet Riyadi overdue pickup (`AMB-4807`, deadline `26 Nov 18:00 WIB` passed by `16 jam`), `Usulan Kebijakan` banner + locked switch (`3:5086`) preventing automatic browser/client stock release until owner policy approval. |
| **UI-OR-02 (Escalation)** | Modal from `UI-OR-02`/`03` | `UI-OR-02 / Eskalasi Bantuan ke CRM (#KLH-2026-042) / 1440x900 / Modal Handoff` (`19:31312`) | Direct handoff dialog linking `ORD-2026-0194` (`TRX-079-018`) to UX-03 complaint `#KLH-2026-042` (`Dewi Lestari`), preserving receipt/stock immutability and linking directly to `7:24179`. |
| **UI-OR-06 (Addon Guard)** | Modal from `UI-OR-02`/`06` | `UI-OR-06 / Tambahan Item Pickup Guard / 1440x900 / Dialog Kebijakan` (`19:31573`) | `Usulan Kebijakan` dialog on `ORD-2026-0211` explaining that additional customer items requested at pickup remain separate from the locked pickup snapshot and are processed as an independent direct POS sale. |

### Section 18 (`17:26442`) — Dedicated Responsive Matrix (`1280`, Tablet `1024/768`, Mobile `390/360`)

| UI ID | Viewport & Frame Name | Node ID | Adaptation Highlights |
|---|---|---|---|
| **UI-OR-01 (1280)** | `UI-OR-01 / Antrean Pesanan Online / 1280x800 / Sidebar Ciut` | `19:34009` | `WorkspaceSideNav Active=Collapsed` (`72×800`) + `GlobalHeader` (`1208×56`, `6:16543`) + compact KPI tiles, integrity banner, tabs, 4-row order table, and `Pagination` (`1152px`). |
| **UI-OR-01 (1024)** | `UI-OR-01 / Antrean & Siapkan Pesanan / 1024x768 / Tablet Lanskap` | `19:34269` | Collapsed `72×768` icon rail + `952px` landscape split pairing selectable order queue cards (left `368px`) with live `ORD-2026-0213` preparation checklist & shortage lock (right `528px`). |
| **UI-OR-01 (768)** | `UI-OR-01 / Antrean Pesanan Online / 768x1024 / Tablet Potret` | `19:34423` | Compact top bar (`Icon/menu`, active count badge, `Cari Kode Ambil`), search/chip bar, payment separation notice, and 5 stacked full-width order cards (`ORD-2026-0214..0194`). |
| **UI-OR-01 (390)** | `UI-OR-01 / Antrean Pesanan Online / 390x844 / Mobile` | `19:34528` | Mobile top header (`Pesanan (14)` + `Cari Kode`), search + horizontal filter chips, 4 stacked order cards, and 4-tab bottom dock (`Ringkasan`, `Pesanan`, `Pickup`, `Stok`, `88×52` touch targets). |
| **UI-OR-03 (390)** | `UI-OR-03 / Siapkan Pesanan / 390x844 / Mobile Checklist` | `19:34624` | Back header (`ORD-2026-0213 · Disiapkan`), `50%` progress indicator, `44×44` touch checkboxes (`Telur 1 kg ✓` vs `Tepung 1 kg ! 1/2`), shortage error guard, note box, and `44px` sticky bottom bar (`Batalkan` + locked `Tandai Siap (1/2)`). |
| **UI-OR-05 (360)** | `UI-OR-05 / Verifikasi Kode Ambil AMB-4821 / 360x800 / Mobile Kecil` | `19:34681` | Compact `360px` back header (`Shift #SHF-081`), `44px` mono lookup input (`AMB-4821`) + `Cari` button, verified `ORD-2026-0211` summary (`Rp 107.000 Belum Lunas`), POS separation notice, and `44px` sticky bottom CTA (`Teruskan ke Kasir (#SHF-081)`). |

---

## 3. Consolidated `screen-registry.md` Mapping Table (`UI-OR-01..08`)

> Reconciled inside [screen-registry.md](screen-registry.md) (`Fase 5 — Pesanan online dan fulfillment`):

| Original UI ID(s) | Approved route/component/state | Frame node(s) (`02 Staff Admin`, `2:3`) | Actor | Test IDs | Status |
|---|---|---|---|---|---|
| **UI-OR-01** | `/orders` — Antrean pesanan (tabs, KPI, search/filter, responsive queue) | `19:26558` (1440), `19:34009` (1280), `19:34269` (1024 split), `19:34423` (768), `19:34528` (390) | Petugas pesanan, Kasir, Admin | T09, T11, T29 | Draft (Pending G1) |
| **UI-OR-02** | `/orders/:id` — Detail pesanan `NEW`, `READY`, `COMPLETED` (+ modal eskalasi bantuan CRM) | `19:26893` (NEW), `19:27111` (READY), `19:27356` (COMPLETED), `19:31312` (Escalation modal) | Petugas pesanan, Kasir, CRM | T09, T11, T17 | Draft (Pending G1) |
| **UI-OR-03** | `/orders/:id/prepare` — Checklist persiapan item & shortage escalation guard | `19:28796` (1440), `19:34269` (1024 split), `19:34624` (390 mobile) | Petugas pesanan | T11, T21 | Draft (Pending G1) |
| **UI-OR-04** | Dialog konfirmasi siap diambil (`Belum Lunas`, tanpa potong stok fisik) | `19:29025` (1440 Dialog) | Petugas pesanan | T11, T16 | Draft (Pending G1) |
| **UI-OR-05** | `/pos/pickup` — Pencarian & validasi aman kode ambil (`AMB-4821` + safe log states) | `19:29274` (1440), `19:34681` (360 mobile) | Kasir POS, Petugas pesanan | T16, T17, T30 | Draft (Pending G1) |
| **UI-OR-06** | `/pos/pickup/:id` — Panel snapshot serah terima ke Kasir `Shift #SHF-081` (+ guard tambahan item) | `19:29487` (1440), `19:31573` (Addon guard modal) | Kasir POS, Petugas pesanan | T16, T17, T30 | Draft (Pending G1) |
| **UI-OR-07** | Dialog pembatalan oleh staf (release reservasi 1×, blokir `COMPLETED`, gate `O-E`) | `19:30847` (1440 Dialog) | Petugas berizin, Admin | T12, T30 | Policy Pending (`O-E`) |
| **UI-OR-08** | `/orders/:id` variant lewat batas ambil / no-show (`Usulan Kebijakan`) | `19:31083` (1440 `ORD-2026-0209`) | Petugas pesanan, Admin | T13, T30 | Policy Pending (`O-E`/`GAP-04`) |

---

## 4. Prototype Interactions & Visual QA Verification

- **Prototype Wiring (`61` intra-module content triggers; `163` total incl. `WorkspaceSideNav` & cross-module handoffs across Sections `15`–`18`):**
  - Queue (`19:26558`) <-> `NEW` (`19:26893`) -> Prepare Shortage (`19:28796`) -> Confirm Ready Dialog (`19:29025`) -> `READY` (`19:27111`) -> POS Pickup Lookup (`19:29274`) -> Handover Snapshot (`19:29487`) -> UX-04 Cash Pickup Settlement (`19:28585`) & Addon Policy Guard (`19:31573`), plus `COMPLETED` (`19:27356`) -> `UI-POS-08` Safe Reprint (`19:30614`) and UX-06 ledger/reservation links (`19:37522`, `19:37766`) -> `19:27111`.
  - Queue (`19:26558`) -> `EXPIRED` (`19:31083`) -> Manual Cancel Dialog (`19:30847`) or Escalation (`19:31312`) -> UX-03 Complaint Detail (`7:24179`), plus `19:27111`/`19:27356` customer links -> UX-03 (`7:23434`, `7:23731`).
  - Responsive matrix (`19:34009`, `19:34269`, `19:34423`, `19:34528`, `19:34624`, `19:34681`) linked across desktop collapse toggle and mobile queue <-> checklist <-> pickup lookup.
  - **Cleaned Flow Starting Points on Page `2:3`:** Desktop `19:26558` (`UX-05 Pesanan Online (Desktop 1440)`) & Mobile `19:34528` (`UX-05 Pesanan Online (Mobile 390)`), with auto-generated `Flow *` placeholders cleaned during consolidation.
- **Programmatic & Visual QA Results (Verified post-final edit via `figma_capture_screenshot` + `read_file`):**
  - Audited all **18** frames: **`0` clipping/overflow violations**, **`0` broken prototype links**, **`0` prohibited copy hits**, all Figtree/IBM Plex Mono typography and semantic tokens preserved cleanly.
  - Fixed during post-build & cross-module review pass: highlighted collapsed `RailItem-4` (`Pesanan Online`) on `19:34009` & `19:34269`; unified SKU `BRS-PND-5KG` and unit labels (`botol`, `pouch`, `bungkus` replacing `pcs`); clarified `ORD-2026-0214` Gula rack visibility (`Reservasi 2 bks · Di rak 2, bebas 0`); aligned `AMB-4819 · Ibu Rina Kartika · Loker A-04` (`Rp 64.500`); populated `ProductThumb` photos (incl. `Tepung Terigu` & `Telur Ayam`); and fixed `15.1`–`17.2` spacing and Indonesian phrasing.

---

## 5. Open Policy Decisions (Pending Owner / Pengurus Sign-Off)

1. **Post-Prepare Cancellation & Pickup Expiry / No-Show (`O-E` / `GAP-04` — `UI-OR-07`, `UI-OR-08`):** Confirm which staff roles may cancel orders after `PREPARING`/`READY`, define exact pickup expiry SLA, and formalize server-side auto-release vs. manual manager review before enabling automatic reservation expiry release.
2. **Additional Items at Pickup (`O-K` — `UI-OR-06`, Addon Guard Modal):** Confirm whether extra items requested at pickup remain a separate direct POS sale (active baseline) or may later be appended prior to settlement.
3. **Receipt Reprint & Post-Settlement Adjustment Governance (`UI-OR-02` `ORD-2026-0194` & `UI-OR-02` Escalation):** Confirm audit logging for receipt reprints and separation between CRM issue resolution (`#KLH-2026-042`) and official POS return/refund workflows.
4. **Shared Environment Constraints:** Reuses Figma Starter 3-page structure (`02 Staff Admin` `2:3`) and RAUT `tipis` icons (`0:1`, commercial license check pending before production release).


## Integration correction — 27 November 2026, UX-07..09

Current reservation fixture exactly matchesUX06:9unpaid / Rp542.000 =new3 / Rp154.500 +preparing2 / Rp71.500 +ready4 / Rp316.000. Todaycompleted8 / Rp850.000 matchesPOSpickup channel. Queueall19 includes current9 +todaycompleted8 +historical0194 +datedoldno-showreview0209. Datefilter therefore readsAll, notToday. Older0209 is a separate historical policy snapshot and is not an additional current reservation. Existing19:31083 does not authorize expiry release. See fixture-ux07-ux09.md for each order/SKU. G1 remains Pending.
