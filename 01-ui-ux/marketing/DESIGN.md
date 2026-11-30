# Dexotic Commerce — Marketing Website DESIGN.md

> **Status:** Design Review Candidate (Figma Stage) · **Parent Brand:** Dexotic Factory · **Product:** Dexotic Commerce  
> **Figma Location:** [`Ritel POS — UI/UX`](https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel-POS-UI-UX) (`e7EEYLU4Z3V6CxIwEXPoXw`), Page `0:1` (`x >= 7200`), Section `00 — Marketing Foundations` (`86:87602`).

---

## 1. Visual Direction & Brand Architecture

- **Parent Studio:** **Dexotic Factory** (`Brand=Factory` variants `86:87668` Light / `86:87674` Dark).
- **Flagship Product:** **Dexotic Commerce** (`Brand=Commerce` variants `86:87654` Light / `86:87661` Dark, locked with `by Dexotic Factory`).
- **Geometric Brand Mark:** Minimal `28×28px` rounded-square emblem (`radius: 7px`) pairing a primary architectural anchor (`#171A20` light / `#3455EB` dark) with interlocking square and circular commerce nodes representing synchronized storefront and store operations.
- **Editorial Tone:** High-restraint, product-driven, inspired by Linear, Stripe, and contemporary commerce infrastructure. Relies on crisp typographic contrast, generous whitespace, asymmetric feature compositions, and **real application screens** (`exportAsync` from Pages `2:2` and `2:3`) rather than decorative illustrations or generic SaaS templates.
- **Explicit Bans:** No neon/mesh gradients, no glassmorphism blur cards, no repetitive uniform bento grids, no fake customer logos/testimonials/metrics, no invented Rp pricing, and no presenting planned F&B/Fashion/Material/Service features as live today.

---

## 2. Color & Semantic Tokens (`Marketing Semantic` Collection `VariableCollectionId:86:87609`)

| Token Name | Variable ID | Hex | Scope / Role |
|---|---|---|---|
| `mkt/bg-canvas` | `VariableID:86:87610` | `#FFFFFF` | Primary editorial page canvas |
| `mkt/bg-subtle` | `VariableID:86:87611` | `#F6F7F9` | Alternating section surface |
| `mkt/bg-muted` | `VariableID:86:87612` | `#EDF0F5` | Product showcase stage & subtle containers |
| `mkt/bg-dark` | `VariableID:86:87613` | `#0F141D` | High-contrast Multi-outlet section & Footer |
| `mkt/bg-dark-elevated` | `VariableID:86:87614` | `#171E2B` | Elevated cards inside dark sections |
| `mkt/text-primary` | `VariableID:86:87615` | `#171A20` | Headlines & primary body ink |
| `mkt/text-secondary` | `VariableID:86:87616` | `#475264` | Lead paragraphs & card copy |
| `mkt/text-muted` | `VariableID:86:87617` | `#5B6472` | Captions, metadata & secondary labels |
| `mkt/text-inverse` | `VariableID:86:87618` | `#FFFFFF` | Text on dark or accent surfaces |
| `mkt/text-inverse-muted` | `VariableID:86:87619` | `#A8B2C2` | Secondary text on `#0F141D` |
| `mkt/accent` | `VariableID:86:87620` | `#3455EB` | Primary interactive brand cobalt |
| `mkt/accent-hover` | `VariableID:86:87621` | `#2845CE` | Primary hover & pressed state |
| `mkt/accent-soft` | `VariableID:86:87622` | `#EEF1FF` | Eyebrow pills & active tab highlights |
| `mkt/border` | `VariableID:86:87623` | `#DDE1E7` | Hairline 1px section/card borders |
| `mkt/border-dark` | `VariableID:86:87624` | `#273142` | Hairline borders inside dark sections |
| `mkt/status-available-bg` / `text` | `86:87625` / `86:87626` | `#DCFCE7` / `#166534` | `Tersedia Sekarang` maturity badge |
| `mkt/status-pilot-bg` / `text` | `86:87627` / `86:87628` | `#DBEAFE` / `#1D4ED8` | `Pilot Terarah` maturity badge |
| `mkt/status-planned-bg` / `text` | `86:87629` / `86:87630` | `#FEF3C7` / `#92400E` | `Terencana` maturity badge |
| `mkt/status-soon-bg` / `text` | `86:87631` / `86:87632` | `#EDF0F5` / `#475264` | `Segera Hadir` maturity badge |

---

## 3. Typography System (`Satoshi` + `IBM Plex Mono`)

| Style Name | Font & Weight | Size / Line Height | Letter Spacing | Usage |
|---|---|---|---|---|
| `Mkt/Display-XL` | Satoshi Bold | `56px / 62px` | `-2.5%` | Homepage Hero Headline (`1440px`/`1280px`) |
| `Mkt/Display-LG` | Satoshi Bold | `44px / 50px` | `-2.0%` | Product / Solution / Conversion Page Hero |
| `Mkt/Heading-H1` | Satoshi Bold | `36px / 42px` | `-1.8%` | Major section headline & Mobile Hero |
| `Mkt/Heading-H2` | Satoshi Bold | `28px / 34px` | `-1.2%` | Subsection title |
| `Mkt/Heading-H3` | Satoshi Medium | `22px / 28px` | `-0.5%` | Feature group heading |
| `Mkt/Heading-H4` | Satoshi Bold | `18px / 24px` | `0%` | Card title & FAQ question |
| `Mkt/Body-LG` | Satoshi Regular | `18px / 28px` | `0%` | Hero subtitle & editorial lead copy |
| `Mkt/Body-MD` | Satoshi Regular | `16px / 25px` | `0%` | Standard body & accordion answers |
| `Mkt/Body-SM` | Satoshi Regular | `14px / 20px` | `0%` | Card copy, nav descriptions, footer |
| `Mkt/Label-Eyebrow` | Satoshi Bold | `12px / 16px` | `+6.0%` | Uppercase section eyebrows |
| `Mkt/Label-UI` | Satoshi Medium | `14px / 20px` | `0%` | Buttons, nav links, tab items |
| `Mkt/Caption` | Satoshi Regular | `12px / 18px` | `0%` | Footnotes, demo disclaimers |
| `Mkt/Mono-Code` | IBM Plex Mono Regular | `13px / 18px` | `0%` | Order/pickup codes (`AMB-4821`), SKUs, tabular IDR |

---

## 4. Layout, Radii & Iconography

- **Desktop Container:** `1440px` frame with `80px` side margins (`1280px` content grid, 12 columns, `24px` gutter).
- **Spacing Rhythm:** Vertical section padding `88px–112px` on desktop, `64px–80px` on tablet, `48px–56px` on mobile.
- **Border Radii:** `8px` buttons & inputs, `10px–12px` cards & browser frames, `16px` showcase stages, `999px` status pills.
- **Iconography:** **RAUT Tipis** (`1.5px` stroke, `24×24` source grid in `2:98`). Note: commercial licensing of RAUT Tipis and product photography hashes remains gated before public web deployment.

---

## 5. Framing Motif (Technical Crop Marks)

The only shipped decorative vector is the **crop corner** set. It is derived from production/print crop marks, not from an illustration: it frames a real product capture as a deliberate plate and gives the page a quiet technical rhythm without wallpaper, glow, or invented imagery.

- **Component:** `Mkt/Motif · CropCorner` (`126:33420`), variants `Corner=TL/TR/BR/BL`, `24×24`, `1px` stroke `#C9CFD9`, `22px` arms. Library frame `Mkt / Motifs` (`120:32902`).
- **Rule:** four corners per plate, offset `12px` outside the captured surface. Use only on floating product plates — currently the hero stage (`Motif/CropFrame Hero`, `122:33187`, `814×444` at `558/118`) and the showcase capture (`Motif/CropFrame Showcase`, `122:33196`, `824×496.5` at `68/168`). Maximum two plates per page.
- **Never:** place marks behind text, buttons, or cards; use them on section backgrounds or dark surfaces; repeat them as a pattern; or add decorative illustrations, small logo echoes, label-less diagrams, glow/gradient/beam borders, or animated shader backgrounds. ReactBits and 21st.dev references were reviewed and rejected for these reasons (see the QA report).
- **Plate caption:** one `Mkt/Caption` line (Satoshi Regular `12/18`, `#5B6472`) sits `24px` below the captured surface, aligned to the surface's left edge — `HeroStageCaption` (`123:33205`) at `570/574`. The caption describes the sample data, not the CTA.
- **Token note:** `#C9CFD9` is a technical-mark value (in the `#CBD5E1` POS-overlay family), not a semantic surface border. `mkt/border` (`#DDE1E7`) remains the hairline token for cards and section rules.
