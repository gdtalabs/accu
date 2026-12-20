# ACCU v27.2 — Diagnostic result PDF attachments

This is the next incremental patch **after v27.1 Cashier Packages**. It keeps the v27.1 package POS, the v27 operations module, existing staff/accounts, catalogs, inventory, records, and encoded laboratory/radiology workflows. It does not clear any sample transactions.

## Install on a test project first
1. Retain your current Git commit and back up the existing database. Confirm the required earlier migrations, including 23 (walk-in diagnostics and radiology review), plus 24 for v27 operations, ran successfully. Don't rerun unrelated historical migrations.
2. In Supabase SQL Editor, create a NEW query. Open the SQL file inside this ZIP under `supabase/25_diagnostic_result_files.sql`, select and copy its **entire** contents, then run the full script once. Do not paste it into an existing function or partial migration. (Migration number 25 is a SQL migration number, not the earlier app version v25.)
3. Expected final output: `attachment_rpc = accu_diagnostic_files(text,text,text,jsonb)` and `private_bucket = true`. If any error, stop and capture the full error. The migration is transactional. Check Supabase Storage → Files for the new `accu-result-reports` bucket, PRIVATE, max 10 MiB, allowed MIME application/pdf. The migration will not quietly change an existing misconfigured bucket.
4. Commit only `app.js`, `index.html`, and `service-worker.js` at the website root. Optional: store the SQL in your migration folder for version history, but don't expect GitHub Pages to execute it. Do not replace `backend.js`, `operations-v27.js`, `config.js`, any logo, or other existing files.
5. Redeploy, hard refresh / reopen installed ACCU PWA on every device. The static cache version is 27.2.
6. Do the tests below using synthetic patients and synthetic PDFs. Do not use actual patient reports until all access-control and workflow tests pass. The patch was checked with Node syntax and mocked frontend tests; SQL was not executed against the live project.

## Laboratory (existing LIS with exported results)
- Select the correct order in Laboratory Worklist, verify patient + MRN + DOB and tests.
- Confirm existing linked charge if electronic; mark the specimen Collected/Processing/For Validation.
- Click Result Files / Upload PDF → choose a PDF (max 10 MiB) → enter source on the report → confirm patient and request → Upload for Review.
- The MedTech opens the original file, checks patient, clinical verification and order coverage. Release PDF when finalized. Confirm it covers all tests if this is the order's first/final release. A PDF-only report becomes Released without typing analytes.
- For an already released structured result, a reviewed PDF can be added as a supplement. If a structured draft already exists, finish its existing validation workflow before attaching a supplement; do not finalize a contradictory unsigned draft.

## Radiology (existing RIS/PACS with exported written reports)
- Check the patient and request, complete electronic linked payment, mark imaging Performed or For Reading.
- RadTech uses Result Files / Upload PDF. The upload moves to Pending review and generates a department notification. The worklist button indicates a pending review after refresh.
- Radiologist opens the original PDF and reviews the report and images, confirms patient/order, enters reviewing license, and selects Verify & Release PDF. Only the Radiologist role may release a radiology PDF. RadTech may not attest to radiologic interpretation or verification on the physician's behalf.
- If the attached report covers the full order and no competing typed report draft exists, it becomes Final without retyping. If a typed draft exists, complete the existing review first and then add the verified PDF as a supplement.

## Physician / Patient Record
- Open assigned patient → Lab Results or Radiology → Open Result Files. Only released attachments on currently released/final orders are listed/downloadable by assigned physicians. Administrator may inspect files; department access is separated. Reception and Cashier cannot access PDFs.
- Click Download / open PDF and open/print the original in the device's PDF viewer. For PDF-only results, no blank structured result or impression is generated. For combined record printouts, PDF content is separate from the printed clinical summary and must be opened/printed separately. Clinical result values inside a PDF are NOT converted to structured data, searched, or exported as coded observations automatically.
- Existing final-result notification triggers are used on initial order release. Additional PDFs on already-finalized orders appear on refresh; this patch does not add a separate physician alert for supplemental attachments.
- The old text-only result-email button is hidden for orders with a released PDF attachment; this patch does not implement PDF email, patient portal release, direct LIS/PACS connection, DICOM or automatic OCR.

## Data safety and recovery
- Private Storage bucket uses authenticated download with per-order / patient assignment checks; application does not generate public links or signed sharing URLs. File name is random, no patient name in storage key. Release and rejection are audited.
- Do not upload unknown/untrusted PDFs. MIME/size and basic browser PDF header checks are not a malware scanner or a digital-signature validator.
- No overwriting or deletion by staff. Unconfirmed/interrupted uploads can be confirmed by uploader if file reached Storage, or rejected with reason and uploaded using a new reservation. Rejected files are retained and blocked from physician view. Released files remain in history; corrections to already released reports require the clinic's authorized amendment procedure; a new supplementary file does not silently replace an old report.
- Storage objects need separate secure backups and restore testing in addition to the database backup. Retain both data and files; avoid putting patient PDFs in GitHub, unencrypted shared drives or public buckets. Downloads on workstations remain copies; follow clinic privacy, device and retention controls.
- If purging SAMPLE transactions, separately plan cleanup of sample attached files using authorized Storage API operations and metadata reconciliation. Do not wipe real inventory, settings, staff or files; don't delete rows in `storage.objects` via SQL to remove stored bytes.

## Required go-live checks (staging, sample orders)
- Verify PDF max size, allowed MIME, wrong file type and upload-resume flow. Verify a 10+ MiB PDF fails and a valid small PDF uploads. Use mock clinical data.
- Test paid and unpaid linked requests. Unpaid upload/release must fail. Test wrong identity/order confirmation; confirm upload never attaches to a different patient.
- Test lab upload → Pending review → release. No physician access before release; assigned physician sees/downloads immediately after refresh. Test PDF-only first release and separate supplement to existing encoded results; print/download original.
- Test Radiologic Technologist upload and attempt to release (must fail), Radiologist review with missing license (must fail), then valid verification. Test typed draft conflicts and returned/rejected attachments. Check receiving department notification and original physician release notification.
- Sign in as a different Physician, Cashier, Receptionist, and other department staff; test metadata RPC and direct private object paths with their authenticated session (not admin/service role). Test anonymous requests and bucket visibility. All unauthorized access and writes must fail. Confirm own assigned patient works, and reassignment/revocation removes access.
- Test attempted overwrite/delete with authenticated staff account (must fail). Validate stale revision and pending report safeguards. Ensure no accidental exposure in logs, local/offline cache, or result email.
- Test PDF-only final report lock, structured lab results, existing radiology verification, EMR, pharmacy, pending charges, packages, v27 operations, and backups. Keep the prior deployment for rollback (rollback UI alone does not remove the private files or migration).
