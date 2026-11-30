# Dexotic Commerce — Design QA & Handoff Report

> **Date:** 29 November 2026 · **Latest pass:** 30 November 2026 · **Status:** **READY FOR REVIEW — STOP FOR USER APPROVAL**  
> **Figma File:** [`Ritel POS — UI/UX`](https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel-POS-UI-UX) (`e7EEYLU4Z3V6CxIwEXPoXw`)  
> **Non-Regression Guarantee:** Zero modifications were made to existing `Ritel POS` foundations (`0:1`, `x: 0..5960`), `01 Platform Admin` (`2:2`), `02 Staff Admin` (`2:3`), saved Release Candidate versions (`RC 1.0` / `RC 1.1`), `frontend/`, `03-backend/`, or `delivery-gates.md`.

---

## 1. Figma Structure & Prototype Links

- **Canvas Placement (`Page 0:1`):** Due to the Figma Starter 3-page limit (`figma.createPage` returns Starter 3-page error) and per explicit user direction (`di page 00`), all 7 marketing sections were built cleanly at `x >= 7200` on `0:1` (`overlapDetected: false` verified live).
- **Marketing Sections (`Page 0:1`):**
  - `00 — Marketing Foundations`: `86:87602` (5 boards)
  - `01 — Homepage`: `86:87603` (4 frames)
  - `02 — Product Pages`: `86:87604` (17 frames)
  - `03 — Industry Solutions`: `86:87605` (6 frames)
  - `04 — Demo & Conversion`: `86:87606` (8 frames)
  - `05 — Responsive`: `86:87607` (16 frames)
  - `06 — Prototype & Handoff`: `86:87608` (3 boards)
- **Interactive Prototype Coverage (`261` live `ON_CLICK` reactions + `3` Flow Starting Points on `0:1`):**
  - `MKT Flow 01 · Homepage (1440px)` → `88:89750` ([Open in Figma](https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel-POS-UI-UX?node-id=88-89750))
  - `MKT Flow 02 · Interactive 8-Step AI-to-POS Demo` → `88:88918` ([Open in Figma](https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel-POS-UI-UX?node-id=88-88918))
  - `MKT Flow 03 · Mobile Experience (390px)` → `88:93711` ([Open in Figma](https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel-POS-UI-UX?node-id=88-93711))

---

## 2. Visual QA Inspection Summary

Screenshots were captured via `figma_capture_screenshot` across Core Shared Components (`86:87652`), Foundations (`FND-01..04`), Homepage (`02 · Editorial Hero`, `MKT-HM-01..04`), Mega Menus, `MKT-FLOW-01`, `MKT-PR-01..08`, `MKT-SOL-01..03`, `MKT-CV-01..08`, `06 — Prototype & Handoff` (`86:87608`), and Responsive Bands A, B, and C (`1280`, `1024`, `768`, `390`, `390-MENU`, `360`).

### Defects Found & Fixed During Visual QA
1. **Core Components (`86:87652`):** Added mid-slate preview backdrops behind `Mkt/BrandLockup` and `Mkt/Button` sets so `Dark`/`Inverse` variants are legible on the foundation sheet; fixed `Mkt/Button` set `AUTO` height and increased `Mkt/InputField` error variant spacing.
2. **Homepage Hero (`88:89770`):** `Lihat Demo Interaktif` secondary button text sat too tight against left/right edges; restored `primaryAxisSizingMode = 'AUTO'` with `22px` horizontal padding and re-verified via screenshot (`1440×1228`).
3. **Homepage Mega Menus & FAQ (`MKT-HM-02/03`, `10 · FAQ`, `MKT-RSP-HM-390`):** Fixed auto-layout height locks after `.resize()`, preserved `−` open glyph in FAQ accordion, and wrapped mobile FAQ questions cleanly.
4. **Product & Flow Screenshots (`MKT-FLOW-01`, `MKT-PR-01..08`):** Exported missing `inventory_ledger` (`4cab13ea...`) and `mobile_catalog` (`7ae223a7...`) hashes directly from live `2:3` frames without touching `2:3`; updated browser preview containers to `FILL` + `FIT` image scale and `WRAP` capability chips.
5. **Conversion & Responsive Band C (`MKT-CV-01`, `MKT-RSP-CV-*`):** Tightened `MKT-CV-01` bottom spacing to eliminate CTA clipping and enabled `layoutGrow = 1` on adapted responsive forms so surfaces meet `#0F141D` footers cleanly.
6. **Apple Design Polish Pass (`29 Nov 2026`):**
   - **Accessibility & Touch Targets:** Upgraded all tablet/mobile menu buttons across `MKT-RSP-HM-768/390/360` and `MKT-RSP-PR-768/390/360` (`88:93323`, `88:93720`, `88:93839`, `88:96663`, `88:96802`, `88:96943`) to `44×44px` minimum; raised all `390px`/`360px` micro-text to `>= 11px`; increased `MKT-CV-08` `LoadingButton` (`88:93668`) contrast to `#2B45CE` on `#E8EEFD` (`~7.5:1`) and cleared accidental white icon backgrounds.
   - **Editorial Craft & Hierarchy:** Removed the generic sparkle icon from the platform-wide Hero eyebrow (`88:89772`) so sparkles remain dedicated to AI Commerce; sharpened Hero POS browser overlay border (`#CBD5E1`) and shadow separation (`88:89796`); moved mobile showcase phone speaker slots above the top bar (`88:90791`, `88:90797`, `88:90803`) to avoid overlapping `Toko Harapan Pusat`; added `StatusPill` tags (`Tersedia Sekarang`, `Pilot Terarah`) to the POS & AI featured module cards (`88:90097`, `88:90114`), top-right `Simulasikan alur 8 langkah →` action to Workflow (`88:90040`), `Lihat alur Ritel & Grosir →` to `07 · Industry Solutions` (`88:90181`), `Lihat semua pertanyaan (FAQ) →` to `10 · FAQ` (`88:90809`), and compact dark `MobileFooter` blocks to `MKT-RSP-HM-390` (`88:93711`) and `MKT-RSP-HM-360` (`88:93830`).
   - **Copy, Fixture & Maturity Alignment:** Synchronized all AI demo previews (`FND-04`, `MKT-HM-01`, `MKT-HM-04`, `MKT-RSP-HM-*`) to the canonical fixture prices and stock (`Beras 5 kg` `Rp 72.000 · 1 sak`, `Minyak 1 L` `Rp 17.500 · 2 btl`, `Stok jual: 42 btl`, total `Rp 107.000`), translated `CAPABILITY READY` → `KAPABILITAS AKTIF SEKARANG`, updated `Mkt/Footer` (`86:87759`, `86:87760`) to `Food & Beverage (Segera Hadir)` and `Grosir & Distribusi (Terencana)`, unified `.dexotic.commerce` URLs to `.dexotic.id`, differentiated `MKT-CV-02` pricing button labels, and muted the focused placeholder text (`Mis. Budi Santoso`) in `MKT-CV-03` and mobile conversion forms.

---

## 3. Compliance Verification

- **Editorial & Anti-Slop:** Strong Satoshi hierarchy, intentional whitespace, asymmetric feature layouts, real app captures (`20` screens exported from `2:2`/`2:3`) + real SKU photography (`Beras`, `Minyak 1L`, `Kecap`, `Telur`). Zero neon gradients, zero repetitive bento grids, zero glassmorphism.
- **Truthfulness & Scope:** Zero fake logos, testimonials, statistics, or invented Rp pricing (`MKT-CV-02` presents tier packaging structure only). Planned sectors (`F&B`, `Fashion`, `Material`, `Usaha Jasa`) and `Terencana` extensions (`Grosir & Distribusi`) are explicitly labeled with `Mkt/StatusPill`.

---

## 4. Landing Page Polish & Technical Motif Pass (30 November 2026)

**Scope.** `MKT-HM-01` (`88:89750`), `MKT-HM-02/03/04` (`88:91814`, `88:91910`, `88:91985`), and Band A `390/360` (`88:93711`, `88:93830`) only. Application pages, RC versions, and the protected `2:2`/`2:3` pages were not touched. Pre-polish snapshot: **“Pre-polish Landing Page — 30 Nov 2026”** (`2427508325951239262`).

**Composition & copy fixes.**
- Hero `828 → 720`; H1 remains `Mkt/Display-XL` 56/62/−2.5%; eyebrow `#3455EB`; product stage `790×419.7` at `570/130.2`; sample-data caption moved out of the CTA stack to the plate baseline (`123:33205`, `570/574`) so it annotates the capture instead of competing with the buttons.
- Action labels unified: `Minta Demo` / `Lihat Demo Interaktif` (hero, closing CTA, mega-menu promo). Closing CTA band set to `mkt/bg-muted` `#EDF0F5`; dark-section muted copy set to `#A8B2C2` (`88:90226/90243/90246/90249`).
- Mobile `390/360`: `MobileCTA` (`111:32877` + clone `117:32892`) and the 44px “Lihat semua pertanyaan (FAQ) →” row added; industry card corrected from “POS, AI Commerce … siap pakai” to “POS, etalase publik, dan stok tunggal siap pakai. AI Commerce masih pilot terarah.” (`88:93762`, `88:93881`); `MobileFAQ` 390 changed `370 → 374` to remove a 4px clip risk.
- Responsive homepage bands `1280/1024/768` now hug content: `1640/1541/1807` (was `2400/2400/2500`), removing 693–859px empty tails. Mobile pages are `390 × 3168` and `360 × 3135`.

**Motif system.** `Mkt/Motif · CropCorner` (`126:33420`, variants `TL/TR/BR/BL`) — `24×24`, `1px` `#C9CFD9`, `22px` arms. Four corners, `12px` outside the surface, on two floating product plates only: hero (`122:33187`) and showcase (`122:33196`). No wallpaper, glow, or decorative illustration; full spec in `DESIGN.md` §5. An earlier 20px logo-node mark was removed after review because at that size it read as a stray checkbox/copy icon.

**Rejected references.** ReactBits `/c/backgrounds` is a catalogue of animated glow/particle/gradient shader backgrounds, and 21st.dev’s border category is dominated by gradient/glow/beam borders. Both conflict with DESIGN.md §1 (“no neon/mesh gradients”, “no decorative illustrations”) and the anti-slop no-reflexive-gradient rule. Only the structural idea — corner marks, hairlines, tile bands — was retained; no component was copied.

**Verification (numeric, current plugin state).** 302 visible text layers across homepage/390/360: **0 contrast failures** at WCAG AA thresholds by size/weight; **0** text-wider-than-parent overflows; **0** stray logo-node motifs. Hero plate gaps `12 / 12.16 / 12 / 12.31px`; stage `790×419.7`; caption `200×18`; showcase plate `824×496.5` at `68/168`; CTA row `372×48` (`156 + 200` buttons); mega backdrops `948` high with H1 56, caption, and crop frame present; mobile `3168/3135`; responsive `1640/1541/1807`.

**Limits.** The image channel in this run did not return readable renders to the agent, so visual judgement rests on exported PNGs handed to the reviewer; there is no independent visual review or pixel-parity claim. Crop marks are decorative non-text (≈1.5:1 on white) by design. Mobile marks were deliberately omitted because the 20px mobile margin cannot hold a 12px offset without touching the CTA row. The RYUX page-wide Figma audit gate line was not produced: its screen-level checks target the whole page and would mix pre-existing findings outside this batch.

**Open copy decision.** The live H1 is “Etalase, kasir, dan stok terhubung.” with the body “Layani pesanan dari etalase online, proses pengambilan di kasir, dan pantau stok tiap gerai.” `copy-guidelines.md` §1 and `sitemap.md` still carry the earlier “Bisnis berbeda. Satu platform.” line. The live frames were not changed; the product owner should confirm the canonical hero before frontend implementation.

---

## 5. Remaining Design & Product Decisions (Before Marketing Frontend Stage)

1. **Figma Plan / File Separation (Optional):** Currently hosted on Page `0:1` (`x >= 7200`) due to Starter 3-page limit. If upgraded to Figma Professional later, the 7 Sections (`86:87602`–`86:87608`) can be moved cleanly onto dedicated top-level pages (`00`..`06`).
2. **Commercial Asset Licensing:** Verify commercial web distribution rights for **RAUT Tipis** icons (`2:98`) and the 8 SKU product photos (or replace with licensed production brand assets) before deploying the public website.
3. **Domain & Auth URLs:** Confirm canonical marketing domain (e.g., `dexotic.id` / `commerce.dexotic.id`) and production URLs for `Pelanggan Etalase`, `Staf & Kasir`, and `Admin Platform` linked from `MKT-CV-07`.
4. **Commercial Pricing & Demo Lead Endpoint:** Finalize pilot commercial pricing policy (if/when ready to replace consultation-only tiers on `/harga`) and backend/CRM destination for `/minta-demo` submissions.

---

## 6. Documentation Deliverables Index

- [Marketing Sitemap](sitemap.md)
- [Marketing DESIGN.md](DESIGN.md)
- [Page & Component Registry](page-component-registry.md)
- [Content & Copywriting Guidelines](copy-guidelines.md)
- [Responsive Specifications](responsive-specifications.md)
- [Motion & Interaction Guidelines](motion-guidelines.md)
- [Frontend Implementation Plan](frontend-implementation-plan.md)
- [Design QA & Handoff Report](handoff-qa-report.md) *(this document)*
