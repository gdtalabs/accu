# ACCU v27.3 — Cashier combo centavo totals hotfix

## Why a discounted combo could not complete
The v21 package migration already allocates the fixed package price across all included tests in exact centavos, and the v23 walk-in request migration stores these server-authoritative allocated charges. The cashier's JavaScript previously added the amounts using binary floating-point numbers and sent the raw subtotal to `accu_pay_handoff`. Example: a saved ₱500.03 combo with allocated prices ₱166.68, ₱166.67 and ₱166.68 produced the JSON subtotal `500.03000000000003`; PostgreSQL correctly rejected the mismatch against numeric ₱500.03 with "Incorrect transaction totals." The discount calculation also previously used binary floating-point rounding, which can differ from PostgreSQL at exact half-cent ties.

## Changes
- Sum all saved charges using exact integer centavos. Keep the discounted package component allocation and original package metadata; do not use the unbundled catalog prices or subtract package savings twice.
- Compute optional percentage discount in hundredths of a percent with half-up centavo rounding, matching PostgreSQL numeric. Calculate cash tender and exact change using the same centavo arithmetic. Ordinary JSON numbers are transmitted after exact calculation.
- Package totals shown in the cart/receipt are exactly the sum of the included line amounts. The cashier rejects an inconsistent or incomplete package snapshot; reload the original charge, do not change line amounts manually.
- Values with invalid or sub-centavo money precision, out-of-range percentages, fractional-cent line charges, and insufficient cash are blocked with a message instead of being silently rounded or accepted. Discount percentage uses the existing UI's 0.01% step.
- No database schema, historical payments, catalog prices, patient records or inventory rows changed. The existing server-side per-line, package revision, patient, status, amount, role and duplicate-payment validation remains intact. Existing separate pharmacy transactions remain in place.
- Based on v27.2 frontend, including the diagnostic result PDF attachment UI. The PDF feature still requires migration 25 from the prior patch; installing this hotfix does not run or replace that migration.

## Install (no NEW SQL for this hotfix)
1. Preserve your prior Git commit for rollback. This is a replacement for the v27.1/v27.2 frontend **on top of** v27 Operations and previously installed diagnostic package and walk-in migrations 21 and 23 (and migration 24 for operations).
2. Upload/replace only `app.js`, `index.html`, and `service-worker.js` at the existing GitHub website root. Leave backend.js, operations-v27.js, config.js, style.css, logos and other files alone.
3. Commit and wait for the deployment. Hard-refresh all cashier browsers, and close/reopen installed PWA. Static cache now uses 27.3. If an old screen persists, verify the loaded app.js?v=27.3 before retrying.
4. If a combo request was already saved and the earlier checkout failed, **do not recreate the request**. Check Reports and Pending Charges first to verify that it was not already paid. If still Pending, Refresh Charges → Load Charges on the existing request → enter tender/payment → Complete Transaction.
5. If invoice/reference was recorded separately, avoid issuing duplicate invoices; follow the clinic's reconciliation procedure.

## Test before processing actual payments
- On staging, set a fixed combo with three services normally costing ₱250 each and a combo price of ₱500.03. The allocation can produce centavo values such as ₱166.68, ₱166.67, ₱166.68. Confirm the cart and transaction subtotal are exactly ₱500.03, not ₱750, and exact cash ₱500.03 produces zero change.
- Test tender ₱600.05 and additional authorized custom discount 12.35%: subtotal ₱500.03, discount ₱61.75, due ₱438.28, change ₱161.77. Test noncash and insufficient cash.
- Check sum-priced and fixed-price packages, mixed departments, multiple nonoverlapping combos, PF plus diagnostic charge, normal single tests, pharmacy sale, pending charge reload, receipt and diagnostic worklist status. Confirm no accidental duplicate payment. If your existing package total differs from its saved allocations, stop and contact admin; this patch does not override server amounts.
- Verified: Node syntax, synthetic fixture reproducing the exact former floating-point failure, full mocked checkout for cash/noncash and discount, server-like exact-cent checks, prior startup/catalog/EMR/attachment regressions. Not run against your live Supabase deployment. If the same error remains after deploying and reloading, send a screenshot of the exact error, combo amount, and displayed line amounts (hide patient details). Do not bypass validation or collect a second payment.
