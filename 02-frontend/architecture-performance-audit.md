# Architecture, Performance & Integration Audit

**Baseline:** `a8a9007`; **post-change verification:** customer and UX-12 staff mobile route splits (current workspace).
**Date:** 29 November 2026
**Scope:** source, test/build evidence and cross-module mock contracts. This addendum records the measured result of lazy-loading `CustomerWorkspace`; the integration change is owned by the coordinating agent.

## Architecture and file size

- Feature ownership remains recognizable: `features/{crm,pos,orders,inventory,suppliers,reports,settings,storefront,customerChat,customerAccount}` own module UI; `application/contracts/` owns DTOs; `application/mock/` owns mock operations; `application/fixtures/` owns deterministic seeds; `copy/` owns Indonesian UI copy; `design/` owns shared Astryx primitives and tokens.
- `createMockApi()` provides one shared context to retail operations, receiving/suppliers, reports and the read-only customer catalog projection. Customer DTOs are deliberately separate from React and adapter implementation. Public customer code does not import fixture seeds.
- Lazy imports split Platform, Admin, CRM, POS, Orders, Inventory, Suppliers, Reports, Settings, CustomerWorkspace, and the UX-12 staff hub/stock lookup. `WorkspacePages.tsx` owns role-filtered staff route composition; the two screens have separate presentation files and copy remains in domain copy modules.
- Source inventory: 24,166 non-test TS/TSX lines. Largest files: `PlatformShell.tsx` 811, `Organizations.tsx` 689, `Access.tsx` 563, `raut-icons.ts` 543, `design/shells.tsx` 449, `copy/platform.ts` 441, `crm/Directory.tsx` 422 and `platform/Stores.tsx` 415. Four files exceed 500 lines; three are UI/task responsibilities and `raut-icons.ts` is an icon catalogue. These deserve review and decomposition only where it clarifies ownership; no mechanical extraction was attempted. No current customer source file exceeds 186 lines (CSS files use compressed formatting, so physical line count understates rule count).
- New staff mobile presentation files are 45 lines (`StaffMobileHub.tsx`) and 67 lines (`StaffMobileStockLookup.tsx`); `WorkspacePages.tsx` is 245 lines. Existing Vitest architecture guards, anti-hardcode/token guards and motion guards passed in the latest run: 30 files / 181 tests. Impeccable detector on the earlier customer feature sources/styles returned `[]`; no detector claim is made for this follow-up screen pair.

## Bundle and performance

Evidence from the `mock-preview` artifact built at `a8a9007` (Vite 8.4.0; previous build output):

| JavaScript chunk | Minified size from Vite report |
|---|---:|
| Initial `index` before customer split | 762.55 kB (236.68 kB gzip) |
| Initial `index` after customer/staff mobile splits | 729.90 kB (230.32 kB gzip) |
| Customer workspace chunk | 43.32 kB (11.05 kB gzip) |
| Staff mobile hub chunk | 1.24 kB (0.50 kB gzip) |
| Staff mobile stock lookup chunk | 2.51 kB (0.85 kB gzip) |
| Platform | 160.80 kB |
| POS | 73.28 kB |
| Inventory | 56.42 kB |
| CRM | 53.82 kB |
| Admin | 37.51 kB |
| Orders | 32.91 kB |
| Suppliers | 31.21 kB |
| Reports | 23.65 kB |
| Settings/Audit | 15.08 kB |

The customer route split reduces the initial chunk by **49.56 kB minified** and **12.14 kB gzip** compared with the prior 762.55 kB artifact. UX-12 staff components are also separate lazy chunks. Vite still emits its warning for a chunk above 500 kB. No dependency/bundler configuration change or bundle budget was approved in the inspected plan.

No Lighthouse, Web Vitals, device CPU/network profile, startup trace, memory benchmark or coverage-provider result exists in the audited verification. `frontend/package.json` has no coverage script and `npm ls @vitest/coverage-v8 @vitest/coverage-istanbul --depth=0` returns an empty dependency set. Do not infer runtime performance or percentage test coverage from build sizes or passing test counts. A meaningful performance assessment needs fixed browser/device/network conditions and a selected budget.

Post-follow-up verification: typecheck and lint pass; **181 unit/integration tests pass**; **58/58 Playwright E2E pass with four workers**; Astryx Doctor **17 pass / 0 warn / 0 fail / 12 info**; default build rejected by stage guard; mock-preview build succeeds. The build retains the >500 kB chunk warning.

## Access, accessibility and motion evidence

- The full E2E run on frozen mock-preview is 58/58 in four-worker Chromium. Added UX-12 coverage checks Operations four-bucket lookup/HPP omission and Cashier route denial at 390×844.
- Existing motion tests exercise keyboard ownership, focus trapping/restoration, rapid repeated actions, live reduced-motion preference and error recovery for previously covered overlays. Customer chat drawer unit tests exercise Escape and trigger focus restoration; customer E2E verifies 390px layout with reduced motion and no horizontal overflow.
- These checks are not an axe/WCAG conformance scan, screen-reader audit, cross-browser test or authenticated customer permission test. Login is disabled because customer identities/auth service are absent. The new staff mobile sample uses accessible role/name queries and reduced-motion settles without animation-dependent state; this is not full assistive-technology verification.
- `frontend/src/App.tsx` currently applies route focus to `#main-content` or `#auth-title`; public customer route components need evidence on this global focus policy if route-level focus is a required journey interaction.

## Cross-module consistency and journey blockers

The read-only current flow is: public Storefront/Chat → shared in-memory cart → checkout preview. Checkout explicitly creates no order and reserves no stock, so all later transitions are blocked in current authorized frontend behavior.

| Journey step | Existing owning state / operation | Current frontend result and exact blocker |
|---|---|---|
| Storefront → Cart | Public catalog projection reads existing retail product/inventory state and public prices; customer cart remains UI-local | Counts/prices use the current mock projection. No persistent guest/customer cart or signed-in customer ownership contract. |
| Checkout → order creation | Existing customer preview has no authorized create-order operation; customer ownership/login policy is unresolved | CTA disabled, says no reservation/order exists. Requires approved checkout/auth policy and reviewed order-creation contract. |
| Preparation → pickup ready | Existing `orders` module transitions existing mock orders and reservations | Cannot continue the new customer basket because no order is created. Must not attach an arbitrary fixture order. |
| Pickup → cashier settlement | POS settles authorized existing pickup transactions (e.g. `AMB-4821`) and updates paid sale/shift state | No linkage from customer cart to an order/pickup code, so no authorized cashier handoff for this basket. Existing independent POS E2E remains verified. |
| Payment → inventory update | POS/inventory share the adapter context; settlement/decrement rules are covered by existing tests | No customer order reaches POS; no mutation may be fabricated to connect the steps. |
| Supplier receiving → inventory | Receiving posting shares inventory stock buckets and ledger; idempotency/rejected goods covered by supplier tests | Independent supplier receiving remains verified; it is not part of the customer order journey. `SJ-2026-041` historical fixture discrepancy remains unresolved. |
| Retail activity → Reports | Reports read shared mock state plus explicitly designated report snapshots | Customer cart/disabled checkout produces no sale/order/report event. Report snapshot source distinctions and FE-08 closure limitations remain documented. |

No single cross-module E2E currently verifies one customer-initiated order all the way through cash settlement, inventory, and report inclusion. This is a consequence of missing authorized order creation and customer identity, not a test gap that can safely be fixed with fabricated state.

## G1/G2 implications

- **G1:** this audit does not approve UX or change the global gate. Individual scoped approvals previously recorded remain scoped to their stated work.
- **G2:** not ready. Frontend mock APIs are not production contracts; checkout/customer identity, account/order ownership, order-to-POS handoff and transaction semantics need product approval and backend contract review. Mock success cannot establish server authorization, idempotency under concurrency, or transaction atomicity. The route code split does not change these blockers.
- **Backend:** not implemented or started. Proposed API contracts stay proposals in `04-integration/contract-handoff.md`.
