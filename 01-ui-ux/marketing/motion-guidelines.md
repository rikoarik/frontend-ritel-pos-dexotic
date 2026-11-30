# Dexotic Commerce — Motion & Interaction Guidelines

> **Source Board:** `FND-04 · Motion & Interaction Guidelines` (`88:88824`) · **Aligned with:** `frontend/src/design/motion.css`.

> **Scope:** marketing landing. The tables below describe design guidance and target behavior. The landing hero uses the shared motion tokens. Other patterns in this document are design guidance and require individual implementation review. Product UI continues to use its own shared motion tokens.

---

## 1. Core Motion Philosophy

Motion on the Dexotic Commerce marketing website is **quiet, purposeful, and interruptible**. It clarifies spatial hierarchy and interactive state changes without decorative spectacle.

- **Allowed Properties:** `transform` (`translateY`, `scale`) and `opacity` only (plus SVG `stroke` / `transform` on chevrons).
- **Disallowed Patterns:** Bounce/spring overshoot, ambient background loops, parallax scrolling, staggered multi-row list entrances, `transition: all`, or tweening layout dimensions (`width`, `height`, `top`, `left`).

### Principles

1. **Guide attention:** use motion to reveal a section or clarify a change in state.
2. **Respond immediately:** input, focus, and feedback remain available without waiting for motion.
3. **Keep a consistent rhythm:** the same interaction uses the same timing and easing token.
4. **Respect preferences:** reduced motion removes travel and scale while preserving meaning.

---

## 2. Motion Token Table

The shared implementation defines `--rp-motion-fast` (120 ms), `--rp-motion-standard` (160 ms), `--rp-motion-enter` (200 ms), and `--rp-motion-exit` (120 ms). The hero reveal uses `--rp-motion-hero` (260 ms).

| Easing token | Curve | Intended use |
|---|---|---|
| `--rp-motion-ease` | `cubic-bezier(.2, 0, 0, 1)` | Within-view changes and entrances |
| `--rp-motion-ease-exit` | `cubic-bezier(.4, 0, 1, 1)` | Exits |

The landing hero uses the shared CSS easing curve.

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

## 4. Motion library

| Pattern | Duration and easing | Guidance |
|---|---|---|
| Hover and press | `--rp-motion-fast` + `--rp-motion-ease` | Subtle feedback. Press scale is `0.99`; preserve the hit area. |
| Content state change | `--rp-motion-standard` + `--rp-motion-ease` | Fade the changed content while keeping labels available. |
| Menu or disclosure entrance | `--rp-motion-enter` + `--rp-motion-ease` | At most `--rp-motion-distance` of travel, with opacity. |
| Menu or disclosure exit | `--rp-motion-exit` + `--rp-motion-ease-exit` | Short fade; do not delay closing or focus restoration. |
| Hero visual | `--rp-motion-hero` + `--rp-motion-ease` | One restrained entrance with up to 8 px vertical travel. |

Motion is optional for a static section and must not hide content while waiting for scroll.

## 5. Logo

The existing logo is static. A future brand reveal may use a single opacity fade with `--rp-motion-enter` and `--rp-motion-ease` at a deliberate brand moment. Keep the mark's proportions and approved colors. Do not stretch, rotate, or animate every appearance. This is guidance for a future design, not an implemented animation.

## 6. Feedback and accessibility

- **Loading:** show a skeleton only while content is actually loading. Use a spinner for an indeterminate operation and a progress indicator when progress is known.
- **Success and error:** show the result after the operation returns, with a clear text label or icon. Preserve input and provide recovery for errors.
- **Focus:** show focus immediately and keep it visible throughout transitions. Do not make keyboard access depend on an animation ending.
- **Reduced motion:** respond to preference changes while the page is open. Remove travel and scale, stop decorative motion, and present the settled state immediately.
- **Photosensitivity:** avoid flashing and full-screen strobing. Keep content and controls readable with sufficient contrast.

## 7. Examples

| Use | Avoid |
|---|---|
| Open a menu with `--rp-motion-enter` and restore focus when it closes. | Delay focus restoration until an exit animation finishes. |
| Show validation text immediately beside the field. | Communicate an error using only color or a shake. |
| Settle a hero image once with a short entrance. | Use parallax or continuous movement behind content. |
| Apply the reduced-motion state as soon as the preference changes. | Leave off-screen content hidden or preserve transform travel. |
