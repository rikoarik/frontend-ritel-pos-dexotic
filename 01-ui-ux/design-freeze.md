# UX-13B — Design freeze / final release-candidate submission

**Ritel POS — Design Release Candidate 1.1** · disimpan 27 November 2026, 22:12 WIB · version ID `2426561221763865012` · **PENDING APPROVAL**. G0 dan G1 menunggu persetujuan eksplisit. [Delivery gates](../delivery-gates.md)

## Remediasi aksesibilitas RC 1.1

- Versi bernama tersimpan di Figma melalui Desktop Bridge. Plugin mengembalikan ID `2426561221763865012`. Tampilan entri di panel version history belum diperiksa secara independen. [Ritel POS — UI/UX](https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel-POS-UI-UX)
- **Kontras** — 53 pasangan diperiksa per node. 9 fixed, 40 false positive, 4 deferred. Nilai field yang tetap perlu dibaca dan label hitung mundur reset mencapai 5,24:1 pada latar yang diaudit melalui `color/text-secondary`. Empat kontrol berstatus disabled masih mengaktifkan transisi. Keputusan guard prototipe dicatat per node. [Register kontras](rc11-contrast-findings.md)
- **Target** — 112 node diperiksa. 97 fixed dan 15 false positive. Target yang diperbaiki mencapai minimum desain 44×44 px untuk mobile atau 24×24 px untuk desktop dan tidak terpotong. Varian laci mobile menambah area aksi dan contoh ring fokus tanpa menambah tinggi baris sidebar desktop. [Register target](rc11-target-findings.md)
- **Verifikasi** — 3.691 reaksi, isi reaksi dan tujuan per layar setara dengan baseline live, 0 destination rusak, 26 titik awal ter-resolve. Capture Figma mencakup laci, mode POS/pickup, autentikasi, dialog staf dan kontrol customer. Keyboard, screen reader, zoom dan target runtime masih membutuhkan validasi.

## Baseline historis RC 1.0

**Ritel POS — Design Release Candidate 1.0** · disimpan 27 November 2026, 19:46 WIB (`2026-11-27T12:46:36Z`), version ID `2426524096617630286`. Bagian berikut merekam status dan temuan saat pembekuan awal. Gunakan hasil RC 1.1 di atas untuk status 165 flag aksesibilitas.

## 1. Status freeze dan sumber resmi

| Elemen | Referensi yang dibekukan untuk review | Status bukti |
|---|---|---|
| Figma target | [Ritel POS — UI/UX](https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel-POS-UI-UX), key `e7EEYLU4Z3V6CxIwEXPoXw` | **Terverifikasi live 27 Nov 2026** melalui Desktop Bridge plugin API: `figma.fileKey` = `e7EEYLU4Z3V6CxIwEXPoXw`, `figma.root.name` = `Ritel POS — UI/UX`. Tiga halaman: `0:1` Foundations & Components (941 text node), `2:2` Platform Admin (3.319), `2:3` Staff Admin (13.654). |
| Versi baseline | **Ritel POS — Design Release Candidate 1.0** | **Tersimpan.** `figma.saveVersionHistoryAsync` mengembalikan version ID `2426524096617630286` pada `2026-11-27T12:46:36Z`. Versi percobaan pertama (`2426522979922820019`, 12:39:51Z) mendahului lima perbaikan kontras terakhir dalam baseline RC 1.0. |
| Standar desain | [DESIGN.md](DESIGN.md), [inventaris sistem](design-system-inventory.md), [screen registry](screen-registry.md), [route map](screen-route-map.md), [interaction spec](interaction-specification.md), [responsive spec](responsive-specification.md) | Paket handoff kandidat, bukan spesifikasi yang telah ditandatangani. Back office pola Astryx; POS/customer kustom; tanpa brand baru. |
| Audit/hasil | [Handoff UX-13](handoff-ux13.md), [audit UX-13](final-design-audit.md), [verifikasi Figma UX-13B](ux13b-figma-verification.md), [spesifikasi bisnis](ux13b-specification-verification.md), [a11y/handoff](ux13b-accessibility-handoff-verification.md), [checklist](final-design-review-checklist.md) | 15/15 deliverable UX-13 ada; pemeriksaan ulang 27 Nov 2026 atas **64 berkas Markdown** proyek: **439 tautan relatif, 0 target hilang**; satu tautan ber-anchor diperiksa dan resolve. UX-13B menambah 4 artefak di luar 15 tersebut. |

### 1.1 Buku bukti UX-13B (hasil aktual, bukan rencana)

| Pemeriksaan | Hasil aktual | Bukan bukti |
|---|---|---|
| Koneksi Figma Desktop Bridge | `figma_get_status({probe:true})` → `transport.active = websocket`, port fallback **9226** (9223–9225 dipakai instance lain), latensi 5–19 ms, `currentFileName: "Ritel POS — UI/UX"` | Stabilitas koneksi jangka panjang; REST API tetap `401/403 Invalid token` |
| `figma_execute` | Berhasil dengan `timeout: 60000`; default 5.000 ms memutus `loadAllPagesAsync` | — |
| Sync slug kanonik | **16 text node** memuat `/s/sembako-barat` (1 Foundations, 9 Platform, 6 Staff); **0 text node** memuat `harapan-barat` pada ketiga halaman | Redirect/alias HTTP nyata (belum ada aplikasi) |
| Integritas reaction | **3.691** reaction, **3.691** action, **0** destination rusak, **0** action `URL`, **0** action tipe lain; **1.642** edge antar-layar; **26** flow starting point (3 di `2:2`, 23 di `2:3`) | Bahwa setiap hop adalah task walkthrough yang lulus |
| Matriks hop journey | **74** hop diperiksa pada F01–F08, **74 lolos, 0 gagal**, setelah perbaikan | Uji tugas dengan pengguna; stimulus/dynamic state |
| Perbaikan navigasi | **8** reaction ditambahkan/diperbaiki (tabel §1.2) | Perbaikan pada kode aplikasi |
| Perbaikan kontras teks | **9** text node diubah (tabel §1.2) | Audit kontras seluruh komposisi/scrim/foto |
| Kontras terukur live | **13.468** text node visible dipindai dengan warna fill dan latar solid ancestor terdekat; **53** pasangan terhitung di bawah 4,5:1 (`#919191`/`#808080` pada `#EDF0F5`) di 29 layar. Status disabled tiap instance dan latar efektif belum dikonfirmasi. | Kelulusan WCAG; kontras komposisi akhir, teks di atas foto/gradien; focus ring |
| Area target | **2.664** node ber-reaction: **49** di bawah 44 px (mobile) dan **63** di bawah 24 px (desktop) | Ukuran hit box runtime setelah CSS; wrapper visual yang lebih besar |
| Label ikon | **29** nama node ikon-only ber-reaction (mis. `Icon/menu`, `RailItem-1..9`, `SidebarToggle`, `MobBell`) tanpa anak teks | Nama aksesibel final di DOM |
| Binding variabel | **22.308** solid paint visible: **22.184** (99,4%) terikat variabel; 221 paint non-solid (gradien/gambar) | Kepatuhan token semantik per peran; dark mode |
| Status tanpa warna | **525** frame bernama status/badge/chip/dot: **35** tanpa teks internal, seluruhnya titik/ikon dekoratif yang berdampingan dengan label status tekstual di baris yang sama | Pengumuman status oleh screen reader |
| Reachability layar | **8** layar tanpa inbound setelah perbaikan: `AU-12`, `AU-13`, `ST-08`, `ST-14`, `SU-07`, `SU-08`, `RP-21`, `POS-03` (sebelumnya 11) | Layar tersebut tidak diperlukan; hanya berarti belum ditautkan |
| Screenshot bukti | 7 capture Desktop Bridge skala 1 ditinjau dalam sesi: `UI-AU-10` (`29:72782`), `UI-AD-03` (`5:8954`), `UI-IN-10` (`19:38260`), `UI-CU-02` mobile (`29:74283`), `UI-CU-01` mobile (`29:72085`), `UI-PL-04` (`2:2143`), dan `UI-AD-01` store switcher (`5:7781`). Dua capture terakhir memperlihatkan `/s/sembako-barat` tanpa clipping. | Gambar terlampir dalam percakapan, tidak disimpan sebagai PNG di repo; bukan uji viewport/perangkat |
| Fixture A/B/C | Aritmetika A 42/Rp4.825.000, B 43/Rp4.932.000 (direct Rp107.000), C penerimaan Rp669.800; unpaid 9/Rp542.000 dan retur Rp18.500 di luar omzet/refund | Transaksi nyata atau seed database |
| Lisensi aset | Font upstream OFL (Figtree, IBM Plex Mono); RAUT dan foto belum ada bukti izin distribusi | Izin komersial final atau sign-off legal |
| Test aplikasi | T01–T35 **NOT RUN**; tidak ada UAT, perangkat, transaksi, keamanan atau concurrency | Kesiapan backend/produksi |

### 1.2 Daftar perbaikan yang benar-benar dijalankan

Hanya defect dengan maksud yang terbukti (kontrol bernama ada tetapi tanpa reaksi, atau reaksi menuju tujuan yang salah). Tidak ada layar baru, tidak ada perubahan struktur.

| # | Node | Layar | Sebelum | Sesudah | Alasan |
|---|---|---|---|---|---|
| 1 | `29:72827` | `AU-10` "Masuk ke Toko Harapan Pusat" | → `29:72661` (`AU-02` login staf) | → `5:7504` (`AD-01`) | Tombol masuk-toko berputar balik ke login, bukan workspace |
| 2 | `29:72815` | `AU-10` kartu `StoreOption/Unit Sembako Barat` | → `29:72661` (`AU-02`) | → `5:7504` (`AD-01`) | Kartu gerai tidak boleh menjatuhkan pengguna ke login |
| 3 | `5:8950` | `AD-03` "Undang Staf" | 0 reaction | → `5:9196` (`AD-04`) | Tombol utama inert; `AD-04` tak terjangkau |
| 4 | `5:9188` | `AD-03` "Cabut" (undangan menunggu) | 0 reaction | → `25:48262` (`ST-10`) | Inkonsisten dengan `AD-05` yang kini berfungsi |
| 5 | `5:9475` | `AD-05` "Undang Staf" | 0 reaction | → `5:9196` (`AD-04`) | Idem #3 pada drawer |
| 6 | `5:9713` | `AD-05` "Cabut" | 0 reaction | → `25:48262` (`ST-10`) | `ST-10` tak terjangkau |
| 7 | `5:9762` | `AD-05` "Nonaktifkan" | 0 reaction | → `25:48118` (`ST-09`) | `ST-09` tak terjangkau |
| 8 | `7:22829` | `POS-03` "Tutup Panel" | → `5:7504` (`AD-01`) | → `19:27776` (`POS-02`) | Menutup panel keranjang keluar dari terminal kasir |

Perbaikan kontras teks (9 node dengan pasangan warna yang ditemukan bermasalah pada pemeriksaan terarah): `I19:38335;2:418` nilai select putih-di-putih → `#171A20`; `29:74425` label tombol kirim keyboard → `#FFFFFF`; `29:72084` dan `29:72137` tautan "Masuk Staf" `CU-01` desktop/mobile → `#5B6472`; lima teks `#919191` pada latar putih/`#F6F7F9` → `#5B6472` (antara lain "Sumber: Penerimaan Surat Jalan SJ-2026-041", "Rp 18.000", placeholder chat lanjutan).

**Belum ditutup:** 53 pasangan `#919191`/`#808080` pada `#EDF0F5` belum diubah secara massal. Sebagian terlihat pada kontrol terkunci/habis, tetapi warna token dan nama node saja tidak membuktikan **setiap** instance benar-benar disabled; label aktif, nilai field, atau teks bantu mungkin memakai warna yang sama. Designer harus mengklasifikasi per instance beserta latar efektifnya, lalu memperbaiki teks aktif dan mempertahankan pengecualian hanya untuk kontrol yang benar-benar tidak aktif. Lihat [unresolved issues](unresolved-issues.md).

**Batas design freeze:** jangan mengubah modul selesai atau menambah fitur. Koreksi Figma hanya untuk defect yang diverifikasi.

## 2. Lingkup pilot yang dibekukan (bukan perluasan scope)

- Warga memilih gerai publik, belanja melalui chat AI atau katalog yang setara, memakai satu draf keranjang per gerai, login/merge sesuai keputusan auth yang masih terbuka, meninjau quote, lalu membuat order pickup **belum lunas**. Petugas menyiapkan; kasir dengan shift aktif menerima **tunai saat ambil**, menyelesaikan sekali dan menyediakan struk. Penjualan langsung kasir memakai sumber stok yang sama.
- Admin/CRM/member, produk/inventori/opname, pemasok/penerimaan surat jalan, laporan/audit, dan platform provisioning minimum **jika R19 disetujui** tetap mengikuti PRD/flow/registry. Harga reguler default, rupiah integer, satuan jual bulat; stok tersedia = fisik layak − reservasi, non-layak terpisah. Draf tidak memutasi; unpaid/ajuan retur bukan revenue/refund. Biaya beli, catatan CRM internal, transkrip privat dan PII hanya menurut izin/ownership yang disahkan kemudian.
- Tidak mengaktifkan QRIS, pembayaran daring, delivery, billing SaaS, SHU/simpan pinjam, PO formal, tarif khusus anggota, konversi/pecahan, notifikasi eksternal, atau lifecycle/destructive action platform tanpa keputusan scope baru. Kebijakan refund, selisih shift, no-show/expiry, grant/approval, quote TTL dan retensi tetap **gated** sebagaimana [decision log](product-decision-log.md); PRD P0 tidak boleh dihapus diam-diam.
- Fixture [operasional A/B/C](fixture-ux07-ux09.md) dan [customer](fixture-ux10-ux12.md) sintetis, bukan data produksi: A 42 sale/Rp4.825.000, B 43/Rp4.932.000 setelah direct sale, C receiving terpisah; 9 order unpaid/Rp542.000, refund tercatat Rp0. Jangan menggabungkan snapshot.

## 3. Keputusan yang disetujui versus yang belum

**Disetujui secara eksplisit oleh pengguna pada percakapan UX-13B (27 Nov 2026), tanpa mengubah status gate:** Untuk **Unit Sembako Barat**, `/s/sembako-barat` adalah slug kanonik dan `/s/harapan-barat` alias lama yang menuju gerai yang sama; pemilik tetap dapat mengakses pesanan/struk lama saat gerai draf/non-publik tanpa membuat pesanan baru atau melihat pesanan orang lain. Keputusan ini **sudah diterapkan pada kanvas**: 16 text node memakai slug kanonik, 0 menyisakan alias. Alias tetap harus hidup di **spesifikasi rute dan lapisan redirect**, bukan di teks desain. Ini keputusan produk untuk rancangan/kontrak, **bukan bukti redirect atau order produksi pernah ada**. Detail redirect HTTP/uniqueness mengikuti review kontrak dan uji T01/T28.

**Belum disetujui:** G0/G1; R19/lifecycle/publikasi/diagnostik; login sebelum confirm dan quote TTL; cancel post-prepare/no-show; retur/refund/close shift/toleransi; approver/grant/ekspor/privasi-retensi; batas AI, keputusan harga anggota dan fitur tertunda. Klasifikasi per aksi/risiko ada di [verifikasi spesifikasi §3](ux13b-specification-verification.md) dan [unresolved issues](unresolved-issues.md). Implementasi aksi terkait tertahan bila aturan tidak cukup; produksi pilot tertahan oleh P0 policy, legal asset, test dan sign-off. Fitur deferred tidak menjadi izin implementasi.

## 4. Batas aksesibilitas, aset dan implementasi

- **Kontras (pemindaian properti Figma, belum audit komposisi):** 13.468 text node visible di `2:3` dipindai menggunakan fill teks dan fill solid ancestor terdekat; 53 pasangan terhitung di bawah 4,5:1 (`#919191`/`#808080` pada `#EDF0F5`, 2,76:1/3,48:1). **Jangan anggap semua 53 disabled atau lolos:** periksa status kontrol dan latar efektif per instance. Pemindaian tidak memperhitungkan tumpang-tindih layer, foto/gradien (221 paint non-solid), scrim, atau focus ring. Border `#DDE1E7` pada putih 1,31:1 tetap berisiko bila menjadi satu-satunya batas kontrol.
- **Area target:** dari 2.664 node ber-reaction, 49 di mobile <44 px dan 63 di desktop <24 px; node terkecil `Icon/close` 18×18 yang membawa reaction sendiri. Wrapper visual bisa lebih besar, tetapi tap area prototipe mengikuti node ber-reaction. Perlu keputusan designer: perkecil jumlah reaction pada ikon atau perbesar node target.
- **Label dan status:** 29 nama node ikon-only memegang reaction tanpa anak teks (mis. `Icon/menu`, `RailItem-1..9`, `SidebarToggle`, `MobBell`) sehingga nama aksesibel wajib ditambahkan di implementasi; 525 frame status/badge: 35 tanpa teks internal tetapi selalu berdekatan dengan label status tekstual, jadi status tidak bergantung pada warna saja pada desain.
- **Token:** 99,4% solid paint terikat variabel (22.184/22.308). Sisa 124 paint + 221 paint non-solid perlu ditinjau per master; koleksi semantic hanya mode Light, jadi jangan klaim parity dark mode.
- **Belum terukur (tidak bisa dari kanvas):** urutan fokus/Tab, focus trap, urutan baca screen reader, label form aktual vs layer order, 200% zoom/reflow, safe area/keyboard nyata, reduced motion, printer/struk, dan ergonomi perangkat pilot. Uji itu milik Stage 02 setelah G1.
- Lisensi komersial **RAUT Tipis belum terbukti**; izin tertulis atau pengganti berlisensi wajib sebelum distribusi. Foto 8 SKU belum memiliki manifest sumber/hak per hash. Font Figtree dan IBM Plex Mono mempunyai OFL upstream, tetapi file/versi yang benar-benar dibundel dan notice harus diverifikasi. Tidak ada brand/logo final yang diciptakan.
- Figma/prototype tidak membuktikan otorisasi API, isolasi tenant, transaksi atomik, idempotensi, kas, stok, screen reader, keyboard browser, 200% zoom, perangkat/print atau UAT. T01–T35 **NOT RUN**. Stage 02 (jika kelak diotorisasi) memakai React dan mock adapter dev/test sesuai kontrak yang ditinjau, bukan backend palsu; Stage 03 Go authoritative; Stage 04 integrasi nyata. Tidak ada tahap itu dimulai pada freeze ini.

## 5. Sisa pekerjaan dan cara memverifikasi versi bernama

**Sudah selesai pada 27 November 2026:** koneksi Desktop Bridge, sinkronisasi slug kanonik, audit 3.691 reaction dan 26 flow start, verifikasi 74 hop journey, 8 perbaikan navigasi, 9 perbaikan kontras, dan penyimpanan versi bernama.

**Batas pembuktian versi:** ID versi berasal dari nilai balik `figma.saveVersionHistoryAsync` di plugin API, **bukan** dari daftar version history. `figma_get_file_versions` tetap gagal `401 Invalid token`, jadi belum ada konfirmasi independen bahwa entri terlihat di UI Figma. Pemilik file perlu membuka **File → Show version history** dan memastikan entri bernama `Ritel POS — Design Release Candidate 1.0` dengan timestamp 27 Nov 2026 19:46 WIB muncul, lalu mencatat tautannya.

**Sisa pekerjaan sebelum G1 (bukan pekerjaan yang sudah dijalankan):**

1. Konfirmasi entri versi di UI Figma; catat tautan permanennya di dokumen ini dan gate.
2. Walkthrough prototipe per modul dalam batch kecil bersama calon pengguna; catat outcome tugas, bukan hanya destination reaction yang ada.
3. Putuskan kebijakan P0 yang masih terbuka atau blokir aksinya secara aman; perbarui PRD/flow/TRD/fixture serentak.
4. Klasifikasi dan periksa ulang latar efektif 53 pasangan kontras per instance; perbaiki yang aktif, putuskan token disabled yang memang dikecualikan. Perbesar/benahi 112 node target di bawah minimum; jangan menutupnya tanpa perubahan dan verifikasi.
5. Buktikan hak RAUT/foto/font aktual atau ganti asetnya.
6. Pemilik produk + designer + FE lead mencatat persetujuan eksplisit. Uji T01/T28 untuk alias/order ownership dan status non-publik baru bisa berjalan setelah ada implementasi.

## 6. Checklist persetujuan akhir

- [x] Verifikasi Figma live dan simpan named version **Ritel POS — Design Release Candidate 1.0** — ID `2426524096617630286`, 2026-11-27T12:46:36Z.
- [ ] Tautkan bukti versi (URL version history) dan catat peninjau yang mengonfirmasi isi snapshot; REST `401 Invalid token` membuat konfirmasi UI belum bisa dilakukan dari sesi ini.
- [x] Samakan Figma Barat dengan slug kanonik yang telah diputus — 16 node kanonik, 0 alias tersisa; alias dipertahankan di route map/registry.
- [ ] Cek alias/histori 403/404/non-publik tanpa akses silang setelah route/redirect diimplementasikan (T01/T28).
- [x] Inspeksi reaction/nav/dialog/drawer dan telusuri hop journey utama — 3.691 reaction, 0 destination rusak, 74/74 hop F01–F08; 8 defect diperbaiki dan diverifikasi ulang.
- [ ] Jalankan walkthrough tugas dengan calon pengguna; catat outcome tugas, bukan hanya destination yang ada.
- [ ] Setujui atau blokir aman tiap kebijakan P0/izin, kontrak kandidat dan scope R19; tanpa menghapus P0 diam-diam.
- [ ] Tinjau 53 pasangan kontras per instance (status dan latar efektif belum terbukti), 112 target di bawah minimum, serta fokus/urutan baca/label/status/responsif yang belum terukur.
- [ ] Buktikan hak RAUT/foto/font aktual atau substitusi; tetapkan owner dan sumber manifest.
- [ ] Pemilik produk + designer + FE lead mencatat keputusan, tanggal dan persetujuan eksplisit pada [delivery-gates.md](../delivery-gates.md). Sampai itu: **G1 Pending — berhenti setelah kandidat ini**.
