# Dexotic Commerce — Responsive Design Specifications

> **Figma Section:** `05 — Responsive` (`86:87607`, Page `0:1`) · **16 Reference Frames** across 3 bands (Homepage, Product & Interactive Demo, Solutions & Conversion).

---

## 1. Breakpoint & Grid Matrix

| Viewport Tier | Width | Content Margin | Columns | Gutter | Max Content Width | Navigation Pattern |
|---|---|---|---|---|---|---|
| Desktop | `1440px` | `80px` | `12` | `24px` | `1280px` | Full inline bar + Mega Menu (`Produk ▾`, `Solusi Industri ▾`) |
| Compact Desktop | `1280px` | `64px` | `12` | `24px` | `1152px` | Full inline bar (`24px` item gap), tightened vertical rhythm |
| Tablet Landscape | `1024px` | `48px` | `8` | `20px` | `928px` | Compact nav bar (`Produk`, `Solusi`, `Demo`, `Harga`, `Masuk`, `Minta Demo`) |
| Tablet Portrait | `768px` | `32px` | `8` | `16px` | `704px` | Condensed header (`BrandLockup` + `Menu` trigger + primary CTA) |
| Mobile | `390px` | `20px` | `4` | `16px` | `350px` | `56px` sticky bar + full-height slide/overlay Drawer (`MKT-RSP-HM-390-MENU` `88:93787`) |
| Compact Mobile | `360px` | `16px` | `4` | `12px` | `328px` | `56px` sticky bar + drawer, single-column stacked cards & >= 44px touch targets |

---

## 2. Structural Adaptation Rules (Never Scale Desktop Down)

1. **Header & Navigation:**
   - `1440px` & `1280px`: Full inline nav + desktop Mega Menu (`MKT-HM-02`, `MKT-HM-03`).
   - `1024px`: Tighten nav spacing; keep all primary destinations accessible without wrapping.
   - `768px`, `390px`, `360px`: Collapse links into `Icon/menu` (`2:143`) with `>= 44×44px` hit target opening `MKT-RSP-HM-390-MENU` (`88:93787`), where `Produk` expands inline and `Minta Demo` + `Masuk Pelanggan / Staf` pin cleanly to the bottom action bar.
2. **Hero & Product Stage:**
   - `1440px` / `1280px`: Display XL (`56px/62px` → `48px/54px`), layered dual-window AI Chat + POS Terminal stage.
   - `1024px` / `768px`: Single dominant desktop capture with side/bottom summary callout so UI labels stay legible.
   - `390px` / `360px`: Stack headline (`32px–36px`), full-width primary CTA (`48px` height), and switch Hero product preview to `mobile_chat` (`83dd...`) / compact card mockups instead of miniaturizing `1440px` tables.
3. **Interactive 8-Step AI-to-POS Demo:**
   - Desktop (`1440px`/`1280px`): Horizontal 8-step stepper bar + 2-column stage (`BrowserWindow` + `State Inspector`).
   - Tablet (`1024px`/`768px`): Scrollable horizontal step pills (`2-row` or horizontal pill track) + stacked inspector below screenshot.
   - Mobile (`390px`/`360px`): Active step pill badge (`Langkah 03/08`), concise vertical inspector card, and Prev/Next step controls (`>= 44px`).
4. **Solution Capability Tables & Conversion Forms:**
   - Desktop split forms (`MKT-CV-03`) collapse from 2-column (`onboarding steps | form`) to single-column (`form first` or concise 3-bullet summary above form) at `<= 768px`.
   - Capability matrices (`MKT-SOL-01`) convert from 3-column tables into stacked capability cards preserving the `Mkt/StatusPill` badge (`Tersedia Sekarang` / `Terencana` / `Segera Hadir`) on every item.
   - Footer collapses from 4 link columns (`1440px`) → 2×2 grid (`768px`) → single vertical accordion/list (`390px`/`360px`).

---

## 3. Verified Responsive Figma Frame Inventory (`05 — Responsive` `86:87607`)

| Band | `1280px` | `1024px` | `768px` | `390px` | `390px Menu` | `360px` |
|---|---|---|---|---|---|---|
| **Band A · Homepage** | `88:93176` | `88:93239` | `88:93311` | `88:93711` | `88:93787` | `88:93830` |
| **Band B · Product & Demo** | `88:96363` | `88:96507` | `88:96651` | `88:96792` | — | `88:96933` |
| **Band C · Solutions & Demo Form** | `88:95335` | `88:95451` | `88:95567` | `88:95673` | — | `88:95768` |
