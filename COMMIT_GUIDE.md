# ACCU — Pharmacy Barcode Management (after EMR migration 11)

This patch is based on the ACCU EMR & Patient Records build. It is not a full reinstall. It preserves your existing config, store, clinical features, sounds, styles and receipt add-on.

## 1. Supabase first
Back up your database. Open SQL Editor > New query and run `supabase/12_pharmacy_barcodes.sql` in full. It checks for the existing medicines and audit_logs tables and current_app_role function; it does not create missing clinic tables or alter patients. Do not rerun the old full schema. The migration creates a sequence, guarded barcode updates, and a role-restricted barcode RPC. Existing barcodes, including existing duplicates, are preserved. New assignments cannot duplicate another row. Barcode edits on existing inventory records now go through Barcode Management; generic inventory sync preserves existing barcode values rather than overwriting them. New products may still have a manufacturer barcode entered during creation. For live production, test with a staging project first.

## 2. GitHub / Vercel
Replace these three root files from the ZIP:
- app.js
- pharmacy-barcode.js
- service-worker.js

Keep your working config.js, backend.js, index.html, style.css, sounds, icons, splash loader, online store and pharmacy-58mm-receipt.js. No Edge Function changes. Your existing index.html should load pharmacy-barcode.js after app.js (add the following only if missing):

```html
<script src="app.js"></script>
<script src="pharmacy-barcode.js"></script>
```

Commit, deploy, close/reopen the installed app or hard refresh. Refresh other POS devices after assigning new codes so they load the latest inventory. The service-worker version is bumped to refresh static assets. Do not enter real patients or complete test sales to test barcodes.

## 3. Staff workflow
Sign in as Administrator or Pharmacist > Pharmacy > Barcode Management. Pharmacy Assistant can scan in POS, but cannot generate or edit barcode master data. The page offers missing/assigned/all/duplicate filters and product/batch/barcode search.

- For a product with an existing manufacturer code, select Scan / assign, scan the selling unit's packaging, then Save Barcode. Do not generate a new code first. Existing product codes are edited in Barcode Management, not the general product editor.
- For a loose or unlabelled item, click Generate. The server assigns an internal code such as ACCU00000001, avoiding already-used values.
- For many unlabelled items, select the records and Generate selected missing, or Generate all missing (up to 500 per operation). Confirm only after encoding available manufacturer codes. After generation the new labels are selected for printing. If more than 500 remain, repeat the next batch. Existing codes are never replaced by bulk generation.
- Filter Duplicates to review existing duplicate codes. Resolve intentionally by assigning a different selling-unit/batch code or separately labelling rows; do not delete stock records. Existing shared manufacturer codes are not automatically merged. The POS blocks duplicate matches rather than choosing the wrong batch. This system currently labels individual inventory rows (which can be separate batches), not an automatic multi-batch product master/FEFO allocator. If multiple batches share the same manufacturer code, use separate internal labels for the bins after review.
- Select rows and Print A4 labels or Print 58 mm labels. Single-label Print label opens A4. Print at actual size/100%, headers and footers off. For 58 mm, select the thermal printer and 58 mm roll in the driver; the label content is 48 mm wide. Longer codes may require A4. Use ordinary thermal paper for shelf/bin slips, not adhesive stickers unless the printer supports those. A4 adhesive sheets may be cut along the dashed guides; layout is not matched to a particular pre-cut label-sheet brand.
- Test: Pharmacy POS > Barcode Scanner. Click the field, scan a saved label, confirm exact product and quantity. Repeat a scan to increment quantity. Clear the test cart; do not finalize a real sale. The scanner blocks ambiguous, missing, expired or insufficient-stock records based on loaded inventory. Stock validation at checkout remains the existing system's responsibility.

## Validation / limitations
Node syntax checks passed for the three JS files. A Chromium mock test exercised the actual new barcode manager and scanner functions: bulk generation response, SVG Code 128 pattern and checksum, exact matching, repeated scan, duplicate and stock-limit blocking. The test used a mock Supabase response; live database migration, actual printer and physical USB scanner were not tested. Generated labels use Code 128 set B with a 0.25 mm module and 10-module quiet zones. Actual scan quality depends on printer resolution, scaling and paper. This is an internal barcode, not an officially assigned retail GTIN. It does not change existing stock quantities, selling prices or financial records. The existing application still has collection-level sync for unrelated operations; this patch changes barcodes through a dedicated RPC and does not replace that architecture. Barcode-only changes are audited server-side. Verify on a staging copy before rollout.
