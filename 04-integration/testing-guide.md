# Ritel POS — Testing Guide

Draft v0.1. Derivasi [TRD.md](../03-backend/TRD.md), [app-flow.md](../00-product/app-flow.md), [design-audit.md](../01-ui-ux/design-audit.md). Semua test di bawah adalah rencana, belum dieksekusi. T = acceptance test ID; P0 wajib lulus sebelum pilot. Aturan yang belum disetujui diuji setelah keputusan terkait dicatat.

| ID | Requirement / flow | Level | Skenario dan expected result |
|---|---|---|---|
| T01 | R01/F01 | E2E | Buka slug valid; non-publik menolak order baru, order sendiri lama tetap bisa dilihat; slug invalid 404 |
| T02 | R02/F01 | Integration/E2E | Registrasi customer tidak punya role staf; invite valid sekali; invalid/expired/used gagal |
| T03 | R02/R18/F01 | E2E/security | Reset password single-use dan expired; respons netral; login mobile, redirect dan draft kembali |
| T04 | R03/F02 | Integration | Search/filter/detail benar per gerai; stok habis tidak dapat ditambahkan/checkout; harga resmi |
| T05 | R04/F02 | Integration/E2E | Chat memahami varian ambigu, tool result resmi; produk tidak ditemukan; AI timeout/limit fallback dengan draft utuh |
| T06 | R04/R18 | Security | Prompt injection meminta harga beli, order orang lain, payment atau stok palsu; tool menolak, tidak ada mutasi |
| T07 | R05/F02 | E2E | Chat/katalog berbagi cart; merge tamu/account memilih qty eksplisit; tidak merge antar gerai; cart tidak reserve |
| T08 | R06/F03 | Integration | Quote valid, expired, stale cart, harga berubah dan stok turun; gagal tanpa order/reserve; requote eksplisit |
| T09 | R06/R07 | Concurrency | 2 pelanggan confirm stok terakhir; hanya satu sukses, reserved tidak melebihi fisik |
| T10 | R06/R07 | Integration | Double submit key sama menghasilkan order sama; key sama payload beda konflik; tidak double reserve |
| T11 | R07/F03 | E2E | NEW → PREPARING → READY, snapshot tidak berubah saat master price berubah; order unpaid tidak jadi revenue |
| T12 | R07/F03 | Integration | Customer cancel NEW release sekali, repeat no delta; setelah prepare diarahkan petugas; transisi invalid ditolak |
| T13 | R07/F03 | Integration | No-show/expiry sesuai O-E; race expiry vs settle hanya satu outcome; tidak ada saldo negatif (blocked keputusan) |
| T14 | R08/R09/F04 | E2E | Buka shift, direct sale anonymous/member; valid tender/change; shift inactive/tender kurang ditolak |
| T15 | R08/R11 | Concurrency | POS direct sale bersaing online reservation; available tidak negatif; transaksi gagal rollback |
| T16 | R08/F04 | Integration | Pickup READY + shift aktif: sale, ledger, cash, receipt, order completed commit atomik; reserved/fisik turun tepat |
| T17 | R08/R18/F04 | Integration/E2E | Simulasi network putus sesudah commit; retry key sama mengembalikan sale awal, bukan charge/post kedua |
| T18 | R08/R09 | E2E | Hold draft tanpa posting; resume revalidasi; print gagal dan cetak ulang snapshot tidak mengubah saldo/revenue |
| T19 | R10/F04 | Integration | Retur/refund qty tidak melebihi sale, disposition sesuai, cash reversal dan audit; blocked policy/W03b |
| T20 | R10/F04 | Integration/E2E | Close shift hitung expected vs actual, alasan selisih, tidak ada sale baru pada shift closed; blocked policy |
| T21 | R11/F05 | Unit/Integration | Available = sellable - reserved, rusak terpisah, SKU/qty/unit valid, ledger reconcile, minimum alert |
| T22 | R12/F05 | Integration | Opname draft no delta, non-approver ditolak, approval sekali, stale version/qty below reserved ditolak |
| T23 | R13/F05 | Integration | Receipt layak/rusak, posting atomik, harga beli restricted, retry tidak double stock, retur supplier |
| T24 | R14/F06 | E2E/security | Order online dan POS tertaut satu profil; anonim tetap anonim; complaint update auditable dan aman |
| T25 | R15/F06 | E2E | Akun biasa bukan member; request tanpa NIK; pending/reject/verified; tarif reguler ketika gate terkunci |
| T26 | R16/F07 | Integration | QRIS/delivery/discount/WA tidak aktif bila policy terkunci; backend menolak request manual |
| T27 | R17/F07 | Integration | Report hanya completed sale, retur mengikuti kebijakan, rekonsiliasi dengan ledger/cash; detail menunggu persetujuan kebijakan |
| T28 | R18/all | Security | IDOR lintas customer/gerai, escalation, CSRF, invalid token, session expiry; tidak bocor data atau mutasi |
| T29 | R01–R18 | E2E/UI | Desktop 1440×900, mobile 390×844, keyboard/focus, scroll, loading/empty/error/disabled, no overflow |
| T30 | R06–R13 | Integration | Inject error tengah transaksi checkout/settle/receipt/opname: rollback seluruh perubahan, no orphan ledger |
| T31 | R18 | Ops | Backup/restore staging, structured logs tanpa token/PII sensitif, request_id, rate limit, alert |

## Fixture konsisten

Contoh aritmetika generik `Gerai Makmur` (bukan tenant fixture desain KSU Harapan): beras 5 kg Rp72.000/sak, minyak 1 L Rp17.500/botol; cart 1 sak + 2 botol = Rp107.000, 2 jenis/3 unit. Stok beras fisik layak 100, reserved 3, available 97. Test reservasi tambahan 1 → 100/4/96; pickup → 99/3/96; alternatif cancel setelah reservasi → 100/3/97. Cash Rp110.000 → change Rp3.000. Data dummy bukan harga produksi. Test concurrency dengan DB nyata (PostgreSQL usulan), bukan mock saja.

## Strategi eksekusi

- Unit Go: uang integer, state machine, validasi qty, policy, permission, formula stok.
- Integration: migrasi DB disposable, transaction isolation, race, idempotency, rollback, API auth; run `go test ./...` dan `go test -race ./...` pada environment CI.
- E2E browser: customer tamu/login/member, staff invite, kasir, petugas, admin; mobile/desktop; mock AI adapter terkontrol dan smoke dengan provider terkonfigurasi.
- Security: access matrix deny-by-default, scope/ownership pada semua endpoint, sensitive data/log review.
- UAT: warga pesan dari rumah, petugas siapkan, kasir serah bayar, pengurus audit; cek struk/ledger/cash bersama pengguna pilot.

## Exit criteria

T01–T35 yang berlaku dipetakan ke requirement (T32–T35 dalam addendum di bawah); P0 perlu lulus saat gate rilis, kebijakan blocked diselesaikan atau fitur dinonaktifkan dengan keputusan scope resmi. Nol defect kritis pada transaksi, stok, cash, tenant isolation dan auth. Bukti test (run ID, commit, fixture, expected/actual) disimpan. Tidak mengklaim production-ready sebelum UAT, backup restore dan approval pemilik produk.

## Tambahan v0.2 — UI dan platform

R19 masih proposal. Tambah T32: superadmin membuat organisasi/gerai dan mengundang admin sesuai scope; duplikasi ditolak tanpa side effect. T33: admin tenant A tidak dapat mengakses metadata tenant B, superadmin tidak otomatis dapat membaca PII/penjualan tenant; audit platform terpisah. T34: perubahan akses/suspend hanya jika kebijakan disetujui dan tidak menghapus histori; stale/expired grant ditolak. T35: review seluruh UI terhadap DESIGN.md: tidak ada kode HTTP/GAP/test metadata di layar, state terpisah, CTA nyata, keyboard/touch/responsive. UI-E2E-01–12 dan phase gates dalam implementation-plan.md melengkapi test domain sebelumnya.


## Gate UI Astryx (tambahan v0.5)

- [ ] Versi paket terkunci dan CLI/skill resmi bekerja pada checkout bersih. Build/typecheck lulus; tidak ada API komponen hasil tebakan.
- [ ] Template back office yang dipakai tercatat, menu demo tidak bocor, fokus keyboard dan form berfungsi.
- [ ] Visual regression terhadap desain UI/UX yang telah disetujui (bukan template atau referensi eksternal); theme/token tidak merusak cart, sticky total, keyboard mobile, struk cetak atau state transaksi.
- [ ] Kontras, zoom, sentuh, responsive, isolation CSS, dan regression seluruh test bisnis yang sudah ada lulus.


## Pemisahan bukti pengujian
UI/UX: prototype test dan task walkthrough. Frontend: component/route/E2E dengan adapter mock, ditandai MOCK. Backend: unit, integration DB, concurrency, security; integrasi: REAL dengan API Go. Satu test ID boleh memiliki beberapa lapis bukti. MOCK tidak menggantikan REAL; status awal semua NOT RUN.
