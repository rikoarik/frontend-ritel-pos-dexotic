# Frontend architecture refactoring report

Date: 28 November 2026 (WIB). Scope: existing Stage 02 frontend through FE-06 only. Three parallel subagents owned components, domain modules, and quality/tests; the main agent owned application composition, integration, standards, evidence and final checks. FE-07+ and the Go backend remain unstarted by this batch. No approval gates were changed.

## Before and after

Counts are physical lines, including whitespace; bytes are source-file bytes. Small dispatcher/facade sizes represent moved responsibilities, not deleted features. The [complete source inventory](architecture-evidence/file-sizes.json) records all 142 current TS/TSX/CSS files and original sizes where available.

| Original file | Before lines / bytes | After lines / bytes | Responsibility extracted |
|---|---:|---:|---|
| `frontend/src/App.tsx` | 386 / 17,426 | 61 / 2,662 | Session/routes stay at root; navigation, authentication pages and guarded workspace composition move to app/. |
| `frontend/src/application/contracts.ts` | 569 / 16,431 | 8 / 1,173 | Identity, platform, admin, CRM, retail DTOs and API contracts; existing import compatibility retained. |
| `frontend/src/application/fixtures.ts` | 772 / 35,818 | 9 / 686 | Identity, platform, admin, CRM, catalog, POS, orders and inventory seeds; defined once. |
| `frontend/src/application/mock.ts` | 854 / 34,315 | 18 / 614 | One shared context plus workspace, POS, sales, orders and inventory operations. |
| `frontend/src/features/AdminScreens.tsx` | 521 / 35,091 | 60 / 3,611 | Dashboard, settings layout, team/review dialog, approvals, notifications and account. |
| `frontend/src/features/CrmScreens.tsx` | 546 / 35,644 | 35 / 1,746 | Directory, profile/edit, complaints and membership workflows. |
| `frontend/src/features/InventoryScreens.tsx` | 2002 / 74,006 | 91 / 4,116 | Product forms, categories/units, balances, ledger, stocktake, damage and adjustment dialog. |
| `frontend/src/features/OrdersScreens.tsx` | 1059 / 39,834 | 39 / 1,505 | Queue, preparation, detail, cancellation/escalation dialogs and presentation. |
| `frontend/src/features/PlatformScreens.tsx` | 1305 / 64,150 | 55 / 3,050 | Organizations, stores, access, audit, support, AI, settings and overview pages. |
| `frontend/src/features/PosScreens.tsx` | 2518 / 93,968 | 67 / 2,614 | Terminal hook/cart, payment/customer/draft dialogs, pickup, receipts, shift, returns and history. |

## Resolved architecture issues

- Replaced six oversized screen files with feature-owned pages, forms/dialogs, presentation helpers and route dispatchers. POS terminal logic now lives in a 218-line hook, 279-line screen and 128-line cart view; no settled stock or cash state was duplicated.
- Split contracts, fixtures and mock operations by domain while preserving public CandidateApi signatures, DTOs, screen exports and routes. Existing contract/fixture compatibility facades are deliberate exceptions to the no-new-barrels rule.
- One createMockContext per API instance owns mutable data. A shared activeShift reference remains visible to opening and settlement operations; canonical fixtures, stock rules and idempotency state remain shared.
- Fixed existing scope defects: product update, category create/update/delete and stocktake creation could mutate primary fixture state while addressed through an authorized secondary store. Those writes now reject that scope; status recovery returns null instead of another store’s receipt. Primary-store behavior and method signatures remain unchanged.
- Centralized all ApiError messages in copy/apiErrors.ts, including dynamic formatting; validation rules and error codes remain in domain operations.
- Added six architecture guards: application dependency boundaries, shared design/copy boundaries, cross-feature imports, fixture/mock confinement, centralized error messages and runtime import cycles. Added eleven regression cases for scope isolation.
- All nine existing test files, seven CSS files and eight existing copy files are byte-for-byte unchanged against the saved source baseline. TypeScript unused-local/parameter checks remain enabled. A symbol-reference audit found no unreferenced exported symbols; that audit is not a formal reachability or bundle-tree-shaking proof.

## Size review and residual findings

- No TS/TSX source remains above 500 lines; none needs a >1,000-line exception. Largest extracted feature files are PickupSettlementScreen (344) and OrderDetail (325); each retains one cohesive workflow and is below the review threshold.
- pos.css remains 845 lines, byte-for-byte unchanged. It groups existing responsive terminal, drawer, payment and receipt selectors; splitting styles during this structural pass would add cascade risk without resolving a component responsibility. Revisit when changing those visual surfaces. No source remains above 1,000 lines.
- Contracts and fixture compatibility facades remain because existing callers use those paths. Short forms may remain with their owning page rather than adding single-use wrapper abstractions.
- Existing static admin/CRM aggregates, mock-only authorization, semantic-token strategy and policy-disabled actions remain unchanged. No dependency versions were upgraded.
- RTK.md referenced by the supplied instructions is absent in this workspace and was not found in the targeted project/Codex search. The available AGENTS, README, PRD, app-flow, stage plan, gates, checkpoint and local Astryx skill were used.
- The workspace has no .git repository. No repository was initialized and no commits were claimed.

## Final verification

| Check | Actual result |
|---|---|
| Typecheck | PASS; no errors |
| Lint | PASS; no errors/warnings |
| Full unit/integration | PASS; 11 files, 86/86 tests (69 original + 6 architecture + 11 scope regression) |
| Playwright E2E | PASS; all 29 scenarios, 11.9 seconds |
| mock-preview build | PASS; 2,497 modules; existing large-chunk warning remains (main JS 634.21 kB uncompressed) |
| Default-mode build | Rejected as required: Only the mock-preview build is available in this stage. |
| Astryx Doctor --built dist | PASS; 18 pass, 0 warn, 0 fail, 11 info |
| Before/after pixel comparison | PASS; 39/39 samples, zero changed RGBA pixels, zero page errors and zero horizontal overflow |

The full suite ran after integration. Following the addition of the final two architecture guards, typecheck/lint and the complete unit suite were rerun; no production source changed after the build/E2E/Doctor/visual run.

## Visual evidence and Figma limits

Before screenshots came from the existing pre-refactor FE-06 dist, copied to an independent preview before any build mutation. After screenshots came from the integrated mock-preview build. Each view uses a fresh browser context, deterministic fixtures, reduced motion and font readiness. [Capture results](architecture-evidence/visual/capture-results.json) and [comparison results](architecture-evidence/visual/compare-results.json) list every route and viewport. All 78 before/after PNGs are retained alongside those JSON files.

The 13 sampled states are platform overview, admin overview, CRM directory, POS terminal, pickup, order queue, inventory balances, new product form, order preparation, archived receipt, shift summary, customer lookup dialog and team invitation dialog. Every state was checked at 1440×900, 820×900 and 390×844. This covers representative states rather than every route or interaction. Main also inspected rendered desktop POS/receipt, mobile customer dialog and tablet inventory screenshots.

The live Figma bridge was connected to Ritel POS — UI/UX. A live screenshot of POS frame 19:27776 was inspected against the frontend, together with RC 1.1 freeze/handoff references. Pre-existing differences are visible: Figma uses a collapsed icon rail, compact shift strip and product photos; the frontend has a full rail, larger shift panel and initial-letter placeholders. Its initial cart is empty, while the Figma frame illustrates a populated cart. This refactoring preserved the frontend baseline exactly and did not redesign those differences. The live frame was not independently verified as the immutable historical RC 1.1 version; full historical version parity remains unverified. The previous checkpoint’s broad parity claim is not reasserted here.

Doctor’s built-purity informational check does not inspect JSX in dist; its PASS does not certify every source primitive or Figma match. Mock tests do not establish backend security, real concurrency, UAT or approval. No numeric statement-coverage tooling was added; all existing test cases remain unchanged.

Repeat comparison with the preserved PNG baselines from frontend/: start npm run preview on a chosen port, then run node tests/visual/refactor-visual.mjs compare http://127.0.0.1:PORT ../02-frontend/architecture-evidence/visual. The script exits nonzero for any pixel, dimension, page-error or overflow difference; do not overwrite baselines to accept changes silently.

## Handoff

AGENTS.md and ARCHITECTURE.md now record ownership, boundaries, size thresholds and verification standards. PROGRESS.md, TASKS.md, CHECKPOINT.md and the frontend testing guide record this batch. Review is requested for this concrete refactoring result; no gate approval is marked. Work stops here; FE-07+ and the Go backend were not started.
