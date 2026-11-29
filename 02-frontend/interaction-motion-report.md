# Frontend Interaction & Motion Polish — consolidated report

Date: 28 November 2026 (WIB). Scope: implemented frontend through FE-06 (Platform, Admin, CRM, POS, Orders and Inventory). Three parallel subagents owned primitive motion, navigation/overlays, and operational feedback; the coordinating agent integrated styles, loading/focus behavior, dynamic verification, browser recordings and documentation. No design, business-policy, API, dependency or feature-phase expansion was authorized or performed.

## Implemented refinement

| Area | Result |
|---|---|
| Motion system | Central `design/motion.css`: 120 ms fast/exit, 160 ms state feedback, 200 ms entrance; decelerating curves, 4 px travel, .99 raw-control press scale, opacity and disclosure tokens. No animation dependency. |
| Astryx controls | Existing pointer/coarse press, disabled/busy, grouped-button, popup-anchor, tooltip exit ownership and reduced-motion mechanisms retained; project CSS aligns timing rather than replacing controllers. Raw controls receive consistent fine-pointer hover and modest press feedback. |
| Inputs, checkboxes, switches, tabs, badges, tooltips | Existing state/focus semantics retained; focus and checked/selected states stay immediate. Shared recipes avoid delayed validation, invented switch thumbs or animating every badge. Disabled policy controls remain disabled. |
| Navigation | Rail geometry changes immediately; active indicators and press feedback remain tied to route. Account disclosure supports outside click, focus departure and Escape. Mobile drawer handles repeated open/close, route selection and resize back to the visible desktop trigger. No width tweening. |
| Dialogs, drawers, backdrops | Small token-driven entry; persistent native modal elements support discrete exit/top-layer transitions. Custom POS overlays keep immediate unmount/close, with no delayed invisible blockers. Shared small focus helper traps Tab, honors Escape policy, restores the current valid invoker, balances nested locks and restores prior sibling inert state. |
| Loading | Existing real Suspense boundary has static decorative skeleton lines and brief opacity entry. No fake request, latency, spinner loop or synchronous-operation pending state. |
| Operational feedback | State-derived notices/empty results, numeric quantities/subtotals/totals, payment change, completed checklist items and confirmed response messages. Table hover/focus/selection feedback is immediate; rows do not animate en masse. |
| POS | Functional quantity increments preserve rapid batched clicks, sellable ceilings and immediate removal. Buttons stay mounted while numeric spans refresh. Background F4/F8/F10 shortcuts cannot interrupt a modal; uncertainty remains nondismissible and retry-locked until actual status recovery. |
| Forms and outcomes | Existing API errors remain alerts and permit legitimate immediate retry. Inventory save/category, CRM profile and platform support feedback is announced only after the adapter returns; stale saved feedback clears on subsequent edits where applicable. No invented success. |
| Orders and stock | READY confirmation does not change order truth until confirmation succeeds; unpaid state stays unpaid. Progress geometry commits immediately to preserve rounded appearance; live percentage provides feedback. Stock adjustment/posting policy guards remain unchanged. |
| Route focus | Focus transfer uses preventScroll; no mass page entrance, workspace remount for animation or forced scrolling. |

Installed Astryx source and Context7 v0.7.17 documentation were inspected: [Button behavior](https://github.com/meta/astryx/blob/v0.7.17/docs/specs/components/Button/Button.spec.md), [reduced-motion animator](https://github.com/meta/astryx/blob/v0.7.17/packages/core/src/motion/README.md), [theme motion contract](https://github.com/meta/astryx/blob/v0.7.17/docs/specs/AST-108-theme-motion/spec.md). Existing component controllers remain responsible for their interactions.

## Deliberately outside implementation

The current frontend has no command palette, standalone contextual-menu system, toast service, general accordion or bottom-sheet component. Figma inventory entries do not authorize adding these features in a polish batch. Existing account disclosure, navigation drawer, custom POS drawers and inline outcome notices were refined. Later modules remain outside scope. As mock calls are synchronous, a fabricated payment-processing delay would be misleading; recordings demonstrate the actual payment/recovery response instead.

## Accessibility and reduced motion

Normal preference uses short, interruptible opacity/transform effects. Live reduced preference removes overlay travel/scale and nonessential entrances, with near-instant shared timing; status labels, validation, disabled states and focus remain available. No operation waits for animationend, transitionend or a timer.

Native dialogs retain browser keyboard ownership. Custom modal background siblings are inert while active; nesting is reference-counted, prior inert and body-overflow values restored. Search/tender initial-focus intent is explicit, including when a mobile cart is replaced by another overlay. When uncertain payment replaces its form, focus remains inside the recovery container. The helper restores only connected triggers; route focus can then own navigation.

## Verification

| Check | Actual final result |
|---|---|
| Typecheck | PASS; no errors |
| Lint | PASS; no errors or warnings |
| Unit/integration | PASS; 14 files, 99/99 tests (86 retained + 13 added) |
| E2E | PASS; 39/39 cases in 17.2 seconds, including every existing journey plus interaction, playback and coarse-touch checks |
| mock-preview build | PASS; 2,501 modules; existing large-chunk warning remains (main chunk 634.91 kB uncompressed) |
| Default-mode guard | Correctly rejected: Only the mock-preview build is available in this stage. |
| Astryx Doctor | PASS; 17 pass, 0 warn, 0 fail, 12 info |
| Browser recordings | Six completed; normal/reduced across all three viewports; zero console/page errors or overflow |

New regression coverage includes four motion guards; six focus/disclosure cases; three rapid quantity/payment cases; browser navigation, in-flight animation bounds, live preference changes, actual mobile-cart scroll restoration, coarse-pointer tapping, and authoritative READY/payment recovery. All existing tests remain unchanged. One initial playback assertion compared literal 200ms with Vite’s equivalent .2s; it was corrected to compare normalized duration. A scroll test was strengthened to wait for the real terminal before taking its nonzero scroll snapshot. These were test-harness corrections, not accepted product failures.

The final source was rebuilt and its complete unit/E2E checks repeated after restoring search-focus intent and immediate progress geometry. Doctor’s action check is informational because it detects DOM event listeners; it does not certify every handler. All changes remain inside the assigned frontend batch.

## Dynamic evidence

Six real browser recordings, approximately 6–8 seconds each, demonstrate normal and reduced motion at desktop 1440×900, tablet 820×900 and mobile 390×844. They show rail/drawer interaction, repeated product additions, customer search/empty feedback, payment uncertainty, locked dismissal and recovery to the actual success response. No synthetic UI states were injected. Recording waits provide viewing time only and do not delay application code.

- [Desktop normal](motion-evidence/desktop-no-preference.mp4) · [desktop reduced](motion-evidence/desktop-reduce.mp4)
- [Tablet normal](motion-evidence/tablet-no-preference.mp4) · [tablet reduced](motion-evidence/tablet-reduce.mp4)
- [Mobile normal](motion-evidence/mobile-no-preference.mp4) · [mobile reduced](motion-evidence/mobile-reduce.mp4)
- [Recording assertions](motion-evidence/recording-results.json) · [media durations](motion-evidence/media-manifest.json)

The capture script is frontend/tests/visual/record-motion.mjs. Original WebM and H.264 MP4 derivatives are retained. In-flight E2E assertions inspect running browser animations and duration bounds, verify that reduced motion removes them, and toggle the preference without reload. This provides dynamic evidence beyond settled screenshots. Sampled recording frames are also inspected for unintended travel, transient blockers and incorrect state ordering; no measured 60 fps or real-device performance certification is claimed.

## Settled visual review and Figma

Compared 39 sampled states (13 routes/dialogs × 3 viewports) with the preserved pre-motion architecture baseline under reduced motion. All dimensions stayed the same; zero page errors and horizontal overflow. **35 samples are pixel-identical.** The strict equality script exits nonzero for the other four, whose differences were inspected rather than silently accepted:

| Sample | Changed pixels | Review |
|---|---:|---|
| Desktop Platform | 35 | Border/text edge rasterization; maximum channel difference 1/255 |
| Desktop pickup | 25 | Rounded-edge rasterization; maximum channel difference 2/255 |
| Tablet pickup | 25 | Rounded-edge rasterization; maximum channel difference 2/255 |
| Mobile Platform | 7,404 | Intended new hover opacity on the existing Tinjau button under the desktop browser’s fine-pointer emulation; same bounds/layout |

[Raw strict comparison](motion-evidence/settled/compare-results.json) · [reviewed differences and bounds](motion-evidence/settled/visual-review.json). Before/after PNGs are retained in the same folder. This is a reviewed visual check, not a claim of 39/39 pixel equality. Initial mobile search-focus and progress-corner differences were corrected before these final captures. Physical touch pointers suppress the fine-pointer hover treatment, and a separate touch-context E2E checks coarse-pointer behavior.

The live Figma POS frame 19:27776 was inspected alongside the RC 1.1 references. Existing frontend differences (expanded rail/shift density, initials instead of product photos, empty initial cart) remain recorded in the prior architecture report; they were not redesigned. The live frame is not independently authenticated as the immutable historical RC 1.1 version. Settled screenshot regression and dynamic browser recordings do not establish full Figma parity or approval.

## Architecture, delivery and limits

Application contracts, authoritative mock operations, fixture state and existing centralized copy were not modified in this batch. Existing test files remain in place; new regression files were added, plus a focused initial-focus case. All TS/TSX files remain below 500 lines; no oversized component was introduced. Layout/styles continue using semantic --rp-* tokens. No dependency version was changed.

Permanent standards are recorded in AGENTS.md, ARCHITECTURE.md and 01-ui-ux/DESIGN.md. The frontend testing guide and checkpoint track this batch. No Git repository exists, so no commit or repository initialization is claimed. RTK.md remains absent. Approval gates remain unchanged.

Dynamic verification uses desktop Chromium with emulated viewports/preferences, not physical mobile hardware or Safari/Firefox certification. Native ::details-content, @starting-style and allow-discrete behavior is progressive: unsupported browsers retain functional immediate disclosure/dialog behavior. Conditional custom overlays close immediately rather than replaying an exit after unmount. Doctor does not certify full source-level Astryx purity or every button action. Backend security, concurrency, UAT and production readiness remain unverified.

Stopped after this batch for review. FE-07+, other feature phases and the Go backend were not started.
