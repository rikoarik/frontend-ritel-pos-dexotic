# UX-13B — Verifikasi aksesibilitas desain dan kesiapan handoff

**27 November 2026 · Stage 01 saja · DRAFT / G0–G1 Pending.** Laporan auditor ini mendahului keputusan slug pengguna UX-13B; status terkini di [product-decision-log.md](product-decision-log.md). Audit baca-saja oleh Subagent 03; tidak mengubah Figma, dokumen bersama, frontend, atau backend. File desain: [Ritel POS — UI/UX](https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel-POS-UI-UX). Ini pemeriksaan bukti desain/handoff, **bukan** sertifikasi WCAG, hasil uji perangkat atau izin legal distribusi. [Delivery gates](../delivery-gates.md) tetap otoritatif.

## Addendum pengukuran live (27 November 2026, 19:00–19:46 WIB)

Sesi koordinator kemudian tersambung ke Desktop Bridge (websocket, port fallback 9226, file `e7EEYLU4Z3V6CxIwEXPoXw`) dan mengukur langsung halaman `2:3`, sehingga batas "tidak ada pengukuran live" di §Metode **tidak berlaku lagi**. Hasilnya:

| Pemeriksaan | Hasil aktual | Batas |
|---|---|---|
| Kontras teks | 13.468 text node visible dipindai dari fill teks dan fill solid ancestor terdekat. **53** pasangan terhitung di bawah 4,5:1: `#919191` pada `#EDF0F5` (51, 2,76:1) dan `#808080` pada `#EDF0F5` (2, 3,48:1) di 29 layar. **Tidak ada klasifikasi disabled/aktif per instance.** | Fill ancestor belum tentu latar efektif; tidak mengukur layer tumpang-tindih, foto/gradien (221 paint non-solid), scrim, focus ring, atau hover |
| Perbaikan kontras | 9 text node diperbaiki: nilai select putih-di-putih → `#171A20`; label tombol kirim keyboard → putih; tautan "Masuk Staf" `CU-01` desktop+mobile → `#5B6472`; lima teks `#919191` pada latar putih/`#F6F7F9` → `#5B6472` | Perbaikan terbatas pada teks aktif yang gagal ambang |
| Area target | 2.664 node ber-reaction: **49** mobile di bawah 44 px, **63** desktop di bawah 24 px; terkecil `Icon/close` **18×18** yang membawa reaction sendiri | Wrapper visual bisa lebih besar; hit box runtime ditentukan CSS, bukan Figma |
| Label ikon | **29** nama node ikon-only ber-reaction tanpa anak teks (`Icon/menu`, `RailItem-1..9`, `SidebarToggle`, `MobBell`, dll.) | Nama aksesibel final milik implementasi |
| Status tanpa warna | 525 frame bernama status/badge/chip/dot; **35** tanpa teks internal, seluruhnya titik/ikon dekoratif yang berdampingan dengan label status tekstual di baris yang sama | Pengumuman status oleh screen reader belum diuji |
| Binding token | 22.308 solid paint visible, **22.184 (99,4%)** terikat variabel; 221 paint non-solid | Tidak memeriksa peran semantik tiap binding; hanya mode Light |
| Slug | 16 text node `/s/sembako-barat`, 0 sisa alias | Redirect/alias belum ada |

**Masih belum terukur dan tetap terbuka:** urutan fokus/Tab, focus trap, urutan baca screen reader, hubungan label–input–hint–error, 200% zoom/reflow, safe area/keyboard nyata, reduced motion, foto fallback, printer/struk, dan seluruh lisensi aset. Uji itu milik Stage 02 setelah G1.

## Metode dan tingkat bukti

- **Figma live pada sesi ini: tidak tersedia.** Sesuai aturan komponen, `figma_search_components({query:'Button',limit:3})` dipanggil pertama sebelum inspeksi Figma lain; panggilan gagal karena Desktop Bridge tidak tersambung ke `ws://localhost:9226`. Tidak mengulang query lebar/capture saat bridge auditor lain sibuk. Karena itu **tidak ada warna, dimensi hit area, instance, binding, atau reaksi yang saya ukur langsung dari Figma live** pada sesi auditor ini; addendum di atas mencatat pengukuran live terpisah oleh koordinator. ID node di bawah berasal dari handoff dan audit sebelumnya, bukan validasi ulang sesi ini.
- **Bukti desain terdokumentasi:** [inventaris sistem](design-system-inventory.md), [temuan visual](ux13-visual-findings.md), [temuan responsif](ux13-responsive-findings.md), [DESIGN](DESIGN.md), handoff modul, dan [spesifikasi interaksi](interaction-specification.md). Audit lain mencatat pencarian 163 komponen, 76 variabel dalam dua koleksi (Primitives 50, Semantic 26, hanya mode Light), dan sampel capture lintas surface. Hitungan itu bukan audit seluruh instance atau ikatan variabel.
- **Sampel piksel lokal langsung:** PNG historis [Platform mobile 390×844](assets/platform-refinement/after/ui-pl-01-mobile.png) berhasil dibaca; piksel latar `(0,300)` = `#F6F7F9`, dalam kartu `(100,170)` = `#FFFFFF`, dalam CTA `(300,90)` = `#3455EB`, batas bawah `(340,780)` = `#DDE1E7`. Ini **screenshot refinement terdahulu**, bukan sampling warna Figma live UX-13; tidak membuktikan seluruh layar atau state terkini. Saya tidak memakai anti-alias piksel teks sebagai pengganti properti warna teks.
- Rasio di bawah dihitung dari pasangan hex **terdokumentasi** dengan luminansi relatif sRGB linear dan `(L_terang+0,05)/(L_gelap+0,05)`; tiga warna latar/CTA yang disebut di atas juga cocok dengan titik sampel PNG historis. Tidak mengukur blending scrim/transparansi, teks di atas foto, hover/focus pada semua frame, atau warna token live per node.

## Kontras: pasangan representatif, bukan pass per layar

| Pasangan dokumentasi | Rasio hitung | Makna terbatas / yang belum diperiksa |
|---|---:|---|
| Teks utama `#171A20` / putih `#FFFFFF` | 17,43:1 | Memadai secara matematis untuk teks normal **jika** pasangan ini benar dipakai di permukaan tersebut. |
| Teks sekunder `#5B6472` / putih; / canvas `#F6F7F9` | 5,98:1; 5,58:1 | Melampaui acuan 4,5:1 untuk teks normal pada pasangan opak tersebut; supporting text pada foto/scrim belum diketahui. |
| Putih / aksi `#3455EB`; / hover `#2845CE` | 5,76:1; 7,41:1 | Label tombol kandidat; focus outline, disabled, dan tombol ghost belum terukur. |
| Sukses `#166534` / `#DCFCE7`; peringatan `#92400E` / `#FEF3C7` | 6,49:1; 6,37:1 | Label status pada latar muted kandidat, bukan seluruh badge nyata. |
| Error `#B91C1C` / `#FEE2E2`; info `#1D4ED8` / `#DBEAFE` | 5,30:1; 5,49:1 | Pesan status kandidat; ukuran/weight aktual dan komposisi tiap permukaan belum diperiksa. |
| `#919191` disabled / putih; border `#DDE1E7` / putih | 3,15:1; 1,31:1 | Disabled bukan teks aktif yang otomatis tunduk ambang normal. Border 1,31:1 **berisiko** bila satu-satunya batas kontrol bermakna; border dekoratif tidak sama dengan kontrol wajib dibedakan. |

**Per surface (sampel, bukan generalisasi):** Platform mobile memiliki titik sampel PNG dan metadata frame `29:85546`/`6:19485`; back-office staf memakai shell/tabel pada dokumentasi `3:5908`/`19:33357`, tetapi tidak ada pengukuran lokal piksel teks selnya; POS desktop/mobile `19:27776`/`19:36504` memakai cart/total dan badge, tetapi saya tidak mendapat capture live atau sampel teks pada state pembayaran; customer katalog/chat `29:74428`/`29:74283` memuat foto, scrim dan sticky bar sehingga pasangan token opak **tidak** cukup untuk menyimpulkan kontras pada foto/overlay; auth `29:70110`/`29:70158` dan recovery `29:76103` memerlukan pemeriksaan label/error/focus tersendiri. Sampel audit visual sebelumnya ada di [ux13-visual-findings.md](ux13-visual-findings.md) §Cakupan bukti; tidak dihitung ulang sebagai hasil audit saya. Tidak ada Dark mode dalam koleksi semantic yang dilaporkan; jangan menyatakan parity dark-mode.

## Pemeriksaan perilaku aksesibel dan batasnya

| Concern | Bukti rancangan yang dapat ditunjuk | Risiko / cek berikutnya |
|---|---|---|
| Target sentuh | [Handoff UX-12](handoff-ux12.md) §1 mengklaim kontrol utama ≥44px, tetapi secara eksplisit mencatat `CustomerProductCard Size=Mobile` `29:70014` tombol **visual 36px**. [Temuan responsif](ux13-responsive-findings.md) mencatat `MobileMenuButton` **20×40px**, `MobileAccountButton` **32×32px** pada `6:19485`; `NumberStepper` md 32px vs lg 44px di [DESIGN](DESIGN.md). | Klaim umum ≥44px tidak membuktikan hit box setiap kontrol. Perbesar hit area tombol `+ Tambah`, ukur target sebenarnya dan jarak antar-target pada mobile/platform/POS; patokan desain web 44×44 CSS px untuk kontrol utama, validasi pengecualian/spacing menurut konteks. 32px visual dapat sah bila hit box membesar; Figma visual tidak membuktikannya. |
| Fokus, keyboard, dialog/sheet | [Spesifikasi interaksi](interaction-specification.md) meminta fokus terlihat, entry/return focus, Escape, keluar dari dirty draft, alternatif selain swipe, dan label/status tombol ikon. [DESIGN](DESIGN.md) menyebut `Focus/Ring`. | Tidak ada bukti traversal Tab/Shift+Tab, urutan fokus, focus trap, fokus tidak tertutup sticky bar/sheet, shortcut POS, atau fokus setelah error/route. Jalankan walkthrough keyboard pada Platform, staf, POS, customer, auth, modal/drawer; catat node/route dan hasil. |
| Urutan baca dan label | Struktur shell terpisah, label status eksplisit, `FormField`/`ValidationMessage`, ikon dekoratif disembunyikan menurut kontrak; [permission matrix](permission-matrix.md) membatasi data per peran. | Figma layer order tidak otomatis DOM/accessibility tree order. Periksa heading, urutan informasi tabel/kartu 768/390, nama kontrol ikon, hubungan label–input–hint–error, status `expanded/selected/disabled`, pesan hidup untuk loading/status finansial, dan fokus error summary. Screen reader belum dicoba. |
| Status tanpa warna | `Siap Diambil`, `Belum Lunas`, `Stok habis`, `Draf gerai tersimpan`, dan `Cek Status Pesanan` adalah contoh copy dalam [UX-12](handoff-ux12.md), [DESIGN](DESIGN.md), [temuan visual](ux13-visual-findings.md); P0 batas draf vs posting dibahas dalam audit. | Katalog stok dan pesanan punya label tekstual pada contoh; perlu cek **tiap** badge/state (terutama warning, selected, indikator progress, error form dan hasil pembayaran tidak pasti) agar warna/ikon tidak menjadi satu-satunya sinyal. Toast saja tidak memadai untuk hasil transaksi persisten. |
| Responsif/reflow | [Spesifikasi responsif](responsive-specification.md) memetakan contoh 1440/1280/1024/768/430/390/360; chat keyboard menyembunyikan bottom nav; katalog 390 menumpuk cart bar di atas nav dan 768 memakai drawer 400px. | Frame statis bukan uji interpolasi CSS, 200% zoom/teks, landscape, safe area, keyboard virtual, content overflow atau sticky occlusion. Uji 320 bila perangkat target, 360/390/430/768/1024/1280/1440 plus 820/1100; teks/nominal panjang, error banyak baris, focus dan scroll terakhir. Pada split customer 1024, 684+340 mengisi seluruh lebar nominal: pastikan padding, batas minimum, dan konten riil tidak overflow. |
| Motion dan foto | Spec menyebut skeleton, transisi, 8 SKU dan fallback `ProductThumb`. | Belum diuji reduced motion, keterangan alternatif foto produk/meaningful icons, kegagalan gambar, maupun informasi status yang diumumkan nonvisual. |

## Inventaris aset, komponen, dan hak

| Aset/pola | Status bukti dan tindakan sebelum distribusi |
|---|---|
| **RAUT Tipis** | Struktur live 106 child ikon di `2:98` dilaporkan [inventaris sistem](design-system-inventory.md); upstream [README RAUT](https://github.com/rikoarik/raut-icon-pack#readme) yang dibaca 27 Nov menyatakan publikasi tidak memberikan lisensi open source/proyek. **Hak komersial, modifikasi, redistribusi: belum terbukti**. Minta izin tertulis yang sesuai atau petakan pengganti berlisensi dan audit ulang seluruh instance, semantik serta nama aksesibel. Bukan kesimpulan hukum bahwa penggunaan desain saat ini melanggar. |
| **Foto katalog** | [Inventaris aset](asset-inventory.md) dan [fixture](fixture-ux10-ux12.md) menyebut 8 `imageHash` SKU serta dua hash galeri tambahan untuk Beras. `imageHash` bukan sumber berkas, izin atau metadata alt. **Pemilik, asal, resolusi, hak komersial, atribusi dan modifikasi per foto belum terverifikasi**. Kumpulkan manifest dan salinan izin sebelum ekspor/distribusi; fallback netral bila gagal dimuat. |
| **Figtree dan IBM Plex Mono** | [OFL Figtree di Google Fonts](https://github.com/google/fonts/blob/main/ofl/figtree/OFL.txt) dan [OFL IBM Plex Mono di Google Fonts](https://github.com/google/fonts/blob/main/ofl/ibmplexmono/OFL.txt) dibaca langsung 27 Nov: masing-masing SIL OFL 1.1 mengizinkan bundling/embedding/redistribusi **dengan syarat lisensi/copyright ikut salinan dan aturan nama modifikasi**. Ini bukti lisensi upstream pada URL tersebut, **bukan verifikasi bahwa file font aktual Figma atau bundel aplikasi berasal dari distribusi/versi yang sama**, dan bukan legal sign-off. Kunci sumber/versi font, simpan notice/berkas lisensi, fallback dan cek embedding dalam artefak FE kelak. |
| **Astryx** | Nama pola dan direktori template dikaitkan di [frontend handoff](frontend-handoff.md), bukan bukti setiap frame adalah instance Astryx atau izin paket runtime telah diperiksa. Periksa dependensi/lisensi/versi nyata saat Stage 02 **setelah G1**; jangan mengimpor halaman demo mentah. |
| **Brand/struk** | Ritel POS label proyek; logo final belum diputuskan. Nomor struk/kode pickup konten data bukan aset logo. Tidak ada file aplikasi siap dikirim dalam `01-ui-ux/assets/` selain screenshot review Platform. |

**Pemetaan komponen dan binding:** master kandidat `Button` `2:361`, `Badge` `2:392`, `TextInput` `2:414`, `DataTable` `6:16611`, `GlobalHeader` `6:16544`, `PlatformSideNav` `2:754`, `WorkspaceSideNav` `3:5908`, `NumberStepper` `17:26425`, `ProductThumb` `17:26434`, customer `29:69778` dan anaknya tercatat di [inventaris sistem](design-system-inventory.md). Surface Platform memakai shell Platform, staf memakai Workspace, POS/customer custom (bukan mengubah semua menjadi shell Astryx). Variabel live yang **dilaporkan auditor lain** 76/2 koleksi dan token status tidak membuktikan tiap fill/text/stroke terikat; sebagian daftar varian/ukuran bersumber dari handoff lama. Periksa `boundVariables`/styles, local overrides, instance detach, properti fokus/error/disabled dan token yang hardcoded secara **terarah** per master + satu instance per surface setelah bridge pulih; catat override yang disengaja. `Light` saja teramati, bukan sistem dark mode selesai.

## Kelengkapan 15 artefak UX-13 dan konsistensi

Pemeriksaan filesystem 27 Nov: **15/15 ada**, tautan relatif Markdown di dalam kelima belas file yang ditunjuk (**122 tautan lokal**) **0 path hilang** berdasarkan pemeriksaan eksistensi target; ini tidak memeriksa anchor Markdown, URL eksternal, node Figma, ataupun isi target secara otomatis. Daftar eksplisit:

1. [handoff-ux13.md](handoff-ux13.md)
2. [final-design-audit.md](final-design-audit.md)
3. [final-design-review-checklist.md](final-design-review-checklist.md)
4. [design-system-inventory.md](design-system-inventory.md)
5. [ux13-visual-findings.md](ux13-visual-findings.md)
6. [ux13-functional-findings.md](ux13-functional-findings.md)
7. [permission-matrix.md](permission-matrix.md)
8. [responsive-specification.md](responsive-specification.md)
9. [ux13-responsive-findings.md](ux13-responsive-findings.md)
10. [screen-route-map.md](screen-route-map.md)
11. [interaction-specification.md](interaction-specification.md)
12. [frontend-handoff.md](frontend-handoff.md)
13. [asset-inventory.md](asset-inventory.md)
14. [product-decision-log.md](product-decision-log.md)
15. [unresolved-issues.md](unresolved-issues.md)

**Rekonsiliasi/kontradiksi yang harus disadari reviewer:**

1. **Slug Barat diterapkan setelah laporan auditor ini:** pengguna memilih `/s/sembako-barat` kanonik dan `/s/harapan-barat` alias lama; lihat [decision log PD-05](product-decision-log.md). Kanvas sudah diselaraskan (16 node kanonik, 0 alias) pada 27 Nov 2026; uji akses pesanan lama tetap pending karena aplikasi belum ada.
2. **Klaim 44px vs 36px:** `handoff-ux12.md` menyebut semua interaksi utama ≥44px namun mengakui visual `+ Tambah` 36px; `DESIGN.md` §8 mengatakan menjaga ≥44px. Pengukuran live menemukan 49 node mobile ber-reaction <44 px dan 63 desktop <24 px, sehingga klaim "semua ≥44px" **tidak berlaku untuk tap area prototipe**; perlu perbesar node target atau pindahkan reaction ke wrapper.
3. **Bukti screenshot/kontras:** [final audit](final-design-audit.md) menyebut screenshot sampel; [checklist](final-design-review-checklist.md) menyatakan pengukuran kontras belum dilakukan. Rasio token matematika di [visual findings](ux13-visual-findings.md) dan laporan ini **bukan** audit kontras aktual per layar. Pemindaian live kemudian mengevaluasi 13.468 text node (53 pasangan di bawah 4,5:1, status tiap instance belum pasti) — lihat addendum di atas; itu tetap bukan sertifikasi WCAG.
4. **Hitungan dan status historis:** `DESIGN.md` §6 mencantumkan 55 frame Platform dan `handoff-ux10-ux12-integration.md` mencatat 267 frame sebagai snapshot; final audit tidak menganggapnya inventaris fresh setelah refinement. Pernyataan ‘UX-13 belum dimulai’ dalam handoff integrasi lama historis. `Toast Status=Error` sudah diselaraskan dari `Danger` pada dokumentasi; jangan cari varian lama.
5. **Scope delivery:** daftar 25 di functional findings adalah **kandidat**, bukan 25 walkthrough pass; T01–T35 NOT RUN. Versi bernama Figma kini **tersimpan** (ID `2426524096617630286`, 27 Nov 2026 19:46 WIB), tetapi entrinya belum dikonfirmasi di UI karena REST `401 Invalid token`. Approval G0/G1 belum diberikan dan dokumen ini tidak membuka Stage 02.

## Tindak lanjut terarah sebelum G1 / sebelum produksi

1. ~~Pulihkan Desktop Bridge lalu baca node representatif~~ **Sudah dilakukan 27 Nov 2026**: kontras, area target, label, binding dan status diukur pada halaman `2:3` (lihat addendum). Sisa: ukur juga halaman `2:2`/`0:1`, teks di atas foto/gradien, scrim, focus ring, dan kontrol yang wrappernya lebih besar dari node ber-reaction.
2. Designer + FE lead memetakan komponen ke penggunaan/varian/override dan memeriksa binding token per surface; perbaiki ukuran target secara eksplisit serta label status dan ikon — termasuk mengklasifikasi 53 pasangan kontras per instance/latar efektif dan membenahi 112 node target di bawah minimum. Lakukan walkthrough desain dengan pengguna pilot, bukan hanya klik reaksi yang tersedia.
3. Saat Stage 02 diotorisasi, uji keyboard/focus/reading order dengan screen reader dan browser, 200% zoom/reflow, mobile keyboard/safe area/orientasi, target hit area, foto fallback, reduced motion dan pesan error; dokumentasikan browser/perangkat/frame/route, hasil pass/fail dan perbaikan. Uji backend/izin/settlement kelak bukan bagian audit ini.
4. Pemilik aset menyelesaikan izin RAUT atau pengganti, manifest hak tiap foto, asal/versi font aktual dan notice OFL; product owner/designer/FE lead menerapkan keputusan slug pada Figma (**sudah**, 16 node kanonik), memutuskan kebijakan lainnya, mengonfirmasi versi bernama `Ritel POS — Design Release Candidate 1.0` (ID `2426524096617630286`) di UI Figma, serta menandatangani G1 sendiri di [delivery-gates.md](../delivery-gates.md).
