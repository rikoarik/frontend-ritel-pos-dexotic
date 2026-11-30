# Agent instructions — staged delivery

> **Greenfield:** semua desain dan kode aplikasi dibuat baru; tidak ada repo, UI, API, database atau migrasi aplikasi existing. Referensi eksternal opsional; semua status pekerjaan belum dimulai.

Read README, PRD and app-flow. Work only on the requested stage. Check delivery-gates before advancing; never mark approval yourself. Keep scope, IDs and business rules; request decision for blocked changes. No invented branding. Greenfield: no existing application, code, design or migration target. Create new design and code from scratch; external references are optional.

- Stage 01: design high-fidelity product screens and interaction flows, not code, docs disguised as UI, or test-case galleries. Reuse Astryx back-office patterns; design custom POS and customer/mobile. Review task efficiency, consolidate redundant screens and record mapping. Deliver design handoff; do not implement frontend/backend in this stage.
- Stage 02: read approved handoff and TRD contracts; use React target and official Astryx CLI skills, check actual APIs. Use mock adapter (dev/test only). Do not invent backend or claim security is verified. Keep design tokens, Raut thin icons and natural Indonesian copy. Deliver frontend preview and contract handoff.
- Stage 03: implement Go service and persistence against reviewed contracts. Authoritative pricing, scope, stock, cash and audit. No UI redesign. Implement transaction, concurrency and security tests.
- Stage 04: replace mock with HTTP adapter; verify real cross-role flows, security, cash/stock/receipt/report consistency, UAT and rollback. Do not ship mock, secrets or debug controls.

Do not auto-proceed to another stage. Each stage has its own implementation-plan.md and prompt. Document decisions, limitations, dependencies and actual test results. No fake APIs, fake metrics, fake screenshots or claims of completion. No billing/QRIS/delivery/SHU/simpan pinjam/PO formal unless approved product scope changes. Never copy technical/test terms into product UI.

## Batch-based execution workflow

Follow the active stage's `implementation-plan.md` and the user's explicit batch assignment while respecting `delivery-gates.md`:

- **Resume from checkpoint:** Continue from `CHECKPOINT.md`, `PROGRESS.md`, and `TASKS.md`; do not rebuild completed functionality unnecessarily or restart the project.
- **Strict batch boundary:** Execute only the explicitly requested batch of phases/modules. Do NOT auto-advance to subsequent batches, later phases, or the Golang backend (`03-backend/`).
- **Parallel subagents:** Use up to three parallel subagents with isolated file ownership whenever tasks within the requested batch have no conflicting dependencies, coordinated by one main agent.
- **No hardcoding:** Maintain semantic design tokens (`--rp-*`), centralized UI copy (`frontend/src/copy/`), shared mock fixtures, typed API contracts, reusable components, and strict permission boundaries; enforce with automated tests.
- **Verify before handoff:** Run typecheck, lint, unit/integration tests, production-equivalent `mock-preview` build, Playwright E2E, Astryx Doctor, and desktop/tablet/mobile visual QA against Figma RC 1.1 (`2426561221763865012`) before concluding the batch.
- **Documentation & stop for review:** Update `PROGRESS.md`, `TASKS.md`, `CHECKPOINT.md`, and `02-frontend/testing-guide.md`, then stop and submit a consolidated review report for user approval before proceeding further.
- **Atomic Git commits:** Only create atomic Git commits when working in an initialized Git repository; if no `.git` repository exists, do not run `git init` silently and note the gap explicitly.

## Frontend architecture standards

- Use feature ownership: route entrypoints compose pages; feature folders own their pages, dialogs, forms, hooks, and presentation helpers. Shared design primitives stay in `frontend/src/design/`. Application composition, authentication pages, and navigation belong in `frontend/src/app/`.
- Keep React components focused on one responsibility. Typical components should be 100–300 lines where appropriate; review files above 500 lines, require a documented justification above 1,000, and prioritize decomposing files above 2,000. Line counts are review signals, not quotas. Do not create arbitrary fragments, pass-through wrappers, or new convenience barrels.
- Keep contract types independent of React, design, routes, fixtures, and adapter implementation. Organize contracts and fixture seeds by domain. Retain existing public import paths only as compatibility facades; new internal modules should import the owning domain directly when practical.
- Keep one authoritative mock state per `createMockApi()` instance. Domain services receive that state and authorization context; they must not create competing copies. UI state may hold drafts, filters, selection, and response snapshots, but final stock, prices, payments, permissions, and tenant scope remain adapter-owned.
- Presentation calls the typed API; it must not import fixture seeds or mock internals. Shared modules must not import feature pages. Avoid cross-feature internals and dependency cycles. Put validation with the responsible form/domain, not in route composition.
- Preserve public routes, DTOs, Astryx components, Figma RC 1.1 appearance, semantic `--rp-*` tokens, centralized `src/copy/`, and role/store isolation. Never duplicate operational fixtures, hardcode business decisions in presentation, or change dependency versions as incidental refactoring.
- Keep existing behavioral tests. Add architecture guards for enforceable dependency boundaries and focused regression tests for discovered defects. Test public behavior and invariants rather than the location of extracted functions.
- For a refactoring handoff, record before/after file sizes, extracted responsibilities, residual exceptions, full typecheck/lint/unit/E2E/build/Doctor results, and desktop/tablet/mobile visual comparison scope. Screenshot equality against a local baseline does not independently prove full Figma parity, backend security, or approval.
- See [ARCHITECTURE.md](ARCHITECTURE.md) for current module ownership and the refactoring report for actual verification evidence. Stop after the assigned batch; FE-07+ and backend work require a separate assignment.

## Frontend interaction and motion standards

- Polish only implemented interactions. Preserve layout, routes, copy, permissions, API contracts and business policy. A design inventory item is not authorization to implement a missing command palette, toast, menu, bottom sheet or feature.
- Use `frontend/src/design/motion.css` as the source of `--rp-motion-*` duration, easing, travel, scale and transition tokens. Navigation/overlays and operational feedback consume those tokens; never embed motion durations or transforms in feature components. No new animation dependency for simple feedback.
- Motion is quiet and interruptible: fast control feedback, short entrance/exit, no bounce, parallax, large page travel, staggered business rows, or animation of every mounted element. Prefer transform/opacity; never transition all or tween table/sidebar layout dimensions. Do not add permanent will-change.
- Preserve Astryx press, disabled, popup-anchor, focus and reduced-motion behavior. Match raw controls to the shared token system without replacing built-in interaction controllers. Focus visibility and disabled state must be immediate.
- Honor live prefers-reduced-motion changes. Remove travel/scale and nonessential motion while retaining clear state labels, validation, focus and recovery feedback. Never make completion depend on animationend/transitionend.
- Feedback follows real state: draft quantity/total changes may react immediately; stock, payment and order success follow the adapter result. Never fake latency, display success before return, delay cashier input, or lock rapid quantity actions for animation. Skeletons only represent an actual loading boundary.
- Existing dialogs/drawers must trap focus, close with Escape where policy allows, restore a valid trigger, preserve scroll, and keep background content unavailable to keyboard interaction. Uncertain payment remains nondismissible until checked. Exits must not leave invisible blockers or defer the business operation.
- Test keyboard, restoration, reduced motion, rapid repeated actions, error/recovery and authoritative status changes. Capture browser video/dynamic assertions for motion; screenshots prove settled layout only. Record the tested browser/viewports and browser-fallback limits.
- Update DESIGN.md, ARCHITECTURE.md, testing guide and checkpoint with actual results; stop after the assigned batch. This does not approve another feature phase or backend work.

<!-- ryux-rules:start -->
## RYUX

RYUX is installed as one skill, `ryux`, in this project's agent skills folder. Load it before any
UI, UX, copy, frontend, or product visual work (illustration, 3D, imagery, motion), even when the
request does not mention RYUX. Say what you are doing (analyze, design, build, critique, or QA); RYUX
picks the knowledge it needs and ends with the Delivery Gate. Reference screens and structured review come
from the ryux MCP when it is connected (early access, by key); RYUX works fully without it.
<!-- ryux-rules:end -->
