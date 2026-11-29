# Frontend performance and architecture continuation

Date: 2026-11-29  
Scope: Stage 02 frontend continuation, mock frontend only. This report covers route chunking, bundle and runtime measurements, coverage, and source architecture review. It does not assess or implement the pending customer authentication/checkout contract.

## Route loading change

The app entry previously statically imported `PlatformPage` and `WorkspacePage` from `WorkspacePages.tsx`; that module in turn loaded the platform shell at startup. I changed the app route entries to React lazy imports and placed the route tree beneath a loading status fallback. I also lazy-loaded `PlatformShell` and retained the existing access checks, route paths, focus-on-navigation effect, and workspace feature boundaries. The existing workspace loading panel remains the fallback for feature screen chunks.

The measured production-equivalent mock-preview builds show the largest entry chunk moving from **729.92 kB minified / 230.34 kB gzip** at baseline to **659.34 kB / 209.32 kB gzip** after both changes: **70.58 kB less minified and 21.02 kB less gzip (about 9.7% of baseline entry gzip)**. The main entry remains above Vite's 500 kB warning threshold. Platform shell now loads in a separate **22.21 kB / 6.40 kB gzip** chunk; `WorkspacePages` is **41.55 kB / 13.80 kB gzip**. The improvement is real, but this focused change does not eliminate the large entry chunk.

Other emitted feature chunks from the same optimized build included PlatformScreens **160.91/35.19 kB gzip**, POS **73.43/17.17**, CRM **53.89/13.05**, Inventory **44.31/8.85**, and CustomerWorkspace **43.38/11.07**. Their screen components are already route-lazy from `WorkspacePages`; no additional split was introduced.

## Runtime method and result

Reproducible local method:

1. Build `frontend` in `mock-preview` mode and serve that `dist` directory with Vite preview on loopback port 4189.
2. From `frontend`, run the Playwright script below against a new browser context, at 1440×900 with reduced motion. Browser launch is headless. The first navigation is cold within that context; then navigate to the customer chat deep link in the same context to measure a warmed browser cache. `PerformanceObserver` captures LCP and long tasks; Navigation Timing, Paint Timing, and Resource Timing provide the remaining values.
3. Record browser and Node versions. Repeat from a clean browser context when comparing another build; do not compare against a preview serving a different `dist` tree.

```js
import { chromium } from 'playwright'
const browser = await chromium.launch({ headless: true })
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
const page = await context.newPage()
await page.addInitScript(() => {
  window.__lcp = null
  window.__longtasks = []
  new PerformanceObserver(list => { for (const e of list.getEntries()) window.__lcp = e.startTime })
    .observe({ type: 'largest-contentful-paint', buffered: true })
  new PerformanceObserver(list => window.__longtasks.push(...list.getEntries().map(e => e.duration)))
    .observe({ type: 'longtask', buffered: true })
})
await page.goto('http://127.0.0.1:4189/', { waitUntil: 'load' })
await page.waitForTimeout(700)
const cold = await page.evaluate(() => {
  const n = performance.getEntriesByType('navigation')[0]
  return {
    path: location.pathname,
    navigation: { responseStart: n.responseStart, domInteractive: n.domInteractive,
      domContentLoaded: n.domContentLoadedEventEnd, load: n.loadEventEnd },
    fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
    lcp: window.__lcp,
    js: performance.getEntriesByType('resource').filter(e => e.name.includes('.js')
      ).map(e => ({ file: e.name.split('/').at(-1), encodedBodySize: e.encodedBodySize,
        transferSize: e.transferSize })),
    longTasks: window.__longtasks,
  }
})
console.log('cold', JSON.stringify(cold))
await page.goto('http://127.0.0.1:4189/s/harapan-pusat/chat', { waitUntil: 'load' })
await page.getByText(/Tulis daftar belanja/).waitFor()
await page.waitForTimeout(400)
const warm = await page.evaluate(() => {
  const n = performance.getEntriesByType('navigation')[0]
  return {
    path: location.pathname,
    navigation: { responseStart: n.responseStart, domInteractive: n.domInteractive,
      domContentLoaded: n.domContentLoadedEventEnd, load: n.loadEventEnd },
    fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
    lcp: window.__lcp,
    js: performance.getEntriesByType('resource').filter(e => e.name.includes('.js')
      ).map(e => ({ file: e.name.split('/').at(-1), encodedBodySize: e.encodedBodySize,
        transferSize: e.transferSize })),
    longTasks: window.__longtasks,
  }
})
console.log('warm', JSON.stringify(warm))
await browser.close()
```

Observed environment: Node **v26.13.0**, Playwright **1.65.1**, `browser.version()` **159.0.8154.6** (headless Chromium), Vite preview on local loopback port **4189**, viewport **1440×900**, `prefers-reduced-motion: reduce`.

| Sample | responseStart | DOM interactive | DOMContentLoaded | load | FCP | LCP | JS resources |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Cold customer landing `/` (redirects to `/s/harapan-pusat`) | 8.7 ms | 36.7 ms | 107.6 ms | 108.0 ms | 144 ms | 480 ms | 8 JS resources, 223,185 bytes encoded (see raw sizes below) |
| Warm-cache chat deep-link `/s/harapan-pusat/chat` in same context | 1.4 ms | 7.8 ms | 13.5 ms | 13.7 ms | 28 ms | 372 ms | 7 JS resources, all reported from memory/disk cache (`encodedBodySize=0`, `transferSize=300` each) |

Cold resource `encodedBodySize` values in bytes: entry 207,506; CustomerWorkspace 11,066; arrow-right 194; plus 271; shopping-cart 805; ui-l 1,270; useModalFocus 1,073; Tooltip 1,000. Sum **223,185 bytes encoded**; summed reported `transferSize` **225,585 bytes**. The preview server’s headers lead to same-origin `transferSize` being a local synthetic measure; they are not production wire totals.

The browser produced no long-task entries in these samples. Cold LCP is a single navigation sample. Warm sample LCP includes the in-context deep-link reload and is not a SPA route-transition metric. These are synthetic localhost observations from one run, not field data, production Web Vitals, or a statistical benchmark. They do not measure mobile CPU/network conditions. Repeat with the same build, browser, viewport, route and cache protocol for comparisons.

## Tests and coverage

The existing architecture boundary suite passed **6/6** tests. Before restoring dependencies, the mock frontend unit suite with the matching ephemeral V8 provider passed **30 files / 181 tests**. Coverage totals were:

| Metric | Result |
| --- | ---: |
| Statements | 78.69% (3,804 / 4,834) |
| Branches | 71.90% (3,071 / 4,271) |
| Functions | 77.90% (1,470 / 1,887) |
| Lines | 82.78% (3,242 / 3,916) |

`@vitest/coverage-v8@5.1.2` was installed ephemerally with `npm install --no-save --package-lock=false --ignore-scripts`; it was not added to `package.json` or lockfile. The node modules directory is being restored with `npm ci`. Coverage is the current mock-frontend suite measurement, not a coverage target or proof of completeness.

Meaningful lower-coverage areas in the report include `WorkspacePages.tsx` (44.17% statements), `navigation.ts` (46.15%), `CustomerWorkspace.tsx` (36.75%), `CustomerAccountScreens` (45.61%), `application/mock/pos.ts` (38.88%), `pos/ReturnReviewScreen.tsx` (0%), `inventory/StocktakesList.tsx` (0%), and product categories (36.58%). Several involve unmounted, policy-locked, or separately selectable screens. Do not unlock those paths merely to raise coverage; focused permission and intended-flow tests should address them when those product decisions are authorized.

## Architecture review

- `tsc --noEmit` and ESLint's unused-local/unused-parameter checks are the current unused-code safeguards. No dedicated dead-code/cycle-analysis package such as Knip, Madge, or dependency-cruiser is installed; none was added. Existing `src/architecture/boundaries.test.ts` enforces domain/presentation separation, feature import constraints, fixture/mock boundaries, and runtime cycle checks (6 passing tests).
- No safe duplicated shared component was established from this targeted review. Shared primitives remain under `src/design`; existing shared feature UI remains in `src/features/ui.tsx`. Feature-local screens and contracts are not interchangeable just because visual patterns recur.
- Files over 500 lines reviewed: `PlatformShell.tsx` (811), `Organizations.tsx` (689), `Access.tsx` (563), and `raut-icons.ts` (543). The first three have substantial page/shell composition responsibilities; the icon catalogue is a declarative asset list. No extraction was justified by this performance task, and no incidental refactor was made. These remain maintainability review points.
- The main entry still exceeds 500 kB minified. Splitting the platform workspace entry meaningfully reduces customer initial JS but does not resolve that warning; deeper dependency-level splitting should be separately justified against shared route use and regression evidence.

## Changed files and verification status

- `frontend/src/App.tsx`: lazy-load platform and staff workspace route entry modules; truthful loading status remains around route resolution.
- `frontend/src/app/WorkspacePages.tsx`: lazy-load platform shell while preserving route/session/role gating and feature chunks.
- `02-frontend/performance-architecture-continuation.md`: this evidence and architecture review.

After restoring dependencies with `npm ci` (340 packages; no manifest/lock changes), `npm run typecheck`, `npm run lint`, and the `npm run build` mock-preview guard all passed. The build still reports the 500 kB entry warning described above. The coordinating agent owns final frozen integrated verification after parallel feature work is merged.
