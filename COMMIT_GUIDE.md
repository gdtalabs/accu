# ACCU — Paper Requests & Physician Account Privacy

## Apply in staging first
Based on `ACCU_Latest_Cumulative_Commit_Patch.zip` from November 19, with the new barcode autodetect add-on kept untouched. If you have manually modified app.js or backend.js since that package, merge those changes rather than blindly overwriting. Back up Supabase before migrating. This is an upgrade, not a fresh install. Do not run the old schema or rerun earlier migrations. Requires the cumulative database migrations 01–09 to be applied.

1. In Supabase SQL Editor, run `supabase/10_paper_requests_physician_privacy.sql`. This is transactional and does not delete existing clinical/billing records. Check for errors before deploying frontend.
2. Redeploy existing `send-patient-result` Edge Function with `supabase/functions/send-patient-result/index.ts`. Physician email sending is disabled server-side; MedTech, Radiologist and Administrator retain appropriate result release/email access. This is required because the old function used a privileged credential. Leave provider secrets unchanged.
3. In GitHub/Vercel, replace `app.js`, `backend.js` and `service-worker.js`. The worker changes the static cache version so installed PWAs receive updated code. Preserve any custom changes to your current worker. Do not replace `config.js`, `index.html`, `style.css`, sound assets, splash assets, store files, receipt add-on or barcode add-on. Redeploy and fully close/reopen the installed app.
4. Under Administration → Physician Directory, link each active physician to their own actual login account. Do not match by name or specialty alone. Exactly one active directory entry per doctor login is required. Existing encounters must contain the correct practitionerId (assign them through Reception → Queue & Vitals if needed). Unlinked/duplicated links intentionally produce empty physician lists.

## Workflow
- Reception registers a patient, assigns doctor/specialty, records vitals and manages separate doctor queues.
- Doctor sees My Patient Queue, own patient records and read-only Lab/Radiology records for assigned patients. Historical encounters belonging to that doctor continue to count as assignments. If you want strictly today's active patients only, this is a separate retention/access-policy decision.
- Doctor may mark Ready and Complete Consultation with optional notes and PF amount/next destination. No tests are selected or generated in the doctor account. Both queue notification directions retain existing sound behavior subject to device settings.
- Reception or MedTech opens Laboratory → Print Blank Form for a catalog-based paper checklist, or Encode Paper Request to transcribe a signed request. Reception or Radiologic Technologist does the corresponding X-ray workflow. The encoder records patient, request date, clinician name, optional paper reference and exact selected tests. Retain original paper per clinic policy.
- Cashier can load the PF-only pending handoff. Encode/charge paper diagnostic services separately via existing service catalog POS, checking prior charges before payment. New handoffs do not automatically add lab fees. Older handoffs and paid transactions are not repriced; reconcile old pending handoffs manually to avoid duplicate charges.
- Existing pharmacy barcode, 58mm print, refunds, sounds and notifications are unchanged.

## Acceptance checks — dummy accounts/data only
- Link two physicians (preferably the same specialty) to different test accounts. Assign one test patient to each. Doctor A sees A's patient/encounter/related diagnostic records, not B's. Test both UI and direct authenticated Supabase reads. Repeat with an unlinked physician and disabled account; expect no clinical access.
- From Doctor A, attempt direct insert of a lab/radiology order or update of Doctor B's encounter: expect rejection. Doctor A can complete their own encounter through accu_save_paper_consultation only.
- From Reception and MedTech, encode the same paper request only once (check paper reference and existing orders). Check correct service, patient and price; test result workflow and email with consent using a test recipient.
- Complete a consultation with PF 500 and For Laboratory then Payment. Confirm audible Reception alert and PF-only Cashier handoff of 500, no automatic lab order. Lab charges separately only once. Verify prior paid handoffs unchanged.
- Test doctor reassignment and refresh the old physician's view; confirm access revoked unless the patient has a separate prior encounter assigned to that physician. Check installed app reload and audio.

Validation: JavaScript syntax checked and archive verified. Browser execution was blocked by the testing environment; no live Supabase project or production data was accessed. SQL/RLS, Edge Function deployment, concurrency, billing and physical printing still require staging verification before live use. This is a targeted workflow patch, not a complete security audit or redesign of the existing POS.
