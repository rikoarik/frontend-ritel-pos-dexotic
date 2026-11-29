# UI/UX Handoff — UX-07 Supplier Management & Goods Receiving

Status: **DRAFT / PENDING REVIEW** (Gate `G1` Pending; supplier returns after posting & supplier payment accounting remain policy-gated; formal Purchase Orders / Accounts Payable / automated procurement stay excluded from approved pilot scope).

- **Module:** UX-07 — Supplier Management & Direct Goods Receiving (`UI-SU-01` s.d. `UI-SU-08`)
- **Figma File:** `Ritel POS — UI/UX` (`https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel%20POS%20%E2%80%94%20UI%2FUX`)
- **Figma Page & Section:** `02 Staff Admin` (`2:3`) → **`Section 23`** (`25:41038`)
- **Shared Foundations Reused (`0:1`):**
  - `WorkspaceSideNav` (`3:5908` / `6:16698`), `GlobalHeader` (`6:16544`), `PageHeader`, `Breadcrumb`, `DataTable`, `TableToolbar`, `FilterChip`, `Tabs`, `Pagination`, `Button`, `Badge`, `Dialog`, `Banner`, `Figtree` + `IBM Plex Mono`, and `RAUT Tipis` icons (`2:98`, commercial license pending).
- **Screens Delivered (`39` frames total):** **`22`** Desktop `1440×900` (primary routes, tabs, permission variant, empty search, quantity mismatch, unsaved-change & deactivate guards), **`1`** Tablet `1024×768`, **`1`** Tablet `768×1024`, and **`15`** Mobile `390×844` / `360×800`, with **`271`** prototype `ON_CLICK` links (`0` unlinked frames, `0` broken links).
- **Related IDs:** `UI-SU-01` s.d. `UI-SU-08` · `R13`, `R18` · `T22`, `T23`, `T28`, `T30` · [fixture-ux07-ux09.md](fixture-ux07-ux09.md) (Snapshot A & Snapshot C).

---

## 1. Domain Contracts & UX-06 Inventory Parity

- **Direct Delivery-Note Receiving (No Formal PO / AP):** Goods receiving operates from direct surat jalan (`SJ-2026-041`, `SJ-2026-042` from `CV Sumber Pangan`). Formal PO creation, accounts payable ledgers, and supplier settlement remain completely excluded.
- **No Duplicate Stock Mutation:**
  - `Draf` receiving documents (`SJ-2026-042`) do **not** modify store inventory (`UI-SU-05`).
  - Confirming `SJ-2026-042` (`10:12 WIB`) posts accepted sellable quantities once (`Gula Pasir Putih 1 kg +19 bungkus`, `Minyak Goreng 2 L +12 pouch`) using exact `UX-06` SKUs/barcodes/integer units (`GUL-PAS-1KG`, `MYK-GRG-2L`), bringing `Gula` to `F:21 / R:2 / T:19 / Non-layak:1` and `Minyak 2 L` to `F:17 / R:2 / T:15 / Non-layak:0`.
  - Rejected quantities on delivery (`1 bungkus` torn sugar) remain outside sellable & damaged store inventory and must never create a second damage/return deduction.
- **Role-Scoped Private Purchase Costs:** Unit buy costs (`Rp 15.800`, `Rp 30.800`) and accepted document cost totals (`Rp 669.800`, excluding rejected `Rp 15.800`) appear only for roles with cost grant and are explicitly masked on `25:64403` (`UI-SU-03 / Katalog pemasok / Biaya tersembunyi`).
- **Recovery & Safety Guards:** Includes `UI-SU-05` quantity-mismatch lock (`Diperiksa != Layak + Ditolak`), `UI-SU-06` uncertain-response check (`25:56265`), `UI-SU-02`/`05` unsaved-draft confirmation (`25:62968`, `25:68047`), and supplier deactivation confirmation (`25:66146`).

---

## 2. Screen Registry & Figma Node Mapping (`Section 23`, `25:41038`)

| UI ID | Viewport & Screen | Figma Node ID | Scope & Behavior |
|---|---|---|---|
| `UI-SU-01` | Desktop `1440×900` — Overview & Directory + Empty Search; Tablet `768×1024`; Mobile `390×844` | `25:43112` (Overview), `25:43661` (Directory), `25:64032` (Empty Search), `25:58850` (`768`), `25:58893` (`390`) | KPI ringkasan (3 pemasok aktif, 3 penerimaan, 1 draf `SJ-2026-042`), prioritas stok menipis, tabel pemasok, reset pencarian kosong. |
| `UI-SU-02` | Create / Edit Supplier + Guards | `25:44449` (Tambah + Validasi), `25:64799` (Edit), `25:66146` (Dialog Nonaktifkan), `25:62968` (Unsaved), `25:66408`/`67948`/`68047` (`390`) | Form profil & kontak pemasok, validasi duplikat, dialog nonaktifkan aman (riwayat tetap tersimpan), pengaman draf belum disimpan. |
| `UI-SU-03` | Detail Supplier, Catalog Prices, Activity & Masked Cost | `25:45151` (`CV Sumber Pangan`), `25:45645` (Katalog & Harga Beli), `25:46176` (Aktivitas & Kinerja Teramati), `25:64403` (Biaya Tersembunyi), `25:58936`/`66448` (`390`) | Kontak operasional, riwayat harga pembelian per SKU, ringkasan kinerja berbasis data teramati (`tanpa on-time score`), dan varian biaya beli tersembunyi sesuai izin. |
| `UI-SU-04` | Receiving Directory (`Pre` & `Post SJ-042`) | `25:46747`, `25:66187` (Setelah `SJ-2026-042` tercatat), `25:66494`/`67989` (`390`) | Daftar surat jalan `Draf` vs `Tercatat` (`SJ-2026-042`, `SJ-2026-041`, `SJ-2026-040`, `SJ-2026-039`). |
| `UI-SU-05` | Create / Check Receiving Draft + Guards | `25:54584` (Form), `25:55034` (Pilih Pemasok & Produk), `25:62560` (Periksa Jumlah), `25:65970` (Mismatch Guard), `25:58802` (`1024`), `25:58961` (`390`) | Input qty surat jalan / diperiksa / layak / ditolak & harga beli; blokir simpan jika jumlah tidak cocok; terhubung langsung dari `UI-IN-14` (`19:37186`, `19:39947`). |
| `UI-SU-06` | Review, Confirm, Stock Mutation, Recovery & Historical Detail | `25:55453` (Tinjau), `25:55854` (Tercatat), `25:56265` (Cek Hasil), `25:59047` (Mutasi `SJ-2026-042`), `25:65195` (Detail `SJ-2026-041`), `25:59003` (`360`), `25:59025`/`66473`/`68023` (`390`) | Konfirmasi 1×, panel pemulihan jaringan, verifikasi mutasi `F/R/T` per SKU, arsip historis `SJ-2026-041`. |
| `UI-SU-07` | Delivery Rejection & Post-Posting Return Request* | `25:56629` | Pencatatan penolakan saat bongkar (`SJ-2026-042`); retur pasca-posting terkunci (`Menunggu kebijakan retur pemasok`). |
| `UI-SU-08` | Supplier Rejection & Return History | `25:57025` | Tabel riwayat penolakan (`SJ-2026-042`, `SJ-2026-039`) tanpa memicu utang/refund pelanggan. |

---

## 3. Prototype Flows, Visual QA & Open Policy Decisions

- **Prototype Verification:** Flow Starting Points `25:43112` (Desktop `1440`) & `25:58893` (Mobile `390`); **`271`** total triggers, **`0` unlinked frames**, **`0` broken destinations**; menerima handoff langsung dari `UI-IN-14` (`19:37308..420` → `25:54584`, `19:39992/40009` → `25:58961`) dan mengirim balik ke `UI-IN-01` (`25:58891` → `19:33357`).
- **Visual QA Fixes Applied:** Memperlebar container tabel `ReceivingLines` (`25:54969` pada `25:54584`) ke **`1128px`** agar sejajar penuh dengan bilah cari & kartu ringkasan biaya; melengkapi prototipe pada **`15`** layar tablet/mobile UX-07 yang sebelumnya belum tertaut; audit akhir mencatat **`0` overflow**, **`0` font Inter**, **`0` teks tak terlihat**, dan **`0` istilah terlarang**.
- **Open Policies (Pending):** Aturan retur ke pemasok setelah barang tercatat ke stok (`UI-SU-07`), persetujuan/akuntansi retur pemasok, dan lisensi komersial `RAUT Tipis`.

## Sign-off

- Product Owner / Pengurus / Frontend Lead: **Pending (`G1` belum disetujui).**
