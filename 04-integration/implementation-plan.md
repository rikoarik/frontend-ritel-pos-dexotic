# Integration & release implementation plan

After G3: run frontend against versioned Go API. Read testing-guide and approved contract handoff. Integration is the only phase where mock claims are replaced by real execution evidence.

| Phase | Task | Exit |
|---|---|---|
| I-00 | Create staging DB, migrate and seed, config frontend API base, CORS/cookie/CSRF as applicable, secret handling, health | Clean environment, no mock or prod data leak |
| I-01 | Connect identity/scope and platform/admin APIs; verify direct URL/API access | Actual tenant isolation and grants pass |
| I-02 | Catalog/inventory, CRM/member, suppliers and approval | Scope, price privacy, ledger and stock reconciliation |
| I-03 | Cart/quote/order and POS/shift/settlement | Real concurrency, idempotency, uncertain status retry, no oversell/double sale |
| I-04 | AI fallback, customer order/receipt, reporting/audit and settings | Official tool results, no payment AI, accurate paid totals |
| I-05 | Full UI regression, browser/mobile/touch/keyboard, printer and network failures, real UAT | Test guide T01–35 and UI-E2E-01–12 applicable pass; failures tracked |
| I-06 | Pilot readiness, backup/restore, monitoring/redaction, rollback, staff training and sign-off | G4 approval, scope gates, support owner, incident plan |

Evidence per test: ID, environment, commit, data fixture, expected/actual, result and defect. Tag MOCK vs REAL explicitly. Prioritize no critical security/stock/cash defects. If contract mismatch, fix jointly and retest impacted UI; do not silently add client workaround. Pending policy actions remain disabled/omitted until approved. Do not claim release-ready before signed acceptance.
