# ACCU — Barcode Management: WALAYBARCODE conversion

Based on the latest ACCU Barcode Management and EMR patch. This is an update, not a reinstall. It includes the complete revised migration 12; use it whether or not the original migration 12 was already applied. Back up the database first.

## 1. Supabase
Run `supabase/12_pharmacy_barcodes_revised.sql` in a new SQL Editor query. It installs or replaces the barcode functions/trigger and retains the existing sequence if present. The migration does not automatically change any existing barcode. The final read-only result gives `walaybarcode_records`, `total_missing_barcodes` and `accu_internal_format_records`. Confirm the first count is 57 if the client's inventory has not changed. Blank values and case/whitespace variants of WALAYBARCODE are treated as missing. No other placeholder words are recognized.

## 2. GitHub
Replace root `app.js`, `pharmacy-barcode.js`, and `service-worker.js`. Keep `config.js`, `backend.js`, `index.html`, style, sound, store, and receipt files. No Edge Function changes. The existing index must load pharmacy-barcode.js after app.js. Wait for deployment, hard-refresh or reopen the installed app. Refresh other POS sessions after generating codes.

## 3. Convert only the placeholder records
Log in as Administrator or Pharmacist. Open Pharmacy > Barcode Management. Refresh inventory. Choose the **WALAYBARCODE only** filter and clear any search. Select the visible rows with the table header checkbox. Verify the selected count, then click **Generate selected missing** and confirm. Do NOT click Generate all missing if you intend to convert only WALAYBARCODE records (it also includes blank values).

Each selected row receives a unique `ACCU` + eight-digit internal barcode (e.g., ACCU00000001). The server sequence skips existing codes, checks the expected previous value, serializes assignment, and audits the changes. It updates only the barcode within the inventory JSON and the update timestamp; no quantity, price, acquisition cost, or patient data is edited. A failed RPC rolls back the selected batch. Existing valid codes are not changed by generation. Numbering may contain gaps. Manual assignments of the reserved internal pattern are rejected.

The generated records remain selected for printing. Use Print A4 labels or Print 58 mm labels. Print at actual size, disable browser headers/footers; test scan a few first. Existing/external vs ACCU internal badges and filters use the reserved format, not an independently verified manufacturer provenance. Any legacy code already in the exact ACCU format will be classified as internal; existing codes are retained. The POS refuses WALAYBARCODE as a scan. Internal labels identify inventory rows/batches, not a unified product master. Existing duplicate manufacturer codes must be reviewed separately.

## 4. Verification
Return to WALAYBARCODE only; expected zero if all 57 were converted. Confirm the previously valid manufacturer codes are unchanged. The same migration can be rerun without resetting the existing sequence. Scan a generated label and an existing manufacturer label in Pharmacy POS, then clear the test cart without finalizing a sale. Test physical printing/scanning and the live database before bulk use.

Validation performed: Node syntax checks and a mock 57-placeholder filter test, including reserved internal format, leading-zero preservation, and raw value retention. No live Supabase or physical scanner tests were performed for this revision. The original barcode manager's Code 128 renderer is retained.
