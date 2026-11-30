# Stage 01 — Marketing landing polish & technical motif — 30 November 2026

- [x] Snapshot the pre-polish landing (`2427508325951239262`) and audit the 1440 homepage, mega menus, and 390/360 bands for geometry, contrast, overflow, and stray layers.
- [x] Refine hero (`828→720`, H1 56/62, stage `790×419.7`), unify `Minta Demo` / `Lihat Demo Interaktif`, set the closing CTA band to `#EDF0F5`, and move the sample-data caption to the plate baseline.
- [x] Build `Mkt/Motif · CropCorner` (`126:33420`) with TL/TR/BR/BL variants and apply 12px crop marks only to the hero and showcase product plates; remove the earlier 20px logo-node marks.
- [x] Resync both mega-menu hero backdrops to the current hero + showcase (`948`, H1 56, caption and crop frame present).
- [x] Polish mobile 390/360: `MobileCTA`, 44px FAQ row, `MobileFAQ` `370→374`, honest AI Commerce pilot copy; trim empty responsive tails to `1640/1541/1807`.
- [x] Verify numerically: 302 text layers, 0 contrast failures, 0 text overflows, 0 stray motifs; record the limits of visual review.
- [x] Update `DESIGN.md` (§5 motif), `page-component-registry.md`, `handoff-qa-report.md`, `PROGRESS.md`, `CHECKPOINT.md`, and this task file.
- [ ] Review the live landing and mega-menu frames; confirm the canonical hero line against `copy-guidelines.md` §1 / `sitemap.md`. Do not start product/demo pages or frontend implementation.

# Stage 02 — PWA setup (installable + offline shell) — 30 November 2026

- [x] Tambah `vite-plugin-pwa ^2.0.0` + `workbox-build ^7.4.1` dan konfigurasi `injectManifest` + `prompt` hanya di `build --mode mock-preview`.
- [x] Tambah manifest statis, ikon 192/512/maskable 512 dari sumber SVG, meta head, registrasi lazy PROD dengan banner update `--rp-*`, dan `offline.html` di-precache.
- [x] Verifikasi typecheck/lint, 251 Vitest, 71/71 Playwright (3 tes PWA), SW aktif dan offline shell hidup; dokumentasi di `02-frontend/pwa-setup.md`.

# Stage 02 — Ilustrasi empty state — 30 November 2026

- [x] Pasang ilustrasi keranjang, pencarian, pesanan, dan bantuan pada empty state yang relevan.
- [x] Verifikasi aset, tampilan responsif, dan aksi kembali ke katalog pada mock preview.

# Current review boundary — Stage 02 customer journey blocked at G2; stopped for review

The UX-10 public storefront/chat/cart and customer-responsive preview are implemented, but the complete UX-11 and customer-to-retail transaction journeys remain blocked. UX-12 staff hub/stock lookup (`UI-MB-ST-01/02`) is now implemented within existing access rules. The three audits are at [`02-frontend/customer-journey-audit.md`](02-frontend/customer-journey-audit.md), [`02-frontend/refinement-backlog-audit.md`](02-frontend/refinement-backlog-audit.md), and [`02-frontend/architecture-performance-audit.md`](02-frontend/architecture-performance-audit.md). No gate is advanced and no backend integration is authorized.

- [x] Reconcile roadmap, UX handoffs, route access, fixtures and mock adapter before implementation.
- [x] Implement public store/catalog/product routes, shared cart and deterministic catalog chat preview; keep unavailable checkout and customer auth truthful and disabled.
- [x] Preserve exact mock fixture values and public data projection; do not edit historical fixture seeds or protected workstreams.
- [x] Add focused storefront, cross-route cart, checkout boundary, private-order, closed-store, mobile, focus and reduced-motion coverage.
- [x] Capture responsive desktop/mobile evidence and inspect live Figma composition; document unavailable product assets and historical RC 1.1 limits.
- [x] Implement `UI-MB-ST-01/02`; Operations/Admin stock lookup only, Cashier denied, HPP omitted; add focused component and Playwright tests plus mobile captures.
- [x] Document and apply the single-border active-input rule across standalone fields, bordered search/date shells, customer chat, and the workspace command palette; verify focus styling in the browser.
- [x] Re-run complete frozen-build verification; typecheck/lint, 181/181 Vitest, mock-preview build, Astryx Doctor 17/0/0/12, default-build stage guard, and four-worker Playwright 58/58 PASS.
- [x] Document transaction chain blockers, proposed contracts, known fixture mismatches, architecture/performance findings, and G2 readiness.
- [x] Commit and push the reviewed follow-up using existing `main`/`origin` workflow; stop at G2 frontend handoff review. Do not advance G1/G2 or start backend integration.

| Workstream | Status |
|---|---|
| FE-07 supplier/receiving/returns | Closed; scoped G1 approved; evidence at `c1d8d04` preserved |
| FE-08 reports/settings/audit | Implemented and verified; closure handoff in `02-frontend/fe08-closure-report.md`; awaiting review |
| FE-09/10 UX-10/11/12 | Public storefront/cart/chat preview and UX-12 staff hub/stock lookup implemented; auth/account/orders/checkout chain blocked on contracts/policy |
| Backend integration | Not started; out of scope |

---

# Historical FE-08 review boundary

FE-07 (`UI-SU-01`–`UI-SU-08`) is closed and has scoped G1 approval for verified mock frontend only (29 Nov 2026). Its implementation and evidence at `c1d8d04` are preserved; no FE-07 reopening or historical fixture edit is authorized.

| Workstream | Status |
|---|---|
| FE-07 supplier/receiving/returns | Closed; scoped G1 approved; evidence in `02-frontend/supplier-refinement-report.md` |
| FE-08 reports/settings/audit | Implemented and verified in mock frontend; closure handoff in `02-frontend/fe08-closure-report.md`; awaiting review, no gate advanced |
| Backend integration | Not started; out of scope |

- [x] Record FE-07 scoped G1 and unresolved policy/data/visual items without changing global gates.
- [x] Inspect roadmap, UX-08/09 handoffs, route/screen mappings, shared fixtures and permissions; prepare a source-grounded FE-08 plan.
- [x] Execute FE-08 from the approved execution plan; preserve fixtures, access decisions, locked actions, and protected workstreams.
- [x] Verify typecheck, lint, unit/integration, mock-preview guard/build, Doctor, 4-worker Playwright, responsive visual/interaction/accessibility/reduced-motion evidence, and protected baseline `c08bfb9`.
- [x] Update closure report, test guide, progress, tasks, checkpoint, plan and delivery-gate record; stop for review.
- [ ] Review FE-08 implementation and unresolved policy/fixture limitations. Do not advance global gates, start FE-09, or start backend integration.

---

---

# Current batch — Stage 02 customer identity/checkout decisions and final integration

| Owner | Responsibility | Status |
|---|---|---|
| Subagent 01 | Reconcile customer auth, guest cart, ownership, quote, order/reservation, pickup, history, errors and recovery against PRD/TRD/app-flow/handoffs/contracts; document decisions only | Complete; product review pending |
| Subagent 02 | Route splitting, bundle/runtime measurement, coverage, architecture/cycle/unused/duplication review | Complete; initial bundle reduced; >500 kB warning remains |
| Subagent 03 | Reconcile existing visual/interaction evidence across all modules; fix only reproduced defects | Complete; no new defect found; no redesign repeated |
| Main | Integrate, freeze build, run complete suite, update handoff/checkpoint, commit and push | Verification complete; docs integrated; commit/push pending |

- [x] Preserve baseline and existing one-border fix; change no delivery gates or historical fixtures.
- [x] Document proposed auth/checkout semantics and acceptance criteria as non-approved; keep runtime auth/order/checkout unavailable.
- [x] Lazy-load route entry modules and platform shell; document chunk and synthetic runtime measurements.
- [x] Reuse existing responsive/interaction captures and record historical RC 1.1 parity limitation.
- [x] Run typecheck/lint, Vitest 181/181, frozen mock-preview build, default-build guard, Astryx Doctor and four-worker Playwright 60/60.
- [ ] Commit and push the verified documentation and route-loading changes through existing `main`/`origin` workflow.
- [ ] Stop for explicit product-owner review. Do not advance G1/G2 or implement the Golang backend.

# Current batch — CRM & Membership Refinement (`UI-CR-01`–`UI-CR-12` / UX-03)

| Owner | Files/responsibility | State |
|---|---|---|
| Subagent 01 (Customers) | `Directory.tsx`, `CustomerProfile.tsx`, `customers.css`, `customers.test.tsx` (`UI-CR-01`–`UI-CR-03`) | Integrated & verified |
| Subagent 02 (Members) | `Members.tsx`, `members.css`, `members.test.tsx` (`UI-CR-06`–`UI-CR-09`) | Integrated & verified |
| Subagent 03 (Relations) | `CustomerRelationsTabs.tsx`, `Complaints.tsx`, `relations.css`, `relations.test.tsx` (`UI-CR-04`, `UI-CR-05`, `UI-CR-10`–`UI-CR-12`) | Integrated & verified |
| Main | Repeat-edit mock-state regression, rejected-decision copy, `crm.spec.ts` repeat-edit E2E, 18/18 live reference integrity, final integrated capture (22/22), verification and handoff | Audited; stopped for review |
| Closure workstream | Mobile density (`Directory.tsx`, `Members.tsx`, `customers.css`, `members.css`), truthful search copy, `contract-handoff.md` proposal, `crm-parity/interaction/` recordings | Closed & integrated |

- [x] Verify all 18 live UX-03 Figma reference PNGs against `provenance.json` (recover missing member-review reference) and preserve `22/22` before states.
- [x] Extend typed contracts/fixtures with optional fields only; centralize copy in `copy/crm.ts`; keep shared tokens and `< 500` lines per file.
- [x] Refine Customer Management (`UI-CR-01`–`UI-CR-03`): KPI icons/details, segmentation link, `3 Item` badge, `<dl>` privacy boundaries, 6-column Directory + walk-in strip + mobile cards, Profile hero & EditProfile dialog.
- [x] Refine Membership (`UI-CR-06`–`UI-CR-09`): underline subnav, `NIK Tidak Wajib` & pilot tariff pills, tablet/mobile card reflow, `<dl>` review metadata & applicant quote/version-lock, locked `Kebijakan Harga` switches.
- [x] Refine Relations & Interaction (`UI-CR-04`, `UI-CR-05`, `UI-CR-10`–`UI-CR-12`): transaction filter header/timeline dots, chat transcript split + `SES-881` redaction, complaints toolbar/isolation notice, public vs internal timeline cards, mobile `UI-CR-12` Bottom Sheet with Escape/focus restore.
- [x] Preserve policy-disabled actions, tenant isolation, and truthful mock data without inventing unapproved records or cross-role routes.
- [x] Audit fixes: paid/unpaid mobile labels, wrapping masked contact, rejected request/member status isolation, chronological activity, unlinked chat redaction, follow-up feedback/focus, repeat-edit mock state, and truthful rejected-decision copy; add focused regression tests.
- [x] Run `typecheck`, `lint`, Vitest (**21 files, 140/140**), `mock-preview` build, default-build rejection, Astryx Doctor (**17 pass / 0 warn / 0 fail**), serial Playwright E2E (**39/39**), protected baseline (**96/96**), and **22/22** integrated after captures (0 page errors/overflow).
- [x] **Final closure pass:** compact mobile directory & member-review density against the supplied side-by-side comparisons (`crm-directory-page`/`crm-review-page` scope; decisions stay locked, policy info stays reachable via the new `<details>` disclosure); correct search label to masked-contact matching with regression tests; document the **proposed** `POST /api/v1/customers/search` contract in `04-integration/contract-handoff.md`; record **10/10** interaction videos (five flows × normal/reduced motion) via `crm-parity/interaction/record.mjs`; frozen-build default **4-worker** E2E **39/39 (`17.8s`)**; Vitest **141/141**; closure capture **22/22, 0 failures**; baseline **96/96 unchanged**.
- [ ] Historical RC 1.1 verification, approval/implementation of the proposed search & pagination contract, and browsing the aggregate 182 accounts: blocked pending Figma REST access, product/API approval, and Stage 03 backend; not silently implemented.
- [x] Publish [`02-frontend/crm-refinement-report.md`](02-frontend/crm-refinement-report.md) (§6 closure addendum) and update docs; stop cleanly before POS refinement, FE-07+, or Golang backend.
- [x] **APPROVED (28 Nov 2026):** product owner granted a **scoped G1** for the completed CRM & Membership scope; recorded in [`delivery-gates.md`](delivery-gates.md). Proposed `POST /api/v1/customers/search` contract stays pending separate approval; global G1 and G2–G4 unchanged. All CRM evidence, recordings, tests, policy restrictions, and mock boundaries preserved untouched.
- [ ] FE-07 (Supplier) execution plan prepared in [`02-frontend/fe07-supplier-execution-plan.md`](02-frontend/fe07-supplier-execution-plan.md); **implementation awaits explicit authorization**.

FE-07+, POS refinement, and the Golang backend (`03-backend/`) remain paused. Gates: `G0` Approved · **G1 scoped CRM/UX-03 Approved (28 Nov 2026)** · global G1 and G2–G4 unchanged. No Git repository exists.

---

## Previous batch tasks (historical)

# Current batch — Admin & Management Gerai Refinement (`UI-AD-01`–`UI-AD-11` / UX-02)

| Owner | Files/responsibility | State |
|---|---|---|
| Subagent 01 (Shell) | `design/shells.tsx`, `app/WorkspacePages.tsx` shell integration, `copy/common.ts` | Integrated & verified |
| Subagent 02 (Core) | `Dashboard`, `Organization`, `StoreProfile`, `ActivityHistory`, `admin.css`, core `copy/admin.ts` | Integrated & verified |
| Subagent 03 (Access) | `Team`, `RoleMatrix`, `Approvals`/`ApprovalDetail`, `Account`, `Notifications`, dialogs | Integrated & verified |
| Main | Figma reference export (26 frames + provenance), contracts/fixtures, consolidated parity pass, shared copy/styles, tests, visual QA, docs | Complete; stopped for review |

- [x] Export 26 UX-02 live Figma references to `admin-parity/reference/` with `provenance.json`; capture before/after states per subagent.
- [x] Align shell: search placeholder, sidebar approvals badge `3`, `1 shift aktif` subtitle, `KSU Harapan` short name, centralized `Esc` label.
- [x] Align core: compact dashboard activity list, paid/shift summaries, low-stock labels, org contact panel + hours column, store public-link/timezone/switch rows, activity `Pelaku`/`Kategori` columns with linked summaries.
- [x] Align access: roles matrix grants (no `Sesuai grant`), approvals tab/category counts and type labels, approval detail product/SKU/role/difference/note + `Tinjau Konflik Stok` (disabled), account phone + placeholders.
- [x] Extend typed contracts/fixtures with optional fields only; keep all copy in `src/copy/`; preserve policy-disabled actions and scope exceptions.
- [x] Update unit tests (`AdminScreens.test.tsx`, `admin/access.test.tsx`, `shells.interaction.test.tsx`) and `tests/e2e/admin.spec.ts` (mobile card locator, held-opname button name).
- [x] Pass typecheck, lint, Vitest 118/118, mock-preview build, default-build rejection, Astryx Doctor 17/0/0, Playwright E2E 39/39, protected baseline 72/72.
- [x] Capture `41/41` after states with `capture-after.mjs` (0 errors, 0 overflow) and publish [`admin-refinement-report.md`](02-frontend/admin-refinement-report.md).

FE-07+, CRM refinement and the Golang backend (`03-backend/`) remain paused. Gates unchanged. No Git repository exists.

---

## Previous batch tasks (historical)

# Current batch — Platform Console Refinement (`UI-PL-01`–`UI-PL-22`)

| Owner | Files/responsibility | State |
|---|---|---|
| Subagent 01 | `PlatformShell.tsx`, `platform-shell.css`, `PlatformLayer.tsx`, `PlatformNavigation.tsx`, `PlatformIcon.tsx`, `copy/platformShell.ts` | Integrated & verified |
| Subagent 02 | `Overview`, `Organizations`, `Stores`, `Access` (8-account directory + Matrix + Security Drawer), `Lifecycle`, `Account`, `presentation`, `platform-core.css`, `copy/platformCore.ts` | Integrated & verified |
| Subagent 03 | `Audit`, `Security`, `Features`, `AiConfig`, `AiUsage`, `Analytics`, `Support`, `Announcements`, `Health`, `Settings`, `platform-services.css`, `copy/platformServices.ts` | Integrated & verified |
| Main | `fixtures/platform.ts` reconciliation, `platform.css` metric/surface parity, drawer/E2E compatibility fixes, `PlatformShell.test.tsx`, `PlatformScreens.test.tsx`, `platform.spec.ts`, visual QA & handoff | Complete; stopped for review |

- [x] Attach `platformCoreSeed` and reconcile AI metrics (`KTS-JBR` `20.510`/`7,8 Jt`/`Rp 628.000`/`61%`, `KWM-BDG` `0`) in `src/application/fixtures/platform.ts`.
- [x] Build `PlatformShell` with RAUT icons, Org Switcher, `⌘K` Command Palette, Notification Popover, Account Menu, rail toggle, and persistent mobile drawer/bottom dock.
- [x] Complete `UI-PL-01`–`UI-PL-22` Core & Services layouts, 8-account directory, Permission Matrix, `Peringatan Akses (1)` 403 isolation view, and guarded modals/drawers.
- [x] Pass `typecheck`, `lint`, Vitest (`100/100`), `mock-preview` build, default-build rejection, Astryx Doctor (`17 pass / 0 warn / 0 fail`), Playwright E2E (`39/39`), and 65/65 protected baseline hash checks.
- [x] Capture & inspect `56/56` post-refinement visual states across Desktop/Tablet/Mobile (`0` errors, `0` overflows) and publish [`platform-refinement-report.md`](02-frontend/platform-refinement-report.md).

FE-07+ and Golang backend (`03-backend/`) remain paused. Gates unchanged.

---

## Previous batch tasks (historical)

# Current batch — Frontend Interaction & Motion Polish

| Owner | Files/responsibility | State |
|---|---|---|
| Subagent 01 | design/motion.css, motion guards, installed Astryx capability audit | Integrated |
| Subagent 02 | shells, navigation-motion.css, modal focus helper, shared button accessibility, navigation regression tests | Integrated |
| Subagent 03 | feature operational feedback/styles, modal consumers, quantity/payment/order regression tests | Integrated |
| Main | Entry/fallback/focus integration, final corrections, dynamic playback/touch tests, recordings, visual review, standards and full validation | Complete; stopped for review |

- [x] Preserve existing interfaces, routes, business rules, authoritative state and API contracts.
- [x] Establish central motion tokens and live reduced-motion behavior; retain Astryx built-ins.
- [x] Refine existing navigation/overlays and actual operational feedback; do not add absent features.
- [x] Verify keyboard trapping/restoration, scroll/inert ownership, uncertainty locks and rapid actions.
- [x] Typecheck/lint, 99 unit/integration, 39 E2E, mock-preview build, default guard, Doctor.
- [x] Capture six browser recordings with normal/reduced preferences and all three viewports.
- [x] Inspect 39 settled samples; retain 35 exact and four reviewed differences honestly.
- [x] Update DESIGN, ARCHITECTURE, AGENTS, testing guide, PROGRESS and CHECKPOINT.
- [x] Submit [consolidated report](02-frontend/interaction-motion-report.md) and stop for review.

FE-07+, other feature phases and backend remain unassigned. Gates unchanged.

---

## Previous batch tasks (historical)

# Current batch — Frontend architecture refactoring

FE-07+ is paused. No backend or feature expansion is assigned.

| Owner | File ownership | Status |
|---|---|---|
| Subagent 01 | Production feature TSX, feature-local POS terminal hook | Integrated |
| Subagent 02 | Production application contracts/fixtures/mock operations | Integrated |
| Subagent 03 | New architecture/scope regression tests and visual script | Integrated |
| Main | App composition, adapter error copy, AGENTS/ARCHITECTURE, integration, final checks and handoff | Completed; stopped for user review |

- [x] Preserve existing screen exports, routes, contracts, DOM/styles and Astryx components.
- [x] Decompose oversized screens, contracts, fixtures and mock adapter by responsibility.
- [x] Keep one authoritative state and fix identified cross-store leaks.
- [x] Add architecture standards and six guards; retain all existing tests.
- [x] Run typecheck, lint, 86 unit/integration tests, 29 E2E, mock-preview build, default-build rejection and Doctor.
- [x] Complete and record desktop/tablet/mobile before/after visual comparison: 39/39, zero changed pixels.
- [x] Record known Figma parity limitations, missing RTK.md and no-Git gap.
- [x] Submit consolidated review report and stop; do not self-approve or begin FE-07+.

[Report](02-frontend/architecture-refactoring-report.md) · [Architecture](ARCHITECTURE.md)

---

## Previous FE-06 task record (historical)

# Tasks — Stage 02 Frontend Batch FE-06 (Retail Operations)

## Ownership Map
- **Main Coordinating Agent:** `PROGRESS.md`, `TASKS.md`, `CHECKPOINT.md`, `02-frontend/testing-guide.md`, `04-integration/contract-handoff.md`, `frontend/src/App.tsx`, `frontend/src/copy/{common,index}.ts`, `frontend/src/application/{access,contracts,fixtures,mock,mock.test}.ts`
- **Subagent 01 (Cashier POS):** `frontend/src/copy/pos.ts`, `frontend/src/features/pos.css`, `frontend/src/features/PosScreens.tsx`, `frontend/src/features/PosScreens.test.tsx`, `frontend/tests/e2e/pos.spec.ts`
- **Subagent 02 (Orders & Fulfillment):** `frontend/src/copy/orders.ts`, `frontend/src/features/orders.css`, `frontend/src/features/OrdersScreens.tsx`, `frontend/src/features/OrdersScreens.test.tsx`, `frontend/tests/e2e/orders.spec.ts`
- **Subagent 03 (Products & Inventory):** `frontend/src/copy/inventory.ts`, `frontend/src/features/inventory.css`, `frontend/src/features/InventoryScreens.tsx`, `frontend/src/features/InventoryScreens.test.tsx`, `frontend/tests/e2e/inventory.spec.ts`

## Task Checklist

### Phase 1 — Shared Contracts, Authoritative Mock State & Routing
- [x] Read UX-04, UX-05, UX-06 handoffs, `contract-handoff.md`, `access.ts`, and `App.test.tsx`
- [x] Define typed DTOs & `CandidateApi` methods in `frontend/src/application/contracts.ts`
- [x] Seed canonical 8-SKU catalog (with EAN-13 & private HPP), online orders (`ORD-2026-0214..0194`), shifts (`SHF-081`/`080`), sales, hold drafts, returns (`RET-2026-004`), read-only ledger, stocktakes (`OPN-2026-019`), and damaged stock in `frontend/src/application/fixtures.ts`
- [x] Implement one authoritative mock state in `frontend/src/application/mock.ts` enforcing reservation locks, unpaid separation, idempotent pickup settlement, immutable historical receipts, and private HPP stripping
- [x] Update role/area routing in `frontend/src/application/access.ts`, `frontend/src/App.tsx`, and `frontend/src/copy/{common,index}.ts`

### Phase 2 — Parallel Subagents (Isolated File Ownership)
- [x] **Subagent 01 — Cashier POS (`UI-POS-01..13` + `/pos/pickup`):** Custom POS terminal, shift open/close reconciliation, barcode/SKU search, Grid/List views, customer lookup drawer, hold/resume drafts, stock conflict & `T17` network recovery, cash tender, receipt archive reprint, pickup settlement, policy-locked returns (`7` unit tests + `4` E2E specs)
- [x] **Subagent 02 — Orders & Fulfillment (`UI-OR-01..08`):** Order queue, unpaid-vs-paid integrity banner, preparation checklist with shortage guard (`ORD-2026-0213`), ready confirmation dialog, POS pickup handoff (no duplicated cash logic), `NEW` cancellation releasing reservations once, `#KLH-2026-042` assistance modal, and `EXPIRED` policy switch (`8` unit tests + `4` E2E specs)
- [x] **Subagent 03 — Products & Inventory (`UI-IN-01..14`):** Product directory/create/edit/media-barcode, categories & integer units policy gates, multi-bucket balances (`Tersedia = Fisik − Direservasi`), balance detail & active reservations, read-only stock ledger, stocktake queue/draft & `OPN-2026-019` conflict review, damaged stock & `UI-IN-13` guarded adjustment dialog, and low-stock alerts with `FE-07` entry point (`8` unit tests + `2` E2E specs)

### Phase 3 — Integration, Verification & Handoff
- [x] Add cross-module invariant unit tests in `frontend/src/application/mock.test.ts` (`11/11` passed)
- [x] Fix mobile `390×844` POS single-column grid in `pos.css` and SPA navigation in FE-06 E2E specs
- [x] Run full verification gate: `typecheck` (`0`), `lint` (`0/0`), `vitest` (`9/9` files, `69/69` tests), `mock-preview` build, default-build guard, `astryx doctor --built dist` (`18 pass, 0 warn, 0 fail`), `playwright` (`29/29` in `11.7s`)
- [x] Run Desktop (`1440×900`), Tablet (`820×900`), and Mobile (`390×844`) visual QA (`12/12` FE-06 checks: `0` console errors, `0` horizontal overflow) and visually verify screenshots against Figma RC 1.1
- [x] Update `PROGRESS.md`, `TASKS.md`, `CHECKPOINT.md`, `02-frontend/testing-guide.md`, and `04-integration/contract-handoff.md`, then stop for review

### Next Batch (Blocked Pending User Review & Explicit Assignment)
- [ ] Review and approve FE-06 before starting `FE-07+` (Suppliers & Procurement, Reports & Analytics, Settings Consolidation, Customer Storefront)
- [ ] Stage 03 Golang backend (`03-backend/`) remains blocked until Stage 02 `G2` handoff approval

## Current assigned batch — customer D1–D12 mock frontend

- [x] Record approved decisions and remaining unapproved policies; reconcile PRD/TRD/app-flow and screen/contract mapping.
- [ ] Finish separate customer auth/account/profile/owner-history and truthful recovery flows.
- [ ] Finish seven-day guest cart, explicit same-store merge, quote/conflict/expiry, idempotent create/cancel and uncertain recovery.
- [ ] Integrate Operations READY, scoped throttled pickup verification and existing POS cash/receipt/stock/report logic.
- [ ] Verify mandatory complete journey and negative cases with frozen full suite, coverage/performance and responsive/keyboard/reduced-motion evidence.
- [ ] Update final handoff and actual checkpoint/results, atomic commit/push; stop at G2 for explicit review.

## Harapan Pusat storefront polish

- [x] Refine the public landing, including mobile layout and visible cart access.
- [x] Add customer deep-link rewrites for the Vercel project rooted at `frontend/`.
- [x] Verify the mock-preview build and shop-entry regression in Chromium.
- [ ] Verify the direct store URL after a Vercel deployment is approved.

## Figma landing polish

- [x] Rebuild `UI-CU-01` desktop/mobile in Figma to follow the implemented editorial landing; preserve frame IDs/flow starts, add full-page scroll children, and reattach 36 landing reactions.
- [ ] Review the Figma landing visually and record the hero photo licence/source before `G1`.
