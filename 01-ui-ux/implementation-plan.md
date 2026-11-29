# UI/UX implementation plan — tahap 01 (design only)

> **Status 27 November 2026:** draf high-fidelity UX-00..UX-12 dan refinement Platform sudah tersedia di Figma. UX-13 sedang mengaudit dan mengintegrasikan release candidate desain; Gate G1 masih Pending. Tidak ada otorisasi frontend/backend maupun persetujuan kebijakan terbuka. Bagian penjadwalan UX-07..09 di bawah disimpan sebagai riwayat pelaksanaan batch, bukan instruksi kerja yang aktif.

Goal: design a usable commercial retail product, created from a blank canvas. Read [PRD](../00-product/PRD.md), [business flow](../00-product/app-flow.md), [TRD](../03-backend/TRD.md), [DESIGN](DESIGN.md) and [screen registry](screen-registry.md). No npm, backend implementation or frontend code required at this stage. Do not invent business rules to make screens fit.

## 1. Design process per module

1. Identify actor, task, starting condition, desired outcome, expected task friction and constraints. Map PR/R/F/UI IDs. Separate normal tasks from errors and approval-only actions.
2. Audit reference layouts and patterns; choose the best pattern, record why. Back office uses actual Astryx template/pattern source; POS is custom-designed around cashier tasks. Customer and mobile are custom. Use [references](references/README.md) for source material.
3. Create task flow and information architecture. Consolidate redundant screens, tabs, modals and steps. Test primary paths, back/close, dirty drafts, cancellation, cross-role handoff. Do not equate a frame with a page.
4. Create high-fidelity desktop/tablet/mobile frames as relevant, realistic synthetic content, reusable components and contextual variants. Compose hierarchy, labels, layout and state; no test ID or code on canvas.
5. Link interactive prototype and conduct task walkthrough. Record what was actually tested and issues; review with owner, revise. Produce handoff row for each approved route or consolidated ID.

## 2. Module sequence (historical plan; UX-13 is the active design review)

Penomoran lama di tabel berikut menjelaskan urutan rancangan awal; UX-10 kemudian menjadi storefront/customer, UX-11 auth/account, dan UX-12 mobile, seperti direkam pada [screen-registry.md](screen-registry.md) dan [handoff-ux10-ux12-integration.md](handoff-ux10-ux12-integration.md). Semua `UI-CU-*` tetap dipetakan. Scope dan aturan PRD tidak berubah; G1 tetap Pending.

| Phase | Design tasks | Review goal |
|---|---|---|
| UX-00 Foundations | Reference audit, shell architecture, token/typography, buttons/forms/tables/list states, icon, responsive patterns; login entry | One coherent back-office, POS and customer style; no brand invented |
| UX-01 Superadmin | Metadata dashboard, organization/store list-detail, access and platform audit; scope-safe navigation | Create org → store → invite scoped admin in prototype; R19 proposal marked |
| UX-02 Admin/pengurus | Task-based overview, scoped staff, approvals, publication, store context | Clear entry to work queues; no fake KPI or excessive dashboard cards |
| UX-03 CRM | Contact directory, detail, transaction history, membership review, complaint follow-up | One readable customer profile; staff vs customer-visible notes separated |
| UX-04 POS | Design new cashier workflow for open shift, search, select, cart, member, tender, confirmation, receipt, hold, refund/close | Core sale minimal steps; no duplicated payment dialogs; clear POS/pickup modes; review touch/keyboard |
| UX-05 Orders | Work queue → detail → prepare → ready → pickup/payment or cancel per policy | Clear handoff between order staff and cashier; payment state distinct |
| UX-06 Inventory | Master SKU, balances, ledger, stocktake, damage; filters and review | Available vs physical/reserved distinct; approvals readable |
| UX-07 Supplier | List/detail, receipt draft and review, posting, return | Quantities layak/ditolak jelas; private costs restricted |
| UX-08 Reports & Analytics | Paid sales, channels, products/categories, stock/movement, shifts/cash, returns, customer/member, receiving, scoped comparison and export | One defined metric source/date/scope; no unpaid revenue or invented profit |
| UX-09 Settings & Access Management | Consolidated organization/store settings, staff/preset roles/access, POS/receipt, pickup/inventory, member/chat/notifications, security/sessions and audit | Reuse UX-02/03, last-admin/revoke/dirty guards; unapproved policies stay proposals |
| UX-10 Customer storefront (completed draft) | Landing, chat/catalog, cart/checkout, orders, receipt, account/member/help (`UI-CU-*`) | Draft in UX-10 handoff; no G1 approval |
| UX-11 Auth/recovery (completed draft) | Login/register/invite, reset, session, permission, stock/price conflict, payment uncertainty, empty/error | Contextual recovery; no test-case gallery |
| UX-12 Mobile (completed draft) | Customer and staff responsive layouts, keyboard, safe area, recovery | Dedicated mobile and tablet states; no live-device verification |
| UX-13 Final design audit (active) | Visual, journey/policy, responsive/accessibility and handoff reconciliation | Design release candidate pending owner approval; no Stage 02 |

## 3. POS task flow proposal (validate, not final)

Staff enters context → active shift (open if none) → direct sale mode: search/scan if supported, add quantity, optional member → review total → cash entry → one confirm → receipt/next sale. Hold saves draft without posting. Pickup mode: find code/order → verify ready state and item snapshot → cash and handover → one confirm → receipt. Refund, close shift and reconciliation are separate authorized tasks, not buttons scattered across active sale. If outcome uncertain, show check status and prevent duplicate payment. Use dialogs only for short focus tasks; larger tasks may use dedicated route or sheet. Keep transaction summary visible and avoid repeated confirmations for the same action. Backend rules remain authoritative.

## 4. Responsive design tasks

- Back office: Desktop 1440, tablet 768/1024, mobile 390/320; mobile list/detail, filters on sheet, one-column forms, task-oriented navigation; identify desktop-only actions with owner approval, not broken responsive layout.
- POS: Desktop/tablet split workspace if useful, compact visual density with readable controls. Smartphone: product selection and cart/pay flow adapted to narrow width; preserve draft and total context. Validate devices and touch use before declaring full support.
- Customer: mobile-first chat composer above keyboard/safe area, rich product cards, accessible navigation, cart/checkout streamlined; desktop may use side panel. Do not mix staff UI into customer workspace.
- Review focus/keyboard, contrast, 200% zoom, form validation, dynamic content, price lengths, loading and error recovery. No horizontal page overflow. Use Raut thin icons subject to license; never substitute icons for necessary labels.

## 5. Deliverables and G1

Figma pages grouped by foundations, platform, admin, CRM, POS, orders, inventory, supplier, reporting/settings, customer, auth/states. Use named component variants and auto layout, not screen numbers in visible UI. Deliver link or exports with readable frames, prototype paths, final IA and route proposal, token mapping, component states, reference rationale, assets/license, content copy and responsive rules. Fill [handoff template](handoff-template.md). The registry is coverage; record merged/removed entries and why. No code or Figma test result is implied by this spec. G1 approval required before FE.

## Greenfield kickoff

Create a new design file, blank canvas, task map and navigation model. Define shared tokens and component variants before module designs. Produce original high-fidelity screens and a clickable prototype; the screen registry is a requirements checklist, not inherited navigation. No code in stage 01.

## Historical batch coordination — UX-07..09

- Continue existing file `e7EEYLU4Z3V6CxIwEXPoXw`, existing page `02 Staff Admin` (`2:3`), sections `25:41038` / `25:41039` / `25:41040`; retain three-page Starter organization.
- Before construction, coordinator verified UX-04/05/06 live: 18+18+20 semantic frames, existing component instances, layouts, fonts and valid prototype destinations. Draft completion is not owner approval. Targeted corrections reconcile pre/post sale totals, stock/reservation fixture, fonts and stale-opname routing, without rebuilding those modules.
- Each subagent owns its section and handoff only. Shared master changes, common documentation, global navigation, cross-module links and flow starts are coordinator-owned. No agent modifies another agent's section.
- Shared synthetic source: [fixture-ux07-ux09.md](fixture-ux07-ux09.md), with dated A/B/C snapshots. Do not combine mutually exclusive state snapshots.
- Deliver `handoff-ux07.md`, `handoff-ux08.md`, `handoff-ux09.md`, and `handoff-ux07-ux09-integration.md` for review. Keep G1 Pending; stop before UX-10.
