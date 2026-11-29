# Ritel POS — Backend Implementation Plan

> **Greenfield:** semua desain dan kode aplikasi dibuat baru; tidak ada repo, UI, API, database atau migrasi aplikasi existing. Referensi eksternal opsional; semua status pekerjaan belum dimulai.

Draft v0.7 · Agile delivery berbasis spesifikasi (spec-driven). Tidak menetapkan durasi tanpa kapasitas tim. Mulai implementasi Go setelah gate frontend mock; jalankan urutan dependensi ini; setiap increment dapat didemokan dan diuji. Referensi [TRD.md](TRD.md), [app-flow.md](../00-product/app-flow.md), [testing-guide.md](../04-integration/testing-guide.md), [DESIGN.md](../01-ui-ux/DESIGN.md).

| Tahap | Deliverable dan task dependency | Requirements | Tests / Definition of done |
|---|---|---|---|
| 0 — Spec freeze | Review kebijakan operasional, screen mapping, O-A–O-K, P0 gap, role/state/refund/no-show, route & TTL | R01–R18 | Keputusan dicatat, tidak ada P0 ambigu yang mengubah transaksi |
| 1 — Foundation | Repo Go, config/secrets, migrations, DB, CI, health, error contract, scope, identity & invite, fixtures | R01/R02/R18 | T01–03,T28,T31; auth server-side dan test scope |
| 2 — Catalog & ledger | Cooperative/store, publication, master SKU/category/unit, pricing, saldo/ledger, minimum alerts; seed demo | R01/R03/R11 | T04,T21,T28; saldo reconcile, API tersedia |
| 3 — Cart/quote | Guest/account cart, versioning, merge, official pricing, expiry, checkout review | R05/R06 | T07,T08,T10; quote tidak reserve |
| 4 — Order & reservation | Atomic reserve, order transition, cancel, ownership, expiry jika kebijakan disetujui, timeline | R06/R07 | T09–13,T30; race aman dan rollback |
| 5 — POS & shift | Active shift, direct sale, hold, pickup settle, cash, immutable receipt, refund dan close sesuai approval | R08–R10 | T14–20,T30; tidak double charge, cash reconcile |
| 6 — Procurement & CRM | Supplier, goods receipt, stocktake approval, member request/review, CRM & complaint | R12–R15 | T22–25,T30; ledger dan audit aman |
| 7 — AI adapter | Tool allowlist, product search, cart update, order lookup; timeout/limit/fallback; no automatic payment | R04/R18 | T05,T06; chat bukan dependency untuk checkout |
| 8 — API integration readiness | Publikasikan contract version, seed test, environment staging, auth dan error mapping; integrasi frontend dilakukan tahap 04 setelah domain siap | R01–R18 | Contract tests dan domain integration |
| 9 — Policy/reporting | Settings, gated features, in-app alerts, laporan, audit, reconciliation | R16/R17 | T26,T27,T28; report dari transaksi lunas |
| 10 — Pilot | Integration regression, concurrency, observability, restore, UAT warga/petugas/kasir/pengurus | Semua | T01–35 lulus sesuai scope; sign-off dan rollback plan |

## Struktur repo usulan

```text
retail-pos/
  docs/                  # paket spesifikasi bertahap ini
  backend/
    cmd/api/
    internal/{identity,catalog,inventory,cart,order,pos,procurement,crm,ai,policy,reporting}/
    internal/platform/
    migrations/
    tests/integration/
  frontend/              # hasil tahap frontend; integrasi API pada tahap 04
  e2e/
  deploy/
```

Gunakan modular monolith terlebih dahulu, bukan microservices tanpa kebutuhan. Frontend boleh dibangun dengan mock API yang mengikuti kontrak, tetapi tidak menyimpan business rules finansial sebagai sumber kebenaran. Pilih library Go, framework frontend, provider AI, dan hosting melalui ADR setelah kebutuhan tim diketahui.

## Definition of done setiap task

Requirement dan test ID tercantum pada PR; code review; migration reversible atau rollback plan; test otomatis dan bukti acceptance; role/scope/idempotency diperiksa; desain dan docs diperbarui jika berubah; tidak ada secret, PII atau mock produksi; demo dan review pemilik produk. Perubahan scope dimulai dari PRD → TRD → app flow → testing → implementation → DESIGN bila perlu, bukan langsung coding.

## Risiko & mitigasi

- Race POS/order: DB transaction + lock/conditional update + stress test.
- Retry akibat jaringan gerai: idempotency dan lookup hasil; tidak mendukung offline posting tanpa desain khusus.
- AI salah stok/harga: tool authoritative, schema validation, fallback, konfirmasi user.
- Role bocor antar gerai: grant scoped, query scope, security tests.
- Scope creep: pertahankan pickup/tunai; gate fitur lain tidak diaktifkan.
- Review kebijakan operasional pada tahap 0; jangan mengarang aturan.

## Addendum v0.2

R19 superadmin adalah proposal baru: setelah keputusan scope/lifecycle/grant, tambahkan kontrak metadata organisasi/gerai, provisioning admin, scoped platform access dan platform audit pada foundation identity/scope. Uji T32–34. Rencana UI/UX di ../01-ui-ux/implementation-plan.md; frontend mock di ../02-frontend/implementation-plan.md selesai lebih dulu. Semua state dirancang baru; kebijakan operasional perlu validasi.

## Detail teknis per increment

- Foundation: konfigurasi via env, migration versioning, repository/service/HTTP boundary, context cancellation, log redacted, request correlation, health/readiness, CI Go test + DB integration; implement scope checks sebelum domain data.
- Catalog/ledger: unique SKU sesuai scope, transaction boundaries dan ledger reference; lock order konsisten, periksa invariant BR-01 pada tiap mutasi; non-sellable terpisah.
- Checkout: server quote snapshot/version/expiry, idempotency request hash, atomic reserve, explicit conflict response; no quote mutation on read.
- POS: active shift, tender/change integer, unique settlement, cash entry/receipt/ledger atomik, lookup hasil untuk timeout; cetak ulang read-only. Return/close sesuai approval.
- Procurement/CRM: draft dan posting terpisah; approval berbasis grant; pembelian privat; membership tidak otomatis memberi role atau tarif; complaint scope.
- AI: model adapter dan tools tervalidasi, authorization di service, timeout/fallback, no payment tools; jangan log secret atau prompt berisi PII tanpa kebijakan.
- Reporting/policy: agregat sale lunas, cash reconcile, audit immutable, feature flags server-controlled; dokumentasikan definisi KPI.
- Setiap endpoint: DTO, validation, permission, error, happy/negative/race tests, migration/rollback, sample contract. Tambahkan endpoint yang belum tercakup kandidat TRD melalui review, bukan mengarang kontrak final.

Gate BE → integrasi: migrations bersih, seeded DB, API contract tests lulus, auth/tenant boundary teruji, concurrency dan idempotency lulus, staging dan secrets siap. Tidak ada FE mock dianggap bukti.

## Greenfield bootstrap

After G2 only: initialize a new `backend/` Go module, configure database and local test environment, create initial schema migrations and seed data for development only. No existing database import or legacy compatibility work. Follow reviewed contracts and test transaction invariants.
