# FE-09/10 Closure — UX-10 Storefront, UX-11 Account, UX-12 Responsive

**Date:** 29 November 2026  
**Scope:** Approved mock-frontend execution of the prepared FE-09/10 plan. This handoff stops at review; it does not advance a delivery gate or authorize backend integration.

## Implementation findings

- Added customer routes and feature-owned storefront, chat and account views. Public catalog data is read from a projection of the same `createMockApi()` instance used by staff modules; fixture seeds are not imported by presentation code.
- Storefront supports the Harapan Pusat landing, public catalog, product detail, search/category filtering/reset, shared cart, closed/unknown store states, and a deterministic catalog-phrase chat preview. Chat is explicitly not AI. Catalog and chat operate on the same cart state.
- The sample basket preserves the handoff example exactly: Beras Pandan Wangi 5 kg, 1 × Rp72.000; Minyak Goreng 1 L, 2 × Rp17.500; total **Rp107.000**, 2 product lines / 3 units. Arithmetic: `72.000 + (2 × 17.500) = 107.000`. The existing UI shows no customer name or private order details.
- Product projection contains public name, category, unit, selling price, public availability and approved image reference only. It does not expose HPP/cost, SKU, physical/reserved/damaged stock or private customer data. Adding goods is capped by current sellable availability; sold-out items cannot be added.
- Checkout only summarizes the basket and states that stock has not been reserved and no order was created. Confirmation remains disabled. Closed `/s/sembako-barat` is discoverable but cannot accept a new order.
- Existing fixtures have no customer login credentials, auth/session provider, recovery email service or established account authorization policy. Login, registration, recovery, account and order-history flows stay unavailable/disabled and do not claim email delivery or authentication success. The preview does not create orders or audit events.

## Figma and interaction comparison

Live UX-10/11/12 references were inspected at Figma file `e7EEYLU4Z3V6CxIwEXPoXw`, page `2:3`: UX-10 `29:70046` (landing `29:71851`, catalog `29:77575`, chat `29:76947`), UX-11 `29:70047` (customer sign-in `29:70110`), UX-12 `29:70048` (mobile chat `29:74184`). Historical RC 1.1 access was not established.

| Screen / flow | Evidence and result |
|---|---|
| Public landing | [`customer-landing-1440.png`](fe09-10-parity/customer-landing-1440.png); heading, store contact, opening hours, pickup/cash method, featured product selection and three-step guide reflect the supplied UX-10 composition. |
| Catalog | [`customer-catalog-1440.png`](fe09-10-parity/customer-catalog-1440.png), [`customer-catalog-390-reduced.png`](fe09-10-parity/customer-catalog-390-reduced.png); all eight fixture products/prices/availability are rendered; filters, empty state and reset verified. |
| Chat and shared cart | [`customer-chat-1440.png`](fe09-10-parity/customer-chat-1440.png), [`customer-chat-390-reduced.png`](fe09-10-parity/customer-chat-390-reduced.png); text matching creates a reviewable product draft, available items update the shared cart, and sold-out matches are skipped. Mobile drawer traps focus, closes on Escape and restores focus (focused component tests). |
| Checkout boundary | [`customer-checkout-1440.png`](fe09-10-parity/customer-checkout-1440.png); exact Rp107.000 estimate; no reservation/order side effect; submit remains disabled. |
| Account/auth and closed store | Playwright verifies private routes, disabled auth with no false email claim, and closed-store denial; no authenticated customer screen can be truthfully displayed with current fixtures. |
| Responsive / motion | 1440×900 and 390px captures; mobile storefront/chat tested at 390×844 with reduced motion and no horizontal overflow. Existing motion playback tests also verify live preference and keyboard ownership. |

Figma shows product photography; no corresponding approved local assets were available in `frontend/public`. Neutral image placeholders remain and are an explicit visual-parity gap. Captures show settled layout and do not certify full WCAG conformance or historical RC 1.1 parity.

## Verification on frozen `mock-preview`

- `npm run typecheck`: PASS.
- `npm run lint`: PASS (zero warnings).
- `npm test -- --reporter=dot`: PASS, **28 files / 175 tests**.
- `npm run build`: PASS, 2,549 modules. Existing main chunk is 762.55 kB minified and triggers the >500 kB warning (236.68 kB gzip); no dependency changes were made.
- `npx vite build`: rejected with `Only the mock-preview build is available in this stage.` as required.
- `npx @astryxdesign/cli doctor --built dist`: PASS, **17 pass / 0 warn / 0 fail / 12 info**.
- `npm run test:e2e -- --workers=4`: PASS, **56/56**. Includes five customer E2E paths and all prior CRM, inventory, POS, supplier, FE-08, admin/platform protected flows. The first run caught stale test selectors after the Figma-aligned heading change; test selectors were corrected and the final full run passed. Application logic required no repair.
- Architecture, hardcoded-copy/token and motion guards are included in the Vitest suite; all passed. Additional customer unit coverage includes API DTO projection and modal keyboard/focus behavior.
- One Impeccable detector pass across customer screens and styles returned no findings (`[]`).
- Protected source paths: `git diff --name-only c08bfb9 -- frontend/src/features/{crm,inventory,pos,suppliers}` and supplier/inventory/POS fixture paths returned **no changed paths** for this batch. Against current FE-08 HEAD `63df618`, only shared composition/integration files `frontend/src/App.tsx`, `frontend/src/application/contracts.ts`, and `frontend/src/application/mock.ts` are modified; no prior feature files or fixture seeds are changed. The final all-workstream E2E run passed.

## Changed files and line-count review

Line counts below are for customer-owned frontend files after the changes; CSS is compactly formatted, so counts are not used as a complexity proxy. No customer source file exceeds 500 lines.

| Files | Lines |
|---|---:|
| `frontend/src/App.tsx` | 63 |
| `frontend/src/app/CustomerWorkspace.tsx`, `CustomerWorkspace.test.tsx` | 138, 48 |
| `frontend/src/application/contracts/customer.ts`, `mock/customerPreview.ts`, modified `contracts.ts` / `mock.ts` | 43, 40, 2, 8 |
| `frontend/src/copy/customerAccount.ts`, `customerChat.ts`, `customerStore.ts` | 11, 71, 115 |
| `frontend/src/features/customerAccount/*` (screens, CSS, types, test) | 134, 47, 23, 48 |
| `frontend/src/features/customerChat/*` (screen, CSS, types, test) | 100, 135, 57, 84 |
| `frontend/src/features/storefront/*` (screens, CSS, types) | 186, 17, 23 |
| `frontend/tests/e2e/customer-storefront.spec.ts` | 80 |
| Documentation: execution plan, closure report, progress, tasks, checkpoint, testing guide | 31, this report, updated |
| Visual evidence | 6 PNG captures in `02-frontend/fe09-10-parity/` |

Changed path inventory: `frontend/src/App.tsx`; `frontend/src/application/contracts.ts`, `application/contracts/customer.ts`, `application/mock.ts`, `application/mock/customerPreview.ts`; `frontend/src/app/CustomerWorkspace.tsx` and `.test.tsx`; `frontend/src/copy/customerAccount.ts`, `customerChat.ts`, `customerStore.ts`; all files under `frontend/src/features/customerAccount/`, `customerChat/`, `storefront/`; `frontend/tests/e2e/customer-storefront.spec.ts`; six PNG captures under `02-frontend/fe09-10-parity/`; and documentation `01-ui-ux/DESIGN.md`, `02-frontend/implementation-plan.md`, `02-frontend/testing-guide.md`, `02-frontend/fe09-10-execution-plan.md`, this closure report, `ARCHITECTURE.md`, `CHECKPOINT.md`, `PROGRESS.md`, `TASKS.md`, and `delivery-gates.md`. No package manifest, dependency, historical fixture or backend file changed.

## Remaining limitations and review readiness

- No customer identity/auth fixture or auth service, so account/order history, registration/recovery and customer-specific permissions cannot be verified. Those actions remain unavailable; do not infer authenticated behavior.
- Checkout, stock reservation, order creation, payment, delivery and email are not implemented. The only method shown is pickup and cash at the store, matching the approved fixture.
- Local Figma product image assets are unavailable; placeholder photography remains. Historical RC 1.1 parity is not claimed.
- Backend/API contracts remain proposals only. Mock frontend results do not establish production security or backend behavior.
- **Scoped review readiness:** implementation and available mock behavior are ready for product/design/FE review. User approval is still required; no G1/G2/G3/G4 gate was advanced. Stop here; do not start another FE phase or backend integration.

---

## Follow-up verification addendum — customer journey audit and UX-12 staff mobile

This addendum records the continuation from `a8a9007`. The closure above remains the historical UX-10/11/12 storefront handoff; see [`stage02-final-handoff.md`](stage02-final-handoff.md) for integrated evidence and expanded-suite results.

- Added `UI-MB-ST-01` task hub and `UI-MB-ST-02` stock lookup from UX-12 Section 28. Operations/Admin follow existing task routes and view shared four-bucket inventory. Cashier sees existing POS/pickup destinations only; direct stock lookup is denied by current route policy. HPP is not projected; no role grant or adapter authorization changed.
- Exact sample: Beras Pandan Wangi 5 kg displays 100 sak physical-ready, 3 reserved, 97 sellable, and 2 damaged from shared inventory state. E2E verifies barcode `8991002100451`, all four values, HPP absence, cashier link restrictions and direct-route denial. Captures are in [`ux12-mobile-parity/`](ux12-mobile-parity/).
- `CustomerWorkspace` and both staff mobile screens are lazy-loaded. Latest build reports a 729.90 kB main chunk / 230.32 kB gzip; customer 43.32/11.05 kB; hub 1.24/0.50 kB; lookup 2.51/0.85 kB. Main-chunk warning persists. No runtime performance benchmark or coverage percentage is available.
- The refinement audit found no verified new discrepancy in completed CRM, POS, fulfillment, inventory, supplier, reports/settings/audit, and storefront evidence. This is a targeted evidence reconciliation, not new full Figma parity certification; historical RC 1.1 comparison remains outstanding.
- Customer account/profile, auth/session, order history, membership-specific customer flows, checkout, pickup code, and customer-originated cashier payment cannot be truthfully completed with current approvals. The final handoff records exact auth/ownership/checkout quote/idempotency/reservation requirements and proposed API contracts. Existing staff order preparation, pickup payment, stock mutation, and report flows remain independently mock-verified; they are not stitched to a fabricated customer order.
- Full integrated verification, changed files, outstanding business decisions and G2 readiness are consolidated in [`stage02-final-handoff.md`](stage02-final-handoff.md). No historical fixtures were edited; no gate advanced; no Go backend work began.
