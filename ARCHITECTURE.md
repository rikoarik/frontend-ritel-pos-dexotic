# Frontend architecture

The current implementation is the Stage 02 mock frontend through the authorized mock scope of FE-09/10 UX-10 Storefront & Shopping, UX-11 Authentication & Account and UX-12 Responsive Consolidation. FE-07 supplies UI-SU-01–UI-SU-08; FE-08 supplies mock-only Reports and Settings & Audit. Go services, persistence, HTTP integration and production security remain outside this batch. Figma RC 1.1 (`2426561221763865012`) remains the named visual baseline; live-frame review does not establish historical-version parity or design approval.

## Composition and dependency direction

`frontend/src/design/EmptyStateArtwork.tsx` menyediakan ilustrasi dekoratif untuk keranjang, pencarian, pesanan, dan bantuan dari satu WebP lokal. Fitur pemilik tampilan menentukan kapan state kosong muncul serta menyediakan teks dan aksi yang sesuai.

```text
App.tsx                         session lifetime, router and mock-preview bootstrap
app/                            auth pages, guarded workspace composition, navigation
features/{platform,admin,crm,
          pos,orders,inventory,
          suppliers,receiving,
          supplierReturns,reports,
          settings,storefront,
          customerChat,
          customerAccount} task pages, forms, dialogs, feature hooks and presentation
features/ui.tsx                 existing shared feature UI and formatting
application/contracts/          typed domain DTOs and CandidateApi interface
application/mock/               scoped domain operations over one injected context
application/fixtures/           deterministic domain seed data (mock/test only)
design/                         existing Astryx-backed primitives, shells, tokens
copy/                           centralized Indonesian UI copy
```

Customer-facing UX-10/11/12 presentation is owned by `app/CustomerWorkspace.tsx`, `features/storefront/`, `features/customerChat/`, `features/customerAccount/` and matching `copy/customer*.ts`. The public read-only `CustomerPreviewApi` DTO is in `application/contracts/customer.ts`; `application/mock/customerPreview.ts` projects approved customer-safe values from the same `createMockApi()` context. It exposes sellable availability and public prices, not HPP, SKU or physical/reserved/damaged counts. The deterministic chat phrase matcher is frontend preview behavior, not an AI service. Customer authentication/session fixtures do not exist, so auth, account/order history and checkout confirmation are unavailable/disabled; no order mutation is implemented.

UX-12 staff mobile composition is split between `features/admin/StaffMobileHub.tsx` and `features/inventory/StaffMobileStockLookup.tsx`, with copy in their owning domain copy modules. `WorkspacePages.tsx` filters task links using existing `getWorkspaceLinks()` permissions and lazy-loads both screens. Operations/Admin receive stock lookup only after the existing inventory route guard; the projection selects public stock fields and omits `privateHpp`. Cashier sees only permitted POS/pickup tasks and receives the existing forbidden route state on direct lookup. No permission or adapter authorization is changed.

Focused text/date/search controls use the shared `.rp-input-shell` class when they sit inside a bordered wrapper. Focus changes that single wrapper border to the semantic accent color and suppresses an additional child outline; standalone fields continue to use their own accent border. This keeps a keyboard-visible state without doubled input/wrapper outlines.

FE-07's supplier, receiving and supplier-return feature folders own their screens; domain types, deterministic seeds and adapter operations live in the corresponding `application/contracts/suppliers.ts`, `application/fixtures/suppliers.ts` and `application/mock/suppliers.ts`. These operations share the existing mock context and inventory state. Operations reads suppliers and may save receipt drafts; existing inventory HPP grants govern cost visibility; supplier writes and posting stay admin-only; post-posting returns remain policy-locked. This records current mock behavior, not a backend permission decision.

FE-08 reports presentation is owned by `features/ReportsScreens.tsx`, `features/reports/` and centralized `copy/reports.ts`; its report contract, seed and adapter method live in `application/contracts/reports.ts`, `application/fixtures/reports.ts` and `application/mock/reports.ts`. It reads the same injected mock context used by POS, CRM, inventory and supplier operations. Organization reports are admin-only in both route access and mock adapter. Settings/audit presentation is owned by `features/settings/` and `copy/settings.ts`; it reads existing scoped `AdminData.activity` and does not add settings mutations, policy grants, external actions, export delivery, or fabricated audit events. Existing Admin store-profile routes remain available, with a link to the new settings hub. These are mock-preview boundaries, not backend authorization decisions.

Features depend on typed contracts, shared UI, design primitives and copy. They receive `api`, `session`, and `scope` from application composition. Features do not instantiate adapters or import fixture seeds. Domain contracts do not depend on React, navigation, design, features, or mock implementation. Mock operations depend on contracts, fixture seeds and their shared context; they never import presentation. Shared design and copy must not reach up into pages. Cross-feature imports and cycles are prohibited.

Existing `*Screens.tsx` paths remain route entrypoints so lazy loading and callers retain their public imports. Existing `application/contracts.ts` and `fixtures.ts` retain compatibility exports; these are deliberate migration boundaries, not a pattern for new convenience barrels. Internal modules use direct domain imports where feasible. `application/mock.ts` remains the public factory.

## State, rules and validation

Each `createMockApi()` creates exactly one context. POS, sales, orders, inventory and workspace operations receive that context. A shared mutable reference for the active shift prevents stale copies after opening a shift; stock, reservations, receipts, ledger, idempotency results and CRM records have one owner per API instance. Tests create fresh instances.

React owns transient input, selection, filters, cart drafts and response snapshots. Feature hooks can coordinate those interactions without becoming a second source for settled cash or stock. Domain validation and authorized state transitions stay with mock operations. Input validation may guide users, but a disabled button or client route guard is not a security boundary. Every adapter mutation must validate issued session, role, organization and store; an accessible store must never implicitly address another store's seed state.

Private HPP redaction, unpaid versus completed sales, reservation release, immutable receipt snapshots, and idempotent pickup remain contract obligations. Stage 02 mock checks do not prove server security or concurrent database behavior. Production needs the later reviewed backend and integration work.

## Component and file size standards

Typical components should be focused and approximately 100–300 lines where that serves readability. Small route entrypoints, forms, and helpers can be shorter. Review source files above 500 lines; record justification above 1,000 lines and prioritize decomposition above 2,000. Extract a responsibility—page, dialog, form, hook, service or layout—not an arbitrary chunk of JSX. Avoid new pass-through wrappers, convenience barrels, generic frameworks and duplicated helpers.

Keep dialogs with their feature, feature-specific layouts with their pages, and generally reusable primitives in the shared design layer. Preserve existing DOM, class names, focus behavior, Astryx usage and routes during structural extraction. Do not introduce colors outside semantic `--rp-*` tokens, labels outside `copy/`, duplicated fixture data, policy changes, or incidental dependency upgrades.

## Verification and maintenance

TypeScript checks unused local symbols and parameters. ESLint checks hooks and source quality. The architecture tests inspect import/export dependencies and enforce boundaries and cycle freedom; anti-hardcode tests inspect all nested TSX and CSS. Behavioral tests retain their public entrypoints rather than asserting where functions live. Scope defects discovered by audit receive explicit regression tests.

For a batch handoff run typecheck, lint, all unit/integration tests, the `mock-preview` build, the default-build rejection guard, Astryx Doctor and all Playwright E2E tests. Compare before/after screenshots at desktop, tablet and mobile sizes with fixed fonts, fixtures and browser state. State exactly which routes and dialogs were sampled. Pixel equality only establishes regression evidence for those samples; it does not certify every state or independently prove historical Figma parity.

See [the refactoring report](02-frontend/architecture-refactoring-report.md) for file sizes, extracted responsibilities, residual findings, test results and visual evidence. The current UX-10/11/12 customer files are below the 500-line review threshold; detailed changed-file counts and frozen-build evidence are in [`02-frontend/fe09-10-closure-report.md`](02-frontend/fe09-10-closure-report.md). The working repository uses its existing `main` and `origin` workflow.

## Interaction and motion layer

`design/motion.css` owns primitive motion tokens and control feedback. `design/navigation-motion.css` owns navigation, native disclosure and overlay transitions. `features/interaction-feedback.css` owns shared operational feedback, consuming design tokens without importing domain implementation. These styles are loaded from the app entry after the existing base styles. Feature-specific interactions use real values or state attributes, not feature-local duration constants or duplicate state stores.

Existing Astryx interaction controllers remain authoritative for their controls. Native dialog/disclosure transitions progressively enhance supported browsers, with functional immediate fallback. Accessibility behavior lives in small design-layer helpers shared by existing custom overlays. Route focus uses preventScroll; motion must not force scrolling or remount entire workspaces merely to replay an entrance.

Synchronous mock calls stay synchronous: no artificial pending period, skeleton timer or success delay. Suspense loading decoration is rendered only while a real lazy import is pending. Response/error/value feedback is immediate and animation never blocks a financial, quantity or navigation action. Reduced-motion tokens remove travel and scale. Test state and focus during animation, including rapid interruption and invalid payment recovery.

The permanent operational standards are in AGENTS.md and 01-ui-ux/DESIGN.md. FE-08 implementation scope, actual verification, Figma comparison, and remaining gaps are recorded in [`02-frontend/fe08-closure-report.md`](02-frontend/fe08-closure-report.md). UX-10/11/12 scope, verification, reference comparison and remaining gaps are in [`02-frontend/fe09-10-closure-report.md`](02-frontend/fe09-10-closure-report.md). Dynamic motion evidence and the earlier FE-00–FE-06 verification remain in [`02-frontend/interaction-motion-report.md`](02-frontend/interaction-motion-report.md).

## Public storefront landing

`PublicLandingScreen` owns the public landing composition and `store-landing.css` scopes its layout to that screen. It uses the customer storefront view and action props to select up to four products with normal availability and render the existing product actions. The header count and announcement derive from the same cart supplied by `StoreRoutes`. The editorial WebP is a static landing asset. The Vercel configuration under `frontend/` serves the SPA entry file for direct customer routes when deployed from that project root.
