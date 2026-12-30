# Pocket Ledger V1.8 — Final Release Package

## Release contents

This is a static GitHub Pages-ready PWA bundle. The deployable root contains:

- `index.html` — complete Pocket Ledger application
- `manifest.json` — PWA manifest
- `service-worker.js` — offline cache and update handling
- `icons/` — installed-app icons

The archive also includes regression test scripts and development/acceptance reports. These additional files are not required for GitHub Pages to serve the app.

## Deploy to GitHub Pages

1. Export a fresh Pocket Ledger JSON backup from the current app before replacing any deployed files.
2. Extract this ZIP. Confirm `index.html`, `manifest.json`, `service-worker.js`, and `icons/` are at the repository root (not inside an extra nested folder).
3. Commit and push the files to the branch/folder configured for GitHub Pages. For a typical setup, use the `main` branch and `/ (root)`.
4. In the repository, open **Settings → Pages** and confirm the source branch and folder.
5. Open the published HTTPS URL while online. Allow the service worker to install, then reload once to verify the new cache is active.
6. Verify the existing browser-local data is still present. The app stores data locally in each browser; GitHub Pages does not synchronize data between devices.
7. Run the manual acceptance checks in `PHASE2C-ACCEPTANCE-CHECKLIST.md` before relying on Character Profile backup/restore workflows.

## Important data notes

- Export a JSON backup before deployment and keep it outside the device.
- Replacing the website files does not intentionally clear Local Storage or IndexedDB, but the user should still keep a verified backup.
- Character custom-avatar image assets are stored in IndexedDB and are included in JSON backup exports.
- Character Profile and RPG progression are additive. The feature must not change transaction records, account balances, budgets, statements or settlements.
- Data remains local to the browser. There is no cloud account or cross-device synchronization.

## Validation status

Automated regression suites and static packaging checks pass. The execution environment used to prepare this package could not launch Chromium, including for a blank page; therefore actual desktop/mobile browser, screen-reader and IndexedDB failure-injection acceptance remain outstanding. The bundle is structurally ready for GitHub Pages, but complete end-user acceptance should be performed after deployment.
