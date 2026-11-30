# Product Requirements Document — Ritel POS

> **Greenfield:** semua desain dan kode aplikasi dibuat baru; tidak ada repo, UI, API, database atau migrasi aplikasi existing. Referensi eksternal opsional; semua status pekerjaan belum dimulai.

| Metadata | Keterangan |
|---|---|
| Versi | 0.1 · Draft untuk persetujuan produk |
| Tanggal | 27 November 2026 |
| Nama produk | Belum ditentukan; Ritel POS hanya label proyek |
| Pemilik produk | Belum ditetapkan |
| Target rilis | Pilot ritel koperasi desa; tanggal belum ditentukan |
| Dokumen turunan | [TRD.md](../03-backend/TRD.md), [app-flow.md](app-flow.md), [testing-guide.md](../04-integration/testing-guide.md), [implementation-plan.md](../01-ui-ux/implementation-plan.md), [screen-registry.md](../01-ui-ux/screen-registry.md), [DESIGN.md](../01-ui-ux/DESIGN.md) |

## 1. Ringkasan produk

Platform ritel yang menghubungkan aktivitas belanja warga melalui percakapan AI atau katalog dengan pengelolaan pesanan, kasir, produk, inventori, pemasok, CRM, membership, dan pengawasan operasional dalam satu sistem. Warga dapat memesan dari rumah, petugas menyiapkan barang, dan kasir menyelesaikan serah terima serta pembayaran tunai di gerai. Penjualan langsung di kasir juga menggunakan stok yang sama.

Nilai utama produk bukan sekadar chatbot atau dashboard. Nilainya adalah mengurangi pekerjaan mencatat pesanan berulang, memudahkan pelanggan mengetahui ketersediaan barang, menjaga konsistensi stok antara kanal belanja, dan memberikan catatan transaksi yang dapat ditelusuri pengurus.

Superadmin ditambahkan atas permintaan terbaru untuk mengelola organisasi, gerai dan akses platform. Superadmin bukan pengganti admin operasional koperasi. Detail lifecycle organisasi dan batas akses masih memerlukan persetujuan.

### Dasar dan status bukti

- **Status proyek:** greenfield; draf high-fidelity UX-00..UX-12 telah dibuat di Figma dan UX-13 sedang menyiapkan audit/handoff release candidate. Belum ada frontend, backend, database, data produksi, persetujuan G1, atau validasi tugas dengan pengguna pilot. Desain tidak membuktikan perilaku aplikasi.
- **Baseline spesifikasi:** paket Ritel POS v0.2; requirement R01–R19, flow F01–F08, test T01–T35 dan registry UI fase 00–10.
- **Hipotesis produk:** problem statement, manfaat, persona dan metrik di bawah adalah hipotesis yang perlu diuji di gerai pilot. Belum ada bukti interview, baseline penggunaan, willingness-to-pay, hasil UAT atau data operasional aktual.
- **Usulan:** scope baru superadmin, target keberhasilan, pilihan proses, serta kebijakan yang belum dikunci tidak dianggap keputusan final. Desain Figma bukan bukti bahwa fungsi telah diimplementasikan.

## 2. Problem statement dan peluang

| Pengguna | Masalah yang ingin diuji | Dampak yang diharapkan |
|---|---|---|
| Warga | Harus bertanya atau datang ke gerai untuk mengetahui harga dan stok; pemesanan lewat pesan berpotensi membutuhkan klarifikasi berulang | Belanja dan konfirmasi lebih praktis sebelum datang |
| Kasir | Pesanan online dan walk-in berpotensi dicatat terpisah; jumlah tagihan dan barang yang diserahkan perlu dicocokkan | Satu alur pembayaran, struk, dan kas shift |
| Petugas gerai | Perlu memprioritaskan pesanan, menyiapkan barang, serta mencegah barang yang sudah dipesan dijual lagi | Antrean terstruktur dan reservasi yang terlihat |
| Petugas stok | Penerimaan, penjualan, barang rusak, dan hitung fisik berpotensi menghasilkan catatan berbeda | Saldo dan riwayat mutasi yang dapat ditelusuri |
| Admin/pengurus | Perlu melihat kinerja gerai, pelanggan, anggota dan perubahan data tanpa menggabungkan banyak catatan | Pengawasan dan keputusan berbasis data yang konsisten |
| Operator platform | Jika beberapa organisasi menggunakan sistem, provisioning dan pengaturan akses perlu terkontrol | Pengelolaan tenant dan gerai yang aman (usulan) |

Jangan mengasumsikan semua koperasi memiliki masalah tersebut atau mau berpindah dari sistem yang digunakan. Pilot perlu memvalidasi proses nyata, perangkat, koneksi, volume transaksi, dan beban onboarding.

## 3. Visi, tujuan dan non-goals

**Visi:** satu pengalaman ritel yang sederhana untuk warga dan satu sumber kebenaran operasional untuk petugas.

| ID | Tujuan produk | Indikator |
|---|---|---|
| G01 | Memudahkan warga menemukan dan memesan barang | Keberhasilan menyelesaikan pemesanan; waktu dari pencarian ke konfirmasi |
| G02 | Menjaga integritas stok lintas kanal | Tidak ada oversell akibat race; saldo sesuai ledger dan opname |
| G03 | Mempercepat dan mengamankan pelayanan kasir | Waktu transaksi, akurasi tagihan, struk dan rekonsiliasi shift |
| G04 | Memudahkan pengurus mengelola pelanggan dan anggota | Riwayat tertaut, verifikasi member, tindak lanjut keluhan |
| G05 | Memberikan kontrol operasional dan akses yang jelas | Audit perubahan, izin sesuai tugas, isolasi organisasi/gerai |
| G06 | Menjaga UI layak pakai oleh pengguna nyata | Keberhasilan tugas tanpa pendampingan, keterbacaan, recovery |

Non-goals pilot: membangun ERP/akuntansi penuh, simpan pinjam, SHU, marketplace antarorganisasi, logistik delivery, pembayaran online, billing SaaS, atau chatbot general-purpose. Jangan menambah fitur hanya untuk memenuhi jumlah halaman.

## 4. Target pengguna dan Jobs to Be Done

| Persona/aktor | Job utama | Kebutuhan | Batas akses |
|---|---|---|---|
| Tamu | Mencari barang dan harga | Chat/katalog tanpa hambatan; draf keranjang | Data publik gerai saja; konfirmasi order membutuhkan autentikasi menurut usulan |
| Pelanggan | Memesan dan mengambil barang | Cart, checkout, kode ambil, status, struk, bantuan | Pesanan dan profil sendiri |
| Anggota | Belanja dan melihat status anggota | Pengajuan tautan buku induk, riwayat POS dan online | Status member bukan hak staf; harga sesuai kebijakan aktif |
| Kasir | Menyelesaikan penjualan dan pembayaran | Pencarian cepat, cart, pickup, tender, kembalian, shift, struk | Gerai/shift yang diizinkan |
| Petugas pesanan | Menyiapkan dan menyerahkan order ke alur kasir | Antrean, detail, perubahan status, kode ambil | Pesanan gerai yang ditugaskan |
| Petugas stok/pemasok | Menjaga data stok dan penerimaan | Produk, ledger, surat jalan, opname, barang rusak | Sesuai izin stok; posting/approval sesuai kebijakan |
| Petugas CRM | Menangani pelanggan dan keluhan | Direktori, detail, timeline, tindak lanjut | Data pelanggan yang diperlukan untuk tugas |
| Admin/pengurus | Mengelola gerai dan menyetujui keputusan | Dashboard, staf, member, kebijakan, laporan dan audit | Scope organisasi/gerai serta permission resmi |
| Superadmin | Menyiapkan organisasi dan akses platform | Organisasi, gerai, provisioning, invitation, audit platform | Metadata dan grant yang diotorisasi; tidak otomatis membaca PII/transaksi tenant |

Petugas CRM, stok dan pesanan adalah fungsi pekerjaan, tidak harus role login terpisah. Satu staf dapat memiliki beberapa permission jika disetujui. Matriks detail mengikuti TRD dan keputusan pengurus.

## 5. Scope MVP dan prioritas

**P0** = wajib untuk pilot yang aman. **P1** = penyempurnaan atau kondisi yang wajib bila fitur terkait diaktifkan. **P2** = tahap berikutnya, bukan komitmen rilis. Prioritas produk tidak sama dengan urutan menggambar UI: UI superadmin boleh didesain lebih awal walau provisioning produksi masih menunggu keputusan.

| Modul | P0 pilot | P1 / tahap berikutnya |
|---|---|---|
| Platform | UI superadmin dan provisioning minimum jika model multi-organisasi disetujui (R19, usulan) | Lifecycle suspend/reactivate sesuai policy; bukan billing SaaS |
| Admin gerai | Ringkasan, scope gerai, staf/izin, publikasi, approval, kebijakan | Penyempurnaan filter dan analitik berdasarkan kebutuhan nyata |
| CRM/member | Profil, riwayat transaksi, tautan buku induk, review, bantuan/keluhan | Segmentasi lanjutan dan perbaikan workflow keluhan |
| POS | Shift, direct sale, pickup, tunai, struk, hold draft, retur/refund dan rekonsiliasi sesuai policy | Optimasi keyboard/touch, penyempurnaan alur transaksi |
| Order management | Antrean, prepare, ready, pickup, cancel/expiry sesuai policy | Penyempurnaan pencarian dan operasional antrean |
| Inventory | Master SKU, kategori, satuan, saldo, reservasi, ledger, opname, barang non-layak | Konversi satuan dan penjualan pecahan jika disetujui (ditunda) |
| Supplier | Direktori, surat jalan, penerimaan, barang ditolak, retur supplier | PO formal (ditunda) |
| Reporting | Penjualan lunas, retur, kas shift, mutasi, audit | Analitik lanjutan berdasarkan kebutuhan pengurus |
| Customer | Chat, katalog, cart bersama, checkout, tracking, akun, member, struk | Penyempurnaan riwayat dan pengalaman belanja |
| Auth/recovery | Login, registrasi, undangan, reset, akses aman dan recovery kritis | Penyempurnaan state sesuai gap register |

Kebijakan pilot: pickup, pembayaran tunai saat pengambilan, rupiah integer, harga reguler default, satuan jual bulat, harga beli privat, penerimaan berdasarkan surat jalan, notifikasi operasional in-app. QRIS, delivery, tarif khusus anggota, konversi grosir/eceran, PO formal dan notifikasi eksternal menunggu persetujuan. Email reset password adalah kebutuhan keamanan akun yang berbeda dari notifikasi pemasaran/operasional eksternal; mekanisme pengiriman perlu ditentukan sebelum rilis.

## 6. Product requirements dan acceptance produk

ID PR berikut menjadi kebutuhan tingkat produk. Detail validasi, API, data, transaksi, permission dan test teknis tetap di TRD/testing-guide. Semua acceptance di bawah belum diuji.

| ID | P | Kebutuhan produk | Acceptance dari sudut pengguna | Traceability |
|---|---|---|---|---|
| PR-01 | P0 | Akses gerai | Warga dapat membuka gerai yang benar dan melihat katalog; gerai non-publik tidak menerima order baru, histori sendiri tetap tersedia | R01; F01; T01 |
| PR-02 | P0 | Akun dan akses staf | Pelanggan dapat daftar/masuk; staf hanya mendapat grant melalui undangan yang sah; reset aman | R02/R18; F01; T02–03 |
| PR-03 | P0 | Katalog dan detail | Pengguna dapat mencari, memilih varian/satuan, melihat harga dan stok jual yang benar | R03; F02; T04 |
| PR-04 | P0 | Chat belanja | AI memahami kebutuhan, menawarkan pilihan resmi, menambah draf sesuai maksud dan membantu cek order sendiri; katalog tetap bekerja saat AI gagal | R04; F02; T05–06 |
| PR-05 | P0 | Keranjang bersama | Cart chat/katalog konsisten; kuantitas dapat diubah; merge tamu dan akun meminta pilihan tanpa kehilangan draf | R05; F02; T07 |
| PR-06 | P0 | Checkout terpercaya | Pengguna meninjau jumlah, harga, gerai, dan pembayaran; perubahan harga/stok meminta persetujuan baru; retry tidak menghasilkan order ganda | R06; F03; T08–10 |
| PR-07 | P0 | Pelacakan dan pembatalan | Pelanggan melihat kode ambil, timeline, tagihan, status dan struk setelah lunas; pembatalan/expiry mengikuti policy | R07; F03; T11–13 |
| PR-08 | P0 | Penjualan langsung | Kasir dengan shift aktif memproses belanja anonim atau customer tertaut, menerima tunai, menampilkan kembalian dan menghasilkan satu struk | R08/R09; F04; T14–15 |
| PR-09 | P0 | Penyelesaian pickup | Petugas menyiapkan order; kasir mencari kode, memastikan barang, menerima pembayaran dan menyelesaikan tepat satu kali | R07/R08; F03/F04; T16–17 |
| PR-10 | P0 | Kontrol kasir | Kasir dapat membuka shift, menahan/melanjutkan draf, dan mencetak ulang struk tanpa transaksi tambahan | R09; F04; T14/T18 |
| PR-11 | P0 | Retur dan rekonsiliasi | Staf berizin menangani retur/refund terkait transaksi asli serta menutup shift dengan catatan selisih | R10; F04; T19–20; policy blocked |
| PR-12 | P0 | Master dan stok | Staf berizin mengelola produk, kategori, SKU, satuan dan minimum; saldo layak jual, reservasi, dan non-layak tidak tercampur | R11; F05; T21 |
| PR-13 | P0 | Opname | Petugas mencatat hasil hitung dan alasan selisih; approver melihat dampak sebelum posting; konflik tidak menimpa saldo | R12; F05; T22 |
| PR-14 | P0 | Penerimaan dan supplier | Petugas mencatat surat jalan, barang diterima/ditolak, harga beli sesuai izin dan retur supplier; posting tidak menggandakan stok | R13; F05; T23 |
| PR-15 | P0 | CRM | Petugas dapat melihat profil dan riwayat customer online/POS tertaut serta keluhan; pembeli anonim tidak dipaksa membuat akun | R14; F06; T24 |
| PR-16 | P0 | Membership | Customer dapat mengajukan nomor anggota tanpa NIK wajib; pengurus menilai; status dan harga mengikuti keputusan | R15; F06; T25 |
| PR-17 | P0 | Admin dan policy | Admin berizin mengatur staf, publikasi, metode yang tersedia, AI dan peringatan; fitur terkunci tidak bisa dijalankan | R16; F07; T26 |
| PR-18 | P0 | Laporan dan audit | Pengurus melihat penjualan berdasarkan transaksi lunas, kas, mutasi dan jejak perubahan; tidak menghitung order unpaid sebagai revenue | R17; F07; T27; detail aturan perlu persetujuan pengurus |
| PR-19 | P0 | Recovery dan keamanan | Pengguna dapat pulih dari login/session/error/koneksi putus tanpa kehilangan draf atau menduplikasi transaksi; data lintas scope tidak bocor | R18; semua flow; T28–31 |
| PR-20 | P0* | Superadmin platform | Operator berizin dapat menyiapkan organisasi/gerai, undang admin, dan melihat audit platform tanpa otomatis mengakses data tenant | R19; F08; T32–34; *proposal, gate persetujuan |
| PR-21 | P0 | Kualitas pengalaman UI | Setiap layar merupakan interface produk yang dapat digunakan, dengan bahasa natural, aksi yang jelas, state kontekstual, responsive sesuai peran | R01–R19; T29/T35; UI-E2E pada implementation-plan |

## 7. User journeys utama

### 7.1 Superadmin → admin gerai (proposal)

Operator masuk workspace platform → daftar organisasi → buat organisasi → tambah gerai → undang admin → admin menerima undangan → memilih workspace yang diizinkan. Jika slug/email duplikat, perlihatkan pesan yang relevan. Aksi suspend/revoke tidak menghapus histori dan tidak diaktifkan tanpa policy lifecycle. Keberhasilan: organisasi dapat digunakan oleh admin yang sah dan tetap terisolasi dari tenant lain.

### 7.2 Admin/pengurus → kesiapan operasional

Masuk → pilih scope → kelola staf dan gerai → verifikasi master produk/pemasok → tetapkan kebijakan pickup tunai → tinjau persetujuan → buka storefront jika siap. Admin melihat pekerjaan tertunda, bukan grafik fiktif. Keberhasilan: staf mengetahui tugas, produk tersedia, pelanggan dapat membuka gerai dan transaksi dapat ditelusuri.

### 7.3 Pelanggan → pemesanan → kasir

Buka gerai → chat atau katalog → pilih produk → keranjang → masuk/merge bila diperlukan → tinjau harga dan pickup → konfirmasi → kode ambil → petugas menyiapkan → siap diambil → kasir menerima tunai dan menyerahkan barang → struk digital. Jika AI gagal, lanjut katalog. Jika stok/harga berubah, pengguna meninjau ulang. Keberhasilan: satu order, satu penyelesaian, jumlah dan harga cocok.

### 7.4 Kasir → penjualan langsung → tutup shift

Masuk → buka shift → cari produk → tambah cart → opsional tautkan customer → input pembayaran → struk → transaksi berikutnya → rekonsiliasi kas → tutup shift. Hold adalah draf; jangan dianggap penjualan. Jika koneksi putus saat bayar, cek hasil dulu. Keberhasilan: kas, ledger, struk, dan laporan sinkron.

### 7.5 CRM → verifikasi anggota dan bantuan

Cari pelanggan → lihat profil dan transaksi tertaut → tinjau pengajuan anggota sesuai izin → verifikasi/tolak dengan alasan yang boleh ditampilkan → pelanggan melihat status → catat bantuan/keluhan terkait pesanan. Keberhasilan: status keanggotaan tidak berubah tanpa keputusan yang sah dan histori tetap terjaga.

### 7.6 Inventory → penerimaan dan opname

Pilih supplier → buat draf surat jalan → catat barang layak/rusak → verifikasi/posting → ledger → hitung fisik bila perlu → ajukan selisih → approval sesuai izin → posting. Keberhasilan: draf tidak mengubah saldo; mutasi resmi dapat ditelusuri; stok reservasi tidak tertimpa.

## 8. Business rules yang tidak boleh dilanggar

| Aturan | Dampak produk |
|---|---|
| Satu sumber stok per gerai | Chat, katalog dan POS mengambil data resmi yang sama |
| Stok tersedia = stok fisik layak jual − reservasi | Barang rusak/kedaluwarsa tidak dapat dijual; saldo tersedia tidak negatif |
| Cart/quote adalah draf | Tidak mengurangi stok sebelum order dikonfirmasi |
| Konfirmasi order mereservasi barang | Order unpaid belum termasuk penjualan lunas |
| Pickup selesai setelah pembayaran dan serah terima | Satu transaksi resmi, satu catatan kas, satu struk |
| Pembatalan/expiry melepas reservasi sekali | Tidak terjadi penambahan stok ganda |
| Harga dan item historis mengikuti snapshot transaksi | Perubahan master tidak menimpa struk lama |
| Harga member tidak otomatis aktif | Ikuti kebijakan harga resmi; pelanggan reguler tidak dianggap member |
| Transaksi dan posting dapat ditelusuri | Retur/koreksi memakai catatan yang sah, bukan menghapus histori |
| Scope dan permission melekat pada aksi dan data | UI bukan satu-satunya pengaman; backend menegakkan otorisasi |
| AI membantu, bukan otoritas finansial | Tidak mengarang stok/harga, membaca order pihak lain, atau memproses pembayaran |

Contoh fixture desain: beras Rp72.000 × 1 dan minyak Rp17.500 × 2 = Rp107.000 (2 jenis produk, 3 unit). Stok beras layak 100, reserved 3, available 97. Angka ini contoh pengujian, bukan data produksi. Rujuk BR dan kontrak detail di TRD.

## 9. Pengalaman produk dan persyaratan nonfungsional

- **Superadmin:** workspace platform terpisah; organisasi, gerai, akses dan audit; hindari detail transaksi/PII lintas tenant tanpa otorisasi.
- **Admin/CRM:** navigasi berbasis tugas, direktori, detail dan timeline; data table terbaca, filter dan status yang konsisten, approval dengan dampak yang jelas.
- **Kasir:** desktop/tablet-first, input cepat, area produk dan cart, total sticky, tombol yang nyaman, keyboard/touch, transaksi/pickup tidak tercampur.
- **Customer:** mobile-first dan chat-first setelah memilih gerai, katalog sebagai alternatif, foto produk yang sesuai, composer natural, checkout singkat dan status mudah dipahami.
- **Visual:** back office berbasis template dan komponen Astryx by Meta; POS dan fulfillment dirancang baru berdasarkan kebutuhan operasional; customer custom mobile-first. Tidak ada layout, jumlah frame, atau navigasi existing yang menjadi acuan wajib. Detail pemilihan template dan batas perubahan di DESIGN.md. Design system bersama, Raut Icon Pack gaya tipis, hirarki kuat, spacing konsisten, bahasa Indonesia natural. Brand/logo/font final belum dikunci.
- **State:** loading, empty, error, success, conflict, unauthorized, expired dan recovery muncul pada halaman asal atau dialog relevan, bukan screen berisi seluruh skenario uji.
- **Aksesibilitas:** keyboard, fokus terlihat, kontras, zoom, ukuran target sentuh, label form dan status yang tidak hanya bergantung warna. Target verifikasi dan viewport mengikuti DESIGN.md.
- **Keamanan dan privasi:** data minimum, hak akses sesuai tugas, isolasi scope, reset aman, log tanpa token/PII sensitif. Retensi dan kebijakan privasi perlu ditetapkan sebelum produksi.
- **Reliabilitas:** tidak ada double submit, saldo negatif, orphan ledger atau transaksi setengah selesai. Jika jaringan gagal, tampilkan hasil tidak pasti dan cara cek aman. Pilot tidak mengasumsikan POS offline penuh.
- **Performa:** usulan TRD p95 non-AI <500 ms pada beban pilot yang disepakati; bukan SLA yang terbukti. AI timeout/limit harus punya fallback. Ukur pada perangkat dan jaringan nyata.

Larangan copy UI: HTTP status, GAP/requirement ID, screen ID, token teknis, idempotency, server quote version, instruksi backend dan penjelasan test. Detail tersebut hanya di metadata/desain internal dan dokumentasi. Contoh: “Harga berubah. Tinjau harga terbaru.” bukan “HTTP 409 server quote mismatch”.

## 10. Success metrics dan validasi pilot

Belum ada baseline, target volume pengguna atau target komersial yang disetujui. Ukur sebelum dan selama pilot, lalu sepakati target dengan pengurus. Target numerik di bawah yang menyangkut integritas adalah release gate, bukan klaim performa sekarang.

| Metrik | Definisi / sumber pengukuran | Target / keputusan |
|---|---|---|
| Order completion rate | Order selesai dibagi order terkonfirmasi dari cohort yang sudah melewati waktu pickup; pisahkan cancel dan expiry | Baseline dan target disepakati pilot |
| Checkout conversion | Sesi/cart yang dikonfirmasi dibagi sesi/cart yang memulai checkout; definisi cohort konsisten | Ukur baseline, pisahkan konflik harga/stok |
| Pickup lead time | Median dan p90 waktu order masuk → siap diambil | Target berdasarkan kapasitas staf |
| Waktu transaksi kasir | Median dan p90 cart siap → transaksi selesai; pisahkan direct sale/pickup | Bandingkan proses awal; target disepakati |
| Selisih stok | Selisih hasil opname vs saldo sistem per SKU/gerai; laporkan kuantitas dan nilai bila berizin | Tren menurun; tidak mengklaim stok selalu cocok |
| Integritas transaksi | Duplikasi sale/order/ledger, oversell, orphan posting | Nol pada test kritis dan tidak ada defect kritis terbuka |
| Selisih kas | Aktual − expected per shift; catat penyebab dan tindak lanjut | Semua selisih tercatat; toleransi sesuai policy |
| AI task success | Sampel percakapan dengan hasil pencarian/cart sesuai intent dan data resmi | Baseline melalui review berizin; target disepakati |
| AI fallback recovery | Sesi gagal AI yang berhasil melanjutkan ke katalog/cart | Ukur tanpa wajib menyimpan isi chat penuh |
| Task completion UX | Peserta UAT yang menyelesaikan tugas inti tanpa bantuan / peserta yang mencoba | Setujui ambang setelah uji awal |
| Keamanan akses | Temuan akses lintas customer/gerai/tenant yang tidak sah | Nol defect kritis sebelum rilis |

Usulan event minimal: storefront_opened, search_completed, chat_action_completed, cart_updated, checkout_started, order_confirmed, order_ready, order_cancelled, order_expired, sale_completed, shift_closed, stock_adjusted, complaint_resolved. Gunakan identifier pseudonim sesuai kebutuhan, waktu server, scope dan status; jangan memasukkan password, token, isi percakapan atau PII penuh ke analytics. Mutasi resmi dan audit bukan sekadar event analytics. Pemilik metrik, periode evaluasi dan persetujuan retensi ditetapkan saat pilot kickoff.

### Validasi sebelum investasi pengembangan penuh

1. Wawancara pengurus, kasir, petugas stok, dan warga; observasi penjualan langsung dan cara menerima pesanan.
2. Catat alur kerja manual saat ini, perangkat, koneksi, jumlah SKU, pola pickup, serta selisih stok/kas tanpa mengasumsikan volumenya.
3. Uji prototype dengan tugas nyata: cari barang, order, prepare, pickup, direct sale, penerimaan, review member, dan tutup shift.
4. Jalankan pilot terkontrol dengan stok awal yang direkonsiliasi dan staf yang dilatih; evaluasi metrik dan laporan insiden.
5. Putuskan lanjut, iterasi, atau batasi fitur berdasarkan hasil. Model monetisasi, harga jual produk software dan willingness-to-pay belum ditentukan; validasi terpisah dengan calon pembeli organisasi.

## 11. Roadmap delivery dan dependensi

Urutan delivery wajib: UI/UX disetujui → frontend dengan mock contract → backend Go → integrasi dan rilis. Kontrak konseptual disepakati sebelum frontend; tidak perlu membangun backend sebelum UI. Fase adalah urutan desain/implementasi antarmuka, bukan urutan mutlak pembangunan backend. Mock data yang konsisten boleh digunakan untuk UI, tetapi belum membuktikan perilaku transaksi atau keamanan.

| Fase UI | Deliverable utama | PR terkait |
|---|---|---|
| 00 Foundations | Shell, tokens, komponen, fixture dan states | PR-21 |
| 01 Superadmin | Organisasi, gerai, akses, audit platform | PR-20, PR-19 |
| 02 Admin/pengurus | Ringkasan, tim, scope, persetujuan, publikasi | PR-17, PR-18 |
| 03 CRM & Membership | Direktori, profil, review, transaksi dan keluhan | PR-15–16 |
| 04 Kasir POS | Direct sale, pickup, shift, hold, tender, struk, retur | PR-08–11 |
| 05 Order management | Antrean, detail, prepare, ready, cancel/recovery | PR-07, PR-09 |
| 06 Produk & Inventory | Master, saldo, ledger, opname, non-sellable | PR-12–13 |
| 07 Supplier | Direktori, surat jalan, penerimaan, retur | PR-14 |
| 08 Laporan/policy/audit | Penjualan, kas, kebijakan, audit | PR-17–18 |
| 09 Customer storefront/chat | Belanja AI/katalog, checkout, order, akun | PR-01–07, PR-16 |
| 10 Auth/recovery/hardening | Auth dan state kontekstual, review lintas modul | PR-02, PR-19, PR-21 |

Autentikasi dan izin dasar perlu dirancang sejak foundation/platform; fase 10 menyelesaikan recovery dan hardening, bukan menunda security sampai akhir. Backend Go mengikuti [backend-implementation-plan.md](../03-backend/implementation-plan.md), dengan dependensi data, autentikasi, katalog dan inventori sebelum transaksi terintegrasi. Jangan menganggap semua API siap hanya karena UI sudah didesain. Detail screen, route dan state ada di [screen-registry.md](../01-ui-ux/screen-registry.md); urutan desain dan DoD ada di [implementation-plan.md](../01-ui-ux/implementation-plan.md).

## 12. Risiko dan mitigasi

| Risiko | Dampak | Mitigasi / gate |
|---|---|---|
| Pengguna tidak membutuhkan chat | AI menambah biaya dan friksi | Validasi tugas nyata; katalog tetap alternatif setara |
| AI salah memahami jumlah/varian | Pesanan tidak sesuai | Data resmi, klarifikasi, cart editable, konfirmasi eksplisit |
| Race antara POS dan checkout | Oversell dan konflik pelanggan | Reservasi atomik, revalidasi, test concurrency |
| Putus koneksi saat pembayaran | Transaksi ganda / ketidakpastian kas | Cek hasil, retry idempotent, prosedur staf; jangan klaim offline penuh |
| Data awal stok tidak akurat | Availability salah | Opname awal dan rekonsiliasi sebelum publikasi |
| Hak akses terlalu luas | Kebocoran data pelanggan/tenant | Scope/permission server-side dan uji isolasi |
| UI menjadi tutorial teknis | Adopsi rendah, staf bingung | Review copy dan prototype berdasarkan tugas; state terpisah |
| Kebijakan retur, kas, no-show belum jelas | Sengketa dan ketidaksesuaian kas/stok | Gate keputusan, jangan aktifkan alur ambigu |
| Biaya AI/onboarding tidak sebanding | Pilot sulit berlanjut | Ukur penggunaan, biaya per order, dukungan dan willingness-to-pay |
| Kebijakan operasional belum disetujui | Risiko flow transaksi tidak tepat | Review dengan pengurus dan kasir sebelum implementasi |

## 13. Decision register (belum final)

Detail O-A–O-K tetap di [design-audit.md](../01-ui-ux/design-audit.md); daftar berikut mengelompokkan keputusan produk dan pemilik yang diusulkan. Pemilik aktual belum ditentukan.

| ID | Keputusan | Usulan / status | Pihak yang perlu menyetujui |
|---|---|---|---|
| PD-01 | Target pilot, gerai, pengguna, perangkat | Belum ada data/komitmen | Pemilik produk & pengurus |
| PD-02 | Model organisasi/gerai dan superadmin | Scope provisioning minimum; isolasi tenant; suspend/reactivate belum final | Pemilik produk & tech lead |
| PD-03 | Registrasi dan login sebelum order | D1/D4: customer login + email terverifikasi sebelum quote; tamu boleh draf. Disetujui untuk mock frontend | Pemilik produk; production security review pending |
| PD-04 | Quote TTL dan perubahan harga/stok (O-A) | D5: lima menit, revalidasi quote/confirm, konflik memerlukan review dan konfirmasi baru; tanpa reservasi saat quote | Pemilik produk; kontrak backend kandidat |
| PD-05 | Slug storefront dan jumlah item (O-B/O-C) | Keputusan pengguna UX-13B: `/s/sembako-barat` kanonik untuk Unit Sembako Barat; `/s/harapan-barat` alias lama; akses order lama milik pelanggan terjaga saat gerai draf/non-publik tanpa menerima order baru. Route umum `/s/{slug}` tetap kandidat kontrak; 2 jenis produk/3 unit contoh cart. Penerapan Figma/alias belum diverifikasi | Pemilik produk & designer; G0/G1 tetap Pending |
| PD-06 | Harga member (O-D/O-05) | Reguler default, tarif khusus terkunci | Pengurus |
| PD-07 | Cancel/no-show/expiry (O-E) | D8: cancel owner hanya NEW, release sekali; post-prepare/no-show/expiry/deadline enforcement belum disetujui | Pengurus & operasional |
| PD-08 | Stok layak dan satuan (O-F/O-H/O-09) | Pisahkan non-sellable; bilangan bulat per satuan jual; penimbangan pecahan ditunda | Pengurus & stok |
| PD-09 | Merge cart mobile (O-G) | D2/D3: draft lokal tujuh hari per gerai; merge eksplisit sum/guest/account, tanpa clamp/discard; revalidasi | Pemilik produk & designer |
| PD-10 | AI limits dan provider (O-I) | Contoh 20 pesan/sesi dan timeout >45 dtk; belum menjadi SLA | Pemilik produk & tech lead |
| PD-11 | Retur, refund, close shift, approval, laporan, role (O-J) | Rincian retur, approval, member review dan kebijakan operasional belum disetujui | Pengurus & operasional |
| PD-12 | Tambahan barang ketika pickup (O-K) | Usulan sale langsung terpisah sampai policy disetujui | Pengurus & kasir |
| PD-13 | Data privacy, retensi, reset channel | Belum ditentukan; wajib sebelum produksi | Pemilik produk & tech lead |
| PD-14 | Monetisasi dan biaya layanan | Tidak diasumsikan subscription atau billing; validasi biaya/willingness-to-pay | Pemilik produk |
| PD-15 | Brand, desain final, frontend stack | Nama brand belum ditetapkan; Astryx dipilih; React 19+ menjadi target, kompatibilitas stack greenfield melalui ADR; Raut gaya tipis dipertahankan | Pemilik produk & designer/tech lead |

## 14. Release criteria dan Definition of Done

### Gate A — Product & design ready

- Scope pilot dan kebijakan P0 disetujui, atau fitur yang belum disetujui dinonaktifkan secara aman.
- Coverage operasional ditinjau langsung bersama pengurus dan dicatat.
- Registry screen, flow dan state sinkron; role/permission disetujui. Semua kebutuhan PR memiliki requirement/test terkait.
- Prototype tugas utama ditinjau dengan calon pengguna; bukan sekadar kumpulan screen showcase.
- Tidak ada istilah internal/test-case pada copy pengguna; nama final tidak diciptakan tanpa keputusan.

### Gate B — Engineering ready for pilot

- T01–T35 yang berlaku lulus sesuai scope, termasuk race, rollback, idempotency dan permission; bukti run tersedia.
- End-to-end customer → order → pickup → POS → ledger/cash/receipt/report terbukti dengan data uji terkontrol.
- Direct sale, penerimaan dan opname mengikuti aturan stok; prosedur refund/shift disepakati dan diuji.
- Backup/restore, akses, recovery akun, fallback AI, privasi dan penanganan koneksi putus ditinjau.
- Tidak ada defect kritis terbuka pada transaksi, kas, stok, security atau isolasi scope.

### Gate C — Pilot release

- Stok awal dan data master diverifikasi, akun staf serta hak akses aktif, perangkat kasir dan pencetakan diuji.
- Staf mengetahui prosedur operasi dan penanganan insiden; customer mengetahui cara mengambil dan membayar barang.
- UAT disetujui pemilik produk/pengurus; baseline dan metode pengukuran dicatat.
- Tanggal rilis, pemilik dukungan, prosedur rollback dan evaluasi pilot ditetapkan. Tidak ada klaim production-ready sebelum bukti tersedia.

## 15. Hubungan dokumen dan pengendalian perubahan

**Current Stage 02 amendment:** [D1–D12 approved mock-only rules](customer-auth-checkout-approved.md) amend PR-01–07/09/19 and the decision rows above. D6/D7 preserve atomic reservations, unpaid non-revenue creation and existing cashier settlement. D9/D10 require scoped pickup verification and owner-safe histories/receipts. D11 requires idempotent recovery. Production session/reset/retention values remain proposals, unrelated policies remain blocked, and D12 does not approve G1/G2 or authorize backend implementation.

PRD menjawab **mengapa, untuk siapa, apa yang harus dicapai dan bagaimana keberhasilan dinilai**. TRD menetapkan bagaimana sistem memenuhi kebutuhan secara teknis; app-flow menjelaskan langkah dan state; testing-guide memverifikasi; 01-ui-ux/implementation-plan.md menentukan urutan desain; 02-frontend/implementation-plan.md menentukan implementasi frontend; DESIGN mengatur pengalaman visual dan interaksi; backend plan mengatur implementasi Go.

Jika scope atau kebijakan berubah, perbarui PRD dan decision register, lalu telusuri dampak ke Rxx, Fxx, Txx, gap, registry UI dan backend plan. Jangan mengubah fitur atau business rules diam-diam di mockup maupun kode. Konflik antar dokumen diselesaikan melalui keputusan produk yang tercatat, bukan dengan menebak prioritas. PRD ini menambahkan lapisan produk, tidak menyetujui otomatis usulan teknis yang sudah ada.
