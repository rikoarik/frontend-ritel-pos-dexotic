# Consolidated design review — UX-07, UX-08 and UX-09

27 November 2026 · **DRAFT / PENDING REVIEW · G1 Pending**. All UX-07, UX-08, and UX-09 sections, cross-module prototypes, visual/copy fixes, and module handoffs are completed and submitted for Product Owner / Pengurus review. No frontend or backend work is authorized, and UX-10 has not started.

Figma: [Ritel POS — UI/UX](https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel-POS-UI-UX), page `02 Staff Admin` (`2:3`). Existing three pages retained.

## Ownership and sequence

| Owner | Module | Exclusive section | Entry |
|---|---|---|---|
| Subagent01 | UX-07 Supplier & Procurement | `25:41038` | `25:43112` |
| Subagent02 | UX-08 Reports & Analytics | `25:41039` | `25:42981` |
| Subagent03 | UX-09 Settings & Access Management | `25:41040` | `25:41158` |
| Main coordinating agent | Shared fixture, predecessor corrections, documentation, navigation/integration and consolidated review | Existing sections and global links | This record |

The latest user instruction overrides old scheduling labels: UX-09 means Settings, not Customer. Customer `UI-CU-*` requirements remain deferred with IDs intact. This is not product or gate approval. No two agents edit the same master. Existing component masters are reused without visual edits; shared navigation is wired on screen instances because Figma rejects cross-page prototype destinations from Foundations masters.

## UX-04 / UX-05 / UX-06 verification before construction

The coordinator read the completed handoffs and inspected the live file: 12 sections / **56 editable frames**, comprising POS18, Orders18 and Inventory20. Frames contain native text, instances and Auto Layout containers; prototype destination existence was checked with no missing destination at this point. All existing draft modules remain unapproved. Existing sources contained blocking inconsistencies, corrected locally without rebuilding modules:

| Finding | Targeted resolution |
|---|---|
| POS history includes TRX-081-043 but still totals42 / Rp4.825.000 | History `19:32242` now explicitly10:14,43 / Rp4.932.000, direct35 / Rp4.082.000 +pickup8 / Rp850.000. Pre-sale reports/shift close retain42 at10:10. |
| Unpaid amounts420k and counts3/4 do not reconcile with stock reservations | Shared nine-order fixture reconciles exactly to all eight SKU reservation balances; current9/Rp542.000, ready4/Rp316.000. Admin/CRM/POS/Orders text corrected. |
| Admin low-stock count6 and `pcs` differ from UX-06 | Two low-stock SKUs; Gula in bungkus and Minyak2L in pouch. |
| Three responsive frames render Inter | `19:36645`, `21:40306`, `21:40448` corrected to Figtree while preserving IBM Plex Mono. |
| UX-02 approval path bypasses UX-06 stale-opname guard | Approval actions now route to conflict/recount review (`19:38348` / `21:40448`); misleading approved toast replaced with recount notice. |
| LedgerTRX-081-042 contradicts sales channel/time | History treats042 as direct sale; ledger time09:58 aligns with history and post09:20 stocktake conflict. |
| Cashier screen inherits full organization navigation | Organization reports, costs, CRM/member management and settings destinations hidden on cashier navigation instances. This is design intent, not a security test. |

ORD-2026-0209 remains a separate dated historical no-show review snapshot; it is not an additional current reservation. Historical ORD-2026-0194 keeps its Rp142.000 snapshot and historical Kecap priceRp22.000. Current master priceRp18.500 cannot rewrite a historic receipt. Snapshot dates and branches are recorded in [fixture-ux07-ux09.md](fixture-ux07-ux09.md).

## Cross-module contracts for design

- **Receiving → Inventory:** draft and rejected goods create no stock movement. Confirm one receipt once, retain document/line references, show result-check recovery after uncertain response. SJ042 acceptedGula19 and Minyak2L12 adds only those quantities. Keep `Fisik Layak`, `Direservasi`, `Tersedia Jual`, and `Non-Layak/Rusak` separate. Receiving cannot change retail prices or create a second damage/return movement for never-stocked rejected goods.
- **Reports → POS / Orders:** completed sales use completion time, not order creation. Pending orders, holds and cancelled/expired unpaid orders contribute zero revenue. PendingRET004 contributes zero realized refund. Cash is opening +posted cash sales −posted authorized cash refunds, compared with counted cash. Date/store/channel filters and export use the same authorized scope.
- **Reports → CRM:** 30-day linked spendRp32.740.000 and anonymousRp14.320.000 are distinct; all-sale totalRp47.060.000. Anonymous216 receipts do not become216 customer profiles. Current unpaid snapshot is distinct from period-cohort statistics.
- **Reports → Inventory / Supplier:** per-SKU/per-unit quantities, as-of stock versus event-period movements, accepted/rejected quantities with denominators. Do not add sak/botol/kg into one stock KPI. No margin, profit, payable balance, unreliable inventory value or on-time delivery score.
- **Settings → UX-02 / UX-03:** retain one canonical form for profile/hours/publication, team/invitations/grants, preset roles, account/sessions and member records. New settings index links to those forms; org audit is separated from platform audit. Last-admin, active-shift revocation, destructive confirmation and dirty-form protection remain explicit.
- **Roles:** org administrator may access only granted stores in their organization; store manager sees assigned stores. Report/export access does not imply private purchase-cost or PII access. Cashier owns only assigned store/shift tasks. Platform Superadmin never acquires tenant operational permissions through this workspace.

## Open policy and review dependencies

| Decision | Current treatment | Review owner |
|---|---|---|
| RAUT commercial license | Reused thin vectors for design; rights still unresolved before commercial distribution | Product owner / asset owner |
| Supplier returns after posting | Reference/disposition design only; stock/accounting actions remain gated | Product + stock operations |
| Refund and shift variance/closure rules | Pending request separate from realized refunds; no tolerance invented | Pengurus / cashier operations |
| Staff post-prepare cancel / no-show expiry | No automated cancellation or reservation release enabled | Pengurus / order operations |
| Custom roles | Documented proposal; preset role/grant management reused | Product + security lead |
| Special member prices / fractional units / formal PO / payable accounting / QRIS / delivery | Inactive/outside approved pilot | Product owner |
| Detailed scope/permission matrix, privacy, retention, reset/session policy | UI intent only; backend contracts and enforcement tests still required | Product + engineering |
| Export formats/authorization/data volume | Requested design flow; no implemented download or API is implied | Product + engineering |

## QA evidence and limits

Coordinator personally inspected corrected predecessor screens at1×: POS history1440×900, Orders queue1440×900, Inventory tablet768×1024, Admin overview1440×900, and initial new Supplier/Reports/Settings compositions. Each section owner must inspect every primary screen at its own dimensions and record actual checks/fixes in their handoff. Programmatic bounds/font/link checks complement screenshots; neither establishes screen-reader behavior, runtime security, transactions, user testing or production readiness.

The local `AGENTS.md` references `RTK.md`, but that file was absent in this project and checked ancestors; the installed `rtk` binary was present. No missing instruction content was invented. Relevant project source documents and official Astryx skill/templates were read. The project is a document/design workspace, not a Git repository.

## Submission checklist & final verification (`2:3` Sections `23–25`)

| Module | Section ID | Frames (`1440 / Tablet / Mobile`) | Prototype Links (`rxZero` / `broken`) | Flows Cleaned (`1440` & `390`) | Handoff |
|---|---|---|---|---|---|
| UX-07 Supplier & Goods Receiving | `25:41038` (`Sec 23`) | **39** (`22` Desktop / `2` Tablet / `15` Mobile) | **271** (`0` unlinked / `0` broken) | `25:43112` & `25:58893` | [handoff-ux07.md](handoff-ux07.md) |
| UX-08 Reports & Analytics | `25:41039` (`Sec 24`) | **31** (`24` Desktop / `2` Tablet / `5` Mobile) | **406** (`0` unlinked / `0` broken) | `25:42981` & `25:60793` | [handoff-ux08.md](handoff-ux08.md) |
| UX-09 Settings & Access Management | `25:41040` (`Sec 25`) | **33** (`14` Desktop / `2` Tablet / `17` Mobile) | **214** (`0` unlinked / `0` broken) | `25:41158` & `25:50770` | [handoff-ux09.md](handoff-ux09.md) |

- **Consolidated Completion Fixes Applied:**
  - Cleaned page `2:3` `flowStartingPoints` from 36 duplicated `UX-06` / `Flow 1–2` placeholders down to **`16` canonical Desktop + Mobile flows** covering `UX-02` through `UX-09`.
  - Connected `UI-IN-14` (`19:37186` & `19:39947`) directly to UX-07 Receiving (`25:54584` & `25:58961`), wired all `15` tablet/mobile UX-07 frames and `UI-RP-21` (`25:63925`), and wired back-office `WorkspaceSideNav` items (`Pemasok`, `Laporan`, `Pengaturan`) across non-cashier modules while keeping cashier permission boundaries restricted.
  - Fixed `25:54584` `ReceivingLines` (`1128px` flush table width), `25:60793` `MobileSummary` `HUG` padding, `25:67785` frame state naming (`Kosong`), `TRX-081-042` timestamp alignment (`09:58`), UX-08 honest row pagination counts, and all `6` text spacing/Rupiah typos.
  - **Audit Result (post-final edit):** **`0` overflow**, **`0` Inter fonts**, **`0` invisible text**, **`0` banned strings**, **`0` unlinked frames**, **`0` broken links**. Reconciled in [screen-registry.md](screen-registry.md) and [DESIGN.md](DESIGN.md). **Gate `G1` remains Pending. UX-10 has not started.**
