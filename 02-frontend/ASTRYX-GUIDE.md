# Astryx — UI implementation & agent workflow

## Keputusan proyek

Astryx adalah design system utama untuk UI React dan sumber template back office. Nama brand final belum dipilih. Backend Go, scope MVP, aturan akses, transaksi tunai, pickup, dan stok tidak berubah. Astryx bukan backend, bukan generator yang menentukan requirement, dan bukan kewajiban mengubah layout kasir/customer. Semua desain mengikuti DESIGN.md, PRD.md dan implementation-plan.md.

Sumber resmi (diperiksa 27 November 2026):
- https://github.com/meta/astryx — React 19+, beta, MIT, paket core/theme/CLI.
- https://astryx.atmeta.com/docs/cli — perintah CLI dan referensi komponen.
- https://astryx.atmeta.com/docs/cli-skill-places — lokasi AGENTS.md dan project skills.
- https://github.com/meta/astryx/blob/main/packages/cli/README.md — detail command dan kompatibilitas.

## 1. Setup sebelum menulis UI

Di root frontend React 19+ (bukan folder backend Go), periksa package.json, lockfile, Node, bundler dan package manager. Node CLI menurut README upstream mendukung 22.13+; pastikan versi paket terpilih masih sesuai. Buat proyek React 19+ baru setelah G1. Pilih bundler dan package manager melalui ADR, lalu smoke test. Astryx masih beta: kunci versi core/CLI/theme yang telah diuji, simpan lockfile, jangan upgrade otomatis. Pertahankan notice MIT saat menggunakan kode/aset upstream.

Contoh npm setelah inisialisasi proyek frontend baru:

```bash
npm install @astryxdesign/core @astryxdesign/theme-neutral @stylexjs/stylex
npm install -D @astryxdesign/cli
npx @astryxdesign/cli init --to skills
```

`init --to skills` menulis skill proyek resmi ke `.agents/skills/astryx-project/SKILL.md` dan salinan untuk Claude di `.claude/skills/astryx-project`. Alternatif setup default: `npx @astryxdesign/cli init` untuk blok panduan AGENTS.md. Pilih satu lokasi resmi; jangan menimpa instruksi proyek yang sudah ada. Baca petunjuk CLI untuk import CSS dan provider sesuai versi/bundler. Jangan menebak API ThemeProvider atau path CSS.

Opsional: instal CLI global untuk penggunaan di luar proyek. CLI project tetap menjadi sumber versi yang digunakan.

```bash
npm i -g @astryxdesign/cli
astryx init --user
```

Paket ZIP ini memuat instruksi proyek, bukan salinan skill upstream atau instalasi npm. Jalankan setup pada repo frontend sebenarnya. Tidak perlu clone seluruh repo Astryx atau menjalankan script pengembangan internal Meta.

## 2. Workflow tiap screen

```bash
npx @astryxdesign/cli template --list
npx @astryxdesign/cli build --help
npx @astryxdesign/cli build "Superadmin organization directory with filters and detail navigation"
npx @astryxdesign/cli search "data table"
npx @astryxdesign/cli component Button
npx @astryxdesign/cli docs tokens
```

Gunakan `build` sebagai panduan awal halaman, lalu baca hasilnya. Gunakan `search` untuk komponen/pattern, `component` untuk API sebenarnya, `template --list` untuk ID template yang tersedia. Gunakan `template <id>` dan opsi scaffold hanya berdasarkan help versi lokal dan template yang dipilih. Jangan menjalankan scaffold yang overwrite file tanpa review diff. Jangan menggunakan `npx astryx` yang belum terinstal karena dapat menunjuk paket lain.

## 3. Mapping surface

| Fase | Surface | Pola yang dicari di CLI (bukan ID template) | Batas |
|---|---|---|---|
| 0 | Foundations | application shell, navigation, theme, form | Satu set semantic tokens; theme Neutral kandidat |
| 1 | Superadmin | data table, detail, filters, settings | Tidak melihat PII lintas tenant secara default |
| 2 | Admin/Pengurus | dashboard, approval list, team management | Buang menu dan metrics demo |
| 3 | CRM/Member | list-detail, profile, timeline, form | Hanya field sesuai role/PRD |
| 4–5 | POS dan fulfillment | dialog, button, input, feedback | Layout baru berdasarkan handoff; custom grid/cart/receipt; jangan pakai dashboard shell untuk terminal |
| 6–7 | Inventory, supplier | data management, form, detail | Ledger dan perubahan saldo sesuai TRD |
| 8 | Reporting/settings | summary, table, settings | Chart hanya bila diperlukan; paket chart upstream belum stabil menurut README, verifikasi sebelum adopsi |
| 9 | Customer | input, accessible buttons, dialog, chat patterns | Custom chat-first mobile; desain custom yang sudah disetujui |
| 10 | Auth/recovery | form, error feedback | Satu state per screen, copy natural |

## 4. Aturan design system

- Satu library UI utama untuk back office. Tidak mencampur Shadcn Admin, Tabler atau template lain sebagai sistem kedua.
- Gunakan tema/token CSS Astryx dengan mapping ke DESIGN.md; override hanya melalui API/kelas yang terdokumentasi. Jangan menebak token atau mengubah node_modules. Tidak memaksa StyleX build plugin pada consumer jika CSS prebuilt cukup.
- Raut Icon Pack gaya tipis tetap referensi ikon. Verifikasi lisensi dan aset. Gunakan slot ikon yang didukung; jangan mengganti seluruh icon pack dengan ikon default template tanpa alasan. Pertahankan label aksesibel.
- POS dan customer boleh mempunyai komponen domain custom. Jangan membuat wrapper untuk setiap primitive tanpa kebutuhan nyata. Gunakan layout, density, ukuran sentuh, sticky cart, composer, dan struk dari kebutuhan dan desain handoff.
- Handoff desain baru menjadi acuan visual; skill/CLI ditujukan untuk implementasi kode, bukan plugin Figma yang otomatis menghasilkan frame editable. Jika bekerja di Figma, gunakan dokumentasi/template Astryx sebagai referensi visual.
- Jangan tampilkan technical IDs, HTTP codes, test-case gallery, backend explanation, atau demo brand di UI. Tidak menciptakan nama produk.

## 5. Gate Phase 0 dan Definition of Done

1. Catat versi React, Node, core, CLI, tema, bundler, lockfile, sumber/template ID yang benar-benar digunakan.
2. Jalankan typecheck, build, smoke test komponen serta verifikasi skill terbaca oleh coding agent.
3. Buat sampel Superadmin/CRM dari template, satu POS baru, satu customer mobile. Review terhadap handoff UI/UX final; tidak ada ketergantungan mockup lama.
4. Periksa responsive, focus, keyboard, screen reader, kontras, touch, CSS dan state loading/error/empty. Test checkout dan pembayaran tetap mengikuti backend Go; skill tidak memutuskan bisnis.
5. Catat keputusan/exception di ADR atau design review. Jika gagal, jangan melanjutkan produksi semua screen sebelum perbaikan disetujui.

Status: panduan ini telah diselaraskan dengan dokumen proyek; instalasi, template inventory runtime, compatibility test dan build frontend belum dijalankan karena source repository aplikasi belum diberikan.
