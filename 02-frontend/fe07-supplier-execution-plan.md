# FE-07 Execution Plan — Supplier & Goods Receiving (`UI-SU-01`–`UI-SU-08` / UX-07)

**Status:** Implementation and verification completed at `c1d8d04`; product owner subsequently approved scoped G1 on 29 November 2026 for the verified mock frontend only. No implementation changes were made for that approval. Global G1 and G2–G4 remain unchanged.

## Scope

Per [`02-frontend/implementation-plan.md`](implementation-plan.md): supplier directory, surat jalan (delivery note) receiving, draft → receive → post → return, with idempotent posting simulation and private costs per fixture grant. No backend work; mock adapter only.

- **Design source:** [`01-ui-ux/handoff-ux07.md`](../01-ui-ux/handoff-ux07.md) — `UI-SU-01`–`UI-SU-08`, Section 23 (`25:41038`), 39 frames, 271 prototype links.
- **Fixtures:** [`01-ui-ux/fixture-ux07-ux09.md`](../01-ui-ux/fixture-ux07-ux09.md) — Snapshot A & Snapshot C (`SJ-2026-041/042`, `CV Sumber Pangan`, exact SKU/balances/costs).
- **Registry:** `01-ui-ux/screen-registry.md` rows `UI-SU-01`–`UI-SU-08`.

## In-scope screens

| ID | Route | Core behavior |
|---|---|---|
| `UI-SU-01` | `/suppliers` | Overview KPIs, supplier table, low-stock priority, empty-search reset |
| `UI-SU-02` | `/suppliers/new`, `/:id/edit` | Profile form, duplicate validation, deactivate dialog, unsaved-draft guard |
| `UI-SU-03` | `/suppliers/:id` | Profile, price catalog, activity; private buy costs masked without grant |
| `UI-SU-04` | `/receipts` | Receiving list, status filter, draft continue (`Draf` vs `Tercatat` explicit) |
| `UI-SU-05` | `/receipts/new` | Surat jalan entry, layak/ditolak check, mismatch lock (`Diperiksa != Layak + Ditolak`), entry from `UI-IN-14` |
| `UI-SU-06` | `/receipts/:id` | Confirm-once posting, uncertain-response recovery check, stock mutation view |
| `UI-SU-07` | `/supplier-returns/new` | **Policy-gated** — record rejection at receipt only; post-posting returns stay locked |
| `UI-SU-08` | `/supplier-returns` | Return history, read-only reference detail |

## Key business rules (from UX-07 handoff)

1. **No duplicate stock mutation:** drafts never touch inventory; posting `SJ-2026-042` applies accepted quantities exactly once to `UX-06` balances (Gula `F:21/R:2/T:19/NL:1`, Minyak 2L `F:17/R:2/T:15/NL:0`). Rejected goods are never stocked and never create a second damage/return movement.
2. **Private purchase costs** (`Rp 15.800`, `Rp 30.800`, document total `Rp 669.800` excluding rejected) visible only with the cost grant; masked elsewhere (`25:64403`).
3. **Idempotent posting:** confirm-once + uncertain-response recovery check (`25:56265`); repeated confirm or retry never double-posts.
4. **Policy-locked stays disabled:** `UI-SU-07` post-posting returns; supplier payment/AP/PO remain out of scope. `UI-SU-02` save disabled while required fields are empty (RC 1.1 conflict acceptance: no supplier created, no navigation).
5. **No invented routes/metrics:** no PO, no utang, no customer refund reuse; snapshot C never combined with B.

## Dependencies

- **Contracts:** new typed DTOs (`Supplier`, `SupplierPriceEntry`, `ReceivingDocument`, `ReceivingLine`, supplier returns) + mock operations in `application/`; propose endpoint shapes in `04-integration/contract-handoff.md` as **proposals only** (pattern used for CRM search). Grants/cost visibility decisions recorded in `application/access.ts` + fixtures.
- **Routing/roles:** `admin` and `operations` may open the supplier workspace based on existing scoped area access. Operations receives supplier read and receiving-draft access. The mock conservatively restricts supplier master-data writes and posting to the existing `admin` role, but UX-13's action-level matrix remains a draft: this UI guard is not an approved production grant. Cost display follows the existing inventory adapter's HPP flag; the separate purchase-cost policy remains subject to grant approval. Post-posting supplier returns remain policy-locked. No production grant is claimed.
- **Cross-module:** receiving entry from `UI-IN-14` and return link to `UI-IN-01` must reuse existing inventory routes; inventory balances stay adapter-owned (one authoritative mock state).
- **Design tokens/copy:** semantic `--rp-*` tokens, all copy in `src/copy/suppliers.ts` (or `copy/receiving.ts`), RAUT thin icons; no hardcoded colors/labels.

## Proposed batch structure (3 parallel subagents + main)

1. **Subagent A — Supplier directory & profile:** `UI-SU-01`–`UI-SU-03` (table, KPIs, forms, deactivate dialog, masked costs).
2. **Subagent B — Receiving (`UI-SU-04`–`UI-SU-06`):** draft/edit/mismatch lock/posting/idempotent confirm.
3. **Subagent C — Returns & contracts:** `UI-SU-07`–`UI-SU-08`, typed DTOs/fixtures/mock ops, contract-handoff proposals.
4. **Main:** area/grant routing, integration, focused regressions (idempotency, cost masking, mismatch lock), captures, verification, handoff.

## Acceptance criteria (mirrors implementation-plan QA + testing-guide)

- Every screen has ID/route/role/fixtures; implemented against the UX-07 handoff at 1440/1024/768/390 (and 320/360 where registry provides frames).
- Posting is idempotent in mock: confirm-once, retry/repeat never double-mutates stock; `SJ-2026-042` posts the exact Snapshot C delta once.
- Private costs masked without grant (unit tests + E2E direct-route check).
- Mismatch lock, unsaved-draft guard, deactivate dialog, `UI-SU-02` empty-field disabled save all enforced via pointer/keyboard.
- `UI-SU-07` post-posting returns remain disabled pending policy; no PO/AP/utang screens or copy invented.
- typecheck/lint PASS; Vitest all green + new focused tests; `mock-preview` build PASS; default build rejected; Astryx Doctor PASS; **default 4-worker Playwright E2E all green on a frozen build**; protected unrelated baseline re-verified; visual captures reviewed against live Figma references (no pixel-parity or RC 1.1 claim).

## Stop condition

**Stop condition reached:** FE-07 implementation and handoff are complete and scoped G1 is recorded. Preserve the unresolved items in [`supplier-refinement-report.md`](supplier-refinement-report.md); do not reopen FE-07, change historical fixtures, advance global approval gates, begin FE-08 implementation, or implement backend integration.
