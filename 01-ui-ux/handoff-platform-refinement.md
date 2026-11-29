# UI/UX Handoff — Platform Admin Targeted Refinement Pass (UX-01 & UX-01B)

- **Status:** **DRAFT / PENDING PRODUCT OWNER REVIEW** (Gate `G1` in [delivery-gates.md](../delivery-gates.md) remains **Pending**; no frontend or backend code generated)
- **Date:** 27 November 2026 (Fixture baseline: `27 Nov 2026`, `~10:15 WIB`)
- **Scope:** Targeted refinement of **UX-01** (`UI-PL-01` s.d. `UI-PL-11`) and **UX-01B** (`UI-PL-12` s.d. `UI-PL-22`) on page `01 Platform Admin` (`2:2`) in Figma file `Ritel POS — UI/UX` (`e7EEYLU4Z3V6CxIwEXPoXw`), plus isolated Platform shell/overlay masters on `00 Foundations & Components` (`0:1`).
- **Out-of-Scope & Isolation Guarantee:** Page `02 Staff Admin` (`2:3`, `UX-02`–`UX-09`) and shared Workspace overlay masters (`CommandPalette` `6:16797`, `NotificationPopover` `6:16878`, `AccountMenu` `6:16898`, `WorkspaceSideNav` `3:5908`, `GlobalHeader Shell=Workspace`) were **not modified**.
- **Orchestration Summary:** Executed by 3 specialized subagents + 1 coordinating Main Agent across 2 verification waves:
  - **Subagent 01:** Visual Design, Navigation & Responsive Architecture
  - **Subagent 02:** Platform Management Workflows (`UI-PL-03`–`UI-PL-09`, `UI-PL-12`–`UI-PL-22`)
  - **Subagent 03:** Semantic QA, Tenant Isolation, Accessibility & End-to-End Journeys
  - **Main Agent:** Shared Component Governance, Cross-Canvas Audit, Visual QA Captures & Documentation Handoff

---

## 1. Canvas & Verification Metrics Summary

| Metric | Before Pass | After Pass (Wave 2 Verified) |
|---|---|---|
| Sections on `01 Platform Admin` (`2:2`) | 11 | **11** |
| Total Screen Frames on `2:2` | 43 | **55** (`41` Desktop `1440×900` / `1280×800`, `2` Tablet `1024/768`, `12` Mobile `360/390/430`) |
| Interactive Prototype Triggers on `2:2` | 513 | **1.029** |
| Flow Starting Points on `2:2` | 3 (`2:1486`, `2:4621`, `6:15673`) | **3** (`2:1486`, `2:4621`, `6:15673`) |
| Stray Top-Level Non-`SECTION` Nodes on `2:2` | 4 (`7:21906`, `29:69537`, `29:69547`, `29:69548`) | **0** (all non-section leftovers removed) |
| Child Bounding-Box Overflows (`absBoundingBox`) | Unchecked / present in `UI-PL-04/05/08/20` | **0** across all 55 frames |
| Non-Standard Fonts (`!= Figtree / IBM Plex Mono`) | Present in drifted layers | **0** across all text layers |
| Broken Prototype Destination IDs | Unchecked | **0** across all 1.029 triggers |
| Desktop `GlobalHeader` Trigger Mismatches | Shared/mixed targets | **0** across all 41 desktop frames |
| Verified End-to-End User Journeys | Link-count only | **7 / 7 journeys** traced and verified from live node edges |
| Vector Icons in `2:98` (`RAUT Icons — Tipis`) | 97 / 102 (doc mismatch) | **106** components verified live |

---

## 2. Canonical Platform Fixture (Cross-Screen Reconciliation)

All 55 screens and 4 Platform overlays share one internally consistent dataset (dated **27 November 2026**, **10:08–10:15 WIB**):

- **Organisasi (`4` total: `2` Aktif, `1` Menunggu Aktivasi, `1` Ditangguhkan):**
  1. **Koperasi Serba Usaha Harapan** (`KSU-HPN`, Sleman, DIY) — `Aktif` — `2` gerai (`Toko Harapan Pusat` `/s/harapan-pusat` `Publik`, `Unit Sembako Barat` `/s/sembako-barat` `Draf` (keputusan UX-13B menetapkan slug ini kanonik; `/s/harapan-barat` dari snapshot refinement menjadi alias lama; teks Figma diselaraskan 27 Nov 2026)) — `2` admin (`Ratna Sari` `r***i@ksuharapan.id` `Aktif` / `MFA Aktif`, `Andi Setiawan` `a***n@ksuharapan.id` `Terkunci Sementara` 15 mnt sejak `27 Nov 08:15` karena 5× gagal masuk) + `1` undangan cabang (`Dewi Anggraini` `d***i@ksuharapan.id` `Menunggu Aktivasi` `27 Nov 08:45`). Volume 30 hr: `1.840` pesanan selesai, `28.410` kueri AI (`10,6 Jt` token, est. `Rp 854.000`, `84%` kuota harian `210 rb / 250 rb`).
  2. **Koperasi Tani Sejahtera** (`KTS-JBR`, Jember, Jatim) — `Aktif` — `1` gerai (`Gerai Pangan Sejahtera` `/s/pangan-sejahtera` `Publik`) — `1` admin tunggal terlindung (`Hendra Wijaya` `h***a@tanisejahtera.id`, `Belum MFA`, `2` sesi aktif). Volume 30 hr: `1.190` pesanan selesai, `20.510` kueri AI (`7,8 Jt` token, est. `Rp 628.000`, `61%` kuota harian).
  3. **Koperasi Warga Mandiri** (`KWM-BDG`, Bandung, Jabar) — `Menunggu Aktivasi` — `1` gerai (`Warung Warga Cibiru` `/s/warga-cibiru` `Draf`) — `0` admin aktif + `1` undangan kedaluwarsa (`Siti Aminah` `s***h@wargamandiri.id`, kedaluwarsa `24 Nov 09:30`).
  4. **Koperasi Nelayan Bahari** (`KNB-MKS`, Maros, Sulsel) — `Ditangguhkan` (`20 Nov 2026`) — `1` gerai (`Gerai Pesisir Maros` `/s/pesisir-maros` `Nonaktif`) — `1` admin ditangguhkan (`Arman Hakim` `a***m@nelayanbahari.id`). `190` pesanan historis, `0` kueri AI aktif.
  *(Draft pembuatan organisasi baru `Koperasi Desa Maju Bersama` / `KDM-SBY` hanya muncul sebagai isi form di `UI-PL-03`.)*
- **Ringkasan Agregat Platform:** `4` organisasi, `5` gerai (`2` Publik, `2` Draf, `1` Nonaktif), `8` akun & undangan (`4` Admin Org + `2` Undangan + `2` Operator Platform: `Bagus Prasetyo` `Superadmin Utama` & `Larasati Putri` `Operator Bantuan & Audit Baca-Saja` · `3` MFA aktif), `3.220` pesanan selesai 30 hr (tanpa klaim pertumbuhan `+14%`), `13` pesanan menunggu pelunasan (`9` di Toko Harapan Pusat selaras dengan `fixture-ux07-ux09.md` + `4` di Gerai Pangan Sejahtera), `48.920` kueri AI / `18,4 Jt` token / est. `Rp 1.482.000`, latensi Gateway AI **`410 ms` (`Lambat Ringan`)** (model utama `gemini-2.5-flash`, cadangan `gemini-2.5-flash-lite` `92 ms`), `3` tiket terbuka (`#TKT-104`, `#TKT-103`, `#TKT-102`) + `2` menunggu balasan org (`#TKT-099`, `#TKT-097`) + `19` selesai, dan `18` peristiwa log audit 7 hari (`AUD-20261127-0041`, `AUD-20261127-0042`).

---

## 3. Resolved Issues by Workstream

### A. Visual Design, Information Architecture & Navigation (Subagent 01 + Main Agent)
1. **Isolated Platform Masters in `00 Foundations & Components` (`0:1`):**
   - Removed the duplicated footer account block from all 13 variants of `PlatformSideNav` (`2:754`), consolidated operator account access into `GlobalHeader` → `PlatformAccountMenu`, and renamed sidebar group `TENANT & PENGGUNA` → `ORGANISASI & PENGGUNA`.
   - Updated `GlobalHeader` (`6:16544`) Platform variants (`6:16442` `1192px`, `6:16509` `1208px`) to `Semua Organisasi (4)` / `Lintas Organisasi` / `Cari organisasi, gerai, atau menu...` without altering `Shell=Workspace` for `02 Staff Admin`.
   - Created Platform-only overlay & mobile shell components (`PlatformCommandPalette` `29:73885`, `PlatformNotificationPopover` `29:74020`, `PlatformAccountMenu` `29:74079` inside `6:16699`; `PlatformMobileTopBar` `29:74098` & 4-variant `PlatformMobileBottomNav` `29:74179` inside `2:507`).
2. **Removed Composite Showcase Overlays & Built 4 Separate Desktop Overlay States:**
   - Refactored `6:17944` to a clean `CommandPalette` overlay (`UI-PL-01 / Pencarian Cepat Platform`, free of `Menu Akun` overlap, toast clash, and fake store stock results).
   - Added dedicated desktop frames for `OrganizationSwitcher` (`29:81120`), `NotificationPopover` (`29:81121`), and `AccountMenu` (`29:81122`).
3. **Actionable Control Center (`UI-PL-01` & `UI-PL-01 Mobile`):**
   - Redesigned `2:1486` from passive KPI summary into an operational platform control center featuring the 4-row `Antrean Tindak Lanjut Platform` (expired invite `KWM-BDG`, ready-to-check draft store `Unit Sembako Barat`, locked account `Andi Setiawan`, AI `410 ms` & `#TKT-104`), `Kesiapan & Status Layanan`, and `Aktivitas Audit Terbaru`.
   - Created missing mobile counterpart `29:85546` (`UI-PL-01 / Ringkasan Platform / 390x844 / Mobile`) paired bidirectionally with the slide-over mobile drawer (`6:19403`).
4. **Pagination, Banners, Responsive Shell & Copy Cleanup:**
   - Removed duplicated/extra pagination on `2:1752`, fixed `Button` `State=Disabled` (`2:329`) on single-page and page-1 pagination bars (`2:3879`, `6:14422`, `6:13396`), aligned breadcrumbs and action rows on `2:3474`, `6:14649`, and `2:4539`.
   - Unified all mobile screens (`05`, `10`, `11`) onto `PlatformMobileTopBar` + 4-tab `PlatformMobileBottomNav` and eliminated leaked engineering viewport copy (`(Mode Layar 1280px · Sidebar Ciut)`, `(360px)`, `(430px)`).
   - Removed 4 stray non-Platform frames accidentally placed at root `2:2` (`7:21906`, `29:69537`, `29:69547`, `29:69548`) plus 5 intermediate Wave-1 leftover scraps (`29:76560`, `29:77998`, `29:78545`, `29:80537`, `29:80543`).

### B. Platform Management Workflows (Subagent 02)
1. **Centralized Organization Workspace & Onboarding (`UI-PL-03`, `UI-PL-04`, `UI-PL-05`):**
   - Split `UI-PL-04` into 4 navigable tabs: `Ringkasan & Kesiapan` (`2:2143`), `Gerai & Kesiapan (2)` (`29:79494`), `Kuota & Fitur` (`29:79852`), and `Siklus Hidup & Akses (3)` (`29:80170`), synced to backdrop tabs on `UI-PL-05` (`2:2287`).
   - Added 4-step organization onboarding & readiness checklists across `UI-PL-03` (`2:1981`) and `UI-PL-04` (`4 / 4 Siap Operasional`).
2. **Store Publication Readiness & Safe Draft Defaults (`UI-PL-07`, `UI-PL-08`):**
   - Added 4-point storefront publication readiness previews (`2:3666`) and checklists (`2:3758`, `4/4 Terpenuhi`) distinguishing `Publik` vs `Draf (Belum Publik)`. Fixed right-column width overflow (`1192px → 1128px`) on `2:2143` and `2:3758`.
3. **Platform Operators, Permission Matrix & Access Protection (`UI-PL-09`, `UI-PL-13`):**
   - Added `UI-PL-13 / Operator Platform & Batas Izin` (`29:84068`) detailing `Bagus Prasetyo` & `Larasati Putri` plus an explicit `Diizinkan` vs `Dilarang Keras` boundary matrix preventing operator access to store cashiers, stock opname, and customer PII.
   - Completed Last-Admin protection notices (`UI-PL-09` `Hendra Wijaya`) and lockout security controls drawer (`6:13609`, `Andi Setiawan` / session force-logout / password reset).
4. **AI Routing, Fallback Testing & Change History (`UI-PL-14`, `UI-PL-15`, `UI-PL-16`):**
   - Unified the 4 tabs across `UI-PL-14` (`6:13868`, `6:14048`), `UI-PL-15` (`6:14242`), and `UI-PL-16` (`6:14422`).
   - Added `UI-PL-15 / Riwayat Konfigurasi & Uji Koneksi AI` drawer (`29:84410`) showing primary latency (`410 ms`), fallback (`92 ms`), timeout failover verification (`> 45 detik`, `0` failed orders), and key rotation history (`••••8F4A`).
5. **Contextual Support, Incident Drawer, Broadcast Preview & Maintenance Guard (`UI-PL-18` s.d. `UI-PL-22`):**
   - Added conversation thread, time-bounded `Diagnostik Baca-Saja` consent panel (`Ratna Sari s.d. 28 Nov 10:00 WIB`), internal operator notes, and incident escalation link on `UI-PL-18` (`6:14837`).
   - Created `UI-PL-19 / Manajemen Insiden & Pemulihan` drawer (`29:86290`) linked to `#INC-2026-07` and `UI-PL-20` announcement broadcasting (`6:15218`).
   - Created `UI-PL-22 / Mode Pemeliharaan & Retensi / Dialog Konfirmasi Ganda` (`29:86648`) requiring typed `"AKTIFKAN PEMELIHARAAN"` phrase with impact warning covering `13` pending orders and active shifts.

### C. Semantic QA, Tenant Isolation, Accessibility & Security (Subagent 03 + Wave 2)
1. **Cross-Canvas Tenant Isolation & Boundary Screen (`UI-PL-10`):**
   - Purged leaked store inventory items (`Opname OPN-2026-019`) from Superadmin `CommandPalette` (`6:17944`) and announcements (`6:15218`).
   - Translated technical `snake_case` payload & `Read-Only` English badge inside `UI-PL-10 Detail Event` (`2:4364`) into natural Indonesian (`Catatan Permanen`, `Ringkasan Perubahan (Aman)`, `Redaksi Otomatis`).
   - Created `UI-PL-10 / Pembatasan Akses & Pemulihan / 1440x900 / 403 & Recovery` (`29:78807`) illustrating read-only operator (`Larasati Putri`) zero-leak denial (`AUD-20261127-0042`), recovery actions, and visible `Focus/Ring` focus styling.
2. **Global Header Trigger Standardization & Accessibility Cleanups:**
   - Standardized all **41 desktop frames** so every header trigger routes cleanly to `29:81120` (`OrganizationSwitcher`), `6:17944` (`CommandPalette`), `29:81121` (`NotificationPopover`), `29:81122` (`AccountMenu`), and `6:19149`/`2:1486` (`SidebarToggle`), plus repaired `Peringatan Akses (1)` tab routing on `2:4223`/`2:4364` → `29:78807`, mobile drawer `MobileMenuButton` (`6:19403` → `29:85546`), tablet `1024` rail links (`6:19287`), and empty-state CTAs (`2:1662` → `2:1981`).
   - Eliminated click-trap reactions on background `MainContent` (`6:15375`), standardized locked-account attribution (`Andi Setiawan`), cleared hidden stale helper strings (`Gunakan kode unik...`), and harmonized status badges (`Aktif`, `Menunggu Aktivasi`, `Ditangguhkan`, `Publik`, `Draf`, `Draf (Belum Publik)`, `Terkunci Sementara`, `Lambat Ringan`).
3. **Verified All 7 End-to-End User Journeys:**
   - Verified clickable node paths from `2:1486`, `2:4621`, and `6:15673` across Org Onboarding -> Store Readiness -> Admin Invite -> Operator Boundary/403 -> Feature/AI Failover -> Analytics/Support/Incident -> Audit/Archive/Maintenance Double-Confirm -> Responsive Mobile/Tablet switching.

---

## 4. Before & After Screenshot Comparison

All before captures are stored in [assets/platform-refinement/before/](assets/platform-refinement/before/) (41 PNGs) and post-Wave-2 captures in [assets/platform-refinement/after/](assets/platform-refinement/after/) (55 PNGs, covering every frame on `2:2`).

### A. Refined Core & Workflow Screens (Before vs After)

| Screen ID | Key Improvements | Before | After |
|---|---|---|---|
| **UI-PL-01** Dashboard | Redesigned from passive KPIs into actionable queue, reconciled `2 dari 4` / `2 dari 5` / `2 Tertunda` / `410 ms`, removed footer duplication | ![UI-PL-01 Before](assets/platform-refinement/before/ui-pl-01-dashboard.png) | ![UI-PL-01 After](assets/platform-refinement/after/ui-pl-01-dashboard.png) |
| **UI-PL-01** Overlays (`⌘K`) | Separated tangled composite overlays; purged store inventory `Opname OPN-2026-019` | ![UI-PL-01 Overlays Before](assets/platform-refinement/before/ui-pl-01-overlays.png) | ![UI-PL-01 Command Palette After](assets/platform-refinement/after/ui-pl-01-overlays.png) |
| **UI-PL-01** 1280 Ciut | Removed `(Mode Layar 1280px · Sidebar Ciut)` copy & updated KPIs/queue | ![UI-PL-01 1280 Before](assets/platform-refinement/before/ui-pl-01-1280.png) | ![UI-PL-01 1280 After](assets/platform-refinement/after/ui-pl-01-1280.png) |
| **UI-PL-01** Mobile Drawer | Renamed group `ORGANISASI & PENGGUNA`, removed footer duplication, overlaid on `UI-PL-01 Mobile` | ![UI-PL-01 Drawer Before](assets/platform-refinement/before/ui-pl-01-mobile-drawer.png) | ![UI-PL-01 Drawer After](assets/platform-refinement/after/ui-pl-01-mobile-drawer.png) |
| **UI-PL-02** Organisasi | Removed duplicated bottom pagination, disabled single-page nav, aligned 4 orgs | ![UI-PL-02 Before](assets/platform-refinement/before/ui-pl-02-org-list.png) | ![UI-PL-02 After](assets/platform-refinement/after/ui-pl-02-org-list.png) |
| **UI-PL-02** Tablet & Mobile | Reconciled 4 orgs & expired `Siti Aminah` invite status on responsive cards | ![UI-PL-02 Mobile Before](assets/platform-refinement/before/ui-pl-02-mobile.png) | ![UI-PL-02 Mobile After](assets/platform-refinement/after/ui-pl-02-mobile.png) |
| **UI-PL-03** Buat Org | Added 4-stage onboarding preview card alongside validated org form | ![UI-PL-03 Before](assets/platform-refinement/before/ui-pl-03-org-new.png) | ![UI-PL-03 After](assets/platform-refinement/after/ui-pl-03-org-new.png) |
| **UI-PL-04** Detail Org | Upgraded into 4-tab centralized workspace + `4 / 4 Siap Operasional` checklist; fixed overflow | ![UI-PL-04 Before](assets/platform-refinement/before/ui-pl-04-org-detail.png) | ![UI-PL-04 After](assets/platform-refinement/after/ui-pl-04-org-detail.png) |
| **UI-PL-05** Status Org | Synced backdrop tabs with `UI-PL-04`, added `Usulan Kebijakan` badge & impact box | ![UI-PL-05 Before](assets/platform-refinement/before/ui-pl-05-status-dialog.png) | ![UI-PL-05 After](assets/platform-refinement/after/ui-pl-05-status-dialog.png) |
| **UI-PL-06** Daftar Gerai | Added Organization filter, 5-store reconciliation, consistent result badge | ![UI-PL-06 Before](assets/platform-refinement/before/ui-pl-06-stores.png) | ![UI-PL-06 After](assets/platform-refinement/after/ui-pl-06-stores.png) |
| **UI-PL-07** Buat Gerai | Added 4-check publication preview & refined `Draf (Belum Publik)` status | ![UI-PL-07 Before](assets/platform-refinement/before/ui-pl-07-store-new.png) | ![UI-PL-07 After](assets/platform-refinement/after/ui-pl-07-store-new.png) |
| **UI-PL-08** Detail Gerai | Added `4/4 Terpenuhi` Store Readiness Checklist & fixed card measure overflow | ![UI-PL-08 Before](assets/platform-refinement/before/ui-pl-08-store-detail.png) | ![UI-PL-08 After](assets/platform-refinement/after/ui-pl-08-store-detail.png) |
| **UI-PL-09** Akses Admin | Added Last-Admin protection alert, pending invite preview card, disabled pagination | ![UI-PL-09 Before](assets/platform-refinement/before/ui-pl-09-access.png) | ![UI-PL-09 After](assets/platform-refinement/after/ui-pl-09-access.png) |
| **UI-PL-10** Detail Audit | Replaced English `Read-Only` & `snake_case` payload with Indonesian `Ringkasan Perubahan (Aman)` | ![UI-PL-10 Detail Before](assets/platform-refinement/before/ui-pl-10-audit-detail.png) | ![UI-PL-10 Detail After](assets/platform-refinement/after/ui-pl-10-audit-detail.png) |
| **UI-PL-11** Akun Superadmin | Moved entry point from sidebar footer to header `PlatformAccountMenu` & added MFA Wajib section | ![UI-PL-11 Before](assets/platform-refinement/before/ui-pl-11-account.png) | ![UI-PL-11 After](assets/platform-refinement/after/ui-pl-11-account.png) |
| **UI-PL-12** Siklus & Arsip | Standardized `KNB-MKS` quota & explicit `Usulan Kebijakan — Belum Aktif` policy framing | ![UI-PL-12 Before](assets/platform-refinement/before/ui-pl-12-lifecycle.png) | ![UI-PL-12 After](assets/platform-refinement/after/ui-pl-12-lifecycle.png) |
| **UI-PL-13** Pengguna & Drawer | Reconciled 8 accounts (`Andi Setiawan` locked, `Hendra Wijaya` 2 sessions), disabled prev page | ![UI-PL-13 Drawer Before](assets/platform-refinement/before/ui-pl-13-drawer.png) | ![UI-PL-13 Drawer After](assets/platform-refinement/after/ui-pl-13-drawer.png) |
| **UI-PL-14** Fitur & Proposal | Unified 4-tab bar across feature/AI/proposal screens; aligned pilot `2 / 4 Organisasi Aktif` | ![UI-PL-14 Before](assets/platform-refinement/before/ui-pl-14-features.png) | ![UI-PL-14 After](assets/platform-refinement/after/ui-pl-14-features.png) |
| **UI-PL-15** Konfigurasi AI | Added live latency pill (`410 ms`), `Uji Koneksi API` & fallback readiness controls | ![UI-PL-15 Before](assets/platform-refinement/before/ui-pl-15-ai-config.png) | ![UI-PL-15 After](assets/platform-refinement/after/ui-pl-15-ai-config.png) |
| **UI-PL-16** Pemakaian AI | Aligned 4-org token metrics (`48.920` kueri / `Rp 1.482.000`), fixed disabled pagination | ![UI-PL-16 Before](assets/platform-refinement/before/ui-pl-16-ai-usage.png) | ![UI-PL-16 After](assets/platform-refinement/after/ui-pl-16-ai-usage.png) |
| **UI-PL-17** Analitik Platform | Reconciled `2 dari 4` org, `3.220` completed orders (no phantom `+14%`), separated `13` pending orders | ![UI-PL-17 Before](assets/platform-refinement/before/ui-pl-17-analytics.png) | ![UI-PL-17 After](assets/platform-refinement/after/ui-pl-17-analytics.png) |
| **UI-PL-18** Pusat Bantuan | Added conversation thread, time-limited `Diagnostik Baca-Saja`, and incident escalation link | ![UI-PL-18 Before](assets/platform-refinement/before/ui-pl-18-support.png) | ![UI-PL-18 After](assets/platform-refinement/after/ui-pl-18-support.png) |
| **UI-PL-19** Kesehatan Sistem | Harmonized Gemini AI `410 ms` + `#INC-2026-07` active mitigation summary bar | ![UI-PL-19 Before](assets/platform-refinement/before/ui-pl-19-health.png) | ![UI-PL-19 After](assets/platform-refinement/after/ui-pl-19-health.png) |
| **UI-PL-20** Pengumuman | Reconciled `2 / 2 org aktif`, removed tenant opname item, cleared stale hidden helper strings | ![UI-PL-20 Before](assets/platform-refinement/before/ui-pl-20-announcements.png) | ![UI-PL-20 After](assets/platform-refinement/after/ui-pl-20-announcements.png) |
| **UI-PL-21** Keamanan | Fixed lockout alert to `Andi Setiawan`, removed backdrop click trap, paired 3 tabs to 403 view | ![UI-PL-21 Before](assets/platform-refinement/before/ui-pl-21-security.png) | ![UI-PL-21 After](assets/platform-refinement/after/ui-pl-21-security.png) |
| **UI-PL-22** Pengaturan | Cleaned sub-nav routing & added launch CTA for double-confirmation Maintenance dialog | ![UI-PL-22 Before](assets/platform-refinement/before/ui-pl-22-global-settings.png) | ![UI-PL-22 After](assets/platform-refinement/after/ui-pl-22-global-settings.png) |
| **Section 11** Mobile `360` & `430` | Replaced custom headers with unified `PlatformMobileTopBar`/`BottomNav`, fixed `3 MFA aktif`, removed `(360px)`/`(430px)` | ![UI-PL-13 430 Before](assets/platform-refinement/before/ui-pl-13-mobile-430.png) | ![UI-PL-13 430 After](assets/platform-refinement/after/ui-pl-13-mobile-430.png) |

Additional matched pairs archived cleanly in `before/` & `after/`: `ui-pl-02-tablet-768.png`, `ui-pl-04-mobile.png`, `ui-pl-09-invite-dialog.png`, `ui-pl-09-mobile.png`, `ui-pl-10-mobile.png`, `ui-pl-12-archive-dialog.png`, `ui-pl-13-users.png`, `ui-pl-13-mobile.png`, `ui-pl-14-proposal.png`, `ui-pl-17-tablet-1024.png`, `ui-pl-17-mobile.png`, `ui-pl-18-mobile.png`, `ui-pl-19-mobile.png`, `ui-pl-19-mobile-360.png`.

### B. New Overlay, Workflow & Mobile Screens Added in This Pass

| New Screen | Purpose | Captured Artifact |
|---|---|---|
| **UI-PL-01** Organization Switcher (`29:81120`) | Isolated scope switcher (`4 organisasi · 5 gerai`) | ![Organization Switcher](assets/platform-refinement/after/ui-pl-01-org-switcher.png) |
| **UI-PL-01** Notification Popover (`29:81121`) | Platform alerts (`KWM-BDG` expired, AI `84%`, `#TKT-104`) | ![Notification Popover](assets/platform-refinement/after/ui-pl-01-notif-popover.png) |
| **UI-PL-01** Account Menu (`29:81122`) | Single clean operator menu replacing sidebar footer duplication | ![Account Menu](assets/platform-refinement/after/ui-pl-01-account-menu.png) |
| **UI-PL-01** Mobile Ringkasan (`29:85546`) | Responsive mobile entry parity with drawer & 4-tab dock | ![UI-PL-01 Mobile](assets/platform-refinement/after/ui-pl-01-mobile.png) |
| **UI-PL-04** Tab Gerai & Kesiapan (`29:79494`) | Store-by-store publication readiness breakdown | ![UI-PL-04 Stores Readiness](assets/platform-refinement/after/ui-pl-04-stores-readiness.png) |
| **UI-PL-04** Tab Kuota & Fitur (`29:79852`) | Store quota, daily AI quota (`84%`) & feature policy state | ![UI-PL-04 Quotas & Features](assets/platform-refinement/after/ui-pl-04-quotas-features.png) |
| **UI-PL-04** Tab Siklus Hidup & Akses (`29:80170`) | Organization-scoped admin invites + lifecycle status guard | ![UI-PL-04 Lifecycle & Access](assets/platform-refinement/after/ui-pl-04-lifecycle-access.png) |
| **UI-PL-10** 403 & Recovery (`29:78807`) | Zero-leak cross-scope denial for Read-Only Operator (`Focus/Ring`) | ![UI-PL-10 403 Recovery](assets/platform-refinement/after/ui-pl-10-access-denied.png) |
| **UI-PL-13** Operator Platform (`29:84068`) | Platform Operator directory & hard permission boundary matrix | ![UI-PL-13 Operators](assets/platform-refinement/after/ui-pl-13-operators.png) |
| **UI-PL-15** Riwayat & Uji Koneksi AI (`29:84410`) | API test results, fallback verification (`> 45 dtk`) & key history | ![UI-PL-15 AI History](assets/platform-refinement/after/ui-pl-15-ai-history.png) |
| **UI-PL-19** Drawer Insiden (`29:86290`) | `#INC-2026-07` impact, fallback proof & chronology drawer | ![UI-PL-19 Incident Drawer](assets/platform-refinement/after/ui-pl-19-incident-drawer.png) |
| **UI-PL-22** Mode Pemeliharaan (`29:86648`) | Double-confirmation modal warning on `13` pending pickup orders | ![UI-PL-22 Maintenance Dialog](assets/platform-refinement/after/ui-pl-22-maintenance-dialog.png) |

*(Plus `ui-pl-01-empty.png` `2:1662` and `ui-pl-10-audit-list.png` `2:4223` archived in `assets/platform-refinement/after/`.)*

---

## 5. Proposed Scope Additions (Unapproved — Policy Pending)

Per project rules, **no subscription, monetization, billing, dynamic QRIS, or automated tenant lifecycle rules are active**. All newly structured controls remain strictly labeled **`Usulan Kebijakan — Belum Aktif`** / **`Terkunci Kebijakan`**:

1. **Platform Operator Role Separation & Permission Matrix (`29:84068`, `UI-PL-13`):** Proposes splitting `Superadmin Utama` (full platform/lifecycle/security) from `Operator Bantuan & Audit (Baca-Saja)` (`Larasati Putri`), strictly forbidding cashier shift, stock opname, and customer PII views (`29:78807`). Requires RBAC confirmation in `R02/R19`.
2. **Organization Archival & 5-Year Read-Only Retention (`6:13020`, `6:13199`, `UI-PL-12`):** Proposes code-confirmed irreversible archival (`KNB-MKS`) with 5-year read-only audit/ledger retention.
3. **Manual Status Suspension / Reactivation (`2:2287`, `UI-PL-05`):** Suspends new orders & admin/staff workspace entry with mandatory written reason while keeping financial/stock records read-only.
4. **Tiered Plan & Billing Proposals (`6:14048`, `UI-PL-14 Proposal`):** Non-billing simulation (`Paket Rintisan`, `Koperasi Standar`, `Multi-Gerai Skalabel`) and store/token quota caps.
5. **Dynamic QRIS Gate (`6:13868`, `UI-PL-14`):** Remains locked OFF (`Terkunci Kebijakan`) until payment gateway scope is formally approved.
6. **Temporary Read-Only Support Diagnostic Consent (`6:14837`, `UI-PL-18`):** Time-limited org admin approval handshake before support inspects storefront/invite metadata.
7. **Platform-Wide Maintenance Mode Double-Confirm Guard (`29:86648`, `UI-PL-22`):** Written confirmation phrase + downtime schedule warning when `13` pending orders exist.

---

## 6. Remaining Blockers & Open Decisions

| # | Blocker / Open Question | Impacted Screens | Required Owner Action before Stage 02/03/G1 |
|---|---|---|---|
| 1 | **Product Owner Approval on Proposed Scope (`R19`)** | `UI-PL-05`, `UI-PL-12`, `UI-PL-13`, `UI-PL-14`, `UI-PL-18`, `UI-PL-22` | Decide which proposal items enter MVP vs deferred backlog and approve formal Gate **G1** in [delivery-gates.md](../delivery-gates.md). |
| 2 | **Org Readiness & Storefront Publish Policy** | `UI-PL-03`, `UI-PL-04`, `UI-PL-07`, `UI-PL-08` | Confirm minimum prerequisites to transition a store from `Draf (Belum Publik)` -> `Publik` (e.g., ≥ 1 active Store Admin + verified catalog SKUs). |
| 3 | **Support Diagnostic Access Token TTL & Audit Scope** | `UI-PL-18`, `UI-PL-10` | Confirm maximum grant duration (example `28 Nov 10:00 WIB`) and automatic revocation upon ticket closure. |
| 4 | **Maintenance Mode Block vs Grace Window for Active Shifts** | `UI-PL-22` (`29:86648`) | Clarify whether activating Maintenance Mode blocks pending `Ambil di Toko` pickups immediately or allows finishing active cashier shifts. |
| 5 | **RAUT Icon Pack License & Dark Mode Variables** | `00 Foundations & Components` (`0:1`) | Confirm `rikoarik/raut-icon-pack` commercial license and multi-mode Variables plan (`Light`-only in Figma Starter). |

*Non-Blocking Canvas Notes (Transparent Documentation):*
- Five showcase frames on `2:2` (`2:1662` Empty State, `6:19287` Tablet 1024, `6:19366` Tablet 768, `6:19485` Mobile 360, `6:19513` Mobile 430) are alternate state/viewport captures rather than tabbed runtime targets (`orphanFrames = 5`); `2:1662` & `6:19287` have full outgoing triggers.
- In `0:1` (`Astryx Overlays, Menus & Dialogs` & `Astryx Platform Shell`), `PlatformCommandPalette` (`29:73885`), `PlatformNotificationPopover` (`29:74020`), `PlatformAccountMenu` (`29:74079`), `PlatformMobileTopBar` (`29:74098`), and `PlatformMobileBottomNav` (`29:74179`) serve as visible library documentation masters while existing instances on `2:2` render cleanly with zero visual regression.

---

## 7. Cross-Module Impact (`UX-02` s.d. `UX-09`, `UI-AU-02`, `UI-CU-*`)

Although `02 Staff Admin` (`2:3`) was kept untouched during this pass, backend contracts and Stage 02/03/04 integration must preserve the following alignments established here:

1. **`UI-AU-02` (Staff/Operator Auth) ↔ `UI-PL-13` / `UI-PL-21`:** Security policy defaults (`10`-char password min, `8h` idle session TTL, `5×` failed logins → `15m` temporary lock matching `Andi Setiawan` fixture, mandatory MFA for Platform Operators) apply directly to staff/operator login and account recovery flows.
2. **`UX-02` (`Daftar`, `Pengaturan Gerai`) ↔ `UI-PL-04` / `UI-PL-07` / `UI-PL-08` / `UI-PL-20`:** Store statuses (`Toko Harapan Pusat` `Publik`, `Unit Sembako Barat` `Draf`) and Workspace broadcast banner preview (`UI-PL-20`) define how Org Admins experience `Draf` restrictions and scheduled platform maintenance notices inside `02 Staff Admin`.
3. **`UX-03` (`Manajemen Staf`) ↔ `UI-PL-09` / `UI-PL-13`:** Pending `72 jam` invitation lifecycle (`Dewi Anggraini` for `Unit Sembako Barat`, expired `Siti Aminah`) and Last-Admin deletion protection (`Hendra Wijaya`) must agree with Store Admin invitation APIs (`TRD.md`).
4. **`UX-07` / `UX-08` / `UX-09` (Storefront, AI Assistant & Pickup Fulfillment) ↔ `UI-PL-15` / `UI-PL-17` / `UI-PL-19`:**
   - Pending pickup count (`13` across platform = `9` at `Toko Harapan Pusat` aligned with [fixture-ux07-ux09.md](fixture-ux07-ux09.md) + `4` at `Gerai Pangan Sejahtera`).
   - Gemini latency (`410 ms` `Lambat Ringan`) & automatic fallback rule (`> 45 dtk` → `gemini-2.5-flash-lite` / regular catalog browse without breaking cash pickup checkout).
   - Strict tenant data isolation: Platform Console only aggregates server order/token totals (`3.220` orders, `48.920` AI queries) without reading storefront customer chats, SKU opname adjustments, or POS shift cash drawers.
