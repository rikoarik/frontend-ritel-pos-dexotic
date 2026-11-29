# RC 1.1 — Pemeriksaan per pasangan kontras

Diperiksa langsung pada [halaman Staff Admin `2:3`](https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel-POS-UI-UX?node-id=2-3), 27 November 2026. Pemindaian terbatas pada dua pasangan yang tercatat untuk RC 1.0 dan merekonstruksi 53 node teks di 29 layar. Warna awal `#919191` (2.76:1, 51 node) dan `#808080` (3.46:1, 2 node) terhadap fill ancestor opak `#EDF0F5`. Pemeriksaan mencakup status komponen, reaksi, duplikasi informasi, dan tumpang tindih scrim untuk kandidat perbaikan. Garis dekoratif dan batas kontrol tidak termasuk dalam 53 pasangan teks. Batas yang diperlukan untuk mengenali kontrol atau status tunduk pada pemeriksaan nonteks tersendiri. [WCAG 2.2 SC 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) · [WCAG 2.2 SC 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)

Hasil **9 fixed, 40 false positive, 4 deferred**. Nilai yang perlu dibaca pada delapan field foreground sekarang terikat ke `color/text-secondary` (`VariableID:2:82`, `#5B6472`, 5,24:1 terhadap `#EDF0F5`) melalui master `TextInput` `2:412` dan `SelectField` `2:430` serta koreksi dua override lokal `#808080`. Label hitung mundur reset memakai binding yang sama melalui override lokal; keadaan tombol tetap Disabled tanpa reaksi. Semua sembilan node diperiksa ulang untuk warna, binding, fill latar, label, state Disabled dan ketiadaan reaksi pada instance. Snapshot UI-IN-03 `19:34731`, UI-ST-02 `25:41344`, UI-ST-16 `25:58112` dan UI-AD-09 mobile `25:63937` memperlihatkan nilai yang sudah diperbaiki di layar. Empat konflik reaksi memerlukan keputusan desain atas guard dan jalur prototipe.

| No. | Node teks | Layar dan frame | Teks | Status | Bukti |
|---:|---|---|---|---|---|
| 1 | `I5:8673;2:412` | UI-AD-09 · 1440x900 `5:8520` | KSU-HPN | Fixed | Kode organisasi perlu dibaca walau terkunci. |
| 2 | `I5:10774;2:412` | UI-AD-10 · 1440x900 `5:10649` | ratna.sari@ksuharapan.id | Fixed | Alamat akun perlu dibaca walau status field Disabled. |
| 3 | `19:27988` | UI-POS-02 · 1440x900 `19:27776` | Stok Jual Habis | False positive | Tombol tambah nonaktif. Status stok juga ditampilkan pada kartu. |
| 4 | `19:28365` | UI-POS-02 · 1440x900 `19:28162` | Habis | False positive | Aksi SKU nonaktif. Baris menampilkan «Habis Jual · 2 Direservasi». |
| 5 | `19:29935` | UI-POS-04 · 1440x900 `19:29815` | Stok Jual Habis | False positive | Tombol tambah nonaktif. Kartu menampilkan status stok terpisah. |
| 6 | `19:30278` | UI-POS-05 · 1440x900 `19:30158` | Stok Jual Habis | False positive | Tombol tambah nonaktif pada latar dialog pembayaran, dengan status stok terpisah. |
| 7 | `19:32740` | UI-POS-09 · 1440x900 `19:32518` | Setujui & Proses Dana | False positive | Aksi refund tidak tersedia pada state menunggu keputusan produk. |
| 8 | `19:33056` | UI-POS-05 · 1440x900 `19:32936` | Stok Jual Habis | False positive | Aksi tambah nonaktif pada latar pemulihan pembayaran. Status stok tersedia terpisah. |
| 9 | `19:33227` | UI-POS-05 · 1440x900 `19:32936` | Bayar Ulang (Terkunci) | False positive | Bayar ulang dikunci saat hasil transaksi belum diketahui. |
| 10 | `19:35974` | UI-POS-02 · 1280x800 `19:35765` | Habis Jual | False positive | Aksi tambah nonaktif. Kartu ringkas menampilkan status stok terpisah. |
| 11 | `19:36069` | UI-POS-02 · 1280x800 `19:35765` | Bayar (Sesuaikan Stok) | False positive | CTA bayar nonaktif karena jumlah belum sesuai stok. |
| 12 | `19:36233` | UI-POS-02 · 1024x768 `19:36070` | Habis Jual | False positive | Aksi tambah nonaktif. Kartu tablet lanskap menampilkan status stok terpisah. |
| 13 | `19:36417` | UI-POS-02 · 768x1024 `19:36314` | Habis Jual | False positive | Aksi tambah nonaktif. Kartu tablet potret menampilkan status stok terpisah. |
| 14 | `19:36587` | UI-POS-02 · 390x844 `19:36504` | Habis | False positive | Aksi tambah nonaktif. Kartu ponsel menampilkan status stok terpisah. |
| 15 | `I19:27563;2:318` | UI-OR-02 · 1440x900 `19:27356` | Batalkan Pesanan (Terkunci) | False positive | Pembatalan terkunci karena pesanan selesai. |
| 16 | `I19:28927;2:324` | UI-OR-03 · 1440x900 `19:28796` | Tandai Siap Diambil | False positive | Aksi nonaktif selama checklist belum selesai. |
| 17 | `I19:29011;2:324` | UI-OR-03 · 1440x900 `19:28796` | Tandai Siap Diambil (Terkunci 1/2) | False positive | Aksi nonaktif pada checklist 1/2. |
| 18 | `I19:30974;2:324` | UI-OR-07 · 1440x900 `19:30847` | Tandai Siap Diambil | False positive | Aksi persiapan di latar dialog dan varian Disabled. |
| 19 | `I19:31037;2:324` | UI-OR-07 · 1440x900 `19:30847` | Tandai Siap Diambil (Terkunci 1/2) | False positive | Aksi persiapan di latar dialog dan checklist 1/2. |
| 20 | `I19:31211;2:324` | UI-OR-08 · 1440x900 `19:31083` | Lepas Otomatis (Terkunci) | False positive | Tidak ada aksi lepas otomatis pada state ini. |
| 21 | `I19:31497;2:318` | UI-OR-02 · 1440x900 `19:31312` | Batalkan Pesanan (Terkunci) | False positive | Pembatalan pesanan selesai tetap terkunci di layar eskalasi. |
| 22 | `I19:34421;2:324` | UI-OR-01 · 1024x768 `19:34269` | Tandai Siap Diambil | False positive | Aksi persiapan tablet nonaktif selama checklist belum selesai. |
| 23 | `I19:34679;2:324` | UI-OR-03 · 390x844 `19:34624` | Tandai Siap (1/2) | False positive | Aksi persiapan ponsel nonaktif pada checklist 1/2. |
| 24 | `I19:34893;2:412` | UI-IN-03 · 1440x900 `19:34731` | BRS-PND-5KG | Fixed | SKU produk tetap identitas operasional yang perlu dibaca. |
| 25 | `I19:34910;2:430` | UI-IN-03 · 1440x900 `19:34731` | sak (Bilangan bulat) | Fixed | Satuan dan aturan bilangan bulat perlu dibaca. |
| 26 | `I19:34922;2:412` | UI-IN-03 · 1440x900 `19:34731` | Rp 64.500 | Fixed | Harga yang ditampilkan perlu dibaca walau terkunci. |
| 27 | `I19:35414;2:330` | UI-IN-04 · 1440x900 `19:35236` | Terkunci | False positive | Aksi kategori beras/pokok dalam varian Disabled. |
| 28 | `I19:35431;2:330` | UI-IN-04 · 1440x900 `19:35236` | Terkunci | False positive | Aksi kategori minyak/bumbu dalam varian Disabled. |
| 29 | `I19:35448;2:330` | UI-IN-04 · 1440x900 `19:35236` | Terkunci | False positive | Aksi kategori gula/pemanis dalam varian Disabled. |
| 30 | `I19:35465;2:330` | UI-IN-04 · 1440x900 `19:35236` | Terkunci | False positive | Aksi kategori protein segar dalam varian Disabled. |
| 31 | `I19:38564;2:318` | UI-IN-11 · 1440x900 `19:38348` | Setujui & Posting Stok | Deferred · konflik reaksi | Disabled memiliki klik ke `19:36764` (ringkasan inventori). Perlu rekonsiliasi guard stok basi dan jalur demo sebelum menerapkan pengecualian. |
| 32 | `I19:39482;2:318` | UI-IN-13 · 1440x900 `19:39300` | Ajukan Penyesuaian | Deferred · konflik reaksi | Disabled memiliki klik ke `5:10019` (antrean persetujuan). Perlu rekonsiliasi state guard dan jalur demo. |
| 33 | `I25:45144;2:324` | UI-SU-02 · 1440x900 `25:44449` | Simpan pemasok | False positive | Simpan nonaktif pada form pemasok kosong desktop. |
| 34 | `I25:56626;2:336` | UI-SU-06 · 1440x900 `25:56265` | Mencatat… | False positive | Aksi nonaktif. Judul layar memasok konteks verifikasi hasil dan aksi «Periksa hasil» tersedia terpisah. |
| 35 | `I25:57018;2:324` | UI-SU-07 · 1440x900 `25:56629` | Ajukan retur | False positive | Aksi nonaktif pada panel retur yang sudah tercatat. |
| 36 | `I25:66010;2:324` | UI-SU-05 · 1440x900 `25:65970` | Simpan barang | False positive | Simpan barang nonaktif saat jumlah belum cocok. |
| 37 | `I25:67985;2:324` | UI-SU-02 · 390x844 `25:67948` | Simpan pemasok | Deferred · konflik reaksi | Disabled memiliki klik ke `25:58893` (daftar pemasok) walau field wajib kosong. Perlu rekonsiliasi validasi dengan jalur demo seluler. |
| 38 | `I25:60875;2:318` | UI-RP-20 · 360x800 `25:60850` | Terapkan | False positive | Terapkan nonaktif pada filter laporan ponsel. |
| 39 | `I25:61429;2:318` | UI-RP-20 · 1440x900 `25:61345` | Sedang menyiapkan | Deferred · konflik reaksi | Disabled memiliki klik ke `25:61434` (ekspor siap) walau progres sudah tampil terpisah. Perlu jalur simulasi yang tidak menyerupai aksi aktif. |
| 40 | `I25:41489;2:412` | UI-ST-02 · 1440x900 `25:41344` | 80 mm | Fixed | Lebar kertas yang terpilih diperlukan untuk memahami konfigurasi struk. |
| 41 | `I25:48000;2:318` | UI-ST-08 · 1440x900 `25:47873` | Cabut akses | False positive | Pencabutan akses nonaktif untuk admin organisasi terakhir. |
| 42 | `I25:48418;2:412` | UI-ST-11 · 1440x900 `25:48389` | 80 mm | False positive | Latar konfirmasi aktif tertutup scrim 45% `25:48444`. Nilai berada di luar tugas aktif pada modal. |
| 43 | `I25:48482;2:412` | UI-ST-12 · 1440x900 `25:48459` | ratna.sari@ksuharapan.id | False positive | Latar konfirmasi aktif tertutup scrim 45% `25:48517`. Nilai berada di luar tugas aktif pada modal. |
| 44 | `I25:58141;2:412` | UI-ST-16 · 1440x900 `25:58112` | 80 mm | Fixed | Lebar kertas diperlukan untuk memeriksa draf yang dipertahankan setelah gagal simpan. |
| 45 | `I25:58310;2:318` | UI-ST-08 · 360x800 `25:58300` | Cabut akses | False positive | Pencabutan akses admin terakhir nonaktif pada guard ponsel. |
| 46 | `I25:63944;2:412` | UI-AD-09 · 390x844 `25:63937` | KSU-HPN | Fixed | Kode organisasi perlu dibaca di profil ponsel walau terkunci. |
| 47 | `I29:76945;2:324` | UI-CU-03 · 1440x900 `29:76815` | Lanjut ke Checkout | False positive | Aksi pindah ke checkout nonaktif pada chat awal. |
| 48 | `I29:77664;29:70013` | UI-CU-06 · 1440x900 `29:77575` | Stok habis | False positive | Aksi tambah nonaktif. Status «Stok habis» tersedia terpisah pada kartu desktop. |
| 49 | `I29:78088;29:70013` | UI-CU-06 · 1280x800 `29:77999` | Stok habis | False positive | Aksi tambah nonaktif. Status «Stok habis» tersedia terpisah pada kartu ringkas desktop. |
| 50 | `I29:79288;2:324` | UI-CU-11 · 1440x900 `29:79184` | Konfirmasi Pesanan | False positive | Aksi konfirmasi nonaktif saat konflik checkout belum dipulihkan. |
| 51 | `I29:70589;2:336` | UI-AU-06 · 1440x900 `29:70566` | Kirim Ulang (59 dtk) | Fixed | Hitung mundur 59 dtk hanya tampil pada label ini, sehingga waktu tunggu perlu terbaca walau kirim ulang sementara terkunci. |
| 52 | `I29:74489;29:70051` | UI-MB-CU-03 · 390x844 `29:74428` | Stok habis | False positive | Aksi tambah nonaktif. Status «Stok habis» tersedia terpisah pada kartu ponsel. |
| 53 | `I29:76336;29:70013` | UI-MB-CU-12 · 768x1024 `29:76275` | Habis | False positive | Aksi tambah nonaktif. Status «Stok habis» tersedia terpisah pada kartu tablet. |
