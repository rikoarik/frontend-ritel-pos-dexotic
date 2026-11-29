# UX-13B — Verifikasi integritas Figma & prototipe

**27 November 2026 · Stage 01 · G1 Pending.** Dokumen ini mencatat **dua fase** sesi UX-13B: (A) fase koneksi gagal pukul 18:29 WIB yang dipertahankan sebagai catatan historis, dan (B) fase tersambung pukul 19:0x–19:46 WIB yang menghasilkan semua angka di bawah. Fase B **menggantikan** status "terblokir"; angka pada fase A tidak boleh dipakai lagi sebagai status terkini.

## A. Fase koneksi gagal (18:29 WIB) — historis

| Langkah | Hasil saat itu |
|---|---|
| `figma_search_components({limit:5})` | Gagal: `Cannot connect to Figma Desktop`. 0 komponen terbaca. |
| `figma_get_status({probe:true})` | Server aktif pada fallback `9226` (9223–9225 dipakai instance lain); transport `none`; `No active file connected`. |
| `figma_reconnect()` | Gagal. |
| REST `figma_get_file_data` | `403 Invalid token`. |

Konsekuensi saat itu: 0 node, 0 reaction, 0 journey, 0 perbaikan. Fase itu **tidak** membuktikan prototipe rusak maupun lolos.

## B. Fase tersambung (19:00–19:46 WIB) — hasil aktual

### B.1 Identitas file

| Item | Nilai terverifikasi |
|---|---|
| `figma.fileKey` | `e7EEYLU4Z3V6CxIwEXPoXw` |
| `figma.root.name` | `Ritel POS — UI/UX` |
| Transport | `websocket`, port fallback **9226**, latensi 5–19 ms |
| Halaman | `0:1` Foundations & Components (941 text node), `2:2` Platform Admin (3.319), `2:3` Staff Admin (13.654) |
| Flow starting point | 26 total: 3 pada `2:2`, 23 pada `2:3`; seluruhnya me-resolve |

Catatan teknis: `figma.getNodeById` gagal di bawah `documentAccess: dynamic-page` — gunakan `getNodeByIdAsync`. `setReactionsAsync` menolak bentuk `action` tunggal; skema yang berlaku memakai `actions: [...]` dengan `trigger`, `destinationId`, `navigation`, `transition`, `resetVideoPosition`, `resetScrollPosition`. `figma_execute` memerlukan `timeout: 60000` untuk `loadAllPagesAsync`.

### B.2 Sync slug kanonik

Keputusan PD-05/O-B (`/s/sembako-barat` kanonik, `/s/harapan-barat` alias lama) diterapkan pada kanvas:

| Halaman | Text node memuat `/s/sembako-barat` | Masih memuat `harapan-barat` |
|---|---:|---:|
| `0:1` Foundations & Components | 1 | 0 |
| `2:2` Platform Admin | 9 | 0 |
| `2:3` Staff Admin | 6 | 0 |
| **Total** | **16** | **0** |

Node yang diubah antara lain `6:16847` (172×18 di parent 172 clip), `29:81024`, `29:83004`, `29:83194`, `29:83384`, `29:83574` (PL-01), `2:2279`, `29:79802`, `2:3586`, `2:4720` (PL-04/PL-06), `5:8065` (AD-01, 199 px dalam parent 240), `5:8712` (AD-09). Node `2:3` seperti `29:74053`, `29:74066`, `29:75727`, `29:75787` sudah memakai slug kanonik. Edit hanya berhasil setelah `figma.loadFontAsync` untuk setiap segmen bergaya (`Figtree Regular`, `IBM Plex Mono Regular`); tanpa itu Figma menolak dengan `Cannot write to node with unloaded font`. Tidak ada overflow setelah resize.

Alias tidak dihapus dari produk — ia tetap hidup di lapisan rute/redirect, bukan di teks desain.

### B.3 Integritas reaction dan journey

| Metrik | Nilai |
|---|---:|
| Reaction total | 3.691 |
| Action total | 3.691 |
| Destination `NODE` rusak | **0** |
| Action `URL` / tipe lain | 0 / 0 |
| Edge antar-layar unik | 1.642 |
| Layar tanpa outgoing reaction | 0 |
| Hop journey diperiksa (F01–F08) | 74 |
| Hop lolos | **74** |
| Hop gagal | **0** |

Sebelum perbaikan: 83 dari 100 hop awal cocok, 17 tidak cocok; analisis inbound menutup 9 di antaranya sebagai hop yang memang tidak ada di alur (mis. `CU-16` dijangkau dari `CU-13/CU-17/CU-22`, bukan dari `CU-15`), dan 8 sisanya adalah defect nyata yang diperbaiki (lihat §B.4).

### B.4 Defect prototipe yang diverifikasi dan diperbaiki

| Node | Layar | Sebelum | Sesudah |
|---|---|---|---|
| `29:72827` | `AU-10` tombol "Masuk ke Toko Harapan Pusat" | `29:72661` = `AU-02` login staf | `5:7504` = `AD-01` workspace |
| `29:72815` | `AU-10` `StoreOption/Unit Sembako Barat` | `29:72661` = `AU-02` | `5:7504` = `AD-01` |
| `5:8950` | `AD-03` "Undang Staf" | tanpa reaction | `5:9196` = `AD-04` |
| `5:9188` | `AD-03` "Cabut" (undangan menunggu) | tanpa reaction | `25:48262` = `ST-10` |
| `5:9475` | `AD-05` "Undang Staf" | tanpa reaction | `5:9196` = `AD-04` |
| `5:9713` | `AD-05` "Cabut" | tanpa reaction | `25:48262` = `ST-10` |
| `5:9762` | `AD-05` "Nonaktifkan" | tanpa reaction | `25:48118` = `ST-09` |
| `7:22829` | `POS-03` "Tutup Panel" | `5:7504` = `AD-01` | `19:27776` = `POS-02` |

Defect #1–#2 adalah yang paling berbahaya: memilih gerai pada layar pemilihan workspace memantulkan staf kembali ke halaman login, dan `AU-10` tidak punya edge ke `AD-01` sama sekali. Setelah perbaikan, inbound `AD-04` = {`AD-03`,`AD-05`}, `ST-09` dan `ST-10` = {`AD-05`}.

### B.5 Layar yang masih tidak terjangkau

8 layar tanpa inbound setelah perbaikan (sebelumnya 11): `AU-12`, `AU-13`, `ST-08`, `ST-14`, `SU-07`, `SU-08`, `RP-21`, `POS-03`. `AD-04`, `ST-09`, dan `ST-10` keluar dari daftar ini setelah perbaikan §B.4.

- `AU-12`, `AU-13`, `ST-08`, `ST-14`, `RP-21` adalah frame state error/guard yang **tidak punya kontrol pemicu yang sesuai maksud**; menautkannya berarti mengarang trigger. Dicatat sebagai state tak terjangkau, tidak diperbaiki.
- `SU-07` "Ajukan retur" (`25:57018`) tanpa reaction dan `SU-08` adalah panel riwayat; tidak ada sumber yang aman secara maksud. Tidak ditautkan.
- `POS-03` (`7:22647`) adalah **varian duplikat** dari `POS-02` varian "Daftar SKU Barcode & Tautkan Pelanggan / List & Drawer" (`19:28162`). Layar ini tidak perlu ditautkan; rekomendasi konsolidasi dicatat di [unresolved issues](unresolved-issues.md).

### B.6 Screenshot bukti

Diambil melalui Desktop Bridge skala 1 dan ditinjau dalam sesi: `29:72782` (`AU-10` picker), `5:8954` (`AD-03`), `19:38260` (`IN-10`), `29:74283` (`CU-02` mobile keyboard), `29:72085` (`CU-01` mobile), `2:2143` (`PL-04`), dan `5:7781` (`AD-01` store switcher). Ketujuh screenshot terlampir dalam percakapan dan tidak menunjukkan kerusakan layout yang jelas pada sampel ini. `PL-04` dan `AD-01` menampilkan `/s/sembako-barat` terbaca tanpa clipping; nilai select `IN-10` yang sebelumnya putih-di-putih kini terlihat; tombol picker/undang staf dan label tombol kirim juga terlihat. **Tujuan reaction diperiksa melalui plugin API, bukan dibuktikan oleh screenshot statis.** Berkas PNG tidak di-commit ke repo; ini **bukan** uji viewport/perangkat/responsif.

## Batas klaim

Fase B membuktikan struktur prototipe, destination, dan beberapa properti visual yang diukur via API. Fase B **tidak** membuktikan: task success pengguna, validasi input, perubahan data, otorisasi server, isolasi tenant, pricing/stock/cash, idempotency, transaksi nyata, screen reader, keyboard browser, 200% zoom, printer, atau UAT. T01–T35 tetap **NOT RUN**. Gate G0/G1 tetap Pending dan Stage 02 tidak diotorisasi.
