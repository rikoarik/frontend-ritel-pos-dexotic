# Admin & Management Gerai Refinement Report (`UI-AD-01`–`UI-AD-11` / UX-02) — 28 November 2026

Batch complete; stopped for user review. The batch refined the existing Admin & Management Gerai frontend (FE-05A scope) against the live Figma references exported from the Figma Desktop Bridge, using the completed Platform Console refinement as the engineering benchmark. **No CRM, FE-07 or backend work was performed.**

## Scope, ownership & method

| Owner | Files/responsibility | Evidence dir |
|---|---|---|
| Subagent 01 (Shell & Motion) | `design/shells.tsx`, `app/WorkspacePages.tsx` (shell integration), `copy/common.ts` | `02-frontend/admin-parity/shell/` |
| Subagent 02 (Core) | `Dashboard`, `Organization`, `StoreProfile`, `ActivityHistory`, `admin.css`, `copy/admin.ts` (core sections) | `02-frontend/admin-parity/core/` |
| Subagent 03 (Access) | `Team`, `RoleMatrix`, `Approvals`, `ApprovalDetail`, `Account`, `Notifications`, invite/staff dialogs | `02-frontend/admin-parity/access/` |
| Main (coordination) | Reference export, fixtures/contracts (`identity.ts`, `admin.ts`), consolidated parity pass, shared copy/styles, verification, docs | `02-frontend/admin-parity/` root |

- 26 UX-02 Figma frames exported at 1x to [`admin-parity/reference/`](admin-parity/reference/) via Figma Desktop Bridge `exportAsync`; node IDs/dimensions recorded in `reference/provenance.json`.
- "Before" captures were taken per subagent; a consolidated after script [`capture-after.mjs`](admin-parity/capture-after.mjs) recaptures all **41 states** (desktop 1440×900, compact 1280×800, tablet 1024×768 / 768×1024 / 820×900, mobile 390×844 / 360×800) in one run.

## What changed (final coordinating pass included)

### Shell (UI-AD-01)
- Command palette placeholder aligned to Figma: `Cari menu, organisasi, gerai...` (copy `commonCopy.shell.commandSearchPlaceholder`; anti-hardcode guard kept it centralized; interaction tests updated).
- Sidebar approvals badge now counts **3** — ready items plus held operational (non-return) items, computed from `adminData.approvals` via typed copy keys (`adminCopy.approvalStatuses/approvalTypes`), matching Figma `Persetujuan (3)`.
- Store-switcher subtitle uses `1 shift aktif` / `0 shift aktif` without the shift ID; `Organization.shortName` (`KSU Harapan`) prevents sidebar brand truncation.
- Hardcoded `Esc` key label replaced with centralized `closeSearchKeyLabel` after the anti-hardcode test flagged it.

### Dashboard / Core (UI-AD-02, 09, 11)
- Dashboard activity card rebuilt as a compact icon list (`admin-activity-compact`) instead of the shared `Timeline`, matching the reference's icon + title + `Pelaku · waktu` rows.
- Approval breakdown now reads `1 opname · 2 anggota (+1 retur tertahan)`; `approvalTypes.membership` and `AdminData.summary.paidAsOf` / `shiftOpenedAt` (`per 10:10 WIB`, `dibuka 07:05 WIB`) added.
- Low-stock rows use richer details (`Tersedia 0 bungkus (direservasi 2)`) and `Habis Jual`/`Menipis` status labels via `stockStatusLabels`.
- **Organization:** org contact panel (Email Korespondensi, Telepon Kantor, Kode Organisasi, Wilayah summary) with disabled `Simpan Kontak Org`, plus `Jam Layanan` column in `Gerai Berizin Anda` (`serviceHours` on `Store`).
- **Store profile:** added `Lihat Tautan Publik` action, `Zona Waktu & Metode Pesanan` field, `Buka Sekarang` badge, per-day service switches and `Hari Libur Nasional` row; address spans full width (`admin-store-address`).
- **Activity history:** table now shows `Waktu · Pelaku · Kategori · Ringkasan · Gerai`; summary is a direct link to the activity target; category tabs derive from data (`item.category`), fallback to `alertCategory`.

### Access (UI-AD-03–08, 10)
- **Role matrix:** removed all `Sesuai grant` wording; rows/columns now match Figma (`Kasir & Shift Kas (POS)`, `Admin Organisasi`, `Penuh/Setujui/Tidak`, `Konsol Lintas Organisasi (Superadmin)`), tone mapping made case-insensitive.
- **Approvals queue:** status tabs (`Siap Diputuskan (3)`) and category chips (`Semua Jenis (4)`, `Opname Stok (1)`, `Anggota Baru (2)`, `Retur Barang (1)`) now show counts; type badges use Figma labels (`approvalTypeLabels`); queue shows product subtitle under `OPN-2026-019`.
- **Approval detail:** added `Produk & SKU`, `Diajukan Oleh` role (`Petugas Pesanan & Stok`), `Jenis Selisih`, requester note panel (`Catatan Petugas Pengaju`); held opname decision button renamed `Tinjau Konflik Stok` per Figma; column header `Sesudah Disetujui`; decision-note label `(wajib diisi jika menolak)`.
- **Account:** `Nomor Telepon` field added (Session contract `phone?`), password placeholders (`••••••••••••`, `Minimal 10 karakter`, `Ketik ulang kata sandi baru`).

### Contracts & fixtures (typed, not hardcoded)
- `Session.phone?`, `Store.serviceHours?`, `Organization.{email?, phone?, region?, shortName?}`, `Activity.{actor?, category?}`, `Approval.{product?, sku?, requesterRole?, difference?, note?}` — all optional, seeded only in `fixtures/identity.ts` / `fixtures/admin.ts`.
- All new copy centralized in [`copy/admin.ts`](frontend/src/copy/admin.ts) / `copy/common.ts`; no labels, durations or colors hardcoded in components (guard tests pass).

## Policy-disabled & scope exceptions (intentionally NOT "fixed")

These differences from Figma are deliberate and must not be "corrected" back to unsafe states:

1. **`OPN-2026-019` remains `Tertahan`** (stale stock conflict); approval/reject/posting actions stay disabled, and publication/save actions across store profile & organization remain disabled in the mock. The Figma reference shows `Menunggu Keputusan` with enabled decision buttons — this is a reference exception, not a defect.
2. **`ui-ad-09-unpublish-dialog.png` remains unimplemented**: unpublishing is policy-disabled in this stage; the dialog was not fabricated.
3. **Historical data not fabricated**: `Disetujui (18)` / `Ditolak (2)` approval tabs, `Nonaktif (1)` team member, 24 historical activities, invite scoped to `Unit Sembako Barat`, and second account session (`Safari · iPhone`) with `Keluar Akun` in the account panel do not exist in the authoritative mock and were left at their real mock values.
4. **Sidebar business routes not invented**: Figma shows Pemasok, Pelanggan, Anggota, Laporan; those screens do not exist yet (FE-07+). The sidebar keeps existing routes only.
5. **Email domains** (`ratna@harapan.test`, `f***o@harapan.test`) differ from Figma's `@ksuharapan.id` because the capture account is the login fixture credential.
6. `Simpan Profil`, `Simpan Kontak Org`, `Simpan Perubahan`, `Ubah Jam Layanan`, `Cabut/Kirim Ulang` invitation actions and password fields remain disabled — writes are not in the approved mock scope.

## Verification (final run, 28 Nov 2026)

| Check | Result |
|---|---|
| `npm run typecheck` (`tsc --noEmit`) | **PASS** (0 errors) |
| `npm run lint` (`eslint . --max-warnings 0`) | **PASS** (0 warnings) |
| `npm test` (`vitest run`) | **PASS — 18 files, 118/118 tests** (incl. anti-hardcode, boundaries, admin suites) |
| `npm run build` (`vite build --mode mock-preview`) | **PASS** (dist built; known >500 kB chunk warning pre-exists) |
| Default build guard (`npx vite build`) | **PASS — correctly rejected** (`Only the mock-preview build is available in this stage.`) |
| `npx @astryxdesign/cli doctor --built dist` | **PASS — 17 pass, 0 warn, 0 fail, 12 info** |
| `npm run test:e2e` (Playwright) | **PASS — 39/39** (fixed mobile team locator to target visible `.admin-team-card` instead of hidden table row) |
| Protected unrelated baseline (`admin-unrelated-baseline.json`) | **72/72 hashes unchanged, 0 diffs** (POS/CRM/orders/inventory/platform untouched) |
| Consolidated visual capture (`capture-after.mjs`) | **41/41 states, 0 page errors, 0 horizontal overflow** (`after-capture-results.json`) |

Visual review compared before/Figma/after at matching dimensions for: shell (desktop/compact/tablet/mobile/switcher/notifications/account/command), dashboard (desktop/mobile/rail), team/invite/drawer, roles, approvals (desktop/tablet/mobile), approval detail (incl. 360×800), store (desktop/tablet/mobile), organization, account, activity.

## Source size review

All Admin page modules remain under 100 lines. Reviewed shared files: `design/shells.tsx` 449 (shell + overlays, justified, unchanged in this pass), `features/admin.css` 328, `copy/admin.ts` 298, `app/WorkspacePages.tsx` 220 — all below the 500-line review threshold; no new monoliths introduced.

## Review limits

- References are **live Figma exports** (`e7EEYLU4Z3V6CxIwEXPoXw`), not verified historical RC 1.1 (`2426561221763865012`) screenshots; historical REST access remains blocked (`FIGMA_ACCESS_TOKEN` invalid/unset).
- Screenshots prove settled layout; browser interaction tests prove behavior. Neither establishes backend security or real-device UAT.
- No Git repository exists; no commits or initialization were performed.

## Key evidence files

- `admin-parity/{shell,core,access}/after/` — 41 after PNGs + per-dir capture results
- `admin-parity/after-capture-results.json` — consolidated capture log (0 errors / 0 overflow)
- `admin-parity/reference/` — 26 Figma exports + `provenance.json`
- `frontend/tests/e2e/admin.spec.ts`, `src/features/AdminScreens.test.tsx`, `src/features/admin/access.test.tsx` — updated behavior coverage
