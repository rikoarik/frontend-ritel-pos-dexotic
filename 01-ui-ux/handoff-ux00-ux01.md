# UI/UX Handoff — UX-00 Foundations & UX-01 Superadmin Platform

Status: **DRAFT / PENDING REVIEW** (G1 not yet approved; R19 lifecycle & policy decisions pending product owner sign-off).

- **Module:** UX-00 Foundations & Design System + UX-01 Superadmin Platform
- **Figma File:** `Ritel POS — UI/UX` (`https://www.figma.com/design/e7EEYLU4Z3V6CxIwEXPoXw/Ritel%20POS%20%E2%80%94%20UI%2FUX`)
- **Figma Pages:**
  - `00 Foundations & Components` (`0:1`) — consolidates UX-00 Foundations and Master Components (merged from `11 Components & States` to respect Figma Starter's 3-page file limit)
  - `01 Platform Admin` (`2:2`)
  - `02 Staff Admin` (`2:3`) — dedicated to UX-02 Admin & Management Workspace (see [handoff-ux02.md](handoff-ux02.md))
- **Related IDs:** PR-19, PR-20, PR-21 · R02, R18, R19 (proposal) · F08 · T32–T35 · UI-AU-02 (UX-00 entry), UI-PL-01 s.d. UI-PL-11

## 1. Pattern & System Sources

- **Design System & Back-Office Reference:** Meta Astryx (`@astryxdesign/core`, `@astryxdesign/theme-neutral`).
  - Adopted patterns: `shell-side-nav` (248px collapsible sidebar + elevated `#F6F7F9`/`#FFFFFF` surface), `table-filter` (search + filter selector chips + data table), `detail-page` (back breadcrumb + single-line metadata header + full-bleed `TabList`), `table-inbox` / `LayoutPanel` (380px right audit inspector), `settings-sidebar` (Superadmin account), `login-card` (400px centered auth entry).
  - Token harmonization: Figtree typography (`base: 14px` back-office, `16px` customer/mobile), `IBM Plex Mono` for codes/slugs/tabular figures, Astryx Neutral grayscale ramp with `#3455EB` (`#2845CE` hover) primary action from [DESIGN.md](DESIGN.md).
- **Iconography:** RAUT Icon Pack (`rikoarik/raut-icon-pack` v0.1.0), **`tipis` style (`strokeWidth: 1.5`, 24×24 grid, round cap/join)** — **97** vector icon components in `2:98` (`28 + col*56`, `28 + row*56` grid-aligned).
  - **License flag (open decision):** Upstream `README.md` notes *"Public hosting does not imply an open-source license; no project-wide license is granted here."* Explicit asset rights/license confirmation from the RAUT author is required before production frontend release.
- **Figma Variables & Styles:**
  - `Primitives` collection (`Value`): 50 variables (`color/*`, `spacing/*`, `radius/*`, `size/*`).
  - `Semantic` collection (`Light` — single mode per current Figma Starter plan limit): 26 variables (`color/accent*`, `color/background-*`, `color/text-*`, `color/border*`, `color/success*`, `color/warning*`, `color/error*`, `color/info*`, `color/teal*`, `color/purple*`).
  - Text Styles (11): `Display/Hero`, `Heading/H1`..`H4`, `Body/Customer`, `Body/Base`, `Body/Label`, `Body/Supporting`, `Body/Supporting-Medium`, `Code/Mono`.
  - Effect Styles (4): `Elevation/Low`, `Elevation/Med`, `Elevation/High`, `Focus/Ring`.

## 2. Reusable Component Inventory (`00 Foundations & Components`, `0:1`)

- `RAUT Icons — Tipis (1.5px)` (`2:98`): **106** scalable 24×24 vector icon components.
- `Button` (`Variant=Primary|Secondary|Ghost|Destructive`, `Size=md|lg`, `State=Default|Hover|Disabled` — 24 variants).
- `Badge` (`Tone=Neutral|Blue|Teal|Green|Amber|Red`, `Dot=False|True` — 12 variants).
- `TextInput` (`State=Default|Focus|Error|Disabled` — 4 variants).
- `SelectField` (`State=Default|Focus|Disabled` — 3 variants).
- `Switch` (`3:5092`, `Checked=False|True`, `State=Default|Disabled` — 4 variants).
- `FilterChip` (`Selected=False|True` — 2 variants), `SideNavItem` (4 variants), `TabItem` (2 variants), `Banner` (`Tone=Info|Warning|Error|Success` — 4 variants), `StatTile` & `EmptyState` base components.
- **Extended System Patterns (Refinement Pass):**
  - `6:16222` (`Astryx Controls — Feedback & States`): `Avatar` (`6:16234`, 3v), `Toast` (`6:16275`, 4v), `Tooltip` (`6:16278`), `ProgressIndicator` (`6:16293`, 2v), `Skeleton` (`6:16302`), `ValidationMessage` (`6:16321`, 4v), `FormField` (`6:16344`, 2v), `ErrorState` (`6:16356`).
  - `6:16357` (`Astryx Navigation, Header & Table Patterns`): `Breadcrumb` (`6:16373`, 2v), `PageHeader` (`6:16409`, 2v), `GlobalHeader` (`6:16544`, 4v `Shell=Platform|Workspace`, `Width=1192|1208`), `SegmentedControl` (`6:16552`), `Pagination` (`6:16566`), `TableToolbar` (`6:16582`), `Tabs` (`6:16593`), `DataTable` (`6:16611`).
  - `6:16699` (`Astryx Overlays, Menus & Dialogs`): `SidebarGroup` (`6:16715`), `Popover` (`6:16719`), `DropdownMenu` (`6:16737`), `ContextMenu` (`6:16751`), Workspace overlays (`CommandPalette` `6:16797`, `OrganizationSwitcher` `6:16829`, `StoreSwitcher` `6:16852`, `NotificationPopover` `6:16878`, `AccountMenu` `6:16898`), Platform-isolated overlays (`PlatformCommandPalette` `29:73885` `560×338`, `PlatformNotificationPopover` `29:74020` `380×268`, `PlatformAccountMenu` `29:74079` `268×225`), `Dialog` (`6:16913`), `Drawer` (`6:16928`), `AppShell` (`6:16941`). Plus Platform mobile shell masters pada `2:507`: `PlatformMobileTopBar` (`29:74098`, `390×56`) & `PlatformMobileBottomNav` (`29:74179`, 4 variants).
- **Navigation Shells:** `PlatformSideNav` (`2:754`, **13 variants**: 12 grouped expanded variants `248×900` + `Active=Collapsed` `72×900` `6:16656`; grup `ORGANISASI & PENGGUNA`, blok akun footer duplikat dipindahkan ke `GlobalHeader`) and `WorkspaceSideNav` (`3:5908`, **12 variants**: 11 expanded + `Active=Collapsed` `72×900` `6:16698`). See [handoff-ux01b.md](handoff-ux01b.md), [handoff-platform-refinement.md](handoff-platform-refinement.md), and [handoff-ux02.md](handoff-ux02.md) for extended screens.

## 3. Screen Registry Mapping (`UX-00` & `UX-01`)

> Note: Redundant UX-01 duplicate frames (`2:1917` Search Empty, `2:2067` Validation Dup, `2:3341` Tab Gerai clone) and stray annotation (`2:1748`) were removed during the refinement pass; empty/validation/tab states are consolidated inside their parent screens, and Auth frames (`2:1425`, `2:1455`) were expanded to full `1440×900` and `390×844` dimensions.

| Original UI ID(s) | Route / Modal / Surface | Figma Frame & Node ID | Actor | Test IDs | Status |
|---|---|---|---|---|---|
| UI-AU-02 (UX-00 entry) | `/staff/login` | `UI-AU-02 / Masuk Staf & Operator / 1440x900 / Default` (`2:1425`) & `390x844 / Mobile` (`2:1455`) | Staf / Superadmin | T02, T29 | Refined & resized |
| UI-PL-01 | `/platform` | `UI-PL-01 / Ringkasan Platform / 1440x900 / Default` (`2:1486`), `Kosong` (`2:1662`), `Command Palette` (`6:17944`), `Organization Switcher` (`29:81120`), `Notification Popover` (`29:81121`), `Account Menu` (`29:81122`), `1280x800 Sidebar Ciut` (`6:19149`), `390x844 Mobile` (`29:85546`), `390x844 Drawer Terbuka` (`6:19403`) | Superadmin | T32, T33, T35 | Refined (Actionable Control Center + Isolated Overlays + Mobile Shell) |
| UI-PL-02 | `/platform/organizations` | `UI-PL-02 / Daftar Organisasi / 1440x900 / Default` (`2:1752`), `768x1024 Tablet` (`6:19366`), `390x844 / Mobile` (`2:4621`) | Superadmin | T32, T33, T35 | Refined + Pagination (reconciled 4 orgs) |
| UI-PL-03* | `/platform/organizations/new` | `UI-PL-03 / Buat Organisasi / 1440x900 / Default` (`2:1981`) | Superadmin | T32 | Refined (4-step onboarding checklist + inline validation) |
| UI-PL-04* | `/platform/organizations/:id` | `UI-PL-04 / Detail Organisasi / 1440x900 / Tab Ringkasan` (`2:2143`), `Tab Gerai & Kesiapan` (`29:79494`), `Tab Kuota & Fitur` (`29:79852`), `Tab Siklus Hidup & Akses` (`29:80170`), `390x844 / Mobile` (`2:4679`) | Superadmin | T32, T33 | Refined 4-tab centralized tenant workspace |
| UI-PL-05* | Dialog from Detail Org | `UI-PL-05 / Ubah Status Organisasi / 1440x900 / Dialog Konfirmasi` (`2:2287`) | Superadmin | T34 | Draft built (policy pending; `Usulan Kebijakan` banner & synced backdrop tabs) |
| UI-PL-06 | `/platform/stores` | `UI-PL-06 / Daftar Gerai / 1440x900 / Default` (`2:3474`) | Superadmin | T32, T33 | Refined + GlobalHeader + Pagination (5 stores) |
| UI-PL-07* | `/platform/stores/new` | `UI-PL-07 / Buat atau Edit Gerai / 1440x900 / Default` (`2:3666`) | Superadmin | T32 | Refined + Pratinjau Kesiapan Publikasi (`Draf (Belum Publik)`) |
| UI-PL-08 | `/platform/stores/:id` | `UI-PL-08 / Detail Gerai / 1440x900 / Default` (`2:3758`) | Superadmin | T33 | Refined + 4-step Store Readiness Checklist & Breadcrumb |
| UI-PL-09* | `/platform/access` + Dialog | `UI-PL-09 / Akses Platform & Admin / 1440x900 / Default` (`2:3879`), `Dialog` (`2:4034`), `390x844 / Mobile` (`2:4724`) | Superadmin | T32, T34 | Refined + Last Admin guard & disabled single-page Pagination |
| UI-PL-10 | `/platform/audit` + Side Panel + 403 | `UI-PL-10 / Audit Platform / 1440x900 / Default` (`2:4223`), `Detail Event` (`2:4364`), `403 & Recovery` (`29:78807`), `390x844 / Mobile` (`2:4763`) | Superadmin | T33, T34 | Refined (Indonesian detail panel + 403 boundary screen) |
| UI-PL-11 | `/platform/account` | `UI-PL-11 / Akun Superadmin / 1440x900 / Default` (`2:4539`) | Superadmin | T33, T35 | Refined + accessed via GlobalHeader `PlatformAccountMenu` |

## 4. Interactive Prototype & Open Policy Items

- **Interactive Prototype Flows on `01 Platform Admin` (`2:2` — **1.029 total triggers**, **55 frames / 11 Sections**, **3 Flow Starting Points** — see [handoff-platform-refinement.md](handoff-platform-refinement.md)):**
  - `Superadmin — Platform & Lifecycle (Desktop)` (`2:1486`): unified `GlobalHeader` (all 41 desktop frames wired identically to `PlatformCommandPalette` `6:17944`, `OrganizationSwitcher` `29:81120`, `NotificationPopover` `29:81121`, `PlatformAccountMenu` `29:81122`), sidebar navigation, `Tambah Organisasi` (`UI-PL-03`) → `Detail Organisasi` (`UI-PL-04` 4-tab workspace & breadcrumb) → `Ubah Status` (`UI-PL-05`), `Daftar Gerai` (`UI-PL-06`) ↔ `Tambah/Detail Gerai` (`UI-PL-07`/`08`), `Akses` (`UI-PL-09` ↔ `Undang Admin` dialog ↔ `Operator Platform`), `Audit` (`UI-PL-10` row → `Detail Event` split panel ↔ `403 & Recovery`), `Akun Superadmin` (`UI-PL-11`), and UX-01B extensions (`UI-PL-12`–`22`).
  - `Superadmin — Mobile UX-01 (390)` (`2:4621`) & `Superadmin — Ekstensi Analitik & Ops (Mobile 390)` (`6:15673`): unified `PlatformMobileTopBar`, `PlatformMobileBottomNav`, and slide-over navigation drawer (`6:19403`).
- **Pending Policy Decisions (must be resolved before backend/production activation):**
  1. **R19 / PD-02:** Final approval for multi-organization Superadmin scope, suspend/reactivate lifecycle rules, and last-admin protection constraints.
  2. **RAUT Icon Pack License:** Confirm explicit commercial/distribution license from `rikoarik/raut-icon-pack` before Stage 02/04 production release.
  3. **Dark Mode Tokens:** Figma plan restricted Variables to 1 mode (`Light`); dark mode mappings remain documented in Astryx Neutral theme specs if multi-mode Variables are enabled later.
