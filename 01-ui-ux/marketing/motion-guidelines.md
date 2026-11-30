# Dexotic Commerce — Motion & Interaction Guidelines

> **Source Board:** `FND-04 · Motion & Interaction Guidelines` (`88:88824`) · **Aligned with:** `frontend/src/design/motion.css`.

---

## 1. Core Motion Philosophy

Motion on the Dexotic Commerce marketing website is **quiet, purposeful, and interruptible**. It clarifies spatial hierarchy and interactive state changes without decorative spectacle.

- **Allowed Properties:** `transform` (`translateY`, `scale`) and `opacity` only (plus SVG `stroke` / `transform` on chevrons).
- **Disallowed Patterns:** Bounce/spring overshoot, ambient background loops, parallax scrolling, staggered multi-row list entrances, `transition: all`, or tweening layout dimensions (`width`, `height`, `top`, `left`).

---

## 2. Motion Token Table

| Interaction Purpose | Duration | Easing | Travel / Scale | Reduced Motion Fallback |
|---|---|---|---|---|
| Button & Link Hover / Press | `120ms` | `cubic-bezier(0.2, 0, 0, 1)` | `scale(0.99)` press, `opacity: 0.9` hover | `0.01ms`, `scale(1)` |
| Product Tabs, Chat Message & Cart Feedback | `160ms` | `cubic-bezier(0.2, 0, 0, 1)` | `translateY(4px)` + opacity fade | `0.01ms`, `translateY(0)` |
| Mega Menu, Mobile Drawer & FAQ Accordion | `200ms` enter / `120ms` exit | `cubic-bezier(0.2, 0, 0, 1)` / `cubic-bezier(0.4, 0, 1, 1)` | `translateY(4px)` (desktop overlay), `180deg` chevron | `0.01ms`, `translateY(0)` |
| Hero Product Stage Reveal | `260ms` | `cubic-bezier(0.2, 0, 0, 1)` | `translateY(8px)` → `0`, opacity `0` → `1` (once on mount) | Immediate settled state |
| Scroll-Based Storytelling Step Highlight | `200ms` | `cubic-bezier(0.2, 0, 0, 1)` | Active step indicator / opacity transition (no scroll-jacking) | Immediate step state change |

---

## 3. Interaction & Prototype Specifications

1. **Navigation & Mega Menu (`MKT-HM-01` ↔ `MKT-HM-02` / `MKT-HM-03`):** Clicking `Produk ▾` or `Solusi Industri ▾` opens the mega menu panel (`200ms` ease-out, `4px` vertical settle) with subtle backdrop dimming; `Escape` or outside click closes immediately and restores focus to the trigger.
2. **Interactive Product Tabs & 8-Step AI-to-POS Demo (`MKT-FLOW-01`..`STEP-08`):** Switching tabs or stepping through `01 Percakapan` → `08 Inventori & Pelaporan` transitions the preview stage (`DISSOLVE 200ms EASE_OUT` in Figma; opacity + `4px` settle in web) without locking rapid clicks.
3. **Shopping Chat & Cart Feedback (`MKT-HM-04`):** Simulated customer query → AI recommendation card → `"Masukkan ke Keranjang"` updates `Keranjang Bersama` badge and subtotal (`Rp 107.000`) immediately upon user action.
4. **Industry Solution Switching (`MKT-SOL-01..06`):** Tab/selector changes swap problem/workflow content cleanly while keeping `Mkt/StatusPill` maturity labels visibly anchored.
5. **FAQ Accordion (`Mkt/AccordionItem` `86:87791`):** Toggles answer visibility and rotates `+` / chevron smoothly without layout jitter on sibling items.
6. **Mobile Navigation Drawer (`MKT-RSP-HM-390` ↔ `MKT-RSP-HM-390-MENU`):** Opens from top/side with focus trap, closes on `Escape` or `Icon/close` (`>= 44×44px`), and restores focus to `Icon/menu`.
7. **Form Validation, Loading, Success & Error States (`MKT-CV-08`):** Submit button enters disabled/busy state (`Mengirim Permintaan...`) immediately on submit to prevent double submission; field errors appear inline adjacent to the invalid field; network errors preserve typed inputs in-memory/browser storage with a single-click retry.
8. **Accessibility (`prefers-reduced-motion: reduce`):** Removes all travel/scale transforms (`0px`, `scale(1)`) while preserving focus rings (`2px solid #3455EB`), disabled cursors, validation messages, and state indicators.
