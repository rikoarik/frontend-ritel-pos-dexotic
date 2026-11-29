# Stage 02 frontend continuation — final handoff

**Baseline:** `a8a9007` on `main`
**Scope:** finish authorized mock frontend work after UX-10/11/12 review; stop at G2 for explicit frontend handoff review.
**Status:** public storefront/cart preview and staff mobile additions are verified; customer-authenticated checkout-to-reports journey is blocked by missing approved identity and order-creation contracts. No backend code or approval gate was changed.

## Requirement and screen coverage

| Area | Coverage and result |
|---|---|
| UX-10 storefront/catalog/chat/cart | Public landing, store catalog, product detail, search/category/reset, catalog ↔ deterministic chat cart synchronization, sold-out cap, unknown/closed store, truthful disabled checkout. Eight public products and O-C cart estimate Rp107.000 remain exact. Cart is in-memory preview; no order or reservation is created. |
| UX-11 customer auth/account/membership/orders | Presentational account screens exist but remain unmounted; customer sign-in, account/profile edits, membership decisions, order history/status/support, pickup code, recovery and confirmation remain gated. Current data gives personas and customer IDs, but no credentials/customer session, owner-scoped API, or authorized write. Staff authentication is not reused. |
| UX-12 customer responsive | Existing mobile storefront/chat and drawer, focus restoration, keyboard and reduced-motion behavior are covered by prior captures/tests. Approved local product photography remains unavailable; neutral placeholders remain. |
| UX-12 staff mobile | Implemented `UI-MB-ST-01` hub and `UI-MB-ST-02` four-bucket stock lookup per UX-12 Section 28 (Figma frames `29:76576`, `29:76709`). Operations/Admin see existing permitted tasks and inventory; Cashier sees only existing POS/pickup tasks and cannot open inventory lookup. Cost fields are omitted. |
| CRM, membership, POS, orders, inventory, supplier, reports/settings/audit | Refinement backlog reconciled against existing closure reports, captures and browser evidence. No new verified defect warranted repeat redesign. Existing fixture, role, business and policy boundaries remain. Full prior module test coverage ran again in the integrated suite. |

The customer-to-retail chain currently stops at **shared cart → checkout**. There is no approved customer-auth/session grant, ownership-scoped quote, current price/stock revalidation response, idempotent customer order creation, reservation binding, customer-safe status projection, or test-only customer account bootstrap. Therefore no truthful link exists from this cart to preparation, pickup, cashier payment, stock mutation or report inclusion. Existing staff order preparation, pickup settlement, stock and reporting flows remain independently verified; no seeded order or transaction was altered to simulate a customer-originated sale.

## Subagent outcomes

- **Customer Journey Completion:** audited authentication/session, account/profile, checkout/order confirmation, pickup/status/history, membership, catalog/chat synchronization and error/empty/recovery. Deterministic personas and orders have no passwords or customer identity grants. `customer-journey-audit.md` records exact blockers and safe contract needs; no customer fixtures or permissions were invented.
- **Outstanding Visual Refinement:** reconciled CRM/Membership, POS, orders, inventory, supplier, reports/settings/audit, and storefront evidence. Prior completed refinements were not repeated. The only authorized absent screens confirmed in UX-12 Section 28 were the staff mobile hub/lookup; those were implemented with the existing permission boundary. No fresh reproducible discrepancy was found in the other workstreams.
- **Architecture, Performance & Integration:** reviewed source ownership, >500-line files, routes, tokens, UI copy, motion, chunks, tests, access and module data consistency. Findings and measurements are recorded in `architecture-performance-audit.md`. No arbitrary decomposition or dependency change was made.
- **Coordinating integration:** added mobile route composition, redacted projection, customer lazy loading, tests, proposed integration contracts and the consolidated evidence below. The only new inventory feature is a read-only mobile lookup; existing inventory operations and fixtures are untouched.

## Visual and interaction evidence

New responsive captures at **390×844**:

- [Operations staff mobile hub](ux12-mobile-parity/staff-mobile-hub-operations-390.png)
- [Barcode-filtered stock lookup](ux12-mobile-parity/staff-mobile-stock-lookup-390.png)

The captures were inspected; the hub fits its mobile canvas, and the lookup displays the four bucket labels and values without horizontal overflow. Playwright exercises the native searchbox, task links, barcode filtering, role-filtered destinations, cost absence and denied direct route. Existing handoffs retain the earlier multi-viewport captures for CRM, POS, orders, inventory, suppliers, reports/settings and storefront. The staff screens follow the supplied live UX-12 Figma handoff; historical Figma RC 1.1 parity remains unverified. The current 390px screenshot is a targeted new capture, not a historical pixel-parity claim.

Keyboard-friendly native links/search semantics and reduced-motion behavior are covered by the UI and integrated project motion suite. This is not a complete axe/WCAG, screen-reader, cross-browser or device audit. The complete handoff reports exact routes and capture/testing limits; settled screenshots alone do not prove motion behavior.

## Architecture, access and performance

- New components: `StaffMobileHub.tsx` (45 lines) and `StaffMobileStockLookup.tsx` (67 lines). `WorkspacePages.tsx` is 245 lines, `application/access.ts` 60, and `App.tsx` 64. UI copy is centralized under `frontend/src/copy/`; components consume existing semantic tokens and design shell. Customer and staff mobile routes are lazy-loaded.
- Existing source files over 500 lines were reviewed and left intact: `PlatformShell.tsx` 811, `Organizations.tsx` 689, `Access.tsx` 563, `raut-icons.ts` 543. They retain coherent feature/shell/icon-catalog responsibilities; no mechanical extraction was justified for this batch. Architecture audit contains the broader source inventory and rationale.
- `mock-preview` build output: **2,553 modules**. Main JS chunk **729.90 kB minified / 230.32 kB gzip**; CustomerWorkspace **43.32 / 11.05 kB**; mobile hub **1.24 / 0.50 kB**; stock lookup **2.51 / 0.85 kB**. The main chunk still exceeds Vite's 500 kB warning threshold. The customer split reduced the main chunk versus the pre-split 762.55 / 236.68 kB artifact, but staff route/chunk composition and rebuilt dependency graph mean the final main chunk is 729.90 kB. No runtime Web Vitals/Lighthouse profile or coverage percentage is available; the repository has no coverage provider installed.
- HPP remains controlled by existing explicit grants. The new stock lookup is Operations/Admin only under existing inventory access; it selects public bucket fields and excludes `privateHpp`. Cashier route denial is verified both in page composition and direct-route E2E. No grant was broadened.
- Single shared mock state remains authoritative. No mock fixtures or API implementations were changed by this continuation. Customer preview sees public price/sellable values only; there is no checkout mutation.

## Verification — frozen mock-preview build

The app build was produced before the final browser run; later changes were tests/docs only.

| Check | Result |
|---|---|
| `npm run typecheck` | PASS |
| `npm run lint` | PASS, zero warnings |
| `npm test -- --run` | PASS, **30 files / 181 tests** |
| `npm run build` (`mock-preview`) | PASS, 2,553 modules; large-chunk warning remains |
| `npx vite build` | Correctly rejected: `Only the mock-preview build is available in this stage.` |
| `npx @astryxdesign/cli doctor --built dist` | PASS, **17 pass / 0 warn / 0 fail / 12 info** |
| Playwright default four-worker suite | PASS, **58/58**, 25.7 seconds |
| Focused UX-12 E2E | Included above; Operations stock lookup and Cashier denial both pass |
| Impeccable detector | Earlier customer pass was `[]`; no new detector result is claimed for staff pages |

The 58 E2E cases include customer storefront/chat/cart boundary, CRM and membership, platform/admin, POS, orders, inventory, FE-07 suppliers/receiving, FE-08 reports/settings/audit, motion, responsive states, and the new staff hub/lookup. FE-07/08 protected behavior passed in the expanded suite.

## Protected baseline and changed files

Compared with `a8a9007`, no current CRM, POS, orders, supplier, or fixture path changed. The only inventory presentation addition is the requested UX-12 `StaffMobileStockLookup` plus its copy/test; existing inventory screens, adapter behavior and seed fixtures are unchanged. The complete E2E suite passes all protected module flows. No historical fixture, backend, package/dependency, or gate file status was advanced.

Changed files in this continuation:

- **App/routes/access/copy:** `frontend/src/App.tsx`, `frontend/src/app/CustomerWorkspace.test.tsx`, `frontend/src/app/WorkspacePages.tsx`, `frontend/src/application/access.ts`, `frontend/src/copy/admin.ts`, `frontend/src/copy/inventory.ts`.
- **UX-12 staff mobile UI:** `frontend/src/features/admin/StaffMobileHub.tsx`, `staff-mobile-hub.css`, `StaffMobileHub.test.tsx`; `frontend/src/features/inventory/StaffMobileStockLookup.tsx`, `staff-mobile-stock-lookup.css`, `StaffMobileStockLookup.test.tsx`; `frontend/tests/e2e/ux12-staff-mobile.spec.ts`.
- **Evidence:** `02-frontend/ux12-mobile-parity/staff-mobile-hub-operations-390.png`, `staff-mobile-stock-lookup-390.png`.
- **Audits:** `02-frontend/customer-journey-audit.md`, `refinement-backlog-audit.md`, `architecture-performance-audit.md`.
- **Handoff and project docs:** `02-frontend/stage02-final-handoff.md`, `02-frontend/fe09-10-closure-report.md`, `02-frontend/testing-guide.md`, `ARCHITECTURE.md`, `01-ui-ux/DESIGN.md`, `04-integration/contract-handoff.md`, `PROGRESS.md`, `TASKS.md`, `CHECKPOINT.md`, `delivery-gates.md`.

## Proposed contracts and unresolved decisions

`04-integration/contract-handoff.md` adds **proposals only** for customer-only authentication/session, own profile, own order history, checkout quote, idempotent order creation, and membership view. They are not approved or implemented. Backend implementation and production authorization remain out of scope.

Carry forward the unresolved product/data/visual items without fixture edits: SJ-2026-041 accepted-count vs ledger discrepancy; SHF-080 design 48 vs fixture 45; 24 design audit records vs 3 actual mock events; Supplier action-level permissions and separate cost grants; hidden-cost variant for authorized supplier users without HPP access; historical RC 1.1 visual parity; customer test-only account bootstrap and ownership rules; checkout quote/idempotency/reservation semantics; export/email/AI/service integrations and other unavailable backend behavior.

## Gate readiness

- **G1:** no change made. This work does not grant or claim global or scoped approval.
- **G2:** **NOT READY** for complete customer-to-retail flow because identity, ownership and order-creation policies/contracts are absent, and historical RC 1.1 plus noted source/fixture decisions remain for review. The isolated mock surfaces and prior authorized modules are verified as documented.
- **Review boundary:** stop here for explicit frontend handoff review at G2. Do not start FE-09 successor work, advance approval gates, or implement the Go backend.

## UI consistency follow-up — single-border focused inputs

Added the shared rule in `01-ui-ux/DESIGN.md`: focused input controls must show one visible accent boundary. Standalone fields use their existing border. Bordered wrappers use `.rp-input-shell:focus-within` to color that single border and avoid a second child outline. Applied across the staff stock lookup, report date filters, storefront search/store lookup, customer chat composer, and admin command palette; the general rule also covers standalone fields. Button, link, checkbox, radio and switch focus behavior is preserved.

Playwright checks focus computed styles for catalog search, chat composer, store lookup, report dates, inventory lookup, and command palette. Updated stock lookup capture shows the single blue border at 390×844. Post-change verification: typecheck/lint PASS, Vitest **181/181**, mock-preview build PASS (existing main-chunk warning), Astryx Doctor **17/0/0/12**, and final four-worker Playwright **60/60**. This styling update does not change permissions, data, product behavior, or delivery gates.
