# UX-13 — Checklist review desain akhir (untuk penandatangan G1)

**DRAFT / G1 Pending.** Checklist ini adalah daftar pemeriksaan, bukan tanda lulus. [delivery-gates.md](../delivery-gates.md) tetap otoritatif; hanya pemilik produk + desainer + FE lead yang memberi persetujuan G1. Bukti Figma tidak sama dengan hasil runtime.

| Area review | Bukti/kontrak yang harus diperiksa | Status UX-13 |
|---|---|---|
| Cakupan ID/IA dan efisiensi tugas | [registry](screen-registry.md), [route map](screen-route-map.md); tab CR-04/05, dialog CR-12, POS pickup OR-05/06, RP-05..10 dan ST/AD reuse tidak hilang | Dipetakan sebagai kandidat; slug Barat telah diputus pengguna UX-13B, tetapi Figma Platform/alias belum selaras atau diuji; route lainnya tetap kandidat |
| Alur lintas peran | Delapan journey [integrasi UX-10..12](handoff-ux10-ux12-integration.md) dan POS/order/inventory/supplier/report; lihat prototype node terkait | Klaim historis ada; walkthrough ulang oleh reviewer belum dicatat UX-13 |
| Akurasi fixture dan copy | [fixture UX-07..09](fixture-ux07-ux09.md), [fixture UX-10..12](fixture-ux10-ux12.md); 42 pra vs 43 pasca transaksi, Rp107.000 cart, `AMB-4821`, unpaid bukan omzet, harga struk historis, stok empat bucket | Kontrak tertulis; seluruh frame belum diperiksa ulang secara menyeluruh |
| Izin dan kebijakan | Platform/workspace/customer terisolasi; kasir minimal; admin terakhir, shift aktif, no-show, retur/refund, tarif anggota, R19 tetap gated | Pending product/security/engineering; desain bukan uji otorisasi |
| Responsif | [spesifikasi](responsive-specification.md), [temuan](ux13-responsive-findings.md): 1440/1280/1024/768/360/390/430, keyboard chat, sheet/drawer, target tombol mobile | Frame contoh terkonfirmasi; audit runtime/zoom/orientasi belum dilakukan |
| Aksesibilitas desain | Label ikon, fokus terlihat, kontras teks & kontrol, status tanpa warna saja, error terhubung field, urutan baca, target min 44px, screen-reader semantics, reduced motion | Kriteria ditetapkan; pengukuran kontras, focus/keyboard/AT/200% zoom belum diuji runtime |
| Aset/identitas | [inventaris aset](asset-inventory.md); Astryx template resmi, lisensi RAUT, foto delapan produk, Figtree/IBM Plex Mono, brand/logo final | RAUT/foto/fonts distribusi memerlukan verifikasi; brand belum dipilih |
| Data & kontrak FE/BE | [handoff frontend](frontend-handoff.md), [interaction](interaction-specification.md), TRD dan [contract handoff](../04-integration/contract-handoff.md) | Kandidat, bukan kontrak final; G2 belum dimulai |
| Bukti QA & versi | Tautan Figma, node ID, screenshot yang benar-benar dilihat, issue, hasil ulang tes dan named version release candidate | Sampel screenshot UX-13 berhasil, tetapi batch inspeksi UX-13 timeout. Sesi UX-13B tersambung dan menyimpan named version `Ritel POS — Design Release Candidate 1.0` (ID `2426524096617630286`), namun konfirmasi di UI belum ada (`401 Invalid token`); tidak ada browser/runtime/perangkat |

## Catatan review yang masih perlu diisi oleh manusia

- Reviewer product owner / pengurus / desainer / FE lead dan tanggal: **Pending**.
- Keputusan policy dan izin aset beserta owner/deadline: **Pending**.
- Hasil walkthrough tugas dan temuan prioritas (dengan frame/route, perbaikan, verifikasi ulang): **Pending**.
- Persetujuan G1 / otorisasi Stage 02: **Tidak diberikan oleh dokumen ini; Pending**.

**Tidak dilakukan UX-13:** frontend/backend, uji transaksi/server/security, uji perangkat, tes screen reader, pengukuran kontras, atau sign-off. **Edit Figma terbatas oleh audit visual/koordinator:** copy contoh master Toast dan pembersihan 16 root lepas yang tidak terdaftar; lihat [final-design-audit.md](final-design-audit.md) dan [design-system-inventory.md](design-system-inventory.md). Rujukan batas responsif: [ux13-responsive-findings.md](ux13-responsive-findings.md).