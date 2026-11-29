# FE-09 / FE-10 Stage 02 Execution Plan

**Authorization:** User authorized completion of remaining Stage 02 mock frontend work in the pasted task on 29 Nov 2026. This authorizes implementation, not G1/G2 approval. UX-10/11/12 remain draft handoffs; all delivery gates stay unchanged. Work remains mock-only. No backend or real AI service.

**Source of truth:** roadmap table in `02-frontend/implementation-plan.md` (FE-09 customer storefront/chat/catalog/cart/checkout/orders/member; FE-10 auth/recovery/hardening), `01-ui-ux/screen-registry.md` (`UI-CU-*`, `UI-AU-*`, `UI-MB-CU-*`), UX-10/11/12 handoffs and `fixture-ux10-ux12.md`, `00-product/PRD.md`, and `00-product/app-flow.md`.

## Scope and dependencies

| Workstream | Screens / dependencies | Ownership and guardrails |
|---|---|---|
| FE-09 public store/catalog/product | `UI-CU-01/02/06/07/23`; 8 products from shared catalog; store scope/publication from existing fixtures; real Figma image hashes | Feature-owned presentation; customer-safe adapter projection only; closed store cannot accept orders; unknown slug reveals no directory |
| FE-09 AI chat | `UI-CU-03/04/05`; deterministic mock catalog intents; one cart shared with catalog; own-order status requires customer ownership | No real AI or fabricated recommendation; ambiguity asks user; sold-out sugar skipped with notice; failure leaves cart intact |
| FE-09 cart/checkout | `UI-CU-08/09/10/11/12`; shared in-memory state, scoped quote/revalidation, existing order/stock model | Do not reserve until explicit successful order action; integer quantities; use an idempotency key; never report paid; mismatches require re-review; no online payment/delivery |
| FE-09 customer account/orders/member/help | `UI-CU-13..22`; existing CRM/order/receipt/complaint source data; customer-owned read model | Exact fixture values; no internal CRM notes; cancellation only for `NEW`; post-prepare action locked; member pricing regular-only; member review decisions remain staff-owned |
| FE-10 customer/staff auth and recovery | `UI-AU-01..13`, existing staff auth and grants, customer profile fixtures, session lifecycle | Customer and staff surfaces separate; customer self-registration grants customer capability only; no staff self-registration; no OAuth/OTP; reset/invite tokens cannot be invented; neutral reset response without claiming email was sent; no raw tokens or account-existence leak |
| FE-12 responsive consolidation | `UI-MB-CU-01..12` | Per-feature mobile layouts at 390/360/430 and tablet transitions 1024/768; safe areas, keyboard-aware chat, touch targets, single sticky CTA; avoid duplicating domain logic |

## Existing-state reconciliation

- Staff routes/authentication, retail product/order/POS/inventory mock state, customer CRM fixtures, shared tokens, Astryx primitives, motion hooks, and protected FE-07/08 remain authoritative. Public customer screens are not yet implemented in the repository at the checkpoint.
- Storefront reads only public availability, retail price, customer name/unit/category, store public details, and licensed image assets. HPP, internal SKU, physical/reserved/damaged quantities, customer PII unrelated to the signed-in account, and staff/audit data are excluded.
- Reuse the existing shared product/order/stock state; do not seed a competing customer catalog or copy historical orders into new fixture files. New values may be produced only by explicit user actions in the mock session and must be described as ephemeral mock state.
- No purchase-order, AP, debt, delivery, QRIS, promotion, loyalty, offline checkout, mandatory NIK, or external AI/payment/email feature is in this plan.

## Pending decisions isolated

G1 global remains pending. Unapproved decisions remain disabled or unavailable: login requirement at checkout, membership tariff, cancellation after preparation/expiry, member revision/revocation criteria, chat retention, reset email/TTL/cooldown, staff invite validity/grant, and commercial icon/image licensing. Mock behavior is not evidence of production authorization, token security, email delivery, or transaction isolation. Proposed API shapes stay in `04-integration/contract-handoff.md` as proposals only.

## Verification and delivery boundary

Run per-module focused tests and Figma comparisons, then freeze the source and run typecheck, lint, unit/integration + architecture/anti-hardcode/scope/motion guards, mock-preview build, default-build rejection, Astryx Doctor, default four-worker Playwright, responsive captures, keyboard/accessibility/reduced-motion checks, and protected baseline comparison against `c08bfb9`. Update `PROGRESS.md`, `TASKS.md`, `CHECKPOINT.md`, `02-frontend/testing-guide.md`, architecture/design docs, and the final handoff with actual outcomes. Commit/push using the existing `main`/`origin` workflow. Do not update gate approval statuses; stop for review at Stage 02 completion, with G1/G2 readiness evidence only.
