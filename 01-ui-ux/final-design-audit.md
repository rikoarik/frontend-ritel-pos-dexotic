# UX-13 — Audit desain akhir untuk release candidate

**DESIGN RELEASE CANDIDATE — PENDING APPROVAL** · 27 November 2026 · G0/G1 Pending. Audit ini membedakan bukti desain langsung, pernyataan handoff historis dan pekerjaan yang belum diuji. Tidak ada frontend, backend, database, UAT atau security test yang dijalankan.

## Addendum RC 1.1 · remediasi aksesibilitas terarah

**Ritel POS — Design Release Candidate 1.1** tersimpan 27 November 2026, 22:12 WIB. ID `2426561221763865012` dikembalikan oleh Figma Desktop Bridge. Konfirmasi panel version history masih terbuka. Bagian audit setelah addendum ini merekam baseline RC 1.0. [Design freeze](design-freeze.md)

| Register | Fixed | False positive | Deferred |
|---|---:|---:|---:|
| [Kontras dan keterbacaan](rc11-contrast-findings.md) | 9 | 40 | 4 |
| [Area target interaksi](rc11-target-findings.md) | 97 | 15 | 0 |

Nilai field yang terkunci dan teks hitung mundur memakai token yang mencapai 5,24:1 pada latar yang diperiksa. Empat kasus kontras ditunda karena status disabled bertentangan dengan reaksi prototipe. Area klik menu, navigasi laci seluler, tombol POS, tautan autentikasi, dan tutup dialog disesuaikan melalui wrapper dan komponen. Laci mobile memiliki contoh fokus dengan ring aksen semantik 2 px.

Pemeriksaan ulang 97 target mengevaluasi clipping dan irisan di 59 layar. Irisan tombol tutup drawer dan pemicu akun berada pada lapisan berbeda, dengan pemicu akun di balik scrim. Tangkapan layar memperlihatkan laci mobile, POS kasir/pickup, login customer, dialog POS, dan field yang diperbaiki. Seluruh 3.691 reaksi mempertahankan payload dan tujuan per layar, 0 destination rusak, dan 26 titik awal prototipe ter-resolve.

Pemeriksaan perangkat, urutan fokus, screen reader, zoom dan hit area runtime masih terbuka. Stepper kuantitas POS dan tombol tambah katalog tidak termasuk dalam 112 node yang memegang reaksi terflag sehingga area efektif keduanya masih perlu diuji. G0 dan G1 tetap Pending. [Delivery gates](../delivery-gates.md)

## Metode dan batas bukti

Membandingkan [PRD](../00-product/PRD.md), [app-flow](../00-product/app-flow.md), [TRD](../03-backend/TRD.md), [DESIGN](DESIGN.md), [registry](screen-registry.md), fixture, serta handoff UX-00..12 terhadap file Figma live `e7EEYLU4Z3V6CxIwEXPoXw`. Membaca struktur halaman/section, flow starts, reaction dan screenshot Platform, Staff, POS, Customer dan Mobile. Audit fungsional mencatat tepat reaction yang terbaca dalam [ux13-functional-findings](ux13-functional-findings.md) dan 25 **skenario kandidat**, bukan 25 task pass. Audit UX-13 sempat kehilangan koneksi bridge; **sesi UX-13B kemudian tersambung** dan mengulang pemeriksaan struktur secara menyeluruh: 3.691 reaction, 26 flow start, 0 destination rusak, 74/74 hop F01–F08, plus pengukuran kontras/target via API. Screenshot contoh tetap bukan pemeriksaan semua viewport. Validasi rinci visual dan responsif ada di dokumen temuan masing-masing.

## Inventaris dan kebersihan kanvas

- Halaman `0:1`: Foundations & Components, 14 section, komponen/token/ikon; `2:2`: Platform Admin, 11 section; `2:3`: Staff Admin + customer/auth/mobile, **28 section**, **23 flow starting points** saat inventaris live. Desain customer terdapat dalam Section 26–28 di `2:3` karena batas tiga halaman Starter, bukan shell staf di produk.
- Pada root halaman `2:3` ditemukan **16 node lepas** di luar section (frame kosong, teks, fragmen body, dua instance/komponen lepas dan satu konten `MainContent`), bukan frame layar yang terdaftar. Sebelum removal, pencarian reaksi pada page tidak menemukan referensi destination ke ID tersebut. Main agent menghapus 16 root spesifik: `7:25658`, `7:25659`, `19:26522`, `19:26556`, `19:26557`, `19:29813`, `19:29814`, `19:32240`, `19:32241`, `21:40292`, `25:42558`, `29:69776`, `29:69777`, `29:70104`, `29:70106`, `29:78683`. Pemeriksaan ulang langsung melaporkan `remainingRoots: []`, 28 section dan 23 flow starts. `19:26522` memiliki 33 descendant, termasuk instance header; penghapusan dibatasi pada root lepas yang tidak masuk section/registry, bukan pada section atau master. Tidak ada layar resmi atau alternate state/viewport yang sengaja dibuang.
- Jumlah frame 267 di handoff integrasi UX-10..12 dan jumlah 55 Platform di DESIGN adalah **snapshot historis**; refinement Platform kemudian menambah/mengatur frame. Jangan menyimpulkan hitungan pasti yang baru dari snapshot tanpa inventaris langsung setelah bridge pulih. Registry 122 ID logis bukan kewajiban 122 halaman.

## Hasil audit per bidang

| Bidang | Bukti desain | Temuan / tindakan |
|---|---|---|
| Visual dan sistem | Token, typography, ikon dan masters di `0:1`; sampel screenshot lintas surface; [inventory](design-system-inventory.md) / [visual findings](ux13-visual-findings.md) | Astryx untuk back office, POS dan customer tidak dipaksa identik. Lisensi komersial RAUT belum tervalidasi; review contrast/overflow/consistency tersisa pada temuan auditor. |
| Journey & data | F01–F08, registry UX-00..12, delapan lintasan historis, [25 skenario kandidat](ux13-functional-findings.md) | Struktur prototipe terverifikasi: 3.691 reaction, 0 destination rusak, 74/74 hop F01–F08. Belum ada hasil task walkthrough 25 skenario. Fixture A (42/Rp4.825.000), B (43/Rp4.932.000 direct), C (receiving tersendiri) tidak boleh digabung; 9 unpaid/Rp542.000 dan RET pending tidak jadi omzet/refund. |
| Hak akses dan keamanan | [Permission matrix](permission-matrix.md), state 403, nav per peran | Hanya rancangan default deny, ownership/scope dan redaksi; enforcement API, isolasi lintas tenant dan transaksi atomik tidak terbukti. |
| Responsif/a11y | Desktop 1440/1280, tablet 1024/768, mobile 360/390/430 terdokumentasi; [responsive spec](responsive-specification.md) | Terukur live `2:3`: pemindaian kontras 13.468 text node (53 pasangan di bawah 4,5:1, status per instance belum diklasifikasi), 2.664 node ber-reaction (49 mobile <44 px, 63 desktop <24 px), binding variabel 99,4%. Frame contoh bukan bukti keyboard nyata, screen reader, zoom 200%, ergonomi perangkat pilot; lihat [responsive findings](ux13-responsive-findings.md). |
| Handoff FE | [Route map](screen-route-map.md), [interaction spec](interaction-specification.md), [frontend handoff](frontend-handoff.md), [assets](asset-inventory.md) | Kontrak dan route masih kandidat menunggu G1. Jangan menjalankan Stage 02 atau menganggap mock/backend sudah ada. |

## Temuan lintas modul yang memblokir sign-off tanpa keputusan

1. **Slug Barat sudah diterapkan di kanvas, rute belum:** pengguna UX-13B menyetujui `/s/sembako-barat` kanonik, `/s/harapan-barat` alias lama dan akses pesanan lama milik pelanggan. **16 text node** kini memakai slug kanonik (1 Foundations, 9 Platform, 6 Staff) dan **0** menyisakan alias. Alias tetap harus hidup di route specification/redirect; T01/T28 kelak.
2. **Policy gated:** R19 provisioning/lifecycle/platform diagnostics; PD-03/04 checkout/login/TTL; PD-07 cancel/expiry/no-show; PD-11 refund/close/approval/akses biaya; PD-13 retensi dan reset channel; dan lisensi RAUT. Lihat [decision log](product-decision-log.md) dan [unresolved issues](unresolved-issues.md). UI yang terlihat tidak berarti tindakan disetujui.
3. **Akses prototipe tidak sama dengan hak akses nyata:** loop pemilihan gerai pada `UI-AU-10` (`29:72815`, `29:72827` → login staf `29:72661`) sudah diperbaiki menjadi `AD-01` `5:7504`. Desain 403 dan menu tersembunyi tetap tidak menegakkan server grant.
4. **Version history:** `figma_get_file_versions` gagal `401 Invalid token`, tetapi versi bernama **Ritel POS — Design Release Candidate 1.0** berhasil dibuat lewat plugin API dengan ID `2426524096617630286` (27 Nov 2026 19:46 WIB). Konfirmasi tampilan di UI Figma masih menjadi tugas pemilik file.
5. **Bukti uji masih terbatas:** T01–T35 NOT RUN, tidak ada pengujian pengguna, perangkat, keamanan, integrasi, keuangan atau transaksi nyata. Audit menyampaikan risiko dan kontrak, bukan sertifikasi.

## Addendum verifikasi terarah UX-13B

- [Audit Figma/prototipe](ux13b-figma-verification.md): fase 18:29 gagal terhubung (dicatat historis), lalu **fase 19:00–19:46 tersambung** via Desktop Bridge websocket di port fallback 9226. File terkonfirmasi `e7EEYLU4Z3V6CxIwEXPoXw` / `Ritel POS — UI/UX`. Hasil: 16 text node kanonik `/s/sembako-barat` dan 0 alias tersisa; 3.691 reaction dengan **0 destination rusak**, **0** action URL; 26 flow start me-resolve; **74/74 hop** F01–F08 lolos; 8 defect navigasi diperbaiki (picker `AU-10`→`AD-01`, undang staf `AD-03`/`AD-05`→`AD-04`, cabut `AD-03`/`AD-05`→`ST-10`, nonaktifkan `AD-05`→`ST-09`, tutup panel `POS-03`→`POS-02`). Sisa 8 layar tanpa inbound adalah state error/guard, panel riwayat, dan satu varian duplikat — didokumentasikan, bukan ditautkan dengan trigger karangan.
- [Spesifikasi bisnis](ux13b-specification-verification.md): snapshot A/B/C dan pemisahan unpaid/retur pending direkonsiliasi secara aritmetis. Metadata ID test salah pada registry dan contract handoff dikoreksi; `Gerai Makmur` ditandai contoh uji independen. Keputusan pengguna untuk slug Barat sudah diterapkan di kanvas, tetapi redirect belum ada karena belum ada aplikasi.
- [Aksesibilitas/handoff](ux13b-accessibility-handoff-verification.md): 15/15 artefak UX-13 tersedia; pemeriksaan ulang 27 Nov 2026 atas 64 berkas Markdown: 439 tautan relatif, 0 target hilang, 1 tautan ber-anchor resolve. Pengukuran live `2:3`: 13.468 text node dievaluasi vs latar opak, **53** pasangan terhitung di bawah 4,5:1 (`#919191`/`#808080` pada `#EDF0F5`), belum diklasifikasi disabled/aktif per instance; 9 teks bermasalah diperbaiki (nilai putih-di-putih, label tombol kirim, tautan "Masuk Staf" desktop/mobile, lima teks muted). **2.664** node ber-reaction: 49 mobile <44 px, 63 desktop <24 px (terkecil `Icon/close` 18×18); 29 nama ikon-only tanpa anak teks; solid paint terikat variabel 22.184/22.308 (99,4%); 525 frame status dengan 35 titik/ikon dekoratif yang selalu berpasangan dengan label tekstual. Fokus, urutan baca, 200% zoom, screen reader dan perangkat belum terukur. RAUT/foto belum mempunyai bukti hak distribusi.
- Versi bernama **Ritel POS — Design Release Candidate 1.0** **tersimpan** dengan ID `2426524096617630286` (27 Nov 2026 19:46 WIB) melalui `figma.saveVersionHistoryAsync`. Versi percobaan `2426522979922820019` (19:39) digantikan karena mendahului lima perbaikan kontras terakhir. Entri belum dikonfirmasi di UI karena REST tetap `401 Invalid token`.

## Penutupan dan keputusan gate

Checklist review ada di [final-design-review-checklist.md](final-design-review-checklist.md). Untuk G1, pemilik produk/designer/FE lead harus mengonfirmasi entri versi di UI Figma, menjalankan walkthrough tugas dengan pengguna (struktur link sudah lolos, outcome tugas belum), memutuskan kebijakan P0 yang masih terbuka, memutuskan token disabled dan 112 target di bawah minimum, membuktikan hak RAUT/foto, lalu menyatakan persetujuan eksplisit di [delivery-gates.md](../delivery-gates.md). Sampai itu terjadi: **PENDING APPROVAL · tidak lanjut Stage 02**.
