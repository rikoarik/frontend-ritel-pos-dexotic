# FE-08 Execution Plan — Reports, Settings & Audit

**Status:** FE-08 mock frontend execution was explicitly authorized by the product owner on 29 November 2026, completed against this plan, and stopped for review. UX-08 and UX-09 handoffs remain `DRAFT / PENDING REVIEW`; implementation does not approve those designs or advance global G1. No backend integration is included. See [`fe08-closure-report.md`](fe08-closure-report.md) for evidence and remaining gaps.

## Scope from the roadmap

The actual FE-08 row in [`implementation-plan.md`](implementation-plan.md) is “Reports/settings/audit: aggregation DTO, filters, drilldown, policy gates” with acceptance “No fake data production, disabled flag sesuai policy.” It maps to the UX-08 reporting surfaces and UX-09 settings/audit surfaces below. UX-09 consolidates and reuses existing UX-02/03 pages; it is not permission to rebuild those canonical screens or duplicate routes.

### UX-08 reports — Section 24 (`25:41039`), `UI-RP-01`–`04`, `UI-RP-11`–`23`

Design source: [`handoff-ux08.md`](../01-ui-ux/handoff-ux08.md), Figma file `e7EEYLU4Z3V6CxIwEXPoXw`; 31 frames, 406 prototype triggers. Registry/routes: [`screen-registry.md`](../01-ui-ux/screen-registry.md) and [`screen-route-map.md`](../01-ui-ux/screen-route-map.md). Canonical UX-08 paths from the registry are `/reports`, `/reports/sales`, `/reports/shifts`, `/reports/inventory`, `/reports/products`, `/reports/returns`, `/reports/customers`, `/reports/receiving`, `/reports/stores`, `/reports/trends`, and `/reports/stock-movements`. The route-map's flat legacy aliases are not added as duplicate routes. RP-20..23 are states/dialogs/drilldown attached to the relevant report routes, not additional dashboards.

| IDs | Scope and key Figma refs |
|---|---|
| RP-01..04 | Overview `25:42981` (+ `25:60931`, `25:60877`, `25:60793`); sales `25:44222`, empty `25:67785`; shifts/cash `25:48002`; inventory `25:47277` |
| RP-11..15 | Product/category `25:45028`, `25:60398`; returns/refunds `25:58358`; customer/member summary `25:58575`; supplier receiving `25:59512`; authorized store comparison `25:59727` |
| RP-16..19 | Daily/weekly `25:59938`; monthly `25:60618`; stock movement/opname `25:60173`; see registry for consolidated routes |
| RP-20..23 | Definitions/filter/export `25:61057`–`25:61523`, mobile `25:60850`, `25:68062`/`68079`/`68097`; revoked permission `25:63925`; unpaid orders `25:67570`; read-only `TRX-081-042` drilldown `25:68116` |

### UX-09 settings and organization audit — Section 25 (`25:41040`)

Design source: [`handoff-ux09.md`](../01-ui-ux/handoff-ux09.md), same Figma file; 33 frames, 214 links. `UI-ST-01`–`16` includes settings index, POS/receipt preview, pickup/inventory and membership policy views, notification preferences, organization audit, safety guards, account security, chatbot configuration and denied state. `UI-AD-03..11`, `UI-CR-06..09`, and the relevant profile/team/role screens are canonical reused surfaces. Use registry/handoff paths `/settings`, `/settings/pos`, `/settings/policies`, `/settings/membership`, `/settings/notifications`, `/audit`, `/audit/:id`, `/account/security`, `/settings/chat`; safety states are overlays. The route map has legacy flat aliases (`/pos`, `/policies`, `/membership`, `/notifications`) that collide with existing workspace areas or differ from the screen registry; do not add duplicate/colliding aliases. `/account/security` is an alias to the existing read-only Account screen only; session revoke/password mutation stays unavailable. Keep Platform Superadmin audit separate.

Figma anchors: index `25:41158`; POS config `25:41344` and save failure `25:58112`; policies `25:41526`; membership `25:41711`; notifications `25:42290`/saved `25:57953`; audit `25:47411`/detail `25:47611`; safety `25:47873`, `25:48118`, `25:48262`, `25:48389`; security `25:48459`; chat `25:50508`; denied `25:50644`. Mobile/tablet variants are listed in the handoff and registry; use those exact node IDs.

## Data and business invariants

Use synthetic design data only from [`fixture-ux07-ux09.md`](../01-ui-ux/fixture-ux07-ux09.md). Preserve snapshot boundaries and exact values:

- Snapshot A (27 Nov 2026 10:10 WIB): 42 paid sales, `Rp4.825.000` (34 direct / `Rp3.975.000`, 8 pickup / `Rp850.000`); opening `Rp300.000`, approved refunds `Rp0`, expected cash `Rp5.125.000`, counted `Rp5.120.000`, variance `−Rp5.000`, closure policy-held.
- Snapshot B (10:14 WIB): after `TRX-081-043`, 43 sales / `Rp4.932.000`; direct 35 / `Rp4.082.000`, pickup 8 / `Rp850.000`; expected cash `Rp5.232.000`. Never carry A's earlier count into B.
- Snapshot C is the separate FE-07 receiving task; do not combine it with sales snapshot B. Pending `RET-2026-004` (`Rp18.500`) is not a posted refund. Nine unpaid orders (`Rp542.000`) are outstanding-as-of data and never completed revenue/cash.
- Paid sales group by completed sale time in WIB, start inclusive/end exclusive. Net paid = completed gross minus authorized posted refunds. Pending requests, unpaid/cancelled/expired orders contribute zero. Do not calculate sales from current balances or sum unlike inventory units. No profit, margin, accounting statements, payable balances, unreliable stock valuation, or supplier on-time score.
- Report/store/export access is scope-bound and rechecked; cost and PII are separate redactions. Cashier sees own shift, not organization reports/settings. Superadmin access to tenant sales/PII is not implied. Report visibility never implies HPP/cost permission.
- Settings preserve safe existing policy defaults: cash and shift remain active; special member tariffs, expiry automation, post-prepare cancellation, custom roles, return/refund and shift-tolerance decisions stay locked. Protect the last active organization administrator; failed saves preserve drafts; audit is read-only and organization-scoped.
- Export states may only represent the designed mock queue (`Siapkan`/`Siap`/`Gagal`) if contract/policy permits; do not claim file delivery, production support, or backend authorization. No external WhatsApp/email actions, AI secrets/prompts, or transaction execution from settings.

## Existing code and dependencies to reconcile before any implementation

- Preserve app architecture and ownership documented in [`ARCHITECTURE.md`](../ARCHITECTURE.md), `frontend/src/app/WorkspacePages.tsx`, `frontend/src/app/navigation.ts`, `frontend/src/application/access.ts`, and the one-authoritative-state `createMockApi()` architecture. Existing workspace has platform audit/settings; do not route organization audit through platform features.
- Inspect current admin store/team/role and CRM membership components before wiring UX-09; reuse canonical `UI-AD-*` and `UI-CR-*` behavior. Route guards and adapter methods both enforce current grants. The UX-13 [`permission-matrix.md`](../01-ui-ux/permission-matrix.md) is candidate design only, default deny; it does not create grants.
- Read [`product-decision-log.md`](../01-ui-ux/product-decision-log.md), [`unresolved-issues.md`](../01-ui-ux/unresolved-issues.md), UX-08/09 handoffs and [`contract-handoff.md`](../04-integration/contract-handoff.md) before coding. Metrical gross/net return treatment, shift tolerance, report costs, exports, custom roles and policy mutations remain unresolved. Keep API/DTO shapes as proposals until FE/BE review; do not implement server contracts.
- Existing reporting routes are in route map, but feature source discovery currently finds no `frontend/src/features/reports` or organization-settings/audit feature. Confirm actual route/access wiring at implementation start; add only FE-08-owned modules, not unrelated platform/admin refactors.

## Execution sequence followed

1. Reconcile the requested role/action matrix against current `access.ts`, adapter policy, UX-13 candidate matrix and unresolved decisions. Record each existing grant and denial; default deny. Escalate unresolved choices for review and keep corresponding UI actions unavailable.
2. Map every approved RP/ST screen ID to route, Figma frame, fixture fields, role/scope and allowed action. Mark handoff states tied to unresolved policy as locked/read-only. Reuse shared tables, filters, drawers/dialogs, tokens, copy, icons and motion primitives.
3. Add domain-owned typed report/settings read DTOs and mock adapter operations over the existing authoritative state. Derive only metrics explicitly defined by fixture; do not fabricate missing periods, combine snapshots, infer historical quantities, or add production-like API behavior. Keep contract handoff proposals only.
4. Implement reports and read-only drilldowns/filters first; then approved settings/preferences and organization audit. Add route and adapter access checks, permission-revocation safe state, scoped redaction, and guarded draft/error/last-admin behaviors. Leave blocked policy toggles and external export/actions disabled.
5. Integrate routes/navigation with no duplicated UX-02/03 pages. Keep unrelated CRM, FE-07, platform, and backend files protected.

## Acceptance criteria reviewed for FE-08

- Every implemented RP/ST ID has a route/state mapping, reference frame, role/scope, exact fixture, and explicit pass/locked criterion. Consolidated IDs map to one canonical route/component.
- Totals reproduce the approved synthetic fixture exactly, including Snapshot A/B distinction, pending/unpaid separation, dates/timezone boundaries, store scope and unit safety. No fake production values or metrics.
- Direct-route and mock-adapter checks deny ungranted report/settings/audit data; cost and PII masking are independent; access revocation returns the designed safe state; cashier and platform boundaries are preserved.
- Audit is read-only and tenant/org scoped; settings draft/save failure and destructive guards work by pointer and keyboard; last-admin guard cannot be bypassed through the adapter.
- Unapproved policy switches and export delivery remain disabled; no state implies a policy decision, server persistence, or external side effect.
- Responsive visual review uses exact UX-08/09 handoff nodes at supported desktop/tablet/mobile sizes; keyboard, focus, accessibility semantics, reduced motion, error/recovery, and default four-worker Playwright are verified on a frozen build. Compare protected CRM/FE-07 baselines before handoff. A local visual match is not historical RC 1.1 parity.
- Full run and evidence are documented in progress/tasks/checkpoint and a FE-08 closure report. Stop for review after FE-08; do not advance a gate or start backend work.

## Open items and stop condition

Unresolved policy/design includes UX-08's gross/net refund treatment, PD-11 shift variance/returns, report cost grants, export data/format/backend support; UX-09's custom role engine, special member tariff, expiry automation and post-prepare cancellation. UX-08/09 handoffs remain G1 Pending. This mock implementation does not imply sign-off or approval. **Stop here for review: do not advance global gates, start FE-09, or implement backend integration.**
