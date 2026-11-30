# Frontend implementation plan — tahap 02

## Active batch — D1–D12 customer authentication/checkout, 29 November 2026

**Authorized mock implementation, in progress.** [Approved decisions](../00-product/customer-auth-checkout-approved.md) supersede the old unavailable-only boundary below for customer auth/cart/quote/order/POS integration. No global gate advances; no Go backend implementation.

1. Coordinator: shared typed contracts/state, route composition, decision/spec reconciliation and consolidated verification/handoff.
2. Subagent 01: customer identity/account, session/reset, owner-safe history/profile and focused regression tests.
3. Subagent 02: local guest draft/explicit merge, quote/confirmation/conflict/uncertain recovery, atomic reservations and tests.
4. Subagent 03: fulfillment/pickup verification and existing POS settlement, inventory/cash/report reconciliation and tests.
5. Integrate one shared adapter instance; preserve historical fixtures and policy-disabled actions. Run full typecheck/lint/unit/build/default guard/Doctor, frozen four-worker browser suite, desktop/tablet/mobile/keyboard/reduced-motion QA, coverage and performance measurements.
6. Record actual results and residual limits in testing guide, progress/tasks/checkpoint and final handoff. Atomic commit/push only in existing repository, then stop at G2 for explicit frontend handoff review. Production security/concurrency and historical Figma parity are not inferred from mock tests.

> **Greenfield:** semua desain dan kode aplikasi dibuat baru; tidak ada repo, UI, API, database atau migrasi aplikasi existing. Referensi eksternal opsional; semua status pekerjaan belum dimulai.

Ikuti persetujuan pada delivery gates. Product owner memberi otorisasi khusus untuk FE-00–FE-03 sebelum G1 final. React 19+ / Astryx sebagai target; bundler, router, state/query library ditentukan via ADR sesuai repo aktual. Tidak membuat backend Go pada tahap ini. Kontrak awal berasal dari TRD dan disepakati bersama sebelum coding; mock adalah adapter yang dapat diganti, bukan sumber bisnis produksi. Jangan menambah screen dari screenshot referensi atau membuat flow baru tanpa review desain.

## Pemeriksaan sebelum implementasi · 27 November 2026

**FE-00–FE-03 diotorisasi oleh product owner.** G0 disetujui untuk cakupan pilot saat ini. Product owner menerima **Ritel POS — Design Release Candidate 1.1**, versi Figma `2426561221763865012`, sebagai baseline frontend. Designer dan FE lead masih perlu sign-off untuk G1 final. Otorisasi ini berlaku untuk implementasi mock FE-00–FE-03. [Delivery gates](../delivery-gates.md) · [Design freeze](../01-ui-ux/design-freeze.md)

| Bagian | Keputusan yang perlu dicatat sebelum pekerjaan terkait |
|---|---|
| FE-00 · fondasi | Gunakan role dan grant yang sudah didefinisikan. Mock membatasi akses per organisasi dan gerai pada rute, query, dan mutasi. Gunakan kontrak API kandidat bertipe dan adapter mock. Gunakan aset dengan lisensi komersial terverifikasi atau pengganti sementara yang berlisensi. |
| FE-01 · Platform | Pertahankan aksi lifecycle yang belum disetujui dalam keadaan disabled. Cakupan PD-02/R19 dan grant mengikuti keputusan yang tercatat. |
| FE-02 · Admin | Pertahankan aksi publikasi staf dan approval yang belum disetujui dalam keadaan disabled. |
| FE-03 · CRM | Terapkan redaksi dan batas akses yang sudah ditetapkan. Pertahankan harga reguler sampai tarif anggota disetujui. |

Pengguna mengizinkan aksi bisnis yang belum diputuskan tetap nonaktif dalam mock. Kontrol disabled tidak memicu navigasi, mutasi, atau transisi sukses melalui pointer, keyboard, maupun handler. Keputusan produk tetap mengikuti [log keputusan](../01-ui-ux/product-decision-log.md).

Empat konflik RC 1.1 punya kriteria penerimaan mock berikut. Pemeriksaan mengikuti fase pemilik layar. [Register kontras](../01-ui-ux/rc11-contrast-findings.md)

| Layar | Perilaku mock yang harus diuji |
|---|---|
| UI-IN-11 | `Setujui & Posting Stok` tetap tidak aktif saat guard memblokir. Tidak mengubah stok atau membuka ringkasan. |
| UI-IN-13 | `Ajukan Penyesuaian` tetap tidak aktif saat guard memblokir. Tidak membuat pengajuan atau membuka antrean. |
| UI-SU-02 | `Simpan pemasok` tetap tidak aktif saat field wajib kosong. Tidak membuat pemasok atau kembali ke daftar. |
| UI-RP-20 | `Sedang menyiapkan` menunjukkan progres tanpa aksi klik. Status siap hanya mengikuti perubahan state mock yang sah. |

Setelah otorisasi tercatat, tiga jalur FE-00 berjalan paralel dengan kepemilikan file terpisah. Fondasi mengelola tooling, konfigurasi dan harness test. Sistem desain mengelola token, komponen dan shell. Fondasi aplikasi mengelola rute, sesi mock, izin, kontrak dan fixture. Koordinator mengunci antarmuka bersama, mengintegrasikan ketiga jalur, lalu memeriksa FE-01–FE-03 terhadap registry layar dan kontrak. Build, lint, typecheck dan pengujian relevan masih **NOT RUN**.

## Urutan pekerjaan frontend

| Fase | Tugas konkret | Deliverable / gate mock |
|---|---|---|
| FE-00 | Init repo frontend, pin Node/package manager/deps, install Astryx skill, theme, Raut, CI, router, shells, auth fixture, typed contracts, transport abstraction, error mapping | Build/typecheck/lint, smoke test, fixture adapter, protected routes simulasi, preview 3 surface |
| FE-01 | Platform: organisasi, gerai, akses, audit, akun; filter/list/detail/form dan lifecycle sesuai desain | UI-PL dipetakan, aksi mock scoped; R19 blocked production |
| FE-02 | Admin: overview, publikasi, staff, approval dan store switcher | Scope-aware cache; approval state dan draft guard |
| FE-03 | CRM: pencarian, profil, timeline, member review, complaint | List/detail mobile, redaksi field, status member tidak memberi diskon otomatis |
| FE-04 | POS: product search, cart/hold, shift, tender, receipt, close/refund | Keyboard/touch, sticky summary, mock cash exact, dialog failure/uncertain; struk snapshot |
| FE-05 | Fulfillment: queue, order detail, prepare/ready/pickup/cancel | State transition simulation, no double submit, order belum lunas sampai settle |
| FE-06 | Inventory: master, categories, available/physical/reserved, ledger, opname, damaged | Form validation, conflict review, read-only ledger |
| FE-07 | Supplier: directory, surat jalan, draft/receive/post/return | Simulasi posting idempotent, biaya privat sesuai fixture grant |
| FE-08 | Reports/settings/audit: aggregation DTO, filters, drilldown, policy gates | No fake data production, disabled flag sesuai policy |
| FE-09 | Customer: landing, storefront, chat, catalog, cart, checkout, orders, member | Mobile-first safe area/keyboard; guest merge; fallback AI; no online payment |
| FE-10 | Auth/recovery seluruh surface dan hardening | Reset/invite/error states; mobile/browser checks; mock journey E2E; no secret |

### Delivery record · UX-10/11/12 · 29 November 2026

The authorized mock frontend execution of UX-10 Storefront & Shopping, UX-11 Authentication & Account and UX-12 Responsive Consolidation is complete and stopped for review. See [`fe09-10-execution-plan.md`](fe09-10-execution-plan.md) and [`fe09-10-closure-report.md`](fe09-10-closure-report.md). Implemented mock screens include public landing/catalog/product detail, shared catalog/chat cart, deterministic chat matching, and explicit unavailable/disabled checkout/auth boundaries. The roadmap's customer-owned order history, membership/help decisions and authenticated account journeys remain unavailable until customer credentials/session fixtures, ownership rules and policy decisions exist; no related data or permissions were invented. This is a work-completion record only: no gate was advanced and no backend integration began.

### FE-09/10 customer identity and checkout decision boundary — 29 November 2026

`00-product/customer-auth-checkout-decision.md` and its app-flow/API/testing-guide addenda prepare the remaining customer journey for product and technical review. The proposed requirements (guest browsing/cart, optional vs mandatory login policy, server quote, unpaid reservation, cashier-only payment, owner-scoped history, idempotency, and cancellation release) are not approval. The PRD/TRD already establish important invariants; login requirement, cart persistence/merge detail, quote TTL, pickup-code lifecycle, cancellation-after-prepare/no-show and related recovery/security choices remain open. Keep FE-09 auth/checkout/orders disabled and do not add runtime contracts/mock mutations until a separate authorization follows product-owner and FE/BE review. No G1/G2 state is changed by planning work.

Tiap fase baca [screen registry](../01-ui-ux/screen-registry.md) dan handoff final, implement route yang disetujui, reuse primitives, lakukan component test dan browser test, review screenshot, catat ID coverage. Jangan menggunakan jumlah 122 sebagai target halaman. Jika desain belum menyetujui aksi atau policy, buat disabled state atau keluarkan dari build sesuai keputusan. Implement basic auth/scope navigation di FE-00; recovery lengkap FE-10. 

## Contract-first adapter

Definisikan TypeScript DTO untuk read/write sesuai TRD, shared errors, pagination/filter dan timestamps. Adapter interface menyediakan operasi domain; `mock` menyimulasikan sukses, empty, 401/403/409, timeout, duplicate action, latency. `http` menggunakan kontrak yang sama; belum harus menghubungi server di tahap FE. Fixture menggunakan data sintetis, scope eksplisit dan deterministik; reset antar test. Mock mode eksplisit development/test; build produksi gagal bila mock mode aktif. Jangan menyimpan token/PII pada localStorage tanpa keputusan keamanan. Catat endpoint/field yang masih TBD di [contract handoff](../04-integration/contract-handoff.md). Server-authoritative values ditampilkan, bukan dihitung sebagai final oleh client. Checkout/settle menggunakan action identity yang sama pada retry; mock tidak membuktikan keamanan backend.

## Mobile implementation

Gunakan adaptive shells, safe-area inset dan keyboard-aware composer; uji browser mobile nyata bila tersedia. Staff list/detail, filter sheet, form single column; POS tablet split panel dan smartphone layout sesuai task tervalidasi; customer chat-first dengan navigasi mobile konsisten. Jangan memaksakan desktop table atau menambah bottom nav jika bertentangan dengan handoff. Uji 320/390/768/1024/1440 dan zoom; mobile web bukan native app atau offline POS secara otomatis.

## Data dependencies per domain

| UI domain | Data yang diperlukan dari backend | Aturan integrasi |
|---|---|---|
| Platform | organization/store metadata, scoped grants, invitations, platform audit | R19 proposal: kontrak dan kebijakan lifecycle harus disepakati terlebih dahulu |
| Admin | /me, scoped staff, policy, approvals, dashboard aggregates | Jangan menghitung metrik dari halaman tabel yang hanya sebagian data |
| CRM | customer/member request/complaint/read permissions | Harga member dari policy, PII disaring di server |
| POS | products available, shifts, sales, payment response, receipt | Mutasi idempotent; status uncertain query dari API; struk read-only |
| Orders | list/detail, transitions, reservations, pickup settlement | Backend memutus transisi dan snapshot; payment berbeda dari fulfillment |
| Inventory | catalog, balances, ledger, stocktakes/approval | Saldo server; version conflict tidak silent overwrite |
| Supplier | suppliers, receipts, posting, return | Biaya privat, posting sekali |
| Reports | aggregated sales/cash/stock, audit, policies | Definisi metrik final dari backend dan policy |
| Customer | store slug/publication, products, cart/quote, orders, member, chat | Guest cart scoped, quote revalidation, ownership, fallback tanpa AI |

### Frontend repository (usulan, framework agnostik)

```text
frontend/
  src/
    app/             # routes, shell, guard, providers
    design-system/   # token, primitives, icons
    components/      # shared domain components
    features/
      platform/ admin/ auth/ crm/ pos/ orders/
      catalog/ inventory/ suppliers/ reports/ settings/ customer/ chat/
    api/             # typed contracts, transport, error mapping
    mocks/           # fixtures + adapter development only
    tests/           # unit, component, integration
  e2e/               # role journeys and responsive tests
```

Jangan membuat folder berbeda yang menduplikasi komponen hanya karena perannya berbeda. Mutation layer dan role guards shared. Client route guard untuk UX, bukan security enforcement. Nama endpoint mengikuti TRD dan perubahan kontrak yang disetujui. Cache scoped berdasarkan user/store; clear saat logout/switch scope. Mutasi invalidasi query terkait; jangan optimistic-update saldo atau payment final tanpa respons authoritative. Jangan menaruh API secret, credentials AI atau service account di frontend. Production tidak mengaktifkan role switcher/mock. Session expiry dan refresh tidak mengulang mutasi kritis otomatis.

## QA dan acceptance setiap fase

- [ ] Setiap screen memiliki ID, route, role, main action, fixture dan acceptance. Nama/ID internal tidak ikut render.
- [ ] Implementasi cocok dengan handoff yang disetujui; cek 1440, 390, 768/1024 dan 320 px sesuai surface.
- [ ] Navigation dan link berjalan; primary action, secondary action, cancel/back, dirty form, search/filter, pagination, loading/empty/error teruji sesuai fungsi.
- [ ] Keyboard/focus visible, form labels, input error, screen reader semantics, dialog focus return, kontras dan touch target. Jangan mengandalkan warna saja.
- [ ] Uang, kuantitas dan status konsisten antar modul, permission diuji dengan akses route langsung; PII hanya sesuai scope.
- [ ] Figma/design-to-code review: visual hierarchy, spacing, typography, icon, asset, responsive, copy natural; tidak ada tutorial atau halaman contoh teknis di production.
- [ ] Gate frontend: mock contract, loading/retry dan state aman; bukti real API, audit dan no double posting baru diwajibkan pada tahap integrasi.
- [ ] Product owner review sebelum fase dikunci; P0 issue tidak ditunda ke tahap setelah pilot.
- [ ] **Tanpa warna hardcode & label hardcode:** seluruh warna menggunakan token semantik `--rp-*` di `:root` (`frontend/src/design/styles.css`), seluruh teks/label UI dipusatkan di `frontend/src/copy/`, dan lulus guard otomatis `frontend/src/design/no-hardcode.test.ts`. Dependensi utama dijaga pada versi stabil terbaru yang kompatibel.

### End-to-end wajib (tambahan terhadap testing-guide.md)

| ID | Journey | Lulus ketika |
|---|---|---|
| UI-E2E-01 | Superadmin → organisasi → gerai → undang admin* | Grant scoped, user lain tidak bisa melihat tenant; lifecycle sesuai policy |
| UI-E2E-02 | Admin → undang kasir → aktivasi → masuk | Role benar, menu dan API sesuai izin |
| UI-E2E-03 | CRM → pelanggan → pengajuan → approve → portal | Status konsisten, tidak ada harga khusus tanpa policy |
| UI-E2E-04 | Kasir → buka shift → hold → resume → cash → struk | Saldo dan kas diposting sekali, reload tidak membuat sale baru |
| UI-E2E-05 | Customer chat/katalog → cart → login/merge → checkout → prepare → ready → pickup | Order unpaid sampai settle; stok/ledger/CRM/struk dan report konsisten |
| UI-E2E-06 | Penerimaan → stok tersedia → direct sale dan reservasi paralel | Tidak oversell; draft tidak mutasi; saldo nonnegative |
| UI-E2E-07 | Opname → review → konflik versi → recount → approval | Tidak menimpa transaksi baru; ledger valid |
| UI-E2E-08 | Payment timeout → cek hasil → print gagal → cetak ulang | Tidak bayar atau posting dua kali |
| UI-E2E-09 | Cancel/expired/refund* → laporan dan stok | Kebijakan disetujui, release/refund tepat sekali, historis utuh |
| UI-E2E-10 | Customer AI timeout → katalog → checkout | Cart tetap tersedia, tidak bergantung pada AI |
| UI-E2E-11 | Mobile login/reset/conflict → kembali belanja | Form usable, session aman, konfirmasi manual |
| UI-E2E-12 | Direct route lintas tenant/member/cashier | UI safe state, API menolak; tidak ada PII atau harga beli bocor |

`*` bergantung pada persetujuan aturan bisnis. Jangan menyatakan lulus sampai benar-benar diuji. E2E lintas domain mengikuti real integration; prototype test dapat menjalankan fixture tetapi bukan bukti backend.


## Gate FE → BE

- Seluruh route/screen P0 yang disetujui dapat digunakan di preview; semua ID yang digabung punya mapping.
- Screenshot sesuai handoff, component tests dan mock E2E lulus; status MOCK tercatat, bukan UAT produksi.
- API inventory, DTO, sample payload, error states, ownership scope dan idempotency agreement diserahkan ke backend; keputusan yang mengubah transaksi diblokir sampai sign-off.
- Backend developer menerima daftar kontrak dan test IDs; perubahan kontrak harus direview FE + BE. Handoff tidak berarti backend sudah ada.

## Greenfield bootstrap

Under the recorded Stage 02 authorization: initialize a new `frontend/` project with React 19+ and TypeScript, select bundler/package manager by ADR, establish lockfile, install official Astryx packages and agent skills per guide, create new route shells and fixture adapters. No inherited code or migration.
