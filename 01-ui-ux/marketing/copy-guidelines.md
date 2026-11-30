# Dexotic Commerce — Content & Copywriting Guidelines

---

## 1. Voice, Language & Editorial Positioning

- **Primary Language:** Natural, concise, professional Indonesian (`Bahasa Indonesia` formal-akrab, active voice, concrete operational nouns).
- **Core Brand Positioning:** **Dexotic Commerce** (produk oleh **Dexotic Factory**) adalah ekosistem perdagangan terhubung—bukan sekadar aplikasi kasir POS—yang menyatukan belanja percakapan AI, etalase daring, kasir POS, persediaan, pelanggan & anggota, pemasok, laporan, dan pengelolaan multi-gerai.
- **Flagship Hero Copy:**
  - Headline: **"Bisnis berbeda. Satu platform."**
  - Supporting copy: **"Hubungkan pelanggan, penjualan, persediaan, dan operasional bisnis dalam satu ekosistem yang bekerja bersama."**

---

## 2. Honesty & Maturity Labeling Rules (Mandatory)

Every industry solution or capability overview MUST explicitly distinguish current product reality from roadmap items using the four `Mkt/StatusPill` tokens:

| Badge Label | Meaning | Where Applied |
|---|---|---|
| `Tersedia Sekarang` | Implemented in the active pilot scope | Ritel & Grosir (`MKT-SOL-01`), POS, Storefront, Inventory, CRM, Supplier, Reports, Multi-outlet |
| `Pilot Terarah` | Active pilot-bounded experience | AI Commerce (`MKT-PR-02`), conversational shopping grounded in official catalog stock |
| `Terencana` | Scoped next-phase extension | Grosir & Distribusi multi-UOM, formal PO, credit terms (`MKT-SOL-03`) |
| `Segera Hadir` | Future sector expansion, NOT live yet | Food & Beverage (`MKT-SOL-02`), Fashion (`MKT-SOL-04`), Material (`MKT-SOL-05`), Usaha Jasa (`MKT-SOL-06`) |

---

## 3. Explicit Copywriting Prohibitions

| Never Publish | Use Instead |
|---|---|
| Invented Rp monthly/annual pricing | Transparent tier structure + `"Konsultasi Skema Pilot"` (`MKT-CV-02`) |
| Fake customer logos, testimonials, or unverified metrics (`99.9%`, `10.000 toko`) | Real operational walkthroughs & `"Simulasi Alur Produk (Data Contoh Terstruktur)"` |
| Unimplemented features claimed as live (`QRIS otomatis`, `ongkir kurir`, `KDS dapur` for today) | Explicit `"Bayar Tunai di Kasir · Ambil di Toko"` for active retail pilot; mark others `Terencana` / `Segera Hadir` |
| Internal technical/dev jargon (`HTTP 409`, `GAP-*`, `idempotency`, `server quote v3`, `UI-POS-02`) | Natural user phrasing: `"Stok beberapa barang berubah"`, `"Data tersimpan aman di peramban"`, `"Kasir POS"` |
| Mandatory NIK on membership or OAuth claims | `"NIK tidak wajib"`, `"Masuk Pelanggan"` separated from `"Masuk Staf & Pengurus"` |

---

## 4. Canonical Demo Data Fixtures (Marketing Previews)

When demonstrating product workflows (`MKT-HM-01`, `MKT-HM-04`, `MKT-FLOW-01..08`), use the verified synthetic retail fixtures so screenshots and interactive previews stay 100% consistent:
- **Store:** `Toko Harapan Pusat` (`/s/harapan-pusat`, `Koperasi Serba Usaha Harapan`)
- **Sample Cart / Order:** `1 × Beras Pandan Wangi 5 kg` (`Rp 72.000`) + `2 × Minyak Goreng 1 L` (`Rp 35.000`) = `Rp 107.000` (`3 unit`), kode ambil **`AMB-4821`**, pesanan **`ORD-2026-0211`**, struk **`TRX-081-043`**.
- **Label:** Always display `"Simulasi Alur Produk (Data Contoh Terstruktur)"` or `"Pratinjau Interaktif — Data Contoh"`.
