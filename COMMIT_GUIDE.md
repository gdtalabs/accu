# ACCU 19 — Physician Diagnostic Requests

Based on the Diagnostic Catalog & Notifications patch (18). Back up production and finish ongoing transactions first. Apply to a test project if possible. The SQL must succeed before deploying the matching frontend; update all workstations together. Never replace config.js. No Edge Function change.

## Install
1. Supabase SQL Editor: run `supabase/19_physician_diagnostic_requests.sql` in full. Requires migrations 10–18, particularly 11, 16, 17 and 18. The final SELECT checks the request-history table and submit RPC. If any error occurs, stop; the SQL uses a transaction. Do not rerun the original schema or delete existing records.
2. GitHub repository root: replace `app.js`, `backend.js`, `service-worker.js` from this folder. Keep all other files including pharmacy barcode/thermal printing, index.html, config.js, assets, online store and Edge Functions.
3. Refresh the deployed site on every workstation. Log in with linked physician and staff test accounts.

## Workflow
- Physician opens an assigned patient's consultation, ticks active services in categorized/A–Z search, and chooses Within ACCU or Outside facility. External mode accepts additional tests not in the catalog, one per line. One destination per encounter in this version; mixed internal/external requests in one submission are not implemented. Use existing paper workflow separately for an additional outside request if needed.
- Complete Consultation saves private EMR notes and request atomically; Complete & Print Request additionally opens printable A4 form (use browser Print/Save PDF). Save Notes Only/Print OPD do not send or save selected tests, with a warning if selections are present. Reprint from completed encounter via Patient Record → Consultations → Edit Notes → Reprint Request.
- Internal: creates one lab order and/or one radiology order, one pending cashier handoff including PF plus diagnostic snapshots, and department notifications on successful commit. Cashier opens Clinic / Lab POS → Pending Consultation & Diagnostic Charges → Load Charges → payment. Do not manually charge or encode the same request again. One locked linked payment; price/type/ID/name/tax snapshot validated by RPC. Legacy manual transactions remain supported and do not have full duplicate detection.
- External: saved for printing, no ACCU diagnostic order or charge, no MedTech/Radiology notification. Existing PF-only workflow still applies. Print and have physician sign where required. External facility determines its own charges. Internal copies also say do not re-encode.
- Diagnostic worklist: sound notification at request creation and another when linked payment is recorded. Check payment button reads live status via a department-scoped RPC. Worklist actions are not blocked by payment (follow clinic policy). Alerts require an active Realtime subscription and sound permission; closed-app push is not included.
- Internal request cancellation via cashier alone is blocked to avoid leaving unbilled active orders; PF corrections remain available with existing reason history. Coordinated diagnostic cancellation/reversal is not implemented. Existing refund and paper-request workflows remain.
- Existing doctor-specific patient visibility policies and physician direct order-write guards remain. New request table has own-assignment RLS; creation uses narrow validated security-definer RPC. Legacy mark-only cashier RPC is revoked; current UI uses atomic pay RPC. No migration rewrites historical clinical or sales rows.

## Test before production
1. Two physician accounts with distinct patients: confirm unassigned encounter request denied even via RPC; assigned account can submit.
2. Check CBC and X-ray in a dummy visit; search/switch sorting; selections retained. Complete once; one lab and one radiology order, one billing handoff. A second submission must fail (closed encounter).
3. Confirm correct departments receive only their requests; compare cashier total to configured PF + snapshots; load and pay once. Try stale/duplicate payment, changed price, wrong item, and PF correction. Verify payment status from MedTech and RadTech.
4. Outside facility with a custom test: complete & print; confirm saved request/reprint, PF-only (if applicable), no diagnostic order/charge/notification.
5. No selected test: verify legacy completion and paper request. Save Notes Only and OPD printing must not send requests. Verify historical result views and pharmacy scanner still work.
6. Check catalog edits and archive after opening a form: submission of stale service revision must fail and roll back. Test network interruption and refresh worklists before retrying.

## Test scope / limitations
JavaScript syntax and mock helper tests (selection, internal total, outside custom tests, print content/escaping, payment button) passed. SQL was inspected and static integration markers checked; PostgreSQL/Supabase execution, RLS, browser end-to-end flow, printer, physical device, concurrent checkout and live Realtime delivery have NOT been tested. Existing diagnostic status/result updates still use the prior bulk sync implementation; this does not resolve all legacy concurrency issues. No direct production connection or deployment was made.
