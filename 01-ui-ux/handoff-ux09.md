# UI/UX Handoff — UX-09 Organization & Store Settings and Access Management

Status: **DRAFT / PENDING REVIEW** (Gate `G1` Pending; custom role engine, special member tariffs, expiry automation, post-prepare cancellation, dan batas retur/toleransi shift tetap berstatus proposal kebijakan yang dikunci pada UI).

- **Module:** UX-09 — Consolidated Organization & Store Settings, Access Controls, Policies & Organization Audit (`UI-ST-01` s.d. `UI-ST-16`, plus reused `UI-AD-*` / `UI-CR-*` canonical surfaces)
- **Figma File:** `Ritel POS — UI/UX` (`https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel%20POS%20%E2%80%94%20UI%2FUX`)
- **Figma Page & Section:** `02 Staff Admin` (`2:3`) → **`Section 25`** (`25:41040`)
- **Shared Foundations Reused (`0:1` & `2:3`):**
  - `WorkspaceSideNav` (`3:5908` / `6:16698`), `GlobalHeader` (`6:16544`), `Breadcrumb`, `PageHeader`, `Switch`, `Input`, `DataTable`, `Pagination`, `Dialog`, `Banner`, `Toast`, `Figtree` + `IBM Plex Mono`, `RAUT Tipis` (`2:98`).
  - Reuses canonical UX-02 & UX-03 flows rather than duplicating them: Organization/Store Profile & Hours (`UI-AD-09`), Staff Team & Invitations (`UI-AD-03..05`), Preset Roles & Grants (`UI-AD-06`), Account & Security (`UI-AD-10`), Member Records & Policy Review (`UI-CR-06..09`).
- **Screens Delivered (`33` frames total):** **`14`** Desktop `1440×900` (settings index, POS/receipt preview, pickup/inventory, customer/member, notification, audit log/detail, AI chat assistant, guards, success/error states), **`1`** Tablet `1024×768` (`25:52047`), **`1`** Tablet `768×1024` (`25:51985`), and **`17`** Mobile `360×800` / `390×844` / `430×932`, with **`214`** prototype links (`0` unlinked frames, `0` broken links).
- **Related IDs:** `UI-ST-01`..`16`, consolidated with `UI-RP-05`..`10`, `UI-AD-03`..`11`, `UI-CR-09` · `R01`..`R18` · `T03`, `T27`, `T28`, `T31` · [fixture-ux07-ux09.md](fixture-ux07-ux09.md).

---

## 1. Settings Architecture, Consolidation & Guardrails

- **Single Canonical Settings Index (`UI-ST-01`, `25:41158`):** Menyatukan 10 area pengaturan ke dalam 3 grup bersih (**Organisasi & akses**, **Operasional gerai**, **Preferensi & akun**):
  - **Reused from UX-02/UX-03:** `Organisasi & daftar gerai`, `Profil & jam gerai` → `UI-AD-09`; `Tim & staf` → `UI-AD-03..05`; `Peran & izin` (4 preset + proposal custom role) → `UI-AD-06`; `Akun & keamanan` → `UI-AD-10` + `UI-ST-12`; `Lihat kebijakan / catatan anggota` → `UI-CR-06..09`.
  - **Organization Audit Separation:** `UI-ST-06` (`25:47411`) & `UI-ST-07` (`25:47611`) menampilkan log audit scoped organisasi/gerai (`OPN-2026-019`, `SHF-081`, undangan `Fajar Nugroho`, perubahan jam Sabtu, `ANG-2026-0146`) dengan redaksi nilai sensitif, terpisah penuh dari Platform Superadmin Audit (`UX-01`).
- **Scope, Access & Destructive Safety:**
  - **Last-Admin Protection (`UI-ST-08`, `25:47873` / `25:58300`):** Mencegah penurunan/pencabutan `Ratna Sari` sebagai satu-satunya Admin Organisasi aktif.
  - **Revoke & Unsaved Protection (`UI-ST-09`..`12`):** Konfirmasi eksplisit sebelum mencabut akses staf/shift aktif (`25:48118`), membatalkan undangan tertunda (`25:48262`), meninggalkan form kotor (`25:48389`), atau mengeluarkan sesi perangkat (`25:48459`, `25:58315`).
  - **Permission & Failure States:** Pembatasan akses (`UI-ST-14` `25:50644`), konfirmasi tersimpan (`UI-ST-15` `25:57953`), dan gagal simpan dengan draf tetap aman (`UI-ST-16` `25:58112`).
- **Locked Unapproved Proposals:** Toggle kebijakan belum disetujui (`Tarif khusus anggota`, `Kedaluwarsa otomatis`, `Pembatalan setelah disiapkan`) tampil nonaktif/terkunci dengan penjelasan natural.

---

## 2. Screen Registry & Figma Node Mapping (`Section 25`, `25:41040`)

| UI ID | Viewport & Screen | Figma Node ID | Scope & Behavior |
|---|---|---|---|
| `UI-ST-01` | Settings Hub / Index | `25:41158` (`1440`), `25:51985` (`768`), `25:50770` (`390`) | Indeks terpadu 3 grup ke seluruh modul UX-02/03 & konfigurasi UX-09. |
| `UI-ST-02` | POS Config & 80mm Receipt Preview (+ Save Error) | `25:41344` (`1440`), `25:52047` (`1024`), `25:51004` (`430`), `25:58112` (UI-ST-16 Gagal Simpan) | Pembayaran tunai & shift wajib aktif; edit judul/pesan penutup & pratinjau struk 80mm (`TRX-081-043`, `Rp 107.000`, tanpa HPP/PII/izin); draf aman saat simpan gagal. |
| `UI-ST-03` | Pickup & Inventory Configuration | `25:41526` (`1440`), `25:52188` (`360`) | Aturan pilot (`Ambil di gerai`, `Tambahan barang dipisah`, `Kuantitas bulat`), toggle terkunci `Kedaluwarsa otomatis` & `Pembatalan setelah disiapkan`, link ke `UI-IN-14`/`UI-IN-04`. |
| `UI-ST-04` | Customer & Membership Configuration | `25:41711` (`1440`), `25:62487` (`390`) | Pembeli anonim, nomor buku induk (tanpa NIK), `Harga reguler` aktif, `Tarif khusus anggota` terkunci menunggu pengurus; tautan ke `UI-CR-07`/`09`. |
| `UI-ST-05` | Notification Preferences (+ Saved) | `25:42290` (`1440`), `25:57953` (`UI-ST-15`), `25:50826` (`390`) | Notifikasi in-app gerai & toast konfirmasi simpan (tanpa WhatsApp/email eksternal non-aktif). |
| `UI-ST-06` & `07` | Organization Audit Log, Filters & Detail | `25:47411` (`UI-ST-06`), `25:47611` (`UI-ST-07`), `25:50966` (`390` Audit), `25:62544` (`390` Detail), `25:63995` (`390` Filter) | Log kronologis baca-saja per scope dengan metadata aman & filter pelaku/tindakan/gerai. |
| `UI-ST-08`..`11` | Safety Guards (Last Admin, Revoke, Unsaved) | `25:47873` (`ST-08` Last Admin), `25:58300` (`360`), `25:48118` (`ST-09` Cabut Akses), `25:48262` (`ST-10` Cabut Undangan), `25:48389` (`ST-11` Unsaved) | Dialog pengaman mutasi akses dan keluar form dengan perubahan belum tersimpan. |
| `UI-ST-12` | Account Security & Active Sessions | `25:48459` (`1440`), `25:50867` (`390` Akun & Sesi), `25:58315` (`390` Cabut Sesi), `25:58330` (`390` Ubah Sandi) | Kelola sesi perangkat aktif, ubah kata sandi, konfirmasi cabut sesi. |
| `UI-ST-13` | Store Chatbot Shopping Assistant Config | `25:50508` (`1440`), `25:62522` (`390`) | Atur status asisten belanja gerai & jalur katalog alternatif tanpa membocorkan prompt/secret atau mengeksekusi transaksi AI. |
| `UI-ST-14` | Unauthorized Settings Guard | `25:50644` | State akses ditolak bagi staf non-berizin tanpa membocorkan data organisasi/tenant lain. |
| `UI-AD-09` & `06` (Mobile) | Mobile Adaptations for Reused UX-02 Forms | `25:63937` (`UI-AD-09`), `25:63975` (`UI-AD-06`) | Adaptasi seluler `390×844` untuk profil gerai & matriks peran/izin UX-02 dari `UI-ST-01`. |

---

## 3. Prototype Flows, Visual QA & Open Policy Decisions

- **Prototype Verification:** Flow Starting Points `25:41158` (Desktop `1440`) & `25:50770` (Mobile `390`); **`214`** triggers (`0` unlinked frames, `0` broken destinations).
- **Visual QA Fixes Applied:** Merapikan format Rupiah pratinjau struk `1024×768` (`25:52047` -> `Rp 72.000`, `Rp 35.000`), memverifikasi mobile `390×844` (`25:50770`), `1440×900` konfigurasi kasir/struk, pickup/stok, pelanggan/anggota, serta audit organisasi dengan **`0` overflow**, **`0` font Inter**, dan **`0` pelanggaran isolasi Superadmin**.
- **Open Policies (Pending):** Custom role engine (`R02`/`O-*`), toleransi tutup shift & retur (`PD-11`), harga khusus anggota (`O-D`), kedaluwarsa & pembatalan pesanan (`O-E`).

## Sign-off

- Product Owner / Pengurus / Frontend Lead: **Pending (`G1` belum disetujui).**
