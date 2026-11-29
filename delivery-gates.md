# Delivery gates and status register

## Stage 02 follow-up review record — 29 November 2026

After baseline `a8a9007`, the authorized frontend continuation audited customer journeys, the refinement backlog, and architecture/performance; it added UX-12 staff mobile `UI-MB-ST-01/02` within existing route and adapter permissions. Customer-authenticated account/order/checkout remains blocked by missing approved identity, ownership and checkout contracts. Full evidence is in [`02-frontend/stage02-final-handoff.md`](02-frontend/stage02-final-handoff.md). This record does not advance any gate; G2 remains awaiting explicit frontend handoff review and backend work remains unstarted.

Snapshot historis saat audit UX-13: draf desain UX-00..UX-12 dan paket **DESIGN RELEASE CANDIDATE — PENDING APPROVAL** tersedia untuk review; G0/G1 tetap Pending. Stage 02–04 belum dimulai. Keberadaan dokumen/frame bukan bukti implementasi atau persetujuan.

**Pembaruan UX-13B (27 November 2026):** sesi lanjutan tersambung ke Figma live, menerapkan slug kanonik, memperbaiki 8 defect navigasi dan 9 kontras teks, serta menyimpan versi bernama `Ritel POS — Design Release Candidate 1.0` (ID `2426524096617630286`). **Tidak ada gate yang berubah status**; lihat bagian UX-13B di bawah.

**Pembaruan 28 November 2026 — G1 tercakup (scoped) untuk CRM & Membership:** lihat bagian **G1 tercakup (scoped) — CRM & Membership (UX-03) · 28 November 2026** di bawah (setelah UX-13B). Gate global G1, G2–G4 tidak berubah.

**Pembaruan 29 November 2026 — G1 tercakup (scoped) untuk Supplier & Goods Receiving:** lihat bagian **G1 tercakup (scoped) — FE-07 Supplier & Goods Receiving (UX-07) · 29 November 2026** di bawah. Persetujuan hanya mencakup mock frontend terverifikasi dan tidak mengubah gate global atau memberi otorisasi FE-08/backend.

**Pembaruan 29 November 2026 — Otorisasi eksekusi FE-08:** product owner mengotorisasi implementasi mock frontend UX-08 Reports dan UX-09 Settings & Audit berdasarkan [`02-frontend/fe08-execution-plan.md`](02-frontend/fe08-execution-plan.md). Implementasi berhenti untuk review pada [`02-frontend/fe08-closure-report.md`](02-frontend/fe08-closure-report.md). Ini adalah otorisasi kerja, bukan persetujuan G1; status G1 global dan G2–G4 di tabel tidak berubah. Pada pembaruan ini FE-09 belum dimulai; catatan eksekusinya tercatat terpisah di bawah.

**Pembaruan 29 November 2026 — FE-09/10 mock frontend berhenti untuk review:** scope UX-10 Storefront & Shopping, UX-11 Authentication & Account, dan UX-12 Responsive Consolidation dikerjakan berdasarkan execution plan [`02-frontend/fe09-10-execution-plan.md`](02-frontend/fe09-10-execution-plan.md) dan handoff [`02-frontend/fe09-10-closure-report.md`](02-frontend/fe09-10-closure-report.md). Catatan ini merekam pekerjaan yang diotorisasi, bukan persetujuan G1; tidak ada gate yang dimajukan. Backend integration belum dimulai.

| Gate | Required evidence | Owner/approval | Status |
|---|---|---|---|
| G0 Product baseline | PRD and invariants reviewed, decisions assigned, affected actions blocked | Product owner | Approved · 27 November 2026 |
| G1 UX → FE | Approved Figma/prototype, user task flows, screen mapping, tokens, responsive variants, assets/copy, decision list | Product owner + designer + FE lead | Pending final (global) · **tercakup CRM/UX-03 (28 Nov) dan FE-07/UX-07 (29 Nov)**; designer & FE lead global masih pending (lihat catatan terpisah) |
| G2 FE → BE | Mock preview, build/test results, contract inventory, payloads and errors, handoff, no production mocks | FE lead + BE lead | Pending |
| G3 BE → integration | Versioned contracts, migration/seed, integration/concurrency/permission tests, staging | BE lead | Pending |
| G4 Pilot release | Real API E2E, UAT, device/print tests, backup restore, rollback, outstanding policies approved or disabled | Product owner + engineering | Pending |

## Persetujuan dan otorisasi Stage 02 · 27 November 2026

| Item | Keputusan |
|---|---|
| G0 | **Approved** oleh product owner. Cakupan pilot dalam PRD saat ini diterima. |
| G1 | Product owner menyetujui **Ritel POS — Design Release Candidate 1.1** (Figma `2426561221763865012`) sebagai baseline frontend. Sign-off designer dan FE lead masih pending. |
| Otorisasi kerja frontend | Product owner secara eksplisit mengotorisasi FE-00–FE-03 dalam lingkup mock sebelum G1 final. FE-04 dan tahap berikutnya di luar otorisasi ini. |
| Aksi bisnis dan aset | Aksi bisnis yang belum diputuskan tetap disabled dalam mock. Aset harus berlisensi atau memakai alternatif sementara yang disetujui. |

Batas implementasi dan penanganan empat konflik kontrol disabled tercatat di [rencana frontend](02-frontend/implementation-plan.md).

## Catatan historis penyerahan UX-13 (bukan approval)

- Paket: [handoff UX-13](01-ui-ux/handoff-ux13.md), [audit akhir](01-ui-ux/final-design-audit.md), [checklist](01-ui-ux/final-design-review-checklist.md), dan [isu/keputusan terbuka](01-ui-ux/unresolved-issues.md).
- Bukti: draf Figma `e7EEYLU4Z3V6CxIwEXPoXw`, inventaris section dan screenshot sampel; 16 root lepas dibersihkan, contoh copy Toast diperbaiki. Pembacaan seluruh reaction timeout dan Desktop Bridge saat UX-13 tidak terhubung; kondisi itu **diperbarui di sesi UX-13B** (lihat bagian berikutnya), bukan status sekarang.
- Hambatan saat UX-13: konflik slug Barat, kebijakan P0, izin RAUT/foto, walkthrough pengguna, dan penetapan grant/kontrak. T01–T35 belum dijalankan; tidak ada bukti keamanan atau transaksi backend.
- Pemilik produk + designer + FE lead belum memberi tanggal/status persetujuan. **G1 Pending; Stage 02 tidak diotorisasi.**

## UX-13B — pengajuan design freeze kandidat (27 November 2026, bukan approval)

- Paket: [design-freeze.md](01-ui-ux/design-freeze.md), [handoff yang diperbarui](01-ui-ux/handoff-ux13.md), [audit dengan addendum](01-ui-ux/final-design-audit.md), dan tiga laporan terarah: [Figma/prototipe](01-ui-ux/ux13b-figma-verification.md), [spesifikasi](01-ui-ux/ux13b-specification-verification.md), [aksesibilitas/handoff](01-ui-ux/ux13b-accessibility-handoff-verification.md).
- **Keputusan produk spesifik dari pengguna, bukan approval gate:** PD-05/O-B menetapkan `/s/sembako-barat` sebagai kanonik Unit Sembako Barat dan `/s/harapan-barat` alias lama, dengan akses pesanan/struk lama milik pengguna tetap terjaga saat gerai draf/non-publik; tidak menerima order baru. [Log keputusan](01-ui-ux/product-decision-log.md) mencatat dampak. **Diterapkan di kanvas:** 16 text node kanonik, 0 alias tersisa. Route/redirect belum diimplementasikan.
- **Bukti aktual UX-13B (bridge tersambung pada port fallback 9226):** file `e7EEYLU4Z3V6CxIwEXPoXw` / `Ritel POS — UI/UX` terkonfirmasi via plugin API. 3.691 reaction dengan **0 destination rusak** dan 0 action URL; 26 flow starting point me-resolve; **74/74 hop** journey F01–F08 lolos; **8** defect navigasi diperbaiki dan diverifikasi ulang. Aksesibilitas terukur: 13.468 text node dievaluasi kontras (53 pasangan di bawah 4,5:1, status disabled/aktif per instance belum pasti), 9 perbaikan teks terarah, 2.664 node ber-reaction dengan 112 di bawah minimum target, binding variabel 99,4%, 525 frame status dengan label tekstual. 15/15 deliverable UX-13 hadir; pemeriksaan ulang 27 Nov 2026 atas 64 berkas Markdown: 439 tautan relatif, 0 target hilang, 1 tautan ber-anchor resolve.
- **Versi bernama:** `Ritel POS — Design Release Candidate 1.0` **tersimpan** 27 Nov 2026 19:46 WIB, version ID `2426524096617630286` (`figma.saveVersionHistoryAsync`). Versi percobaan `2426522979922820019` (19:39) digantikan karena mendahului lima perbaikan kontras terakhir. REST version-history tetap `401 Invalid token`, jadi entri belum dikonfirmasi di UI — pemilik file perlu membuka **File → Show version history** dan mencatat tautan.
- **Tersisa sebelum G1:** konfirmasi entri versi di UI, walkthrough tugas dengan calon pengguna (bukan hanya destination), klasifikasi 53 pasangan kontras dan benahi 112 target di bawah minimum, pilih tindakan untuk 8 layar tanpa inbound, putuskan atau blokir aman kebijakan P0, buktikan izin RAUT/foto/file font, dan catat persetujuan pemilik produk + designer + FE lead. T01–T35 tetap NOT RUN dan tidak ada bukti runtime/security. **G0/G1 Pending; Stage 02 tidak diotorisasi.**

### Catatan pengajuan freeze (bukan approval)

| Item | Isi |
|---|---|
| Diajukan | 27 November 2026, 19:51 WIB |
| Versi Figma | `Ritel POS — Design Release Candidate 1.0`, ID `2426524096617630286`, disimpan 19:46 WIB |
| Cakupan bukti | Struktur prototipe (3.691 reaction, 74/74 hop), slug kanonik, kontras/target terukur, versi bernama |
| Tidak termasuk | UAT, T01–T35, security/tenant isolation, transaksi/uang/stok, screen reader/keyboard/zoom, izin aset |
| Persetujuan | **Belum ada.** Product owner, designer, FE lead belum mencatat tanggal/status |
| Status gate | G0 Pending · G1 Pending · Stage 02 tidak diotorisasi |

## Review record (copy for each phase)

## G1 tercakup (scoped) — FE-07 Supplier & Goods Receiving (UX-07) · 29 November 2026

- **Keputusan:** Product owner menyetujui G1 tercakup untuk hasil mock frontend FE-07 (`UI-SU-01`–`UI-SU-08`) yang ditutup pada commit `c1d8d0445f8504a6d999537bb0c30772ce597d54`. Ini bukan sign-off designer/FE lead global dan bukan persetujuan gate lain.
- **Cakupan yang disetujui:** direktori/profil pemasok, penerimaan, posting idempotent, pembatasan biaya sesuai flag mock yang ada, validasi mismatch, serta retur pasca-posting yang tetap terkunci. Bukti dan hasil verifikasi ada di [`02-frontend/supplier-refinement-report.md`](02-frontend/supplier-refinement-report.md), [`02-frontend/supplier-parity/`](02-frontend/supplier-parity/), dan implementasi/evidence pada `c1d8d04`.
- **Belum disetujui / unresolved:** konflik historis SJ-2026-041 (20 sak di fixture pemasok/desain vs `+40` ledger); grant aksi pemasok dan grant biaya terpisah; varian biaya tersembunyi bagi pembaca pemasok sah tanpa HPP; usulan kontrak API dan integrasi backend; paritas visual terhadap versi historis RC 1.1. Fixture historis tidak diubah.
- **Gate lain tidak berubah:** G1 global tetap Pending final; G2–G4 tetap Pending. Persetujuan ini tidak mengotorisasi implementasi FE-08 ataupun backend. FE-08 execution plan disiapkan untuk review terpisah; lihat [`02-frontend/fe08-execution-plan.md`](02-frontend/fe08-execution-plan.md).

## G1 tercakup (scoped) — CRM & Membership (UX-03) · 28 November 2026

- **Keputusan:** Product owner menyetujui **G1 tercakup** untuk hasil akhir CRM & Membership (`UI-CR-01`–`UI-CR-12`, UX-03 / FE-05B), termasuk pass penutupan (mobile density, copy pencarian tersamarkan, bukti interaksi). Approval dicatat atas perintah eksplisit pengguna pada 28 November 2026; bukan tanda tangan designer/FE lead global dan bukan persetujuan gate lain.
- **Cakupan yang disetujui:** implementasi CRM terverifikasi, bukti visual (`crm-parity/{customers,members,relations}/{after,closure}/`, 18 referensi live Figma + `provenance.json`), rekaman interaksi (`crm-parity/interaction/`, 10/10), hasil tes (typecheck/lint/Vitest 141/141, E2E default 4-worker 39/39, Doctor 17/0/0/12), batasan policy-disabled, dan batas mock yang sebenarnya. Laporan: [`02-frontend/crm-refinement-report.md`](02-frontend/crm-refinement-report.md).
- **Tidak termasuk / tetap pending persetujuan terpisah:** kontrak **usulan** `POST /api/v1/customers/search` (pencarian & paginasi, termasuk telusur 182 akun agregat) di [`04-integration/contract-handoff.md`](04-integration/contract-handoff.md) — **belum disetujui, belum diimplementasi**; paritas historis RC 1.1 (`2426561221763865012`) tetap tidak terverifikasi; implementasi backend tetap Stage 03.
- **Gate lain tidak berubah:** G1 global, G2–G4 tetap sesuai tabel di atas. FE-07+ dan `03-backend/` belum diotorisasi oleh rekaman ini.

- Phase / gate / date / owner:
- Deliverables and links:
- Requirements / screen IDs / test IDs:
- Changes since previous review:
- Actual evidence (screenshots, prototype, build, test output):
- Open defects / policy decisions / blocked features:
- Approved by / date / status (NOT STARTED, IN PROGRESS, BLOCKED, APPROVED):
- Next phase authorized:
