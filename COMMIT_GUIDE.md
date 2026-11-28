# ACCU — Transaction-first Pharmacy POS

## Installation

This patch is based on the WALAYBARCODE conversion `app.js` and the subsequent Price Check scanner and service worker. Install the prerequisites from the earlier patches (including EMR and revised barcode SQL) if not already installed. If your repository contains newer custom edits, merge rather than blindly replacing them.

Replace these files in the GitHub repository root:

- `app.js`
- `pharmacy-barcode.js`
- `service-worker.js`

Commit all three together (the updated catalog and scanner share a small frontend interface). No new SQL, Edge Functions, or configuration changes are needed. Keep `backend.js`, `config.js`, `index.html`, and all other existing files.

After the deployment is ready, reload the app; if an installed PWA shows an old version, close its windows and reopen while online, then refresh. Do not clear application storage unnecessarily.

## Behavior

- Pharmacy POS starts with no product tiles. The scanner and manual search remain visible.
- Search generic name, brand, strength, category, batch, SKU, or barcode. Search matches all typed terms. Render at most 15 results per page.
- Browse all products is optional; Previous/Next controls let staff browse additional pages. Hide products clears the search and collapses the catalog.
- Sales Mode: scan or select a matching row to add one configured selling unit; the catalog closes and the scanner receives focus. Repeat scanning increments quantity. Missing/expired/out-of-stock items cannot be added by the updated selection handler; duplicate scanned barcodes remain blocked.
- Price Check: scan or select a matching row to see price, stock, batch, expiry and applicable warnings without changing the cart. Includes out-of-stock and expired rows for informational purposes.
- Existing Products & Inventory and Barcode Management views are unchanged, as are checkout and receipt formatting. Existing responsive layout is reused. Catalog rendering is reduced, not database fetching.

## Verification

All three files passed Node.js syntax checks. A Node VM mock test using the actual catalog and scanner functions passed default-hidden, paging, search, manual/scan price check, sales selection, repeat scan, stock protection, and unavailable-product checks. Headless Chromium did not complete in this environment, so real browser/PWA, physical scanner/printer and live Supabase testing remain necessary. The live repository and database were not modified.

Test with dummy transactions first: open pharmacy POS, browse, search by generic and brand, switch to Price Check and select or scan, verify cart unchanged, return to Sales Mode and scan twice, verify quantity, then test checkout and receipt with a designated test item. Verify clinic POS, inventory, barcode generation, and doctor records remain available to authorized staff.
