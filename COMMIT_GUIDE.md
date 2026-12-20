# ACCU v27.1 — Cashier package catalog patch

Base: ACCU v27 Operations Control. Applies to the v27 frontend, which must already have the v27 backend and operations-v27.js. If upgrading from v25, finish v27 installation and staging before replacing these files. Migrations 21 and 23 must already be installed; v27 also needs migration 24. No new SQL migration for this patch.

## Install
1. Retain the previous Git commit for rollback.
2. Replace only app.js, index.html and service-worker.js in the website root with the files in this patch. Do NOT replace config.js, backend.js, operations-v27.js, existing logos or other files.
3. Commit and deploy. Hard-refresh the website and reopen installed PWA on every device. Versioned cache assets now use 27.1.
4. Verify on staging before production use.

## Cashier workflow
- Sign in as Cashier or Administrator and open POS / Billing → Clinic / Lab.
- A–Z Diagnostic Packages / Combos appears above individual services, populated automatically from the live active catalog. Refresh Packages reloads names and prices. Search matches name and included tests.
- Select a package for a NEW authorized written diagnostic request. The package is pre-checked; if a patient was already selected in the cart, that patient is preselected. Confirm the patient, included tests, fresh price, original clinician, request date and unique paper reference; tick confirmation, then Save & Load Charges.
- The server validates current package and service revisions, allocates the fixed or summed package price across member tests and creates the linked pending charge. It prevents overlap with already pending tests and repeated paper reference. Cart loads the server-authoritative charge. Complete Transaction only after payment.
- For a request already encoded by a doctor or receptionist, use Pending Charges → Load Charges. Never create a second request merely to collect payment. If a request is saved but the charge cannot be loaded, Refresh Charges and find the existing pending charge; do not encode again.
- Finish or clear a current cart before creating a fresh package request. Packages are not pharmacy items. Deactivated packages or packages with archived/unavailable tests don't appear for new requests.
- This is not an unrestricted sale of medical tests without a request. The existing authorized-request and paid-before-processing controls remain in place.

## Staging checks
Create a fixed-price package in Admin containing two active, differently priced services and a sum-price package. Open cashier POS; check display, A–Z, search by included test, correct fixed/sum totals and no archived/inactive packages. Select a package, verify preselection and mandatory request confirmation, then create one linked charge and pay once. Check laboratory/radiology worklists and receipt total. Try an existing pending request/duplicate reference, change pricing between display and confirmation, test mixed department packages, role restrictions and separate pharmacy POS. Confirm v27 Operations remains accessible. No live database execution was performed by the developer; JS syntax and mocked catalog/request/cart and prior regression tests passed.
