# ACCU v20 — Pharmacy inventory, diagnostic worklists, printing and OB-GYNE clinical notes

**Based on the saved December 14 v19 app.js, backend.js and service-worker.js.** This is a replacement-file commit patch, not a new installation. Do not replace config.js or reinitialize your database. Deploy these three files together.

## 1. Supabase first (before uploading the JS files)

1. Open SQL Editor, New Query, and run `supabase/00_check_prerequisites.sql`.
2. If the earlier physician request migration failed, do not skip the dependency check. Check that 10 (physician privacy), 11 (EMR), 13 (MRN), 15 (service catalog), 16 (cashier audit), 17 (OPD) and 18 (notifications) were successfully installed. The diagnostic result identifies missing functions; it cannot establish that every historical migration fully ran. Use the earlier matching SQL file for any missing prerequisite, starting with the earliest. Do not blindly rerun all old migrations, because old function definitions can replace newer ones.
3. If 19 is MISSING and all its prerequisites have been successfully applied, run the bundled `19_physician_diagnostic_requests.sql` in a new query. If migration 19 is already installed, do not rerun it. Rerun the prerequisite check and confirm all are OK. If a migration fails, stop and send the exact error.
4. Run `20_obgyne_clinical_fields.sql` in a new query. It extends the existing private EMR save function's allowed text fields, retaining assigned-physician access, record revisions, atomic completion and audit trail. No historical data is deleted.

## 2. GitHub / Vercel

Upload and replace the existing root files:
- app.js
- backend.js
- service-worker.js

The SQL files are for the Supabase SQL Editor; keeping them in your GitHub supabase folder as records is optional. **Do not run the go-live reset as part of deployment.** Keep the existing HTML, config, barcode/receipt scripts, CSS and other assets. Commit the three JS replacements together. Wait for Vercel deployment; sign out, hard refresh or close/reopen installed PWAs on each workstation, then sign back in.

## 3. New features

**Pharmacy → Products & Inventory**
- Product A–Z by displayed/generic product name, then brand and batch expiry. Applies to inventory, POS browse/search, barcode management and recently deleted product lists.
- Filter buttons with counts: All products, Expired, Expires within 90 days, Out of stock, Reorder, No selling price. Filters combine with product search; counts are per active inventory/batch record. A batch may match multiple filters.
- Expiry date is interpreted in the Philippines: today is not past expiry. The 90-day window includes today's date and day 90. Reorder = quantity at or below the configured reorder point, including zero. No price = blank, null, nonnumeric, zero or negative selling price for review; this does not change historical prices or your sale policy. No purchase cost is shown to Pharmacy Assistants.

**Physician → Consultations → Lab / Imaging Request**
- Open an active assigned encounter, use the shortcut, search tests and tick the A–Z list (category grouping remains optional).
- Select Within ACCU or Outside facility. Complete Consultation sends the internal request atomically, together with the PF/diagnostic charge to Cashier and notification/worklist to MedTech/Radiology. The external selection saves a printable request and does not create ACCU diagnostic charges. No separate request is submitted by Save Notes Only.
- This retains v19's one-request/destination-per-encounter rule. No ordering after completion or automatic re-encoding; use signed paper/review if an additional order is needed until a multi-request workflow is designed.
- Patient Record → Requests shows stored electronic and external requests with print option.
- OB-GYNE encounters get expanded optional GTPAL, prior pregnancy outcomes, LMP/AOG/EDD, menstrual, gynecologic, contraception/reproductive, prenatal history and focused abdominal, fetal, breast, pelvic/cervical, consent/chaperone fields. No assumed normal findings or automatic clinical decisions. Providers should review for clinic-specific protocols.

**Cashier → Clinic / Diagnostic POS**
- All catalog services A–Z, with search by name, type or category. Pending handoff service names A–Z; patient payment queue remains chronological.
- Use Load Charges for the pending electronic request, rather than adding its tests again. Existing handoff and payment validation are retained.

**Laboratory → Orders**
- MedTech and physician see the electronic order label. Physician sees only patients scoped to their account. Search by patient, MRN, order reference, tests, status or requesting clinician; filter electronic, paper, released or pending orders. Refresh orders if a notification was missed. Worklist remains newest date first (then patient A–Z); listed tests are alphabetical.
- MedTech can check payment status through the existing database function, not another charge. Release/results encoding remains a MedTech function.

**Clinical printing**
- In Patient Record: Print Patient Record, Print OPD Form, Print Request, Print released lab results and final radiology reports. A released lab result has a print shortcut in the physician worklist.
- A4 print or Save as PDF via browser print dialog. Patient/encounter identifiers and saved result components are included. The full record includes assigned consultations and medical history plus released/final results. Unreleased results are not printed. These are clinical record copies, not separately authenticated lab reports or official PhilHealth forms.

## 4. Go-live reset — separate and optional

Since all current encounters and transactions are test samples, but catalog, actual inventory, staff and settings must remain, see `go-live/01_preview_sample_data.sql` and `go-live/02_archive_and_clear_samples.sql`.

1. Schedule downtime: stop taking online orders, sign out and close EVERY ACCU tab/PWA on every device. Wait for existing writes; do not allow old in-memory data to sync back after reset.
2. Back up the database independently using a secure, authorized backup/export method. Save inventory quantities separately for reconciliation. These backups may contain sensitive information: keep them access-controlled, not in a public repository.
3. Run the preview and verify ALL targeted operational rows are test data. Also verify any online orders and supply movements are samples. If anything is real, STOP; this script does not identify individual samples.
4. Read the reset file. It is deliberately disabled until you replace the confirmation value `NOT CONFIRMED` with `ALL OPERATIONAL RECORDS ARE TEST DATA`. Default preserves patient directory/MRN. Set `clear_dummy_patient_directory` to true ONLY if every patient registration is a dummy and you intend to delete them too. Patient notes, histories and visits are archived and cleared either way; no sequences are reset.
5. Run the entire reset script ONCE, using a new SQL Editor query (not the application or a recurring migration). It locks/archives/deletes the allowed sample operational data in one transaction, rolls back on unexpected FK dependencies/DELETE triggers, doesn't use CASCADE, and keeps a private, RLS-protected archive under `accu_prelaunch_archive`. An archive is not a substitute for an independent verified backup. Preserve security/audit and login logs, staff messages, actual inventory, lab supplies, store catalog, services, staff and settings. It clears sample-linked operational notification categories but not unrelated staff alerts.
6. Check the returned archive batch counts and run preview again. Confirm transactions, cashier queue, consultations, lab/radiology orders, requests, returns/refunds and operational movements are zero; verify inventory/service/staff counts are unchanged. If any error occurs, STOP and do not change dependency guards.
7. Physically count every stock batch and reconcile current quantities through the authorized inventory screens. This reset intentionally does not add test-sale quantities back, to avoid double-restocking (returns, manual edits, spoilage and online orders may already have affected counts). Verify selling prices, reorder levels, stock, expiry and barcode labels before start.
8. Sign in afresh on all devices; verify blank operational queues and reports. Start recording real transactions only after approval. Do not run the reset again after going live. Securely retain the archive/backup only as long as appropriate for your clinic; arrange any restoration with a database administrator.

## 5. Test checklist on staging before go-live

- Check sample products with expired, today/day-90, zero quantity, reorder level and blank/zero price. Verify search works with filters and A–Z catalog; verify pharmacy assistant cannot see costs.
- Create an assigned OB-GYNE test encounter. Save notes, reload, and verify all entered fields persist and print; ensure other specialists do not see OB-specific form fields.
- In a test encounter choose CBC and ALT internally, complete consultation, verify cashier handoff PF + correct diagnostic total, MedTech order notification and payment status; do not re-encode. Pay and confirm worklist updates; encode/release a test result. Physician should see and print released result, but not unreleased values. Verify a different physician cannot access this patient's data.
- Test an external request: print request, no internal diagnostic order, only PF handoff where applicable.
- Test print using A4 preview and verify layout, results and patient identity before real use.
- When test workflows are complete, execute the optional reset procedure above only if all data remains sample.

Validation performed locally: JavaScript syntax checks and mocked-function tests of filtering, A–Z sorting, Philippine expiry date, physician-scoped order search, OB field rendering, and release-only record print. Browser visual rendering and live Supabase migrations/payment/role enforcement have not been executed in this environment. SQL reset is designed to fail safely if your actual schema differs. Test on a staging or verified backup before production use.
