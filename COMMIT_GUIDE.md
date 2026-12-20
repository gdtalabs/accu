# ACCU v23 — Clinical forms and physician prescriptions
This is cumulative from v22 (packages, OPD/OB-GYNE, pharmacy filters, physician diagnostic requests, and logo-first startup). No inventory, existing payments, prices, patient records or staff accounts are cleared by this migration.

## 1. Supabase (before committing frontend files)
Back up securely and test in staging. Run each whole SQL file in a **separate, blank** SQL Editor query; never paste inside another function.
1. Run `supabase/00_check_prerequisites.sql` (read-only). The listed migrations 10–21 must show OK; 22 may say MISSING. An OK check indicates presence, not proof of successful real-life behavior.
2. If 21 alone is missing, run the included `supabase/21_diagnostic_packages.sql` AFTER prerequisites 10–20 are installed. If an earlier prerequisite is missing, stop and install only the appropriate missing prerequisite from the corrected v20 patch; do not reapply 19 after 21. If 21 is already OK, skip it.
3. Run `supabase/22_clinical_prescriptions.sql` in its entirety. This creates a protected prescription history table and physician-only save/void functions. No historical rows are rewritten.
4. Rerun the checker. Both 21 and 22 must show OK. If any SQL error appears, stop and send the exact error. Do not remove the prerequisite or security checks.

## 2. GitHub / Vercel
In ONE commit replace `index.html`, `app.js`, `backend.js`, `service-worker.js`, `splash-loader.js`, `splash-loader.css`. Keep all existing assets and custom config: style.css, config.js, accu-logo.jpeg, icons, sounds, barcode/thermal receipt scripts, store files, manifest, etc. Merge custom changes rather than losing them. Deployment will update static cache to v23; sign out/close/reopen each installed PWA/tab and verify the latest version before using real records.
Do not overwrite previous SQL files merely to install 22 and do not deploy v23 before SQL prerequisites are ready.

## 3. Clinic letterhead
Defaults: (0945) 168 5131 and labdiagnosticcenteraccu@gmail.com.
Admin > Clinic / Diagnostics Profile: existing Display name and Address are retained. Clinical forms service phone/email can be changed here; save business profiles, verify sync and refresh. A blank clinic address falls back to Doña Brigida, Tolosa, Leyte on clinical forms. Set the saved address here to the same value if a different address is present. These fields are separate from the existing business contact, so receipt settings are not changed.
Clinical letterhead applies to released lab print, final radiology print, patient record, OPD, electronic diagnostic requests, and the new forms.

## 4. Blank paper forms — no patient/order/sale record created
Consultations > Print Forms; Admin > Clinic / Diagnostics Profile > Print Forms; Lab/Radiology > Print Request Checklist.
Choose form:
- Laboratory Request / Radiology-X-ray Request
- Ordinary prescription (Rx pad)
- Medical Certificate
- Medical Referral Form
- Patient Instructions / Tagubilin (medications, home care, follow-up, return precautions)
- Fit-to-work / school clearance (unmarked assessment options)
Select A4 or short bond / Letter (8.5 x 11 in). Click Open Print Preview, then Print / Save as PDF. Use 100% scale, portrait, correct paper size, and turn off browser headers/footers. The form loads the current catalog from Supabase when opened; the compact diagnostic checklist lists active services in the selected department A-Z, excluding archived services. A failed or empty catalog is not printed as a pre-listed checklist. Export current lab & radiology service list (CSV) is available for creating an offline PDF from the real service names, not the starter/demo catalog. Choose a category if the catalog is very long. Preview attempts 2–4 columns; if space is insufficient, it warns rather than cutting off tests. Actual page count depends on catalog length, address, printer margins, and browser. Do not suppress extra pages or shrink text until illegible.
For external services mark Outside facility and write the destination and other tests. Printing this blank form does not notify Cashier or create charges. For paper ACCU requests, staff encode the authorized request once via the existing paper-request workflow. The online electronic internal request is already sent to Cashier and departments; do not duplicate it.
Standalone 7-page PDF sets are print-only generic templates (A4 and short bond). Because live catalog/settings are not accessible when generating them, the PDF clinic address uses the supplied Doña Brigida, Tolosa, Leyte, and blank diagnostic checklist lines are provided. Print from the app for the actual saved address and current pre-listed tests.

## 5. Physician-entered Rx (separate from POS)
Open Consultations > Rx for an assigned encounter or Patient Record > Prescriptions > + New Prescription.
- Ensure the assigned physician is linked to their own staff account and has a recorded PRC license number in Admin > Physician Directory.
- Select an assigned, non-cancelled encounter. Patient identity comes from that encounter. Enter generic name, optional brand, strength, dosage form, dose, route, frequency, duration, and quantity for each medicine; add additional instructions. No automatic medicines, dosing, interaction screening or dispensing.
- Review every field and confirm the clinician verification checkbox. Save & Open Print Preview saves a dated patient/physician/medicine snapshot with a unique reference. Print or save PDF and manually sign after reviewing the actual output. Reopening Prescriptions shows saved records; print again from the same record rather than creating a duplicate. No stored digital signature is provided.
- Prescription history is accessible to the assigned physician and Admin (read-only); prescription creation, printing of a saved Rx and voiding in the UI are physician-only. The server checks the physician-to-encounter relationship and RLS restricts reads; do not share credentials.
- If a mistake was saved, Void with reason. A voided record remains in history and cannot be printed again via this UI. Notify/reconcile any paper or exported copy with the patient and pharmacy; the system cannot retract a paper prescription or previously saved PDF. A corrected prescription requires a new record, not overwriting the previous one.
- Ordinary prescriptions only; clinic must review format and applicable Philippine requirements before use. Do not use these forms for medicines requiring special prescription forms, and do not treat saved unsigned records as authenticated prescriptions. Medical certificates and clearance must be completed after clinical evaluation and manually signed. The other six templates are blank only; handwritten documents need to be retained through the clinic's records process. No automatic certificate or referral creation, fitness determination, medication safety validation, e-signature, dispensing, stock, or pharmacy billing integration is provided.

## 6. Testing BEFORE real clients
- Test blank forms on both A4/Letter with the live long service list, categories, logo, contact, actual printer preview. Test electronic internal/external requests; ensure no duplicate charges and full list visible.
- With dummy users/patients, create a prescription with complete fields; ensure default dose is blank, validation blocks empty fields, proper patient/MRN/license/date and reference appear, no inventory/payment changes. Verify reprint uses the same saved record. Void with a reason, confirm history persists and printing blocked. Try another physician's encounter and a nonclinical user: server must deny changes and private reads. Verify Admin read-only and no automatic signature.
- Check login splash, prior package flows, previous privacy rules, patient records, pharmacy filters, cashiers and released lab/radiology prints.
- Local checks: JS syntax; VM regression tests for v20-v22 pharmacy, startup, role scope, diagnostic packages, new forms A-Z/categories/escaping and contact; PDF files rendered and confirmed seven pages each. Live Supabase SQL, RLS, actual browser/PWA print and actual printer behavior NOT executed in this environment. Do the above staging tests, including checking actual stored prescription data, before use.

## 7. Go-live sample reset (optional, pre-launch ONLY)
The updated scripts in go-live include clinical_prescriptions in the archive/clear targets and preserve the inventory, catalog (including packages), staff and settings. Use only after tests finish, secure independent backup, all devices signed out and closed, online orders paused, preview counts verified, and every targeted operational record confirmed to be sample data. Follow the explicit confirmation and optional dummy patient directory removal instructions; reconcile stock by actual count, not a blind rollback. Never run automatically with this migration or after starting actual transactions. No sequences are reset.

## Prior package workflow reference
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

