# Customer authentication and checkout — D1–D12

29 November 2026. Product-owner decisions supplied in the current assignment authorize **Stage 02 mock frontend only**. This record supersedes the unresolved questions in `customer-auth-checkout-decision.md` for the scope below; that proposal is retained as historical rationale. It does not grant reviewer sign-off, approve G1/G2, authorize Go implementation, or establish production security.

| Decision | Authorized mock behavior |
|---|---|
| D1 | Guests browse, chat and edit a shared store-scoped cart. Customer authentication **and verified email are required before requesting a quote**, not merely before confirmation. Customer/staff principals remain separate; drafts survive authentication. |
| D2 | Guest draft persists locally for seven days, store-scoped, containing product IDs and integer quantities plus storage/version/expiry metadata only. No credentials, PII or authoritative prices; no reservation. Browser clearing can remove it. |
| D3 | Same-store merge requires explicit review and duplicate-line resolution: sum, guest quantity or account quantity. Preserve drafts on conflict; never silently discard, clamp, cross-store merge or submit. Revalidate availability/prices. |
| D4 | Email/password, verified email, no required NIK. Deterministic verified/unverified test accounts; new registrations remain unverified. No real email delivery. Proposed access 15 minutes, rotating refresh 30 days, idle 12 hours, one-use reset 30 minutes are mock settings pending production security review. |
| D5 | Quote valid five minutes; no reservation. Validate publication, product, integer quantity, price and availability at quote and confirmation. Changes/expiry require affected-line review and explicit fresh confirmation; no partial order. |
| D6 | Order creation atomically reserves all lines or none. NEW is unpaid, non-revenue and does not reduce physical stock. Store closure blocks new orders but preserves owner access; corrections cannot silently invalidate reservations. |
| D7 | Operations owns PREPARING/READY. Cash-at-pickup only; authorized cashier, matching store and active shift settle through existing POS logic. One sale/cash/receipt/ledger/report effect; prepare/ready never consume stock. |
| D8 | Owner cancellation only NEW, release exactly once. Post-preparation cancellation remains disabled. A 24-hour pickup deadline measured from READY is proposed only; no automatic expiry, release, reminders or no-show enforcement. |
| D9 | New pickup credentials: eight random numeric digits, unique among active orders in the store; owner-only customer display. Five failed attempts per order per 15 minutes trigger throttling. Cancel/settlement invalidate verification. Code knowledge alone grants neither payment authority nor private access. Secure storage/reissue await backend review; no alternate proof workflow. Historical codes are retained. |
| D10 | Own profile, cart, quote, orders and eligible settled receipts only, including historical orders after closure. Exclude HPP, internal SKU, staff notes/audit and others' records. Unknown/foreign-resource responses do not disclose ownership. |
| D11 | Separate scoped create/cancel/POS settlement idempotency identities with canonical payload hash. Same request/key returns original resource; hash mismatch conflicts. Preserve keys during uncertainty; status check before retry. Proposed 90-day retention awaits review; durable order/settlement uniqueness must outlive key retention. |
| D12 | Implement and verify mock frontend, reconcile documentation/contracts/screens, submit engineering handoff and **stop at G2 for explicit review**. No fabricated approval or backend concurrency/security claim. |

## Remaining unapproved policies

- Auto-expiry/no-show, reminders, business-hours exceptions, pickup-deadline enforcement and post-preparation cancellation.
- Production session/token storage, rotation/reuse protection, reset/email provider, privacy and retention policies, idempotency retention and credential reissue.
- Existing unrelated member pricing, refund/return approval, shift closing, supplier permissions/cost discrepancies and global design sign-offs remain unchanged.

## Interpretation and source reconciliation

PRD PR-01–07/09/19, TRD BR-02–06/09 and flows F01–F04 remain authoritative. D1 resolves the former “login at confirmation” proposal more strictly at quote request. D3 resolves duplicate quantity choice without changing integer-unit rules. D5 selects five-minute quote validity. D8 explicitly does **not** approve expiry despite historic EXPIRED fixtures. D9 specifies format but does not require rewriting historical pickup codes or expose internal staff timelines.

Production transaction, concurrency, persistence, transport and security contracts remain candidate engineering work. Mock evidence only demonstrates behavior in one in-memory adapter instance.
