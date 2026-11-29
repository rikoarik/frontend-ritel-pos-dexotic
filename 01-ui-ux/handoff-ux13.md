# UX-13 — Handoff kandidat rilis desain

**DESIGN RELEASE CANDIDATE — PENDING APPROVAL** · 27 November 2026 · Stage 01 saja; paket UX-13 diperbarui oleh verifikasi terarah UX-13B. [Figma Ritel POS — UI/UX](https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel-POS-UI-UX) (`e7EEYLU4Z3V6CxIwEXPoXw`). **G0/G1 Pending**; dokumen ini bukan tanda tangan pemilik produk, izin memulai Stage 02, atau bukti aplikasi berfungsi.

## Cakupan dan sumber kebenaran

- Desain greenfield UX-00..UX-12, termasuk refinement Platform UX-01/01B, dipertahankan dalam tiga halaman Figma Starter: `0:1` Foundations & Components, `2:2` Platform Admin, `2:3` Staff Admin (juga menampung pengalaman customer/auth/mobile dalam Section 26–28). Tidak membuat halaman aplikasi tambahan pada UX-13.
- Dasar produk: [PRD](../00-product/PRD.md) §5–8/13–14 dan [app-flow](../00-product/app-flow.md) F01–F08; [TRD](../03-backend/TRD.md) adalah rancangan kontrak/invariant untuk direview, bukan layanan yang sudah ada. [Screen registry](screen-registry.md) menjaga ID logis, sedangkan [screen-route-map](screen-route-map.md) memetakan rute dan frame. Handoff per modul UX-00..12 dan [integrasi UX-10..12](handoff-ux10-ux12-integration.md) merekam riwayat desain; pernyataan ‘UX-13 belum dimulai’ di dokumen integrasi itu adalah status saat dokumen tersebut ditulis.
- Staff back-office mengikuti pola Astryx; terminal POS/fulfillment dan customer/mobile memiliki komposisi khusus. Figtree + IBM Plex Mono, token semantik, ikon RAUT Tipis 1,5 px, dan copy Indonesia alami. Nama Ritel POS masih label proyek; bukan merek final.
- Data fixture sintetis [UX-07..09](fixture-ux07-ux09.md) dan [UX-10..12](fixture-ux10-ux12.md). Snapshot A/B/C tidak digabung: sebelum sale 42/Rp4.825.000, sesudah direct sale 43/Rp4.932.000, dan penerimaan surat jalan tersendiri. Pesanan belum lunas Rp542.000, pengajuan retur Rp18.500, refund tercatat Rp0, dan penerimaan tidak boleh dihitung sebagai revenue.

## Paket yang diserahkan untuk review

| Artefak | Kegunaan |
|---|---|
| [Final design audit](final-design-audit.md), [checklist](final-design-review-checklist.md) | Temuan, cakupan dan pekerjaan penutupan; bukan sertifikat kelulusan |
| [Design-system inventory](design-system-inventory.md), [visual findings](ux13-visual-findings.md) | Token, komponen, kualitas visual dan lisensi |
| [Functional findings](ux13-functional-findings.md), [permission matrix](permission-matrix.md) | 25 skenario kandidat dan kebutuhan batas akses; bukan hasil test backend |
| [Responsive specification](responsive-specification.md), [responsive findings](ux13-responsive-findings.md) | Adaptasi viewport, keyboard, target sentuh dan batas verifikasi |
| [Screen-route map](screen-route-map.md), [interaction specification](interaction-specification.md), [frontend handoff](frontend-handoff.md) | Mapping ID→route→state dan kontrak rancangan untuk review FE; bukan perintah memulai FE |
| [Asset inventory](asset-inventory.md), [product decision log](product-decision-log.md), [unresolved issues](unresolved-issues.md) | Sumber aset, keputusan yang disetujui secara spesifik versus yang masih menunggu dan dampaknya |
| [Design freeze](design-freeze.md) | Lingkup pilot yang dibekukan, status versi Figma, batas implementasi dan checklist approval — kandidat, bukan approval |

## Tambahan verifikasi UX-13B (27 November 2026)

[Design freeze kandidat](design-freeze.md) mengintegrasikan tiga jalur verifikasi: [Figma/prototipe](ux13b-figma-verification.md), [spesifikasi bisnis](ux13b-specification-verification.md), dan [aksesibilitas/handoff](ux13b-accessibility-handoff-verification.md). Fase awal sesi gagal terhubung; **fase lanjutan tersambung** ke Desktop Bridge (websocket, port fallback 9226) dan file terkonfirmasi `e7EEYLU4Z3V6CxIwEXPoXw` / `Ritel POS — UI/UX`. Hasilnya: 16 text node memakai slug kanonik `/s/sembako-barat` dengan 0 alias tersisa; 3.691 reaction, **0 destination rusak**, 26 flow start, **74/74 hop** F01–F08 lolos; **8** defect navigasi dan **9** kegagalan kontras teks diperbaiki. Pengukuran live juga menghasilkan angka baru yang harus dibaca sebagai temuan, bukan kelulusan: 53 pasangan warna terhitung di bawah 4,5:1 (status disabled/aktif per instance belum pasti), 2.664 node ber-reaction dengan 112 di bawah minimum target (49 mobile <44 px, 63 desktop <24 px), 29 nama ikon-only tanpa anak teks, dan binding variabel 99,4%. Verifikasi dokumen menegaskan hitungan fixture A/B/C, memperbaiki metadata ID uji dalam registry/contract handoff, dan memisahkan contoh `Gerai Makmur` dari fixture desain KSU Harapan; bukan uji transaksi. Fokus, urutan baca, 200% zoom, screen reader dan perangkat belum diukur; lisensi aset belum tuntas. Tidak ada kode aplikasi.

## Alur dan konsolidasi

Prototipe sebelumnya mendokumentasikan delapan lintasan silang dalam [integrasi UX-10..12](handoff-ux10-ux12-integration.md) §3: katalog/chat → cart → checkout; login dan merge; order → prepare → pickup dan POS; anggota dan keluhan; konflik harga/stok serta recovery jaringan. Audit UX-13 memperluas cakupan menjadi **25 skenario kandidat** di [functional findings](ux13-functional-findings.md), bukan klaim 25 uji tugas yang sudah dilakukan. Sebagian tujuan reaction dibaca langsung; walkthrough hop-by-hop, stimulus, user testing dan hasil runtime belum tersedia. Rute/states yang disatukan dipetakan tanpa menghapus ID: riwayat/chat dalam profil CRM, retur/review dan close/shift pada konteks POS, pickup handoff pada terminal, settings memakai layar staf/anggota yang ada, dan state mobile bukan aplikasi terpisah. Lihat registry dan route map untuk rincian.

## Batas bisnis yang tidak boleh berubah diam-diam

Pilot hanya ambil di gerai dan bayar tunai saat pickup; harga reguler default; satuan jual integer; keranjang/quote dan draf hold/receiving/opname tidak memutasi stok atau kas. Available = fisik layak − reserved; non-layak terpisah. Order belum lunas adalah reservasi, bukan sale. Settlement/struk/ledger/kas harus satu kali secara atomik di backend kelak; retry tidak boleh menghasilkan order atau pembayaran ganda. Catatan CRM internal, harga beli dan transkrip privat tidak menjadi data publik. Platform operator tidak otomatis berhak membaca tenant POS/customer. QRIS, delivery, billing, SHU, simpan pinjam, PO formal, diskon anggota dan refund/expiry otomatis tanpa kebijakan tidak diaktifkan.

## Keputusan dan hambatan sebelum persetujuan

Status ringkas: satu keputusan produk spesifik (slug Barat) disetujui pemilik dan sudah diterapkan di kanvas; verifikasi prototipe dan versi bernama selesai; seluruh gate, kebijakan P0, keputusan token/target dan persetujuan masih terbuka.

1. **Keputusan slug gerai Barat disetujui pengguna UX-13B:** `/s/sembako-barat` kanonik; `/s/harapan-barat` alias lama; akses pemilik ke pesanan/struk lama tetap ada sekalipun gerai draf/non-publik, tanpa membuka order baru atau akses milik orang lain. **Sudah diterapkan di kanvas**: 16 text node memakai slug kanonik (1 Foundations, 9 Platform, 6 Staff) dan 0 menyisakan alias. Alias harus tetap hidup di route specification/redirect; keputusan tidak membuktikan redirect sudah berjalan karena aplikasi belum ada.
2. **Kebijakan P0:** R19/lifecycle/publikasi/akses diagnostik, TTL quote, refund dan disposition, tutup shift/selisih, cancel post-prepare/no-show, approval serta matriks grant perlu keputusan; tindakan terdampak tetap guarded/disabled dan tidak diklaim produksi. Periksa [decision log](product-decision-log.md).
3. **RAUT:** izin penggunaan komersial belum terkonfirmasi; sebelum distribusi produksi, peroleh lisensi/izin tertulis atau ganti seluruh instance dengan alternatif berlisensi yang setara lalu audit ulang ukuran/semantik.
4. **Verifikasi desain dan implementasi:** UX-13B kini mengukur live sebagian properti desain — kontras 13.468 text node (53 pasangan di bawah 4,5:1, belum diklasifikasi per instance), 2.664 node ber-reaction (112 di bawah minimum target), 29 nama ikon-only, binding variabel 99,4%, 525 frame status berlabel teks. Itu bukan kelulusan WCAG: fokus, urutan baca, 200% zoom, safe area, screen reader dan perangkat pilot belum diukur. Pengguna pilot, backend authorization/idempotency/concurrency dan T01–T35 belum diuji. RAUT/foto belum terbukti hak komersialnya; font upstream OFL tetapi file dan notice aktual belum dicek.
5. **Named version Figma dan bridge:** Desktop Bridge berhasil tersambung pada port fallback 9226 dan versi bernama **“Ritel POS — Design Release Candidate 1.0”** tersimpan dengan ID `2426524096617630286` (27 Nov 2026 19:46 WIB). Versi percobaan `2426522979922820019` (19:39) digantikan karena mendahului lima perbaikan kontras terakhir. REST version history tetap `401 Invalid token`, sehingga entri belum dikonfirmasi di UI Figma; pemilik file perlu memeriksa **File → Show version history** dan mencatat tautannya di [design freeze](design-freeze.md).

## Langkah review dan batas tahap

Keputusan slug sudah diterapkan di kanvas dan prototipe sudah lolos pemeriksaan struktur, tetapi walkthrough tugas dengan pengguna belum dijalankan. Pemilik produk/pengurus menyelesaikan kebijakan lain, designer/FE lead meninjau frame/route/state/komponen dan menguji prototipe bersama calon pengguna, lalu mencatat keputusan, tanggal, temuan dan persetujuan eksplisit di [delivery-gates.md](../delivery-gates.md). Jika perubahan kebijakan diperlukan, perbarui PRD/app-flow/TRD/fixture/registry/handoff dan Figma secara konsisten, lalu verifikasi ulang bagian terdampak. **Tidak ada approval dicatat di sini; berhenti pada Stage 01.**
