# Shared design fixture — UX-07..09

27 November 2026 · synthetic Indonesian retail examples, never production metrics. These are design snapshots, not executed stock or financial transactions. All modules remain pending G1.

## Context and snapshots

- Organization: Koperasi Serba Usaha Harapan (KSU Harapan); operational store: Toko Harapan Pusat. Unit Sembako Barat is a draft store, so its sales are zero / unavailable, never invented sales.
- Snapshot A: 27 November 2026, 10:10 WIB, before TRX-081-043. SHF-081: 42 completed paid sales, Rp4.825.000 = direct 34 / Rp3.975.000 + pickup 8 / Rp850.000. Opening Rp300.000, approved refunds Rp0, expected cash Rp5.125.000, counted Rp5.120.000, variance −Rp5.000, closure remains policy-held.
- Snapshot B: 10:14 WIB, after direct TRX-081-043 (rice1 + oil1L2, Rp107.000). 43 sales / Rp4.932.000 = direct35 / Rp4.082.000 + pickup8 / Rp850.000. Expected cash Rp5.232.000. The pre-sale count cannot appear on this history frame.
- Snapshot C: separate receiving task at 10:12 WIB based on A, SJ-2026-042. Supplier draft changes no stock. Gula20 delivered =19 accepted +1 rejected; Minyak2L12 delivered/accepted. Accepted value19×Rp15.800 +12×Rp30.800 =Rp669.800. Rejected valueRp15.800 is excluded, no payable/accounting implication. After confirmation Gula F21/R2/T19/nonlayak1, Minyak2L F17/R2/T15/nonlayak0. Rejected goods were never stocked and must not also create a damage/return stock movement. Other balances remain A. Snapshot C is not combined with B.
- RET-2026-004 Rp18.500 is a pending request, never a realized refund.

## Inventory A (same catalog as UX-06)

| SKU | Product | Barcode | Unit | Sell | Private buy | Physical | Reserved | Available | Non-sellable |
|---|---|---|---|---:|---:|---:|---:|---:|---:|
| BRS-PND-5KG | Beras Pandan Wangi 5 kg | 8991002100451 | sak | 72000 | 64500 | 100 | 3 | 97 | 2 |
| MYK-GRG-1L | Minyak Goreng 1 L | 8991002100112 | botol | 17500 | 15200 | 48 | 6 | 42 | 0 |
| MYK-GRG-2L | Minyak Goreng 2 L | 8991002100129 | pouch | 34000 | 30800 | 5 | 2 | 3 | 0 |
| GUL-PAS-1KG | Gula Pasir Putih 1 kg | 8991002100307 | bungkus | 17000 | 15800 | 2 | 2 | 0 | 1 |
| KCP-MNS-550 | Kecap Manis 550 ml | 8991002100512 | botol | 18500 | 19000 | 26 | 2 | 24 | 0 |
| TLR-AYM-1KG | Telur Ayam Negeri 1 kg | 8991002100604 | kg | 28000 | 24500 | 18 | 2 | 16 | 1 |
| GRM-DPR-500 | Garam Dapur 500 g | 8991002100710 | bungkus | 4500 | 3400 | 65 | 0 | 65 | 0 |
| TPG-TRG-1KG | Tepung Terigu 1 kg | 8991002100826 | bungkus | 13000 | 10800 | 38 | 2 | 36 | 3 |

Do not add unlike units into a business inventory metric. Integer sell units only. Private buy values require a separate permission; report viewers do not automatically receive cost access.

## Current active orders A — reservation reconciliation

| Order | Status | Reserved items | Amount |
|---|---|---|---:|
| ORD-2026-0214 | Pesanan masuk | Gula2 + Minyak2L2 | 102000 |
| ORD-2026-0204 | Pesanan masuk | Minyak1L1 | 17500 |
| ORD-2026-0203 | Pesanan masuk | Minyak1L2 | 35000 |
| ORD-2026-0213 | Disiapkan | Telur1 + Tepung2 | 54000 |
| ORD-2026-0205 | Disiapkan | Minyak1L1 | 17500 |
| ORD-2026-0211 | Siap diambil | Beras1 + Minyak1L2 | 107000 |
| ORD-2026-0208 | Siap diambil | Beras2 | 144000 |
| ORD-2026-0207 | Siap diambil | Kecap2 | 37000 |
| ORD-2026-0206 | Siap diambil | Telur1 | 28000 |

9 unpaid orders / Rp542.000, split new3 / Rp154.500, preparing2 / Rp71.500, ready4 / Rp316.000. Reservation vector exactly matches the eight SKU rows. These amounts are never completed revenue or cash. ORD-2026-0209 is an older no-show policy review snapshot, not an additional current reservation. ORD-2026-0194 / TRX-079-018 Rp142.000 is historical with Kecap snapshot Rp22.000; current Kecap Rp18.500 does not rewrite it.

## Reporting definitions

- Paid sales use completed sale time, never order creation time; grouping WIB, start inclusive/end exclusive. Current outstanding is an as-of snapshot, not a sum of orders created within a date range.
- Gross completed paid amount minus authorized posted refunds = net paid sales. Cancellations and expired unpaid orders contribute zero. Pending refunds contribute zero deductions.
- Daily product sales A: Beras29/Rp2.088.000; Minyak1L37/Rp647.500; Minyak2L15/Rp510.000; Gula20/Rp340.000; Kecap12/Rp222.000; Telur23/Rp644.000; Garam31/Rp139.500; Tepung18/Rp234.000. Sum Rp4.825.000. Historical transaction quantities require opening/movement records; current stock is not a sales calculator.
- 21–27Nov completed sales: Rp480.000, Rp620.000, Rp350.000, Rp583.000, Rp1.000.000, Rp5.282.000, Rp4.825.000 =Rp13.140.000. 26 November includes closed shift SHF-080 (48 completed sales / Rp5.140.000) plus historical TRX-079-018 on SHF-079 (1 / Rp142.000), totaling 49 / Rp5.282.000. These are synthetic chart fixtures, not growth claims.
- CRM 30-day linked customer spend Rp32.740.000 is distinct from anonymous216 receipts/Rp14.320.000. All-sale total Rp47.060.000 if using this same date/scope window. Customer count182, members34, open complaints3. CRM historical12 unpaid/Rp1.480.000 is a period cohort, not current outstanding542k.
- No profit, accounting statements, payable balances, unreliable stock valuation, or supplier on-time scores without promised-date evidence. Receiving performance = observed accepted/rejected counts with denominators and date range.

## Permissions and policy

Admin organization accesses assigned organization/stores; store manager sees assigned stores only. Reports and exports recheck permission and redact costs/PII; cashier sees own shift, not organization reports/settings. No platform superadmin data access is implied. Custom roles, member special pricing, return/refund rules, shift tolerance, expiry, fractional units and supplier-return accounting remain unapproved proposals. Publication and access changes retain historical data. Last organization administrator cannot be revoked or demoted until another authorized admin is active.
