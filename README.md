# Ritel POS — staged implementation package v0.7

> **Greenfield:** aplikasi belum memiliki frontend, backend, API, database, migrasi atau data produksi. Desain high-fidelity UX-00..UX-12 sudah tersedia sebagai **draf** di Figma; UX-13 adalah audit dan handoff release candidate yang masih menunggu persetujuan G1. Referensi eksternal opsional.

Nama sementara proyek, bukan brand. Paket dokumentasi, bukan kode aplikasi siap jalan. Urutan kerja yang dipilih: **UI/UX → frontend → backend Go → integration/QA**. PRD dan business flow menjadi acuan bersama. Jangan mulai semua tahap sekaligus.

## Start here

| Tahap | Baca pertama | Hasil yang harus disetujui |
|---|---|---|
| 00 Product | [PRD](00-product/PRD.md), [app-flow](00-product/app-flow.md) | Scope dan aturan bisnis; keputusan terbuka terdokumentasi |
| 01 UI/UX | [implementation-plan](01-ui-ux/implementation-plan.md), [DESIGN](01-ui-ux/DESIGN.md), [brief](01-ui-ux/UI-BRIEF.md) | Desain baru, flow, prototype, screen mapping, mobile layouts, handoff |
| 02 Frontend | [implementation-plan](02-frontend/implementation-plan.md), [Astryx guide](02-frontend/ASTRYX-GUIDE.md) | React UI interaktif, mock contract, test, handoff API |
| 03 Backend | [TRD](03-backend/TRD.md), [implementation-plan](03-backend/implementation-plan.md) | Go API dan DB, rules, security, transaction tests |
| 04 Integration | [implementation-plan](04-integration/implementation-plan.md), [testing-guide](04-integration/testing-guide.md) | Real API, regression, UAT dan release approval |

Baca [AGENTS.md](AGENTS.md) sebelum memulai. Setiap tahap punya brief dan deliverable tersendiri. Status dan approval dicatat di [delivery-gates.md](delivery-gates.md). Daftar sumber visual opsional ada di [01-ui-ux/references](01-ui-ux/references/README.md); tidak ada mockup lama yang dibundel.

## Prioritas visual

Back office menggunakan pola/template Astryx yang tersedia; kasir, fulfillment, mobile dan customer dirancang baru dari nol sesuai tugas masing-masing. Raut Icon Pack gaya tipis. React 19+ target frontend (konfirmasi kompatibilitas); Go backend. Tidak ada brand baru. Tidak ada HTTP/GAP/test IDs pada UI.

## Source of truth

PRD mengatur tujuan dan scope; app-flow + TRD mengatur invariants; handoff UI/UX yang disetujui mengatur visual/navigasi; kontrak yang disetujui mengatur API. Jika bertentangan, hentikan bagian terkait dan catat keputusan; jangan membiarkan screenshot atau template mengalahkan business rules. Registry 122 entri logis adalah coverage kandidat, bukan jumlah halaman wajib. Draf desain Figma dan handoff UX-00..UX-12 harus dipertahankan sebagai bahan review, bukan dianggap produk yang sudah disetujui. R19, kebijakan refund/shift/no-show/TTL, kontrak rinci dan keputusan lainnya masih perlu review. Astryx skill belum dipasang karena repo aplikasi belum diberikan. Tidak ada implementasi atau test yang diklaim telah lulus.

## Repository target

The documentation folders are not source code. On authorized implementation create new `frontend/` and `backend/` directories (separate Go and React dependency trees). UI/UX artifacts remain in `01-ui-ux/`. Design drafts exist in [Ritel POS — UI/UX](https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel-POS-UI-UX); none is approved, and no application code has been generated. See the [UX-13 release-candidate handoff](01-ui-ux/handoff-ux13.md), [final audit](01-ui-ux/final-design-audit.md) and [design freeze](01-ui-ux/design-freeze.md); the Figma version **Ritel POS — Design Release Candidate 1.0** is saved (ID `2426524096617630286`, 27 Nov 2026) but not approved, and Gate G1 remains Pending.
