# Dexotic Commerce — Marketing Website Sitemap

> **Status:** Design Handoff (Figma Review Pending) · **Parent Brand:** Dexotic Factory · **Product:** Dexotic Commerce  
> **Figma Target:** [`Ritel POS — UI/UX`](https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel-POS-UI-UX) (`e7EEYLU4Z3V6CxIwEXPoXw`), Page `0:1` (`00 Foundations & Components`, isolated Marketing canvas `x >= 7200`).

---

## 1. Information Architecture Overview

The Dexotic Commerce marketing website serves two primary audiences without conflating customer shopping with merchant software evaluation:

1. **Prospective Organizations & Operators** (cooperatives, independent retail/grocery owners, multi-outlet managers) evaluating connected retail operations.
2. **Existing Users Seeking Login Entry** (`Pelanggan Etalase`, `Staf & Kasir Gerai`, `Admin Organisasi / Platform`), routed cleanly via a role-aware entry page (`MKT-CV-07`) rather than mixing staff login into shopping journeys.

---

## 2. Complete Route & Page Sitemap

| Route (Candidate) | Page Code | Title (ID) | Primary Section / Purpose | Figma Frame ID | Maturity / Scope |
|---|---|---|---|---|---|
| `/` | `MKT-HM-01` | Beranda — Bisnis berbeda. Satu platform. | 12-section editorial overview, product showcase, AI shopping demo, workflow, ecosystem, solutions, multi-outlet, mobile, FAQ, CTA | `88:89750` | Active Marketing |
| `/?menu=produk` | `MKT-HM-02` | Mega Menu Produk | 8 modules split into *Kanal Penjualan & Pelanggan* vs *Persediaan, Pemasok & Kendali* + Demo CTA card | `88:91814` | Interactive State |
| `/?menu=solusi` | `MKT-HM-03` | Mega Menu Solusi Industri | 6 sectors with explicit maturity badges (`Tersedia Sekarang`, `Terencana`, `Segera Hadir`) | `88:91910` | Interactive State |
| `/#ai-demo` | `MKT-HM-04` | Demo AI Belanja Aktif | Expanded 4-SKU conversational shopping & `AMB-4821` preview state | `88:91985` | Interactive State |
| `/demo/alur-terhubung` | `MKT-FLOW-01` | Simulasi Alur Produk 8 Langkah | Interactive hub from Customer Chat to Cashier Payment & Ledger | `88:88918` | Interactive Flow |
| `/demo/alur-terhubung/langkah-01..08` | `MKT-FLOW-STEP-01..08` | Langkah 01–08 Simulasi | Stepped walkthrough frames (`Percakapan` → `Rekomendasi` → `Keranjang` → `Konfirmasi` → `Persiapan` → `Pickup` → `Kasir POS` → `Inventori & Pelaporan`) | `88:89031`..`88:91429` | Interactive Flow |
| `/produk/point-of-sale` | `MKT-PR-01` | Point of Sale (POS) | Shift terminal, direct sale, pickup settlement, cash tender, 80mm receipt | `88:92139` | `Tersedia Sekarang` |
| `/produk/ai-commerce` | `MKT-PR-02` | AI Commerce | Conversational shopping grounded in official store stock & catalog fallback | `88:92390` | `Pilot Terarah` |
| `/produk/online-storefront` | `MKT-PR-03` | Online Storefront | Public store storefront `/s/{slug}`, shared cart, `AMB-xxxx` pickup tracking | `88:94059` | `Tersedia Sekarang` |
| `/produk/inventory-management` | `MKT-PR-04` | Inventory Management | SKU master, 4-bucket stock (`Fisik/Reservasi/Tersedia/Non-layak`), read-only ledger, opname | `88:94302` | `Tersedia Sekarang` |
| `/produk/crm-membership` | `MKT-PR-05` | CRM & Membership | Linked online/POS profile, member verification (no mandatory NIK), public vs internal complaint notes | `88:94834` | `Tersedia Sekarang` |
| `/produk/supplier-management` | `MKT-PR-06` | Supplier Management | Supplier directory, delivery note receiving (`surat jalan`), rejected goods, private HPP access | `88:95084` | `Tersedia Sekarang` |
| `/produk/reports-analytics` | `MKT-PR-07` | Reports & Analytics | Paid sales vs unpaid orders separation, shift cash reconciliation, stock movements | `88:95863` | `Tersedia Sekarang` |
| `/produk/multi-outlet` | `MKT-PR-08` | Multi-outlet Management | Organization & store isolation, public vs draft store publication, centralized oversight | `88:96113` | `Tersedia Sekarang` |
| `/solusi/ritel-grosir` | `MKT-SOL-01` | Solusi Ritel & Grosir | Active pilot focus for cooperative & independent retail/semi-wholesale stores | `87:87810` | `Tersedia Sekarang` |
| `/solusi/food-beverage` | `MKT-SOL-02` | Solusi Food & Beverage | Planned table/KDS/menu modifier roadmap clearly marked non-active | `87:88058` | `Segera Hadir` |
| `/solusi/grosir-distribusi` | `MKT-SOL-03` | Solusi Grosir & Distribusi | Active receiving core + planned multi-UOM & formal PO extensions | `88:89205` | `Terencana` |
| `/solusi/fashion-gaya-hidup` | `MKT-SOL-04` | Solusi Fashion & Gaya Hidup | Planned size/color matrix & hangtag barcode roadmap | `88:89453` | `Segera Hadir` |
| `/solusi/material-bangunan` | `MKT-SOL-05` | Solusi Material & Bangunan | Planned bulk/cut units & fleet delivery roadmap | `88:90250` | `Segera Hadir` |
| `/solusi/usaha-jasa` | `MKT-SOL-06` | Solusi Usaha Jasa | Planned appointment scheduling & technician assignment roadmap | `88:90517` | `Segera Hadir` |
| `/demo` | `MKT-CV-01` | Demo Interaktif | Role-based sandbox preview (`Pelanggan AI Chat`, `Kasir POS`, `Pengurus Gerai`) | `88:91510` | Active Marketing |
| `/harga` | `MKT-CV-02` | Struktur Paket | Tier packaging structure without invented Rp pricing (`Rintis/Pilot`, `Multi-Gerai`, `Kustom`) | `88:91680` | Active Marketing |
| `/minta-demo` | `MKT-CV-03` | Permintaan Demo | Split editorial form + pilot onboarding timeline | `88:92634` | Active Marketing |
| `/hubungi-kami` | `MKT-CV-04` | Hubungi Kami | Partnership, technical support, and direct contact channels | `88:92765` | Active Marketing |
| `/tentang` | `MKT-CV-05` | Tentang Dexotic Factory | Parent studio identity, engineering principles, and roadmap transparency | `88:92889` | Active Marketing |
| `/faq` | `MKT-CV-06` | Pusat FAQ | Categorized accordion Q&A across ecosystem, POS/stock, AI, and pilot onboarding | `88:93032` | Active Marketing |
| `/masuk` | `MKT-CV-07` | Pintu Masuk Peran | Separated login routing for Customer Storefront vs Staff POS vs Platform Admin | `88:93515` | Active Marketing |
| `/minta-demo#states` | `MKT-CV-08` | Status & Validasi Formulir | Spec matrix for Validation Error, Loading, Success, and Network Recovery states | `88:93623` | Spec State |

---

## 3. Header, Mega Menu & Footer Navigation Hierarchy

- **Top Header (`Mkt/Header` `86:87715`):** Brand Lockup (`/`), `Produk ▾` (`MKT-HM-02`), `Solusi Industri ▾` (`MKT-HM-03`), `Demo Interaktif` (`/demo`), `Harga` (`/harga`), `Tentang` (`/tentang`), `Masuk` (`/masuk`), `Minta Demo` (`/minta-demo`).
- **Footer (`Mkt/Footer` `86:87734`):** 4 columns (`Produk`, `Solusi Industri`, `Eksplorasi`, `Dexotic Factory`), legal attribution to Dexotic Factory, and explicit active-focus note (`Ritel & Grosir`).
