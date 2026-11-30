## Landing Figma polish — 30 November 2026

Figma `UI-CU-01` desktop (`29:71851`) and mobile (`29:72085`) were rebuilt to the implemented editorial landing. This is a design-canvas change only; no frontend code, business rule, or gate changed.

- Preserved both frame IDs, their 1440×900 / 390×844 viewports, and the two UX-10 flow starting points. Each outer frame now holds one full-page child: `LandingPage · Desktop · Full` (`109:32550`, 1440×1800) and `LandingPage · Mobile · Full` (`110:32706`, 390×1833). The outer frames use `clipsContent=true` with `overflowDirection=VERTICAL` so prototype scrolling stays inside the viewport.
- **36** landing reactions were reattached: **19** desktop, **17** mobile. `Cara belanja` and the address use `SCROLL_TO`; header nav, CTAs, product names, `Tambah`, and footer links use `NAVIGATE`. The existing global 230-trigger count was not re-audited.
- Added local `LandingProductCard` (`Size=Desktop` 311×190, `Size=Mobile` 173×196), intentionally local because the shared product card is a horizontal thumbnail card. Added `Display/Landing`, `Heading/Landing`, `Body/Landing`, `Title/Landing`, `Caption/Landing`, `Display/Landing-Mobile`, and `Heading/Landing-Mobile` text styles. Existing Figtree, `--rp-*` semantic colours, and RAUT icon instances were reused.
- `figma_lint_design` (desktop/mobile): **0 critical**, 22 warnings per frame. Warnings are negative display/heading tracking (intentional), heading-level inference from text-style names, image-alt annotation not read by the linter, default icon vector names from shared instances, the project's screen-name slash convention, and empty dividers/spacers.
- `figma_audit_adherence`: **86/100**, **0 errors**, 55 spacing/radius properties bound to existing tokens. Remaining hardcoded spacing is the landing-specific 80 px gutter, 112 px section padding, 54 px hero gap, and 14 px button padding copied from `store-landing.css`; not a full token-conformance claim.
- PNG exports were produced at both viewports. Not performed: independent visual review, 400% zoom reflow, cross-browser checks. The hero photo is the existing `frontend/public/storefront/pantry-still-life.webp`; its source/licence record is still missing. The image carries an alt annotation that the linter does not read.
- `G1` remains pending. Handoff detail: [`../01-ui-ux/handoff-ux10.md`](../01-ui-ux/handoff-ux10.md).

## UX-10/11/12 storefront verification — 29 November 2026

Implementation handoff: [`fe09-10-closure-report.md`](fe09-10-closure-report.md). Run from `frontend/` against the frozen `mock-preview` build.

- `npm run typecheck`: PASS; `npm run lint`: PASS; `npm test -- --reporter=dot`: **28 files / 175 tests PASS**.
- `npm run build`: PASS (2,549 modules; existing >500 kB main-chunk warning). Default `npx vite build` is expected to fail with the stage-guard message. Astryx Doctor: **17 pass / 0 warn / 0 fail / 12 info**.
- `npm run test:e2e -- --workers=4`: **56/56 PASS**; suite includes UX-10/11/12 customer flows and CRM, inventory, POS, supplier, FE-08, admin and platform protections.
- Customer browser coverage: public store fixture values and catalog filtering/reset; seeded sample cart Rp107.000 across catalog/chat; catalog phrase-match preview, stock-capped add, unavailable sold-out product; checkout remains disabled and creates no order; private orders/auth remain gated; closed store remains unavailable; mobile/reduced motion has no horizontal overflow; chat drawer focus/Escape/restoration covered in unit tests.
- Capture evidence: [`fe09-10-parity/`](fe09-10-parity/) (1440px landing/catalog/chat/checkout and 390px catalog/chat with reduced motion). Landing composition was compared with live Figma UX-10 references. Product images are absent from local assets, so neutral placeholders remain. Live screenshots do not establish historical RC 1.1 parity or complete WCAG conformance.
- Customer fixture rules: only public product identity, category, unit, price and sellable availability are projected. HPP, SKU, physical/reserved/damaged quantities are omitted. Closed store `/s/sembako-barat` is browse-only/unavailable. Customer credentials and session fixtures do not exist, so auth, registration, recovery, account/orders and checkout confirmation remain explicitly disabled; no email or order success is claimed.

## UX-12 staff mobile follow-up — 29 November 2026

- `UI-MB-ST-01` staff task hub and `UI-MB-ST-02` stock lookup are available at `/workspace/:store/mobile-hub` and `/workspace/:store/inventory/lookup`. Captures: [`ux12-mobile-parity/`](ux12-mobile-parity/).
- Operations/Admin use existing workspace links and inventory route permissions. Beras Pandan Wangi 5 kg displays 100 physical-ready, 3 reserved, 97 sellable, and 2 damaged sacks from shared inventory state. HPP is absent. Cashier sees POS/pickup tasks only; direct stock lookup is denied.
- Focused component coverage includes role states and HPP redaction; focused UX-12 Playwright is **2/2 PASS**, covering 390×844 and overflow. Controls use native search/link keyboard semantics. No full WCAG conformance claim is made.
- Integrated results are in [`stage02-final-handoff.md`](stage02-final-handoff.md); earlier FE-09 counts do not include this follow-up.

## Single-border input focus follow-up

- Rule: active text/date/search fields show one accent boundary. Standalone controls use their own focus border; bordered shells use `.rp-input-shell:focus-within` and suppress the inner input outline. Buttons, links, checkboxes, radios and switches retain their separate focus indicators.
- Browser assertions exercise storefront search, store lookup, customer chat composer, report date fields, Operations stock search, and the admin command palette. Each focused child has no outline while its shell border changes; the 390×844 stock capture shows the corrected single outline.
- Verification after this style pass: typecheck, lint, Vitest **181/181**, mock-preview build, Astryx Doctor **17/0/0/12**, and default four-worker Playwright **60/60** PASS. Full output and remaining build warning are in the current final handoff.
- Backend/API proposals remain unapproved and unimplemented. No historical fixture edits or unrelated-workstream changes.

## Customer identity and checkout proposal test plan — pending decisions

The proposed customer journey is **not implemented and these are acceptance criteria, not passing tests**. Do not replace the existing unavailable/disabled auth and checkout states until policy and contracts receive a separate approval.

| Area | Required verification after authorization |
|---|---|
| Guest | Browse/chat/catalog and same-store shared draft cart work without login; no order, reservation, payment or revenue event. Verify the approved persistence lifetime and no cross-store merge. |
| Customer auth | Customer session cannot access staff routes/APIs; expired/revoked/invalid session recovers without privilege escalation, email claim, or account-existence leak. |
| Ownership | Two customer identities cannot read/edit each other's profile, cart, order, pickup status or receipt by IDs, code, query or route guessing. Customer DTO hides internal CRM/fulfillment notes and private fields. |
| Cart merge | Merge prompt appears only when same-store guest and account carts coexist; no silent merge; approved duplicate quantity policy is deterministic; availability/price changes are re-reviewed. |
| Quote | Server revalidates current published store, sellability, integer quantities, price and stock; expired/changed/insufficient quotes produce safe conflicts and no partial order/reservation. |
| Create order | Explicit valid confirmation atomically creates one `NEW` unpaid own order, immutable line snapshots, pickup credential and one reservation per line; creates no sale, revenue, cash, physical decrement, or settled receipt. |
| Idempotency | Same key + same canonical request returns original order/result after timeout/retry; same key + different request conflicts; concurrent final-unit submissions cannot oversell; all-or-none rollback leaves no partial reservation. |
| Fulfillment | Operations prepare/ready is authoritative and does not decrement physical stock twice. Invalid/competing state transitions do not mutate. |
| Pickup settlement | Only authorized cashier + correct store + active shift can settle READY order. Code alone is insufficient. Success updates paid sale, cash, stock/reservation, ledger, receipt and revenue exactly once; uncertain result can be queried/retried safely. |
| Cancellation | Approved customer cancellation from NEW releases reservation once, leaves physical stock unchanged and posts no sale/refund. Race with prepare resolves to one valid transition. Post-prepare/no-show/expiry remain unavailable until policy approval. |
| Recovery/accessibility | Loading/error/empty/conflict/recovery are tied to real response state; keyboard, focus restoration, reduced motion and mobile forms work without relying on a fake success delay. |

Any later suite must use deterministic test-only credentials issued under an approved mock identity contract; it must not use CRM IDs or staff credentials as authentication, edit historical seeds, or treat mock checks as backend security proof. Decision source: [`../00-product/customer-auth-checkout-decision.md`](../00-product/customer-auth-checkout-decision.md).

---

# FE-08 Reports, Settings & Audit Verification — 29 November 2026

Implementation handoff: [`fe08-closure-report.md`](fe08-closure-report.md). Run from `frontend/` against a frozen `mock-preview` build.

- `npm run typecheck`: PASS; `npm run lint`: PASS; `npm test`: **25 files / 163 tests PASS**.
- `npm run build`: PASS (2,541 modules; existing >500 kB main-chunk warning); default `npx vite build` correctly rejected by the stage guard; Astryx Doctor: **17 pass / 0 warn / 0 fail / 12 info**.
- `npm run test:e2e -- --workers=4`: **50/50 PASS** on the frozen build.
- `FE08_BASE=http://127.0.0.1:4184 node 02-frontend/fe08-parity/capture.mjs`: **30/30** screenshots over `1440×900`, `1024×768`, `768×1024`, `390×844`, `360×800`; reduced motion enabled; **0 page errors, overflow, unlabeled form controls, or unnamed actions**. Live Figma references are listed in the closure report.
- Focused interactions cover report supported/unsupported date filters, read-only detail/Escape/focus restoration, denied role routes, disabled exports and policy switches, audit filter/reset/detail, mobile bounds, and reduced motion. DOM-name checks and screenshots do not constitute complete WCAG/screen-reader certification.
- Protected source baseline `c08bfb9`: no CRM, inventory, POS, supplier feature files or related historical fixtures changed. Existing Admin/profile and all completed-workstream E2E scenarios pass.
- UX-08/09 remain `DRAFT / PENDING REVIEW`; no gate was advanced. API/backend contracts are proposals only; FE-09/backend implementation remains out of scope.

---

# CRM & Membership Refinement Verification — 28 November 2026

## FE-07 Supplier & Goods Receiving — 29 November 2026

Review handoff: [`supplier-refinement-report.md`](supplier-refinement-report.md). Verified from `frontend/`: typecheck PASS; lint PASS (0 warnings); Vitest 22 files / 144 tests PASS; `mock-preview` build PASS (existing 705.12 kB main chunk warning); default `npx vite build` correctly rejected; Astryx Doctor PASS (17/0/0/12); default four-worker Playwright on the frozen build PASS (45/45, 18.3s). Visual capture on frozen `dist`: `SUPPLIER_BASE=http://127.0.0.1:4189 node 02-frontend/supplier-parity/capture.mjs` produced 35 captures across 1440×900, 1024×768, 768×1024, 390×844 and 360×800; no page errors, horizontal overflow, or unlabeled form controls with reduced motion enabled. Keyboard, role denial, mismatch, idempotency and policy-lock interactions are included in focused tests. Protected CRM baseline: 94/96 unchanged and 2 expected shared route/navigation integration changes, no unexpected mismatches. Capture DOM checks are not a complete WCAG audit or Figma parity certification.

Role scope: Operations read supplier records and prepare receiving drafts; cost visibility follows the current inventory HPP mock flag. Master-data writes/posting are admin-only in this mock, while UX-13's action-level supplier grants remain unapproved and must be resolved before production. Post-posting returns remain policy-locked. Mock-only; see `04-integration/contract-handoff.md` for proposed API shapes and the `SJ-2026-041` mismatch.

---

Batch complete for CRM & Membership (`UI-CR-01`–`UI-CR-12` / UX-03); stopped for user review. [Refinement report](crm-refinement-report.md) · [handoff spec](../01-ui-ux/handoff-ux03.md) · [architecture](../ARCHITECTURE.md).

Integrated audit verification from `frontend/`: `npm run typecheck` PASS (`0` errors); `npm run lint` PASS (`0` warnings); `npm test` PASS (**21 files, 140/140 tests**); `npm run build` (`vite build --mode mock-preview`) PASS (existing bundle-size warning); default `npx vite build` rejected by the required guard; `npx @astryxdesign/cli doctor --built dist` PASS (**17 pass, 0 warn, 0 fail, 12 info**); `npm run test:e2e -- --workers=1` PASS (**39/39 Playwright E2E, 53.2s**); protected unrelated baseline (`crm-parity/unrelated-scope-baseline.json`) **96/96 unchanged**. An earlier overlapping 4-worker run failed four tests (three stalled at login); its trace is not a clean final run and default-parallel stability is not asserted.

Visual parity reproduction against `mock-preview`:
- From `frontend/`: `npm run build` then `npm run preview -- --host 127.0.0.1 --port 4190 --strictPort --bypass-lock` in a separate process.
- From repo root: `CRM_BASE=http://127.0.0.1:4190 node 02-frontend/crm-parity/capture.mjs after` — final integrated capture **22/22 states** across `1440×900`, `1280×800`, `1024×768`, `768×1024`, `430×932`, `390×844`, `360×800` into `02-frontend/crm-parity/{customers,members,relations}/after/`, with `0` page errors/overflows (`after-capture-results.json`). Before PNGs are preserved. Additional customer 360/390px and relation desktop/tablet/mobile audit captures are present. Captures use reduced motion; dynamic/keyboard checks are in tests, not proven by screenshots.
- Live Figma reference exports: `02-frontend/crm-parity/reference/` (**18/18** manifest PNGs at 1x, live Figma Desktop Bridge `e7EEYLU4Z3V6CxIwEXPoXw`, `provenance.json`). This is not verified historical RC 1.1. Matching viewport screenshots reveal remaining mobile vertical-density differences. Mock fixtures expose masked phone strings only, and five-profile pagination is not aggregate-account browsing; these need explicit product/contract decisions.

---

## Previous batch testing record (historical)

# Admin & Management Gerai Refinement Verification — 28 November 2026

Batch complete for Admin Gerai (`UI-AD-01`–`UI-AD-11` / UX-02); stopped for user review. [Refinement report](admin-refinement-report.md) · [handoff spec](../01-ui-ux/handoff-ux02.md) · [architecture](../ARCHITECTURE.md).

Verified final results from `frontend/`: `npm run typecheck` PASS (`0` errors); `npm run lint` PASS (`0` warnings); `npm test` PASS (**18 files, 118/118 unit/integration tests**); `npm run build` (`vite build --mode mock-preview`) PASS; default `npx vite build` rejected; `npx @astryxdesign/cli doctor --built dist` PASS (**17 pass, 0 warn, 0 fail, 12 info**); `npm run test:e2e` PASS (**39/39 Playwright E2E in 17.7s**); protected unrelated baseline (`admin-unrelated-baseline.json`) **72/72 files, 0 diffs**.

Visual parity reproduction against the dev server (`127.0.0.1:4187`):
- `node 02-frontend/admin-parity/capture-after.mjs` — **41/41 states** across `1440×900`, `1280×800`, `1024×768`, `768×1024`, `820×900`, `390×844`, `360×800` in `02-frontend/admin-parity/{shell,core,access}/after/` with `0` page errors, `0` horizontal overflows (`after-capture-results.json`).
- Reference exports: `02-frontend/admin-parity/reference/` (26 UX-02 frames at 1x, live Figma Desktop Bridge, `provenance.json`).

To re-run the capture, keep the dev server on `127.0.0.1:4187` and run `node 02-frontend/admin-parity/capture-after.mjs` from the repo root.

---

## Previous batch testing record (historical)

# Platform Console Refinement Verification — 28 November 2026

Batch complete for Platform Console (`UI-PL-01`–`UI-PL-22`); stopped for user review. [Refinement report](platform-refinement-report.md) · [handoff spec](../01-ui-ux/handoff-platform-refinement.md) · [architecture](../ARCHITECTURE.md).

Verified final results from `frontend/`: `npm run typecheck` PASS (`0` errors); `npm run lint` PASS (`0` warnings); `npm test` PASS (**15 files, 100/100 unit/integration tests**); `npm run build` (`vite build --mode mock-preview`) PASS; default `npx vite build` rejected; `npx @astryxdesign/cli doctor --built dist` PASS (**17 pass, 0 warn, 0 fail, 12 info**); `npm run test:e2e` PASS (**39/39 Playwright E2E in 17.8s**); protected unrelated baseline (`platform-parity/unrelated-scope-baseline.json`) **65/65 files, 0 diffs**.

Visual parity reproduction against built preview (`127.0.0.1:4176`):
- `node tests/visual/platform-services.mjs after http://127.0.0.1:4176` (`21/21` services states: `0` errors, `0` overflows)
- Shell + Core parity captures in `02-frontend/platform-parity/{after,core/after}/` (`35/35` states across `1440×900`, `1280×800`, `1024×768`, `768×1024`, `390×844`: `0` errors, `0` overflows).

---

## Previous batch testing record (historical)

# Interaction and motion verification — 28 November 2026

Batch complete for implemented FE-00–FE-06 only; stop for review. [Consolidated report](interaction-motion-report.md) · [permanent design standard](../01-ui-ux/DESIGN.md) · [architecture](../ARCHITECTURE.md).

Actual final results: typecheck/lint PASS; 14 files, 99/99 unit/integration tests PASS; 39/39 E2E PASS (17.2s); mock-preview build PASS; default-mode build correctly rejected; Astryx Doctor 17 pass, 0 warn, 0 fail, 12 info. Existing large-bundle warning remains. Doctor action analysis is informational because DOM listeners are detected.

Dynamic browser tests verify running animations and bounded durations, live reduced-motion changes, keyboard/focus/inert/scroll restoration, rapid POS adds/quantity/removal, failed/uncertain payment recovery, authoritative order state and coarse touch controls. No fake latency or premature success is used. Skeletons reflect real Suspense only.

To reproduce from frontend/ after build, use the existing full validation commands below, then start a separate preview and record:

```sh
node tests/visual/record-motion.mjs http://127.0.0.1:4176 ../02-frontend/motion-evidence
node tests/visual/refactor-visual.mjs compare http://127.0.0.1:4176 ../02-frontend/motion-evidence/settled
```

The recorder preserves real WebM video; MP4 derivatives and six recordings (normal/reduced × desktop/tablet/mobile) are linked in the report. [Recording results](motion-evidence/recording-results.json) contain runtime/error/overflow checks. Recordings sample actual UI; they are not physical-device or measured-frame-rate certification.

The strict screenshot comparison intentionally reports four pixel differences: 35 of 39 images are exact; three have tiny edge rasterization deltas and one shows intended hover feedback. [Reviewed bounds and classification](motion-evidence/settled/visual-review.json). Do not overwrite the before PNGs or suppress the equality-script failure. All dimensions remained stable, with no page errors or overflow. Known existing Figma differences and historical-version limitations remain documented.

---

## Previous batch testing record (historical)

# Architecture refactoring verification — 28 November 2026

The frontend through FE-06 was refactored; no new feature batch or backend was started. See [the consolidated report](architecture-refactoring-report.md) and [architecture standards](../ARCHITECTURE.md).

Final checks: typecheck/lint PASS; 86/86 unit/integration tests across 11 files PASS; 29/29 E2E PASS; mock-preview build PASS; default-mode build correctly rejected; Astryx Doctor 18 pass, 0 warn, 0 fail, 11 info. Six architecture guards and eleven scope-isolation regression cases were added without modifying any original test file.

Visual regression: 39/39 sampled states across 1440×900, 820×900 and 390×844 have zero changed RGBA pixels, zero page errors and zero overflow compared with the original FE-06 dist. [Results and PNG evidence](architecture-evidence/visual/compare-results.json). These comparisons preserve the existing frontend; known existing POS differences from live Figma and historical-version verification limits are recorded in the report.

To repeat, run the standard commands below, start a preview server and, from frontend/, run:

```sh
node tests/visual/refactor-visual.mjs compare http://127.0.0.1:4173 ../02-frontend/architecture-evidence/visual
```

Preserve the original PNG baselines. The script fails for changed pixels/dimensions, page errors or overflow. Browser contexts reset state between cases. These are mock checks, not backend authorization, real-device UAT or approval.

---

## Previous FE-06 testing record (historical)

# Pengujian Frontend Stage 02 — FE-00 s.d. FE-06 (Retail Operations)

Baseline Figma RC 1.1 (`2426561221763865012`). Gunakan data sintetis dan build review `mock-preview`. G1 menunggu sign-off akhir designer dan FE lead. [Delivery gates](../delivery-gates.md)

Dari direktori `frontend/`, jalankan pemeriksaan tipe, lint, unit/integration test (termasuk guard anti-hardcode & invarian lintas modul), build `mock-preview`, Astryx Doctor, dan Playwright E2E:

```sh
npm ci
npm run typecheck
npm run lint
npm test
npm run build
npx vite build # harus gagal: "Only the mock-preview build is available in this stage."
npx @astryxdesign/cli doctor --built dist
npx playwright install chromium
npm run test:e2e
```

## Latest frozen verification — customer auth/checkout decision handoff (29 Nov 2026)

This batch adds documentation proposals and lazy route loading only. It does not implement customer authentication, order history, or checkout. The frozen `mock-preview` build and its verification were run after the source edits; documentation edits followed without changing the build.

| Check | Result |
|---|---|
| `npm run typecheck` | PASS |
| `npm run lint` | PASS, zero warnings |
| `npm test -- --run` | PASS, 30 files / 181 tests |
| `npm run build` | PASS, 2,553 modules; entry 659.34 kB minified / 209.32 kB gzip; 500 kB warning remains |
| `npx vite build` | Rejected as required: `Only the mock-preview build is available in this stage.` |
| `npx @astryxdesign/cli doctor --built dist` | PASS, 17 pass / 0 warn / 0 fail / 12 info |
| `npm run test:e2e -- --workers=4` | PASS, 60/60 against the frozen build |

The performance report documents local Chromium cold/warm navigation samples and all four coverage metrics. They are synthetic single-run measurements, not production Web Vitals or coverage completeness. The visual reconciliation report reuses existing responsive captures and interaction evidence; no new capture suite or historical RC 1.1 claim is made. See [`performance-architecture-continuation.md`](performance-architecture-continuation.md), [`final-visual-interaction-audit.md`](final-visual-interaction-audit.md), and [`stage02-final-handoff.md`](stage02-final-handoff.md).

Customer auth, account ownership, guest-cart persistence/merge, quote TTL, order creation/idempotency, reservation expiry, post-prepare cancellation/no-show, pickup-code lifecycle and recovery are pending decisions in [`../00-product/customer-auth-checkout-decision.md`](../00-product/customer-auth-checkout-decision.md). Candidate contract shapes remain documentation only.

Untuk review lokal, jalankan `npm run dev`. Halaman masuk staf tersedia di `/staff/login`. Kata sandi semua akun simulasi adalah `Ritel-Demo-2026`.

| Akun simulasi | Area |
|---|---|
| `bagus@platform.test` | Platform (`UI-PL-01..UI-PL-22`) |
| `ratna@harapan.test` | Admin Organisasi (`UI-AD-01..UI-AD-11`) + akses tinjau POS, Pesanan, dan Produk/Stok pada dua gerai Harapan |
| `dewi@harapan.test` | CRM & Membership (`UI-CR-01..UI-CR-12`) pada Toko Harapan Pusat |
| `andi@harapan.test` | Kasir POS (`UI-POS-01..UI-POS-13`, `/pos/pickup`) & detail pesanan pada Toko Harapan Pusat (HPP privat & inventori tersembunyi) |
| `budi@harapan.test` | Petugas Pesanan & Stok (`UI-OR-01..UI-OR-08`, `UI-IN-01..UI-IN-14`) pada Toko Harapan Pusat (POS tersembunyi) |
| `hendra@tani.test` | Admin tenant lain untuk uji isolasi lintas organisasi |

## Kriteria Review FE-06 (Retail Operations)

- **Invarian Lintas Modul (`src/application/mock.test.ts`):**
  - Stok direservasi tidak dapat dijual dua kali (`GUL-PAS-1KG` fisik `2`, reservasi `2`, tersedia `0` -> ditolak `CONFLICT`).
  - Pesanan belum lunas tidak dihitung sebagai penjualan lunas sampai pelunasan tunai di POS.
  - Pelunasan pickup idempoten (`idempotencyKey`) dan menolak pesanan yang sudah `COMPLETED` (tanpa transaksi ganda).
  - Penjualan langsung dan pelunasan pickup memperbarui saldo fisik/reservasi/tersedia dan menambahkan entri read-only pada `StockLedger`.
  - Pembatalan pesanan `NEW` melepas reservasi tepat satu kali; pembatalan `COMPLETED` dan pasca-persiapan (`O-E`) diblokir.
  - Perubahan harga produk hanya berlaku untuk transaksi berikutnya; harga historis pada struk tetap utuh.
  - `privateHpp` dihapus dari respons `api.pos(...)`.
- **Konflik Disabled RC 1.1 Terverifikasi di FE-06:**
  - `UI-IN-11` (`OPN-2026-019`): `Setujui & Posting Stok` tetap `disabled` saat konflik versi (`TRX-081-042`) memblokir posting.
  - `UI-IN-13` (Dialog Penyesuaian): `Ajukan Penyesuaian` tetap `disabled` saat guard batas reservasi (`GUL-PAS-1KG`) atau kebijakan `O-09` memblokir.
  - `UI-POS-09/10` (`RET-2026-004`) & `UI-POS-12` (`Tutup Shift`): tetap `disabled` menunggu kebijakan `O-J`/`PD-11`.
  - `UI-OR-08` (`ORD-2026-0209`): sakelar auto-release tetap `disabled` (`Usulan Kebijakan`).

## Status Verifikasi Aktual — CRM Final Closure (28 Nov 2026 · mock-preview)

- **Typecheck & Lint:** `npm run typecheck` (`0` error) dan `npm run lint` (`eslint . --max-warnings 0`, `0` error/`0` warning) **LULUS**.
- **Build & Guard:** `npm run build` (`vite build --mode mock-preview`, `2521` modul; warning chunk besar yang sudah ada sebelumnya) **LULUS**; `npx vite build` (default) ditolak guard: `Error: Only the mock-preview build is available in this stage.`; `npx @astryxdesign/cli doctor --built dist` **LULUS** (`pass: 17, warn: 0, fail: 0, info: 12`).
- **Unit & Integration (`npm test` · Vitest `5.1.2`):** **21 berkas, 141/141 kasus LULUS** (termasuk regresi pencarian kontak tersamarkan baru di `src/features/crm/customers.test.tsx` dan penguncian render ganda ringkasan+rincian di `src/features/crm/members.test.tsx`).
- **Browser E2E (`npm run test:e2e` · Playwright, default 4 workers, build beku):** **39/39 LULUS (`17,8 dtk`)** — termasuk `crm.spec.ts` (8: privasi keluhan, catatan internal, mobile in-bounds dengan disclosure rincian pengajuan, keputusan anggota tetap terkunci, repeat-edit). Kegagalan 4-worker sebelumnya hanya terjadi saat file/build masih berubah bersamaan.
- **Bukti Interaksi (`CRM_BASE=<preview> node 02-frontend/crm-parity/interaction/record.mjs`):** **10/10 LULUS** — lima alur CRM (filter direktori, navigasi profil, dialog edit, pembaca transkrip, sheet keluhan mobile) × preferensi gerak normal/`reduce`; video WebM + [`recording-results.json`](crm-parity/interaction/recording-results.json) di `02-frontend/crm-parity/interaction/`.
- **Capture Visual:** `CRM_BASE=<preview> node 02-frontend/crm-parity/capture.mjs closure` — **22/22 state, 0 kegagalan** (`crm-parity/{customers,members,relations}/closure/`); mobile direktori & review anggota ditinjau terhadap perbandingan samping-ke-samping yang diberikan. Baseline terlindungi **96/96 berkas, 0 diff**.
- **Batasan:** Perbandingan terhadap 18 ekspor live Figma Desktop Bridge; paritas historis RC 1.1 tidak terverifikasi dan paritas piksel tidak diklaim. Kontrak pencarian/paginasi di [`04-integration/contract-handoff.md`](../04-integration/contract-handoff.md) **usulan**, belum disetujui/diimplementasi.

## Status Verifikasi Aktual (historis — FE-06 Retail Operations · 28 Nov 2026 · mock-preview)

- **Typecheck & Lint:** `npm run typecheck` (`tsc --noEmit`, TypeScript `6.0.3`, `0` error) dan `npm run lint` (`eslint . --max-warnings 0`, `0` error/`0` warning) **LULUS**.
- **Build & Guard:** `npm run build` (`vite build --mode mock-preview`, Vite `8.4.0`, `2405` modul) **LULUS**; `npx vite build` (default mode) diblokir oleh guard `Error: Only the mock-preview build is available in this stage.`; `npx @astryxdesign/cli doctor --built dist` **LULUS** (`pass: 18, warn: 0, fail: 0, info: 11`).
- **Unit & Integration (`npm test` · Vitest `5.1.2`):** `9` berkas uji, **`69/69` kasus uji LULUS**:
  - `src/application/mock.test.ts`: `11`
  - `src/design/no-hardcode.test.ts`: `3`
  - `src/App.test.tsx`: `8`
  - `src/features/PlatformScreens.test.tsx`: `10`
  - `src/features/AdminScreens.test.tsx`: `6`
  - `src/features/CrmScreens.test.tsx`: `8`
  - `src/features/PosScreens.test.tsx`: `7`
  - `src/features/OrdersScreens.test.tsx`: `8`
  - `src/features/InventoryScreens.test.tsx`: `8`
- **Browser E2E (`npm run test:e2e` · Playwright):** `6` berkas uji, **`29/29` skenario LULUS** dalam `11,7 dtk` (`platform.spec.ts`: `4`, `admin.spec.ts`: `7`, `crm.spec.ts`: `8`, `pos.spec.ts`: `4`, `orders.spec.ts`: `4`, `inventory.spec.ts`: `2`).
- **Visual QA Desktop, Tablet & Mobile:** Terverifikasi pada `http://127.0.0.1:4173` di desktop (`1440×900`), tablet (`820×900`), dan mobile (`390×844`) untuk `andi@harapan.test` (`/pos`, `/pos/pickup`) dan `budi@harapan.test` (`/orders`, `/inventory`) (`12/12` pemeriksaan FE-06: `0` console error, `0` horizontal overflow; screenshot diperiksa terhadap Figma RC 1.1).
# Active D1–D12 verification matrix — 29 November 2026

**Implementation in progress; final verification not yet run.** Previous results below describe earlier builds, not this batch. [Approved decisions](../00-product/customer-auth-checkout-approved.md) authorize mock frontend only.

Deterministic customer accounts use `Ritel-Demo-2026`: `siti.aminah@wargamandiri.id`, `rina.kusuma@wargamandiri.id`, `ahmad.fauzi@wargamandiri.id`, `sri.wahyuni@wargamandiri.id` are verified; `budi.unverified@wargamandiri.id` is unverified. New registrations remain unverified; no email is sent. These are mock credentials, not production accounts. Customer sessions never authorize staff routes.

| Scope | Required evidence |
|---|---|
| Guest/auth | Empty initial guest cart, catalog/chat same draft, local reload persistence, seven-day expiry, store separation, IDs/qty-only storage; login/register/logout/recovery/expiry; no real delivery |
| Merge | Explicit review; sum/guest/account duplicate choice, no silent discard/clamp, invalid/unavailable/overstock recovery leaves drafts intact |
| Quote/create | Verified principal before quote, five-minute boundary, live price/stock/publication validation, all-or-none reservation, unpaid/non-revenue and immutable lines |
| Ownership | Cross-customer missing/foreign equivalence, customer-to-staff denial, store/tenant separation, profile whitelist and historical owner access after closure |
| Retry/cancel | Same key/request original result, mismatch conflict, distinct operation scopes, uncertainty status-before-retry; NEW cancellation releases exactly once, prepare/cancel conflict |
| Pickup | Eight-digit new codes, active-store uniqueness, five failed attempts/15-minute boundary, valid code alone insufficient, authorization/store/shift checks, cancellation/settlement invalidation |
| Complete chain | Guest storefront → chat → shared cart → login → merge → quote → confirm → reserve → Operations PREPARING/READY → code verify → existing cashier cash settlement → receipt → ledger → cash/report → owner history |
| UX | Desktop/tablet/mobile, keyboard/focus restoration, live reduced motion, rapid cart edits, loading/empty/error/conflict/recovery; no business action gated on animation |
| Final tools | Typecheck, lint, full unit/integration, frozen mock-preview build, default-mode rejection, Astryx Doctor, full four-worker Playwright, coverage and measured performance |

No-show/auto-expiry/reminders/post-prepare cancellation and proposed deadline enforcement remain policy-disabled. Mock tests do not establish database concurrency, production email/security, durable retention, or historical RC 1.1 visual parity. Current live Figma checkout frame `29:79073` is a layout reference, not a versioned approval.

# Ilustrasi empty state — 30 November 2026

- Mock preview lulus typecheck, lint, build, 234/234 tes Vitest, 67/67 Playwright Chromium dengan dua worker, dan Astryx Doctor (17 lulus, 0 peringatan, 0 gagal, 12 informasi). Build masih melaporkan peringatan ukuran chunk di atas 500 kB.
- Pemeriksaan Chromium pada 1440×900, 768×1024, dan 390×844 memuat keempat ilustrasi, memeriksa keterbacaan teks, serta menjalankan reset filter dan tombol kembali ke katalog. Keranjang POS juga diperiksa di panel desktop dan drawer mobile. Area yang diuji muat tanpa overflow horizontal.
- Tampilan diperiksa dengan referensi Figma live `29:77759`, `29:78265`, `29:76947`, dan `29:74184`. Ilustrasi produk merupakan penyesuaian yang diminta, dan perbandingan langsung dengan versi arsip RC 1.1 (`2426561221763865012`) belum terverifikasi.

## Beranda Harapan Pusat — 30 November 2026

Cakupan review lokal adalah halaman publik `/s/harapan-pusat` dan aksi dari beranda ke katalog, chat, dan keranjang. Pratinjau memakai data mock. Produk terpilih berasal dari stok publik berketersediaan normal. Ilustrasi editorial buatan untuk hero tersedia sebagai WebP 640w dan 1200w. Riwayat pesanan dan checkout tetap memakai jalur yang sudah ada.

Chromium memuat gambar tanpa galat halaman atau overflow horizontal pada 1440×900, 1024×768, 820×1180, 768×1024, 390×844, dan 320×640. Tombol utama berukuran minimal 44 px. Skip link memindahkan fokus ke konten utama, perubahan preferensi reduced motion langsung menonaktifkan animasi hero, dan penambahan produk di ponsel memperbarui jumlah barang dalam keranjang. Playwright menguji ulang akses ke katalog, chat, keranjang, dan alur checkout mock dari toko.

Root Vercel merespons HTTP 200, sedangkan akses langsung ke `/s/harapan-pusat` mengembalikan HTTP 404. Build lokal merespons HTTP 200 pada rute yang sama. Rewrite disimpan di `frontend/vercel.json` untuk deployment berakar di `frontend/`. Hasil runtime pada Vercel dan perbandingan visual langsung terhadap versi arsip Figma RC 1.1 (`2426561221763865012`) belum terverifikasi.

# PWA setup — 30 November 2026

Detail setup ada di [`pwa-setup.md`](pwa-setup.md). Validasi dari `frontend/` terhadap `npm run preview` (4173): typecheck/lint PASS; Vitest **40 file / 251 tes PASS**; build tetap `mock-preview` PASS dengan `PWA v2.0.0 injectManifest` precache **68 entri (2.303,58 KiB)**; Playwright **71/71 PASS** (termasuk `pwa.spec.ts` 3 tes installable manifest/ikon/SW, precache offline navigation, dan copy terpusat). Bukti live: `navigator.serviceWorker.ready` aktif scope `http://127.0.0.1:4173/`; audit cache: precache 68 entri, `hasApi:false`, `hasOffline:true`, `hasManifest:false` (manifest sengaja tidak di-precache); reload luring `/s/harapan-pusat` dan navigasi luring `/s/harapan-pusat/catalog` tetap render shell precache. Peringatan ukuran chunk >500 kB tetap ada; build non-`mock-preview` tetap ditolak oleh stage guard.
