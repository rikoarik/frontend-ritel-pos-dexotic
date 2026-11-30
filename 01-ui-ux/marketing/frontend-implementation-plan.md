# Dexotic Commerce — Marketing Website Frontend Implementation Plan

> **Important Gate Note:** This plan is for **post-review planning only**. Per project instructions, the marketing website frontend MUST NOT be implemented until the Figma design and handoff package are reviewed and approved, and existing `Ritel-POS-v0.6` application gates/code remain untouched.

---

## 1. Recommended Architecture & Separation

- **Isolate from Core App (`frontend/`):** Build the marketing site as a separate static/SSR-capable web project (e.g., `marketing/` or separate deployable route bundle) so marketing pages, SEO metadata, and editorial assets never bloat the `Ritel POS` POS/back-office Vite bundle (`659.34 kB` main chunk already flagged).
- **Shared Token Alignment:** Consume the exact semantic CSS custom properties from `Marketing Semantic` (`mkt/bg-canvas: #FFFFFF`, `mkt/accent: #3455EB`, `mkt/bg-dark: #0F141D`, `Satoshi` webfont + `IBM Plex Mono`) and `motion.css` reduced-motion tokens (`--rp-motion-*`).
- **Asset & Licensing Gate:** Before bundling any SVG icons or product photos publicly:
  1. Resolve commercial distribution license for **RAUT Tipis** (`2:98`) or substitute a commercially licensed `1.5px`-stroke icon set mapped 1:1.
  2. Verify licensing/source manifest for the 8 real SKU photos and export crisp `2x` WebP/PNG captures of the 20 application screens.

---

## 2. Phased Implementation Plan (Post-Approval)

### Phase M0 — Foundation, Tokens & Layout Shell
- Configure `Satoshi` (`400`, `500`, `700`) and `IBM Plex Mono` (`400`) font loading with `font-display: swap`.
- Implement CSS design tokens (`tokens.css`, `motion.css`) and responsive grid container (`1280px` max-width, `80/64/48/32/20/16px` responsive gutters).
- Build core shared components: `BrandLockup`, `Button`, `StatusPill`, `Header` (with keyboard-accessible Mega Menu + Mobile Drawer focus trap), `Footer`, `AccordionItem`, `InputField`, `DeviceFrame`.

### Phase M1 — Homepage (`/`)
- Implement all 12 editorial sections from `MKT-HM-01` (`88:89750`), including interactive product tab switcher (`03 · Actual Product Showcase`), interactive AI shopping preview (`04` / `MKT-HM-04`), and FAQ accordion.
- Verify responsive reflow across `1440`, `1280`, `1024`, `768`, `390`, and `360px` (`Band A`).

### Phase M2 — Product Pages & 8-Step Interactive Flow
- Build `/demo/alur-terhubung` (`MKT-FLOW-01` + `STEP-01..08`) as a client-side deterministic state machine linking Customer Chat → AI Recommendation → Shared Cart (`Rp 107.000`) → Order Confirmation (`AMB-4821`) → Store Prepare → Pickup → Cashier Settlement (`TRX-081-043`) → Ledger & Reporting.
- Build the 8 dedicated `/produk/*` pages (`MKT-PR-01..08`) sharing a reusable `ProductPageTemplate` with module-specific interactive previews and real app captures.

### Phase M3 — Industry Solutions & Conversion Pages
- Build the 6 `/solusi/*` pages (`MKT-SOL-01..06`) enforcing maturity pill rendering (`Tersedia Sekarang` vs `Terencana` vs `Segera Hadir`) from typed central config.
- Build `/demo` (`MKT-CV-01`), `/harga` (`MKT-CV-02` — tier structure without invented pricing), `/minta-demo` (`MKT-CV-03` + `MKT-CV-08` validation/loading/success/network-retry states), `/hubungi-kami` (`MKT-CV-04`), `/tentang` (`MKT-CV-05`), `/faq` (`MKT-CV-06`), and `/masuk` (`MKT-CV-07` role-separated portal selector).

### Phase M4 — Verification & Accessibility Gate
- Automated Playwright responsive + keyboard/focus-trap/reduced-motion suite across `1440`, `1280`, `1024`, `768`, `390`, and `360px`.
- Lighthouse/Core Web Vitals check, WCAG AA contrast audit (`>= 4.5:1`), zero horizontal overflow check, and real form submission endpoint integration.
