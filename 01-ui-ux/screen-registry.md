# Screen registry — kebutuhan dan kandidat desain

Baseline122 entri kebutuhan logis, ditambah ekstensi desain yang dipetakan di bawah; jumlah ini bukan kewajiban jumlah halaman. Role, kebutuhan data, aksi dan acceptance dipertahankan; route, screen grouping dan layout adalah kandidat untuk diuji dan disederhanakan. Desainer tidak harus menyalin referensi. Gate yang menyebut fixture/otorisasi/transaksi merupakan target prototype/skenario dan kelak diverifikasi oleh frontend/backend; bukan bukti keamanan dari Figma. Gunakan [implementation-plan.md](implementation-plan.md) untuk proses desain dan [DESIGN.md](DESIGN.md) untuk arahan visual. Setiap ID yang dikonsolidasikan tetap dipetakan di handoff. kebijakan operasional perlu validasi; R19 dan policy terkait masih proposal.


## Current design status — 27 November 2026

UX-10 (`Customer Storefront & AI Chat`), UX-11 (`Authentication & Account`), dan UX-12 (`Mobile Web App & Responsive Consolidation`) telah selesai dirancang paralel oleh tiga subagent (`Sections 26–28` di halaman `2:3`) beserta integrasi master bersama (`29:69778` di `0:1`). UX-13 sedang menyusun audit desain dan handoff release candidate; seluruh modul `UX-00` s.d. `UX-12` tetap **DRAFT / PENDING REVIEW (`Gate G1` Pending)**, tanpa kode frontend/backend. Tidak ada perubahan policy yang dianggap disetujui. Rujukan data kanonik: [fixture-ux07-ux09.md](fixture-ux07-ux09.md), [fixture-ux10-ux12.md](fixture-ux10-ux12.md), serta laporan integrasi [handoff-ux07-ux09-integration.md](handoff-ux07-ux09-integration.md) dan [handoff-ux10-ux12-integration.md](handoff-ux10-ux12-integration.md).

## 2. Role dan workspace

Matriks berikut adalah minimum proposal; admin dapat memiliki beberapa grant. Menu disembunyikan sesuai grant, API wajib tetap memeriksa otorisasi. Tidak ada shared staff account.

| Modul | Superadmin platform | Admin/pengurus | CRM | Kasir | Petugas pesanan/stok | Pelanggan |
|---|---|---|---|---|---|---|
| Organisasi/gerai/platform access | Kelola metadata | Gerai sendiri (sesuai izin) | — | — | — | — |
| Pengguna/role | Admin platform | Undang & atur staf di scope | — | — | — | Akun sendiri |
| CRM/anggota | Tidak default | Kelola/review sesuai grant | Kelola; review jika diberi grant | Cari/tautkan minimal | — | Profil sendiri |
| POS/shift | — | Review; aksi sesuai grant | Riwayat terbatas | Operasikan | — | — |
| Fulfillment | — | Monitor/otorisasi | Bantuan sesuai grant | Pickup/akses sesuai grant | Siapkan/tandai siap | Milik sendiri |
| Inventori/pemasok | — | Kelola/approve | — | Stok tersedia saja | Draft/operasikan sesuai grant | Stok tersedia publik |
| Laporan/audit | Audit platform | Scope sendiri | Sesuai izin | Shift sendiri | Sesuai izin | Struk sendiri |
| Policy/chat | Platform metadata | Konfigurasi gerai | Bantuan | — | — | Chat belanja |

### Shell dan routing (proposal)

- `/platform/*`: superadmin; shell terpadu `GlobalHeader` (`56px`: toggle ciut, `OrganizationSwitcher` `29:81120`, pemicu `CommandPalette` `⌘K` `6:17944`, notifikasi `29:81121`, `AccountMenu` `29:81122`) + `PlatformSideNav` (`248px` terbuka / `72px` ciut) dalam 4 kelompok tanpa footer akun duplikat: **Utama** (`Ringkasan`, `Analitik Platform`), **Organisasi & Pengguna** (`Organisasi`, `Gerai`, `Pengguna & Akses`), **Fitur, AI & Layanan** (`Fitur & AI`, `Pusat Bantuan`, `Pengumuman`), **Keamanan & Sistem** (`Kesehatan Sistem`, `Keamanan & Audit`, `Pengaturan Global`). Di seluler (`390×844` s.d. `430×932`), menggunakan `PlatformMobileTopBar`, laci navigasi geser (`6:19403`), dan `PlatformMobileBottomNav` 4-tab (`Ringkasan`, `Organisasi`, `Pengguna`, `Bantuan`). Akun operator (`UI-PL-11`) diakses dari `PlatformAccountMenu` di header agar bebas duplikasi dan terisolasi dari store context workspace.
- `/workspace/:storeId/*`: shell terpadu `GlobalHeader` (`56px`: toggle ciut, `StoreSwitcher`, `CommandPalette` `⌘K`, `NotificationPopover`, `AccountMenu`) + `WorkspaceSideNav` (`248px` terbuka / `72px` ciut): Ringkasan, Persetujuan, Kasir POS, Pesanan Online, Produk & Stok, Pemasok, Pelanggan, Anggota, Laporan, Pengaturan (dengan sub-navigasi vertikal pengaturan). Admin dapat berpindah scope hanya antar gerai berizin; form kotor dan transaksi aktif harus dilindungi sebelum berpindah.
- `/s/:slug/*`: customer storefront dengan Chat, Katalog, Keranjang, Pesanan, Akun. Tidak ada sidebar admin.
- `/login`, `/register`, `/forgot-password`, `/reset-password`, `/staff/invite`: auth shared surface sesuai konteks. Return URL internal allowlist. Route login staf/customer boleh berbeda visual entry, bukan akun publik memberi role staf.
- IDs `UI-*` adalah ID kandidat desain baru. Route ditampilkan relatif ke shell kecuali dinyatakan lain; parameter tidak memberikan otorisasi.

## 3. Roadmap dan milestone

| Fase | UI scope | Hasil wajib | Dependensi UI | Requirement |
|---|---|---|---|---|
| 0 | Foundations, auth shell, routing, data contracts | Komponen Figma, fixture, responsive shells | — | R01/R02/R18 |
| 1 | Superadmin platform | Organisasi, gerai, akses dan audit platform | 0 | R19 (proposal) |
| 2 | Admin gerai | Ringkasan, staff access, approval queue, publikasi | 0,1 | R01/R02/R12/R15/R16/R17 |
| 3 | CRM & membership | Directory, customer detail, verifikasi anggota, keluhan | 2 | R14/R15 |
| 4 | Kasir POS | Shift, direct sale, hold, tunai, struk, refund/close | 2,3; fixture produk/stock | R08–R10 |
| 5 | Pesanan online | Queue, detail, prepare, ready, pickup, cancel | 4 | R06–R08 |
| 6 | Produk & inventory | Master, saldo, ledger, stocktake, rusak | 2; kontrak produk/stock | R03/R11/R12 |
| 7 | Pemasok & penerimaan | Supplier, surat jalan, penerimaan, retur | 6 | R13 |
| 8 / UX-08 | Reports & Analytics | Laporan lunas, kas, stok, produk, pelanggan, penerimaan, perbandingan dan ekspor | 2–7 | R16/R17/R18 |
| 9 / UX-09 | Settings & Access Management | Konsolidasi organisasi/gerai, akses, operasional, akun/sesi dan audit; reuseUX02/03 | 2/3;7/8 | R02/R16/R17/R18 |
| 10 / UX-10 | Etalase pelanggan & asisten belanja | Storefront `/s/:slug`, chat belanja AI, katalog 8 SKU, keranjang bersama, checkout tunai, kode ambil, struk & bantuan (`Sec 26` `29:70046`) | 0; kontrak 3–8 | R01–R07/R14/R15/R18 |
| 11 / UX-11 | Autentikasi, pemulihan & akun pelanggan | Login/daftar pelanggan & staf, 4 state lupa sandi, merge keranjang tamu, sesi/403/404, profil, keamanan & portal anggota (`Sec 27` `29:70047`) | 0–10 | R02/R14/R15/R18 |
| 12 / UX-12 | Aplikasi web seluler & konsolidasi responsif | Shell mobile `390/360/430`, keyboard chat, bottom sheet, tablet transisi, recovery offline & hub/lookup mobile staf (`Sec 28` `29:70048`) | 0–11; mobile 2–9 | R01–R18 |

Urutan desain mengikuti prioritas pengguna; backend dibangun setelah frontend mock dan mengikuti dependensi domain sendiri. Jangan menganggap fase desain yang selesai berarti API siap. Tidak menetapkan estimasi waktu tanpa kapasitas tim. P0 sebelum pilot; fitur dengan aturan belum disetujui tetap disabled/mock-only untuk review.

## 4. Fase 0 — Design foundations

- Definisikan design tokens, role navigation, pattern library, typography, grid, adaptive states, copy dan assets; buat prototype lintas surface.
- Audit template Astryx yang benar-benar tersedia, pilih pola, dokumentasikan sumber. Uji task walk-through POS dan customer sebelum finalisasi. Tidak perlu setup npm atau backend pada tahap ini.
- Siapkan fixture yang konsisten dan catat requirement, state dan route proposal. State ditempatkan pada screen terkait, bukan galeri produksi.

## 5. Fase 1–9 — Screen registry dan task UI per modul

Setiap baris adalah satu screen atau dialog logis, bukan halaman yang menumpuk semua contoh. D = desktop-first, M = mobile-first, R = responsive kedua. `*` berarti scope/kebijakan harus disetujui sebelum production. Untuk setiap screen buat default/loading/empty/error bila relevan, permission, submit success/failure, serta test role. Detail tindakan dan acceptance di bawah masing-masing modul.

### Fase 1 — Superadmin platform

Viewport: R (`1440×900`, `1280×800` sidebar ciut, tablet `1024/768`, mobile `360/390/430`). Requirement: R19 (proposal); R02/R18 untuk akses.

**Kebutuhan desain:** Buat list/detail/CRUD organisasi dan gerai dengan shell `GlobalHeader` + `PlatformSideNav` sendiri. Lifecycle suspend, provisioning admin, pengarsipan, penghapusan data, dan pemulihan adalah policy review, bukan default destructive action. Overlay global desktop dipisah bersih ke empat state terpisah di Section 01 (`CommandPalette` `6:17944`, `OrganizationSwitcher` `29:81120`, `NotificationPopover` `29:81121`, `AccountMenu` `29:81122`) tanpa kebocoran data stok/kasir toko. `UI-PL-04` ditata menjadi 4 tab ruang kerja (`Ringkasan & Kesiapan`, `Gerai & Kesiapan`, `Kuota & Fitur`, `Siklus Hidup & Akses`), dan `UI-PL-10` menyertakan state batas izin/pemulihan 403 (`29:78807`). Fixture kanonik konsisten di seluruh screen: **4 organisasi** (2 Aktif, 1 Menunggu Aktivasi, 1 Ditangguhkan), **5 gerai** (2 Publik, 2 Draf, 1 Nonaktif), **8 akun/undangan**, **3.220 pesanan selesai (30 hari)**, latensi AI **410 ms**, serta **3 tiket terbuka**. Jangan membuat impersonation, subscription, billing, health telemetry palsu, atau akses universal ke data toko.

| ID | Screen | Route / posisi | Layout dan data | Aksi utama | State / acceptance khusus |
|---|---|---|---|---|---|
| UI-PL-01 | Ringkasan platform (+ Overlays & Mobile) | /platform (`2:1486`, `2:1662`, `6:17944`, `29:81120..22`, `29:85546`) | Pusat kendali actionable: 4 KPI terukur, Antrean Tindak Lanjut Platform (kedaluwarsa undangan, gerai draf siap cek, admin terkunci, AI lambat ringan/tiket), Kesiapan & Status Layanan, Aktivitas Audit Terbaru; 4 overlay desktop terpisah | Tindak lanjuti antrean, buka dialog undangan/organisasi, panggil Command Palette (`⌘K`) atau switcher | Data kosong (`2:1662`) tanpa grafik palsu; nol kebocoran item opname/POS di overlay platform |
| UI-PL-02 | Daftar organisasi | /platform/organizations (`2:1752`, `6:19366`, `2:4621`) | Tabel 4 organisasi (`KSU-HPN`, `KTS-JBR`, `KWM-BDG`, `KNB-MKS`), filter status, `Pagination` (hanya `Pg/1` aktif & tombol nav nonaktif) | Buat organisasi, buka detail/siklus hidup, filter status | Tidak ada PII pelanggan; tanpa duplikasi pagination; label responsif bersih tanpa teks breakpoint |
| UI-PL-03 | Buat organisasi* | /platform/organizations/new (`2:1981`) | Form nama, kode unik, wilayah, identitas kontak admin awal, daftar periksa onboarding 4 tahap + `ValidationMessage` inline | Simpan organisasi, simpan & lanjut tambah gerai, batal | Validasi duplikat kode inline; pratinjau alur aktivasi awal sebelum publikasi |
| UI-PL-04 | Detail organisasi* | /platform/organizations/:id (`2:2143`, `29:79494`, `29:79852`, `29:80170`, `2:4679`) | Breadcrumb kembali ke daftar, header nama/status, 4 tab workspace terpadu: `Ringkasan & Kesiapan`, `Gerai & Kesiapan`, `Kuota & Fitur`, `Siklus Hidup & Akses` | Edit metadata, tambah gerai, cek kesiapan publikasi, ubah status, undang admin | Batas fitur berbayar/QRIS & pengarsipan tetap bertanda `Usulan Kebijakan — Belum Aktif` |
| UI-PL-05 | Edit/status organisasi* | dialog dari detail (`2:2287`) | Form konfirmasi perubahan status (`Tangguhkan Organisasi?`), tab latar sinkron dengan `UI-PL-04`, ringkasan dampak & alasan | Simpan perubahan status atau batal | Tampilkan banner dampak & label `Usulan Kebijakan`; tidak hapus transaksi/kas historis |
| UI-PL-06 | Daftar seluruh gerai | /platform/stores (`2:3474`) | Tabel 5 gerai (`2` Publik, `2` Draf, `1` Nonaktif), filter organisasi/publikasi/status, `Pagination` konsisten (`1–5 dari 5`) | Cari, filter, tambah gerai, buka detail & kesiapan | Filter organisasi selalu visible; no cross-scope mutation |
| UI-PL-07 | Buat/edit gerai* | /platform/stores/new atau :id/edit (`2:3666`) | Form organisasi induk, nama, slug `/s/...`, alamat, jam, zona waktu, status `Draf (Belum Publik)` + panel Pratinjau Kesiapan Publikasi 4 pemeriksaan | Simpan gerai (draf aman), validasi slug, batalkan | Slug unik sesuai policy; menyarankan mulai dari `Draf` sebelum stok & admin siap |
| UI-PL-08 | Detail gerai | /platform/stores/:id (`2:3758`) | Identitas & publikasi gerai, daftar admin ditugaskan, Daftar Periksa Kesiapan Publikasi 4 poin (`4/4 Terpenuhi`), isolasi privasi gerai | Buka detail akses, edit metadata gerai | Tidak menampilkan data transaksi kasir, saldo stok, atau PII pelanggan |
| UI-PL-09 | Akses platform dan admin organisasi* | /platform/access (`2:3879`, `2:4034`, `2:4724`) | 3 tab terhubung (`Admin Organisasi (4)`, `Undangan Tertunda (2)`, `Operator Platform (2)`), banner `Perlindungan Admin Terakhir`, tabel status (`Aktif`, `Terkunci Sementara`, `Ditangguhkan`), panel ringkasan undangan 72 jam | Undang admin organisasi (`2:4034`), cabut/kelola akun, buka tab Operator | Tidak memberi role POS otomatis; mencegah pencabutan admin aktif terakhir (`Hendra Wijaya`) |
| UI-PL-10 | Audit platform & Pembatasan Akses | /platform/audit (`2:4223`, `2:4364`, `29:78807`, `2:4763`) | 3 tab (`Log Audit Platform`, `Kebijakan Keamanan`, `Peringatan Akses`), tabel permanen 18 peristiwa, panel kanan `Detail Peristiwa Audit` teredaksi + layar 403/pemulihan (`29:78807`) | Cari, buka detail `AUD-20261127-0041`, tinjau 403/ajukan eskalasi | Redaksi PII/token otomatis; penolakan akses non-destructive tanpa kebocoran data organisasi |
| UI-PL-11 | Akun superadmin | /platform/account (`2:4539`) | Profil operator platform (`Bagus Prasetyo`), status MFA Wajib Aktif, sandi, manajemen sesi, keluar | Edit profil, ubah kata sandi, keluar dari konsol | Diakses lewat `PlatformAccountMenu` di header; bebas setting gerai |

### Fase 1B — Ekstensi Superadmin Platform (UX-01B)

Viewport: R (Desktop `1440×900` / `1280×800` + Tablet `1024/768` + Mobile `360/390/430`). Requirement: R19 (proposal); R02/R18 untuk akses. Fitur berbayar/langganan berstatus **Proposal (menunggu persetujuan pemilik produk)** dan tetap non-penagihan.

| ID | Screen | Route / posisi | Layout dan data | Aksi utama | State / acceptance khusus |
|---|---|---|---|---|---|
| UI-PL-12 | Siklus hidup & arsip organisasi* | /platform/organizations/:id/lifecycle (+ dialog) (`6:13020`, `6:13199`) | Stepper 5 tahap (`Draf`, `Uji Coba 14 Hari`, `Aktif Operasional`, `Ditangguhkan`, `Siap Diarsipkan (Usulan)`), dampak, riwayat transisi, batas sumber daya (`KNB-MKS`) | Aktifkan kembali, ajukan arsip konfirmasi ganda kode org | Arsip bersifat usulan kebijakan dengan retensi 5 tahun baca-saja; tidak hapus buku kas historis |
| UI-PL-13 | Direktori pengguna & Operator Platform* | /platform/users (+ drawer & tab operator) (`6:13396`, `6:13609`, `29:84068`, `6:15728`, `6:19513`) | Tab `Semua Akun (8)`, `Admin Organisasi (4)`, `Operator Platform (2)`, `Undangan Tertunda (2)`; drawer Kontrol Keamanan (`6:13609`); matriks batas wewenang operator (`29:84068`) | Cari, filter, buka kontrol keamanan, atur izin operator | Tidak menampilkan sandi, saldo stok, opname, atau mengambil alih shift kasir gerai |
| UI-PL-14 | Manajemen fitur & proposal monetisasi* | /platform/features (+ tab Proposal Paket) (`6:13868`, `6:14048`) | 4 tab terintegrasi (`Sakelar Fitur`, `Konfigurasi AI`, `Pemakaian AI`, `Paket & Langganan (Proposal)`); `Katalog & Ambil di Toko` `2 / 4 Organisasi Aktif`, `QRIS Dinamis` `Terkunci Kebijakan` | Atur target pilot organisasi, tinjau proposal paket non-aktif | Fitur berbayar/QRIS terkunci (`Usulan Belum Aktif`); tidak memproses penagihan nyata |
| UI-PL-15 | Konfigurasi penyedia AI & Riwayat Uji* | /platform/ai/config (+ drawer) (`6:14242`, `29:84410`) | Pemilihan model utama (`gemini-2.5-flash` 410 ms) & cadangan (`gemini-2.5-flash-lite` 92 ms), kunci `••••8F4A`, timeout fallback `> 45 detik`, kuota harian + drawer `Uji Koneksi & Riwayat AI` (`29:84410`) | Uji koneksi API, rotasi kunci, simpan batas kuota & cadangan | Mode cadangan ke katalog reguler teruji; asisten AI dilarang mengubah stok atau kasir |
| UI-PL-16 | Penggunaan & biaya AI | /platform/ai/usage (`6:14422`) | KPI terpadu (`48.920` kueri, `18,4 Jt` token, `Rp 1.482.000`, `1` gerai `84%`), tabel beban 4 organisasi, `Pagination` 1 halaman disabled | Filter periode, atur batas harian ke `UI-PL-15` | Hanya metrik agregat server; tidak membaca transkrip percakapan pribadi pelanggan |
| UI-PL-17 | Analitik platform | /platform/analytics (`6:14649`, `6:19287`, `6:15673`) | KPI (`2 dari 4` org aktif, `2 dari 5` gerai publik, `3.220` pesanan selesai 30 hr tanpa angka pertumbuhan fiktif, `99,4%` keandalan), kanal `Ambil di Toko` vs `13` pesanan menunggu pelunasan | Filter periode, telusuri rincian biaya AI (`UI-PL-16`) | Tanpa mengekspos keranjang pribadi, pelanggan individu, atau kas harian toko |
| UI-PL-18 | Pusat bantuan & eskalasi organisasi | /platform/support (`6:14837`, `6:15867`) | 3 chip antrean (`Terbuka (3)`, `Menunggu Balasan (2)`, `Selesai (19)`), thread tiket (`#TKT-104`, `#TKT-103`, `#TKT-102`), banner `Diagnostik Baca-Saja`, tombol ajukan izin & tautkan ke `#INC-2026-07` | Balas admin, tambahkan catatan internal, tandai selesai, tautkan insiden | Izin akses terbatas disetujui admin berbatas waktu; data penjualan/pelanggan tertutup |
| UI-PL-19 | Kesehatan sistem & Manajemen Insiden | /platform/health (+ drawer insiden) (`6:15026`, `29:86290`, `6:15805`, `6:19485`) | Banner `99,94%`, tabel 5 layanan (`Gateway AI` `410 ms` `Lambat Ringan`), kartu `INC-2026-07`, drawer `Manajemen Insiden & Pemulihan` (`29:86290`) dengan verifikasi failover & kronologi | Segarkan status, uji koneksi (`29:84410`), kelola insiden, terbitkan pengumuman | Konsisten `410 ms` di seluruh modul; tanpa stack trace internal di antarmuka pengguna |
| UI-PL-20 | Pengumuman platform | /platform/announcements (`6:15218`) | Daftar pengumuman relevan platform (`Organisasi Aktif (2)` `2 / 2 org aktif`, `Admin Organisasi & Gerai` `4 admin`), komposer & pratinjau banner workspace | Buat draf, jadwalkan, arsipkan, terbitkan sekarang | Sasaran sesuai organisasi/admin aktif tanpa istilah internal stok gerai yang tidak relevan |
| UI-PL-21 | Kebijakan keamanan platform* | /platform/security (`6:15375`) | Paired 3 tab dengan `UI-PL-10`, kewajiban MFA operator, syarat sandi min. 10 karakter (terkunci), TTL 8 jam, jeda gagal masuk 5×/15 mnt, peringatan aktif (`Andi Setiawan`) | Simpan kebijakan keamanan, tinjau akun terkunci di `UI-PL-13` | Redaksi log audit dan kebijakan sandi minimum tetap aktif |
| UI-PL-22 | Pengaturan global & Mode Pemeliharaan* | /platform/settings (+ dialog konfirmasi ganda) (`6:15525`, `29:86648`) | Sub-nav `Umum & Regional`, `Retensi Audit & Data`, `Mode Pemeliharaan`, `Monetisasi (Proposal)` + dialog konfirmasi ganda tertulis `AKTIFKAN PEMELIHARAAN` menyebut dampak `13` pesanan aktif (`29:86648`) | Simpan standar regional/retensi, kelola mode pemeliharaan konfirmasi ganda | Mode pemeliharaan membutuhkan konfirmasi ganda 2/2 tertulis; bebas duplikasi profil toko |

**Gate fase:** Organisasi dan gerai dapat dikelola dari fixture terisolasi; user admin tenant lain ditolak ketika membuka URL langsung; audit dan log AI tetap menghormati privasi; modul monetisasi/langganan tetap bertanda proposal hingga R19 & kebijakan bisnis mendapat persetujuan pemilik produk.

### Fase 2 — Admin/Pengurus gerai

Viewport: R (`1440×900`, `1280×800` sidebar ciut, tablet `1024/768`, mobile `360/390/430`). Requirement: R01/R02/R12/R15/R16/R17/R18.

**Kebutuhan desain:** Bangun dashboard dari action queue, bukan kartu filler. Gunakan shell `GlobalHeader` (`StoreSwitcher`, `⌘K`, `NotificationPopover`, `AccountMenu`) + `WorkspaceSideNav` yang sama pada seluruh fase staf. Approval inbox adalah indeks permintaan; detail domain dapat direuse melalui route terkait. Tunjukkan store context pada setiap aksi. Overlay workspace didokumentasikan pada `UI-AD-01 / Overlays` (`6:18763`).

| ID | Screen | Route / posisi | Layout dan data | Aksi utama | State / acceptance khusus |
|---|---|---|---|---|---|
| UI-AD-01 | Dashboard operasional (+ Switcher & Overlays) | /overview | KPI penjualan lunas, pesanan menunggu, stok minimum, shift aktif, task approval, `StoreSwitcher`, `CommandPalette` (`⌘K`), `NotificationPopover` & `AccountMenu` | Buka antrean, laporan, approval, pindah gerai | Unpaid tidak dihitung sebagai pendapatan; loading independen |
| UI-AD-02 | Notifikasi | /notifications | Daftar kejadian pesanan baru, stok rendah, approval; unread | Tandai baca, buka resource | Hanya scope aktif; resource yang hilang aman |
| UI-AD-03 | Tim dan staf | /settings/team | Tabel staf, role, gerai, status, last update, `Pagination` | Cari, undang, buka profil | Tidak tampilkan password/token |
| UI-AD-04 | Undang staf | dialog dari Tim / bottom sheet mobile | Email, role, scope, ringkasan permission | Kirim undangan | Grant baru hanya setelah aktivasi; sukses/expired/revoke |
| UI-AD-05 | Detail staf dan akses* | /settings/team/:id | Profil minimum, role, scope, undangan/status | Ubah grant, revoke undangan/akses | Konfirmasi perubahan dan cegah eskalasi role/shift aktif |
| UI-AD-06 | Role & permission* | /settings/roles | Daftar role preset, matriks izin per domain | Lihat dan atur grant yang diizinkan | Jangan membuat custom role engine tanpa keputusan |
| UI-AD-07 | Approval inbox | /approvals | Tabs anggota, opname, retur/selisih bila diwajibkan; status, pemohon, tanggal, `Pagination` | Buka request terkait modul | Hanya approval yang berhak; retur tertahan sesuai policy |
| UI-AD-08 | Detail approval | /approvals/:id | Snapshot before/after, alasan, actor, dampak, status | Setujui/tolak jika policy mengizinkan | Validasi versi, konfirmasi, alasan dan audit |
| UI-AD-09 | Profil dan publikasi gerai | /settings/store (+ /settings/organization) | Nama, alamat, jam, slug, status storefront, preview link, scope organisasi berizin | Edit, publish/unpublish, konfirmasi nonaktif | Non-publik blok order baru; order lama tetap dapat diakses |
| UI-AD-10 | Akun staf | /account | Profil, role & scope aktif, keamanan, sesi | Ubah profil, password, cabut sesi, keluar | Tidak mengubah grant sendiri |
| UI-AD-11 | Riwayat aktivitas gerai | /settings/activity | Timeline kejadian gerai di scope organisasi, `Pagination` & filter periode | Filter kategori, telusuri entitas terkait | Hanya scope organisasi berizin; read-only tanpa PII lintas tenant |

**Gate fase:** Admin dapat undang staf, mengelola publikasi, meninjau request dengan role tepat. Kasir tidak bisa mengubah policy; staf hanya melihat scope yang diizinkan. Dashboard tidak menggabungkan pending order sebagai penjualan.

### Fase 3 — CRM dan membership

Viewport: R (`1440×900`, `1280×800` sidebar ciut, tablet `1024×768` & `768×1024`, mobile `360/390/430`). Requirement: R14/R15/R18.

**Kebutuhan desain:** Utamakan list-detail dan timeline dengan shell `GlobalHeader` (`56px`, `StoreSwitcher`, `⌘K`) + `WorkspaceSideNav` (`Active=Pelanggan` / `Anggota` / `Kasir` / `Collapsed`). Segmentasi sesuai desain pilot berdasarkan perilaku belanja ritel: **Anggota Aktif**, **Belanja Rutin (>=3x)**, **Reguler Sesekali**, **Pasif (>60 hari)**, dan **Pembeli Anonim (agregat kasir tanpa profil fiktif)**; dilarang menambah campaign marketing, lead pipeline, scoring, mass messaging, poin loyalitas, atau segmentasi AI. Data pelanggan hanya minimum untuk pekerjaan dan NIK tidak diwajibkan.

**Konsolidasi layar pada `02 Staff Admin` (`2:3`, Sections `07`–`10`):**
- `UI-CR-04` (*Riwayat transaksi pelanggan*) & `UI-CR-05` (*Percakapan pelanggan*) dikonsolidasikan menjadi **Tabs terpadu di dalam `UI-CR-02` (`Detail pelanggan`)** bersama timeline aktivitas pelanggan.
- `UI-CR-12` (*Catat keluhan/tindak lanjut*) disatukan sebagai panel kanan pada `UI-CR-11` (`Detail keluhan`, desktop split) serta dedicated `430×932` Mobile Bottom Sheet (`7:26112`).
- Pencarian minimum kasir (`UI-POS-03`, `7:22647`) ditempatkan sebagai `Drawer` hak akses terbatas langsung di atas workstation kasir (`Active=Kasir`).

| ID | Screen | Route / posisi | Layout dan data | Aksi utama | State / acceptance khusus |
|---|---|---|---|---|---|
| UI-CR-01 | Ringkasan, segmen & direktori pelanggan | /customers | Ringkasan & analitik perilaku belanja ritel (lunas vs unpaid terpisah), tabel nama, kontak masked, segmen, member status, transaksi lunas/menunggu, `Pagination` & baris agregat anonim | Cari, filter segmen/keluhan, sort, buka profil, reset filter | Anonim agregat/riwayat tanpa profil palsu; empty, no result & mobile/1280 adaptif |
| UI-CR-02 | Detail pelanggan | /customers/:id | Breadcrumb, header profil, ringkasan belanja (lunas vs unpaid terpisah), tabs `Riwayat Belanja`, `Keanggotaan & Harga`, `Percakapan Bantuan`, `Keluhan & Catatan`, dan activity timeline | Buka transaksi, keluhan atau pengajuan member | Data hanya scope yang sah; ringkasan dari data server |
| UI-CR-03 | Tambah & edit data pelanggan* | dialog dari direktori/profil | Nama/kontak yang diizinkan, catatan gerai internal, alasan pembaruan data | Simpan, batal | Jangan ubah keanggotaan langsung; tanpa kewajiban NIK |
| UI-CR-04 | Riwayat transaksi pelanggan | tab pada `/customers/:id` | Tabel online dan POS tertaut, tanggal, channel, status bayar, total lunas vs unpaid | Filter status bayar, buka detail/struk berizin | Unpaid berbeda dari lunas; tidak gabung anonim tanpa bukti |
| UI-CR-05 | Percakapan pelanggan | tab pada `/customers/:id` | List sesi dan reader transcript berizin terkait bantuan/keluhan + banner privasi | Buka percakapan terkait bantuan/keluhan | Data private; tampilkan redaksi sesi non-keluhan dan batas akses |
| UI-CR-06 | Daftar anggota koperasi | /members | Tabs status (Aktif/Antrean/Ditolak/Dicabut), tabel nomor buku induk, nama, status, kebijakan tarif aktif, peninjau & `Pagination` | Filter status, buka detail, buka antrean/kebijakan | Pelanggan biasa bukan member otomatis; tablet `768px` pakai grid kartu |
| UI-CR-07 | Antrean pengajuan member | /members/requests | Daftar status pending & revisi, ID ajuan (`ANG-...`), nomor buku induk diajukan, pemohon, pemeriksaan duplikat | Cari, filter, buka halaman tinjauan | Sinkron dengan antrean persetujuan pengurus; tanpa field NIK |
| UI-CR-08 | Review pengajuan anggota | /members/requests/:id | Data pengajuan, pemeriksaan buku induk & histori belanja, keputusan (`Setujui`/`Revisi`/`Tolak`), pesan tampil ke pelanggan terpisah dari catatan internal pengurus | Setujui, minta revisi, atau tolak sesuai grant | Konfirmasi, alasan yang boleh dibaca pemohon, cegah review ganda (`version lock`) |
| UI-CR-09 | Detail anggota, kebijakan harga & pencabutan | /members/:id (+ dialog) | Kartu membership, panel kebijakan tarif (`Harga Reguler Default` ON terkunci vs `Tarif Khusus Anggota` terkunci proposal), riwayat status & dialog konfirmasi penangguhan/pencabutan | Tinjau kebijakan harga, tangguhkan atau cabut* sesuai izin | Cabut memerlukan alasan audit & tidak menghapus struk historis; harga reguler default |
| UI-CR-10 | Keluhan dan bantuan | /complaints | Tabs/filter status & kanal, tabel keluhan, ref order/POS, penanggung jawab & `Pagination` | Filter, buka detail, catat keluhan baru | No-results, batas akses scope, tanpa mutasi stok/kas |
| UI-CR-11 | Detail keluhan | /complaints/:id | Breadcrumb, ref pesanan, timeline yang memisahkan tegas `Tanggapan Publik` vs `Catatan Internal Staf (Tersembunyi)` | Ubah status, lihat order terkait | Catatan internal tidak bocor ke pelanggan |
| UI-CR-12 | Catat keluhan/tindak lanjut | panel kanan `/complaints/:id` & bottom sheet mobile `430×932` | Pilihan jenis catatan (`Balasan ke Pelanggan` vs `Catatan Internal`), update status, deskripsi & peringatan non-mutasi | Simpan tindak lanjut | Tidak mengubah order atau saldo stok secara diam-diam |
| UI-POS-03 (CRM lookup) | Pencarian pelanggan/member kasir | drawer dari `/pos` (`7:22647`) | Pencarian cepat HP/nama/no. buku, opsi `Pembeli Anonim (Walk-In)` tanpa akun, banner pembatasan privasi peran kasir | Tautkan pelanggan ke keranjang POS atau pilih anonim | Sembunyikan chat, keluhan, total belanja & harga beli dari kasir; tarif dari server |

**Gate fase:** Pelanggan reguler mengajukan nomor anggota; pengurus review; customer melihat status yang tepat. Kasir hanya dapat mencari identitas minimum untuk tautkan transaksi. Keluhan memiliki jejak; pencabutan member mempertahankan struk lama.

### Fase 4 — Kasir POS

Viewport: R (`1440×900`, `1280×800` sidebar ciut, tablet `1024×768` & `768×1024`, mobile `390×844` & `360×800`). Requirement: R08/R09/R10/R18.

**Kebutuhan desain & konsolidasi (`02 Staff Admin` `2:3`, Sections `11–14`):** Terminal POS memakai layout operasional kustom (`POSShiftTopBar` + pemisahan mode eksplisit `Penjualan Langsung` vs `Ambil Pesanan #AMB`, `NumberStepper lg 44px`, cart kanan sticky, kalkulator tunai & recovery terputus koneksi). Scan barcode mendukung scanner keyboard pada input SKU/barcode dengan 8 EAN-13 tersinkron dengan `UI-IN-01`. `UI-POS-07` & `UI-POS-13`, `UI-POS-09` & `UI-POS-10`, `UI-POS-11` & `UI-POS-12`, serta `UI-OR-05/06` pickup entry dikonsolidasikan di terminal shift aktif. Lihat [handoff-ux04.md](handoff-ux04.md).

| ID | Screen | Route / posisi | Node Figma (`2:3`) | Aksi utama | Status & acceptance khusus |
|---|---|---|---|---|---|
| UI-POS-01 | Buka shift | /pos/shift/open | `19:27605` | Buka shift | **Draft / Submitted for review / G1 Pending** · Satu shift aktif; modal awal integer `>= 0` |
| UI-POS-02 | Terminal penjualan | /pos | `19:27776`, `19:28162` (SKU), `19:35765` (`1280` + Konflik), `19:36070` (`1024`), `19:36314` (`768`), `19:36504` (`390`) | Tambah, qty, hold, bayar, buka pickup | **Draft / Submitted for review / G1 Pending** · Stok `Tersedia Jual`, foto `ProductThumb`, no mutasi stok draf |
| UI-POS-03 | Pilih pelanggan/member | drawer dari POS | `19:28162` (serta `7:22647` UX-03) | Tautkan atau pilih anonim | **Draft / Submitted for review / G1 Pending** · Harga dari server (`O-D`); sembunyikan chat, keluhan & `HPP` |
| UI-POS-04 | Draf ditangguhkan | drawer over `/pos` | `19:29815` | Lanjutkan atau hapus dengan konfirmasi | **Draft / Submitted for review / G1 Pending** · Revalidasi stok/harga; tidak mereservasi stok |
| UI-POS-05 | Pembayaran tunai | dialog & `/pos/payment` | `19:30158` (Dialog), `19:32936` (Recovery Koneksi), `19:36594` (`360`) | Konfirmasi tunai / cek status | **Draft / Submitted for review / G1 Pending** · Lock submit ganda; pemulihan koneksi pisah (`Cek Status Transaksi`) |
| UI-POS-06 | Transaksi berhasil | /pos/sales/:id/success | `19:30473` | Cetak struk, transaksi baru | **Draft / Submitted for review / G1 Pending** · Nomor struk dari server; fallback arsip cetak |
| UI-POS-07 | Riwayat penjualan | /pos/sales | `19:32242` | Cari, filter, buka transaksi | **Draft / Submitted for review / G1 Pending** · Pisahkan order belum diambil dari omzet tunai |
| UI-POS-08 | Detail penjualan/struk | /pos/sales/:id | `19:30614` | Cetak ulang aman, ajukan retur | **Draft / Submitted for review / G1 Pending** · Stempel `SALINAN ARSIP`; tanpa mutasi stok/kas |
| UI-POS-09 | Retur/refund* | /pos/sales/:id/return | `19:32518` | Ajukan retur layak vs rusak | **Policy-Gated (`O-J`/`PD-11`)** · Qty tidak melebihi sisa; dikunci menunggu kebijakan |
| UI-POS-10 | Review retur* | /pos/returns/:id (terpadu `UI-POS-09`) | `19:32518` (tautan ke `5:10019`) | Approve/tolak sesuai grant | **Policy-Gated (`O-J`/`PD-11`)** · Tanpa posting ganda; jejak audit terpisah |
| UI-POS-11 | Ringkasan shift | /pos/shift | `19:32742` | Tinjau kas shift & transaksi | **Draft / Submitted for review / G1 Pending** · `Kas Seharusnya` dari server; unpaid dikecualikan |
| UI-POS-12 | Tutup shift/rekonsiliasi* | /pos/shift/close (terpadu `UI-POS-11`) | `19:32742` | Tinjau selisih & tutup sesuai policy | **Policy-Gated (`PD-11`)** · Peringatan draf aktif & alasan wajib jika selisih `!= 0` |
| UI-POS-13 | Ringkasan shift selesai | /pos/shifts/:id (di `/pos/sales`) | `19:32242` | Lihat arsip & cetak laporan | **Draft / Submitted for review / G1 Pending** · Read-only historis `#SHF-080` |

**Gate fase:** Kasir bisa buka shift → direct sale → bayar tunai → struk → close (setelah policy); hold/resume tidak mengubah stock. Konflik stok (`19:35765`) dan koneksi setelah submit (`19:32936`) menjaga cart serta mengecek transaksi lama, tidak meminta pembayaran kedua. Cetak ulang tidak posting. T14–20/T30.

### Fase 5 — Pesanan online dan fulfillment

Viewport: R (`1440×900`, `1280×800` sidebar ciut, tablet `1024×768` & `768×1024`, mobile `390×844` & `360×800`). Requirement: R06/R07/R08/R18.

**Kebutuhan desain & konsolidasi (`02 Staff Admin` `2:3`, Sections `15–18`):** Menggunakan `WorkspaceSideNav` + `GlobalHeader` (`Active=Pesanan` & `Active=Kasir` pada serah terima pickup), memisahkan pesanan `Belum Lunas` (tetap mereservasi stok, bukan omzet) dari kasir POS (`UI-OR-06` meneruskan snapshot terkunci ke `19:28585` tanpa menduplikasi kalkulator kembalian), dan memblokir pembatalan order lunas. Lihat [handoff-ux05.md](handoff-ux05.md).

| ID | Screen | Route / posisi | Node Figma (`2:3`) | Aksi utama | Status & acceptance khusus |
|---|---|---|---|---|---|
| UI-OR-01 | Antrean pesanan | /orders | `19:26558` (`1440`), `19:34009` (`1280`), `19:34269` (`1024` split), `19:34423` (`768`), `19:34528` (`390`) | Buka detail, filter status & kode | **Draft / Submitted for review / G1 Pending** · Badge count aktual, status bayar terpisah |
| UI-OR-02 | Detail pesanan staf | /orders/:id | `19:26893` (NEW), `19:27111` (READY), `19:27356` (COMPLETED), `19:31312` (Eskalasi `#KLH-2026-042`) | Mulai siapkan, cari pickup, eskalasi CRM | **Draft / Submitted for review / G1 Pending** · Transisi valid; snapshot item terkunci; eskalasi ke `7:24179` |
| UI-OR-03 | Siapkan pesanan | /orders/:id/prepare | `19:28796` (`1440`), `19:34269` (`1024`), `19:34624` (`390`) | Checklist item/qty snapshot | **Draft / Submitted for review / G1 Pending** · Jika item kurang (`1/2`), tombol `Tandai Siap Diambil` terkunci |
| UI-OR-04 | Konfirmasi siap diambil | dialog dari prepare | `19:29025` | Tandai siap & simpan rak loker | **Draft / Submitted for review / G1 Pending** · Tetap `Belum Lunas`; tidak memotong stok fisik saat prepare |
| UI-OR-05 | Cari pickup di POS | /pos/pickup | `19:29274` (`1440`), `19:28585` (Mode `#AMB` UX-04), `19:34681` (`360`), `19:36645` (`390`) | Cari kode `AMB-4821` & teruskan | **Draft / Submitted for review / G1 Pending** · Penolakan aman kode salah toko / sudah lunas / kedaluwarsa |
| UI-OR-06 | Serah terima & pickup | /pos/pickup/:id | `19:29487` (`1440`), `19:31573` (Guard Tambah Item), `19:28585` (Settle POS) | Teruskan ke kasir, cek serah terima | **Draft / Submitted for review / G1 Pending** · Tambahan item (`O-K`) dipisah menjadi direct sale baru |
| UI-OR-07 | Pembatalan oleh staf* | dialog dari order | `19:30847` | Batalkan & lepas reservasi 1× | **Policy-Gated (`O-E`)** · Blokir order `COMPLETED`; post-prepare tunggu kebijakan |
| UI-OR-08 | Pesanan lewat batas ambil* | /orders/:id (`EXPIRED`) | `19:31083` (`ORD-2026-0209`) | Tinjau batas ambil & no-show | **Policy-Gated (`O-E`/`GAP-04`)** · Switch auto-release terkunci menunggu kebijakan pengurus |

**Gate fase:** Order masuk mereservasi, prepare/ready tidak memposting sale, pickup menyelesaikan sekali. Race antar kasir/gerai dan expired order memiliki state aman; kasir dapat menemukan struk yang sudah tercatat setelah retry (`19:30614`). T09–13/T14–20/T30.

### D1–D12 customer-flow reconciliation — 29 November 2026

[Approved mock decisions](../00-product/customer-auth-checkout-approved.md) activate customer identity/checkout implementation, not design approval. Existing UX-10/11/12 Figma references remain visual references; no new Figma nodes/version or historical RC 1.1 parity is claimed.

| Existing surface | Runtime mapping / consolidated states |
|---|---|
| UX-10 cart and chat/catalog shared cart | `/s/:slug/cart`; same store-scoped draft, seven-day guest persistence; no seeded guest purchase or reservation |
| UX-11 login/register/recovery | `/customer/login`, `/customer/register`, `/customer/forgot-password`, `/customer/reset-password`; separate customer principal, mock no-email boundary and unverified state |
| UX-10 guest merge | `/s/:slug/merge`; both draft quantities, explicit duplicate resolution and stock conflict; no cross-store merge |
| UX-10 checkout/quote | `/s/:slug/checkout`; verified session, five-minute quote, conflict/expiry review, confirmation and uncertain status recovery consolidated instead of separate test-case routes |
| UX-11 account and own orders | `/customer/account/*`, `/customer/orders/*`; safe owner projection, NEW cancel, settled-only receipt, access after closure |
| UI-OR-02/03/04 and UI-OR-05/06 | Existing staff preparation/READY and POS pickup routes; new scoped code verification reuses existing settlement |
| UI-IN-08 and UI-RP-01/02/03 | Existing ledger/report routes show actual new mock reservation/settlement effects; no duplicate financial posting or rewritten historical snapshot |

The proposed 24-hour pickup deadline, post-preparation cancellation, no-show, reminders and auto-release remain disabled. Source requirements PR-01–07/09/19, R01/02/05–08/18 and BR-02–06/09 remain mapped to existing screens; this is not fabricated designer/FE/BE sign-off.

### Fase 6 — Produk dan inventori

Viewport: R (`1440×900`, `1280×800` sidebar ciut, tablet `1024×768` & `768×1024`, mobile `390×844` & `360×800`). Requirement: R03/R11/R12/R18.

**Kebutuhan desain & konsolidasi (`02 Staff Admin` `2:3`, Sections `19–22`):** Menggunakan `DataTable`, `TableToolbar`, `TabsBar` terpadu, `NumberStepper`, dan `ProductThumb` berfoto asli (`beras/minyak/gula/kecap/telur/garam/tepung` + slot fallback netral), menjaga `Tersedia Jual = Fisik Layak − Direservasi`, memisahkan `Non-Layak/Rusak`, menyembunyikan `HPP Privat` dari kasir/pesanan/pelanggan, serta menyiapkan tombol masuk ke `UX-07` pada `UI-IN-14`. Lihat [handoff-ux06.md](handoff-ux06.md).

| ID | Screen | Route / posisi | Node Figma (`2:3`) | Aksi utama | Status & acceptance khusus |
|---|---|---|---|---|---|
| UI-IN-01 | Daftar produk | /products | `19:33357` | Cari, filter, tambah, buka detail | **Draft / Submitted for review / G1 Pending** · 8 SKU unik + EAN-13 sinkron dengan POS |
| UI-IN-02 | Buat produk | /products/new | `19:33797` | Validasi SKU unik, harga, satuan, simpan | **Draft / Submitted for review / G1 Pending** · Produk baru mulai `0` stok; tanpa ubah saldo langsung |
| UI-IN-03 | Detail/edit produk | /products/:id | `19:34731` (Info), `19:34995` (Galeri Media) | Edit info/harga/foto, buka saldo/ledger | **Draft / Submitted for review / G1 Pending** · SKU/satuan terkunci setelah mutasi; label barcode & fallback `44/88 px` |
| UI-IN-04 | Kategori | /products/categories | `19:35236` | Tambah/edit kategori | **Draft / Submitted for review / G1 Pending** · Kategori terpakai tombol hapus terkunci |
| UI-IN-05 | Satuan jual* | /products/units | `19:35502` | Kelola 5 satuan kemasan integer (`8 SKU`) | **Policy-Gated (`O-F`, `O-H`)** · Konversi grosir/eceran & timbang pecahan terkunci `Kebijakan Ditunda` |
| UI-IN-06 | Saldo inventori | /inventory | `19:36764` (`1440`), `19:39484` (`1280`), `21:40306` (`768` potret) | Filter rendah/rusak/reservasi, buka detail | **Draft / Submitted for review / G1 Pending** · Memisahkan layak, reservasi, tersedia, dan rusak |
| UI-IN-07 | Detail saldo produk | /inventory/:productId | `19:37522` | Tinjau reservasi aktif, ledger, opname | **Draft / Submitted for review / G1 Pending** · Read-only + tautan reservasi ke `ORD-2026-0211` (`19:27111`) |
| UI-IN-08 | Stock ledger | /inventory/ledger | `19:37766` | Filter mutasi & buka ref transaksi/order | **Draft / Submitted for review / G1 Pending** · Append-only read-only; tautan silang ke `19:30614` & `19:27111` |
| UI-IN-09 | Daftar opname | /inventory/stocktakes | `19:38074` (terpadu `UI-IN-10`) | Filter draf/menunggu/selesai, buat/buka | **Draft / Submitted for review / G1 Pending** · Draf tidak mengubah saldo POS/katalog |
| UI-IN-10 | Input opname | /inventory/stocktakes/new | `19:38074` (`1440`), `19:39836` (`1024`), `19:40029` (`390`) | Hitung fisik integer & ajukan review | **Draft / Submitted for review / G1 Pending** · Guard lantai reservasi (`>= 3 sak` `OPN-2026-019`) |
| UI-IN-11 | Detail/review opname | /inventory/stocktakes/:id | `19:38348` (`1440`), `21:40448` (`360`) | Tolak, minta hitung ulang, approve | **Draft / Submitted for review / G1 Pending** · Konflik versi (`TRX-081-042`) kunci posting + sinkron ke `5:10244` |
| UI-IN-12 | Barang rusak/kedaluwarsa | /inventory/damaged | `19:39021` | Audit non-layak & ajukan penyesuaian | **Draft / Submitted for review / G1 Pending** · Tag `Tidak Dijual`; terpisah dari stok jual |
| UI-IN-13 | Catat penyesuaian* | dialog `/inventory/adjustments/new` | `19:39300` | Ajukan penyesuaian ke pengurus | **Policy-Gated (`O-09`)** · Blokir pengurangan jika seluruh fisik terikat reservasi (`Gula`) |
| UI-IN-14 | Stok minimum | /inventory/low-stock | `19:37186` (`1440`), `19:39947` (`390`) | Pantau kekurangan & entry UX-07 | **Draft / Submitted for review / G1 Pending** · Memakai `Tersedia Jual <= Minimum`; entry siap ke `/receipts/new` |

**Gate fase:** Stok tersedia = stok layak - reservasi; non-sellable terpisah. Opname draft, review, conflict, approval dan posting dapat diuji. Direct POS tidak menjual stock reserved. T04/T21–23/T30.

### Fase 7 — Pemasok dan penerimaan

Viewport: Desktop `1440×900`, tablet `1024×768` & `768×1024`, dedicated mobile `390×844` & `360×800`. Requirement: R13/R18.

**Kebutuhan desain & konsolidasi (`02 Staff Admin` `2:3`, `Section 23` `25:41038` · `39` frame):** Pilot menerima barang dari surat jalan langsung (`SJ-2026-042`, `SJ-2026-041`). Draf dan barang ditolak saat bongkar tidak memutasi stok jual maupun stok rusak; konfirmasi mencatat mutasi stok satu kali menggunakan SKU/barcode/satuan bulat `UX-06`; harga beli privat dibatasi peran. Pengadaan formal PO, utang usaha, dan pembayaran pemasok tetap di luar cakupan pilot. Lihat [handoff-ux07.md](handoff-ux07.md).

| ID | Screen | Route / posisi | Node Figma (`2:3`, `Sec 23`) | Aksi utama | Status & acceptance khusus |
|---|---|---|---|---|---|
| UI-SU-01 | Ringkasan & daftar pemasok | /suppliers | `25:43112` (Overview), `25:43661` (Dir), `25:64032` (Kosong), `25:58850` (`768`), `25:58893` (`390`) | Cari, filter, buka detail, catat penerimaan | **Draft / Review Selesai / G1 Pending** · Reset pencarian kosong |
| UI-SU-02 | Buat/edit pemasok | /suppliers/new atau :id/edit | `25:44449`, `25:64799`, `25:66146` (Dialog Nonaktif), `25:62968`, `25:66408`/`67948`/`68047` (`390`) | Simpan, validasi duplikat, pengaman draf | **Draft / Review Selesai / G1 Pending** · Nonaktifkan jaga riwayat historis |
| UI-SU-03 | Detail pemasok | /suppliers/:id | `25:45151`, `25:45645` (Harga), `25:46176` (Aktivitas), `25:64403` (Biaya Tersembunyi), `25:58936`/`66448` (`390`) | Profil, katalog harga, kinerja teramati | **Draft / Review Selesai / G1 Pending** · Harga beli privat hanya untuk peran berizin |
| UI-SU-04 | Daftar penerimaan | /receipts | `25:46747` (Pre), `25:66187` (Post `SJ-042`), `25:66494`/`67989` (`390`) | Cari, filter status, buat/lanjutkan draf | **Draft / Review Selesai / G1 Pending** · Status `Draf` vs `Tercatat` eksplisit |
| UI-SU-05 | Penerimaan barang | /receipts/new | `25:54584`, `25:55034`, `25:62560`, `25:65970` (Mismatch), `25:58802` (`1024`), `25:58961` (`390`) | Isi surat jalan, periksa layak/ditolak, harga beli | **Draft / Review Selesai / G1 Pending** · Lock bila `Diperiksa != Layak + Ditolak`; entry dari `UI-IN-14` |
| UI-SU-06 | Detail & posting penerimaan | /receipts/:id | `25:55453` (Tinjau), `25:55854` (Tercatat), `25:56265` (Cek), `25:59047`, `25:65195`, `25:59003` (`360`), `25:59025`/`66473`/`68023` (`390`) | Konfirmasi 1×, cek pemulihan, lihat mutasi | **Draft / Review Selesai / G1 Pending** · Tidak ada mutasi stok ganda |
| UI-SU-07 | Retur/penolakan pemasok* | /supplier-returns/new | `25:56629` | Catat penolakan saat terima / tinjau retur | **Policy-Gated** · Retur setelah posting terkunci menunggu kebijakan |
| UI-SU-08 | Riwayat retur pemasok | /supplier-returns | `25:57025` | Cari & buka detail referensi penolakan | **Draft / Review Selesai / G1 Pending** · Tanpa PO/utang/refund pelanggan |

**Gate fase:** Draft → verifikasi → posting satu kali → saldo/ledger benar. Retur/penolakan punya reference. Harga beli tidak bocor ke kasir/customer. T22–23/T28/T30.

### UX-08 — Laporan dan analitik (legacy `UI-RP-*` preserved)

Viewport: Desktop `1440×900`, tablet `1024×768` & `768×1024`, dedicated mobile `390×844` & `360×800`. Requirement: R16/R17/R18.

**Kebutuhan desain & konsolidasi (`02 Staff Admin` `2:3`, `Section 24` `25:41039` · `31` frame):** Seluruh metrik bersumber tunggal per definisi tanggal WIB & scope gerai berizin ([fixture-ux07-ux09.md](fixture-ux07-ux09.md)). Penjualan lunas (`42 transaksi / Rp 4.825.000`) terpisah tegas dari `9 pesanan aktif belum lunas (Rp 542.000)` dan pengajuan retur tertahan (`RET-2026-004`). `UI-RP-05..10` (audit & pengaturan) dikonsolidasikan ke modul **UX-09 (`UI-ST-*` + `UI-AD-*`)** untuk menghindari duplikasi. Lihat [handoff-ux08.md](handoff-ux08.md).

| ID | Screen | Route / posisi | Node Figma (`2:3`, `Sec 24`) | Aksi utama | Status & acceptance khusus |
|---|---|---|---|---|---|
| UI-RP-01 | Ringkasan laporan | /reports | `25:42981` (`1440`), `25:60931` (`1024`), `25:60877` (`768`), `25:60793` (`390`) | Filter tanggal/gerai, buka drilldown | **Draft / Review Selesai / G1 Pending** · Pisah unpaid & pengajuan retur |
| UI-RP-02 | Laporan penjualan | /reports/sales | `25:44222` (`1440`), `25:67785` (`Kosong`), `25:60825` (`390`) | Rincian walk-in vs pickup, gross/net lunas | **Draft / Review Selesai / G1 Pending** · State kosong terpisah; bukan laba/akuntansi |
| UI-RP-03 | Laporan shift dan kas | /reports/shifts | `25:48002` | Filter shift & tinjau rekonsiliasi kas | **Draft / Review Selesai / G1 Pending** · Rekonsiliasi `SHF-081` & `SHF-080` |
| UI-RP-04 | Laporan persediaan | /reports/inventory | `25:47277` | Tinjau saldo layak, reservasi, tersedia, rusak | **Draft / Review Selesai / G1 Pending** · Tidak menjumlahkan satuan berbeda |
| UI-RP-11 & 18 | Performa produk & kategori | /reports/products | `25:45028` (Produk), `25:60398` (Kategori & Laju) | Peringkat lunas per SKU & kategori sejenis | **Draft / Review Selesai / G1 Pending** · Total lunas `Rp 4.825.000` |
| UI-RP-12 | Laporan retur & refund* | /reports/returns | `25:58358` | Tinjau `RET-2026-004` vs refund tercatat | **Policy-Gated (`PD-11`)** · `Refund tercatat Rp 0` terpisah dari ajuan |
| UI-RP-13 | Laporan pelanggan & anggota | /reports/customers | `25:58575` | Tinjau pembeli tertaut vs struk anonim | **Draft / Review Selesai / G1 Pending** · Struk anonim tidak jadi profil |
| UI-RP-14 | Laporan penerimaan pemasok | /reports/receiving | `25:59512` | Audit dokumen surat jalan `Tercatat` | **Draft / Review Selesai / G1 Pending** · Biaya beli privat tidak terbuka |
| UI-RP-15 | Perbandingan antargerai | /reports/stores | `25:59727` | Bandingkan gerai berizin organisasi | **Draft / Review Selesai / G1 Pending** · `Unit Sembako Barat` bertanda `Draf` |
| UI-RP-16 & 19 | Tren penjualan harian/bulanan | /reports/trends | `25:59938` (Mingguan), `25:60618` (Bulanan) | Tinjau agregat `21–27 Nov` & `30 hari` | **Draft / Review Selesai / G1 Pending** · Tanpa klaim pertumbuhan palsu |
| UI-RP-17 | Mutasi & selisih stok | /reports/stock-movements | `25:60173` | Tinjau mutasi & selisih opname berizin | **Draft / Review Selesai / G1 Pending** · Tautan silang ke `UI-IN-08` |
| UI-RP-20..23 | Definisi, ekspor*, guard izin, pesanan & detail `TRX` | `25:61057`..`61523`, `25:63925` (`RP-21`), `25:67570` (`RP-22`), `25:68116` (`RP-23`), `25:60850` (`360`), `25:68062`..`68097` (`390`) | Cek definisi, ekspor, handle akses ditolak, detail `TRX-081-042` (`09:58 WIB`) | **Draft / Ekspor Gated** · Detail baca-saja tanpa mutasi |

**Gate fase:** Filter menghasilkan metrik konsisten dengan sale/shift/ledger/orders; tidak menghitung unpaid sebagai pendapatan. T26–28.

### UX-09 — Pengaturan & manajemen akses terpadu (mengonsolidasikan `UI-RP-05..10`)

Viewport: Desktop `1440×900`, tablet `1024×768` & `768×1024`, dedicated mobile `360×800` / `390×844` / `430×932`. Requirement: R01–R18.

**Kebutuhan desain & konsolidasi (`02 Staff Admin` `2:3`, `Section 25` `25:41040` · `33` frame):** Satu indeks pengaturan (`UI-ST-01`) menggunakan kembali layar kanonik UX-02 (`UI-AD-09` profil/jam/publikasi, `UI-AD-03..05` tim/undangan, `UI-AD-06` peran preset, `UI-AD-10` akun/sesi) dan UX-03 (`UI-CR-06..09` anggota) tanpa duplikasi, terpisah tegas dari Platform Superadmin (`UX-01`/`01B`). Lihat [handoff-ux09.md](handoff-ux09.md).

| ID | Screen | Route / posisi | Node Figma (`2:3`, `Sec 25` / reuse) | Aksi utama | Status & acceptance khusus |
|---|---|---|---|---|---|
| UI-ST-01 | Indeks pengaturan terpadu | /settings | `25:41158` (`1440`), `25:51985` (`768`), `25:50770` (`390`) | Navigasi ke 10 area pengaturan scope gerai/org | **Draft / Review Selesai / G1 Pending** · Reuses `UI-AD-*` & `UI-CR-*` |
| UI-ST-02 & 16 | Konfigurasi kasir & pratinjau struk 80mm | /settings/pos | `25:41344` (`1440`), `25:52047` (`1024`), `25:51004` (`430`), `25:58112` (Gagal Simpan) | Atur judul/pesan struk & pratinjau `TRX-081-043` | **Draft / Review Selesai / G1 Pending** · Tunai & shift wajib tetap aktif; draf aman bila gagal |
| UI-ST-03 | Pengaturan pickup & inventori* | /settings/policies | `25:41526` (`1440`), `25:52188` (`360`) | Tinjau aturan pickup/stok & batas minimum | **Policy-Gated (`O-E`, `O-F`, `O-H`)** · Expiry otomatis & batal pasca-siap terkunci |
| UI-ST-04 | Pengaturan pelanggan & keanggotaan* | /settings/membership | `25:41711` (`1440`), `25:62487` (`390`) | Atur alur buku induk & tinjau harga reguler | **Policy-Gated (`O-D`)** · `Tarif khusus anggota` terkunci proposal |
| UI-ST-05 & 15 | Preferensi notifikasi (+ tersimpan) | /settings/notifications | `25:42290` (`1440`), `25:57953` (`ST-15`), `25:50826` (`390`) | Atur notifikasi in-app gerai | **Draft / Review Selesai / G1 Pending** · Tanpa WhatsApp/email eksternal non-aktif |
| UI-ST-06 & 07 | Audit aktivitas organisasi & detail | /audit | `25:47411` (`ST-06`), `25:47611` (`ST-07`), `25:50966` (`390`), `25:62544`/`63995` (`390`) | Filter pelaku/tindakan/gerai, buka metadata | **Draft / Review Selesai / G1 Pending** · Read-only, terpisah dari Platform Audit |
| UI-ST-08..11 | Pengaman akses & draf kotor | dialog di `/settings/*` | `25:47873` (`58300` `360`), `25:48118`, `25:48262`, `25:48389` | Lindungi admin terakhir, cabut akses/undangan, buang draf | **Draft / Review Selesai / G1 Pending** · Blokir pencabutan admin aktif terakhir |
| UI-ST-12 | Keamanan akun & sesi aktif | /account/security | `25:48459` (`1440`), `25:50867` (`390`), `25:58315`/`58330` (`390`) | Cabut sesi perangkat, ubah kata sandi | **Draft / Review Selesai / G1 Pending** · Terhubung dengan `UI-AD-10` |
| UI-ST-13 | Pengaturan asisten belanja | /settings/chat | `25:50508` (`1440`), `25:62522` (`390`) | Atur status chat belanja & jalur katalog | **Draft / Review Selesai / G1 Pending** · Tanpa prompt/secret; AI tidak settle |
| UI-ST-14 | Pengaturan tidak diizinkan | 403 `/settings` | `25:50644` | Pesan akses dibatasi & kembali ke workspace | **Draft / Review Selesai / G1 Pending** · Tanpa kebocoran data organisasi lain |
| UI-AD-09/06 (Mob) | Adaptasi seluler form UX-02 | mobile `/settings/*` | `25:63937` (`UI-AD-09`), `25:63975` (`UI-AD-06`) | Kelola profil gerai & peran preset via mobile | **Draft / Review Selesai / G1 Pending** · Reuse form UX-02 + pengaman akses |

**Gate fase:** Pengaturan memengaruhi gerai/organisasi yang berizin, pelindungan admin terakhir & draf kotor berjalan konsisten, kebijakan belum disetujui tetap terkunci. T03/T27–28/T31.

### UX-10 — Etalase Pelanggan & Asisten Belanja AI

Viewport: D/M (`1440×900`, `1280×800`, Landing Mobile `390×844`; mobile shopping/checkout/sheet di UX-12). Requirement: R01–R07/R14/R15/R18.

**Kebutuhan desain & konsolidasi (`02 Staff Admin` `2:3`, `Section 26` `29:70046` · `24` frame):** Etalase konversasional mobile-first & desktop 2-kolom dengan **`Keranjang Bersama`** persisten di kanan. Chat dan Katalog sejajar tanpa ketergantungan wajib AI. Seluruh kode internal (`HTTP`, `GAP-*`, `HPP`, `Direservasi`, catatan internal CRM `Budi Santoso`), QRIS, ongkir, NIK wajib, dan promosi di luar scope tidak ditampilkan. Lihat [handoff-ux10.md](handoff-ux10.md) dan [handoff-ux10-ux12-integration.md](handoff-ux10-ux12-integration.md).

| ID | Screen | Route / posisi | Node Figma (`2:3`, `Sec 26` / lintas) | Aksi utama | Status & acceptance khusus |
|---|---|---|---|---|---|
| `UI-CU-01` | Landing publik | `/` | `29:71851` (`1440`, scroll), `29:72085` (`390`, scroll) | Lihat katalog, belanja lewat chat, pilih gerai | **Draft / Review Selesai / G1 Pending** · Hero editorial; halaman penuh di child frame `109:32550` / `110:32706`; tautan staf di footer |
| `UI-CU-02` | Pilih/buka gerai | `/stores` | `29:75666` (`Default`), `29:73847` (`Tidak Ditemukan`) | Cari slug `/s/harapan-pusat` | **Draft / Review Selesai / G1 Pending** · Tidak membocorkan direktori privat |
| `UI-CU-03` | Chat awal | `/s/:slug/chat` | `29:76815` (`1440`) | Ketik daftar belanja, pilih saran | **Draft / Review Selesai / G1 Pending** · Panel keranjang bersama persisten |
| `UI-CU-04` | Chat aktif | `/s/:slug/chat` | `29:76947` (`Belanja`), `29:77126` (`Status`), `29:77413` (`1280`) | Pilih ukuran, konfirmasi daftar, cek pesanan | **Draft / Review Selesai / G1 Pending** · Gula `Stok habis` dilewati otomatis |
| `UI-CU-05` | AI tidak tersedia | `/s/:slug/chat` (fallback) | `29:77285` (`1440`) | Lanjut katalog atau coba lagi | **Draft / Review Selesai / G1 Pending** · Keranjang tetap utuh 100% |
| `UI-CU-06` | Katalog | `/s/:slug/catalog` | `29:77575` (`8 SKU`), `29:77759` (`Kosong`), `29:77999` (`1280`) | Cari, filter kategori, tambah ke keranjang | **Draft / Review Selesai / G1 Pending** · 8 foto riil; `Gula` nonaktif |
| `UI-CU-07` | Detail produk | `/s/:slug/products/:id` | `29:78165` (`1440` Beras) | Pilih jumlah, tambah keranjang | **Draft / Review Selesai / G1 Pending** · Galeri 3 foto; tanpa SKU/HPP/reservasi |
| `UI-CU-08` | Keranjang | `/s/:slug/cart` | `29:78265` (`1440`) | Ubah jumlah, lanjut checkout | **Draft / Review Selesai / G1 Pending** · Sumber tunggal Chat & Katalog |
| `UI-CU-09` | Gabung keranjang | dialog / bottom sheet (`UX-11`) | `29:70334` (`1440`), `29:70473` (`390`) | Gabung atau pilih draf tamu/akun | **Draft / Review Selesai / G1 Pending** · Satu gerai saja, tanpa auto-confirm |
| `UI-CU-10` | Checkout | `/s/:slug/checkout` | `29:79073` (`1440`), `29:74740` (`390` `UX-12`) | Tinjau tunai gerai & konfirmasi | **Draft / Review Selesai / G1 Pending** · Hitung mundur alami; 1× submit |
| `UI-CU-11` | Konflik checkout | `/s/:slug/checkout` (pemulihan) | `29:79184` (`1440`) | Sesuaikan stok/harga/kutipan ulang | **Draft / Review Selesai / G1 Pending** · Submit terkunci sampai disetujui |
| `UI-CU-12` | Pesanan berhasil | `/s/:slug/orders/:id/success` | `29:79292` (`1440`) | Lihat kode `AMB-4821` & pantau pesanan | **Draft / Review Selesai / G1 Pending** · Eksplisit `Belum Lunas · Tunai saat ambil` |
| `UI-CU-13` | Daftar pesanan | `/s/:slug/orders` | `29:80683` (`1440`) | Filter aktif/selesai & buka detail | **Draft / Review Selesai / G1 Pending** · Hanya pesanan milik pelanggan |
| `UI-CU-14` | Detail pesanan | `/s/:slug/orders/:id` | `29:80813` (`AMB-4821`), `29:80943` (`ORD-0214`), `29:82509` (`ORD-0209`), `29:75793` (`390`) | Pantau timeline, bantuan, pesan ulang | **Draft / Review Selesai / G1 Pending** · Kunci batal sendiri setelah `Disiapkan` |
| `UI-CU-15` | Batalkan pesanan | dialog `/s/:slug/orders/ORD-0214` | `29:80943` (`1440` terpadu) | Konfirmasi batal sebelum disiapkan | **Draft / Review Selesai / G1 Pending** · Hanya `Pesanan Masuk` |
| `UI-CU-16` | Struk digital | `/s/:slug/orders/:id/receipt` | `29:82636` (`ORD-2026-0194` / `TRX-079-018`) | Simpan/cetak PDF, pesan ulang draf | **Draft / Review Selesai / G1 Pending** · Snapshot harga historis utuh |
| `UI-CU-17` | Bantuan pesanan | `/s/:slug/orders/:id/help` | `29:82764` (`#KLH-2026-042`) | Kirim pesan, lihat solusi petugas | **Draft / Review Selesai / G1 Pending** · Catatan internal CRM tersembunyi |
| `UI-CU-18` | Akun pelanggan | `/s/:slug/account` (`UX-11`/`12`) | `29:74802` (`1440`), `29:75891` (`390`) | Kelola profil, anggota, keamanan, keluar | **Draft / Review Selesai / G1 Pending** · Tanpa hak/grant staf |
| `UI-CU-19` | Edit profil | `/s/:slug/account/edit` (`UX-11`) | `29:74954` (`1440`) | Ubah nama/kontak pengambilan | **Draft / Review Selesai / G1 Pending** · Tanpa field NIK wajib |
| `UI-CU-20` | Portal anggota | `/s/:slug/account/membership` (`UX-11`) | `29:75311` (`Aktif`), `29:75437` (`Menunggu/Revisi`) | Pantau status anggota & kebijakan harga | **Policy-Gated (`O-D`)** · `Harga Reguler Default`; tarif khusus terkunci |
| `UI-CU-21` | Pengajuan anggota | `/s/:slug/account/membership/apply` (`UX-11`) | `29:75554` (`1440`) | Ajukan/revisi nomor buku induk | **Draft / Review Selesai / G1 Pending** · Sinkron ke `UI-CR-07/08` `ANG-2026-0148` |
| `UI-CU-22` | Riwayat belanja & chat | `/s/:slug/account/history` (`UX-11`) | `29:75185` (`1440`) | Buka struk, pesanan, dan chat bantuan | **Draft / Review Selesai / G1 Pending** · Hanya milik pelanggan sendiri |
| `UI-CU-23` | Gerai tidak menerima pesanan | `/s/sembako-barat` (kanonik; `/s/harapan-barat` alias lama, keputusan UX-13B) | `29:73982` (`Unit Sembako Barat`) | Buka pesanan lama / pindah gerai aktif | **Draft / Review Selesai / G1 Pending** · Blokir order baru |

**Gate fase:** Customer memulai chat/katalog sebagai tamu, merge pasca-login, checkout, pantau pickup, peroleh struk, ajukan keanggotaan & bantuan; seluruh kondisi recovery kembali ke layar asal. T01–13/T24–25/T29.

## 6. UX-11 — Autentikasi, Pemulihan & Akun (`Section 27` `29:70047`) + UX-12 — Aplikasi Web Seluler (`Section 28` `29:70048`)

Auth minimal pada Fase 0 (`2:1425`/`2:1455`) diperluas dan dipisahkan tegas per peran di `Section 27` (`29:70047` · **`24` frame**). Keempat layar lupa/atur ulang sandi (`UI-AU-05..08`) dipisahkan menjadi 4 frame tersendiri. Untuk ergonomi mobile, bottom nav, keyboard chat, bottom sheet filter/cart, safe area, loading/offline, serta konsolidasi operasional staf seluler disatukan di `Section 28` (`29:70048` · **`14` frame UI baru + `17` koneksi integrasi ke layar seluler `UX-02..09`**). Lihat [handoff-ux11.md](handoff-ux11.md) dan [handoff-ux12.md](handoff-ux12.md).

| ID | Screen | Route / posisi | Node Figma (`0:1` / `2:3`) | Aksi & acceptance khusus |
|---|---|---|---|---|
| `UI-AU-01` | Masuk pelanggan | `/login` atau `/s/:slug/login` | `29:70110` (`1440`), `29:70158` (`390`) | **Draft / Review Selesai / G1 Pending** · Keranjang tamu terjaga; tanpa OAuth/OTP tak disetujui |
| `UI-AU-02` | Masuk staf | `/staff/login` | `2:1425` & `2:1455` (`0:1`), `29:72661` (`1440` `2:3`) | **Draft / Review Selesai / G1 Pending** · Portal operasional terpisah dari etalase pelanggan |
| `UI-AU-03` | Daftar pelanggan | `/register` | `29:70204` (`1440`), `29:70274` (`390`) | **Draft / Review Selesai / G1 Pending** · Langsung reguler; tanpa NIK & bukan staf/anggota |
| `UI-AU-04` | Aktifkan undangan staf | `/staff/invite` | `29:72699` (`Sah`), `29:72756` (`Kedaluwarsa`) | **Draft / Review Selesai / G1 Pending** · Token kedaluwarsa/terpakai terpisah aman (`GAP-11`) |
| `UI-AU-05` | Lupa kata sandi | `/forgot-password` | `29:70536` (`1440`) | **Draft / Review Selesai / G1 Pending** · Form email terpisah menuju respons netral |
| `UI-AU-06` | Permintaan reset diterima | `/forgot-password/sent` | `29:70566` (`1440`) | **Draft / Review Selesai / G1 Pending** · Respons netral anti-enumerasi + cooldown |
| `UI-AU-07` | Buat kata sandi baru | `/reset-password` | `29:70593` (`1440`) | **Draft / Review Selesai / G1 Pending** · Token 1× pakai; arahkan ke login |
| `UI-AU-08` | Tautan reset tidak berlaku | `/reset-password/invalid` | `29:70637` (`1440`) | **Draft / Review Selesai / G1 Pending** · Tanpa token mentah / detail akun (`GAP-08`) |
| `UI-AU-09` | Sesi berakhir | dialog pemulihan | `29:72869` (`1440`) | **Draft / Review Selesai / G1 Pending** · Login ulang pulihkan draf tanpa auto-submit (`GAP-12`) |
| `UI-AU-10` | Pilih akses/gerai | `/select-workspace` | `29:72782` (`1440`) | **Draft / Review Selesai / G1 Pending** · Hanya scope berizin milik `Ratna Sari` |
| `UI-AU-11` | Keamanan, sesi & privasi | `/s/:slug/account/security` | `29:75058` (`1440`) | **Draft / Review Selesai / G1 Pending** · Cabut sesi perangkat, ganti sandi, kontrol privasi chat |
| `UI-AU-12` | Tidak punya akses | `403` state | `29:72952` (`1440`) | **Draft / Review Selesai / G1 Pending** · Pesan aman tanpa kebocoran data/kode HTTP |
| `UI-AU-13` | Halaman/gerai tak ditemukan | `404` state | `29:73003` (`1440`) | **Draft / Review Selesai / G1 Pending** · Arahkan kembali ke etalase / cari gerai |
| `UI-MB-CU-01..10` | Paket UX seluler pelanggan | `/s/:slug/*` (`390/360/430`) | `29:74184`, `29:74283` (Keyboard), `29:74428` (Grid), `29:74553` (`430` Filter), `29:74640` (Peek), `29:74740` (Checkout), `29:75793` (`AMB-4821`), `29:75891` (Akun), `29:76013` (Skeleton/Empty), `29:76103` (`360` Koneksi Terputus) | **Draft / Review Selesai / G1 Pending** · `BottomNav` aman, 1 bar sticky, safe area, tanpa offline payment/APK |
| `UI-MB-CU-11..12` | Transisi tablet pelanggan | `/s/:slug/*` (`1024/768`) | `29:76143` (`1024` Split), `29:76275` (`768` Drawer) | **Draft / Review Selesai / G1 Pending** · Jembatan seluler ↔ desktop |
| `UI-MB-ST-01..02` | Hub seluler & lookup stok staf | `/workspace/:id/mobile-hub` & `/inventory/lookup` | `29:76576` (`Hub`), `29:76709` (`Lookup 4 Bucket`) | **Draft / Review Selesai / G1 Pending** · Konsolidasi tugas ke layar mobile `UX-02..09` + guard peran kasir |

### State map wajib — bukan halaman showcase

| Situasi | Screen asal | Tampilan dan recovery | Gap / test |
|---|---|---|---|
| Stok tidak cukup | Checkout, POS | Inline pada item, maksimum terbaru, cart dipertahankan, tinjau ulang | GAP-01/07; T08/T09/T14 |
| Harga berubah | Checkout, POS resume | Harga lama/baru dan total baru, konfirmasi manual | GAP-02; T08 |
| Kutipan habis | Checkout | Tombol Perbarui harga, CTA confirm disabled, jangan auto-confirm | GAP-03; T08 |
| Pickup lewat batas | Order detail | Status kedaluwarsa, pesan ulang bila diizinkan, kebijakan server | GAP-04; T13 |
| Submit ganda | Checkout, payment, posting | Loading, disable; retry identitas aksi yang sama, tampilkan hasil asli | GAP-05; T10/T17/T23/T30 |
| Hasil pembayaran belum pasti | POS | Panel pemulihan Cek status; jangan arahkan bayar ulang | GAP-06; T17/T30 |
| Reset password | Auth | Request/sent/reset/invalid masing-masing frame | GAP-08; T03 |
| Auth mobile | Customer auth | Form single column, kembali ke cart, merge setelah login | GAP-09; T07/T29 |
| Member pending/rejected/revoked | Portal & review | Badge, alasan publik, ajukan ulang jika diizinkan | GAP-10; T25 |
| Undangan gagal | Staff invite | Minta undangan baru, masuk bila akun sudah aktif | GAP-11; T02 |
| Sesi habis | Shell/action | Masuk ulang, kembali dengan draft aman | GAP-12; T03/T28 |
| Akses ditolak | Route/action | Pesan aman dan kembali | GAP-13; T28 |
| Keluhan | Customer/order dan CRM | Timeline publik/internal terpisah | GAP-14; T24 |
| Profil dan sandi | Account | Validasi field, sukses dan sesi sesuai kebijakan | GAP-15; T03/T28 (profil perlu acceptance UI tersendiri) |
| Opname versi konflik | Opname | Review ulang saldo, recount jika diperlukan | GAP-16; T22/T30 |
| Printer gagal | Struk | Cetak ulang dari arsip, transaksi tetap tercatat | GAP-17; T18 |
| Pencarian kosong | Katalog/CRM/orders/table | Reset filter, kembali katalog atau coba kata lain | GAP-18; T04/T29 |

Test ID merujuk testing-guide.md sebagai kelompok verifikasi; validasi cakupan dan tambah test apabila belum eksplisit. Gunakan makna skenario pada tabel ini dan design-audit.md; ID hanya metadata dokumentasi.
