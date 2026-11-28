# ACCU — Patient Records & Lightweight EMR

## Installation
This patch is based on the November 26 Paper Request & Physician Privacy frontend and the subsequently successful corrected database migration. Back up the database; test on staging/dummy records before real use.

1. In Supabase SQL Editor, open a new query and run `supabase/11_patient_emr.sql` once. It checks prerequisites and creates two private tables and restricted save functions. Expect the final row to name both tables and the save function. If it fails, stop and send the exact error; do not rerun the old schema.
2. In GitHub/Vercel, replace `app.js`, `backend.js`, and `service-worker.js`. Preserve any manual changes to those files made after the November 26 patch. Do not replace `config.js`, `index.html`, `style.css`, existing sounds, barcode/58mm print add-ons, splash or store files. No new Edge Function is required.
3. Deploy; close and reopen the installed PWA, or hard refresh the browser. Link each physician login to exactly one active Physician Directory entry and confirm patient assignments.

## What is new
- Patients → Open Record: Overview, Medical History (clinical roles), Consultations, Lab Results, Radiology. Refresh Record reloads authorized data from Supabase. The record references the original patient and diagnostic orders; it does not duplicate results.
- Released lab orders display analytes, values, units, reference ranges, abnormal flags and the existing result note; unreleased orders show status. Final radiology reports display findings and impression; images/PDF attachments are not implemented by this patch.
- Optional SOAP-style HPI, exam, assessment, management and follow-up, plus collapsible specialty fields. Save Notes Only does not complete the encounter; Complete Consultation preserves the existing PF/disposition handoff. Paper tests and prescriptions remain on paper, with staff encoding diagnostic requests. No new digital request creation for physicians.
- Medical history (allergies, medical/surgical history, medicines, family/social history) is private to each assigned physician and authorized Administrator, not copied into the shared patient demographic row. Histories are doctor-specific, not a shared cross-specialist chart. New notes and history use RLS, explicit authenticated RPC checks and revision checks to prevent conflicting saves. The administrator retains clinical access consistent with the current application role.
- Reception can enter guardian and emergency contact. Their patient record shows demographics, intake and order status, not the new notes, histories or result details in this UI.

## Important limits
Existing legacy assessment fields and diagnostic results are still in the earlier shared JSON tables; this patch does not claim to secure every legacy field from all nonclinical API users. New clinical notes are stored separately. Legacy assessment text is retained and shown as a fallback when no private note exists; it is not deleted or migrated by this patch. Test the earlier RLS policies directly before using real patient data. Historical assignments count for physician access under the existing policy; finalized diagnostics for a patient with an assigned encounter can be viewed by that physician. This patch does not implement FHIR export of the new private note/history tables or signed document/image attachments. Results are as recorded by diagnostic staff, not independently validated by software. Existing paper request and billing behavior remain unchanged.

## Acceptance tests
- Use two dummy physician accounts (including same specialty), each linked to a different active directory entry. Assign a separate dummy patient to each. Check both patient record UI and authenticated API access to other doctor's notes/history/encounter and diagnostics; expect no cross-patient access. Test Reception/Cashier/anonymous direct selects on new tables; expect denial or zero rows.
- Save optional notes without completing. Reopen; verify persistence and no cashier handoff. Complete with a PF and next destination; verify one handoff and no automatic diagnostic order. Reopen completed record and edit notes without billing again. Try saving stale note revisions from two sessions; expect stale save rejected.
- Encode a dummy paper lab request under Reception/Lab; record values and release. Open patient's Lab Results and verify data, flags and units. Before release, the patient-record UI must show only status. Repeat for radiology. Confirm correct patient IDs, with no duplicated result entry.
- Verify Reception queue, notifications both ways, pharmacy POS/58mm/barcode and refunds still work. No real patient data until migration, access and workflow checks pass.

Validation performed: JavaScript syntax, isolated result-rendering tests, draft/complete handler static check and archive integrity. Chromium headless startup did not complete in this environment; no browser end-to-end test or live PostgreSQL/Supabase migration execution was possible. The SQL is intended for the known previous ACCU schema; verify in staging. This is not a complete security or regulatory audit.
