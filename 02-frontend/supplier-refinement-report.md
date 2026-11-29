# FE-07 Supplier & Goods Receiving — Review Handoff

**Scope:** UI-SU-01–UI-SU-08 / UX-07 only. Authorized 29 November 2026. Implementation is complete and stopped for user review. No approval gate was advanced; FE-08 and Stage 03 remain untouched.

## Role and policy reconciliation

The existing access model grants `operations` the inventory area, and `frontend/src/application/mock/inventory.ts` sets `canViewPrivateHpp: true` for Operations and admin. The supplier UI follows that current mock flag. Operations can read supplier records and prepare receiving drafts. Supplier master-data changes and receipt posting are restricted to the existing `admin` role as a conservative mock boundary. However, UX-13's supplier/action matrix explicitly remains a draft: it says supplier and receiving actions are “sesuai grant” and purchase-cost access is separate. This UI restriction does not approve or create an action-level production grant. Cashier and CRM are denied supplier routes/data. Return decisions after posting remain disabled because the relevant policy is open. No backend authorization is asserted.

## Implemented behavior

- Supplier directory, read-only profile/catalog, admin create/edit/deactivate, duplicate validation, and guarded deactivation/unsaved-edit dialogs.
- Receiving directory, draft creation/edit, integer and quantity reconciliation (`inspected = accepted + rejected`), review/posting, stock result, and uncertain-response status check.
- Drafts do not mutate stock. Posting `SJ-2026-042` applies only accepted units exactly once, updates authoritative mock inventory and ledger, and excludes rejected goods from sellable/damaged stock. Repeat posting is idempotent.
- UI-SU-07 records rejection at receipt and keeps post-posting return actions locked; UI-SU-08 is read-only history. No PO, AP, debt, payment, or unrelated procurement features were added.
- API contract additions are documentation proposals only, recorded in `04-integration/contract-handoff.md`.

## Verification

- `npm run typecheck`: PASS.
- `npm run lint`: PASS, zero warnings.
- `npm test`: PASS, 22 files / 144 tests.
- `npm run build` (`mock-preview`): PASS, existing large main-chunk warning (705.12 kB minified).
- Default `npx vite build`: correctly rejected by stage guard (`Only the mock-preview build is available in this stage.`).
- `npx @astryxdesign/cli doctor --built dist`: PASS, 17 pass / 0 warn / 0 fail / 12 info.
- Default four-worker Playwright E2E on the final frozen build: PASS, 45/45 (17.9s), including supplier role access, receiving draft validation, idempotent post, return lock, keyboard dialog focus restoration, and reduced-motion checks.
- Responsive capture: 35 screens across 1440×900, 1024×768, 768×1024, 390×844, and 360×800; zero page errors, horizontal overflows, or unlabeled form controls. Captures use reduced motion. See `supplier-parity/capture-results.json` and PNGs under `supplier-parity/captures/`.
- Protected CRM baseline: 94/96 hashes unchanged; the only two recorded differences are intentional supplier integration changes to `WorkspacePages.tsx` and `navigation.ts`; zero unexpected mismatches.

The capture checks are scoped DOM/layout audits, not a complete WCAG audit. Responsive captures were compared visually with the live UX-07 handoff frames and the supplied design conventions; they do not prove historical RC 1.1 pixel parity. The capture includes 1440, 1024, 768, 390, and 360 widths.

## Visual evidence

| Screen | Desktop | Mobile |
|---|---|---|
| Supplier directory | [1440×900](supplier-parity/captures/1440x900-supplier-directory.png) | [390×844](supplier-parity/captures/390x844-supplier-directory.png) |
| Supplier profile | [1440×900](supplier-parity/captures/1440x900-supplier-profile.png) | [390×844](supplier-parity/captures/390x844-supplier-profile.png) |
| Receiving detail | [1440×900](supplier-parity/captures/1440x900-receiving-detail.png) | [390×844](supplier-parity/captures/390x844-receiving-detail.png) |
| Return history | [1440×900](supplier-parity/captures/1440x900-return-history.png) | [390×844](supplier-parity/captures/390x844-return-history.png) |
| Locked return | [1440×900](supplier-parity/captures/1440x900-return-locked.png) | [390×844](supplier-parity/captures/390x844-return-locked.png) |

All 35 captures and per-viewport checks are in `supplier-parity/captures/` and `supplier-parity/capture-results.json`.

## Fixture discrepancy and limitations

The UX-07 `SJ-2026-041` screenshot shows 20 sacks accepted; the existing inventory ledger fixture records a +40 physical delta. FE-07 did not rewrite the inventory fixture, replay history, or conceal the discrepancy. Resolve that source-of-truth mismatch before any backend migration or historical reconciliation.

This batch is mock-only. It does not verify backend authorization, concurrency, durable idempotency, production access controls, or a real posting transaction. The contract proposals need FE/BE and policy review at their existing gate. Return decisions remain policy-limited. No Git repository is present, so no commit was created.

## Changed-file map

- App integration/access: `frontend/src/app/WorkspacePages.tsx`, `frontend/src/app/navigation.ts`, `frontend/src/application/access.ts`.
- Contracts, fixtures, adapter: `frontend/src/application/contracts/{suppliers.ts,api.ts}`, `frontend/src/application/contracts.ts`, `frontend/src/application/fixtures/suppliers.ts`, `frontend/src/application/mock/{context.ts,suppliers.ts}`, `frontend/src/application/mock.ts`.
- UI and centralized copy: `frontend/src/features/SupplierScreens.tsx`, `frontend/src/features/suppliers/`, `frontend/src/features/receiving/`, `frontend/src/features/supplierReturns/`, `frontend/src/features/suppliers.css`, `frontend/src/copy/{common.ts,suppliers.ts,receiving.ts,supplierReturns.ts}`.
- Regression/evidence: `frontend/src/application/suppliers.test.ts`, `frontend/tests/e2e/suppliers.spec.ts`, `02-frontend/supplier-parity/`.
- Handoff: `02-frontend/fe07-supplier-execution-plan.md`, this report, `04-integration/contract-handoff.md`.

**Review readiness:** FE-07 is ready for review within the mock scope. This report does not mark G1/G2 approval or authorize FE-08/backend work.

## Focused closure verification — 29 November 2026

- Targeted `suppliers.test.ts`: **3/3 PASS**. `SJ-2026-042` applies Gula physical `2 → 21` (`+19` accepted; 1 rejected excluded), reserved `2 → 2`, sellable `0 → 19`, damaged/non-layak `1 → 1`; Minyak 2 L physical `5 → 17` (`+12`), reserved `2 → 2`, sellable `3 → 15`, non-layak `0 → 0`. Repeating `postReceiving` with the same key returns the same document and the ledger contains only two entries (one per accepted SKU). The test also checks draft neutrality and adapter rejection of Operations posting/master-data writes.
- Targeted `suppliers.spec.ts`: **6/6 PASS** after closure changes. Operations UI shows cost under the existing HPP flag, hides master-data edit, requires draft fields/valid quantities, and cannot post; cashier direct route is denied without cost leakage; admin posting shows the exact four bucket transitions; post-posting return action stays disabled. Keyboard, unsaved state, and reduced-motion checks pass.
- CRM regression: targeted `crm.spec.ts` **8/8 PASS**. Protected baseline **94/96 unchanged**, with only the two expected FE-07 integrations; both reconstructed pre-FE-07 files match the saved baseline SHA-256 exactly. No CRM source was changed.
- Capture script now waits for route headings before screenshots and includes both receiving draft detail and posted result. **45/45 captures** across 1440×900, 1024×768, 768×1024, 390×844 and 360×800 have zero page errors, overflow, or unlabeled form controls under reduced motion. The earlier “receiving-detail” screenshot was incorrectly taken before SPA navigation settled; it has been replaced.
- Live Figma comparison: UI-SU-06 nodes `25:55453` (review) and `25:55854` (posted), plus masked-cost variant `25:64403`. The posted UI now shows Fisik layak, Direservasi, Tersedia jual, and Non-layak transitions matching the reference quantities. Visual structure/copy still differs; no pixel-parity claim.
- Role/cost limit: valid supplier-read roles in the current mock (Operations/Admin) both inherit `canViewPrivateHpp: true`; their cost is therefore visible. Cashier is denied supplier data entirely. The Figma hidden-cost variant `25:64403` is not reachable for any current authorized supplier-read role, so a UI state with supplier read but no cost grant cannot be exercised without inventing a grant. The adapter has field-stripping paths, but no valid current session reaches them.
- SJ-2026-041 source conflict: design frame `25:65195` and supplier fixture (`suppliers.ts`, summary/catalog qty 20, timestamp 26 Nov 16:40) show 20 sacks. Inventory fixture `LDG-101` (`inventory.ts`) uses the same reference ID with `deltaPhysical: 40`, `physicalAfter: 101`, dated 25 Nov 14:00. These are conflicting seeded histories; no record explains which value is authoritative. No historical fixture was altered.
- Exact protected diffs (baseline hashes verified): `WorkspacePages.tsx` adds lazy `SupplierScreens`, supplier-area composition, and admin mobile nav entry. `navigation.ts` adds supplier nav entries for admin and Operations. Their full reconstructed diffs are the only changes to the two protected baseline files; CRM E2E and the rest of the 94 protected files pass/remain unchanged.

Focused checks after the narrow posted-bucket presentation fix: typecheck, lint and mock-preview build PASS; focused supplier unit tests 3/3, supplier E2E 6/6, CRM E2E 8/8. No full audit was repeated. Approval gates remain unchanged; UX-13 action-level supplier/cost grants remain unapproved, and no backend authorization has been verified.

## Scoped G1 approval record — 29 November 2026

The product owner approved G1 **scoped to the verified mock frontend** for FE-07 (`UI-SU-01`–`UI-SU-08`) and its existing closure evidence at commit `c1d8d0445f8504a6d999537bb0c30772ce597d54`. This approval does not reopen or alter implementation and does not advance global G1 or G2–G4.

The following remain explicitly unresolved: SJ-2026-041's 20-sack design/supplier fixture versus `+40` inventory ledger; supplier action-level permissions and separate purchase-cost grants; the hidden-cost variant for an authorized supplier reader without HPP; proposed API contracts/backend integration; historical RC 1.1 visual parity. Historical fixtures remain unchanged. FE-08 has a separate plan prepared for review; it is not authorized or started.
