# UI/UX Handoff — UX-08 Reports & Analytics

Status: **DRAFT / PENDING REVIEW** (Gate `G1` Pending; laporan bergantung pada kebijakan definisi gross/net retur, toleransi selisih shift `PD-11`, otorisasi biaya beli, dan dukungan ekspor produksi).

- **Module:** UX-08 — Store & Scoped Organization Reports (`UI-RP-01`..`04`, `UI-RP-11`..`23`)
- **Figma File:** `Ritel POS — UI/UX` (`https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel%20POS%20%E2%80%94%20UI%2FUX`)
- **Figma Page & Section:** `02 Staff Admin` (`2:3`) → **`Section 24`** (`25:41039`)
- **Shared Foundations Reused (`0:1`):**
  - `WorkspaceSideNav` (`3:5908` / `6:16698`), `GlobalHeader` (`6:16544`), `PageHeader`, `Tabs`, `DataTable`, `FilterChip`, `Pagination`, `Button`, `Badge`, `Dialog`, `Drawer`, `Figtree` + `IBM Plex Mono`, `RAUT Tipis` icons (`2:98`, commercial license pending).
- **Screens Delivered (`31` frames total):** **`24`** Desktop `1440×900` (14 views laporan & drilldown + 6 dialog definisi/filter/ekspor + state akses berubah `25:63925` + state penjualan kosong `25:67785`), **`2`** Tablet (`1024×768` `25:60931`, `768×1024` `25:60877`), and **`5`** Mobile (`390×844` `25:60793`/`60825`/`68062`/`68079`/`68097` & `360×800` `25:60850`), with **`406`** prototype triggers (`0` unlinked frames, `0` broken links).
- **Related IDs:** `UI-RP-01`..`04`, `UI-RP-11`..`23` · `R16`, `R17`, `R18` · `T26`, `T27`, `T28` · [fixture-ux07-ux09.md](fixture-ux07-ux09.md).

---

## 1. Metric Definitions & Integrity Rules

- **Paid Revenue Isolation (Snapshot A `27 Nov 10:10 WIB`):**
  - Penjualan lunas dihitung hanya dari transaksi tunai selesai menurut waktu pelunasan (`WIB`, start inclusive / end exclusive): **`Rp 4.825.000` (`42` transaksi = `34` langsung `Rp 3.975.000` + `8` pickup `Rp 850.000`)**.
  - **`9` pesanan aktif belum lunas (`Rp 542.000`)** tampil terpisah pada KPI & `UI-RP-22` (`25:67570`), **tidak pernah** masuk omzet atau kas.
  - Pengajuan retur `RET-2026-004` (`Rp 18.500`, `Menunggu kebijakan`) terpisah dari `Refund tercatat Rp 0` (`UI-RP-12`, `25:58358`).
- **Cash Reconciliation & Shifts (`UI-RP-03`, `25:48002`):** `SHF-081` (Modal `Rp 300.000` + Lunas `Rp 4.825.000` = `Kas seharusnya Rp 5.125.000`, aktual `Rp 5.120.000`, selisih `-Rp 5.000` belum ditutup) dan `SHF-080` (`48` transaksi / `Rp 5.140.000`, `Rp 0` selisih). Grafik tren harian `26 Nov` (`Rp 5.282.000`) mencerminkan `SHF-080` (`Rp 5.140.000`) + `TRX-079-018` pada `SHF-079` (`Rp 142.000`).
- **Cross-Unit Stock Safety & Scope:** Laporan stok & penerimaan (`UI-RP-04`, `UI-RP-14`, `UI-RP-17`) tidak menjumlahkan satuan berbeda (`sak`, `botol`, `pouch`, `kg`, `bungkus`) dan tidak menampilkan laba, margin, nilai persediaan, atau laporan akuntansi. Perbandingan gerai (`UI-RP-15`) hanya menampilkan gerai berizin organisasi (`Unit Sembako Barat` bertanda `Draf · belum beroperasi`).
- **Read-Only Drilldown & Export Guards:** Detail transaksi `UI-RP-23` (`25:68116`) selaras dengan `TRX-081-042` (`27 Nov 2026 · 09:58 WIB`), alur ekspor mencakup dialog siap/proses/gagal (`25:61254..61523`), serta `UI-RP-21` (`25:63925`) menangani pencabutan akses laporan secara aman.

---

## 2. Screen Registry & Figma Node Mapping (`Section 24`, `25:41039`)

| UI ID | Viewport & Screen | Figma Node ID | Scope & Behavior |
|---|---|---|---|
| `UI-RP-01` | Performance Overview (`1440`, `1024`, `768`, `390`) | `25:42981` (`1440`), `25:60931` (`1024`), `25:60877` (`768`), `25:60793` (`390`) | KPI terpisah (`Penjualan lunas`, `Belum dibayar`, `Refund tercatat`, `Kas seharusnya`), grafik per jam, asal kanal, daftar tindak lanjut. |
| `UI-RP-02` | Sales Report (`Default` & `Kosong`) + Mobile | `25:44222` (`1440`), `25:67785` (`1440` Kosong), `25:60825` (`390`) | Rincian walk-in vs pickup, gross/net lunas vs refund tercatat, serta state periode tanpa transaksi. |
| `UI-RP-03` | Cashiers, Shifts & Cash Reconciliation | `25:48002` | Rekonsiliasi `SHF-081` & `SHF-080` berizin tanpa menilai staf hanya dari omzet. |
| `UI-RP-04` | Inventory Snapshot Report | `25:47277` | Tabel 8 SKU per satuan (`Fisik layak`, `Reservasi`, `Tersedia`, `Non-layak`, `Minimum`). |
| `UI-RP-11` & `18` | Product & Category Performance | `25:45028` (Produk), `25:60398` (Kategori & Laju) | Peringkat produk terlaris & laju per satuan sejenis (total `Rp 4.825.000`). |
| `UI-RP-12` | Returns & Refunds | `25:58358` | Memisahkan `Refund tercatat Rp 0` dari `RET-2026-004` (`Rp 18.500`). |
| `UI-RP-13` | Customer & Membership Summary | `25:58575` | Pembeli tertaut 30 hari (`Rp 32.740.000`) terpisah dari `216` struk anonim (`Rp 14.320.000`), `182` profil, `34` anggota. |
| `UI-RP-14` | Supplier Receiving Report | `25:59512` | Dokumen `Tercatat` (`SJ-2026-041/040/039`) tanpa membocorkan biaya beli privat. |
| `UI-RP-15` | Authorized Store Comparison | `25:59727` | `Toko Harapan Pusat` (`Beroperasi`) vs `Unit Sembako Barat` (`Draf`) tanpa tren/peringkat palsu. |
| `UI-RP-16` & `19` | Daily/Weekly & Monthly Sales Trends | `25:59938` (Harian/Mingguan), `25:60618` (Bulanan) | Agregat `21–27 Nov` (`Rp 13.140.000`) & 30 hari (`Rp 47.060.000`) beserta catatan tanggal WIB. |
| `UI-RP-17` | Stock Movements & Opname Discrepancy | `25:60173` | Ringkasan mutasi dan selisih opname berizin per SKU/referensi. |
| `UI-RP-20` | Metric Definitions, Date/Store Filters & Export Modals/Mobile | `25:61057`..`61523` (`1440` Dialogs), `25:60850` (`360`), `25:68062`/`68079`/`68097` (`390`) | Drawer/dialog definisi metrik, filter tanggal/gerai, antrean ekspor (`Siapkan`, `Siap`, `Gagal`). |
| `UI-RP-21` | Report Permission Revoked | `25:63925` | Guard saat izin laporan berubah (`Kembali ke ringkasan` / `Pilih gerai berizin`). |
| `UI-RP-22` & `23` | Online Orders Report & Read-Only Transaction Drilldown | `25:67570` (`UI-RP-22`), `25:68116` (`TRX-081-042`) | Rincian 9 pesanan aktif belum lunas (`Rp 542.000`) & laci baca-saja `TRX-081-042` (`09:58 WIB`). |

---

## 3. Prototype Flows, Visual QA & Open Policy Decisions

- **Prototype Verification:** Flow Starting Points `25:42981` (Desktop `1440`) & `25:60793` (Mobile `390`); **`406`** triggers (`0` unlinked frames termasuk wiring `25:63925`, `0` broken destinations).
- **Visual QA Fixes Applied:** Melebarkan `MobileSummary` (`25:60804` di `25:60793`) ke `HUG` agar baris bawah tidak mepet border; mengganti nama frame duplikat `25:67785` ke `Kosong`; memperbaiki 6+ salah ketik spasi (`24 botol minyak 1 L`, `Beras 1 sak`, `pada 27 Nov`, `aktif 27 Nov`, `dari 42 transaksi`); menyelaraskan waktu `TRX-081-042` pada `25:68116` & `25:60843` menjadi **`09:58`**; serta meluruskan teks pagination (`Menampilkan 1–2 dari 2`, `1–8 dari 8`, `1–1 dari 1`) agar cocok dengan jumlah baris aktual.
- **Open Policies (Pending):** Skema grosir/netto retur setelah `PD-11`, izin tampil biaya beli pada laporan admin/manajer, format/batas data ekspor backend.

## Sign-off

- Product Owner / Pengurus / Frontend Lead: **Pending (`G1` belum disetujui).**
