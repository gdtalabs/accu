# ACCU v27 — Operations Controls
Built from v25 Clean Clinical Forms (includes v24 walk-in diagnostics/radiology review). This is a **commit patch**, not a full website or YAKAP integration. The v26 YAKAP starter is separate. No sample reset, no production update, no BIR invoice certification.

## Install in a staging Supabase project first
1. Back up database and Storage objects and retain the currently deployed Git commit. Close other ACCU browser sessions and pause checkout, returns, receiving and stock edits during the eventual production deployment. Use synthetic patients/products in staging.
2. In Supabase SQL Editor open New query. Run the entire **supabase/00_v27_readiness_check.sql**. All rows must say OK. If any MISSING, stop and fix prerequisites.
3. In a NEW query paste the entire **supabase/24_operations_controls.sql** and Run. It begins with BEGIN and commits after installation; final result should show operations_rpc and stock_history. On error, stop, send full error and line. Do not remove guards, combine partly selected scripts, or rerun older migrations blindly.
4. In the staging website repository replace only root **index.html, app.js, backend.js, service-worker.js**, and add **operations-v27.js**. Keep config.js, style.css, logo, icons, barcode scanner, thermal printing, store and other files. v25 splash CSS/JS remain unchanged (included for consistency). Do NOT upload backup/ or credentials to a public website/repo. SQL and guides are administrative files.
5. Commit, deploy, hard refresh/reopen installed PWA on all devices. Verify v27 assets loaded and sign in with each authorized role. Old app sessions can bypass new RPCs or write stale stock; don't run old and new versions concurrently.
6. Only after staging acceptance tests pass, repeat backup, readiness, migration, frontend deploy and verification on the actual clinic project. Never apply a sample reset merely to install this upgrade. Migration does not delete existing data.

## Features and roles
- Administrator: Operations → Cash drawer, Stock reconciliation, Batch & expiry, Suppliers & purchase orders, Sales summaries, Backup & recovery, Appointments & follow-ups.
- Cashier: Operations → Cash drawer. Open drawer before sales. Account/entity scope; not one shared drawer for multiple logins. Admin can review all shifts, each operator closes their own shift.
- Pharmacist: stock reconciliation, batch count, purchase orders, cash drawer. Pharmacy assistant may view stock history and batch counts and operate own pharmacy drawer, not create POs or reconcile stock/batch quantities. Purchase costs not exposed by assistant RPCs.
- Physician/receptionist: appointments and follow-up worklist, with overdue/due-within-24-hour reminder count on dashboard. Physician scoped by assigned patient/doctor. Staff confirm actual contact via approved channel. No automated SMS/email.
- Sales: choose date range, daily/monthly/yearly grouping; entity breakdown, recorded refunds and credits, export CSV. Internal reports only.
- Backups: private scripts and deployment instructions in backup/. No scheduled job is activated by frontend/migration.

## Cash drawer rules
Capture opening funds and committed cash sales by authenticated actor/entity. Explicit cash refunds reduce drawer; noncash does not; unknown tender methods flagged for review. Verify unknown tender, record a signed manual movement referencing the refund only if cash changed hands. Unassigned records saved with no open drawer are counted in today's warning. Close only after reviewing unassigned/pending saves. Variance = counted minus expected. Closed shifts immutable. Pre-v27 records not assigned retroactively. Other manual corrections or online orders that do not create applicable transactions/refunds require independent reconciliation. Internal operational check, not a general ledger.

## Inventory and purchasing rules
Physical count checks latest stock quantity and movement ID before saving with a mandatory reason. Movement history logs future quantity changes, before/after, actor, timestamp; v27 pharmacy sales/returns, physical counts and PO receipts record specific references; earlier workflows may be labeled Legacy stock change. Cannot retroactively reconstruct movements. Pharmacy sale and return each update stock and transaction together. Product-level expiry is validated when selling. **Batch register is a manual full per-product physical lot count, not automatic lot allocation.** Lot quantities must match system stock; later quantity movement marks batch snapshot stale until recounted. Check actual batch/expiry and quarantine expired/unsafe stock. True lot-level FEFO dispensing, sale and return allocation are future enhancements. Existing barcode and expiry filters remain.
PO supplier, optional quoted unit cost, products and quantities. Creating order does not change stock. Receive entire order once after verifying delivery; adds all stock atomically. No partial receiving, supplier editing or payables accounting; create separate orders for split deliveries. PO costs do not overwrite inventory costs. Update batch counts after receiving.

## Staging acceptance checklist
- Verify existing staff, barcode, prices, settings, patients and diagnostic records; other role views still work.
- Open cashier A clinic with PHP 500; cash sale 100, noncash 200 → expected 600. Cash diagnostic refund 50 → expected 550. Count 545, mandatory variance note, variance -5. Cashier B cannot read A shift; admin can. Close twice rejected. Separate pharmacy drawer. Test unknown refund method/manual adjustment.
- Product stock 10: reconcile to 8 with reason, history 10→8. Zero-difference count logged. Change stock in second browser and submit stale count in first: rejected.
- Pharmacy sale 2 from 8 → 6; insufficient qty, price change, expired product and repeated transaction ID do not deduct again. Concurrency: two requests for last unit, one must fail. Receipt, barcode and availability still work. Test cash/noncash pharmacy return, restock/quarantine, duplicate/excess prevention.
- Batch count two lots summing to stock; expired and <=90 day labels; invalid sum fails. Sale/PO/adjustment marks snapshot stale.
- Create supplier and multi-line PO: no stock change on create, receive exactly once. Repeat rejected. Cancel open order: no stock change. Assistant cannot see PO costs.
- Daily/monthly/annual summaries match committed transactions, refunds and credits separately. Check midnight PHT and historical imports.
- Schedule test patient follow-up. Reception/admin and assigned physician see; unrelated physician does not. Mark contacted/complete/cancel; no external message sent.
- Configure first private backup and test restore on isolated local Supabase. Verify counts and role/workflows; see backup/README.md. Never restore over production for test.
- Check console, sync status and Supabase logs. Do not proceed if tests fail.

## Limitations and rollback
JavaScript syntax, mock previous UI/backend tests and shell syntax checked locally. No PostgreSQL execution or live Supabase integration test available here. Staging integration/role and concurrency tests are mandatory before clinical or financial use. If request times out, verify reference/server record before retrying; don't assume timeout means not committed. Roll back frontend using prior deploy if needed; stop posting until database reconciliation. Do not drop new tables/audit history to troubleshoot.
