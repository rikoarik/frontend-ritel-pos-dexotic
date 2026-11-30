# Web ↔ Figma parity pass (Stage 02 polish, except landing)

**Date:** 30 November 2026  
**Figma file:** Ritel POS — UI/UX `e7EEYLU4Z3V6CxIwEXPoXw`  
**Web baseline:** mock-preview build from `frontend`

> This batch did **not** redesign screens, invent data, or touch the landing/marketing frames. It aligned the web with the live Figma product frames, reusing the existing tokens and copy.

## 1. Changed behavior and screens

| Area | Before | After |
|---|---|---|
| Workspace shell | `Hub Tugas Staf` was duplicated as the first sidebar link and Hub Tugas was missing from the admin nav label | Sidebar now shows `Hub Tugas Staf` once; account remains in the sidebar footer but is no longer duplicated in the main nav |
| Admin header/login | Header title / auth brand differed from Figma | `KSU Harapan / Workspace Gerai` and `Masuk Staf & Operator` |
| Staff account | Title and account copy differed in wording | `Pengaturan Akun Saya`, `Nama Lengkap`, `Email Masuk` |
| Dashboard metrics | Card gaps, radius, title scale and notice tone did not match | 24 px H1 / 17 px H2, 12 px radii, calmer panel elevation |
| Order queue | Metrics, banner tone, double-width search, tab counts, columns, actions and pagination did not match Figma | 4-card compact metrics, `Cari kode pesanan atau nama pelanggan`, counted tabs, 7-column Figma table, `Terima & Siapkan` / `Checklist` / `Detail & Pickup` / `Tinjau Batas`, `Pagination` |
| Order detail | Customer panel, item table, rules and banner copy differed | 3-column customer summary, item list with reservation note, `Daftar Barang Pesanan`, rules panel for NEW orders |
| Inventory ledger | Internal English term was visible | `Buku Mutasi Stok — Riwayat Pergerakan Inventori`, `Mutasi Stok` nav label, `Lihat Mutasi Stok` CTA |
| Mobile Hub | Main nav repeated `Ringkasan`; no task summary | Summary card with real order counts and active shift data; sidebar duplicate removed |
| POS | Card density 148 px, product name 14 px, toolbar/panel spacing and shift bar slightly off | 16 px toolbar/card padding, product title 15 px, 12 px pill radius, cleaner top bar |
| Copy | Ops internal terminology persisted in web | 30+ visible strings changed; `Snapshot`, `Stock Ledger`, `Checkout`, `Terkunci`, `sinkron`, `slug` removed from reviewed screens |

No route was added. No fixture or contract was changed.

## 2. Evidence

Web screenshots at **1440×900** and **390×844** (after the changes):

- `frontend/parity-web-figma/web2/staff-overview.png`
- `frontend/parity-web-figma/web2/pos-terminal.png`
- `frontend/parity-web-figma/web2/orders-queue.png`
- `frontend/parity-web-figma/web2/order-detail-new.png`
- `frontend/parity-web-figma/web2/crm-directory.png`
- `frontend/parity-web-figma/web2/inventory-ledger.png`
- `frontend/parity-web-figma/web2/reports-overview.png`
- `frontend/parity-web-figma/web2/suppliers.png`
- `frontend/parity-web-figma/web2/staff-account.png`
- `frontend/parity-web-figma/web2/mobile-hub.png`

Figma references used in this pass:

- `5:7504` — UI-AD-01 Dashboard Operasional
- `19:27776` — UI-POS-02 Terminal Kasir Penjualan Langsung
- `19:26558` — UI-OR-01 Antrean Pesanan Online
- `19:26893` — UI-OR-02 Detail Pesanan Masuk
- `7:22191` — UI-CR-01 Direktori Pelanggan
- `19:37766` — UI-IN-08 Stock Ledger
- `25:42981` — UI-RP-01 Kinerja Usaha
- `25:43112` — UI-SU-01 Pemasok & Penerimaan
- `5:10649` — UI-AD-10 Akun Staf & Admin
- `29:76576` — UI-MB-ST-01 Hub Tugas

## 3. Verification

- `npx tsc --noEmit --skipLibCheck` — only remaining errors are in `src/features/marketing/`, which is outside this batch and is therefore left untouched.
- `npm run lint` — passed.
- `npm run test -- src/features/OrdersScreens.test.tsx` — **8/8 passed** after copy assertion updates.
- `mock-preview` build — passed.
- Web screenshots — all 10 screens rendered without console/page errors during capture.

## 4. Deliberately not changed

- Historical RC 1.1 was not used for pixel parity, so no exact-match claim is made.
- Typography: the 11 px nav/eyebrow system and hairline border contrast were not altered because doing so would change the design-system contract.
- Landing/marketing sections were not changed.
- Internal layer/frame names in Figma were not renamed because they are review identifiers, not UI copy.
- Unit tests were only updated where visible copy intentionally changed.