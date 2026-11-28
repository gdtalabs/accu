# ACCU — Restore Physician Specialty Assignment

Based on the Patient MRN patch (including the transaction-first pharmacy POS). Replace only `app.js`, `backend.js`, and `service-worker.js` at the GitHub repository root. Do not replace config.js or the pharmacy barcode script. No new SQL or Edge Function is required for this UI repair; the existing Administrator RLS permissions on `practitioners` must already work.

## Use
1. Sign in as Administrator, open Administration > Staff User Accounts.
2. Find a Physician account and click Assign Specialty. If already linked, edit its specialty directly. If unlinked, explicitly choose the correct existing physician directory entry or confirm that the physician is new. Never choose another physician's entry: linking grants access to that entry's assigned patients.
3. Select OB-GYNE, Pediatrics, or Internal Medicine, and save. The existing practitioner ID and linked login are retained. Previously saved encounters retain their recorded specialty. The specialty comes from the practitioner directory, not a second field on the profile.
4. The Physician Directory also shows inactive and unlinked entries and uses fresh staff accounts rather than the messaging recipient list.

## Verify before clinical use
- Confirm the selected account shows the saved specialty after reload; log out/in on the physician/reception workstations.
- Register dummy encounters for two doctors, including two doctors of the same specialty. Verify each sees only their assigned encounters and patient records.
- Existing linked logins cannot be reassigned through this form. Multiple existing directory entries linked to one login require deliberate review. This patch checks duplicates against current rows but does not introduce a new database uniqueness constraint; simultaneous edits by multiple administrators and stale clients are not fully protected. Perform assignment with one administrator at a time, and update all workstations.
- Targeted writes update one practitioner row, not patients, inventory or encounters. The existing app's other bulk-sync paths are unchanged.
- JavaScript syntax checked; no live Supabase or browser test performed. Back up before deployment. If a save fails, share the exact error; do not recreate a physician record with existing patient history.
