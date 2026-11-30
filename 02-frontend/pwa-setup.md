# PWA setup — mock preview stage — 30 November 2026

Installable PWA shell untuk `frontend/` dalam build `mock-preview` (stage guard tetap berlaku: build di luar `mock-preview` ditolak). Ini menambah installability dan offline shell; bukan jaminan berperforma di lapangan, bukan parity historis RC 1.1, dan bukan pengganti HTTPS production.

## Instalasi & keputusan

| Lapisan | Keputusan |
|---|---|
| Plugin | `vite-plugin-pwa ^2.0.0` + `workbox-build ^7.4.1` sebagai devDependency. Dipakai di `frontend/vite.config.ts` hanya saat `command === 'build' && mode === 'mock-preview'`; dev/test tidak terpengaruh. |
| Strategi | `strategies: 'injectManifest'`, `registerType: 'prompt'`, `filename: 'sw.ts'` dari `src/`. GenerateSW ditolak (lihat catatan di bawah). |
| Manifest | Statis di `frontend/public/manifest.webmanifest` (plugin `manifest: false`): `name/short_name: "Ritel POS"`, `start_url: "/s/harapan-pusat"`, `scope: "/"`, `display: "standalone"`, `theme_color/background_color` dari token aksi `#3455EB` / kanvas `#F6F7F9`, ikon 192 any + 512 any + 512 maskable. |
| Ikon | Sumber `frontend/public/icons/pwa-icon-source.svg` (aksen `#3455EB`, glif toko bergaris putih). PNG digenerate via sharp; maskable di-pad ke safe zone 80%. |
| Head | `frontend/index.html`: `theme-color`, `description`, `manifest`, `icon` SVG/PNG, `apple-touch-icon`. |
| Registrasi | `frontend/src/main.tsx` lazy `import('./pwa')` hanya di PROD; `frontend/src/pwa.ts` memakai `virtual:pwa-register` dengan `onNeedRefresh` → banner `--rp-*` (`frontend/src/pwa.css`) + salinan terpusat `commonCopy.pwa` di `frontend/src/copy/common.ts`. Build/dev/test lain tidak mengirim banner. |
| Luring | `frontend/public/offline.html` satu file mandiri, dahil precache. Navigasi deep `/s/.../catalog` saat luring disajikan dari `index.html` precache, bukan 404. |

## Strategi cache & keamanan (stage ini)

`frontend/src/sw.ts`:

- `cleanupOutdatedCaches` + `precacheAndRoute(self.__WB_MANIFEST)` — membatasi ke 68 entri build (`2.303,58 KiB`), termasuk `offline.html`.
- `NavigationRoute` ke `/index.html` dengan denylist `[/api/, /.well-known/, /sw.js, /manifest.webmanifest]`.
- Runtime `CacheFirst` khusus `/storefront/*` (32 entri, 7 hari) — foto publik yang sudah ada di `frontend/public/storefront/`.
- `NetworkOnly` untuk `/api/*` — stage mock belum punya API.
- Manifest **sengaja tidak** di-precache (verifikasi: tidak ada `hasManifest` di cache precache). Ini disengaja agar `start_url`/ikon live tidak stale; SW tetap aktif untuk shell.

Catatan kejujuran: precache 68 entri hanya berisi aset JS/CSS/HTML/font; manifest, ikon PNG, dan ringkasan pengguna besar dibatasi 4 MiB (`maximumFileSizeToCacheInBytes`). File ikon PNG tetap dapat di-fetch saat online.

## Verifikasi

Dari `frontend/` terhadap `npm run preview` (4173):

- `npm run typecheck` / `npm run lint` — PASS.
- `npm test` — **40 file / 251 tes PASS** (termasuk guard tidak-ada-hardcode; copy PWA via `src/copy/`).
- `npm run build` — PASS, `PWA v2.0.0 mode injectManifest`, precache 68 entri, `dist/sw.js` generated.
- `npm run test:e2e` — **71/71 PASS** (68 + `pwa.spec.ts` 3 tes: installable manifest/ikon/SW, precache offline navigation, copy terpusat).
- Bukti hidup: SW `ready` + `active:true` di `http://127.0.0.1:4173/`; audit cache: 68 entri precache, `hasApi:false`, `hasOffline:true`, `hasManifest:false`; reload luring `/s/harapan-pusat` dan navigasi luring `/s/harapan-pusat/catalog` tetap render shell precache.
- Peringatan build lama (>500 kB main chunk) tidak berubah.

## Batasan yang masih berlaku

- Stage guard: build non-`mock-preview` masih ditolak.
- HTTPS + proxy/Vercel headers untuk `sw.js`/`manifest` belum dikonfigurasi di `frontend/vercel.json`; instalasi produksi memerlukan HTTPS domain + header cache `sw.js: no-cache`.
- Update lintas versi: banner pakai `role="status"` tanpa `aria-live` tambahan, fokus langsung ke tombol, dan tanpa animasi di `prefers-reduced-motion`.
- Dokumen ini adalah handoff setup PWA Stage 02, bukan perubahan gate. G1/G2–G4 tidak berubah.
