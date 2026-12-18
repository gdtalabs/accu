# ACCU v22 — Diagnostic packages / combos
Based on ACCU v21, including the logo-first startup, clinical letterhead, v20 pharmacy features, OPD / OB-GYNE fields, patient records, and diagnostic worklists.

## 1. Apply the database migration first (Supabase)
Back up your database securely and test on a staging copy if possible. Do not use the go-live reset to install packages.

1. Open SQL Editor and use **New query**.
2. Run `supabase/00_check_prerequisites.sql` (read-only). Migrations 10–20 in the displayed list must be OK. Migration 21 may initially say MISSING.
3. If 18, 19 or 20 is missing, install only the missing prerequisite SQL from your corrected v20 patch, in order. Do NOT rerun old migration 19 after installing migration 21: that would replace the package-aware payment/request functions.
4. Open a new BLANK query, copy the entire `supabase/21_diagnostic_packages.sql` file from its first comment through its final SELECT and run once. Do not paste into part of an existing function. The migration is transactional; if an error occurs, stop and send the exact message. Do not remove prerequisite or role guards.
5. Re-run the read-only checker: the package row should now say OK. This checks function/table presence, not comprehensive integration success.

Migration 21 adds a separate package catalog and walk-in request mapping table. Existing services, historical orders and transactions are not rewritten. It updates the linked diagnostic request and payment RPCs, retaining existing authorization and billing checks. Staff accounts and inventory are not changed.

## 2. GitHub / Vercel
After SQL succeeds, replace these root files in a single commit:
- index.html
- app.js
- backend.js
- service-worker.js
- splash-loader.js
- splash-loader.css

They include the v21 startup and print changes. If you have custom HTML changes, merge these changes instead of overwriting them. Keep your existing config.js, style.css, accu-logo.jpeg, barcode/receipt scripts, manifest, sounds and all other assets. Wait for the deployment; close/reopen the installed PWA and refresh each workstation so every device uses v22. Old versions cannot correctly submit package-aware billing metadata. Do not deploy the new app before applying the SQL.

## 3. Admin: create packages
Go to Admin > Service Catalog / Services Offered > Packages / Combos > + Create Package.
- Name the package.
- Choose **Sum of current prices** or **Fixed package price**.
- Select 2–100 existing lab/radiology services (A–Z; search available).
- Preview the sum and chosen total, then save.
- You can edit or deactivate packages from the manager. Edit an inactive package to reactivate it.
- Packages with unavailable or archived members cannot be selected. Update the package definition or restore the service before offering it. Editing current catalog prices does not alter previously submitted requests/bills.
- No example packages, prices, medical service combinations or clinical recommendations are installed automatically.

## 4. Physician: choose packages while documenting consultation
Consultations > active assigned encounter > Laboratory / Radiology Request.
- Search and tick one or more packages, optionally add individual services.
- The package card displays its included tests/studies and price; the server resolves every component automatically.
- A test cannot be included twice in the same submission (e.g., from two packages, or package plus individual test). An overlapping selection is rejected before submission and again on the server.
- Complete Consultation submits one locked internal charge to the Cashier plus separate departmental orders and existing notifications. External requests are printable clinical requests, not ACCU charges.
- This preserves the previous one-request-per-encounter and assigned physician access rules.

## 5. Walk-in / separate paper request (no fake consultation)
For a registered patient with a new, authorized written request:
- Receptionist, Administrator, MedTech or radiologic technologist: Laboratory / Radiology > + Package Request.
- Cashier / Administrator: POS > Clinic / Lab > + Diagnostic Package.
- Select patient, date, requesting clinician as written, and enter a unique paper reference. Tick the package(s), and optional extra tests. Confirm that the original authorized request was checked and not already encoded.
- MedTech can encode laboratory-only packages; radiologic technologists can encode radiology-only packages. For a mixed package, use Reception, Cashier, Admin or the physician's authorized internal consultation request. Existing report-only radiologist privileges are not expanded.
- Send Package to Cashier. A separate billing reference starting PKG- is created, not a physician consultation. One pending charge and real lab/radiology order(s) are created atomically. Cashier can then Load Charges and pay it normally.
- Do not separately encode the components as paper orders or add them to POS. A repeated patient/paper reference or overlapping pending diagnostic charge is rejected. Check already-paid/other historical requests before creating a new request: the system cannot infer every duplicate clinical order.
- Check payment status from the diagnostic worklist, consistent with the clinic's workflow.

## 6. Pricing, reports and records
Each selected package produces only its configured total. For a fixed-price bundle, the server allocates the amount across service components proportionally to their regular prices, rounded in cumulative cents, with the last component adjusting the rounding remainder. If all regular prices are zero, the amount is divided evenly by component. Sum pricing uses current component prices. Separate optional tests and PF are additional.
- Package name appears on request/worklist/receipt; the itemized receipt shows component allocations, NOT a second package fee. This preserves laboratory/radiology departmental sales/refund breakdowns and individual clinical results. For example, a fixed ₱600 package with regular prices totaling ₱680 adds precisely ₱600 before applicable transaction discounts.
- Existing discount procedures remain in place. Ask the clinic accountant/administrator to review the package allocation and any applicable discount policy before go-live.
- Submitted requests and paid records retain snapshot prices and package labels. The package catalog is not a tax invoice.
- Existing linked-request limitation remains: do not cancel only the billing row or edit individual tests of an already submitted package. Coordinated clinical cancellation/financial correction is not included. Use an authorized administrator and verified clinical/accounting correction procedure.

## 7. Test before real operations
Test on staging or a verified backup, using only dummy patients:
- Create laboratory-only, radiology-only, and mixed packages, both Sum and Fixed. Confirm archive/inactive member handling, name uniqueness and stale edits.
- Example calculation only: member prices 350 + 180 + 150 = 680; fixed price 600, total component amounts must equal exactly 600. Verify regular standalone prices still unchanged.
- Submit physician internal package; verify cashier sees one handoff, MedTech and Radiology get the correct individual tests; complete payment and check payment status/notifications. Try choosing the same test individually and within a package: reject.
- Submit external request and print; it should not create an ACCU diagnostic charge.
- Encode a separate authorized walk-in package from each permitted role; check the written reference, existing patient, department restrictions and duplicate prevention. Reopen payment after catalog edit and verify historical package total is unchanged.
- Verify physician patient scoping, MedTech released result print, A4 letterhead, and prior pharmacy POS / staff features.
- Verify fixed-price allocation on receipt, departmental reports, and partial refund calculation before use. This version does not implement a separate coordinated cancellation UI.
- Local validation: JavaScript syntax and VM mocks for package pricing, stale/unavailable catalog selections, department filtering, overlap checks, versioned selection payload and labels; v20/v21 regression tests. Live Supabase SQL execution, actual role/RLS behavior, concurrency under production load, and browser/print visual layout have NOT been tested. Do not skip actual end-to-end tests.

## 8. Optional sample reset — updated for v22
The separate go-live preview/reset scripts in this ZIP supersede v20 reset scripts. They include diagnostic_package_handoffs in the sample archive/clear allowlist, and preserve diagnostic_packages (the configured package catalog). Run only after all sample workflows are complete, after confirming no real transactions or patients are in the targeted data, after making a secure independent backup, signing out ALL devices, and pausing online orders. Preview first, follow confirmation/optional dummy patient instructions, then reconcile actual inventory stock manually. Do NOT run reset as part of the ordinary SQL migration or after going live.
