# Ritel POS — Technical Requirements Document

> **Greenfield:** semua desain dan kode aplikasi dibuat baru; tidak ada repo, UI, API, database atau migrasi aplikasi existing. Referensi eksternal opsional; semua status pekerjaan belum dimulai.

Versi: 0.7 · Baseline desain / draft teknis untuk review · 26 November 2026

Dokumen induk produk: [PRD.md](../00-product/PRD.md). Keputusan produk yang masih terbuka tidak dianggap disetujui oleh spesifikasi teknis ini.

## 1. Tujuan dan sumber

Ritel POS menghubungkan belanja warga lewat chat AI atau katalog dengan pemrosesan pesanan, kasir POS, inventori dan CRM koperasi desa. Pesanan online adalah reservasi barang, bukan penjualan lunas. Pilot: ambil di gerai, bayar tunai saat pengambilan, satu catatan stok dan transaksi.

Sumber kebutuhan: PRD dan app-flow proyek greenfield. ID requirement, skema, endpoint dan keputusan teknis adalah usulan spesifikasi, bukan bukti implementasi. Lihat [coverage checklist](../01-ui-ux/design-audit.md).

## 2. Scope dan kebijakan

| Kebijakan | Pilot | Sumber |
|---|---|---|
| Pickup & pembayaran | Pickup di gerai, tunai di kasir | 00–03, 06 |
| Harga | IDR integer, harga reguler default; tarif anggota terkunci sampai persetujuan O-05 | 02–03, 06 |
| Keanggotaan | Verifikasi pengurus atas nomor buku induk; tidak mewajibkan NIK | 01–03, 06 |
| Pengadaan | Penerimaan langsung berdasarkan surat jalan; PO formal tahap lanjut | 06 |
| Satuan | Bilangan bulat per satuan jual; konversi grosir/eceran ditunda (O-09) | 06 |
| AI | Tool terbatas; contoh 20 pesan/sesi, timeout >45 detik, fallback katalog | 03, 06 |
| Ditunda | Pengiriman dan QRIS (O-02/O-03), notifikasi eksternal (O-10), tarif khusus anggota, PO formal, konversi satuan | 06 |
| Di luar scope | Simpan pinjam, SHU, akuntansi penuh | 06 |

## 3. Aktor dan otorisasi

Matriks berikut usulan minimal; hak detail, pemisahan approver dan role resmi perlu disetujui pengurus.

| Aksi | Tamu | Pelanggan/member | Kasir | Petugas stok/pesanan | Admin/pengurus |
|---|---|---|---|---|---|
| Katalog, chat, draft cart | Ya | Ya | — | — | — |
| Quote/konfirmasi order dan lihat pesanan sendiri | Tidak; login customer diperlukan | Quote/confirm perlu email terverifikasi; history owner-only | — | — | — |
| Ajukan verifikasi anggota | — | Ya | — | — | Review |
| Buka shift, transaksi, pickup | — | — | Ya | — | Sesuai izin |
| Siapkan order, tandai siap | — | — | Sesuai izin | Ya | Sesuai izin |
| Penerimaan / opname draft | — | — | — | Ya | Ya |
| Posting / approval stok dan retur | — | — | Sesuai izin | Sesuai izin | Sesuai izin |
| Harga beli, kebijakan, undangan, audit | — | — | Terbatas | Terbatas | Sesuai izin |

Terapkan authorization server-side untuk tiap aksi dan resource; akses staf hanya lewat undangan resmi. Role member adalah status bisnis, bukan izin staf. Semua resource terikat koperasi/gerai; data pelanggan hanya milik sendiri, staf hanya scope yang diotorisasi. Pembeli kasir anonim tidak membutuhkan akun.

## 4. Functional requirements

Semua requirement merupakan spesifikasi kandidat untuk produk baru. P0 wajib untuk pilot; detail kebijakan yang belum disetujui tidak boleh diaktifkan. Tidak ada screen yang dianggap sudah dibuat.

| ID | Prioritas | Requirement & acceptance minimum | Rujukan |
|---|---|---|---|
| R01 | P0 | Landing desktop/mobile; buka gerai berdasarkan slug, katalog publik, akses staf terpisah; gerai non-publik menolak order baru tanpa memutus order lama | PRD / app-flow |
| R02 | P0 | Login, daftar akun pelanggan, aktivasi undangan staf (A01); registrasi publik tidak memberikan role staf. Mobile dan recovery perlu dicek | PRD / app-flow |
| R03 | P0 | Katalog kategori, pencarian nama/SKU, detail produk, harga resmi dan stok tersedia per gerai | PRD / app-flow |
| R04 | P0 | AI mencari produk, varian, harga, stok, memperbarui draft cart melalui tools, membaca status order milik pelanggan, fallback katalog, bantuan petugas; AI tidak mengubah order diproses atau membayar otomatis | PRD / app-flow |
| R05 | P0 | Satu draft cart chat/katalog per scope, kuantitas integer, guest cart merge eksplisit saat login; draft belum reservasi | PRD / app-flow |
| R06 | P0 | Server quote berisi harga/qty/version/expiry; konfirmasi hanya bila valid, konflik harga/stok diberitahu; cegah order ganda | PRD / app-flow |
| R07 | P0 | Order masuk mereservasi stok; disiapkan → siap diambil; pelanggan lihat kode, snapshot item, tagihan, timeline; pembatalan pelanggan hanya sebelum disiapkan | PRD / app-flow |
| R08 | P0 | POS direct sale dan pickup memakai inventori sama; shift aktif, kas tunai, kembalian, penyelesaian atomik satu kali; struk W03 dan cetak ulang tanpa mutasi | PRD / app-flow |
| R09 | P0 | Buka shift, kas awal, hold draft lokal tanpa posting; cetak ulang arsip | PRD / app-flow |
| R10 | P0 | Tutup shift, rekonsiliasi, retur/refund W03b, audit selisih; detail kebijakan perlu persetujuan pengurus | PRD / app-flow |
| R11 | P0 | Master produk kategori SKU satuan dan minimum, saldo stok W05, ledger W05b; rusak/kedaluwarsa terpisah; tersedia = fisik layak - reservasi | PRD / app-flow |
| R12 | P0 | Opname W05c: draft hitung fisik, alasan selisih, approval SA-07, posting sekali; konflik reservasi tidak boleh membuat saldo negatif | PRD / app-flow |
| R13 | P0 | Supplier/penerimaan W06: surat jalan, qty layak/rusak, harga beli privat, penolakan/retur pemasok, posting atomik satu kali | PRD / app-flow |
| R14 | P0 | Profil pelanggan W07, segmen aktif/reguler/anonim, riwayat order dan POS tertaut, riwayat bantuan/keluhan | PRD / app-flow |
| R15 | P0 | Portal member C08/FL-05 dan review W08; nomor anggota, status terverifikasi, riwayat transaksi; status pending/ditolak perlu cek | PRD / app-flow |
| R16 | P0 | Kebijakan sistem SA-05, pickup tunai, flag fitur terkunci, konfigurasi AI, notifikasi in-app stok/pesanan; akses admin | PRD / app-flow |
| R17 | P0 | Ringkasan, laporan penjualan berdasarkan transaksi lunas, rekonsiliasi dan audit trail; cakupan detail belum diverifikasi | PRD / app-flow |
| R18 | P0 | Recovery auth, session expired, izin ditolak, koneksi putus, status transaksi tidak pasti; mencegah retry ganda dan kebocoran scope | PRD / app-flow |

## 5. Business invariants

- BR-01: `available = sellable_on_hand - reserved`; `0 <= reserved <= sellable_on_hand`. Non-sellable tidak masuk stok layak jual. Definisi fisik pada UI harus eksplisit.
- BR-02: Cart dan quote tidak mengubah saldo/reservasi. Konfirmasi order memvalidasi quote dan mengambil reservasi dalam satu transaksi DB. Jika stok tidak cukup, tidak ada reservasi parsial tersembunyi.
- BR-03: Pembatalan valid melepaskan reservasi tepat sekali; perubahan setelah disiapkan melalui petugas dengan kebijakan yang disetujui. Batas pickup dan no-show masih keputusan terbuka.
- BR-04: Pickup sukses mengurangi stok layak dan reservasi dengan jumlah yang sama, menulis transaksi tunai, ledger dan struk snapshot secara atomik. Direct sale hanya memakai available.
- BR-05: Order belum lunas tidak dihitung sebagai pendapatan penjualan. Struk historis tidak berubah saat harga master berubah; cetak ulang tidak memposting penjualan.
- BR-06: Posting penerimaan, opname, retur, checkout dan settlement harus idempotent; setiap mutasi berjejak aktor, gerai, waktu, referensi, alasan dan delta.
- BR-07: Cash tender >= tagihan, kembalian = tender - tagihan, semua jumlah uang integer IDR. Kebijakan retur/selisih kas harus disetujui sebelum pilot.
- BR-08: Data harga/stock dari backend; AI tidak mengarang atau memanggil action yang tidak diizinkan. Harga dan membership tidak boleh dikontrol prompt klien.
- BR-09: Produk, order, cart, stok, shift, transaksi dan customer dibatasi scope; validasi ownership pada setiap ID yang diterima server.

## 6. Arsitektur usulan

Go backend modular monolith + PostgreSQL sebagai pilihan awal (belum dikunci), REST JSON, web frontend responsif (target React 19+ dengan Astryx; pemilihan stack greenfield melalui ADR; lihat ASTRYX-GUIDE.md). Modul: identity/scope, catalog, inventory, cart/quote, order/fulfillment, POS/shift, procurement, membership/CRM, AI adapter, policy/reporting/audit. Frontend customer dan staf berbagi API, bukan database langsung. Transaksi PostgreSQL dan row lock atau update bersyarat pada stok, locking order konsisten, unique constraint pada settlement, ledger append-only, idempotency key dengan hash request dan response tersimpan. Jangan menahan lock DB saat panggilan model AI. Side effects seperti notifikasi diproses setelah commit (outbox jika diperlukan). Real-time dapat polling/SSE; pilih berdasarkan kebutuhan pilot. Multi-gerai harus scope-aware sejak awal; keputusan isolasi tenant fisik belum ditetapkan.

## 7. Data model konseptual (usulan)

| Entity | Atribut inti / relasi |
|---|---|
| Cooperative, Store | id, slug unik sesuai aturan routing, timezone, publication status, policy |
| User, StaffGrant, StaffInvitation | identitas, password hash, role+scope, token hash/expiry/consumed_at |
| Customer, MemberRequest, Membership | user, cooperative, nomor buku induk, review status, reviewer |
| Product, Category, StoreProduct | SKU, unit, price IDR, sellable flag, min stock |
| StockBalance, Reservation, StockLedger | store_product, sellable_qty, non_sellable_qty, reserved_qty; order line; delta dan ref immutable |
| Cart, CartItem, Quote, QuoteLine | guest/account scope, qty, version, price snapshot, expiry |
| Order, OrderLine, OrderEvent | customer, store, snapshot, fulfillment status, payment state, pickup code |
| Shift, Sale, SaleLine, CashEntry, Receipt | cashier, opening cash, tender/change, order optional unik, receipt snapshot |
| Supplier, GoodsReceipt, GoodsReceiptLine | surat jalan, qty layak/rusak, unit cost privat, posting status |
| Stocktake, StocktakeLine, Return | count, expected/version, approval, disposition, reason |
| ChatSession, ChatMessage, Complaint | customer/scope, tool result reference, complaint status, actor |
| Policy, AuditEvent, IdempotencyRecord | feature flags, actor/action/resource, correlation ID, request hash |

Constraints: foreign keys, nonnegative saldo/qty, integer money, unique active shift per cashier sesuai kebijakan, unique settlement per order, quote/version checks, unique posting ref per ledger line, role grants scoped. Jangan hardcode contoh Gerai Makmur sebagai tenant produksi.

## 8. API contract awal (usulan, /api/v1)

| Domain | Endpoint kandidat |
|---|---|
| Identity | POST /auth/login, /auth/register, /auth/invitations/accept, /auth/password/reset-request, /auth/password/reset; GET /me |
| Public | GET /stores/{slug}, /stores/{slug}/products, /products/{id} (scope gerai) |
| AI | POST /chat/sessions, /chat/sessions/{id}/messages; GET /chat/sessions/{id} |
| Cart | GET /cart, PUT /cart/items/{id}, POST /cart/merge, POST /cart/quote |
| Orders | POST /orders (quote_id + idempotency key), GET /orders, GET /orders/{id}, POST /orders/{id}/cancel, /prepare, /ready |
| POS | POST /shifts/open, /shifts/{id}/close, /sales, /orders/{id}/settle, /sales/{id}/returns; GET /sales/{id}/receipt |
| Inventory | GET /stock, /stock/ledger; POST /stocktakes, /stocktakes/{id}/approve, /goods-receipts, /goods-receipts/{id}/post |
| CRM | GET /customers/{id}; POST /membership/requests, /membership/requests/{id}/review; POST /complaints |
| Admin | GET/PATCH /policies, GET /reports/sales, /audit; POST /staff/invitations |

Store scope diturunkan dari route/session/grant dan divalidasi ulang. Error JSON `{code,message,field_errors,request_id}`; 401/403/404 untuk akses, 409 konflik versi/stok/state, 422 input, 429 limit, 503 sementara. Contoh kode: QUOTE_EXPIRED, PRICE_CHANGED, STOCK_INSUFFICIENT, ORDER_STATE_CONFLICT, SHIFT_REQUIRED, IDEMPOTENCY_CONFLICT. Settlement tidak pasti: cek resource status/retry key sama; jangan membuat sale baru.

## 9. NFR dan security (usulan)

TLS, hash password yang kuat (Argon2id/bcrypt dengan parameter teruji), cookie sesi HttpOnly/Secure/SameSite + CSRF bila cookie auth, reset token satu kali dan kedaluwarsa, rate limit auth/chat, server-side validation, redaksi PII dan token pada log, audit akses perubahan sensitif, backup dan uji restore. Harga beli dan data anggota hanya role yang berhak. AI tool allowlist, schema validation dan ownership check; prompt tidak boleh memberi izin tambahan. Uji akses lintas gerai dan lintas customer. Jangan menyimpan data yang tidak dibutuhkan (NIK tidak diwajibkan desain). Tetapkan retensi chat, transaksi dan audit sebelum produksi. Usulan target p95 non-AI <500 ms pada beban pilot yang disepakati; ukur, jangan mengklaim SLA tanpa data.

## 10. Gate keputusan sebelum development final

Lihat [design-audit.md](../01-ui-ux/design-audit.md) untuk GAP-01–18 dan keputusan terbuka. P0 minimal: quote TTL, no-show/expiry, status cancel setelah prepare, konflik stock/settlement, auth recovery/mobile, aturan refund/shift, definisi scope & permission. Selesaikan review kebijakan dan coverage operasional. Lulus [testing-guide.md](../04-integration/testing-guide.md) sebelum pilot.

## 11. R19 — Superadmin platform (proposal baru)

Atas permintaan pengguna, tambahkan UI superadmin untuk metadata organisasi/gerai, provisioning admin organisasi, pengelolaan akses platform dan audit platform. Ini bukan role admin gerai dan tidak otomatis memberi hak melihat transaksi/PII seluruh tenant. Model scope, kebijakan suspend/reactivate, slug uniqueness, undangan admin dan pemisahan grant harus disetujui sebelum implementasi produksi. Tidak mencakup billing SaaS, impersonation, penghapusan data historis atau layanan observability baru. Kontrak konseptual: list/detail/create/update organisasi dan gerai, list/create/revoke invitation/grant berizin, read audit platform; semua server-side authorization dan audit. Lihat UI-PL dalam [screen-registry.md](../01-ui-ux/screen-registry.md); urutan desain di [implementation-plan.md](../01-ui-ux/implementation-plan.md).

Semua state reset, auth mobile, konflik harga/stok, quote expiry, no-show, status member, profil dan empty search harus dirancang dan diuji; tidak ada sign-off sebelumnya.


## 12. Boundary delivery
TRD dan kontrak kandidat tersedia sebelum frontend untuk mock. Implementasi Go baru dilakukan setelah gate frontend; finalisasi kontrak bersama, revisi mock dan frontend secara terkendali. Jangan memindahkan harga, otorisasi, stok, settlement atau audit ke browser. Tidak ada asumsi repo atau server sudah berjalan.

## 13. D1–D12 amendment — 29 November 2026

[Product-owner record](../00-product/customer-auth-checkout-approved.md) authorizes Stage 02 mock behavior; this TRD edit is specification reconciliation, **not Go implementation or contract/security sign-off**.

- R02/R05: customer identity separate from staff; verified email required for quote/create. Guest draft IDs/quantities only, local seven-day expiry, explicit same-store duplicate resolution; no silent clamp or discard. Mock registration is unverified; password recovery returns neutral, truthful no-delivery response.
- R06/BR-02: five-minute immutable quote, revalidated at confirmation; quote has no reservation. All lines validate before any reservation/order write. Price/stock conflict or expiry returns reviewable affected lines and requires a fresh quote/confirmation.
- R07/BR-03: customer owner cancellation only NEW; release once. Post-preparation cancellation/no-show/automatic release disabled. Twenty-four-hour READY deadline is a proposal, not an enabled transition.
- R08/BR-04/05: Operations prepare/ready; authorized store cashier and active shift settle cash. One settlement per order, atomic inventory/cash/receipt/report effect, unpaid orders excluded from revenue.
- BR-06/09: customer/create/cancel and staff/settlement keys scoped by principal/store/operation, canonical hash mismatch conflicts, status query before retry, durable order/settlement uniqueness beyond key expiry.
- D9/D10: new eight-digit numeric codes unique among active store orders, five failures per order per 15 minutes; invalid after cancel/settlement. Code is not a staff grant. Owner DTO allowlist excludes internal SKU, HPP, staff notes/audit; receipts only after payment; historical access survives closure.

### Candidate customer API refinement (not a deployed HTTP API)

Typed executable mock signatures are in `frontend/src/application/contracts/customer.ts` and `api.ts`; transport mapping below remains for FE/BE review:

| Resource | Candidate HTTP mapping | Rules |
|---|---|---|
| Customer identity | POST /customer/auth/login, /register, /refresh, /logout, /password/reset-request, /password/reset | Separate principal, rotation/revocation; neutral recovery |
| Profile | GET/PATCH /customer/me | Derive owner from session; immutable verified email in current mock profile editor |
| Store cart | GET/PUT /customer/stores/{storeId}/cart; POST .../cart/merge | Integer lines, explicit choices, no reservation |
| Quote | POST /customer/stores/{storeId}/quotes | Verified customer; expiresAt; affected-line conflict details |
| Create/status | POST /customer/stores/{storeId}/orders; GET .../order-requests/{key} | quoteId + key; original request retained through uncertainty |
| Owner orders | GET /customer/orders, /customer/orders/{id}; POST .../{id}/cancel | Owner-safe allowlist, NEW cancellation; non-enumerating missing/foreign |
| Pickup | POST /stores/{storeId}/orders/{id}/pickup-verification, /settlement | Authorized staff, rate-limited code, settlement key/hash and active shift |

Proposed settings pending production security review: 15-minute access, rotating 30-day refresh with 12-hour idle, 30-minute one-use reset, 90-day idempotency retention. No real email provider, secure token storage, DB locking/concurrency, transport security or production durability is proven by the mock. Other open policies in §10 remain blocked unless specifically resolved by D1–D12. G1/G2 remain unchanged.
