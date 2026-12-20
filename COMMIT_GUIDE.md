# ACCU v25 — Clean clinical print forms

**Format-only update to v24. No new migration or changes to patient, inventory, billing, diagnostic or staff data.**

## If v24 is already installed
Replace only these three files in the existing GitHub repository in one commit:
- app.js
- index.html
- service-worker.js

Suggested commit message: `Polish clinical forms and simplify prescription print layout`.

Keep backend.js, custom config, CSS, logo, barcode scripts, and other assets. After deployment, close/reopen the clinic PWA or refresh all staff devices to load cache v25.0. No need to rerun migration 23. 

If v24 has **not** been installed, follow the v24 prerequisites and migration 23 steps below, then deploy all required frontend files from this v25 ZIP instead of v24.

## What's changed
- ACCU letterhead with actual logo, name, contact details and saved address (fallback: Doña Brigida, Tolosa, Leyte). Large centered uppercase document titles below the letterhead.
- Clean handwritten Rx pad with a large ℞ and room for writing. Saved electronic Rx uses concise medicine/quantity/Sig text and actual patient directions. Blank forms and encoded prescriptions retain patient identity, physician identity/license and manual signature fields.
- Medical certificate, referral, patient instructions, fit-to-work/school clearance, and diagnostic forms use consistent professional print formatting. Physician-facing procedural guidance stays in the screen preview and does not print; actual patient directions and necessary clinical/document status labels remain.
- In-app diagnostic request checklists still use the current active service catalog; no prices or demo tests are printed on blank clinical requests.
- Standalone A4 and short bond PDFs each have seven separately printable pages. Their diagnostic sheets have writable lines because the actual active catalog is not available offline; use Print Request Checklist in ACCU for the current service list.
- Verify one dummy patient form and saved prescription in the browser's print preview, both paper sizes, the actual logo and saved contact/address, and correct printer margins. Use portrait and disable browser headers/footers. No automatic digital signatures or changes to clinical verification.
- Local syntax/fixture tests and standalone PDF page checks performed; live browser print and live Supabase remain untested by this patch.

---

# Previous v24 installation reference
Cumulative frontend from corrected v23.3 (Doña Brigida, Tolosa, Leyte, clinical print forms and Rx). No inventory, patient records, services, payments or staff accounts are cleared by migration 23.

## 1. Install SQL first (Supabase)
**Back up securely and test in a staging copy.** Close all staff tabs/PWAs before migration and reopen only after the v25 deployment. Old clients cannot safely write Lab/Radiology orders afterward because the new migration disables direct diagnostic writes and the old walk-in/package RPC.
1. SQL Editor → **new blank query**. Run the entire `supabase/00_check_prerequisites.sql` (read-only). 10–22 must be OK, and 23 may be MISSING.
2. If 21 or 22 are missing, follow the v23 install guide in order: first `21_diagnostic_packages.sql` (only if 21 is missing), then `22_clinical_prescriptions.sql` (only if 22 is missing). For missing 10–20, stop and apply the specific prerequisite from the earlier corrected patches; do not rerun older migrations on an upgraded installation.
3. In a **separate NEW blank query**, paste ALL of `supabase/23_walkin_diagnostics_radiology_review.sql` from its first comment through the final SELECT. Run once. If error, stop and send the complete error. Do not paste inside a previous SQL function or run part of the file.
4. Rerun the checker: 23 must show OK. Never remove permission checks to get past a migration error. Presence checks do not prove live behavior.

## 2. GitHub / Vercel
If updated to v23.3 already, replace `app.js`, `backend.js`, `index.html`, and `service-worker.js` in one commit. If coming from an older version, follow v23 install steps and replace all six included frontend files (also splash-loader.js and splash-loader.css). Keep custom config, CSS, ACCU logo, icons, sounds, barcode/receipt scripts, store pages and other assets. Do not redeploy old V23 code after applying 23. Ensure all devices receive cache v25.0 (sign out, close/reopen; hard refresh if needed). Do not run go-live reset as part of installation.

## New: Diagnostics Only — Walk-in
Receptionist dashboard → Register patient (if not existing) or search existing MRN → **Diagnostics Only — Walk-in**.
- Enter original request date and requesting clinician, paper reference (if none, assign unique clinic reference and write it on the original), optional indication copied from the request.
- Select one or more individual lab/radiology services, or configured combos; can mix departments. Search and tick the A–Z active catalog. Confirm authorized original has not already been encoded.
- Send Request to Cashier. One synthetic linked BILLING reference (PKG- retained internally for compatibility), no fake consultation or PF. Cashier opens Pending Consultation & Diagnostic Charges and uses Load Charges; never add the same tests as a manual POS sale.
- New orders automatically create departmental notifications. MedTech and RadTech can check payment, and the existing payment-received alerts fire for linked orders. Server prevents lab progress/results and imaging (except scheduling) on linked unpaid requests. For older unlinked paper requests, staff must confirm payment manually; system does not invent a historical payment.
- Reception, Cashier and Admin can mix departments; MedTech only Lab; RadTech only Radiology. Same reference per patient and overlapping pending tests are blocked. No duplicate detection for every already-paid historic order: check original and existing charges.
- Previous linked package requests and physician electronic requests use the existing payment RPC and records. Refund/cancellation behavior is unchanged: do not cancel/edit only the linked bill or order; coordinate authorized corrections with Admin. No post-payment clinical cancellation management in this patch.

## New: Radiology transcript and verification
- Admin provisions **Radiologic Technologist** for the technologist and **Radiologist** only for a credentialed, authorized interpreting physician. A regular Physician account remains scoped to assigned patients and cannot verify in this workflow. Enter the reviewer’s PRC license number at verification; the clinic is responsible for checking credentials. No automatic credential validation, e-signature, PACS or image upload is included.
- RadTech opens Radiology, checks payment, marks Performed/For Reading, opens **Encode transcript**. Enter technical notes and source interpreting physician; transcribe findings/impression supplied by that physician. Confirm transcription, not independent interpretation. Submit for Verification.
- Pending draft contents stay in protected tables, not ordinary order rows or patient printouts. Radiology worklist receives notification. Reviewer views actual images using the clinic's approved imaging viewer, opens **Review report**, checks/corrects text and can Return for Correction with reason; RadTech sees reason and can resubmit.
- Radiologist may also enter their own report directly after imaging is performed. Verify & Finalize requires impression, declared PRC license and explicit personal review confirmation. It records the signed-in reviewer name/user ID and timestamp and locks final report from editing (including Administrator). Earlier existing final reports are left unchanged; use the clinic’s authorized amendment procedure if corrections are necessary.
- Final results appear in existing Patient Records for assigned physicians, and authorized Physician/Admin/Radiologist can **View Report** or **Print Report** with ACCU letterhead. Walk-in patients are not assigned a fake encounter; external referring doctors do not gain access to ACCU automatically. Provide the verified report according to clinic policy. Print or save PDF; authentic manual signature/approved signing process may still be required.
- Report review actions and versions are captured in the private review history table and actor/revision audit logs with timestamp. Review History shows revision/action/user/date, draft contents are not printable by the app. Review alerts contain no report text or patient names. 
- Per-order revision checks prevent stale writes; if prompt says order changed, use Refresh orders and reopen. Lab order status/result save is also changed to a protected per-order RPC; old direct/bulk writes are disabled.

## New: Test before live deployment
Run all checks with test patients in a staging copy:
1. Reception single CBC-style test (use actual configured test); one charge, no consultation/PF; verify lab-only notification. Mixed lab+radiology+combo (no duplicate components): one total, both worklists. Confirm double click or repeated paper ref rejected and unpaid diagnostic progression blocked.
2. Cashier loads original linked charge, payment appears once, both departments see payment status; confirm prior physician electronic request and previous combos still payable.
3. MedTech updates collected/processing, saves result, releases, confirms assigned doctor sees only released report. 
4. RadTech marks performed after payment, enters physician-supplied transcript; confirm receptionist and regular physician cannot view draft (including direct API), no impression in printable record. Verify report only through Radiologist role. Confirm Admin/RadTech cannot call finalization RPC or directly update/delete the diagnostic table.
5. Return a report with reason, edit/resubmit, then reviewer verifies after checking images. Test a stale draft/open tab, final locked, review history, printed correct patient/study, reviewer name and license, notification and assigned doctor patient record. Verify unrelated physician cannot see patient. Test external/walk-in privacy and historical final results.
6. Check stock, staff, active catalog, clinical print checklists, Rx, booking and PHI handling. Local JS syntax and VM tests passed; live database execution, RLS, actual device notifications, printer, and full UI were NOT tested. Verify before real patients.
7. Updated optional go-live reset includes both private radiology review tables. Never run on actual data; archive/preview and reconciliation instructions remain below.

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

## Physician-entered Rx (separate from POS)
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
- Local checks: JS syntax and VM regression tests for pharmacy, startup, role scope, packages, forms, and v24 workflow controls/RPC payloads. Live Supabase SQL, RLS, actual browser/PWA print and actual printer behavior NOT executed in this environment. Do the above staging tests, including checking actual stored prescription data, before use.

## 7. Go-live sample reset (optional, pre-launch ONLY)
The updated scripts in go-live include clinical_prescriptions and both radiology review tables in the archive/clear targets and preserve the inventory, catalog (including packages), staff and settings. Use only after tests finish, secure independent backup, all devices signed out and closed, online orders paused, preview counts verified, and every targeted operational record confirmed to be sample data. Follow the explicit confirmation and optional dummy patient directory removal instructions; reconcile stock by actual count, not a blind rollback. Never run automatically with this migration or after starting actual transactions. No sequences are reset.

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

## 6. Pricing, reports and records
Each selected package produces only its configured total. For a fixed-price bundle, the server allocates the amount across service components proportionally to their regular prices, rounded in cumulative cents, with the last component adjusting the rounding remainder. If all regular prices are zero, the amount is divided evenly by component. Sum pricing uses current component prices. Separate optional tests and PF are additional.
- Package name appears on request/worklist/receipt; the itemized receipt shows component allocations, NOT a second package fee. This preserves laboratory/radiology departmental sales/refund breakdowns and individual clinical results. For example, a fixed ₱600 package with regular prices totaling ₱680 adds precisely ₱600 before applicable transaction discounts.
- Existing discount procedures remain in place. Ask the clinic accountant/administrator to review the package allocation and any applicable discount policy before go-live.
- Submitted requests and paid records retain snapshot prices and package labels. The package catalog is not a tax invoice.
- Existing linked-request limitation remains: do not cancel only the billing row or edit individual tests of an already submitted package. Coordinated clinical cancellation/financial correction is not included. Use an authorized administrator and verified clinical/accounting correction procedure.

