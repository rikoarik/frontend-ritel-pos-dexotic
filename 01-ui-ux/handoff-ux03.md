# UI/UX Handoff — UX-03 Retail CRM & Membership

Status: **DRAFT / PENDING REVIEW** (G1 not yet approved; member pricing rule `O-D`/`PD-06`, membership revision/revocation criteria `PD-11`/`GAP-10`, and chat/data retention policy `PD-13` remain open decisions requiring product owner/pengurus approval before production activation).

- **Module:** UX-03 — Retail CRM & Cooperative Membership (Staff Workspace)
- **Figma File:** `Ritel POS — UI/UX` (`https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel%20POS%20%E2%80%94%20UI%2FUX`)
- **Figma Page:** `02 Staff Admin` (`2:3`), consolidated beneath UX-02 (`Sections 01–06`) as **`Sections 07–10`** under Figma Starter's 3-page file limit.
- **Reused Shared Foundations (`00 Foundations & Components`, `0:1`):**
  - `WorkspaceSideNav` (`3:5908`): `Active=Pelanggan` (`3:5538`), `Active=Anggota` (`3:5612`), `Active=Kasir` (`3:5242`), and `Active=Collapsed` (`6:16698`, `72×900` rail).
  - `GlobalHeader` (`6:16544`, `Shell=Workspace`, `Width=1192|1208 × 56px`), `Breadcrumb` (`6:16373`, Depth 2/3), `Tabs`, `FilterChip`, `Pagination` (`6:16566`), `SegmentedControl` (`6:16552`), `Avatar` (`6:16233`), `Banner` (`2:491`), `Switch` (`3:5092`, incl. `Checked=True/False Disabled`), `TextInput`, `SelectField`, `Button`, `Badge`, and RAUT `tipis` icons (`2:98`, 97 icons).
- **Screens Delivered for UX-03:** **19 high-fidelity frames** across Sections `07`–`10` (**13** Desktop `1440×900` / `1280×800`, **2** Tablet `1024×768` & `768×1024`, **4** Mobile `360/390/430`), extending `02 Staff Admin` (`2:3`) to **45 screens** total, **438** interactive prototype triggers, and **4** Flow Starting Points (`7:21908` UX-03 Desktop & `7:25963` UX-03 Mobile added alongside UX-02 starts).
- **Related IDs:** `UI-CR-01` s.d. `UI-CR-12` + `UI-POS-03` (Cashier Lookup) · `PR-15`, `PR-16`, `PR-18`, `PR-19`, `PR-21` · `R14`, `R15`, `R18` · `F04`, `F06` · `GAP-10`, `GAP-14`, `GAP-18` · `O-D` (`PD-06`), `PD-11`, `PD-13` · `BR-05`, `BR-08`, `BR-09`

---

## 1. Astryx Pattern Sources & Information Architecture Consolidation

- **Official Meta Astryx Patterns Adopted:**
  - `overview` + `table-filter`: `UI-CR-01` (CRM behavioral summary KPI strip, real retail segmentation breakdown, and multi-filter customer directory with leading search, `FilterChip` bar, sort control, and `Pagination`).
  - `detail-page` + `LayoutPanel`: `UI-CR-02` / `04` / `05` (breadcrumb, profile header card, server summary strip, full-bleed `TabList` consolidating purchase history, membership/pricing status, support chat sessions, and complaints onto one cohesive customer workspace without disconnected sub-pages).
  - `table-inbox` / split decision review: `UI-CR-08` & `UI-CR-11` (`Layout` split between left evidence/timeline and right action form / follow-up composer `UI-CR-12`).
  - `Drawer` (`purpose="form"` / lookup, `440px`) & `Dialog` (`purpose="form"` / destructive confirm, `500–520px`): `UI-CR-03` (Profile Edit modal), `UI-POS-03` (Cashier minimal lookup drawer), and `UI-CR-09` (Membership revocation confirmation).
- **Task Consolidation Rationale:**
  - Merged standalone sub-pages `UI-CR-04` (`/customers/:id/transactions`) and `UI-CR-05` (`/customers/:id/conversations`) into full-bleed tabs inside **`UI-CR-02`** so CRM staff inspect customer spend, linked receipts, redacted chat support, and membership status without losing customer context.
  - Placed `UI-CR-12` follow-up creation inline as the right composer column of **`UI-CR-11`** (`Detail Keluhan`) on desktop and as a thumb-friendly **`430×932` BottomSheet** (`7:26112`) on mobile.
- **Strict Product & Scope Boundaries Preserved:**
  - **No unapproved features:** No sales pipelines, lead scoring, marketing automation, campaigns, loyalty points, mass messaging, AI segmentation, or manual NIK requirement anywhere.
  - **Tenant & store isolation:** All CRM records and metrics strictly belong to `Koperasi Serba Usaha Harapan` (`Toko Harapan Pusat` / `Unit Sembako Barat`); paid revenue (`Rp 32.740.000`) is separated from unpaid reservations (`Rp 1.480.000`) and aggregate walk-in cashier receipts (`216 trx · Rp 14.320.000`, explicitly non-individualized).
  - **Cohesion with UX-02 Fixture:** Shares seeded cooperative staff (`Ratna Sari`, `Dewi Lestari`, `Budi Santoso`, `Andi Wijaya`) and pending membership applicants (`ANG-2026-0148` Ibu Siti Aminah · `KSU-1048`, `ANG-2026-0147` Bapak Sugiarto · `KSU-1047`) seamlessly linked from UX-02 Approval Inbox (`5:10019`).

---

## 2. Screen Registry & Figma Node Mapping (`02 Staff Admin`, `2:3`)

### Section 07 (`7:21907`) — CRM Overview, Directory, Profile Dialog & Cashier Lookup (`1440×900`)

| UI ID | Route / Surface | Figma Frame Name & Node ID | Scope & Operational Guardrails |
|---|---|---|---|
| **UI-CR-01 (Overview)** | `/customers` (Tab `Ringkasan & Segmen`) | `UI-CR-01 / Ringkasan & Segmen CRM / 1440x900 / Default` (`7:21908`) | Server-grounded KPIs (182 customers, 34 members, Rp 32.740.000 paid 30d, 3 open complaints), explicit banner separating 12 unpaid reservations & 216 aggregate walk-in POS receipts, real retail purchase-behavior segmentation table, priority queue shortcuts (`ANG-2026-0148`, `KLH-2026-042`, `ANG-2026-0147`), and privacy rules card. |
| **UI-CR-01 (Directory)** | `/customers` (Tab `Direktori Pelanggan`) | `UI-CR-01 / Direktori Pelanggan / 1440x900 / Default` (`7:22191`) | Masked contacts, segment & book-ID tags, separate `Transaksi Lunas` vs `Menunggu Bayar` columns (`Bapak Ahmad Fauzi` `1 order Rp 107.000`), aggregate walk-in footer strip (`Pembeli Anonim Kasir POS`), filter chips, sort pill, and `Pagination`. |
| **UI-CR-03** | Modal over `UI-CR-01`/`02` | `UI-CR-03 / Tambah & Edit Profil Pelanggan / 1440x900 / Dialog` (`7:22485`) | `520px` modal dialog editing allowed profile fields + internal store service note + audit reason selector; informational guard blocks direct membership edits and NIK requirements. |
| **UI-POS-03 (CRM Lookup)** | Right Drawer over `/pos` | `UI-POS-03 / Tautkan Pelanggan di Kasir / 1440x900 / Drawer & Batas Privasi` (`7:22647`) | `440px` restricted Cashier drawer (`Active=Kasir` background) highlighting quick `Pembeli Anonim (Walk-In Kasir)` selection, minimum identity search results only (name, masked phone, member pill), explicit warning banner hiding spend/chat/complaints/purchase price, and server pricing authority note. |

### Section 08 (`7:23433`) — Customer Detail Tabs & Complaints Follow-Up (`1440×900`)

| UI ID | Route / Surface | Figma Frame Name & Node ID | Scope & Operational Guardrails |
|---|---|---|---|
| **UI-CR-02 + UI-CR-04** | `/customers/:id` (Tab `Riwayat Belanja`) | `UI-CR-02 / Detail Pelanggan / 1440x900 / Tab Riwayat Belanja` (`7:23434`) | `Breadcrumb`, profile header card (`Bapak Ahmad Fauzi`), separated paid (`Rp 512.000`) vs unpaid (`Rp 107.000`) KPI cards, full-bleed `Tabs`, unified linked POS + Online order history table (`ORD-2026-0211` `Rp 107.000 Menunggu Bayar`), non-merge disclaimer for unlinked walk-ins, and right Activity Timeline. |
| **UI-CR-05** | `/customers/:id` (Tab `Percakapan Bantuan`) | `UI-CR-05 / Detail Pelanggan / 1440x900 / Tab Percakapan & Privasi` (`7:23731`) | `Ibu Sri Wahyuni` (`KSU-ANG-0019`), privacy warning banner, split session list showing linked support session `SES-904` (`#KLH-2026-042`) alongside redacted non-complaint session `SES-881`, and read-only masked support transcript reader. |
| **UI-CR-10** | `/complaints` | `UI-CR-10 / Daftar Keluhan & Bantuan / 1440x900 / Default` (`7:23925`) | Search + status filter chips (`Semua 9`, `Perlu Tindak Lanjut 3`, `Dalam Proses 2`, `Selesai 4`) + channel dropdown, table mapping `#KLH-2026-042..039` to linked orders & CRM assignee (`Dewi Lestari`), non-mutation notice, and `Pagination`. |
| **UI-CR-11 + UI-CR-12** | `/complaints/:id` | `UI-CR-11 / Detail Keluhan & Tindak Lanjut / 1440x900 / Split Tindak Lanjut` (`7:24179`) | `Breadcrumb`, complaint header + `Tandai Selesai`, left timeline strictly visually isolating `Publik · Tampil di Pelanggan` vs `Catatan Internal · Tersembunyi` (`#KLH-2026-042`), and right anchored follow-up composer with 2-way visibility toggle and stock/cash non-mutation warning. |

### Section 09 (`7:24363`) — Membership Directory, Queue, Review & Pricing Policy (`1440×900`)

| UI ID | Route / Surface | Figma Frame Name & Node ID | Scope & Operational Guardrails |
|---|---|---|---|
| **UI-CR-06** | `/members` | `UI-CR-06 / Daftar Anggota Koperasi / 1440x900 / Default` (`7:24364`) | Tabs (`Anggota Aktif 34`, `Antrean Pengajuan 4`, `Ditolak/Revisi 2`, `Ditangguhkan/Dicabut 2`), active pilot tariff badge, table displaying book IDs (`KSU-ANG-0041`, `0019`, `0073`, `0088`), active regular tariff lock note, verifier metadata, and `Pagination`. |
| **UI-CR-07** | `/members/requests` | `UI-CR-07 / Antrean Pengajuan Anggota / 1440x900 / Default` (`7:24620`) | Pending queue synced with UX-02 (`ANG-2026-0148`, `ANG-2026-0147`, `ANG-2026-0146`, `ANG-2026-0145`), explicit `NIK Tidak Wajib` badge, book-ID conflict check summary, and `Pagination`. |
| **UI-CR-08** | `/members/requests/:id` | `UI-CR-08 / Review Pengajuan Anggota / 1440x900 / Split Keputusan` (`7:24869`) | 3-level `Breadcrumb`, applicant book-ID check & linked purchase history (`KSU-1048`, zero NIK collection), version-lock notice preventing double review, and decision panel (`Setujui` / `Minta Revisi` / `Tolak`) separating customer-visible message from internal audit note. |
| **UI-CR-09** | `/members/:id` + Modal | `UI-CR-09 / Detail Anggota, Kebijakan Harga & Pencabutan / 1440x900 / Dialog` (`7:25059`) | Policy switches (`Harga Reguler Default` locked ON `3:5090` vs `Tarif Khusus Anggota` locked OFF `3:5086` pending `O-D`/`PD-06`), status history, and centered `500px` revocation confirmation dialog requiring audit reason while guaranteeing historical receipts remain intact. |

### Section 10 (`7:25660`) — Responsive Matrix (`1280`, Tablet `1024/768`, Mobile `360/390/430`)

| UI ID | Viewport & Frame Name | Node ID | Adaptation Highlights |
|---|---|---|---|
| **UI-CR-01 (1280)** | `UI-CR-01 / Direktori Pelanggan / 1280x800 / Sidebar Ciut` | `7:25661` | `WorkspaceSideNav Active=Collapsed` (`72px`), `GlobalHeader` (`Width=1208`), compact 5-col directory table & footer `Pagination`. |
| **UI-CR-08 (1024)** | `UI-CR-08 / Review Pengajuan Anggota / 1024x768 / Tablet Lanskap` | `7:25843` | Collapsed `72px` icon rail + `952px` landscape split (`Pemohon 448px` + `Keputusan 440px`). |
| **UI-CR-06 (768)** | `UI-CR-06 / Daftar Anggota / 768x1024 / Tablet Potret` | `7:25925` | Compact top drawer trigger + 2-column member cards grid (`352px` each) replacing horizontal desktop table + pilot tariff policy banner. |
| **UI-CR-01 (390)** | `UI-CR-01 / Direktori Pelanggan / 390x844 / Mobile` | `7:25963` | Search + horizontal filter pills + stacked cards (`Anggota`, `Reguler`, `Review`, `Pembeli Anonim Agregat`) + 4-tab bottom dock (`>= 48px` hit targets). |
| **UI-CR-02 (390)** | `UI-CR-02 / Detail Pelanggan & Transaksi / 390x844 / Mobile` | `7:26036` | Back header, separated Lunas vs Belum Lunas summary card, 4-tab filter chips, stacked transaction cards, and dual sticky bottom CTAs (`+ Keluhan`, `Ajukan Anggota`). |
| **UI-CR-08 (360)** | `UI-CR-08 / Review Pengajuan Anggota / 360x800 / Mobile Kecil` | `7:26091` | Narrow `332px` applicant & public-message cards with sticky dual-button decision bar (`Tolak` / `Setujui Anggota`). |
| **UI-CR-12 (430)** | `UI-CR-12 / Catat Tindak Lanjut / 430x932 / Bottom Sheet Form` | `7:26112` | Dimmed complaint timeline preview behind `#171A20` 45% scrim + bottom sheet modal (`Balasan ke Pelanggan` vs `Catatan Internal`, non-mutation guard, and full-width action buttons). |

---

## 3. Prototype Flows & Visual QA Notes

- **Flow Starting Points on `02 Staff Admin` (`2:3` — 438 total triggers across 45 screens):**
  - `UX-03 CRM & Keanggotaan (Desktop 1440)` (`7:21908`): connects Overview <-> Directory (`7:22191`) <-> Profile Edit Dialog (`7:22485`), Customer Detail Purchase History (`7:23434`) <-> Support Chat Privacy (`7:23731`) <-> Complaints Queue (`7:23925`) <-> Complaint Detail & Split Follow-Up (`7:24179`), Membership Directory (`7:24364`) <-> Pending Queue (`7:24620`) <-> Review Decision (`7:24869`) <-> Member Policy & Revocation (`7:25059`), Cashier Lookup Drawer (`7:22647`), `1280×800` collapse toggle (`7:25661`), and UX-02 Approval Inbox cross-link (`5:10019` `ANG-2026-0148` -> `7:24869`).
  - `UX-03 CRM & Keanggotaan (Mobile 390)` (`7:25963`): connects mobile directory cards -> Mobile Customer Detail (`7:26036`) -> Mobile Review (`7:26091`) & Mobile Bottom Sheet Complaint Follow-Up (`7:26112`).
- **Visual QA Inspection & Fixes Verified via `figma_capture_screenshot`:**
  - Verified renders across Sections `07`–`10` and `1x` close-ups of every primary desktop & responsive frame (`0` vertical overflows reported across all 19 UX-03 frames).
  - Resolved auto-layout `resize()` height locks on multi-line customer profile headers, table rows, wrapped `Banner` instances (`7:22647`, `7:24179`, `7:25059`), overlay `x=0`/`y=0` anchoring (`7:22485` centered dialog, `7:22647` right drawer `x=1000`), unused 3rd `SegmentedControl` pills (`7:24179`, `7:26112`), `1280×800` pagination fit (`7:25661`), bottom-sheet dimmed backdrop (`7:26112`), and removed `O-05` internal copy reference from `7:21908`.

---

## 4. Open Policy Decisions (Pending Owner / Pengurus Sign-Off)

1. **Member Pricing Policy (`O-D` / `PD-06` — `UI-CR-09`):** `Tarif Khusus Anggota` remains visibly locked (`OFF`, `3:5086`) with `Harga Reguler Default` locked ON (`3:5090`). Backend remains sole pricing authority once pengurus define exact member discount or cooperative-pricing rules.
2. **Membership Rejection, Revision & Revocation Criteria (`PD-11` / `GAP-10` — `UI-CR-08`, `UI-CR-09`):** Formalize permissible re-submission limits after rejection, temporary suspension cooldowns, and revocation approval hierarchy before activating destructive actions in production.
3. **Complaint Resolution States & Chat Retention Privacy (`GAP-14` / `PD-13` — `UI-CR-05`, `UI-CR-11`):** Confirm exact ticket workflow transitions, escalation SLA thresholds, redaction retention TTL for support transcripts, and staff permission boundaries between `Petugas CRM`, `Kasir`, and `Admin Organisasi`.
4. **Figma Starter Plan Page Consolidation & Icon Rights:** Carried forward from [handoff-ux00-ux01.md](handoff-ux00-ux01.md) & [handoff-ux02.md](handoff-ux02.md) — `02 Staff Admin` (`2:3`) houses both UX-02 and UX-03 under the 3-page Starter cap; RAUT commercial icon licensing must be confirmed prior to release.


## Integration correction — 27 November 2026, UX-07..09

Current outstanding snapshot corrected to9unpaid / Rp542.000, distinct from historical period/cohort amounts. Rp32.740.000 is30-day linked customer spend; anonymous216receipts / Rp14.320.000 is separate, all-sale totalRp47.060.000 for the same scope/window. Never manufacture anonymous profiles or merge receipts without identity evidence. Cashier lookup navigation now hides organization management/report destinations. Special member pricing and membership policies remain unapproved; G1 Pending.
