# UX-13 · Inventaris sistem desain (Subagent 01)

**Status:** audit desain Stage 01, 27 November 2026 · **DRAFT / PENDING REVIEW**. Gate G1 tetap **Pending**; dokumen ini bukan persetujuan produk, bukti implementasi, atau pengujian aksesibilitas. Lingkup perubahan Figma hanya `00 Foundations & Components` (`0:1`) dalam file [Ritel POS — UI/UX](https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel%20POS%20%E2%80%94%20UI%2FUX). `01 Platform Admin` (`2:2`) dan `02 Staff Admin` (`2:3`) ditinjau baca-saja. Inventaris ini menyandingkan inspeksi live dengan [DESIGN.md](DESIGN.md), [screen-registry.md](screen-registry.md), fixture, dan handoff; angka historis tidak otomatis menjadi hasil audit live.

## 1. Bukti dan metode

| Jenis | Bukti yang diperoleh | Batas penafsiran |
|---|---|---|
| Pencarian komponen | `figma_search_components` dipanggil di awal sesi; 163 hasil, 25 pertama termasuk `Button` `2:361`, `PlatformSideNav` `2:754`, `WorkspaceSideNav` `3:5908`. | Indeks pencarian, bukan pengujian semua instance. |
| Struktur live | `figma_execute` membaca daftar halaman/section serta anak-anak `Astryx Controls — Feedback & States` (`6:16222`); parent dari node teks yang diubah diperiksa sampai page `0:1`. | Tidak semua varian atau layar dibaca rekursif. |
| Variabel live | `figma_get_variables` ringkas: **76 variabel, 2 koleksi** — `Primitives` 50 (`Value`), `Semantic` 26 (`Light`); menurut tipe **57 COLOR / 19 FLOAT**. | Mode gelap tidak ada pada koleksi yang terbaca; tidak membuktikan coverage binding tiap layar. |
| Screenshot live | Capture berhasil untuk section `2:1121`, `2:1243`, `2:312`, `2:393`, `6:16222`, `6:16357`, `6:16699`, `17:26405`, `29:69778`, serta beberapa layar representatif yang dirinci pada [temuan visual](ux13-visual-findings.md). | Screenshot tertentu berhasil diekspor, tetapi tidak menyetarakan semua frame dengan QA mendalam. Capture susulan beberapa frame timeout; bridge kemudian melaporkan `EXECUTE_CODE` sibuk. |
| Bukti historis | Handoff UX-00..12 dan [refinement platform](handoff-platform-refinement.md) memuat mapping, QA sebelumnya, dan screenshot tersimpan di `assets/platform-refinement/after/`. | Diberi label **terdokumentasi**, bukan hasil verifikasi ulang UX-13. |

## 2. Arsitektur fondasi

| Kelompok | Node induk | Isi / fungsi | Status bukti |
|---|---|---|---|
| Warna dan token | `2:1121` | Palet primitives dan semantic warna; token `color/accent` `#3455EB`, hover `#2845CE`, canvas `#F6F7F9`, surface `#FFFFFF`, text primary `#171A20`, text secondary `#5B6472`, border `#DDE1E7`; status success/warning/error/info. | Section + variabel teramati live; nilai hex dari DESIGN/fixture, bukan pembacaan ulang setiap value. |
| Tipografi, spasi, radius, ikonografi | `2:1243` | Figtree untuk UI, IBM Plex Mono untuk angka/kode; 11 text styles (`Display/Hero`, `Heading/H1–H4`, `Body/Customer`, `Body/Base`, `Body/Label`, `Body/Supporting`, `Body/Supporting-Medium`, `Code/Mono`); empat effect styles (`Elevation/Low|Med|High`, `Focus/Ring`) menurut handoff. | Section teramati live; daftar style/efek dari handoff, belum diaudit per properti live. |
| Surface & shell | `2:1398`, `2:507`, `3:5093` | Panduan surface; master shell Platform & Workspace, navigasi desktop dan adaptasi mobile. | Section live; rincian master dari handoff. |
| Entry autentikasi | `2:1424` | `UI-AU-02` desktop `2:1425` dan mobile `2:1455`, terpisah dari halaman belanja. | Struktur section live; route dan ukuran dari handoff. |
| Ikon | `2:98` | **106** child icon RAUT Tipis pada struktur live; grid 24×24, stroke 1,5px menurut handoff. | Hitungan child live; lisensi distribusi/komersial **belum terverifikasi**. |
| Tombol & badge | `2:312` | `Button` `2:361` (24 varian menurut handoff: Primary/Secondary/Ghost/Destructive × md/lg × Default/Hover/Disabled); `Badge` `2:392` (12 varian). | Section live; varian dari handoff, belum diperiksa satu per satu. |
| Form, navigasi, data | `2:393` | `TextInput` `2:414`, `SelectField` `2:433`, `FilterChip` `2:442`, `TabItem` `2:466`, `Banner` `2:491`, `EmptyState` `2:499`, ditambah `Switch` `3:5092` pada kelompok terkait. | Section live; node mapping dari handoff. |
| Feedback & state | `6:16222` | `Avatar` `6:16234` (3), `Toast` `6:16275` (4), `Tooltip` `6:16278`, `ProgressIndicator` `6:16293` (2), `Skeleton` `6:16302`, `ValidationMessage` `6:16321`, `FormField` `6:16344`, `ErrorState` `6:16356`. | Anak awal (`Avatar`, `Toast`, `Tooltip`, `ProgressIndicator`) dibaca live; sisanya mapping handoff. |
| Header & data patterns | `6:16357` | `Breadcrumb` `6:16373`, `PageHeader` `6:16409`, `GlobalHeader` `6:16544`, `Pagination` `6:16566`, `Tabs` `6:16593`, `DataTable` `6:16611`. | Section ter-capture live; node mapping dari handoff. |
| Overlay & shell | `6:16699` | Workspace `CommandPalette` `6:16797`, `OrganizationSwitcher` `6:16829`, `StoreSwitcher` `6:16852`, `NotificationPopover` `6:16878`, `AccountMenu` `6:16898`; Platform overlays terisolasi `29:73885`, `29:74020`, `29:74079`; `Dialog` `6:16913`, `Drawer` `6:16928`. | Section ter-capture live; mapping dari handoff. |
| POS/inventory primitives | `17:26405` | `NumberStepper` `17:26425` (`32/44px`) dan `ProductThumb` `17:26434` (`44/88px`) menurut handoff. | Section ter-capture live; ukuran dari handoff. |
| Customer/mobile | `29:69778` | `CustomerDesktopHeader` `29:69779`, `CustomerMobileTopBar` `29:69816`, `CustomerBottomNav` `29:69983`, `ChatComposer` `29:69996`, `StickyCartBar` `29:69997`, `CustomerProductCard` `29:70032`, `AuthBrandHeader` `29:70045`. | Section ter-capture live; mapping/ukuran dari [fixture UX-10..12](fixture-ux10-ux12.md). |

**Perbedaan dokumentasi ditutup terbatas:** [DESIGN.md §4](DESIGN.md) sebelumnya menamai varian `Toast` terakhir `Danger`, sedangkan master live `6:16275` memiliki `Status=Error` (`6:16274`). Koordinator menyelaraskan DESIGN.md menjadi `Error`; master/instance tidak diubah. Dokumen awal UX-00 juga pernah menyebut 97 ikon, tetapi struktur live kini 106, selaras dengan handoff refinement.

## 3. Pemetaan penggunaan lintas surface

- **Platform** (`2:2`): `PlatformSideNav` `2:754` (13 varian termasuk collapsed), `GlobalHeader Shell=Platform` dan overlay Platform yang tidak membawa data operasional gerai; `PlatformMobileTopBar` `29:74098` dan `PlatformMobileBottomNav` `29:74179`. Referensi layar: `UI-PL-01` desktop `2:1486` dan mobile `29:85546`. Visual platform baca-saja.
- **Staf/back office** (`2:3`, UX-02/03/06–09): `WorkspaceSideNav` `3:5908` (12 varian termasuk collapsed), `GlobalHeader Shell=Workspace`, tabel/filter/form/status. Tabel harus memisahkan stok fisik, reservasi, tersedia, dan non-layak; harga beli hanya untuk grant terpisah. Semua layar staf baca-saja pada audit ini.
- **POS dan fulfillment** (`2:3`, UX-04/05): workstation custom dengan total dan shift kontekstual, bukan sekadar reskin tabel admin. Contoh `UI-POS-02` desktop `19:27776`, mobile `19:36504`, antrean `UI-OR-01` `19:26558`. Aksi finansial memerlukan status hasil eksplisit, tidak hanya toast.
- **Pelanggan/auth/mobile** (`2:3`, UX-10..12): shell customer dan master `29:69778`, keranjang bersama chat/katalog, stok tersedia publik saja, CTA tunai saat ambil. Contoh `UI-CU` `29:71851`, layar auth `29:74283`, mobile `29:77575` sesuai mapping handoff/fixture; identitas node perlu dibaca ulang sebelum tindakan apa pun.

Pemisahan pattern Astryx back office vs custom POS/customer mengikuti [DESIGN.md §§1–4](DESIGN.md). `Light` satu-satunya mode variabel live; **dark mode bukan deliverable yang terverifikasi**. Beberapa warna semantic didokumentasikan, tetapi cakupan binding, kontras pada semua komposisi/scrim, serta perilaku saat zoom 200% belum dibuktikan.

## 4. Perubahan master yang benar-benar dilakukan

Hanya dua teks contoh di master `Toast / Status=Success` (`6:16254`, anak `6:16249`) pada page `0:1`:

| Node | Sebelum | Sesudah | Alasan |
|---|---|---|---|
| Judul `6:16250` | `Opname OPN-2026-019 Disetujui` | `Draf gerai tersimpan` | Contoh opname lama menyiratkan approval/posting stok, padahal [app-flow F05](../00-product/app-flow.md) mensyaratkan review konflik dan [fixture UX-07..09](fixture-ux07-ux09.md) memisahkan draft dari posting. |
| Isi `6:16251` | `Stok tersedia diperbarui menjadi 95 sak.` | `Perubahan belum diterbitkan ke pelanggan.` | Success non-finansial tidak mengklaim mutasi stok. |

Sebelum edit, `figma_find_usages` mengembalikan satu instance `Toast` `6:18986` di `02 Staff Admin` (`UI-AD-01`) yang sudah meng-override copy menjadi `Opname memerlukan hitung ulang` / `Saldo berubah. Periksa kembali hitungan.` Parent kedua teks master ditelusuri ke `6:16254` → `6:16275` → `6:16222` → `0:1`. Upaya pertama berhenti tanpa edit karena asumsi parent langsung tidak tepat; upaya kedua berhasil setelah validasi parent dua tingkat dan memuat Figtree Medium/Regular. **Screenshot sesudah edit** `6:16254` pada scale 2 berhasil ditangkap; section `6:16222` juga ditangkap kembali. Query teks instance pasca-edit tetap menunjukkan kedua override tadi. Ini memverifikasi copy master dan instance tersebut, **bukan** regresi seluruh instance/halaman. Tidak ada page lain yang sengaja dimutasi.

## 5. Keputusan dan batas handoff

1. Tidak mengubah tokens global, navigasi, shell, warna, atau master POS/customer karena dampak luas ke banyak instance tanpa pemeriksaan regresi yang cukup. Temuan lintas modul masuk [ux13-visual-findings.md](ux13-visual-findings.md) untuk pemiliknya.
2. Hak pakai komersial RAUT dan hak/lisensi foto produk berbasis image hash perlu bukti sumber/izin sebelum release; keberadaan gambar di Figma bukan lisensi.
3. Ukuran target sentuh, focus order, screen reader, zoom/reflow, keyboard mobile, dan kontras status pada semua keadaan harus diuji terpisah; screenshot statis tidak membuktikannya.
4. Bridge Desktop sempat menerima capture tetapi kemudian timeout pada batch screenshot susulan, dan `figma_get_status(probe:true)` menyatakan plugin masih sibuk `EXECUTE_CODE`. Tidak ada klaim audit komprehensif atau approval G1. Review lanjut ketika bridge responsif; jangan antrekan edit baru saat skrip lama masih berjalan.
