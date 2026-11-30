# Customer identity and checkout decisions — for product review

**Historical proposal:** The current assignment approved D1–D12 for Stage 02 mock frontend; see [the authoritative decision record](customer-auth-checkout-approved.md). The text below preserves the earlier proposal, not current blocking policy. No gate or production-security approval is implied.  
**Stage:** Stage 02 mock frontend planning.  
**Baseline:** PRD, TRD and app-flow reviewed 29 Nov 2026; subsequent UX-10/11/12 implementation remains public-preview-only.  
**Decision owners:** Product owner/pengurus for business rules; FE/BE leads for contract and security design after policy decisions.

This document makes the remaining customer journey questions reviewable. The rules supplied for this review are listed as proposals, and existing requirements remain authoritative where they are already decided. No frontend or backend auth/checkout action is enabled by this document.

## 1. Source reconciliation

| Topic | Existing source | Proposed review rule | Status / reconciliation |
|---|---|---|---|
| Guest browsing, chat and cart | PRD PR-01/03/04/05; TRD R01/03/04/05; app-flow says guest may create a draft cart and catalog remains available after AI failure | Browsing, chat and cart remain available before login | Aligned. Cart remains a draft; it does not reserve stock or create an order. Persistence duration/device scope is still undecided. |
| Authentication before checkout | PRD PR-02 requires customer registration/login; PRD PD-03 records mandatory login only as a proposal. App-flow says login/merge “bila diperlukan” and labels checkout login requirement as needing approval. UX-11 has account/sign-in states but is not an authorization policy. | Require customer authentication before confirming checkout | Consistent with the recorded PD-03 proposal, but **not yet approved**. Do not treat screen flows or fixtures as approval. |
| Guest/account cart merge | PRD PR-05, TRD R05, app-flow all require explicit choice for same-store guest/account drafts and prohibit silent or cross-store merge | Keep both carts until customer selects an explicit merge result | Aligned. Need an approved exact merge policy for duplicate line quantity and availability revalidation. |
| Payment method and timing | PRD pilot policy and TRD R08/BR-04 specify cash at pickup; no online payment/QRIS | Pay cash to the cashier at pickup | Aligned with current pilot scope. No online tender or payment success at order creation. |
| Order creation and revenue | PRD PR-06/07 and business rules; TRD R06/07 and BR-02/05 | Confirmed order reserves stock, stays unpaid and creates no sales revenue | Aligned. Order creation is not settlement; unpaid orders remain excluded from sales revenue. |
| Preparation and stock mutation | TRD BR-04: prepare/ready is fulfillment; pickup settlement atomically decrements physical and reservation | Successful cashier settlement completes the sale | Aligned if settlement remains the only paid-sale posting. Preparing an order must not decrement physical stock a second time. |
| Cancellation and expiry | PRD PD-07: customer cancel before preparation; authority after preparation, deadline and expiry open. TRD BR-03: valid cancellation releases reservation once; after-preparation change follows approved policy. | Cancellation releases reservations under approved inventory rules | Aligned only at this level. No after-prepare cancellation, no-show, timeout or automatic release behavior is approved here. |
| Pickup code and customer order history | PRD PR-07; TRD R07, identity/scope BR-09 and Order entity | Code/history belong to the authenticated customer’s order | Ownership requirement aligns. Code format, expiration, regeneration, anti-enumeration and proof requirements remain to be decided. A code is not proof of cashier authorization by itself. |
| Recovery and retries | PRD PR-19; TRD R18, BR-06 and error semantics | Retry must not create a duplicate order or reserve twice | Aligned. Reuse the same idempotency key for the same logical submission; status recovery must be available for uncertain results. |

### Conflicts and unresolved requirements

No direct conflict was found between the six supplied business proposals and the core PRD/TRD rules. The issue is that several corresponding policies are explicitly still open:

- PD-03 makes mandatory checkout login a proposal, not a decision.
- PD-04/O-A leaves quote lifetime and exact changed-price/stock recovery behavior open.
- PD-07/O-E leaves pickup deadline, no-show/expiry, automatic release and post-prepare cancellation authority open.
- PD-09/O-G requires explicit same-store cart merge but does not define duplicate-line quantity resolution or guest cart retention.
- PRD/TRD PD-13 leaves contact/privacy/retention and reset channel rules open. TRD security requirements call for one-time expiring reset credentials but do not authorize email delivery.
- TRD describes candidate APIs and transactions; it does not authorize implementation or prove production security. UX screens and demo personas are not account grants.

If a new decision changes those existing constraints, record it in the PRD/TRD decision log before implementation. Do not silently infer deadlines, credential rules, or stock release policy.

## 2. Proposed user-visible journeys

### A. Guest browse and cart

1. Guest selects a public store, browses catalog, uses shopping chat, and edits one store-scoped draft cart.
2. Both catalog and chat use the same draft cart. AI/chat failure leaves the draft usable; no online order is implied.
3. Draft persistence is **undecided**: choose whether a guest cart survives reload, browser restart, or only the active tab/session. Until decided, do not promise durable storage or cross-device recovery.
4. Draft quantity is integer and capped by current public sellable availability for presentation. This is not a reservation or authoritative availability guarantee.
5. If the guest later authenticates and an account cart exists, show both carts and let the customer choose the result. Do not merge across stores. Revalidate price/availability before quote.

### B. Authenticated checkout

1. Customer chooses checkout; if unauthenticated, route to the proposed customer-only login/registration flow while preserving the scoped draft cart. Do not reuse staff authentication or staff sessions.
2. After authentication, derive customer ownership from the verified customer session. Do not accept a client `customerId` as authority.
3. Server quote revalidates store publication, item sellability, integer quantities, current selling price, and available stock. It returns an immutable versioned snapshot and expiry. Quote alone does not reserve inventory.
4. Customer reviews store, quantities, item prices, total, pickup/cash terms, and quote validity. If price or stock changes, identify affected lines, issue no order/reservation, and require customer review of a new quote.
5. On explicit confirm, atomically validate the live quote and stock, create one `NEW` unpaid order, reserve every line exactly once, attach the order to the authenticated customer, generate a pickup credential, record an order event and idempotency result. No revenue, cash, paid receipt or paid report row is created.
6. If any line cannot be reserved, reject the complete transaction without partial order/reservation. Return a recoverable conflict response that leaves the cart available for edits.

### C. Preparation, pickup and payment

1. Existing authorized Operations workflow moves `NEW → PREPARING → READY`; preparation does not decrement stock again.
2. Customer order history/detail exposes only own order, customer-safe status, pickup code/status, order snapshots, and receipts after settlement. It omits internal CRM/fulfillment notes.
3. Cashier verifies the scoped order and pickup credential through the existing authorized POS flow, confirms goods, and receives cash during pickup.
4. A single successful cashier settlement marks the order completed/paid and atomically posts one sale, cash/shift entry, stock decrement plus reservation consumption, stock ledger effect, receipt snapshot, and report-eligible revenue.
5. Duplicate settlement returns the original result or conflict without a second sale/stock/cash/report mutation. Uncertain payment result is checked with the same settlement identity before retry.

### D. Cancellation and reservation release

1. Proposed customer cancellation is allowed only while the order is `NEW` and before preparation begins, matching PRD PD-07.
2. Successful cancellation transitions once to `CANCELLED`, releases that order’s remaining reservation once, restores sellable availability, and creates no revenue/refund/sale.
3. A retry of the same cancellation returns the same result; a competing cancel/prepare or a cancellation after prepare produces an explicit state conflict and no stock change.
4. Release after prepare, expiry/no-show, pickup deadlines, and any return/refund remain blocked pending product/operations approval. Do not enable automated release by assumption.

## 3. State transitions

| Aggregate | Proposed states/transitions | Authority / side effect |
|---|---|---|
| Customer identity | `anonymous → authenticated_customer → expired/signed_out` | Customer-only auth/session. Staff identity and grants stay separate. Recovery channel, expiry, refresh and device/session revocation policy need approval. |
| Guest cart | `empty ↔ draft_guest` | Guest store-scoped draft; persistence and retention TBD; no reservation. |
| Customer cart | `empty ↔ draft_customer` | Own customer session; server/cart scope; no reservation. Guest merge is explicit, same-store, and revalidated. |
| Quote | `absent → valid → consumed` or `expired/invalidated` | Server-generated snapshot/version. Expired or changed quote cannot confirm; no reservation before order commit. TTL TBD. |
| Order | `NEW(unpaid,reserved) → PREPARING → READY → COMPLETED(paid)` | Order service creates NEW; existing Operations owns preparation/readiness; existing POS owns settlement/completion. Cancellation from NEW only is current proposal. |
| Order cancellation | `NEW → CANCELLED(unpaid,unreserved)` | Authorized customer action before preparation; release exact reservation once. Post-prepare/expiry policy TBD. |
| Reservation line | `none → reserved → consumed` on settlement, or `reserved → released` on valid cancel | Inventory transaction; quantity cannot exceed sellable availability; one terminal effect per order line. |
| Pickup code | `issued → verified for scoped READY order → consumed on settlement` | Generated by the order service. Exact code format, expiry, rate limits and replacement rules TBD. Verification does not itself settle or grant cross-store access. |
| Sale/payment | `unpaid order → cash tender accepted → settled` | POS cashier with authorized store and active shift; one settlement identity; atomic sale/cash/ledger/receipt result. Failed/uncertain outcome must be queried before retry. |

`PREPARING` does not itself consume physical stock. For quantity `q`, order confirmation changes `reserved += q` and leaves physical unchanged; settlement changes `physical -= q` and `reserved -= q`; a valid pre-prepare cancellation changes `reserved -= q` and leaves physical unchanged. These are proposed contracts consistent with TRD BR-02/03/04 and require concurrency tests in backend before production.

## 4. Authorization requirements

- Separate `customer` principal/session from `staff` role grants. A customer registration or login can never produce `admin`, `operations`, `cashier`, CRM, supplier, reporting or platform capabilities.
- Authenticate before checkout confirmation if PD-03 is approved. Authentication does not authorize staff operations.
- Derive customer ID from the authenticated principal for profile/cart/order/membership access. Ignore or reject user-supplied owner IDs. Check ownership on each resource read, update, cancellation and pickup history call.
- Bind cart, quote, order, reservation, pickup verification, settlement and store to the same authorized store and server-issued resource references. Store slug/route/client scope is not authority.
- Customer order DTO includes only own public data. Do not expose another customer’s orders, support/CRM internal notes, staff audit data, private HPP, or cross-store values.
- Pickup settlement still requires authorized cashier session, store grant and active shift. Knowledge of an order ID or pickup code alone is insufficient.
- Reset/session recovery cannot claim email was sent unless an approved channel actually sends it. Apply rate limits, non-enumerating responses and token protection after policy/security review.

## 5. Candidate idempotency and transaction semantics

These are proposals for TRD/API review, not an executable contract:

- Require an opaque client-generated idempotency key for `POST /customer/orders` and use the same key for retries of the same confirm intent. Scope the uniqueness by authenticated customer, store, operation and key. Do not issue a fresh key on timeout retry.
- Store a canonical request hash alongside the key and the full terminal response/resource reference. Same key + same hash returns the original order ID, pickup code and status with no new writes. Same key + different hash returns `409 IDEMPOTENCY_CONFLICT` and performs no writes.
- Quote ID/version must be included in the canonical request and must be valid, unexpired, scoped to that customer/cart/store, unused and match server-side totals. Client-sent total or price is never authoritative.
- In one database transaction: lock or conditionally update stock rows; validate all lines; consume quote; create order and immutable lines; reserve all lines; add the order event/audit reference; persist idempotency response. Commit all or none. Do not call external services while holding row locks.
- A failed stock/quote/state check records a safe terminal result only as defined by the approved retry contract; it never leaves partial reservations or an order. A corrected cart requires a new quote and a new confirm intent/key.
- Cancellation has its own idempotency identity. Lock the order and reservation rows; only valid `NEW` state releases the remaining quantity once. Repeating a completed cancel returns the same result; racing prepare/cancel admits only one state transition.
- POS settlement keeps its own idempotency key, unique order settlement constraint and status-query recovery. Customer order confirmation key must never be reused as a payment key.
- Retention duration for idempotency records, quote TTL, replay response disclosure, key length/entropy and concurrent first-request handling require FE/BE sign-off.

## 6. Stock, revenue and audit invariants

1. `available = sellable_physical - reserved`; `0 ≤ reserved ≤ sellable_physical`; damaged/non-sellable units are excluded.
2. Guest cart, customer cart and quote do not change balances or ledger.
3. Order create is atomic, unpaid, non-revenue, reserved once, scoped and customer-owned.
4. A shortage/change affecting any line produces no partial reservation or order.
5. Prepare/ready does not decrement physical stock; pickup settlement consumes reserved stock and decrements physical equally once.
6. Customer cancel before preparation releases reserved quantity once; physical stock does not change. Other cancellation/expiry transitions await policy approval.
7. Sales/revenue reports include only settled POS sales; an unpaid pickup order is not revenue. Reporting snapshots retain their established source rules.
8. Every transition records authorized actor, tenant/store, timestamp, resource reference, idempotency/correlation identity and stock/cash delta as applicable. No secret, password, raw auth token or full payment credential in audit/logs.
9. Same-store scope, order ownership and role authorization are checked server-side. Client route guards and mock adapter tests do not establish production security.

## 7. Acceptance criteria for a later approved implementation

- Guest can browse the public storefront, use catalog/chat and edit one shared scoped draft cart without authentication, account creation, payment, order or reservation.
- Guest cart persistence and merge behavior match a separately approved retention/storage decision; same-store merge prompts explicitly and handles duplicate lines deterministically; no cross-store merge occurs.
- Customer login/session remains distinct from staff auth; expired, revoked, malformed and unauthorized sessions recover safely without privilege escalation or account enumeration.
- Checkout requires an approved customer session and displays server-revalidated store, item, integer quantity, unit price, total, cash-at-pickup terms and expiry.
- Changed price/availability or expired quote returns a reviewable conflict and creates neither order nor reservation; customer must explicitly confirm a fresh quote.
- Successful confirmation produces exactly one `NEW` unpaid customer-owned order, pickup code, immutable line snapshot and reservation per line; sales/revenue/shift/ledger settlement effects are absent.
- Invalid/insufficient stock across one or multiple lines creates no partial order/reservation. Concurrent attempts for the final available unit allow only the quantity policy result approved by product and inventory owners.
- Retry with same idempotency key/hash returns the original order/code; changed payload with same key conflicts; timeout can be recovered by querying status without another order.
- Customer can see only own history/detail/status and settled receipt; unknown/foreign IDs reveal no record; private notes/contact/cost are not leaked.
- Only authorized cashier in authorized store and active shift can settle a ready order; pickup code is rate-limited and cannot authorize payment on its own. Successful/uncertain settlement is idempotent and recoverable.
- Valid pre-prepare cancellation releases reservation once, leaves physical stock unchanged, and remains unpaid/non-revenue. After-prepare/expiry/no-show paths stay blocked until separately approved.
- Cross-module tests reconcile order/reservation, Operations queue, cashier sale/cash/receipt, inventory ledger and reports against exact shared fixture values; reset-isolated tests cannot mutate historical snapshots.

## 8. Product owner decisions required before contract approval

1. Approve/reject login required before order confirmation (PD-03) and define account creation/verification method.
2. Decide guest cart persistence duration and location (tab/session/device/server), consent, logout behavior, and whether it survives browser clearing or store visibility changes.
3. Approve exact same-store guest/account merge UX and quantity policy for duplicate items; define behavior for newly unavailable/changed-price lines.
4. Define customer identity fields, required verified contact, consent, profile update, account recovery channel and privacy/retention rules. No email-delivery claim without a real approved channel.
5. Approve quote TTL (O-A), quote refresh/error semantics, store publication check, exact user confirmation after price/stock changes, and whether a quote can be renewed.
6. Approve reservation rule for every order line (all-or-none), reservation expiry, and behavior when a store closes or stock is corrected during checkout.
7. Confirm order lifecycle and payment point: order stays unpaid until an authorized cashier settles pickup; confirm no online payment in this pilot.
8. Confirm customer cancellation allowed only before `PREPARING`; decide post-prepare cancel, expiry/no-show owner/deadline, auto-release, and exception handling (PD-07/O-E).
9. Decide pickup code format/entropy, expiry/reissue, attempts/rate limit, display channels, masked alternate verification and what cashier must physically verify; code is not authorization by itself.
10. Approve order-history fields/timeline, store closure access to old orders, receipt visibility after settlement, and public vs internal support-note projection.
11. Confirm order-create/cancel/settle idempotency record scope, hash mismatch behavior, replay response, retention, conflict and status-query semantics.
12. Product owner/pengurus approve business flow; FE and BE leads approve DTO/state/transaction/security contract; inventory/Operations owners approve stock/cancel invariants. Only then may a later Stage 02 mock-contract task or Stage 03 backend task be separately authorized.

## 9. Current boundary

PRD/TRD requirements above remain as written. This document records a proposed interpretation for review; it does not amend approved policy, activate a login requirement, change delivery gates, or authorize frontend/backend work. Existing customer frontend must keep checkout/auth/order history unavailable and must not simulate successful order creation. Gate statuses remain unchanged.
