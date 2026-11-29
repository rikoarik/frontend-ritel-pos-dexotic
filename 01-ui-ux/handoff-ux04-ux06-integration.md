# Cross-Module Integration & QA Handoff — UX-04, UX-05 & UX-06

Status: **DRAFT / PENDING REVIEW** (Gate `G1` Pending; fitur berlabel kebijakan terbuka tetap dikunci / hanya simulasi tinjauan; **belum melanjutkan ke UX-07** sebelum review UX-04..06 disetujui).

- **Figma File:** `Ritel POS — UI/UX` (`https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel%20POS%20%E2%80%94%20UI%2FUX`)
- **Figma Page:** `02 Staff Admin` (`2:3`) — Sections `01`–`22` (`101` frames total), dengan cakupan UX-04..06 (`Sec 11–22`, **`56` frames**: `18` UX-04 + `18` UX-05 + `20` UX-06) + komponen shared di `00 Foundations & Components` (`0:1`, `17:26405`, `2:98`).

---

## 1. Consolidated Flow Starting Points (`02 Staff Admin` `2:3`)

Seluruh alur interaktif pada halaman `2:3` dirapikan menjadi tepat **`10` Flow Starting Points** (Desktop `1440×900` & Mobile `390×844` untuk masing-masing modul UX-02..UX-06), serta terhubung silang melalui `WorkspaceSideNav` (`3:5908` / `6:16698`) dan tautan aksi lintas modul:

| # | Flow Name | Starting Frame ID | Entry Screen |
|---|---|---|---|
| 1 | `UX-02 Admin Organisasi (Desktop 1440)` | `5:7504` | `UI-AD-01 / Dashboard Operasional` |
| 2 | `UX-02 Admin Organisasi (Mobile 390)` | `5:10838` | `UI-AD-01 / Mobile Dashboard` |
| 3 | `UX-03 CRM & Keanggotaan (Desktop 1440)` | `7:21908` | `UI-CR-01 / Ringkasan & Segmen CRM` |
| 4 | `UX-03 CRM & Keanggotaan (Mobile 390)` | `7:25963` | `UI-CR-01 / Mobile Direktori CRM` |
| 5 | `UX-04 Kasir POS (Desktop 1440)` | `19:27605` | `UI-POS-01 / Buka Shift Kasir` |
| 6 | `UX-04 Kasir POS (Mobile 390)` | `19:36504` | `UI-POS-02 / Terminal Kasir Seluler` |
| 7 | `UX-05 Pesanan Online (Desktop 1440)` | `19:26558` | `UI-OR-01 / Antrean Pesanan Online` |
| 8 | `UX-05 Pesanan Online (Mobile 390)` | `19:34528` | `UI-OR-01 / Antrean Pesanan Seluler` |
| 9 | `UX-06 Produk & Inventori (Desktop 1440)` | `19:33357` | `UI-IN-01 / Direktori Produk & Katalog SKU` |
| 10 | `UX-06 Inventori & Opname (Mobile 390)` | `19:39947` | `UI-IN-14 / Peringatan Stok Minimum (Mobile)` |

---

## 2. Shared Data Invariants & Canonical 8-SKU Parity Matrix

Seluruh layar POS (`19:27776`, `19:28162`, `19:28585`, `19:36504`, `19:36645`), Pesanan Online (`19:26558..19:34681`), dan Produk/Inventori (`19:33357..21:40448`) memakai sumber data master tunggal di `Toko Harapan Pusat`:

| SKU | Nama Produk | Barcode EAN-13 | Satuan | Harga Jual | HPP Privat (UX-06 saja) | Fisik Layak | Reservasi | Tersedia Jual | Non-Layak | Catatan Keterkaitan Lintas Modul |
|---|---|---|---|---|---|---|---|---|---|---|
| `BRS-PND-5KG` | Beras Pandan Wangi 5 kg | `8991002100451` | `sak` | `Rp 72.000` | `Rp 64.500` | `100` | `3` | `97` | `2` | Draf `OPN-2026-019` (`19:38348`, `5:10244`), `ORD-2026-0211` (`1 sak`), `ORD-2026-0208` (`2 sak`), `TRX-081-043` |
| `MYK-GRG-1L` | Minyak Goreng 1 L | `8991002100112` | `botol` | `Rp 17.500` | `Rp 15.200` | `48` | `6` | `42` | `0` | `ORD-2026-0211` (`2 botol`), `TRX-081-043` (`2 botol`) |
| `MYK-GRG-2L` | Minyak Goreng 2 L | `8991002100129` | `pouch` | `Rp 34.000` | `Rp 30.800` | `5` | `2` | `3` | `0` | Alert menipis `UI-IN-14` (`min 10`), konflik POS `19:35765` (`minta 4 vs maks 3`), `ORD-2026-0214` (`2 pouch`) |
| `GUL-PAS-1KG` | Gula Pasir Putih 1 kg | `8991002100307` | `bungkus` | `Rp 17.000` | `Rp 15.800` | `2` | `2` | `0` | `1` | Disabled di POS (`Habis Jual · 2 Direservasi`), `ORD-2026-0214` (`2 bks`), blocked guard `UI-IN-13` (`19:39300`), alert `UI-IN-14` |
| `KCP-MNS-550` | Kecap Manis 550 ml | `8991002100512` | `botol` | `Rp 18.500` | `Rp 19.000` | `26` | `2` | `24` | `0` | Retur `RET-2026-004` (`19:32518`); order historis `ORD-2026-0194` (`19:27356`) menjaga snapshot harga saat beli `Rp 22.000` |
| `TLR-AYM-1KG` | Telur Ayam Negeri 1 kg | `8991002100604` | `kg` | `Rp 28.000` | `Rp 24.500` | `18` | `2` | `16` | `1` | Alert buffer `+4` (`UI-IN-14`), `ORD-2026-0213` (`1 kg ✓`), `ADJ-2026-012` (`1 kg` pecah) |
| `GRM-DPR-500` | Garam Dapur 500 g | `8991002100710` | `bungkus` | `Rp 4.500` | `Rp 3.400` | `65` | `0` | `65` | `0` | Tersedia aman di POS & katalog |
| `TPG-TRG-1KG` | Tepung Terigu 1 kg | `8991002100826` | `bungkus` | `Rp 13.000` | `Rp 10.800` | `38` | `2` | `36` | `3` | Shortage `UI-OR-03` (`19:28796`, rak `1/2` karena `OPN-2026-017` `-3 bungkus` kedaluwarsa) |

---

## 3. Cross-Module Handshake Architecture (`UX-02 ↔ UX-03 ↔ UX-04 ↔ UX-05 ↔ UX-06`)

1. **Workspace Navigation Parity (`Sec 01–22`):**
   - Seluruh `WorkspaceSideNav` expanded (`3:5908`) dan collapsed rail (`6:16698`) di `2:3` saling menautkan `Ringkasan` (`5:7504`), `Persetujuan` (`5:10019`), `Kasir POS` (`19:27605` / `19:27776`), `Pesanan Online` (`19:26558`), `Produk & Stok` (`19:33357`), `Pelanggan` (`7:21908`), dan `Anggota` (`7:24364`).
2. **Pickup Order Settlement & Inventory Separation (`UX-05 ↔ UX-04 ↔ UX-06`):**
   - `UI-OR-01..04` mengelola antrean, persiapan, dan status `Belum Lunas` tanpa memotong `Fisik Layak` (`100 sak` tetap `100 sak`, `3 sak` di `Direservasi` pada `UI-IN-07` `19:37522`).
   - `UI-OR-05` & `UI-OR-06` (`19:29274` -> `19:29487`) memverifikasi kode `AMB-4821` (`ORD-2026-0211`) dan meneruskannya ke Kasir POS `19:28585` (`Shift #SHF-081` · `Andi Wijaya`) untuk kalkulasi tunai `Rp 110.000` → kembalian `Rp 3.000`, baru kemudian memposting penjualan lunas dan memutasi `Stock Ledger` (`19:37766`).
   - Order lunas `ORD-2026-0194` (`19:27356`) dapat membuka arsip cetak ulang aman (`19:30614` `UI-POS-08`) serta eskalasi keluhan CRM `#KLH-2026-042` (`19:31312` -> `7:24179`), sedangkan item tambahan di loket (`O-K`) diarahkan ke transaksi langsung terpisah.
3. **CRM Lookup Minimal di Kasir (`UX-03 ↔ UX-04`):**
   - `UI-POS-02/03` (`19:28162` & `7:22647`) menautkan pelanggan (`Pembeli Anonim`, `Bapak Hendro Wijaya · KSU-ANG-0041`) sambil menyembunyikan chat, keluhan, ringkasan belanja CRM, dan `HPP Privat`.
4. **Governance & Approvals (`UX-02 ↔ UX-04 & UX-06`):**
   - Dashboard `UI-AD-01` (`5:7504`) menautkan prioritas `OPN-2026-019` (`5:7663` -> `19:38348`), stok habis/menipis (`5:7689`/`5:7701` -> `19:37186`), dan `Shift #SHF-081` (`5:7722` -> `19:27776`).
   - Antrean Persetujuan `UI-AD-07` (`5:10019`) menautkan `OPN-2026-019` (`5:10164` -> `19:38348` / `5:10244`) dan `RET-2026-004` (`5:10220` -> `19:32518`); `UI-IN-13` (`19:39482`) mengajukan persetujuan ke `5:10019`.
5. **UX-07 Readiness Hooks (`UI-IN-14 -> UX-07 Pemasok & Penerimaan`):**
   - Tombol `Siapkan Penerimaan Pemasok →` dan `Catat Penerimaan →` (`19:37186`, `19:39947`) disiapkan untuk route `/receipts/new` pada **UX-07** setelah Gate `G1` dan review UX-04..06 disetujui.

---

## 4. Open Policy Gates Inventory (Tetap Terkunci / Pending Sign-Off)

- `O-D` (`PD-06`): Tarif khusus anggota koperasi (`KSU-ANG-0041`) sementara memakai `Harga Reguler Default`.
- `O-E` (`GAP-04`): Pembatalan order setelah status `Disiapkan` (`UI-OR-07`) dan aturan otomatis kedaluwarsa pickup (`UI-OR-08`) bertanda kebijakan tertunda / terkunci.
- `O-J` (`PD-11`): Retur & penyesuaian kas shift (`UI-POS-09/10` `RET-2026-004`) serta toleransi selisih tutup shift (`UI-POS-11/12` `-Rp 5.000`) terkunci menunggu persetujuan pengurus.
- `O-K` (`PD-12`): Tambahan barang di luar rincian saat pickup wajib dipisah menjadi transaksi `Penjualan Langsung` baru (`19:28585`, `19:31573`, `19:36645`).
- `O-F` / `O-H` & `O-09`: Konversi grosir/eceran, kuantitas pecahan (`UI-IN-05`), dan ambang batas approval penyesuaian stok (`UI-IN-13`).

---

## 5. Verification Summary (`figma_execute` + `1×` Visual Inspection)

- **Cakupan audit:** Seluruh **`56` frame** di Sections `11`–`22` (`02 Staff Admin` `2:3`).
- **Temuan teknis & teks:** **`0` bounding-box/text clipping overflows**, **`0` broken prototype destinations**, **`0` prohibited technical/ID/HPP strings**, dan **100% sinkronisasi 8-SKU** (SKU, barcode EAN-13, satuan integer, harga, stok, dan foto produk asli `ProductThumb`).
- **Tautan handoff terkait:**
  - [handoff-ux04.md](handoff-ux04.md)
  - [handoff-ux05.md](handoff-ux05.md)
  - [handoff-ux06.md](handoff-ux06.md)
  - [screen-registry.md](screen-registry.md)
  - [DESIGN.md](DESIGN.md)


## Superseding integration revision — UX-07..09 (27 November 2026)

The latest explicit user instruction authorizes parallelUX07–09design, superseding the previous scheduling hold; this is notG1approval. Livepreflight verified56existing editableframes and no missing prototype destinations. Corrections and current cross-moduledata/snapshotboundaries are authoritative in fixture-ux07-ux09.md and handoff-ux07-ux09-integration.md. Previous zero-defect/100% claims were not taken as proof: liveinspection foundfont, totals, unpaid/reservation, stockalert and stalestockapproval inconsistencies, then targeted them without rebuilding modules. Earliertriggercounts are historical. GateG1 remainsPending.
