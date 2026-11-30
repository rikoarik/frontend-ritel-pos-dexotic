# Figma polish — Stage 02 follow-up

**Date:** 30 November 2026  
**File:** [Ritel POS — UI/UX](https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel%20POS%20%E2%80%94%20UI%2FUX) (`e7EEYLU4Z3V6CxIwEXPoXw`)  
**Scope:** product design pages `00 Foundations & Components`, `01 Platform Admin`, `02 Staff Admin`  
**Excluded:** landing/marketing sections `86:87602`–`86:87608` and product landing frames `UI-CU-01` (`29:71851`, `29:72085`); no landing-page frame was changed.

> This is a polish batch, not an approval. Global G1/G2–G4 remain unchanged. Historical RC 1.1 (`2426561221763865012`) was not compared in this pass; evidence is from the live file.

## 1. Outcome

| Area | Before | After |
|---|---|---|
| Foundations page | Eight stray scratch layers sat at `0,0` and `2544,6900`, covering the color-token and component sections | Moved to a labelled `99 — Scratch & Deprecated (Not for Review)` section at `60000,20000`; palette section is fully visible |
| Reports active tabs | 22 tab bars had their active underline clipped (tab instances 36 px high, indicator at `y=40`) | 22 bars / 198 tab instances restored to 42 px; **56 active tabs, 0 clipped** |
| Internal jargon | `Snapshot`, `Stock Ledger`, `Ledger`, `Terkunci Atomik`, `Approval`, `Checkout`, `slug` | Replaced with natural product language; **0 occurrences remain** in the reviewed pages |
| Search placeholders | Truncated tokens such as `KSU-ANG...`, `AMB-...`, `SJ-, TRX-, ORD-, OPN-...` | Short, complete placeholders that fit their fields |
| Staff/customer internal copy | Transaction-locking mechanics, policy-review notes, "sinkron otomatis" | Operational/customer-facing copy; no internal locking explanation in reviewed frames |
| Order queue status tags | `Loket`, `Aktif` | `Siap`, `Diproses` |

Total: **144 text layers**, **198 tab instances**, **8 scratch layers moved**, **1 scratch label added**.

## 2. File hygiene — stray layers removed from the foundations page

The following unused layers were top-level children at the wrong coordinates. None had instances. They were moved without deleting anything:

| Layer | Type | Old position | New position |
|---|---|---|---|
| `BrowserWindow` (`88:91106`) | Frame | `0,0` | scratch section |
| `AppScreen` (`88:91115`) | Rectangle | `0,0` | scratch section |
| `HubTop` (`87:88178`) | Frame | `0,0` | scratch section |
| `Rectangle` (`88:93514`) | Rectangle | `0,0` | scratch section |
| `Rectangle` (`88:94058`) | Rectangle | `0,0` | scratch section |
| `DemoFormCard` (`88:94833`) | Frame | `0,0` | scratch section |
| `Brand=Commerce, Theme=Light` (`86:87648`) | Unused component, 0 instances | `0,0` | scratch section |
| `MKT-RSP-CV-768` (`88:94777`) | Duplicate responsive frame | `2544,6900` | scratch section |

Section: `99 — Scratch & Deprecated (Not for Review)` (`113:32887`), size `4400×2600`. It is isolated from the product and marketing review areas. The real marketing component (`86:87654`, 48 instances) and the real responsive frame inside `86:87607` were not touched.

## 3. Copy polish

Examples of the replacements:

| Before | After |
|---|---|
| `Daftar Barang Pesanan (Snapshot Checkout)` | `Daftar Barang Pesanan` |
| `Snapshot Barang Terverifikasi (Terkunci)` | `Barang Terverifikasi (Terkunci)` |
| `SKU: … · Snapshot: 1 kg × Rp 28.000` | `SKU: … · Dipesan: 1 kg × Rp 28.000` |
| `Stock Ledger — Riwayat Mutasi Inventori` | `Buku Mutasi Stok — Riwayat Pergerakan Inventori` |
| `Buka Stock Ledger` | `Buka Mutasi Stok` |
| `Terkunci Atomik` | `Terkunci` |
| `Butuh Approval` | `Butuh Persetujuan` |
| `Lanjut ke Checkout →` | `Tinjau Pesanan →` |
| `2 produk · 3 unit · Sinkron Chat & Katalog` | `2 produk · 3 unit · Sama di Chat & Katalog` |
| `Cari nama, no. HP, atau no. buku induk...` | `Cari nama, kontak, atau buku induk` |
| `Cari kode pesanan, AMB-..., atau pelanggan...` | `Cari kode pesanan atau nama pelanggan` |
| `Kuantitas (Integer bungkus)` | `Kuantitas (bungkus)` |
| `Harga & stok terkunci 14:40 menit selama Anda meninjau pesanan.` | `Selesaikan pesanan dalam 14:40 menit. Harga dan stok dapat berubah setelah waktu habis.` |
| `Kebijakan tarif khusus anggota saat ini terkunci menunggu ketetapan resmi pengurus koperasi.` | `Pengurus koperasi belum menetapkan tarif khusus anggota. Anda tetap membayar dengan harga reguler.` |
| `Catatan kebijakan: Pengaturan batas waktu penyimpanan otomatis … belum diberlakukan penuh …` | `Riwayat chat asisten belanja tersimpan untuk memudahkan Anda melanjutkan percakapan.` |
| `Loket` (order stat) | `Siap` |
| `Aktif` (order stat) | `Diproses` |

Also removed internal reservation/locking explanations from the order detail, preparation, ready, pickup-guard and payment-recovery copy, while preserving the operational meaning. Business rules, fixtures and data values were not changed.

## 4. Verification

- **Tab indicator scan:** 56 active tabs, **0 clipped** after the fix.
- **Copy scan:** `Snapshot`, `Stock Ledger`, `Ledger`, `Terkunci Atomik`, `Checkout`, `Approval`, `slug` → **0** in both product pages. `KSU-ANG` remains only as a legitimate member-number prefix.
- **Text edits:** 144 layers changed with **0 font-load or write errors**; only Figtree and IBM Plex Mono were used.
- **Visual review:** 1440×900, 1280×800, 1024×768, 768×1024, 390×844 and 360×800 frames inspected, including POS terminal/mobile, CRM directory, order queue/detail, stock ledger, reports, supplier, customer cart, member portal, privacy and mobile checkout.
- **Foundations page:** palette section `2:1121` is fully visible after the scratch-layer move; component section `6:16357` is no longer covered.
- **Lint:** the previous 15 critical non-text-contrast findings are unchanged. They come from the intentional hairline system (`#DDE1E7` borders, `#D4D4D4` controls) against white/`#F6F7F9`. They were **not** changed in this pass because darkening the boundary would alter the established visual language and diverge from the implemented frontend. This remains an accessibility review item, not a resolved claim.

### Evidence

- Before: `01-ui-ux/figma-polish-evidence/before/` (6 PNGs)
- After: `01-ui-ux/figma-polish-evidence/after/` (13 PNGs, including `2-1121-01-Palet-Warna-Token-Semantik.png`)
- The foundations page had no saved before PNG; the overlap was observed in the live Figma capture before the move.

## 5. Residual issues (not changed)

1. **Hairline border contrast** (`#DDE1E7`, `#D4D4D4`) remains below WCAG 1.4.11 3:1 for some input/button boundaries. Do not change globally without a design-system decision and frontend parity update.
2. **11 px labels** are still used for dense eyebrows, sidebar group labels and badges. Many have no text style (3,848 text nodes file-wide), so handoff still relies on local values. A future typography-token pass should add a deliberate `Label/Eyebrow` style rather than mass-converting sizes.
3. **Scrim colors** are split between `#0F1729` and `#171A20` in older overlays. The visual difference is small; standardising needs an overlay token decision.
3a. **Layer/screen IDs** still use historical names such as `UI-IN-08 / Stock Ledger (Buku Mutasi Read-Only)` and `Stock Ledger` in the screen registry. They are identifiers, not UI copy; renaming them would break handoff and prototype references, so only the visible labels changed.
4. **Landing/marketing pages** were not reviewed or changed (per request). The scratch section only relocates unused leftovers; no marketing frame content was edited.
5. **Static review only.** No prototype playback, browser accessibility tree, screen reader, or runtime performance test was performed in this batch.
6. **Historical RC 1.1** was not available for comparison; this report does not claim historical pixel parity.

## 6. Rollback

Figma's version history / undo is the rollback path. No Git files were changed. If the scratch section is not wanted, its eight children can be moved back or hidden independently; no product frame depends on them.

## 7. Next action

Review this report and the before/after evidence. Do not auto-advance G1/G2 or start backend work. Remaining design decisions (contrast, 11 px text style, overlay token) need explicit product/design approval before another pass.