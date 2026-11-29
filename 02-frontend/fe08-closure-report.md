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
- Snapshot B (after `TRX-081-043`, 43 / Rp4.932.000) is not combined with Snapshot A. The shipped report screens present Snapshot A; a separate time-cutoff/history selector for Snapshot B is not implemented. The exact POS preview values for `TRX-081-043` come from the UX-08/09 design fixture, but settings saves do not persist.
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
- Snapshot B is a documented but not separately selectable report state; SHF-080's design-versus-fixture count mismatch and 3-versus-24 audit-record gap remain visible limitations.
- The mock cannot establish server-side authorization, data completeness, audit retention, or production export behavior.

**Review readiness:** The verified implementation is ready for scoped product/design/FE review. No approval gate was advanced. Stop here; do not start FE-09 or backend integration.
