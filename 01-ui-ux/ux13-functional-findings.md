# UX-13 — Temuan audit fungsional lintas peran

**27 November 2026 · Stage 01 · DRAFT / G1 Pending · Figma read-only.** Ini audit desain dan kontrak kandidat, bukan hasil user task test, frontend, backend, tenant isolation, atau security review. Tidak ada daftar 25 journey UX-13 yang eksplisit di repo (`screen-registry.md` sampai UX-12 sebelum audit ini; `handoff-ux10-ux12-integration.md` merekam status historis sebelum UX-13). Tabel ini menyusun **25 skenario kandidat** dari PRD §7, app-flow F01–F08, registry UX-01..12, dan T01–T35; parent harus mengonfirmasi apakah ini sesuai daftar yang diminta. Kode status: **L** = node/reaction spesifik terbaca langsung pada Figma live (bukan task pass); **D** = hanya dokumen/fixture/registry; **P** = policy-gated; **U** = kelanjutan tugas atau runtime belum diuji. Semua skenario tetap U pada lapis frontend/backend dan task walkthrough.

## Bukti langsung yang terbatas

File Figma `e7EEYLU4Z3V6CxIwEXPoXw`: pages `01 Platform Admin` `2:2`, `02 Staff Admin` `2:3`. Membaca node melalui Desktop Bridge secara read-only; reaction yang berhasil dibaca: dashboard staff `5:7504` → Kasir `19:27605` dan Pesanan `19:26558`; POS `19:27776` ModePickup `19:27839` → `19:28585`; pemulihan POS `19:32936` tombol `19:33228` → sukses `19:30473`; login pelanggan `29:70110` tombol `29:70149` → merge `29:70334`; merge tombol `29:70471` → checkout `29:79073`; forgot-password `29:70536` tombol `29:70562` → sent `29:70566`; mobile recovery `29:76103` tombol `29:76136` → status `29:75793`; laporan `25:42981` action ekspor `25:43095` → `25:61254`; settings `25:41158` link organisasi `25:41279` → `5:8520`. Target merupakan **destination ID reaksi**, bukan bukti tindakan aktual atau otorisasi. Query subtree lanjutan timeout; jangan menafsirkan link lain sebagai telah diverifikasi.

## 25 skenario kandidat dan batas bukti

| # | Perjalanan dan acuan | Layar/state & temuan | Bukti / status | Hal yang belum terbukti |
|---|---|---|---|---|
| 01 | Platform login → organisasi → buat gerai → undang admin (F08, T32) | `UI-PL-02/03/07/09` pada `2:2`; R19 proposal | L node `2:1752`, `2:3666`, `2:3879` ada; D | Seluruh rantai/create, validasi duplikat, grant nyata U/P |
| 02 | Platform audit/403; tenant tidak terbaca (T33–34) | `UI-PL-10` `29:78807`, audit platform terpisah | L frame dan reaksi nav; D | Tenant isolation, redaksi, deny mutation U/P |
| 03 | Staff invite → aktivasi → pilih scope (F01, T02–03) | `UI-AU-04/10`, `UI-AD-04`; pada `29:72782` pilihan Barat `29:72815` menuju login `29:72661` | L reaction tersebut; D | Token single-use, pemilihan scope sah, alasan kembali ke login U |
| 04 | Admin ringkasan → tim, grant, publikasi (F07, T26) | `UI-AD-01/03..09`, `UI-ST-01`; `5:7504` ke approval/POS/orders | L sebagian nav; D/P | Grant, last-admin guard, publish dan histori U |
| 05 | Customer pilih slug valid/non-publik/invalid (F01, T01) | `UI-CU-02/23`; keputusan UX-13B: `/s/sembako-barat` kanonik, `/s/harapan-barat` alias — kanvas sudah diselaraskan 27 Nov 2026 (16 node kanonik, 0 alias) | L teks `2:2279`, `2:4720`, `29:73982`; D/P | Alias/redirect, isolasi order lama, 404 dan gerai non-publik U; route belum diimplementasikan |
| 06 | Katalog search/detail, stok habis (F02, T04) | `UI-CU-06/07`, Gula available 0 | D; L keberadaan katalog `29:77575` via reaksi header | Search/error, data resmi dan larangan tambah U |
| 07 | AI varian ambigu → cart bersama; fallback (F02, T05–06) | `UI-CU-03/04/05/08`, `29:76815`, `29:77285`, `29:78265` | L frame/reaction sebagian; D | AI tool allowlist, PII/HPP/ownership, persistence cart U |
| 08 | Guest login → pilih merge → lanjut checkout (F01–02, T07) | `UI-AU-01` `29:70110` → `UI-CU-09` `29:70334` → `UI-CU-10` `29:79073` | L dua hop reaksi eksplisit; D | Qty per item, versi, cross-store merge dan auth U |
| 09 | Checkout quote → stok/harga berubah/expired (F03, T08) | `UI-CU-10/11`; requote & re-review | L frame `29:79073`,`29:79184`; D/P (TTL) | Tidak mengikuti link/stimulus lengkap; backend quote U |
| 10 | Submit order double/race → satu reservasi (F03, T09–10) | `UI-CU-12` `29:79292`, status unpaid | L frame; D | Race/idempotency/atomicity U |
| 11 | Order NEW → prepare → READY (F03, T11) | `UI-OR-01/02/03/04` `19:26558`,`19:27111`, `ORD-2026-0211` | L frame/nav orders; D | Checklist, event server, stok tak terpotong saat prepare U |
| 12 | Customer cancel NEW vs post-prepare/expiry (F03, T12–13) | `UI-CU-15`, `UI-OR-07/08`; `ORD-2026-0209` historis | D/P | Release sekali, kebijakan no-show/race settle U |
| 13 | Kasir buka shift → POS direct sale → tunai → struk (F04, T14–15) | `UI-POS-01/02/05/06`, `19:27605`,`19:27776`,`19:30158` | L frame dan dashboard→POS; D | Shift/tender/ledger/cash atomicity U |
| 14 | POS hold/resume, stok/harga revalidasi (F04, T18) | `UI-POS-04`, draf non-reservasi | D | Hold tidak posting, resume conflict U |
| 15 | Pickup READY → kasir settle → struk (F04, T16–17) | `UI-OR-05/06`, POS `19:28585`; mode POS `19:27839` menuju pickup | L hop; D | One-time settlement, scope store, ledger/receipt U |
| 16 | Putus koneksi saat bayar → cek status; print ulang (F04, T17–18) | `UI-POS-05` recovery `19:32936` → `19:30473`; `UI-POS-08` arsip | L tombol cek status; D | Tidak double charge/reprint tanpa mutasi U |
| 17 | Retur/refund dan close shift/selisih (F04, T19–20) | `UI-POS-09/11/12`, `RET-2026-004` pending | D/P | Approval, disposition, cash reversal dan penutupan U |
| 18 | Inventory 4 bucket → ledger → guard reservasi (F05, T21) | `UI-IN-06/07/08`, beras 100/3/97/nonlayak2 | L frame `19:36764`; D | Saldo DB/ledger dan isolasi per gerai U |
| 19 | Opname draft → review konflik → approve (F05, T22) | `UI-IN-09/10/11`, `19:38074`,`19:38348` | L frame draf; D/P approver | Draft no delta, stale version & reserve floor U |
| 20 | Supplier draft → posting sekali → ledger (F05, T23) | `UI-SU-05/06` `25:54584`,`25:55453`,`25:55854`; snapshot C terpisah | L ketiga frame; D | Idempotency, restricted cost, transaksi DB U |
| 21 | CRM linked history → keluhan; anonim terpisah (F06, T24) | `UI-CR-02/11`, `UI-CU-17`, `#KLH-2026-042` | D | Catatan internal tak bocor dalam API, ownership U |
| 22 | Ajukan anggota → pengurus review → status (F06, T25) | `UI-CU-20/21`, `UI-CR-07/08`; harga reguler | D/P revisi & tarif khusus | Validasi grant/review ganda dan status server U |
| 23 | Admin laporan & scope → export (F07, T27–28) | `UI-RP-01` `25:42981`, export `25:43095` → `25:61254` | L hop ekspor; D/P | Revenue reconcile, redaksi biaya/PII, cross-tenant U |
| 24 | Auth reset/session expired/403 (F01, T03/T28) | `UI-AU-05` `29:70536` → `29:70566`; `UI-AU-09/12` `29:72952` | L forgot hop + 403 frame; D | Neutral email response, one-use token, safe restore U |
| 25 | Mobile chat/cart/checkout → offline recovery (T29/T35) | `UI-MB-CU-01` `29:74184`; `UI-MB-CU-10` `29:76103` → `29:75793` | L recovery hop; D | Device ergonomics, keyboard, no overflow, submit result U |

## Rekonsiliasi fixture (bukan transaksi dieksekusi)

- Snapshot **A** (`fixture-ux07-ux09.md:8,28–42`): SHF-081 42 sale lunas = Rp4.825.000 (direct 34/Rp3.975.000 + pickup 8/Rp850.000); 9 order unpaid = Rp542.000 (NEW 3/Rp154.500, PREPARING 2/Rp71.500, READY 4/Rp316.000). Kas awal Rp300.000 → expected Rp5.125.000, hitung Rp5.120.000 → −Rp5.000, **belum tutup shift**. Rice 100 layak − 3 reserved = 97 tersedia; `ORD-2026-0211`/`AMB-4821`: 1 beras Rp72.000 + 2 minyak 1 L Rp35.000 = Rp107.000 **belum lunas**. Gula 2−2=0, stok habis; nonlayak tidak dijual. 8 SKU dan kuantitas reservasi per item cocok dengan sembilan order aktif pada fixture.
- Snapshot **B** (`fixture-ux07-ux09.md:9`): *direct* `TRX-081-043` +Rp107.000 → **43 sale/Rp4.932.000**, direct35/Rp4.082.000 + pickup8/Rp850.000; expected cash Rp5.232.000. Jangan menghitungnya sebagai pickup `ORD-2026-0211`, dan jangan gunakan hitung kas A sebagai count B tanpa penghitungan baru.
- Snapshot **C** (`fixture-ux07-ux09.md:10`): penerimaan terpisah 10:12 WIB, berdasar A, **bukan B+C**. Gula 20 diterima fisik, 19 layak + 1 ditolak; Minyak 2 L 12 layak; nilai diterima 19×15.800 + 12×30.800 = **Rp669.800**; Rp15.800 ditolak, tidak jadi stok/utang. Setelah posting: Gula fisik layak 21/reserved2/tersedia19/nonlayak1; Minyak 2 L 17/2/15/0. Draft tidak mengubah saldo.
- `RET-2026-004` Rp18.500 **ajuan**, refund tercatat Rp0; jangan mengurangi gross/net A atau kas. Struk historis `ORD-2026-0194`/`TRX-079-018` Rp142.000 mempertahankan Kecap 2×Rp22.000, bukan harga kini Rp18.500. `ORD-2026-0209` no-show historis untuk review kebijakan, **bukan** reservasi aktif ke-10.
- `testing-guide.md:41` memakai contoh `Gerai Makmur` dengan rumus jumlah beras yang serupa; itu contoh test lama, bukan bukti tenant sama. Perlu penyelarasan fixture sebelum menjalankan test, bukan mengubah fixture sumber selama audit.

## Tindak lanjut untuk main agent / pemilik produk

1. Putuskan PD-05/O-B slug Barat dan status non-publik; lihat `product-decision-log.md`. Simpan URL lama/alias dan akses order lama bila diperlukan. Tidak ada perubahan Figma/fixture oleh auditor.
2. Konfirmasi daftar/acceptance **25 perjalanan UX-13**; tabel di atas kandidat terstruktur, bukan klaim tugas yang sudah diuji. Setelah kanvas stabil, jalankan walkthrough hop-by-hop desktop/mobile dengan pengguna, dokumentasikan hasil per journey dan node tujuan aktual; jangan menyamakan adanya link dengan task success.
3. Sahkan/disable policy P0 dan matriks grant, lalu verifikasi T01–T35 sesuai lapisan: prototype UX, mock FE, Go/DB integration/security, REAL E2E/UAT. G0/G1 tetap Pending sampai pemilik gate menyetujui; tidak melanjutkan Stage 02.
