# UI/UX Handoff — UX-11 Authentication, Recovery & Customer Account / Membership Portal

Status: **DRAFT / PENDING REVIEW** (Gate `G1` Pending — tidak ada persetujuan implementasi frontend/backend pada tahap Stage 01. Kebijakan tarif khusus anggota `O-D`/`PD-06`, retensi percakapan asisten belanja `PD-13`, kriteria revisi/pencabutan anggota `PD-11`/`GAP-10`, dan batas sesi/TTL `O-I` tetap berstatus terbuka menunggu keputusan pemilik produk & pengurus koperasi).

- **Module:** UX-11 — Authentication, Password Recovery, Session/Error Hardening & Customer Account / Cooperative Membership Portal (`UI-AU-01` s.d. `UI-AU-13`, `UI-CU-09`, `UI-CU-18` s.d. `UI-CU-22`)
- **Figma File:** `Ritel POS — UI/UX` (`https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel%20POS%20%E2%80%94%20UI%2FUX`)
- **Figma Page & Exclusive Section:** `02 Staff Admin` (`2:3`) → **`Section 27`** (`29:70047`, `27 — UX-11 · Autentikasi, Akun & Keanggotaan Pelanggan`, bounds `x: 75600..90600, y: 0..7200`)
- **Owner & Revision:** Subagent 02 (UX-11 Authentication & Customer Account Designer) · 27 November 2026 (Draft v1)
- **Related IDs:** `UI-AU-01` s.d. `UI-AU-13` · `UI-CU-09`, `UI-CU-18` s.d. `UI-CU-22` · `R02`, `R14`, `R15`, `R18` · `GAP-08`, `GAP-09`, `GAP-10`, `GAP-11`, `GAP-12`, `GAP-13`, `GAP-14`, `GAP-15` · `O-C`, `O-D` (`PD-06`), `O-G`, `O-I`, `PD-11`, `PD-13` · `T01`–`T07`, `T24`, `T28`, `T29`, `T31`

---

## 1. Visual Architecture, Surface Separation & Shared Foundations

- **Reused Foundations (`00 Foundations & Components`, `0:1` — preserved read-only):**
  - **Semantic Variables (`VariableCollectionId:2:71`, `Light` mode):** `color/accent` (`#3455EB`), `color/accent-subtle` (`#F3F6FE`), `color/accent-muted` (`#E8EEFD`), `color/background-body` (`#F6F7F9`), `color/background-surface` (`#FFFFFF`), `color/background-muted` (`#EDF0F5`), `color/text-primary` (`#171A20`), `color/text-secondary` (`#5B6472`), `color/border` (`#DDE1E7`), `color/border-emphasized` (`#D4D4D4`), `color/success*`, `color/warning*`, `color/error*`, `color/info*`.
  - **Typography:** `Figtree` (`Regular`, `Medium`, `SemiBold`, `Bold`) untuk seluruh copy & heading produk + `IBM Plex Mono` (`Regular`, `Medium`) untuk kode buku induk, kode pengajuan, kode order, dan struk (`KSU-ANG-0019`, `ANG-2026-0148`, `KSU-1048`, `ORD-2026-0194`, `TRX-079-018`).
  - **Iconography:** `RAUT Icons — Tipis (1.5px)` (`2:98`) — `Icon/store` (`2:107`), `Icon/layers` (`2:260`), `Icon/shopping-cart` (`2:272`), `Icon/user` (`2:122`), `Icon/user-check` (`2:128`), `Icon/shield-check` (`2:113`), `Icon/lock` (`2:134`), `Icon/key` (`2:131`), `Icon/eye` (`2:239`), `Icon/check` (`2:218`), `Icon/check-circle` (`2:221`), `Icon/alert-triangle` (`2:227`), `Icon/info-circle` (`2:230`), `Icon/search` (`2:149`), `Icon/receipt` (`2:299`), `Icon/arrow-left` (`2:164`), `Icon/chevron-right` (`2:158`), `Icon/close` (`2:146`), `Icon/session-expired` (`5:11380`). *(Catatan lisensi komersial `rikoarik/raut-icon-pack` tetap pending konfirmasi sebelum Stage 02/04).*
  - **Customer & Auth Masters (`29:69778` & `2:312`/`17:26405`/`6:16222`):** `AuthBrandHeader` (`29:70045` — `Surface=Customer` `29:70033` & `Surface=Staff` `29:70039`), `CustomerDesktopHeader` (`29:69779`), `CustomerMobileTopBar` (`29:69816`), `Button` (`2:361`), `Badge` (`2:392`), `Avatar` (`6:16229`), `NumberStepper` (`17:26407`), dan foto produk riil dengan `imageHash` kanonis dari [fixture-ux10-ux12.md](fixture-ux10-ux12.md).
- **Strict Visual & Permission Separation:**
  - **Customer Auth (`UI-AU-01`, `UI-AU-03`, `UI-AU-05`..`08`)** memakai `AuthBrandHeader Surface=Customer` (`Toko Harapan Pusat · Koperasi Serba Usaha Harapan · Belanja Online`), tautan balik etalase, dan catatan pemeliharaan keranjang belanja. Tautan masuk staf hanya berupa catatan kecil di footer (`Bukan pelanggan? Portal masuk staf`).
  - **Staff Auth (`UI-AU-02`, `UI-AU-04`, `UI-AU-10`)** memakai `AuthBrandHeader Surface=Staff` (`Portal Operasional Ritel · Masuk Staf & Operator Terdaftar`) selaras estetika `2:1425`, tanpa pendaftaran staf mandiri, dan membatasi daftar gerai pada `UI-AU-10` hanya pada scope berizin (`Toko Harapan Pusat · Publik` dan `Unit Sembako Barat · Draf`) milik `Ratna Sari` — tidak pernah membocorkan tenant lain.
  - **Customer Account Portal (`UI-CU-18`..`22`, `UI-AU-11`)** memakai `CustomerDesktopHeader` (`Nav/Akun` aktif) + sub-navigasi pill konsumen (`w: 1040px`) dengan kartu ringkas yang tenang dan mudah dipindai — **tidak** memakai `WorkspaceSideNav` atau `DataTable` back-office Astryx, dan **tidak** menampilkan catatan internal CRM (`Budi Santoso`), segmen internal, atau grant staf.

---

## 2. Screen Registry & Figma Node Mapping (`Section 27 · 29:70047`)

Seluruh **24 frame** tersusun rapi dalam **6 baris horizontal** dengan jarak `80px` antar frame dan `140px` antar baris (tanpa overlap, `0` overflow).

| Original UI ID(s) | Route / Surface | Viewport & Frame Name | Figma Node ID | Position (Local) | Actor | Test IDs | Status |
|---|---|---|---|---|---|---|---|
| `UI-AU-01` | `/s/:slug/login` | `UI-AU-01 / Masuk Pelanggan / 1440x900 / Konteks Keranjang` | `29:70110` | `x:80, y:120` | Tamu / Pelanggan | `T01`, `T07`, `T31` | Draft Ready |
| `UI-AU-01` | `/s/:slug/login` | `UI-AU-01 / Masuk Pelanggan / 390x844 / Mobile` | `29:70158` | `x:1600, y:120` | Tamu / Pelanggan | `T07`, `T29` (`GAP-09`) | Draft Ready |
| `UI-AU-03` | `/register` | `UI-AU-03 / Daftar Akun Pelanggan / 1440x900 / Default` | `29:70204` | `x:2070, y:120` | Tamu | `T01` | Draft Ready |
| `UI-AU-03` | `/register` | `UI-AU-03 / Daftar Akun Pelanggan / 390x844 / Mobile` | `29:70274` | `x:3590, y:120` | Tamu | `T29` (`GAP-09`) | Draft Ready |
| `UI-CU-09` | Dialog post-login | `UI-CU-09 / Gabung Keranjang Tamu & Akun / 1440x900 / Dialog Merge` | `29:70334` | `x:4060, y:120` | Pelanggan (`Bapak Ahmad Fauzi`) | `T07` (`O-G`) | Draft Ready |
| `UI-CU-09` | Bottom Sheet post-login | `UI-CU-09 / Gabung Keranjang / 390x844 / Bottom Sheet` | `29:70473` | `x:5580, y:120` | Pelanggan (`Bapak Ahmad Fauzi`) | `T07`, `T29` (`O-G`) | Draft Ready |
| `UI-AU-05` | `/forgot-password` | `UI-AU-05 / Lupa Kata Sandi / 1440x900 / Form Email` | `29:70536` | `x:80, y:1160` | Pelanggan / Staf | `T31` (`GAP-08`) | Draft Ready |
| `UI-AU-06` | `/forgot-password` (sent) | `UI-AU-06 / Permintaan Reset Diterima / 1440x900 / Netral` | `29:70566` | `x:1600, y:1160` | Pelanggan / Staf | `T31` (`GAP-08`) | Draft Ready |
| `UI-AU-07` | `/reset-password` | `UI-AU-07 / Buat Kata Sandi Baru / 1440x900 / Reset Valid` | `29:70593` | `x:3120, y:1160` | Pelanggan / Staf | `T31` (`GAP-08`) | Draft Ready |
| `UI-AU-08` | `/reset-password` (expired) | `UI-AU-08 / Tautan Reset Tidak Berlaku / 1440x900 / Kedaluwarsa` | `29:70637` | `x:4640, y:1160` | Pelanggan / Staf | `T31` (`GAP-08`) | Draft Ready |
| `UI-AU-02` | `/staff/login` | `UI-AU-02 / Masuk Staf & Operator / 1440x900 / Selaras UX-00` | `29:72661` | `x:80, y:2200` | Staf / Admin Org | `T02`, `T28` | Draft Ready |
| `UI-AU-04` | `/staff/invite` | `UI-AU-04 / Aktivasi Undangan Staf / 1440x900 / Undangan Sah (Fajar)` | `29:72699` | `x:1600, y:2200` | Staf Terundang (`Fajar Nugroho`) | `T03` | Draft Ready |
| `UI-AU-04` | `/staff/invite` (invalid) | `UI-AU-04 / Undangan Tidak Berlaku / 1440x900 / Kedaluwarsa` | `29:72756` | `x:3120, y:2200` | Staf Terundang | `T03` (`GAP-11`) | Draft Ready |
| `UI-AU-10` | `/select-workspace` | `UI-AU-10 / Pilih Gerai Kerja Staf / 1440x900 / Multi-Scope` | `29:72782` | `x:4640, y:2200` | Admin Org (`Ratna Sari`) | `T02`, `T28` | Draft Ready |
| `UI-AU-09` | Dialog pemulihan sesi | `UI-AU-09 / Sesi Berakhir / 1440x900 / Dialog Pemulihan Draf` | `29:72869` | `x:80, y:3240` | Pelanggan (`Bapak Ahmad Fauzi`) | `T31` (`GAP-12`) | Draft Ready |
| `UI-AU-12` | `403` state | `UI-AU-12 / Akses Dibatasi (403) / 1440x900 / Aman` | `29:72952` | `x:1600, y:3240` | Pelanggan | `T28` (`GAP-13`) | Draft Ready |
| `UI-AU-13` | `404` state | `UI-AU-13 / Halaman Tidak Ditemukan (404) / 1440x900 / Aman` | `29:73003` | `x:3120, y:3240` | Tamu / Pelanggan | `T28` | Draft Ready |
| `UI-CU-18` | `/s/:slug/account` | `UI-CU-18 / Akun Pelanggan & Keluar / 1440x900 / Default (+ Konfirmasi Keluar)` | `29:74802` | `x:80, y:4280` | Pelanggan (`Ibu Sri Wahyuni`) | `T31` (`GAP-15`) | Draft Ready |
| `UI-CU-19` | `/s/:slug/account/edit` | `UI-CU-19 / Edit Profil & Kontak / 1440x900 / Form Validasi` | `29:74954` | `x:1600, y:4280` | Pelanggan (`Ibu Sri Wahyuni`) | `T31` (`GAP-15`) | Draft Ready |
| `UI-AU-11` | `/s/:slug/account/security` | `UI-AU-11 / Keamanan Akun, Sesi Aktif & Privasi / 1440x900 / Pelanggan` | `29:75058` | `x:3120, y:4280` | Pelanggan (`Ibu Sri Wahyuni`) | `T31` (`GAP-15`) | Draft Ready |
| `UI-CU-22` | `/s/:slug/account/history` | `UI-CU-22 / Riwayat Belanja & Percakapan / 1440x900 / Pelanggan` | `29:75185` | `x:4640, y:4280` | Pelanggan (`Ibu Sri Wahyuni`) | `T25`, `T31` (`GAP-14`) | Draft Ready |
| `UI-CU-20` | `/s/:slug/account/membership` | `UI-CU-20 / Portal Anggota Koperasi / 1440x900 / Status Aktif & Status Lain` | `29:75311` | `x:80, y:5320` | Anggota (`Ibu Sri Wahyuni`) | `T24` (`GAP-10`, `O-D`) | Draft Ready |
| `UI-CU-20` (Varian) | `/s/:slug/account/membership` | `UI-CU-20 / Status Pengajuan Menunggu & Revisi / 1440x900 / Varian` | `29:75437` | `x:1600, y:5320` | Pemohon (`Ibu Siti Aminah`) | `T24` (`GAP-10`) | Draft Ready |
| `UI-CU-21` | `/s/:slug/account/membership/apply` | `UI-CU-21 / Ajukan & Revisi Nomor Buku Induk / 1440x900 / Form Pengajuan` | `29:75554` | `x:3120, y:5320` | Pemohon (`Ibu Siti Aminah`) | `T24` (`GAP-10`) | Draft Ready |

---

## 3. Business Rules, Guardrails & Canonical Fixture Synchronization

1. **Cart Preservation & Single-Store Merge (`UI-AU-01`, `UI-AU-03`, `UI-AU-09`, `UI-CU-09`):**
   - `UI-AU-01` menampilkan konteks keranjang aktif tamu (`2 produk · Rp 107.000 di keranjang akan tersimpan` untuk `Toko Harapan Pusat`).
   - `UI-CU-09` (Desktop Dialog & Mobile Bottom Sheet) mempertemukan keranjang tamu (`Beras Pandan Wangi 5 kg × 1 = Rp 72.000` + `Minyak Goreng 1 L × 2 = Rp 35.000`) dengan keranjang tersimpan akun `Bapak Ahmad Fauzi` di gerai yang sama (`Kecap Manis 550 ml × 1 = Rp 18.500`), dengan checkbox per item, kontrol `NumberStepper` per baris, pilihan eksplisit `Gabungkan ke keranjang (3 produk)` (`Rp 125.500` · 4 unit) vs `Gunakan draf baru saja (Rp 107.000)`, serta keterangan eksplisit *"Hanya untuk Toko Harapan Pusat · Belum mereservasi stok atau membuat pesanan otomatis."*
   - `UI-AU-09` (Sesi Berakhir) memulihkan draf keranjang/checkout setelah login ulang **tanpa pernah mengirim pesanan secara otomatis**.
2. **Separated 4-Screen Password Recovery (`UI-AU-05`..`08`):**
   - Keempat state (`Form Email`, `Permintaan Terkirim Netral`, `Buat Kata Sandi Baru`, `Tautan Tidak Berlaku`) ditempatkan sebagai 4 frame terpisah (`29:70536`, `29:70566`, `29:70593`, `29:70637`).
   - `UI-AU-06` memakai respons netral tanpa enumerasi akun (*"Jika email terdaftar di sistem kami, tautan atur ulang kata sandi telah dikirim."*) beserta tombol cooldown `Kirim Ulang (59 dtk)`.
   - `UI-AU-08` tidak menampilkan token mentah atau kode error HTTP.
3. **Zero Forbidden Features & Copy:**
   - Tidak ada login OAuth pihak ketiga (Google/Apple), tidak ada OTP SMS/WhatsApp, tidak ada field NIK wajib pada pendaftaran maupun pengajuan anggota, dan tidak ada angka/string teknis (`HTTP 401/403/404/409`, `GAP-*`, `O-*`, `PD-*`, `token payload`, `account exists`) di dalam copy antarmuka.
4. **Cooperative Membership Sync (`UI-CU-20`, `UI-CU-21` ↔ `UX-03` `7:24620` / `7:24869` / `7:25059`):**
   - `Ibu Sri Wahyuni` (`KSU-ANG-0019`) berstatus `Anggota Aktif`, berlaku `Harga Reguler Default`, sedangkan tarif khusus anggota tetap terkunci menunggu ketetapan pengurus.
   - `Ibu Siti Aminah` (`ANG-2026-0148`, `KSU-1048`, diajukan `27 Nov 2026, 08:50 WIB`, tanpa NIK, catatan buku induk RT 04 Condongcatur, tetap dapat memantau pesanan `ORD-2026-0214`) tersinkron penuh dengan antrean tinjau UX-03 (`7:24869`).
   - Varian `Perlu Revisi / Ditolak` menampilkan pesan publik pengurus beserta tombol `Perbaiki Pengajuan` → `UI-CU-21`; varian `Dicabut` (`KSU-ANG-0088`) menegaskan riwayat belanja dan struk terdahulu tetap utuh.
5. **Customer Privacy & History (`UI-AU-11`, `UI-CU-22`):**
   - `UI-AU-11` menampilkan manajemen sandi, daftar sesi perangkat aktif (`Chrome · Android — Perangkat Ini` & `Chrome · Linux / Desktop` dengan `Keluarkan Perangkat`), dan blok **Privasi & Asisten Belanja** yang memisahkan chat belanja umum (`SES-881` privat) dari chat terhubung keluhan pesanan (`SES-904 · #KLH-2026-042`), serta mencatat kebijakan penyimpanan chat belum diberlakukan penuh.
   - `UI-CU-22` menampilkan transaksi milik `Ibu Sri Wahyuni` (`ORD-2026-0194` / `TRX-079-018` `Rp 142.000`, `TRX-080-011` POS `Rp 91.000`) dan balasan publik `Dewi Lestari` pada `#KLH-2026-042` (*"1 botol Kecap telah diamankan di loket serah terima"*), menyembunyikan seluruh catatan internal CRM.

---

## 4. Interactive Prototype & Visual QA Verification

> Catatan UX-13B (27 Nov 2026): angka `0 broken links` di bawah adalah klaim saat handoff ini ditulis. Sesi UX-13B kemudian tersambung ke Figma live dan mengukur ulang: 3.691 reaction dengan 0 destination rusak, 26 flow start me-resolve, 74/74 hop F01–F08 lolos. Angka ini berlaku untuk struktur prototipe, bukan bukti task success pengguna atau perilaku runtime.

- **Prototype Flow Starting Points on Page `2:3` (102 intra-module awal / 132 total tautan `ON_CLICK` aktif di `29:70047` pasca-integrasi lintas modul, 0 broken links — snapshot historis):**
  1. **`UX-11 Autentikasi & Akun Pelanggan (Desktop 1440)` (`29:70110`):** `UI-AU-01` ↔ `UI-AU-03` ↔ `UI-CU-09` ↔ `UI-CU-18` ↔ `UI-CU-19` ↔ `UI-AU-11` ↔ `UI-CU-22` ↔ `UI-CU-20` ↔ `UI-CU-20 Varian` ↔ `UI-CU-21`, serta alur pemulihan `UI-AU-01` → `UI-AU-05` → `UI-AU-06` → `UI-AU-07` / `UI-AU-08` → `UI-AU-01`, dan alur `UI-AU-11` (`Keluarkan Semua Perangkat Lain`) → `UI-AU-09` → `UI-CU-09`.
  2. **`UX-11 Autentikasi Pelanggan (Mobile 390)` (`29:70158`):** `UI-AU-01 Mobile` ↔ `UI-AU-03 Mobile` → `UI-CU-09 Bottom Sheet` → `UI-AU-01 Mobile`.
  3. **`UX-11 Portal Masuk Staf & Workspace Picker (Desktop 1440)` (`29:72661`):** `UI-AU-02` ↔ `UI-AU-04 Valid` / `UI-AU-04 Expired` ↔ `UI-AU-10` (plus link kembali ke `UI-AU-01` / `UI-AU-05`).
- **Visual QA Inspection (`1x` `figma_capture_screenshot` + `read_file`) & Fixes Applied:**
  - Memperbaiki opacity backdrop scrim pada `UI-CU-09` Desktop (`29:70334`), `UI-CU-09` Bottom Sheet (`29:70473`), dan `UI-AU-09` (`29:72869`) menjadi `0.45` agar konteks gerai/checkout tetap terbaca di balik scrim.
  - Mempertahankan ukuran alami `NumberStepper` (`104×32`) pada baris item mobile `29:70473` sehingga tombol `+` dan nominal `Rp 72.000` tidak terpotong di viewport `390px`.
  - Menata ulang `UI-CU-18` (`29:74802`) menjadi tata letak 2-kolom bersih di bawah ringkasan profil agar kartu konfirmasi `Keluar Akun?` tampil di kolom kanan tanpa menutupi kartu `Riwayat Belanja & Percakapan`, serta menyesuaikan lebar judul kartu `Keanggotaan Koperasi` agar badge `KSU-ANG-0019` utuh sempurna.
  - Menghilangkan single-word wrap orphan pada `Unit Sembako Barat` di `UI-AU-10` (`29:72782`) dan menyamakan tinggi kartu sejajar pada `UI-AU-11` (`29:75058`), `UI-CU-20` (`29:75311`), dan `UI-CU-20 Varian` (`29:75437`).
  - Audit otomatis pasca-perbaikan: **24 frame**, **0 overlap**, **0 overflow**, **0 font `Inter`**, **0 istilah terlarang**.

---

## 5. Open Policy Decisions & Dependencies (Pending G1)

1. **Kebijakan Tarif Khusus Anggota (`O-D` / `PD-06`):** `Harga Reguler Default` aktif; tarif khusus anggota tetap dikunci sampai pengurus koperasi menetapkan aturan resmi.
2. **Kriteria Revisi & Pencabutan Keanggotaan (`PD-11` / `GAP-10`):** Batas pengajuan ulang setelah penolakan dan alur pencabutan oleh pengurus menunggu ketetapan.
3. **Retensi Percakapan Asisten Belanja (`PD-13`):** Durasi penyimpanan otomatis dan aturan redaksi riwayat chat belanja umum menunggu keputusan pengelola toko.
4. **TTL Sesi & Tautan Reset (`O-I` / `GAP-08`):** Menetapkan durasi kedaluwarsa tautan reset, cooldown kirim ulang (`59 dtk`), serta masa berlaku sesi perangkat di backend Stage 03.
5. **Lisensi Aset Ikon RAUT (`2:98`):** Konfirmasi hak pakai komersial dari penulis `rikoarik/raut-icon-pack` sebelum tahap frontend/produksi.

## Sign-off

- **Designer / Product Owner / Frontend Lead:** **Pending (`Gate G1` belum disetujui; tidak ada implementasi kode pada Stage 01).**
