# ACCU v21 — Logo-first startup and clinical letterhead

This replacement-file patch includes the December 18 v20 pharmacy, diagnostic request, search, OPD/OB-GYNE and clinical printing features. It changes no database table or policy and does not clear any records.

## Before deploying
- Confirm the v20 Supabase prerequisites and migrations 18, 19 and 20 (as applicable) are already successful. If migration 19 failed, use the corrected v20 file in a completely blank SQL Editor query after successful 18. Do not paste into an old SQL function. Do not rerun already-installed migrations just because of this frontend update.
- Keep your existing config.js, all clinic and pharmacy settings, logo asset, CSS, other scripts, and Supabase data unchanged. No additional SQL is required specifically for v21.
- Compare index.html if you made custom edits after the supplied ACCU cumulative base (November 19). Preserve any custom markup and keep the startup markup, head styles, versioned deferred script tags, and existing element IDs together. This supplied index is based on that saved ACCU HTML.

## GitHub / Vercel
Replace these six files in the existing project root in ONE commit:
- index.html
- app.js
- backend.js
- splash-loader.js
- splash-loader.css
- service-worker.js

Keep the existing accu-logo.jpeg, config.js, style.css, pharmacy-barcode.js, pharmacy-58mm-receipt.js, store files, icons, and sounds in place. Wait for Vercel to finish deployment. Hard refresh the website, or sign out and close/reopen the installed ACCU PWA. A previously installed service worker may require another reload to pick up the new shell. Do not clear Supabase data or browser storage merely to deploy this update.

## Startup changes
- A static ACCU logo and small spinner are styled in the initial HTML. Login and clinic UI are not visible during session validation or loading.
- Session checked using the existing Supabase server-verified user and active profile checks. Signed-in employees advance directly to their workspace. Signed-out employees see the login form only after the attempted session check resolves. Staff who must change a temporary password see that screen.
- A slow startup after 15 seconds offers Reload page without exposing the unverified workspace or prematurely switching to login. Errors show the login/setup error screen when the request actually fails.
- Independent workspace reads run in a five-request concurrency pool, preserving pagination and the existing database role restrictions. Physician-scoped results are not requested twice at startup. For completed login we reuse the profile just verified by the backend rather than immediately repeating getUser and profile lookup.
- Render only the active dashboard initially. Other role-authorized views render on first navigation; subsequent data mutations retain the prior rendering behavior. Notification activity initialization continues after the workspace is available.
- Critical logo preloaded, scripts downloaded using deferred execution, versioned static scripts cached by the PWA service worker. Authenticated API response data is not added to that cache. Future releases should bump the script version and service-worker cache name together.
- No authentication bypass, no removal of existing role checks. Actual speed depends on network, database size, device, and caching. The new UI does not mask a real connectivity failure with an apparently successful login.

## Clinical print letterhead
Admin > Clinic / Diagnostics Profile > enter the correct Display name, Address and Contact, then Save Business Profiles. Existing saved values are used automatically. Blank address/contact fields are omitted; no details are invented. The existing accu-logo.jpeg is used (same asset as in the application).

The shared A4 letterhead is used on:
- Blank laboratory and radiology request forms
- Saved electronic internal and external physician diagnostic requests
- Released laboratory result copies
- Final radiology report copies
- Patient record and OPD consultation record copies

Medical Technologist > Laboratory > Orders now has Print Result only on released orders. It fetches the requested released order and patient identity afresh using existing Supabase RLS permissions, not private consultation notes or the entire patient record. Physician/admin print permissions remain unchanged. The existing print titles, clinical details and record-copy disclaimers remain. These are printable clinical copies, not newly certified laboratory reports or official PhilHealth forms. For a full official lab report with validated signatory credentials and accreditation details, use the clinic's separately approved format. Check logo, patient details, and saved results in print preview before signing or releasing.

## Verification
- Check signed-in reload (logo then dashboard), logged-out reload (logo then sign-in), temporary password reset, slow connection, and a failed connection.
- Verify first navigation for Pharmacy, Lab, Patients, Admin/staff settings, and cashier POS; check scanner and receipt printing.
- Confirm physician only sees assigned patients, MedTech can print only released orders, and no unreleased result is exposed to a physician.
- Confirm the print letterhead shows your saved details and logo; preview printed A4 sheets.
- Tested locally: JS syntax, mock startup states, deferred rendering/navigation, parallel workspace reads and scoped result access, escaped letterhead values, prior v20 regression tests. Mock backend timing demonstrates reduced serialized waits, not measured live production speed. Browser rendering and live Supabase were not tested here; validate on the clinic's actual installation.
- No go-live reset is included; use the separate v20 backup/preview/reset workflow only after all test transactions are finished and stock reconciliation has been prepared.
