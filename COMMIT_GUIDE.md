# ACCU — Recently Deleted Pharmacy Products

Based on the Physician Specialty Restore patch (after MRN, EMR, WALAYBARCODE, Price Check and transaction-first POS). Install on the existing project, not a fresh database.

## Before deployment
- Back up Supabase and retain the currently deployed GitHub files. Confirm migrations through 13, including revised barcode migration 12, have run successfully. Close all ACCU workstations and finish any ongoing sales and online fulfillment before updating.
- Run `supabase/14_pharmacy_recently_deleted.sql` in Supabase SQL Editor in full. The final query counts active and archived records. It does not archive any existing records automatically. If it fails, do not deploy the frontend; inspect the exact error first.
- Replace only root `app.js`, `backend.js`, `service-worker.js` on GitHub. Keep `config.js`, pharmacy-barcode.js (latest MRN/transaction-first version), thermal receipt script, store files, and Edge Functions. No Edge Function change is required. Refresh all devices after deployment.

## Usage
Administrator or Pharmacist → Pharmacy → Products & Inventory → Delete beside Edit. Confirm the exact batch, reconcile any remaining physical stock, and enter a reason. Recently Deleted lists the original batch, barcode, quantity at deletion, deletion time, staff name and reason. Restore returns the same record/ID and quantity. Verify physical stock and expiry before selling; explicitly publish online again if wanted. No permanent-delete button and no automatic purge. Archived records reserve their barcode. Existing receipts and refunds remain linked. If processing a return for an archived batch, restore/reconcile before restocking, or use the appropriate non-restock disposition. Unfinished online orders must be resolved before archiving.

## Verification on staging / dummy product
1. Create a zero-stock or test batch with an internal barcode; archive with a reason. Confirm it is absent from active inventory, barcode management and new POS search after refresh. The online listing must be hidden.
2. Open Recently Deleted; confirm details and reason, then restore. Verify same record ID, barcode, quantity and past transactions; online listing stays disabled until explicitly enabled.
3. Test a nonzero-stock dummy record, confirm the warning, and reconcile stock before archiving. Try to reuse the barcode from an archived batch; it should be rejected.
4. Log in as Pharmacy Assistant: no Delete/Restore/archive view; no acquisition costs; archived products absent. Attempt direct archive RPC as an unauthorized user; access must be denied. Verify old receipts still reprint.
5. Check an unfinished dummy online order blocks archive. Check a cart held on another workstation: the new frontend rechecks active stock before checkout. Refresh both workstations.

## Limitations
JavaScript syntax and a mocked archive UI test were run locally; SQL was reviewed against the earlier bundled schema but has not been executed on PostgreSQL/Supabase, nor tested against the live deployment. The existing POS uses non-atomic collection sync; the new checkout preflight and database sale/stock guards reduce stale-session risk but do not replace a fully transactional checkout. Never archive a batch while a sale/return is underway; finish those operations and refresh every workstation first. Recently Deleted is recoverability within the same database, not a separate backup. Existing archived stock does not mean physical stock was disposed of or adjusted. No migration modifies or deletes patient records.
