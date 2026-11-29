# UX-13 — Matriks izin kandidat (audit fungsi, bukan bukti keamanan)

**Status:** Draft audit Stage 01, 27 November 2026. Berdasarkan PRD §4/§8, TRD §3/BR-09/R18–19, app-flow F01–F08, `screen-registry.md` §2 dan fixture UX-07..12. Peran/grant resmi, pemisahan approver, dan akses biaya belum disetujui pengurus. Setiap `Ya` di bawah berarti kebutuhan desain/kontrak kandidat, **bukan** izin yang telah diuji atau diimplementasi. Default deny; route/menu tersembunyi bukan kontrol keamanan. T02/T06/T24/T28/T32–34 masih NOT RUN.

| Resource / aksi | Tamu | Pelanggan / anggota | Kasir | Petugas pesanan / stok | CRM | Admin/pengurus | Superadmin platform | Syarat & bukti desain |
|---|---|---|---|---|---|---|---|---|
| Katalog, harga jual, stok tersedia publik, chat belanja | Publikasi gerai saja | Gerai publik | — | — | — | — | — | `UI-CU-06`, `UI-CU-23`; data stok/AI harus resmi per gerai; chat tidak dapat membaca HPP |
| Draf cart / merge / quote | Draf gerai sendiri | Draf sendiri; merge eksplisit satu gerai | — | — | — | — | — | `UI-CU-08/09/10`; tidak reserve pada draf/quote (BR-02) |
| Konfirmasi, baca/batal order | Konfirmasi memerlukan login **usulan PD-03** | Order sendiri; batal hanya NEW | — | Siapkan/tandai siap pada gerai diberi grant | Bantuan terbatas jika grant | Sesuai grant/scope | Tidak default | `UI-CU-14/15`, `UI-OR-02/03`; post-prepare & expiry terkunci O-E |
| POS shift, direct sale, pickup tunai, struk | — | Struk sendiri setelah lunas | Shift/gerai berizin | Tidak otomatis | — | Hanya grant eksplisit | Tidak default | `UI-POS-01/02/05`, `UI-OR-05/06`; settlement/receipt sekali, BR-04/07 |
| Retur/refund, tutup shift | — | — | Ajukan/tinjau sesuai kebijakan | — | — | Approve sesuai aturan belum final | Tidak default | `UI-POS-09/11/12`; **policy-gated PD-11/O-J**, bukan izin produksi |
| Produk, stok, ledger & opname | Stok jual publik | Stok jual publik | Stok tersedia minimum saja | Draft/post sesuai grant; bukan self-approve default | — | Review/approve sesuai grant terpisah | Tidak default | `UI-IN-06/08/10/11`; non-layak dan reservasi dipisah, BR-01/06 |
| Supplier, penerimaan, harga beli | — | — | — | Penerimaan sesuai grant; **harga beli izin terpisah** | — | Sesuai grant biaya/approval | Tidak default | `UI-SU-05/06`; draft no delta, ditolak tidak masuk stok; retur pasca-posting gated |
| Profil/keluhan/member | Sendiri | Profil, pengajuan & keluhan sendiri; member ≠ staf | Lookup identitas minimum | — | Data terkait tugas; catatan internal saja | Review member sesuai grant | Tidak default | `UI-CR-02/08/11`, `UI-CU-17/20`; catatan internal/HPP tidak terlihat customer |
| Laporan/ekspor/audit tenant | — | Riwayat & struk sendiri | Shift sendiri | Hanya yang diberi grant | Hanya yang diberi grant | Gerai/org berizin; biaya/PII terpisah | Audit platform saja | `UI-RP-01`, `UI-ST-06`; unpaid tidak jadi omzet; ekspor gated/recheck |
| Undangan staf, role preset, kebijakan, publikasi | — | — | — | — | — | Org/gerai berizin; cegah cabut admin aktif terakhir | Provisioning metadata/grant terpisah | `UI-AD-03..09`, `UI-ST-08..11`; custom role belum disetujui |
| Organisasi/gerai dan operator platform | — | — | — | — | — | Metadata scope sendiri | Provisioning/audit platform sesuai grant | `UI-PL-02/07/09/10`; R19 **proposal**, tanpa impersonation/akses PII tenant |

## Aturan lintas peran yang harus dibuktikan kelak

1. Setiap ID order, customer, cart, sale, shift, stok, ekspor, transkrip dan audit dicek server untuk actor + organisasi + gerai + ownership + action; switcher atau URL tidak memberi grant. Uji customer A→B, gerai A→B, tenant A→B, cashier→settings/HPP, platform→PII/sale, serta staf yang grant-nya kedaluwarsa/dicabut (T28/T33–34).
2. Perubahan sensitif memerlukan actor, alasan, waktu, scope dan audit; permintaan yang ditolak tidak boleh mengubah state. Simulasi Figma 403 (`29:72952`, platform `29:78807`, settings `25:50644`) hanya membuktikan ada rancangan state, **bukan** deny server.
3. Khusus biaya beli, transkrip pribadi, profil pelanggan dan ekspor: data minimization serta redaksi perlu aturan grant per resource; role umum laporan atau superadmin tidak otomatis mendapat akses. T06/T23/T24/T28/T33 belum dijalankan.
4. Penetapan role CRM/stok/pesanan sebagai grant pekerjaan dan siapa yang boleh approve sendiri perlu keputusan PD-11; jangan mengartikan baris matriks ini sebagai matriks akses yang telah disahkan.
