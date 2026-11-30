# Shared API contract handoff — FE ↔ BE

Draft template. Initial endpoint candidates and data model are in [TRD](../03-backend/TRD.md); do not treat as finalized OpenAPI. FE fills during mock implementation, BE reviews before coding. UI visual changes reviewed with design. No mock-derived financial rules override TRD.

## Current D1–D12 reconciliation — 29 November 2026

Customer mock contracts are being implemented under [approved mock-only decisions](../00-product/customer-auth-checkout-approved.md). Earlier unavailable-only customer notes are historical. `frontend/src/application/contracts/customer.ts` defines customer sessions/profile, store carts/merge, quotes/conflict lines, create/status/cancel and owner order DTOs. `api.ts` adds scoped pickup verification and required pickup credential for settlement. Candidate wire mapping and pending security settings are in [TRD §13](../03-backend/TRD.md).

New errors: `EMAIL_UNVERIFIED`, `QUOTE_CONFLICT`, `QUOTE_EXPIRED`, `CART_CONFLICT`, `IDEMPOTENCY_CONFLICT`, `PICKUP_CODE_INVALID`, `RATE_LIMITED`; existing `UNAUTHENTICATED`, safe `NOT_FOUND`, `FORBIDDEN`, validation/conflict and `NETWORK_UNCERTAIN` remain. Quote and create responses never authorize staff. Customer order history is an allowlist, not serialization of staff `OnlineOrder`. Separate create/cancel/settlement scopes and canonical request hashes are required. Proposed 90-day key retention does not replace durable unique settlement/order identities. No deployed endpoint, production transaction/security sign-off or G2 approval is claimed.

| Operation/route | UI IDs & role | Request DTO | Response DTO | Errors & recovery | Idempotency/version | Test ID | Status |
|---|---|---|---|---|---|---|---|
| GET /me | Shell auth | — | Identity + scoped grants | 401 re-login; 403 safe | Read | T01–03/T28 | Candidate |
| POST /cart/quote | Checkout | Cart scope/version | Snapshot totals/expiry | 409 review latest | No reservation | T08 | Candidate |
| POST /orders | Checkout | Quote ID + action identity | Order snapshot | 409 stock/price; timeout check status | Same key on retry | T09/T10/T11/T30 | Candidate |
| POST /orders/{id}/settle | Cashier (`UI-OR-05/06`) | `{ orderId, idempotencyKey, cashTendered }` | `PosSale` + receipt snapshot | 409 already settled / not ready; 422 tender < total | Unique settlement per `idempotencyKey` & order | T16/T17/T30 | Mock verified (FE-06) |
| POST /pos/sales | Cashier (`UI-POS-02/05/06`) | `{ idempotencyKey, customerId?, customerName, memberId?, items[], cashTendered }` | `PosSale` + updated shift/stock/ledger | 409 sellable stock conflict (`maxSellable`); `NETWORK_UNCERTAIN` -> `checkPosTransactionStatus` | Same `idempotencyKey` returns recorded receipt | T14/T15/T17/T30 | Mock verified (FE-06) |
| POST /orders/{id}/prepare & /ready & /cancel | Operations / Admin (`UI-OR-02/03/04/07`) | `{ orderId, locker? / reason? }` | Updated `OnlineOrder` | 409 invalid state / completed cancel; 403 post-prepare policy `O-E` | Release reservation once on `NEW` cancel | T11/T12/T30 | Mock verified (FE-06) |
| GET/POST/PATCH /products & /inventory/* | Operations / Admin (`UI-IN-01..14`) | Product/Category/Stocktake DTOs | `InventoryData`, `RetailProduct`, `StocktakeDocument` | 409 duplicate SKU / category in use / reservation floor breach | SKU & unit locked once `hasLedger: true`; read-only ledger | T04/T21/T22/T30 | Mock verified (FE-06) |
| POST /api/v1/customers/search (read-only, including unfiltered browse) | CRM / scoped Admin (`UI-CR-01/02`; **not** cashier lookup) | `CustomerDirectoryRequest` JSON body; server-side search/filter/sort/page | `CustomerDirectoryPage` below; masked contacts only | 401/403/404 safe; 422 invalid input/page; 429 abuse limit; 503 retry read | Read-only, safe retry; no client-side full-directory preload | T24/T28/T30 (proposed coverage) | **PROPOSED — not approved, implemented, or mock verified** |

## Candidate mock operations implemented (FE-00–FE-06 · `frontend/src/application/contracts.ts`)

| Mock method (`CandidateApi`) | Area & role | Request payload | Response / return DTO | Error codes (`ApiErrorCode`) & scope rule | Implementation status |
|---|---|---|---|---|---|
| `authenticate` / `signOut` / `availableStores` | FE-00 Auth & Workspace | Credentials / `session` | `Session` / `readonly Store[]` | `UNAUTHENTICATED` / `FORBIDDEN`; scoped strictly to `session.stores` | Mock verified |
| `platform` / `appendSupportTicketReply` | FE-01 / FE-04 Platform (`superadmin`) | `session`, `(ticketId, { body, visibility })` | `PlatformData`, `PlatformSupportTicket` | `UNAUTHENTICATED` / `FORBIDDEN` / `VALIDATION_ERROR`; tenant POS/PII excluded | Mock verified |
| `admin` | FE-02 / FE-05A Admin (`admin`, scoped) | `(session, scope)` | `AdminData` | `UNAUTHENTICATED` / `FORBIDDEN` / `NOT_FOUND`; paid isolated from unpaid | Mock verified |
| `crm` / `updateCustomer` / `appendComplaintFollowUp` | FE-03 / FE-05B CRM (`crm`, scoped) | `(session, scope, ...)` | `CrmData`, `Customer`, `Complaint` | `VALIDATION_ERROR` / `FORBIDDEN`; unlinked chats redacted; `pricing: 'REGULAR'` | Mock verified |
| `pos` / `openPosShift` / `savePosHoldDraft` / `deletePosHoldDraft` | FE-06 POS (`cashier`, `admin`) | `(session, scope, ...)` | `PosData` (`privateHpp` stripped), `PosShift`, `PosHoldDraft` | `CONFLICT` if shift already active; `VALIDATION_ERROR` if openingCash < 0 | Mock verified |
| `completePosDirectSale` / `checkPosTransactionStatus` | FE-06 POS (`cashier`, `admin`) | `{ idempotencyKey, items, cashTendered, simulateNetworkDrop? }` | `PosSale` / `PosSale \| null` | `CONFLICT` if `qty > sellable`; `NETWORK_UNCERTAIN` recoverable via `checkPosTransactionStatus` | Mock verified |
| `settlePickupOrder` | FE-06 POS Pickup (`cashier`, `admin`) | `{ orderId, idempotencyKey, cashTendered }` | `PosSale` (updates order -> `COMPLETED`/`Lunas`, deducts physical & reserved once) | `CONFLICT` if already settled or not `READY`; idempotent by `idempotencyKey` | Mock verified |
| `orders` / `startOrderPreparation` / `markOrderReady` / `cancelOnlineOrder` | FE-06 Orders (`operations`, `cashier` read, `admin`) | `(session, scope, ...)` | `OrdersData`, `OnlineOrder` | `CONFLICT` on `COMPLETED` cancel; `FORBIDDEN` on post-prepare cancel (`O-E`) | Mock verified |
| `inventory` / `createProduct` / `updateProduct` / `saveProductCategory` / `deleteProductCategory` / `createStocktakeDraft` | FE-06 Products & Inventory (`operations`, `admin`) | `(session, scope, ...)` | `InventoryData`, `RetailProduct`, `ProductCategory`, `StocktakeDocument` | `CONFLICT` on duplicate SKU, category in use, or `countedPhysical < reserved`; new products start at `0` stock | Mock verified |
| `suppliers` / `saveSupplier` / `deactivateSupplier` | FE-07 Supplier (`operations` read; `admin` write) | `(session, scope)` / supplier draft | `SupplierData`, `Supplier` | `FORBIDDEN` for non-admin writes; scope checked against session stores; strips private cost fields when existing inventory HPP grant is absent | Mock verified; server contract below is proposed only |
| `saveReceivingDraft` / `postReceiving` / `checkReceiving` | FE-07 Goods Receiving (`operations` draft/read; `admin` post) | `(session, scope, draft)` / `{ documentId, idempotencyKey }` / `{ documentId, idempotencyKey }` | `ReceivingDocument` / posting result / `ReceivingDocument \| null` | `VALIDATION_ERROR` on integer/accepted+rejected mismatch; `FORBIDDEN` if posting without existing explicit grant; `CONFLICT` for invalid status; uncertain result recovered by check | Mock verified; same document/key applies accepted stock and ledger delta once |

## PROPOSED — Supplier & goods receiving service (FE-07; not approved or implemented in backend)

These are candidate wire operations only. They describe the mock behavior for FE/BE review and do not establish an API, grant, transaction, or security implementation. Keep the existing server contract review and G2 approval separate.

| Candidate endpoint | Scope and role boundary | Candidate semantics | Mock evidence |
|---|---|---|---|
| `GET /api/v1/suppliers` and `GET /api/v1/suppliers/{supplierId}` | Operations read; admin read, store-scoped | Return only suppliers in the authorized store. Return purchase cost only when the approved server-side cost grant allows it; current HPP flag is mock behavior only. | `suppliers.test.ts`, `suppliers.spec.ts` |
| `POST /api/v1/suppliers` / `PATCH /api/v1/suppliers/{supplierId}` | Mock allows admin; production action grant unresolved | Validate required fields and duplicate supplier identity/code; update/deactivate only within scope. No invented bulk import or procurement features. | Adapter rejects Operations writes; E2E duplicate and unsaved-edit checks |
| `GET /api/v1/receiving` / `GET /api/v1/receiving/{documentId}` | Operations read; admin read/write | Return draft and posted receiving snapshots without changing stock. | Fixture list and receipt detail route |
| `POST /api/v1/receiving/drafts` / `PATCH /api/v1/receiving/{documentId}` | Operations may prepare drafts; admin inherits existing access | Drafts require scoped supplier, delivery note, integer quantities, and `inspectedQty = acceptedQty + rejectedQty`. Drafts never mutate inventory. | Mismatch lock and no-stock regression |
| `POST /api/v1/receiving/{documentId}/post` | Mock allows admin; production posting grant unresolved | Require a unique idempotency key, a valid checked draft, and accepted-only stock deltas. Repeating the same key returns the original result; different/replayed conflicting requests must not post twice. Rejected goods never enter sellable/damaged stock or create another return movement. | Exact `SJ-2026-042` balances and duplicate-post regression |
| `GET /api/v1/receiving/{documentId}/posting-status?idempotencyKey=…` | Same scoped access; only reveal authorized document status | Read-only recovery after an uncertain response. Query shape and key exposure require BE/security review. | `checkReceiving` mock recovery operation |
| Supplier return endpoints | **None proposed for enabled mutation** | Rejection recording happens on the receipt. Post-posting return decisions remain locked under current policy; do not derive customer-return or refund behavior. | UI-SU-07 action remains disabled; history is read-only |

**Role reconciliation:** Operations is already granted the inventory area and the inventory mock explicitly sets HPP (`canViewPrivateHpp: true`) for Operations and admin; the supplier UI follows that current mock flag. Operations can read supplier data and prepare drafts, but this batch adds no Operations master-data write or posting path. The UI mock restricts supplier changes/posting to the existing `admin` role as a conservative boundary, not as approval of new action grants. UX-13's permission matrix is explicitly a draft and describes supplier/receiving access as “sesuai grant” with purchase-cost permission separate; those action grants are **unapproved and unresolved**. Cashier and CRM receive no supplier route/data. Before production, an approved action-level matrix must settle supplier management, posting, and cost visibility; backend must enforce grants from authenticated actor and store scope. None of this mock behavior is security evidence.

**Fixture limitation:** UX-07 screenshot for `SJ-2026-041` shows 20 sacks accepted, while `frontend/src/application/fixtures/inventory.ts` has an existing physical delta of +40. FE-07 preserves the inventory ledger and does not replay or rewrite that historical receipt. Align source-of-truth fixture/history before backend migration or product reconciliation; no silent correction was made.

## PROPOSED — CRM directory server search & pagination (CRM Final Closure; not approved/implemented)

**Gap and boundary.** `CandidateApi.crm(session, scope): CrmData` currently returns five scoped fixture profiles and filters their already-masked `Customer.phone` values in the browser; `CrmData.summary.customerCount = 182` is a separate overview aggregate in the UX-03 design. The current `Customer` DTO contains `phone`/`email` strings but is **not** a safe wire-level directory DTO. The label “Cari nama, no. HP, atau buku induk” therefore does not imply full-phone matching works today, nor does the static `Halaman 1` mean 182 profiles are pageable. This proposal complements the TRD's initial `GET /customers/{id}` detail candidate with **`POST /api/v1/customers/search`**, a new read-only scoped directory search whose sensitive input is carried in a JSON request body. It does **not** propose `GET /customers` with a body or a separate GET browse route; unfiltered browsing uses the same POST with `search` omitted. It does not alter the existing mock contract or authorize customer-detail/contact disclosure. `UI-POS-03` retains its separate minimum-identity cashier lookup, subject to its own permission and DTO review; never reuse the full CRM directory response for cashier.

```ts
// Documentation-only candidate wire shape; NOT added to frontend/src/application/contracts/.
type CustomerDirectoryRequest = Readonly<{
  scope: Readonly<{ organizationId: string; storeId: string }> // server validates against session/grants
  search?: string // name, exact customer ID, exact member/book ID, or authorized phone lookup
  filters?: Readonly<{
    status?: 'Reguler' | 'Anggota' | 'Review'
    segment?: 'Anggota Aktif' | 'Belanja Rutin' | 'Reguler Sesekali' | 'Pasif'
  }>
  sort?: 'paidTotalDesc' | 'nameAsc' // proposed explicit allowlist; tie-break by customer ID
  page: number // 1-based integer
  pageSize: number // positive integer; bounded by server-approved maximum
}>

type CustomerDirectoryRow = Readonly<{
  id: string // stable opaque customer ID for authorized detail navigation
  name: string
  maskedPhone?: string // already masked by server; never return the raw number in the list
  maskedEmail?: string // omit if not authorized/available
  status: 'Reguler' | 'Anggota' | 'Review'
  segment?: 'Anggota Aktif' | 'Belanja Rutin' | 'Reguler Sesekali' | 'Pasif'
  memberId?: string // only when role/scope permits; not a grant or pricing claim
  orderCount?: number // linked transactions only
  paidTotal?: number // linked settled transactions only, not unpaid or anonymous
  unpaidTotal?: number // separate from paidTotal
  lastActivity?: string
}>

type CustomerDirectoryPage = Readonly<{
  items: readonly CustomerDirectoryRow[]
  page: number
  pageSize: number
  total: number // filtered, authorized, scoped profile count BEFORE slicing page
  totalPages: number // Math.ceil(total / pageSize); 0 when total === 0
}>
```

- **Request semantics (proposed):** Use `POST /api/v1/customers/search` with a JSON body for both filtered search and unfiltered browse (`search` omitted); POST is read-only here, creates no resource, has no business side effects or idempotency key, and can be retried after read failure. Do not put the search term in URL/query string, referrer or analytics; suppress request-body logging, send `Cache-Control: no-store` and return `Cache-Control: no-store`. The proposed method/path are explicit but not approved; FE/BE sign-off must settle the versioned route, field names and defaults. Any later GET alternative must be separately reviewed and must not use a GET request body or expose phone numbers in query strings. Normalize/trim search server-side; allow partial name, exact customer ID and exact member/book ID, and phone lookup **only** under an explicit authorized grant and privacy policy. The backend matches against protected canonical phone values without shipping raw numbers, raw searchable indices, or matching phone fragments to the browser. Decide whether phone requires an exact normalized number, minimum digits or another anti-enumeration safeguard; no partial phone search is promised. Keep search, filters and sort on the server, apply scope/permission before matching and counting, use a deterministic tie-breaker, and reset `page` to 1 on a changed search/filter/sort in the client. Reject unsupported sort/filter values, out-of-range sizes and malformed search with 422; define page-out-of-range handling (empty items vs 422) before implementation. Rate-limit sensitive lookup without echoing the query in errors.
- **Response/count semantics (proposed):** `items.length <= pageSize`; `total` counts *matching browseable, authorized, scoped profiles*, not the 182-account overview KPI, not an all-tenant total, and not anonymous/unlinked POS walk-ins. `totalPages` derives from that `total` and `pageSize`, independently of the returned page. For a filtered empty result, return `items: []`, `total: 0`, `totalPages: 0`; the UI should offer filter reset. If an approved production directory happens to contain 182 browseable scoped profiles, `total` may equal 182 for an unfiltered query, but fixture counts must never be padded or assumed equal. Keep overview `summary.customerCount` on its separately defined aggregate cohort/window and label; approve its reconciliation with browse totals before equating them. The 216 anonymous walk-in receipts remain aggregate only and cannot become directory rows or customer matches without verified identity linkage.
- **Access/errors/audit/security (proposed, not verified):** Bind org/store to session grants on every request and detail navigation; the requested scope is a selector, never authority. CRM and explicitly granted scoped admin may browse; cashier/operations/customer/superadmin do not gain full CRM read through role inheritance or UI navigation. Unauthorized cross-scope IDs and records must yield non-enumerating 403/404 per agreed policy, with 401 for expired sessions; 429 for throttled probing and 503 for transient read failure (safe retry, no idempotency key). Do not expose raw phone/email, support chats, complaint internals, purchase prices or unrelated tenant counts in list payloads, caches, analytics or logs; prefer no shared caching of PII. Define auditable security events for sensitive phone lookup, denied access and unusually broad enumeration (actor, scoped resource, timestamp, outcome and request ID; no raw search term/contact/token), plus access/retention/redaction policy under `PD-13`. Test cross-tenant/store denial, cashier denial, masked response, full-number server matching without raw echo, rate limits, count isolation, stable page ordering and empty/error recovery (`PR-15`/`PR-19`, `R14`/`R18`, `T24`/`T28`/`T30`). UI masking alone is **not** security evidence.
- **Decision gate:** Product owner/pengurus must approve phone-lookup purpose, exact/partial match policy, which member IDs and monetary fields may appear, overview-versus-directory count definition, and data retention (`PD-13`); FE and BE leads must jointly approve the proposed versioned POST route and JSON-body DTO, grant matrix, server-side masking, pagination limits/defaults, audit/rate-limit/error behavior and test cases at `G2` (with G1 UX review as applicable). Until then this is a proposal only: no claim of approved API, backend implementation, production-safe search, or working 182-record pagination. Keep existing mock limitations and disabled policy actions truthful.

### Explicitly blocked / disabled mutations pending policy approval (`FE-00–FE-06`)

- **FE-01 / FE-04 (`R19` / `O-D`):** `Undang Admin`, `Ubah Status`, `Ajukan Arsip`, `Simpan Organisasi`, `Simpan Gerai`, `Cabut Akses`, `Atur Ulang Kata Sandi`, `Terbitkan Pengumuman`, `Aktifkan Mode Pemeliharaan`, QRIS/billing proposals.
- **FE-02 / FE-05A (`R19` / `PD-06` / `PD-11`):** `Kirim Undangan`, `Cabut`, `Nonaktifkan`, `Tolak Pengajuan`, `Setujui & Perbarui Stok`, `Setujui Pengajuan`, `Publikasi etalase`, `Ubah Jam Layanan`, `Cabut Sesi Lain`.
- **FE-03 / FE-05B:** `+ Tambah Pelanggan`, member verification approve/reject/revise, `Cabut Status Anggota`, member discount pricing (`pricing: 'REGULAR'`).
- **FE-06 Retail Operations:**
  - `UI-POS-09/10` (`RET-2026-004`): `Setujui & Proses Dana` (`O-J` / `PD-11`).
  - `UI-POS-12`: `Tutup Shift` (`PD-11`).
  - `UI-OR-07`: Post-prepare/ready cancellation (`O-E`); `COMPLETED` cancellation blocked.
  - `UI-OR-08` (`ORD-2026-0209`): Auto-release expired reservation switch (`O-E` / `GAP-04`).
  - `UI-IN-05`: Wholesale/retail conversion (`O-F`) & decimal weight (`O-H`) switches.
  - `UI-IN-11` (`OPN-2026-019`): `Setujui & Posting Stok` locked during stale-version conflict (`TRX-081-042`).
  - `UI-IN-13`: `Ajukan Penyesuaian` locked on reservation-floor breach & pending policy `O-09`.
  - `UI-IN-14`: `Siapkan Penerimaan Pemasok — Menunggu FE-07` entry point disabled until FE-07.

## PROPOSED — Customer identity and checkout-to-pickup contract (UX-10/11/12; not approved/implemented)

The public customer preview has no auth or order-submit operation. Staff `authenticate()` is staff-only and must not be reused. Handoff personas/orders are not customer credentials; a `customerId` field alone does not authorize access. The following is a contract proposal for G2 review, not an application API, account grant or production credential specification.

Candidate operations for FE/BE review:

| Operation | Candidate purpose | Required decisions / invariants |
|---|---|---|
| `POST /api/v1/customer/accounts` | Create a customer-only account under the approved identity/enrollment method | Verification/contact fields, duplicate-account behavior, consent, rate limits, registration response and session issuance are TBD; never create staff grants |
| `POST /api/v1/customer/session` | Authenticate customer using an approved customer identity method; return customer-only scoped session | Credential enrollment/recovery, session TTL/device policy `O-I`, abuse throttling, no account enumeration, no staff grants |
| `DELETE /api/v1/customer/session` / candidate refresh operation | Revoke current customer session and, if approved, rotate/refresh it | Session storage, CSRF, rotation, expiry, device list/revocation and logout semantics need security approval; never affect staff sessions |
| `POST /api/v1/customer/password/reset-requests` / `POST /api/v1/customer/password/resets` | Request and consume a one-time credential reset | Delivery channel, token TTL/cooldown, enumeration-safe response and claims about delivery require PRD/security decision; no email-send success is implied |
| `GET /api/v1/customer/me` / `PATCH /api/v1/customer/me` | Read/update only the authenticated customer's own profile | Verified contact changes, required fields, audit/consent/retention; never accept customerId as authority |
| `GET /api/v1/customer/orders` / `GET /api/v1/customer/orders/{id}` | Customer-owned order history/detail/status | Server derives owner from session; minimal status/timeline/receipt DTO; sanitize internal prep/CRM notes and include only public support replies |
| `POST /api/v1/customer/checkout/quote` | Revalidate scoped cart products, sellable stock and price; return quote ID, integer line snapshots, total and expiry | Store publication, quote TTL and changed/short-stock response `O-A`; no reservation on quote |
| `POST /api/v1/customer/orders` | Convert a valid quote into a `NEW` unpaid order and a single reservation | Approved checkout login policy, customer contact/consent, atomic reservation, stable quote snapshot, idempotency key and status-check semantics; never marks payment settled |
| `POST /api/v1/customer/member-applications` / `GET /api/v1/customer/membership` | Submit/read own membership request | Field/consent/privacy rules, duplicate matching, public reason projection; review/approve/revise/revoke remains staff-authorized and tariff stays regular (`O-D`, `PD-06`, `PD-11`) |

### Proposed request/response and state semantics (documentation only)

- These routes remain candidate shapes only. No TypeScript runtime contract, mock method, route, UI callback, or backend handler is added by this proposal. Authentication and checkout stay unavailable in the frontend until product decisions and separately authorized contract work.
- Customer identity must be a customer-only principal. `customerId`, `storeId`, `quote.total`, line prices, reservation status, order owner or pickup authorization supplied in a request body are never authority. Server derives customer and permitted scope from the authenticated session and checks every referenced resource.
- Quote input is a scoped cart reference and cart version plus any explicit customer line changes. The server reloads product/price/availability, validates public store status, integer quantities and the current sellable inventory, and returns a quote ID/version, immutable line price/quantity snapshots, total in integer IDR, and expiry. A quote does not reserve. Quote TTL (O-A) is a product decision. Changed or insufficient lines return a typed conflict; they do not silently create a replacement quote or order.
- Order confirmation references only a valid unused quote. Candidate request header `Idempotency-Key` is opaque and stable across retry. Same key plus the same canonical request hash returns the original order/result; same key with a different hash returns `409 IDEMPOTENCY_CONFLICT` and no mutation. Idempotency scope, key format/retention and replay disclosure require BE/security approval.
- Order creation transaction is all-or-none: validate quote/version and all stock lines; reserve exact quantities; create customer-owned `NEW`/unpaid order and immutable lines; issue a unique pickup credential; append state/audit reference; persist the idempotent response. It creates no sale, cash entry, revenue or physical-stock decrement. A line shortage leaves no order and no partial reservation.
- Proposed candidate cancellation is limited to `NEW` before `PREPARING`, consistent with PRD PD-07. It releases the reservation once, leaves physical stock unchanged and is non-revenue. After-prepare cancellation, no-show, expiry/deadline and automatic release endpoints/actions must remain absent until decisions are approved. A cancellation retry uses its own idempotency identity and a locked state check.
- The pickup-code generation, display, expiry/rotation, verification endpoint, attempt limits and alternate proof are intentionally unspecified. A pickup code must not itself authorize customer-history access or cashier settlement. Settlement must use the existing cashier/POS authorization, store and active-shift contract; only successful settlement consumes the reservation and posts sale, cash, inventory ledger, receipt and report effects exactly once.
- Customer history/detail is server-filtered by the session owner and returns only own order snapshots, public timeline/status, masked pickup information as approved, and a receipt after settlement. Internal CRM/fulfillment notes, other customers' records, staff grants, purchase cost and private audit data are excluded. Foreign/unknown resource response follows the approved non-enumeration policy.
- Guest cart persistence transport and retention are not proposed as an endpoint here. Decide whether draft is tab/session/device/server scoped before a guest-cart API is specified. It remains unreserved and must not contain credentials or be treated as authenticated identity. Login merge is explicit, same-store only and requires a deterministic duplicate-line policy.
- Candidate customer errors include `401` expired/unauthenticated, `403` or policy-approved non-enumerating `404` for owner/scope denial, `409` for quote expiry/version/price/stock/order-state/idempotency conflicts, `422` validation, `429` abuse limits, and `503` transient outage. Error payload must not echo credentials, pickup secrets, PII or full cart query content. Final mapping and recovery semantics require approval.

An accepted customer order would have to enter the existing Orders queue as `NEW`, unpaid, and reserved exactly once. Existing Operations `prepare → ready` remains the authority for fulfillment; it must not decrement physical stock a second time. `READY` pickup is paid only through the existing authorized cashier settlement operation, which posts the sale/inventory/report effects once. Customer order creation cannot directly set `PREPARING`, `READY`, pickup code, receipt, payment, stock ledger, shift totals or report rows. Timeout/retry requires lookup by the same idempotency key before retry. Cross-domain consistency tests must cover reserve → release/prepare → pickup payment → inventory ledger → paid report semantics.

Until these decisions/contracts are reviewed, checkout confirmation, customer orders/account history, profile writes, membership submission, reset emails, pickup/tracking ownership, and customer-to-cashier E2E remain unavailable. Do not seed a fake transaction or reassign historical order ownership to make the full journey appear complete. Existing module E2Es are independent mock evidence, not an end-to-end customer transaction.

The consolidated decision matrix, states, authorization invariants, acceptance criteria and product-owner questions are in [`00-product/customer-auth-checkout-decision.md`](../00-product/customer-auth-checkout-decision.md). It records that proposals align at a high level with PRD/TRD, while mandatory login, quote TTL, guest-cart persistence/merge, pickup-code lifecycle and cancellation/expiry remain unresolved. The proposal does not authorize implementation.

FE sign-off / BE sign-off / policy sign-off / contract version: pending (`G2` not yet reached).
