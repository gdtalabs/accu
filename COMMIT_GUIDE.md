# ACCU — Reception & Cashier corrections (migration 16)

Base: latest Service Catalog patch (migration 15). No config.js, Edge Functions, barcode scripts, or receipt add-on changes.

## Install
1. Back up Supabase. Finish all transactions, sign out clinic users, and schedule a short maintenance window. Confirm migrations 10–15 are installed, especially MRN 13 and EMR 11. The SQL checks essential prerequisites and does not drop records.
2. Run the complete `supabase/16_reception_cashier_audit.sql` in Supabase SQL Editor as the database administrator. Do not deploy the JS if the SQL fails. An empty final summary is normal before corrections exist.
3. Replace `app.js`, `backend.js`, and `service-worker.js` in the GitHub repository root. Wait for GitHub Pages deployment and refresh/reopen ALL devices, including installed PWA. Old frontend RPCs and direct updates are intentionally blocked; do not mix versions.

## Reception
- Patients → Edit: mandatory reason for demographic correction; MRN and patient linkage stay intact.
- Consultation Queue → Edit / Vitals or Delete / Cancel: pre-consultation entries only (For Vitals, Vitals Done, Waiting for Doctor, Called); server refuses records already linked to EMR notes or a billing handoff. Cancel changes status, not the permanent patient record. No Show and In Consultation remain valid status changes, with reasons.
- Edit / Delete History: date, reference, staff, reason and before/after fields. Cancelled visits are hidden in Reception queue tabs; they remain in encounter history. No hard deletion, restoration, or master-patient archive. Lab/radiology request editing is not added by this patch.

## Cashier
- POS → Pending Consultation Charges → Edit (PF only; confirm with physician) or Delete / Cancel (unpaid handoff only), with reason. A zero balance must be cancelled rather than paid. Other service charges are unaffected. Clinical notes/doctor-recorded PF are not rewritten.
- Reload a pending charge after editing. A linked consultation charge is collected separately from newly selected services; the database locks the handoff and saves the transaction plus paid status atomically. The same charge cannot be paid twice through this new RPC. New transactions receive UUID-based references rather than count-based references. Old references are unchanged.
- Reports → Transaction Ledger → Edit Details: buyer display name and independent official invoice reference only, for Administrator or the cashier who recorded the clinic receipt. Legacy receipts without an operator UID require Admin. No change to official invoice itself, patient link, paid amount, payment method, stock, or items. No deletion/void of paid receipts; existing Lab/X-ray refunds and pharmacy returns remain available, not a general PF refund workflow.
- Edit / Delete History is read-only, latest 200 rows per department. Cashier cannot access Reception correction history, Reception cannot access Cashier history; Admin can view both. The history table stores demographic/intake or billing changes and may contain sensitive information. Restrict staff access appropriately.

## Test before reopening
Use dummy patients, doctors and cashier accounts on a staging database first.
- Edit a patient with and without a reason; verify MRN unchanged and history before/after visible.
- Edit intake and cancel a pre-consultation visit; verify it cannot be completed/paid and the original visit remains. Try a visit with clinical notes or existing cashier handoff; must reject.
- Two cashiers load same pending charge; edit or cancel from one and try to pay from the other; must reject. Reload corrected charge and pay, verify one transaction and paid status. Try editing paid amount; not supported. Correct a receipt label with reason; check history.
- Verify cross-role history access is denied. Verify existing cash/clinic and pharmacy sales, scanner, returns, diagnostic refunds, EMR and doctor-specific access after deployment. Test service edits and MRN registration.

Validation performed: JavaScript syntax, source-level integration checks and ZIP integrity. No live Supabase or PostgreSQL execution, browser/physical scanner test, or concurrency test. Existing non-handoff payment, inventory synchronization and refund workflows are not fully transactional; this patch does not solve those prior limitations. If migration fails, stop and send the exact SQL error; do not delete tables or rerun the entire schema.
