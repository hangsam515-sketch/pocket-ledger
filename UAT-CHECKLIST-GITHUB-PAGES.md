# Pocket Ledger V1.8 Candidate 21 – GitHub Pages UAT Checklist

## Before deployment
- [ ] Export a fresh JSON backup from the current Pocket Ledger instance.
- [ ] Create/use a separate GitHub repository for Candidate 21.
- [ ] Use a separate Chrome/Edge browser profile for testing. A different repository under the same `github.io` origin may share browser storage; do not assume it is isolated.
- [ ] Extract the ZIP so `index.html`, `manifest.json`, `service-worker.js`, and `icons/` are at the repository root.
- [ ] Confirm the deployed commit contains Candidate 21's service-worker cache identifier.

## First-load and navigation
- [ ] Open the GitHub Pages URL and confirm the app loads without console errors.
- [ ] Confirm all expected navigation tabs appear.
- [ ] Open Battle and confirm Weekly Boss Hunt is visible.
- [ ] Open Monster Codex, Badge Collection, Hunt History, and Hunt Performance.
- [ ] Test cross-navigation in both directions between Codex and Badge Collection.

## Financial regression (use disposable test data)
- [ ] Add, edit, and delete a test transaction.
- [ ] Confirm Cash, Bank, E-Wallet, and Credit Card account selection works.
- [ ] Verify Pending versus Posted behaviour.
- [ ] Verify monthly totals, category totals, and budget values.
- [ ] Verify credit-card purchase, repayment, statement, refund, and overpayment flows using test values only.
- [ ] Verify recurring transaction generation and duplicate prevention.
- [ ] Export a JSON backup and restore it into a separate test profile only.

## Weekly Boss
- [ ] A Posted expense triggers one attack.
- [ ] A Pending expense does not trigger an attack.
- [ ] Pending-to-Posted triggers exactly once.
- [ ] Daily first-strike and daily base-damage cap behave as specified.
- [ ] Deleting a linked transaction reverses the saved attack exactly once.
- [ ] Editing a transaction amount does not silently recalculate saved damage.
- [ ] Campfire shares the daily first-strike and damage-cap rules.
- [ ] Victory, failed hunt, badge earned/revoked/re-earned states display correctly.
- [ ] Search and filters work across historical hunts.
- [ ] Collection grade and yearly/monthly summaries match the visible history.
- [ ] Read-only integrity audit reports issues without changing data.

## PWA and update lifecycle
- [ ] Install/Add to Home Screen is available where supported.
- [ ] Launch the installed app and confirm the correct icon/name.
- [ ] Reload online and confirm the latest Candidate 21 is served.
- [ ] Test offline launch after a successful online load.
- [ ] Publish a later test cache version and confirm update activation/refresh behaviour.
- [ ] Confirm old caches are cleaned without affecting unrelated origins.

## Mobile and accessibility
- [ ] Test narrow phone width and portrait orientation.
- [ ] Test touch targets, expanding/collapsing records, search, and filters.
- [ ] Test reduced-motion device setting.
- [ ] Test screen-reader labels for Boss HP, badges, and battle log.
- [ ] Check horizontal overflow and clipped controls.

## Sign-off
- [ ] Record device/browser and test date.
- [ ] Record any failed steps with screenshots and console errors.
- [ ] Keep Candidate 21 as UAT only until all critical financial and data-integrity tests pass.
- [ ] Do not import production data into a test build unless a verified backup and rollback plan exist.

## Candidate 21 read-only smoke test
- [ ] After the page has loaded, paste `BROWSER-CONSOLE-SMOKE-TEST.js` into DevTools Console.
- [ ] Review each PASS/CHECK row; investigate any CHECK before proceeding.
- [ ] Confirm the service-worker cache list includes `pocket-ledger-v1-8-weekly-boss-candidate-21` after the service worker activates.
- [ ] Record viewport dimensions and any horizontal overflow result.
