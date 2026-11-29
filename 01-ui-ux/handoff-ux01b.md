# UI/UX Handoff — UX-01B Superadmin Platform Extension

Status: **DRAFT / PENDING REVIEW** (G1 not yet approved; organization lifecycle archival rules, platform security defaults, and subscription/monetization proposals remain pending product owner sign-off).

- **Module:** UX-01B — Superadmin Platform Extension
- **Figma File:** `Ritel POS — UI/UX` (`https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel%20POS%20%E2%80%94%20UI%2FUX`)
- **Figma Page:** `01 Platform Admin` (`2:2`), Sections `06`–`10` appended cleanly beneath existing UX-01 sections (`01`–`05`)
- **Master Library Updates (`00 Foundations & Components`, `0:1`):**
  - Reorganized `PlatformSideNav` (`2:754`) in-place across the 6 original variants (`2:508..2:713`) + 6 UX-01B variants (`5:11612..5:11982`) + `Active=Collapsed` (`6:16656`, `72×900` rail) = **13 variants total**, preserving all original UX-01 interactive prototype node bindings.
  - Added genuine RAUT `tipis` icons into `2:98` (**106 icons total**, grid-aligned at `28 + col*56`, `28 + row*56`).
  - Refined `Switch` variant `Checked=True, State=Disabled` (`3:5090`) so policy-locked enabled switches render with knob on the right over a muted accent track.
  - Applied unified `GlobalHeader` (`Shell=Platform`, `6:16544`) + `Pagination` (`6:16566`), created Platform-isolated overlays (`29:73885`, `29:74020`, `29:74079` on `6:16699`) + mobile shell masters (`29:74098`, `29:74179` on `2:507`), and extended shared system components (`6:16222`, `6:16357`, `6:16699`).
- **Screens Delivered on `01 Platform Admin` (`2:2`):** **55 frames** total across Sections `01`–`11` (**41** Desktop `1440×900` / `1280×800`, **2** Tablet `1024×768` & `768×1024`, **12** Mobile `360/390/430`), wired across **1.029 interactive triggers** and **3 Flow Starting Points** (refined in [handoff-platform-refinement.md](handoff-platform-refinement.md)).
- **Related IDs:** `UI-PL-12` s.d. `UI-PL-22` · `R19 (proposal)`, `R02/R18`

---

## 1. Reorganized Superadmin Information Architecture (`PlatformSideNav`, `2:754`)

| Nav Group | Nav Item (`Nav/*`) | Active Variant | Primary UI Destination(s) |
|---|---|---|---|
| **UTAMA** | `Ringkasan` (`Nav/Ringkasan`) | `Active=Ringkasan` (`2:508`) | `UI-PL-01` |
| **UTAMA** | `Analitik Platform` (`Nav/Analitik`) | `Active=Analitik` (`5:11612`) | `UI-PL-17` (cross-links to `UI-PL-16`) |
| **ORGANISASI & PENGGUNA** | `Organisasi` (`Nav/Organisasi`) | `Active=Organisasi` (`2:549`) | `UI-PL-02`–`05`, `UI-PL-12` (Lifecycle) |
| **ORGANISASI & PENGGUNA** | `Gerai` (`Nav/Gerai`) | `Active=Gerai` (`2:590`) | `UI-PL-06`–`08` |
| **ORGANISASI & PENGGUNA** | `Pengguna & Akses` (`Nav/Akses`) | `Active=Akses` (`2:631`) | `UI-PL-09`, `UI-PL-13` (User Directory + Operator Tab + Drawer) |
| **FITUR, AI & LAYANAN** | `Fitur & AI` (`Nav/FiturAI`) | `Active=FiturAI` (`5:11686`) | `UI-PL-14`, `UI-PL-14 Proposal`, `UI-PL-15`, `UI-PL-16` |
| **FITUR, AI & LAYANAN** | `Pusat Bantuan` (`Nav/Bantuan`) | `Active=Bantuan` (`5:11760`) | `UI-PL-18` |
| **FITUR, AI & LAYANAN** | `Pengumuman` (`Nav/Pengumuman`) | `Active=Pengumuman` (`5:11834`) | `UI-PL-20` |
| **KEAMANAN & SISTEM** | `Kesehatan Sistem` (`Nav/Kesehatan`) | `Active=Kesehatan` (`5:11908`) | `UI-PL-19` |
| **KEAMANAN & SISTEM** | `Keamanan & Audit` (`Nav/Audit`) | `Active=Audit` (`2:672`) | `UI-PL-10` (Audit Log + 403/Recovery), `UI-PL-21` (Policies) |
| **KEAMANAN & SISTEM** | `Pengaturan Global` (`Nav/Pengaturan`) | `Active=Pengaturan` (`5:11982`) | `UI-PL-22` |
| **HEADER (`PlatformAccountMenu`)** | `Akun & Keamanan Operator` | `Active=Akun` (`2:713`) | `UI-PL-11` (footer sidebar duplikat dihapus dari `PlatformSideNav`) |

---

## 2. UX-01B Screen & Node Mapping (`01 Platform Admin`, `2:2`)

### Section 06 (`6:13008`) — Organization Lifecycle & Platform User Management

| UI ID | Route / Surface | Figma Frame Name & Node ID | Functional Scope & Isolation Guardrails |
|---|---|---|---|
| **UI-PL-12** | `/platform/organizations/:id/lifecycle` | `UI-PL-12 / Siklus Hidup Organisasi / 1440x900 / Panel & Timeline` (`6:13020`) | 5-step lifecycle stepper (`Draf`, `Uji Coba 14 Hari`, `Aktif`, `Ditangguhkan`, `Siap Diarsipkan`), active transition impact banner, immutable lifecycle history table, and organization quota summary (`KNB-MKS`). |
| **UI-PL-12 (Dialog)** | Modal over Lifecycle | `UI-PL-12 / Pengajuan Arsip Organisasi / 1440x900 / Dialog Konfirmasi` (`6:13199`) | 500px archival confirmation dialog requiring typed org code (`KNB-MKS`) + audit reason; preserves 5-year read-only sales & ledger retention. |
| **UI-PL-13** | `/platform/users` | `UI-PL-13 / Direktori Pengguna Platform / 1440x900 / Default` (`6:13396`) | Cross-tenant user directory showing masked emails (`r***i@ksuharapan.id`), roles, org scope, MFA badges (`MFA Aktif`, `MFA Wajib`, `Belum Aktif`), and status (`Aktif`, `Terkunci Sementara`). Excludes passwords and tenant POS operations. |
| **UI-PL-13 (Drawer)** | Slide-over from `Kelola` | `UI-PL-13 / Detail & Kontrol Akun Pengguna / 1440x900 / Drawer Keamanan` (`6:13609`) | 440px security drawer for account recovery/protection (`Paksa Keluar Semua Sesi`, `Kirim Tautan Atur Ulang Sandi`, `Kunci Sementara Akun Ini`, `Lihat Jejak Audit Akun →`) separating account security from internal store cashier roles. |
| **UI-PL-13 (Operator)** | Tab `Operator Platform (2)` | `UI-PL-13 / Operator Platform & Batas Izin / 1440x900 / Tab Operator` (`29:84068`) | Lists `Bagus Prasetyo` (Superadmin Utama) & `Larasati Putri` (Operator Bantuan & Audit Baca-Saja) with explicit `Matriks Batas Wewenang Operator Platform` (`Diizinkan` vs `Dilarang Keras` on POS cash/stock/PII). |

### Section 07 (`6:13863`) — Feature Control, Monetization Proposal & AI Services

| UI ID | Route / Surface | Figma Frame Name & Node ID | Functional Scope & Isolation Guardrails |
|---|---|---|---|
| **UI-PL-14** | `/platform/features` | `UI-PL-14 / Manajemen Fitur & Rilis / 1440x900 / Default` (`6:13868`) | Cross-platform capability flags unified under a 4-tab bar: `Katalog & Pesan Ambil di Toko` (`2 / 4 Organisasi Aktif`), `Asisten Belanja AI` (Pilot `2`), `QRIS Dinamis` (`Terkunci Kebijakan` OFF), `Paket Langganan` (`Usulan — Belum Aktif`). |
| **UI-PL-14 (Proposal)** | Tab `Paket & Langganan (Proposal)` | `UI-PL-14 / Paket, Langganan & Monetisasi (Proposal) / 1440x900 / Proposal Review` (`6:14048`) | Warning-bannered proposal review comparing `Paket Rintisan`, `Koperasi Standar` (`Rp 299.000/gerai/bln`), and `Multi-Gerai Skalabel` (`Rp 549.000/gerai/bln`), explicitly disabling live billing/collection until approved. |
| **UI-PL-15** | `/platform/ai/config` | `UI-PL-15 / Konfigurasi Penyedia AI & Batas / 1440x900 / Default` (`6:14242`) | Provider selection (`Google Gemini API`), primary (`gemini-2.5-flash` at `410 ms`) & fallback (`gemini-2.5-flash-lite` `92 ms`) routing, masked vault (`••••••••••••••8F4A`), `Uji Koneksi API` & `Rotasi Kunci API`, timeout fallback (`> 45 dtk`), and daily quota settings. |
| **UI-PL-15 (History)** | Drawer from `Uji Koneksi API` | `UI-PL-15 / Riwayat Konfigurasi & Uji Koneksi AI / 1440x900 / Panel Riwayat` (`29:84410`) | 440px drawer displaying live connection test latency (`410 ms` / `92 ms`), timeout fallback simulation (`> 45 detik`, `0` failed orders), and key rotation / quota change audit trail. |
| **UI-PL-16** | `/platform/ai/usage` | `UI-PL-16 / Penggunaan & Biaya AI / 1440x900 / Default` (`6:14422`) | Aggregate 30-day metrics (`48.920` queries, `18,4 Jt` tokens, `Rp 1.482.000` estimated cost, `1` store nearing quota at `84%`) + 4-organization table excluding customer chat transcripts. |

### Section 08 (`6:14640`) — Platform Analytics, Support Center & System Health

| UI ID | Route / Surface | Figma Frame Name & Node ID | Functional Scope & Isolation Guardrails |
|---|---|---|---|
| **UI-PL-17** | `/platform/analytics` | `UI-PL-17 / Analitik Platform / 1440x900 / Default` (`6:14649`) | Tenant-isolated adoption & volume summary (`2 dari 4` active orgs, `2 dari 5` public storefronts, `3.220` completed orders without unverified growth deltas, `99,4%` availability), horizontal org meters, and `13` pending pickup payment orders separated cleanly. |
| **UI-PL-18** | `/platform/support` | `UI-PL-18 / Pusat Bantuan & Eskalasi Organisasi / 1440x900 / Default` (`6:14837`) | Status chips (`Terbuka (3)`, `Menunggu Balasan Organisasi (2)`, `Selesai (19)`), ticket thread (`#TKT-104`, `#TKT-103`, `#TKT-102`), time-bounded `Diagnostik Baca-Saja` consent box, operator reply, and escalation link to `#INC-2026-07`. |
| **UI-PL-19** | `/platform/health` | `UI-PL-19 / Kesehatan Sistem & Integrasi / 1440x900 / Default` (`6:15026`) | 30-day uptime banner (`99,94%`), dependency table (`API Inti`, `Basis Data`, `Gateway AI` `410 ms` `Lambat Ringan`, `Antrean Notifikasi`, `Penyimpanan Aset`), plus active incident summary card `INC-2026-07`. |
| **UI-PL-19 (Drawer)** | Drawer from `Kelola Insiden` | `UI-PL-19 / Manajemen Insiden & Pemulihan / 1440x900 / Drawer Insiden` (`29:86290`) | 440px drawer for `#INC-2026-07` tracking impacted AI capabilities vs normal POS/catalog, verified fallback recovery (`Flash Lite` `92 ms`), incident timeline (`09:40`–`10:08`), and direct announcement publish link. |

### Section 09 (`6:15213`) — Announcements, Security Policies & Global Settings

| UI ID | Route / Surface | Figma Frame Name & Node ID | Functional Scope & Isolation Guardrails |
|---|---|---|---|
| **UI-PL-20** | `/platform/announcements` | `UI-PL-20 / Pengumuman Platform / 1440x900 / Default` (`6:15218`) | Broadcast directory aligned to active orgs/admins (`Organisasi Aktif (2)` / `2 / 2 org aktif`, `Admin Organisasi & Gerai` / `4 admin`) + workspace banner preview & composer (`Pemeliharaan Terjadwal Akhir Pekan`). |
| **UI-PL-21** | `/platform/security` | `UI-PL-21 / Kebijakan Keamanan Platform / 1440x900 / Default` (`6:15375`) | Paired 3-tab group (`Log Audit Platform`, `Kebijakan Keamanan`, `Peringatan Akses (1) -> 29:78807`): MFA mandates, locked 10-char password minimum, idle TTL (`8 Jam`), brute-force lockout (`5x -> 15 menit` targeting `Andi Setiawan`), locked log redaction switch. |
| **UI-PL-22** | `/platform/settings` | `UI-PL-22 / Pengaturan Global Platform / 1440x900 / Default` (`6:15525`) | Astryx Settings sub-nav (`Umum & Regional`, `Retensi Audit & Data`, `Mode Pemeliharaan`, `Monetisasi (Proposal)`) configuring IDR/WIB defaults, 5-year retention, and maintenance mode trigger. |
| **UI-PL-22 (Dialog)** | Modal from `Mode Pemeliharaan` | `UI-PL-22 / Mode Pemeliharaan & Retensi / 1440x900 / Dialog Konfirmasi Ganda` (`29:86648`) | Double-confirm dialog warning of `13` pending orders & active POS shifts, requiring typed `"AKTIFKAN PEMELIHARAAN"` phrase + downtime banner reason before activation. |

### Section 10 (`6:15672`) — Responsive Mobile (`390×844`)

| UI ID | Mobile Frame & Node ID | Adaptation Highlights |
|---|---|---|
| **UI-PL-17 (Mobile)** | `UI-PL-17 / Analitik & Biaya AI / 390x844 / Mobile` (`6:15673`) | Isolation banner, 2×2 platform (`2 dari 4`, `2 dari 5`) & AI cost stat grid (`48.920`, `Rp 1.482.000`), highest AI quota alert card (`84%`), `PlatformMobileTopBar` + 4-tab `PlatformMobileBottomNav`. |
| **UI-PL-13 (Mobile)** | `UI-PL-13 / Pengguna Platform / 390x844 / Mobile` (`6:15728`) | Filter chips (`Semua (8)`, `Admin (4)`, `Terkunci (1)`) and stacked user cards displaying masked emails, MFA pills, and `Kontrol Akses` CTA. |
| **UI-PL-19 (Mobile)** | `UI-PL-19 / Kesehatan Sistem / 390x844 / Mobile` (`6:15805`) | Uptime summary banner (`99,94%`) and stacked latency/error cards (`410 ms` Gemini AI `Lambat Ringan`) per service dependency. |
| **UI-PL-18 (Mobile)** | `UI-PL-18 / Pusat Bantuan / 390x844 / Mobile` (`6:15867`) | Stacked ticket cards (`#TKT-104`, `#TKT-103`, `#TKT-102`) with priority badge and full-width `Buka Tiket` button. |

### Section 11 (`6:19148`) — Responsive Matrix (`1280`, Tablet `1024/768`, Mobile `360/390/430`)

| UI ID | Viewport & Frame Name | Node ID | Adaptation Highlights |
|---|---|---|---|
| **UI-PL-01 (1280)** | `UI-PL-01 / Ringkasan Platform / 1280x800 / Sidebar Ciut` | `6:19149` | `PlatformSideNav Active=Collapsed` (`72px`), `GlobalHeader` (`Width=1208`), actionable KPI row & priority queue without breakpoint copy. |
| **UI-PL-17 (1024)** | `UI-PL-17 / Analitik Platform / 1024x768 / Tablet Lanskap` | `6:19287` | Collapsed rail (`72px`, wired across all 10 nav items) + `952px` landscape analytics grid (`3.220` pesanan, 4-org meter list). |
| **UI-PL-02 (768)** | `UI-PL-02 / Daftar Organisasi / 768x1024 / Tablet Potret` | `6:19366` | Drawer toggle topbar + full-width 4-organization cards replacing dense multi-column desktop table. |
| **UI-PL-01 (Drawer)** | `UI-PL-01 / Navigasi Laci Seluler / 390x844 / Drawer Terbuka` | `6:19403` | Slide-over `260px` grouped navigation drawer (`ORGANISASI & PENGGUNA`, no duplicate account footer) over `UI-PL-01 Mobile`. |
| **UI-PL-19 (360)** | `UI-PL-19 / Kesehatan Sistem / 360x800 / Mobile Kecil` | `6:19485` | Narrow-screen stacked service status cards with unified `PlatformMobileTopBar` and zero horizontal overflow. |
| **UI-PL-13 (430)** | `UI-PL-13 / Pengguna Platform / 430x932 / Mobile Lebar` | `6:19513` | Wide mobile stacked directory (`8 akun & undangan · 3 MFA aktif`) using `PlatformMobileTopBar` + `PlatformMobileBottomNav`. |

---

## 3. Prototype Flows & Visual QA Fixes Applied

- **Flow Starting Points on `01 Platform Admin` (`2:2`):**
  - `Superadmin — Platform & Lifecycle (Desktop)` (`2:1486`)
  - `Superadmin — Mobile UX-01 (390)` (`2:4621`)
  - `Superadmin — Ekstensi Analitik & Ops (Mobile 390)` (`6:15673`)
  - Total wired transitions on `01 Platform Admin`: **1.029** interactive triggers spanning UX-01, UX-01B, 4 separated Platform overlay frames (`6:17944`, `29:81120..22`) consistently wired across all 41 desktop frames, unified `UI-PL-04` 4-tab workspace, operator & 403 boundary flows, AI config/history drawer, incident recovery drawer, double-confirm maintenance dialog, and `PlatformMobileTopBar` / `PlatformMobileBottomNav` / drawer flows.
- **Visual QA Verification & Refinement Pass Fixes:**
  - See [handoff-platform-refinement.md](handoff-platform-refinement.md) for the complete before/after visual comparison gallery, fixture reconciliation (`4` orgs / `5` stores / `8` accounts / `3.220` completed orders / `410 ms` AI latency), stray node removal, overlay isolation, and 7 verified end-to-end journeys (`0` overflows, `0` non-standard fonts, `0` broken destinations).

---

## 4. Open Policy Decisions (Pending Owner Approval)

1. **Subscription, Billing & Monetization (`UI-PL-14 Proposal`):** All pricing tiers, store/token limits, automated invoicing, and auto-suspend billing behaviors are strictly non-live design proposals requiring product owner sign-off before engineering or payment gateway integration.
2. **Permanent Organization Archival & Data Retention (`UI-PL-12`):** Exact archival eligibility criteria (e.g., open shifts/unsettled orders check) and 5-year read-only ledger retention window require formal legal/owner approval.
3. **Cross-Tenant Support Diagnostic Consent (`UI-PL-18`):** Clarify the temporary read-only diagnostic authorization handshake required before support operators inspect store logs.
4. **AI Daily Cost Alerting & Hard Cap Behavior (`UI-PL-15` / `UI-PL-16`):** Confirm whether hitting `100%` daily organization AI token quota auto-switches that store to regular catalog search smoothly vs notifying Store Admin in-app.
