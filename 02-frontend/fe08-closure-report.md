# FE-08 Closure Handoff — Reports, Settings & Audit

**State:** Implementation and mock verification complete; stopped for review. This is not a G1 decision and does not approve the UX-08/09 handoffs. No FE-09, backend integration, or global gate advancement was started.

## Scope delivered

- **UX-08 Reports (`UI-RP-01..04`, `UI-RP-11..23`):** canonical `/reports/*` routes, overview/sales/shift/inventory/product/returns/customer/receiving/store/trend/movement views, date/store filters, unsupported-period/empty/denied states, scoped store navigation, source-backed tables, and a read-only `TRX-081-042` detail drawer with Escape and focus restoration. Export is disabled because no file generation/queue contract exists.
- **UX-09 Settings & Audit (`UI-ST-01..16`, organization activity):** `/settings` hub, `/settings/pos`, `/settings/policies`, `/settings/membership`, `/settings/notifications`, `/settings/chat`, `/audit`, `/audit/:id`, plus `/account/security` mapped to the existing read-only account view. Existing admin navigation still opens the store profile at `/settings/store`; the hub is reachable from the existing settings sub-navigation as “Pusat Pengaturan.”
- Role access is default-deny and follows current grants: Admin only for reports and organization settings/audit. Operations and cashier do not have those grants and direct routes are denied. No new role or permission was introduced. Settings values without approved mock mutations remain read-only; policy switches and saves stay disabled. Notification/chat configuration stays unavailable rather than guessed.
- `CandidateApi.reports` and report DTO types are mock-preview frontend interfaces only. No integration contract was approved or added to backend work.

## Data, calculations, and known mismatches

- The overview and reports use Snapshot A only: 27 Nov 2026 10:10 WIB, 42 paid transactions / Rp4.825.000 (34 direct / Rp3.975.000; 8 pickup / Rp850.000), 9 active unpaid orders / Rp542.000 shown separately, recorded refund Rp0, expected cash Rp5.125.000. Pending `RET-2026-004` is not counted as a refund. Date bounds are inclusive in the UI and exclusive at the adapter boundary; timezone copy states store WIB.
- Supported weekly trend uses the source fixture values for 21–27 Nov (total Rp13.140.000); monthly trend uses Rp47.060.000. Product/category values are derived only from the report seed and existing product categories. Category velocity is explicitly unavailable. Inventory is labeled a current as-of snapshot, not a historical balance or valuation.
- `SHF-080` displays the existing POS fixture value (45 transactions, Rp5.140.000). UX-08 text states 48 transactions for the same amount. The source fixture has 38 direct + 7 pickup = 45. The report preserves the executable fixture and records the design-source discrepancy; no historical fixture was changed.
- Snapshot B (after `TRX-081-043`, 43 / Rp4.932.000) is not combined with Snapshot A. The UX-08 report registry/handoff specifies Snapshot A for `UI-RP-01` and does not require a report time-cutoff selector; Snapshot B belongs to the POS receipt preview (`UI-ST-02`). Settings saves remain unavailable.
- The Figma audit frame shows 24 activity rows; the existing authorized mock source provides three actual `AdminData.activity` events, all on 27 Nov. The audit uses only these three records and supports date, actor, action, and text filters. It does not synthesize the other 21 rows or historical timestamps. Current mock audit data is store-scoped, not a complete organization-wide history.
- No purchase costs, margin, accounting/payables, customer PII, or cross-scope report totals are exposed. Export, settings persistence, destructive/policy actions, and external messaging remain unavailable/disabled.

## Visual and interaction evidence

Thirty reduced-motion captures were taken from the frozen preview at `1440×900`, `1024×768`, `768×1024`, `390×844`, and `360×800` for overview, sales detail, trends, settings hub, policies, and audit. `results.json` reports **0 page errors, 0 horizontal overflows, 0 unlabeled form controls, 0 unnamed actions**. Reference comparisons used live Figma `e7EEYLU4Z3V6CxIwEXPoXw` frames `25:42981` (overview), `25:44222` (sales), `25:41158` (settings hub), and `25:47411` (audit). Shell, typography, grouping, cards, tables, and report hierarchy were compared; the settings hub uses a three-column desktop grouping. The material audit data-density gap (3 actual rows vs 24 design rows) is retained and documented. These comparisons are against current live Figma frames, not historical RC 1.1 parity.

Evidence:

- Capture script and manifest: [`fe08-parity/capture.mjs`](fe08-parity/capture.mjs), [`fe08-parity/captures/results.json`](fe08-parity/captures/results.json).
- Desktop report: [`reports-overview-desktop-1440x900.png`](fe08-parity/captures/reports-overview-desktop-1440x900.png), [`reports-sales-detail-desktop-1440x900.png`](fe08-parity/captures/reports-sales-detail-desktop-1440x900.png).
- Desktop settings: [`settings-index-desktop-1440x900.png`](fe08-parity/captures/settings-index-desktop-1440x900.png), [`settings-policies-desktop-1440x900.png`](fe08-parity/captures/settings-policies-desktop-1440x900.png), [`settings-audit-desktop-1440x900.png`](fe08-parity/captures/settings-audit-desktop-1440x900.png).
- Mobile: [`reports-overview-mobile-390x844.png`](fe08-parity/captures/reports-overview-mobile-390x844.png), [`settings-audit-mobile-390x844.png`](fe08-parity/captures/settings-audit-mobile-390x844.png).

Interaction/E2E covers supported and unsupported date windows, disabled export, read-only transaction drawer, Escape/focus restoration, policy locks, audit date/reset/detail, Operations/cashier denial, mobile bounds, and reduced motion. This is an automated DOM/keyboard check, not a complete WCAG or screen-reader certification.

## Verification on frozen `mock-preview` build

- `npm run typecheck`: PASS.
- `npm run lint`: PASS (zero warnings).
- `npm test`: PASS, **25 files / 163 tests**.
- `npm run build`: PASS, Vite transformed **2,541 modules**. Existing large-chunk warning remains (main JS ~711 kB minified).
- `npx vite build`: rejected by stage guard as intended (`Only the mock-preview build is available in this stage`).
- `npx @astryxdesign/cli doctor --built dist`: PASS (**17 pass / 0 warn / 0 fail / 12 info**).
- `npm run test:e2e -- --workers=4`: PASS, **50/50**, default four-worker run.
- `git diff --check`: PASS.
- Protected comparison against baseline `c08bfb9`: **0 changes under `frontend/src/features/{crm,inventory,pos,suppliers}` and no edits to their POS/inventory/supplier historical fixture files**. Existing Admin profile navigation is preserved; routes now provide an explicit link to the new hub. Existing Admin E2E and all CRM/POS/inventory/supplier E2E pass in the full suite.

## Remaining limitations and review boundary

- UX-08/09 design handoffs remain `DRAFT / PENDING REVIEW`; historical RC 1.1 visual parity is not verified.
- Gross/net return treatment, shift tolerance (`PD-11`), report cost grants, exports/format/backend support, custom role engine, special member tariffs, expiry automation, post-prepare cancellation, and settings mutations remain unresolved/locked.
- SHF-080's design-versus-fixture count mismatch and 3-versus-24 audit-record gap remain visible limitations. Snapshot B selection is not part of the UX-08 report acceptance scope.
- The mock cannot establish server-side authorization, data completeness, audit retention, or production export behavior.

**Review readiness:** The verified implementation is ready for scoped product/design/FE review. No approval gate was advanced. Stop here; do not start FE-09 or backend integration.

---

## Targeted closure verification — frozen commit `7cec50a49653ed85a6759ab23e8b9f243c892a66`

**Result:** The targeted checks below found no in-scope product defect. One audit-filter browser test was added because the earlier evidence exercised search/reset and date filtering but not actor/action selection together. That test changes verification coverage only; application behavior and fixtures are unchanged. Historical/current Figma frames were inspected read-only. No design, report seed, POS, CRM, inventory, supplier, or audit fixture was edited.

### 1. Calculation and source-of-truth findings

Report totals must be read as a mixture of **historical design snapshots** and **live current mock-state views**. The code explicitly labels Snapshot A, weekly/monthly totals, and product sales as fixture aggregates that are not rebuilt from the partial POS transaction seed. The adapter reads current shared mock state for inventory, ledger movements, submitted return requests, and recorded supplier receiving documents. The active/closed shift row is source-backed, but Snapshot A's count/variance is applied to SHF-081 in the report read model. This is not a production transaction warehouse, and a full ledger-to-report reconciliation cannot be proven from the partial transaction seed.

Exact calculations (IDR; no fractional arithmetic and no rounding step exists; `Intl.NumberFormat('id-ID')` formats integer amounts only):

| Check | Calculation | Result |
|---|---:|---:|
| Paid channel total | Rp3.975.000 direct + Rp850.000 pickup | **Rp4.825.000** |
| Paid count | 34 direct + 8 pickup | **42 transactions** |
| Snapshot A hourly total | Rp240.000 + Rp950.000 + Rp3.360.000 + Rp275.000 | **Rp4.825.000** |
| SHF-081 expected cash | Rp300.000 opening + Rp4.825.000 paid cash − Rp0 approved refunds/cash-outs represented | **Rp5.125.000** |
| SHF-081 variance | Rp5.120.000 counted − Rp5.125.000 expected | **−Rp5.000** |
| Product aggregate | 8 seeded product amounts (sum in `reports.test.ts`) | **Rp4.825.000** |
| Category aggregate | Beras & Pokok Rp2.322.000 + Minyak & Bumbu Rp1.519.000 + Gula & Pemanis Rp340.000 + Protein Segar Rp644.000 | **Rp4.825.000** |
| Weekly chart | Rp480.000 + Rp620.000 + Rp350.000 + Rp583.000 + Rp1.000.000 + Rp5.282.000 + Rp4.825.000 | **Rp13.140.000** |
| 26 Nov chart composition | SHF-080 Rp5.140.000 + TRX-079-018 Rp142.000 | **Rp5.282.000** |
| Snapshot B | Snapshot A Rp4.825.000 + TRX-081-043 Rp107.000 | **Rp4.932.000**; expected cash Rp300.000 + Rp4.932.000 = **Rp5.232.000** |

The product and category sums match, and weekly source amounts sum to the documented chart total. Monthly Rp47.060.000 is a fixed 30-day snapshot, not a recomputation from the seven-day chart. Returns are separated: `RET-2026-004` Rp18.500 is pending and contributes **Rp0** to recorded refund/net sales. Refund netting is only defined in the handoff as completed paid sales less authorized posted refunds; the unresolved return policy prevents converting the pending request to a refund.

The UI date filter uses an inclusive displayed end date and `ReportsWorkspace` advances it one day for the adapter's exclusive end. Only the documented day/week/month windows return report aggregates; other valid windows return a truthful unsupported/empty state. Incomplete or reversed UI ranges fail validation. The date inputs have Apply; report screens do not specify or implement a separate Reset or free-text search. Navigating without query parameters restores the route's default window. Audit filters update in place and do have Reset.

### 2. Cross-module consistency and exclusions

- **POS → sales detail:** `TRX-081-042` is read from shared `context.posSales`; its detail is Rp72.000 at 09:58, on SHF-081, with the actual POS sale ledger mutation of −1 sak. It is explicitly read-only.
- **Paid orders / online orders:** the UX-08 paid aggregate is Snapshot A (42 paid). The separate active-unpaid widget is filtered to `paymentStatus === 'Belum Lunas'` and excludes `CANCELLED` and `EXPIRED`; its amount/count stay outside paid sales and cash. Approved fixture rules say cancellations/expired unpaid orders contribute zero and pending refunds contribute zero. This unpaid widget is an as-of active-order list, not a historical paid-order aggregation.
- **Returns:** report rows come from actual `context.posReturns` within the selected dates. Pending `RET-2026-004` remains a request; approved refund total is the Snapshot A value Rp0. Gross/net return policy is unresolved.
- **Shifts:** SHF-081 and SHF-080 come from existing POS shift seeds. SHF-081 report count and monetary snapshot match its existing 42 / Rp4.825m shift data. SHF-080 count follows the executable POS fixture (45), not the design's 48 (see mismatch below).
- **Inventory movements / receiving:** stock rows and ledger entries are projected from the same mock context used by inventory/POS. Receiving report includes only actual `Tercatat` receipt documents in range (the test verifies SJ-2026-041/040/039). Unit quantities remain separate, and reports omit purchase cost/stock valuation. Snapshot inventory is current-as-of, not historical as-of the chosen report date.
- **No false reconciliation claim:** report Snapshot A, the partial POS transaction seed, seven-day chart, and 30-day snapshot are distinct seeded representations. Existing tests prove the known matching examples and that reads do not mutate inventory or sales. The available fixtures do not contain all 42 POS rows nor the full transaction/audit history, so end-to-end aggregate reconstruction is not possible without fabricating records.

### 3. Discrepancies and specification decision

- **SHF-080 (48 in UX-08 vs 45 in POS fixture):** current `pos.ts` says 38 direct + 7 pickup = 45, amount Rp4.320.000 + Rp820.000 = Rp5.140.000. UX-08 fixture text says 48 at that same amount. Its daily Rp5.282.000 is consistent by value with Rp5.140.000 + TRX-079-018 Rp142.000, but count would be 45 + 1 = 46 from executable fixtures versus 48 + 1 = 49 from UX text. The divergence originates in the design fixture/handoff count, not a report calculation. No three transactions are inferred or created; report row uses 45.
- **Audit (24 design records vs 3 mock events):** design frames have a 24-row presentation; the clean mock seed has exactly three actual events (`shift-081`, `opname-019`, `member-148`). UX-09 fixture text also includes event identifiers/context absent from the actual store mock. UI lists only available events, scopes details to current store, and states that additional audit details are not created. No missing 21 records or dates are synthesized. Actual CRM profile edits may append real in-session `profileAudit` events through their existing mock action; that does not turn the seeded history into 24 events.
- **Snapshot B selection:** **not required by existing UX-08 report specs.** The report handoff's UI-RP-01 source explicitly names Snapshot A; its screen registry contains date/store filter, not an as-of snapshot selector. Snapshot B describes the after-sale POS state and is reused for UX-09 `UI-ST-02` receipt preview (`TRX-081-043`). Therefore there is no FE-08 report selector gap; combining B into A would be incorrect. Its expected cash is Rp5.232.000, and the pre-sale counted cash from A cannot be carried forward.

### 4. Screen-by-screen mock verification

| Screen group | Verified behavior / source | Review result |
|---|---|---|
| `UI-RP-01` overview | Snapshot A KPIs, hourly chart, active unpaid orders, WIB label | Matches exact snapshot; unpaid separate |
| `UI-RP-02` sales | Direct/pickup split, product rows, disabled export; detail drawer `TRX-081-042` | Read-only source detail; Escape returns focus |
| `UI-RP-03` shifts | SHF-081 cash calculation and SHF-080 seeded record | SHF-080 count discrepancy disclosed |
| `UI-RP-04` inventory | Current shared products, units kept separate, no cost | Current-as-of only; not historical balances |
| `UI-RP-11/18` product/category | Product seed; categories mapped through existing product master | Totals both Rp4.825m; category velocity unavailable |
| `UI-RP-12` returns | Actual requests; pending request separate from posted refunds | Rp18.500 request, Rp0 refund; policy unresolved |
| `UI-RP-13` customers | Existing CRM summary fixture | Historical aggregate only; not a new transaction calculation |
| `UI-RP-14` receiving | Actual recorded receipts from shared supplier mock state | SJ-041/040/039 in fixture; no private purchase cost |
| `UI-RP-15` store comparison | Only authorized stores; draft store totals unavailable | No invented rank/trend; missing totals stay null |
| `UI-RP-16/19` trends | Seven-day and 30-day report snapshots | Exact static totals; not a dynamic POS recomputation |
| `UI-RP-17` stock movements | Actual mock ledger and stocktake rows by date | Source-backed; current mock history completeness limited |
| `UI-RP-20` definitions/filters/export | Definitions visible; date/store filter; export disabled | Apply, validation, inclusive/exclusive boundary, unsupported empty verified; no Reset/search specified for reports |
| `UI-RP-21` permission changed | Safe denied/revoked state | Values omitted when denied/revoked |
| `UI-RP-22/23` unpaid orders/detail | Separate unpaid rows and actual read-only POS detail | No edit/refund/return action exposed |
| `UI-ST-01` settings hub | Three grouped navigation areas | Links to canonical routes |
| `UI-ST-02` POS/receipt | TRX-081-043 receipt preview Rp107.000 | Preview only; save disabled; no false success |
| `UI-ST-03/04` policies/membership | Active baseline labels and unapproved toggles | Unapproved switches disabled; pricing policy remains locked |
| `UI-ST-05/13` notification/chat | No matching mock configuration | Explicit unavailable state; no fabricated setup |
| `UI-ST-06/07` audit list/detail | Three seeded events, text/date/actor/action filter, store scope, read-only detail | Search/filter/reset and empty state verified; only actual events shown |
| `UI-ST-08..16` safety/guards | Existing canonical screens or policy-locked/unavailable FE-08 states | No access mutation, policy unlock, or unsupported save added |

For `UI-AD-*` surfaces linked from the hub, FE-08 routes to existing Admin implementations; this verification did not change those workflows. Settings/audit and report paths are classified as Admin-only in existing `canOpenArea`; direct Operations/cashier report and settings navigation is denied before values are rendered. The `api.reports` and `api.admin` adapters also call `requireStore(..., ['admin'])`, so UI hiding is not the only check. Reports contain no private HPP/cost fields or customer contact details. No separate report cost grant exists in the present access model; that product decision remains unresolved, with costs omitted.

### 5. Motion, accessibility, architecture and file-size review

- Reports drawer uses the existing modal-focus hook, traps/restores focus, closes on Escape, and animates using `--rp-motion-enter`/`--rp-motion-ease`. Report/settings CSS uses semantic `--rp-*` tokens and shared control styles. `motion.css` owns timing and reduced-motion token overrides; the report drawer/series transitions are removed under reduced motion. Audit filter controls are labelled; audit detail contains no write action. Existing capture manifest records zero unlabeled form controls/unnamed actions and zero overflow at five desktop/tablet/mobile sizes. The focused Playwright case confirms return focus and reduced-motion mode. This remains automated browser/DOM evidence, not full WCAG or screen-reader certification.
- Feature files own report and settings/audit UI; reports contracts/seeds/mock service are separated from UI; components are reused from `features/ui`/design; report/settings copy is centralized under `frontend/src/copy/`. No direct fixture imports occur in report presentation. Shared mock state is read through the typed adapter.
- Line-count review of every FE-08 frontend path changed since protected baseline `c08bfb9` found **25 files; maximum 366 lines (`ReportsScreens.tsx`); none exceeds 500**, so no decomposition was justified. Full path/count inventory is recorded in the code-review appendix below. `WorkspacePages.tsx` (225) is route composition and remains below the review threshold.

### 6. Targeted verification on this closure pass

- Existing frozen-build suite on target commit `7cec50a...`: typecheck/lint pass; unit/integration **25 files / 163 tests**; mock-preview build pass; default build stage guard pass; Astryx Doctor **17 pass / 0 warn / 0 fail / 12 info**; default four-worker Playwright **50/50**; 30 reduced-motion captures across 5 viewports; protected CRM/inventory/POS/supplier comparison clean. See the verification section above for evidence locations and limits.
- Additional report/settings tests: **3 files / 19 tests passed** (`ReportsScreens.test.tsx`, `settings.test.tsx`, `application/reports.test.ts`). Covers sums, source mapping, role denial, no mutation, unsupported date behavior and seed-backed views.
- Additional FE-08 Playwright file after adding actor/action coverage: **6/6 passed** using the configured Chromium browser (Playwright config serializes this project to one worker even with `--workers=4`). Covers report date/empty/restore behavior, disabled export, read-only drawer and focus restoration, locked settings, audit search/filter/reset/detail, Operations/cashier denial and mobile reduced motion.
- `git diff --check`: run after documentation update; no application implementation was changed in this closure verification.

### 7. Changed files and line counts

FE-08 frontend source sizes at the frozen target commit (all below 500 lines):

| File | Lines | File | Lines |
|---|---:|---|---:|
| `frontend/src/app/WorkspacePages.tsx` | 225 | `frontend/src/app/navigation.ts` | 104 |
| `frontend/src/application/access.ts` | 59 | `frontend/src/application/contracts.ts` | 10 |
| `frontend/src/application/contracts/api.ts` | 94 | `frontend/src/application/contracts/reports.ts` | 55 |
| `frontend/src/application/fixtures.ts` | 11 | `frontend/src/application/fixtures/reports.ts` | 51 |
| `frontend/src/application/mock.ts` | 22 | `frontend/src/application/mock/reports.ts` | 124 |
| `frontend/src/application/reports.test.ts` | 99 | `frontend/src/copy/admin.ts` | 299 |
| `frontend/src/copy/apiErrors.ts` | 70 | `frontend/src/copy/common.ts` | 152 |
| `frontend/src/copy/reports.ts` | 100 | `frontend/src/copy/settings.ts` | 111 |
| `frontend/src/features/ReportsScreens.tsx` | 366 | `frontend/src/features/admin/settingsLayout.tsx` | 33 |
| `frontend/src/features/reports.css` | 126 | `frontend/src/features/reports/ReportsScreens.test.tsx` | 151 |
| `frontend/src/features/reports/types.ts` | 51 | `frontend/src/features/settings/SettingsAuditScreens.tsx` | 209 |
| `frontend/src/features/settings/settings.css` | 77 | `frontend/src/features/settings/settings.test.tsx` | 76 |
| `frontend/tests/e2e/fe08.spec.ts` | 88 at target commit; 116 after added audit test | | |

This closure commit updates only `02-frontend/fe08-closure-report.md`, `CHECKPOINT.md`, and the targeted `frontend/tests/e2e/fe08.spec.ts` verification case. It does not alter product logic, historical fixtures, or protected feature files.

### 8. Remaining limitations and scoped readiness

- Historical RC 1.1 visual parity remains unverified; visual comparison is to current live Figma frames. Existing visual evidence demonstrates hierarchy/responsive layout, not pixel-identical historical parity.
- Full report-total reconciliation against POS is unavailable because 42 underlying transaction records and complete historical audit/ledger coverage are not present in fixtures. Static Snapshot A and daily/monthly aggregates remain explicit snapshots.
- Keep unresolved: SHF-080 48-vs-45 historical design/fixture discrepancy; 24-vs-3 audit history gap; gross/net return and shift policies; report export; cost grant decision; custom role and settings-write policies; backend API and backend integration; mock authorization limits.
- No implementation defect was fixed because none was verified. No FE-09, backend integration, or approval-gate advancement occurred.

**Scoped approval readiness:** Evidence is ready for FE-08 mock-scope product/design/FE review. This verification does not grant G1, approve UX handoffs, or mark the workstream accepted. Stop for review.
