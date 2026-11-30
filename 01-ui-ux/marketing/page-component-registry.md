# Dexotic Commerce — Marketing Page & Component Registry

> **Figma File:** [`Ritel POS — UI/UX`](https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel-POS-UI-UX) (`e7EEYLU4Z3V6CxIwEXPoXw`)  
> **Organization Rule:** Due to the Figma Starter 3-page limit, all 7 marketing website areas are organized as non-overlapping top-level `SECTION` containers on Page `0:1` (`x >= 7200`), keeping existing application foundations (`0:1`, `x: 0..5960`), `01 Platform Admin` (`2:2`), and `02 Staff Admin` (`2:3`) completely untouched.

---

## 1. Marketing Section Map (`Page 0:1`)

| # | Section Name | Figma Node ID | Canvas Origin `(x, y)` | Bounds `(w × h)` | Frame Count |
|---|---|---|---|---|---|
| 00 | `00 — Marketing Foundations` | `86:87602` | `(7200, 0)` | `6800 × 4600` | 5 |
| 01 | `01 — Homepage` | `86:87603` | `(7200, 5000)` | `5600 × 9800` | 4 |
| 02 | `02 — Product Pages` | `86:87604` | `(14400, 0)` | `14400 × 11200` | 17 |
| 03 | `03 — Industry Solutions` | `86:87605` | `(14400, 11800)` | `11200 × 5200` | 6 |
| 04 | `04 — Demo & Conversion` | `86:87606` | `(29400, 0)` | `13200 × 6400` | 8 |
| 05 | `05 — Responsive` | `86:87607` | `(29400, 7000)` | `13200 × 10000` | 16 |
| 06 | `06 — Prototype & Handoff` | `86:87608` | `(7200, 15200)` | `6800 × 2400` | 3 |
| **Total** | **7 Marketing Sections** | — | — | — | **59 Frames / Boards** |

---

## 2. Shared Component Inventory (`86:87652` inside `86:87602`)

| Component / Set | Node ID | Variants / Structure |
|---|---|---|
| `Mkt/BrandLockup` | `86:87680` | `Commerce/Light` (`86:87654`), `Commerce/Dark` (`86:87661`), `Factory/Light` (`86:87668`), `Factory/Dark` (`86:87674`) |
| `Mkt/Button` | `86:87701` | 10 variants: `Primary|Secondary|Ghost|Dark|Inverse` × `md (40px)|lg (48px)` (`86:87681`..`86:87699`) |
| `Mkt/StatusPill` | `86:87714` | `Available` (`86:87702`), `Pilot` (`86:87705`), `Planned` (`86:87708`), `ComingSoon` (`86:87711`) |
| `Mkt/Header` | `86:87715` | `1440×72` sticky header with `Mkt/BrandLockup`, 5 nav links, `Masuk`, `Minta Demo` |
| `Mkt/Footer` | `86:87734` | `1440×440` `#0F141D` footer with dark brand lockup, 4 nav columns, legal bar |
| `Mkt/AccordionItem` | `86:87791` | `State=Closed` (`86:87782`), `State=Open` (`86:87786`) |
| `Mkt/InputField` | `86:87809` | `State=Default` (`86:87792`), `Focus` (`86:87796`), `Error` (`86:87800`), `Disabled` (`86:87805`) |
| `Mkt/Motif · CropCorner` | `126:33420` | Component set: `Corner=TL` (`122:33177`), `TR` (`122:33180`), `BR` (`122:33183`), `BL` (`122:33186`); `24×24`, `1px` `#C9CFD9`, `22px` arms. Instanced only in the hero plate (`122:33187`) and showcase plate (`122:33196`). See `DESIGN.md` §5. |

---

## 3. Complete Frame & Board Registry

### Section `00 — Marketing Foundations` (`86:87602`)
- `Mkt / Core Shared Components`: `86:87652` (`1680 × 1460`)
- `FND-01 · Brand Identity & Dexotic Factory Architecture`: `87:88179` (`1440 × 1200`)
- `FND-02 · Satoshi Typography & Semantic Color Tokens`: `87:88282` (`1440 × 1200`)
- `FND-03 · Layout Grids, Breakpoints & RAUT Tipis Iconography`: `88:88657` (`1440 × 1200`)
- `FND-04 · Motion & Interaction Guidelines + Reusable Card/Badge Showcase`: `88:88824` (`2200 × 1200`)

### Section `01 — Homepage` (`86:87603`)
- `MKT-HM-01 · Homepage (1440px)`: `88:89750` (`1440 × 7150.5`, 12 sections including `02 · Editorial Hero` `88:89770`, `03 · Actual Product Showcase` `88:89806`, `04 · Interactive AI Shopping Demonstration` `88:89860`, `05 · Connected Commerce Workflow` `88:90040`, `06 · Product Ecosystem Overview` `88:90090`, `07 · Industry Solutions` `88:90175`, `08 · Multi-outlet Management` `88:90221`, `09 · Mobile Experience` `88:90784`, `10 · FAQ` `88:90808`, `11 · Conversion CTA` `88:91128`). Plate captions/motifs: `HeroStageCaption` `123:33205`, `Motif/CropFrame Hero` `122:33187`, `Motif/CropFrame Showcase` `122:33196`.
- `MKT-HM-02 · Homepage + Mega Menu Produk Open`: `88:91814` (`1440 × 1020`)
- `MKT-HM-03 · Homepage + Mega Menu Solusi Industri Open`: `88:91910` (`1440 × 1020`)
- `MKT-HM-04 · Homepage Interactive AI Chat Demo Active State`: `88:91985` (`1440 × 714`)

### Section `02 — Product Pages` (`86:87604`)
- `MKT-FLOW-01` Interactive Flow Hub: `88:88918` (`1440 × 1320`)
- `MKT-FLOW-STEP-01` Percakapan Pelanggan: `88:89031` (`1440 × 1100`)
- `MKT-FLOW-STEP-02` Rekomendasi Produk: `88:89113` (`1440 × 1100`)
- `MKT-FLOW-STEP-03` Keranjang Bersama: `88:89492` (`1440 × 1100`)
- `MKT-FLOW-STEP-04` Konfirmasi Pesanan (`AMB-4821`): `88:89912` (`1440 × 1100`)
- `MKT-FLOW-STEP-05` Persiapan Gerai: `88:91187` (`1440 × 1100`)
- `MKT-FLOW-STEP-06` Pickup & Serah Terima: `88:91268` (`1440 × 1100`)
- `MKT-FLOW-STEP-07` Pembayaran Kasir POS (`TRX-081-043`): `88:91348` (`1440 × 1100`)
- `MKT-FLOW-STEP-08` Inventori & Pelaporan: `88:91429` (`1440 × 1100`)
- `MKT-PR-01` Point of Sale: `88:92139` (`1440 × 3400`)
- `MKT-PR-02` AI Commerce: `88:92390` (`1440 × 3400`)
- `MKT-PR-03` Online Storefront: `88:94059` (`1440 × 3400`)
- `MKT-PR-04` Inventory Management: `88:94302` (`1440 × 3400`)
- `MKT-PR-05` CRM & Membership: `88:94834` (`1440 × 3400`)
- `MKT-PR-06` Supplier Management: `88:95084` (`1440 × 3400`)
- `MKT-PR-07` Reports & Analytics: `88:95863` (`1440 × 3400`)
- `MKT-PR-08` Multi-outlet Management: `88:96113` (`1440 × 3400`)

### Section `03 — Industry Solutions` (`86:87605`)
- `MKT-SOL-01 · Ritel & Grosir`: `87:87810` (`1440 × 3200`)
- `MKT-SOL-02 · Food & Beverage`: `87:88058` (`1440 × 3200`)
- `MKT-SOL-03 · Grosir & Distribusi`: `88:89205` (`1440 × 3200`)
- `MKT-SOL-04 · Fashion & Gaya Hidup`: `88:89453` (`1440 × 3200`)
- `MKT-SOL-05 · Material & Bangunan`: `88:90250` (`1440 × 3200`)
- `MKT-SOL-06 · Usaha Jasa`: `88:90517` (`1440 × 3200`)

### Section `04 — Demo & Conversion` (`86:87606`)
- `MKT-CV-01 · Demo Interaktif`: `88:91510` (`1440 × 2400`)
- `MKT-CV-02 · Struktur Paket`: `88:91680` (`1440 × 2200`)
- `MKT-CV-03 · Permintaan Demo`: `88:92634` (`1440 × 1800`)
- `MKT-CV-04 · Hubungi Kami`: `88:92765` (`1440 × 1600`)
- `MKT-CV-05 · Tentang Dexotic Factory`: `88:92889` (`1440 × 2200`)
- `MKT-CV-06 · Pusat FAQ`: `88:93032` (`1440 × 2000`)
- `MKT-CV-07 · Pintu Masuk Peran`: `88:93515` (`1440 × 1020`)
- `MKT-CV-08 · Status & Validasi Formulir`: `88:93623` (`1440 × 1400`)

### Section `05 — Responsive` (`86:87607`)
- **Band A (Homepage):** `MKT-RSP-HM-1280` (`88:93176`, `1280 × 1640`), `1024` (`88:93239`, `1024 × 1541`), `768` (`88:93311`, `768 × 1807`), `390` (`88:93711`, `390 × 3168`), `390-MENU` (`88:93787`), `360` (`88:93830`, `360 × 3135`). The three larger bands hug their stacked section content (`primaryAxisSizingMode = AUTO`); no empty tails.
- **Band B (Product & Demo):** `MKT-RSP-PR-1280` (`88:96363`), `1024` (`88:96507`), `768` (`88:96651`), `390` (`88:96792`), `360` (`88:96933`)
- **Band C (Solutions & Conversion):** `MKT-RSP-CV-1280` (`88:95335`), `1024` (`88:95451`), `768` (`88:95567`), `390` (`88:95673`), `360` (`88:95768`)

### Section `06 — Prototype & Handoff` (`86:87608`)
- `HND-01 · Marketing Sitemap & Prototype Architecture`: `88:97080` (`2040 × 1750`)
- `HND-02 · Page & Component Inventory Summary`: `88:97098` (`2040 × 1750`)
- `HND-03 · Visual QA, Motion & Remaining Decisions`: `88:97119` (`2040 × 1750`)
