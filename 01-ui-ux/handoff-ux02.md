# UI/UX Handoff — UX-02 Admin & Management Workspace

Status: **DRAFT / PENDING REVIEW** (G1 not yet approved; pending design review & open policy decisions before backend/frontend Stage 02 implementation).

- **Module:** UX-02 Admin & Management Workspace (Reusable Workspace Shell + Store/Org Admin Workflows)
- **Figma File:** `Ritel POS — UI/UX` (`https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel%20POS%20%E2%80%94%20UI%2FUX`)
- **Figma Page:** `02 Staff Admin` (`2:3`)
- **Master Library Page:** `00 Foundations & Components` (`0:1`) — sections `2:98`, `2:312`, `2:393`, `2:507`, `3:5093`, `6:16222`, `6:16357`, `6:16699`
- **Screens Delivered on `02 Staff Admin` (`2:3`):** **26 high-fidelity frames** across 6 sections (**16** Desktop `1440×900` & `1280×800`, **2** Tablet `1024×768` & `768×1024`, **8** Mobile `360/390/430`), **206** interactive prototype triggers, and **2** Flow Starting Points (`5:7504`, `5:10838`).
- **Related IDs:** UI-AD-01 s.d. UI-AD-11 · PR-03 s.d. PR-06, PR-15, PR-16, PR-18, PR-19 · R01, R02, R08, R11, R12, R22 · BR-01, BR-06

---

## 1. Reusable Workspace Shell & Components (UX-02 – UX-08 Foundation)

All subsequent tenant workspace modules (CRM/UX-03, Membership/UX-04, POS/UX-05, Orders/UX-06, Inventory/UX-07, Suppliers & Reports/UX-08) reuse the unified shell & controls defined in `00 Foundations & Components` (`0:1`):

- **`WorkspaceSideNav` (`3:5908`, 12 Variants):**
  - 11 expanded variants (`248×900`): `Active=Ringkasan`, `Persetujuan` (badge `3`), `Kasir`, `Pesanan` (badge `5`), `Produk`, `Pemasok`, `Pelanggan`, `Anggota`, `Laporan`, `Pengaturan`, `Akun` + 1 collapsed rail variant **`Active=Collapsed` (`6:16698`, `72×900`)**.
  - Grouped for retail workflow scanability: `Utama` (Ringkasan, Persetujuan) · `Operasional Gerai` (Kasir POS, Pesanan Online, Produk & Stok, Pemasok) · `Pelanggan & Anggota` (Pelanggan, Anggota) · `Laporan & Kontrol` (Laporan, Pengaturan) + bottom sticky `Akun` (`Ratna Sari · Admin Organisasi`).
- **`GlobalHeader` (`6:16544`, `Shell=Workspace`, `Width=1192|1208 × 56px`):**
  - Left `StoreContextGroup`: sidebar collapse toggle button, `StoreSwitcherTrigger` (`Toko Harapan Pusat ⌄`), live status `Badge` (`Publik`).
  - Center: `CommandPaletteTrigger` (`Cari menu, organisasi, gerai... ⌘K`).
  - Right `TopBarActions`: `NotifTrigger` (`4` unread badge), `AccountMenuTrigger` (`RS · Ratna Sari ⌄`).
- **Unified Overlay Primitives (`6:16699`):** `CommandPalette` (`6:16797`, `560×338`), `StoreSwitcher` (`6:16852`, `360×219`), `NotificationPopover` (`6:16878`, `380×268`), `AccountMenu` (`6:16898`, `268×225`), `Dialog` (`6:16913`), `Drawer` (`6:16928`), `Toast` (`6:16275`).
- **Astryx Settings Sub-Navigation (`SettingsSubNav`, `224px` vertical panel):**
  - Consolidates `Profil & Jam Gerai`, `Organisasi & Daftar Gerai`, `Tim & Staf`, `Peran & Izin`, and `Riwayat Aktivitas` under `Pengaturan` so the primary left rail stays focused across UX-03–UX-08.
- **`Switch` ComponentSet (`3:5092`, 4 Variants):** `Checked=False|True`, `State=Default|Disabled`.
- **Extended RAUT Thin (`tipis`, `1.5px`) Icon Set (`2:98`):** **97** scalable 24×24 icons (`Icon/*`) grid-aligned at `28 + col*56`, `28 + row*56`.

---

## 2. Screen Registry & Node Mapping (`02 Staff Admin`, `2:3`)

### Desktop (`1440×900`)

| UI ID | Route / Surface | Figma Frame Name & Node ID | Scope & Operational Behavior |
|---|---|---|---|
| **UI-AD-01** | `/app/dashboard` | `UI-AD-01 / Dashboard Operasional / 1440x900 / Default` (`5:7504`) | Paid revenue KPI (`Rp 4.825.000`, 42 tunai) with explicit banner excluding `3` unpaid orders (`Rp 420.000`), active shift summary (`Shift #SHF-081` Andi Wijaya), pending approvals (`3` active + `1` policy-held return), low/out-of-stock alert rows, storefront quick card, and scoped recent activity. |
| **UI-AD-01 (Switcher)** | GlobalHeader Popover | `UI-AD-01 / Pindah Gerai & Konteks Scope / 1440x900 / Store Switcher` (`5:7781`) | Anchored 372px popover listing only stores the user can access within `Koperasi Serba Usaha Harapan` (`Toko Harapan Pusat · Publik` & `Unit Sembako Barat · Draf`). |
| **UI-AD-01 (Overlays)** | GlobalHeader Overlays | `UI-AD-01 / Pencarian Cepat, Notifikasi & Menu Akun / 1440x900 / Overlays` (`6:18763`) | Combined state verification frame displaying `CommandPalette` (`560×338`), `NotificationPopover` (`380×268`), `AccountMenu` (`268×225`), and confirmation `Toast` (`Opname OPN-2026-019 Disetujui`) at native zero-clip widths. |
| **UI-AD-02** | `/app/notifications` | `UI-AD-02 / Notifikasi Operasional / 1440x900 / Default` (`5:8076`) | Store-scoped notification inbox filtered by `Semua (6)`, `Persetujuan (3)`, `Stok Menipis (2)`, `Kasir & Shift (1)` with unread indicator dots and deep-link action buttons (`Tinjau Pengajuan`, `Verifikasi Anggota`, `Lihat Produk`, `Kelola Staf`). |
| **UI-AD-09** | `/app/settings/store` | `UI-AD-09 / Profil, Jam & Publikasi Gerai / 1440x900 / Default` (`5:8316`) | Storefront visibility toggle (`Publik` `/s/harapan-pusat`), store identity & address fields, and weekly operating hours grid with live open status badge. |
| **UI-AD-09 (Org Scope)** | `/app/settings/organization` | `UI-AD-09 / Organisasi & Daftar Gerai Scope / 1440x900 / Default` (`5:8520`) | Organization contact card (`KSU-HPN` read-only code), scoped store list (`2 Gerai`) with `Kelola Gerai` / `Pindah & Kelola`, plus boundary banner explaining global store creation belongs to Superadmin. |
| **UI-AD-09 (Dialog)** | Modal from Store Settings | `UI-AD-09 / Nonaktifkan Publikasi Storefront / 1440x900 / Dialog Konfirmasi` (`5:8727`) | 480px confirmation dialog explaining public URL deactivation impact while preserving existing customer orders and walk-in POS cashiering. |
| **UI-AD-03** | `/app/settings/team` | `UI-AD-03 / Tim dan Staf / 1440x900 / Default` (`5:8954`) | Tabbed directory (`Staf Aktif (4)`, `Undangan Tertunda (1)`, `Nonaktif (1)`), search + role/store filters, active shift badge indicator (`Shift #SHF-081`), and pending invite preview card (`Fajar Nugroho`) with `Cabut` & `Kirim Ulang`. |
| **UI-AD-04** | Modal from Team / Dashboard | `UI-AD-04 / Undang Staf / 1440x900 / Dialog` (`5:9196`) | 520px invitation dialog for name, email, preset role selection (`Kasir`), per-store toggle assignments, and role permission summary. |
| **UI-AD-05** | Slide-over from `Atur Akses` | `UI-AD-05 / Detail Staf & Ubah Akses / 1440x900 / Panel Detail` (`5:9479`) | 440px slide-over drawer editing role and per-store toggles, showing active cashier shift guard (`Shift #SHF-081` must be closed before revoking access) and deactivation trigger. |
| **UI-AD-06** | `/app/settings/roles` | `UI-AD-06 / Peran dan Izin / 1440x900 / Default` (`5:9769`) | Preset 4-role permission matrix (`Admin Org`, `Kasir`, `Pesanan & Stok`, `Petugas CRM`) explicitly excluding custom role creation and cross-org Superadmin capabilities. |
| **UI-AD-07** | `/app/approvals` | `UI-AD-07 / Antrean Persetujuan / 1440x900 / Default` (`5:10019`) | Approvals queue synced with sidebar badge (`Siap Diputuskan (3)`, `Disetujui (18)`, `Ditolak (2)`): stock opname (`OPN-2026-019`), member verifications (`ANG-2026-0148`, `ANG-2026-0147`), and return request (`RET-2026-004`) clearly surfaced as policy-held (`Tertahan: menunggu aturan retur tunai`) with warning banner. |
| **UI-AD-08** | `/app/approvals/:id` | `UI-AD-08 / Detail Persetujuan / 1440x900 / Opname Stok` (`5:10244`) | Side-by-side detail review with `Sebelum (Sistem)` vs `Sesudah Disetujui` snapshot (`100 -> 98 sak` physical, `3 -> 3 sak` order-reserved protected, `97 -> 95 sak` available), staff note, decision note field, and `Tolak Pengajuan` / `Setujui & Perbarui Stok`. |
| **UI-AD-11** | `/app/settings/activity` | `UI-AD-11 / Riwayat Aktivitas Gerai / 1440x900 / Default` (`5:10425`) | Scoped activity timeline strictly limited to `Koperasi Serba Usaha Harapan` stores (stock opname, shift open, staff invite, opening hours update, member approval). |
| **UI-AD-10** | `/app/account` | `UI-AD-10 / Akun Staf & Admin / 1440x900 / Default` (`5:10649`) | Personal profile (`Ratna Sari`), password change form, authorized stores summary, active sessions (`Chrome · macOS`, `Safari · iPhone`), `Cabut Sesi Lain`, and `Keluar Akun`. |

### Dedicated Mobile Layouts (`390×844`) — Section `5:10834`

| UI ID | Mobile Frame & Node ID | Mobile Adaptation Details |
|---|---|---|
| **UI-AD-01 (Mobile)** | `UI-AD-01 / Dashboard Operasional / 390x844 / Mobile` (`5:10838`) | Compact TopBar (`Store pill` + Notification bell), unpaid exclusion notice, 2×2 KPI tiles, priority action cards, and 4-tab bottom dock (`>= 44px` touch targets). |
| **UI-AD-07 (Mobile)** | `UI-AD-07 / Antrean Persetujuan / 390x844 / Mobile` (`5:10913`) | Horizontal filter chips + full-width approval cards with clear tap CTAs (`Tinjau Pengajuan`, `Tinjau Anggota`, `Lihat Rincian` for held return). |
| **UI-AD-08 (Mobile)** | `UI-AD-08 / Detail Persetujuan Opname / 390x844 / Mobile` (`5:11001`) | Back header, before/after comparison pills (`100 sak -> 98 sak (-2)`), note input, and thumb-friendly sticky bottom decision bar (`Tolak` + `Setujui & Perbarui`). |
| **UI-AD-09 (Mobile)** | `UI-AD-09 / Profil & Publikasi Gerai / 390x844 / Mobile` (`5:11043`) | Top storefront toggle card, stacked identity & hours inputs, and organization scope footer. |
| **UI-AD-03 (Mobile)** | `UI-AD-03 / Tim & Undangan Staf / 390x844 / Mobile` (`5:11106`) | Top `+ Undang` CTA, active/invited tabs, and stacked staff cards displaying role, authorized stores, and active shift badges. |

### Section 06 (`6:19540`) — Responsive Matrix (`1280`, Tablet `1024/768`, Mobile `360/390/430`)

| UI ID | Viewport & Frame Name | Node ID | Adaptation Highlights |
|---|---|---|---|
| **UI-AD-01 (1280)** | `UI-AD-01 / Dashboard Operasional / 1280x800 / Sidebar Ciut` | `6:19541` | `WorkspaceSideNav Active=Collapsed` (`72px`), `GlobalHeader` (`Width=1208`), 4-KPI grid + full priority action queue, shift panel & recent activity feed. |
| **UI-AD-07 (1024)** | `UI-AD-07 / Antrean Persetujuan / 1024x768 / Tablet Lanskap` | `6:19655` | Collapsed `72px` icon rail + stacked priority approval cards fitted for `952px` landscape width. |
| **UI-AD-09 (768)** | `UI-AD-09 / Profil & Jam Gerai / 768x1024 / Tablet Potret` | `6:19733` | Top drawer trigger + publication status & operating hours stacked smoothly within `720px` content column. |
| **UI-AD-01 (Drawer)** | `UI-AD-01 / Navigasi Laci Seluler / 390x844 / Drawer Terbuka` | `6:19756` | `260px` grouped navigation drawer overlaid on dimmed mobile dashboard backdrop (`#171A20` 45% scrim). |
| **UI-AD-08 (360)** | `UI-AD-08 / Detail Opname / 360x800 / Mobile Kecil` | `6:19832` | Compact comparison cards (`100 -> 98 sak`), justification quote, decision note field, and sticky bottom approval bar. |
| **UI-AD-04 (430)** | `UI-AD-04 / Undang Staf Baru / 430x932 / Bottom Sheet Form` | `6:19847` | Mobile bottom-sheet invitation form (`538px` drawer surface) with role selector, store scope switch, and thumb-reachable CTAs. |

---

## 3. Prototype Flows & Verification Notes

- **Interactive Prototype Start Nodes on `02 Staff Admin` (`2:3`):**
  1. `UX-02 Admin Organisasi (Desktop 1440)` starting at `5:7504` (`UI-AD-01`) — **206** wired interactions connecting sidebar navigation, unified `GlobalHeader` (`StoreSwitcher`, `CommandPalette`, `NotificationPopover`, `AccountMenu`), Settings Sub-Nav (`Profil & Jam`, `Organisasi & Daftar Gerai`, `Tim & Staf`, `Peran & Izin`, `Riwayat Aktivitas`), Team dialogs/drawer (`Undang Staf`, `Detail & Ubah Akses`), Storefront unpublish confirmation dialog, Approvals Inbox <-> Opname Detail decision flow, Account Settings, collapsed rail (`1280`), and mobile drawer/bottom-sheet states.
  2. `UX-02 Admin Organisasi (Mobile 390)` starting at `5:10838` (`UI-AD-01 Mobile`) — connects 4-tab mobile dock + mobile drawer across Dashboard, Approvals Queue <-> Opname Detail decision flow, Team Directory <-> Bottom Sheet Invite, and Store Profile.
- **Visual QA Inspection & Refinement Pass Fixes Applied:**
  - Verified all 6 sections (`5:7495`, `5:8307`, `5:8949`, `5:10018`, `5:10834`, `6:19540`) plus close-up renders via `figma_capture_screenshot`.
  - Upgraded legacy `WorkspaceTopBar` to unified `GlobalHeader` (`Shell=Workspace`, `6:16544`) across all desktop frames, added `Pagination` (`6:16566`) to `UI-AD-03`, `UI-AD-07`, and `UI-AD-11`, and removed the redundant static informational banner from `UI-AD-11`.
  - Fixed `6:19541` (`1280×800`) right-column `Shift Kasir Berjalan` / `Aktivitas Terbaru Gerai` horizontal alignment & full-width table header strip, restored native zero-clip overlay widths (`CommandPalette` `560px`, `NotificationPopover` `380px`, `AccountMenu` `268px`) in `6:18763`, and constrained `TextInput` (`6:21159`) inside `6:19832` (`360×800`) to `304px` inner width.
  - Fixed count alignment (`Persetujuan` sidebar badge `3` synced with KPI `3 Pengajuan`, Desktop tab `Siap Diputuskan (3)`, and Mobile `Persetujuan (3)`), removed extraneous `TabsRow` border on `UI-AD-03..05`, dimmed password placeholder text on `UI-AD-10`, and eliminated single-word line-wrap orphans in `UI-AD-05` & `UI-AD-06`.

---

## 4. Open Policy Decisions & Environment Constraints (For Backend / Frontend Handoff)

1. **Return Approval Policy (`O-J` / `RET-2026-004`):** Return approval and cash refund ledger impact remain held (`Kebijakan Draf`) until product management confirms whether approved returns deduct cash from the active drawer shift and restock sellable inventory automatically.
2. **Active Shift Role/Access Revocation Guard (`UI-AD-05`):** Backend authorization update must block revoking a cashier's access to a store while an open shift (`Shift #SHF-081`) exists for that cashier in that store.
3. **Custom Roles Scope (`UI-AD-06`):** v1 UI intentionally locks access to the 4 preset operational roles; custom RBAC creation is excluded per `R22`.
4. **Figma Starter Plan 3-Page Limit:** All Foundations & Master Components live in `0:1` (`00 Foundations & Components`), UX-01 Superadmin in `2:2` (`01 Platform Admin`), and UX-02 in `2:3` (`02 Staff Admin`). Subsequent back-office modules (`UX-03`–`UX-08`) will require either multi-section organization within `2:3` / consolidated pages or upgrading the Figma file to Professional for separate pages per module.
5. **RAUT Icon License & Dark Mode Variables:** Carried forward from [handoff-ux00-ux01.md](handoff-ux00-ux01.md) — confirm commercial asset licensing for `rikoarik/raut-icon-pack` (`tipis`) prior to production release; Starter plan limits Variables to single `Light` mode.


## Integration correction — 27 November 2026, UX-07..09

This revision supersedes earlier fixture numbers and obsolete module numbering, without granting G1 approval. Current unpaid9 / Rp542.000 (ready4 / Rp316.000); low stock2SKUs, correct bungkus/pouch units; paid42 / Rp4.825.000 at10:10. OPN019 decision actions route to stale-conflict review instead of posting. The misleading approved toast is now a recount notice. Custom roles are unapproved because no product approval exists; the old R22 citation is invalid against current R01–R19. UX-09 is now consolidated Settings; canonical UX-02 forms remain reused. See fixture-ux07-ux09.md and handoff-ux07-ux09-integration.md. Earlier frame/trigger totals describe the earlier delivery, not current final integration.
