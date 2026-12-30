# Phase 3.14 – Battle Page Layout & CSS Output Fix

## Scope
Reduce the visual clutter in the lower Weekly Boss Battle page and fix the raw CSS text visible on desktop and mobile.

## Implemented
1. Wrapped HUNT HISTORY & BADGES in a native expandable card, collapsed by default.
2. Wrapped WEEKLY BOSS BADGE COLLECTION in a native expandable card, collapsed by default.
3. Wrapped COLLECTION MILESTONES in a native expandable card, collapsed by default.
4. Wrapped COLLECTION FIELD REPORT in a native expandable card, collapsed by default.
5. Wrapped HUNT PERFORMANCE · MONTHLY & YEARLY in a native expandable card, collapsed by default.
6. Wrapped WEEKLY MONSTER CODEX in a native expandable card, collapsed by default.
7. Updated Codex/Badge cross-navigation to open the containing card before scrolling to and focusing the selected item.
8. Removed the stray CSS text appended after `</html>` and placed the intended CSS rules inside a valid style element.
9. Added compact responsive accordion styling for desktop and narrow mobile screens.
10. Updated service worker cache ID to Candidate 21.

## Safety
No changes to financial calculations, transaction storage, credit-card statement logic, refunds, recurring transactions, or Weekly Boss damage rules.

## Validation
- All 4 inline JavaScript blocks pass `node --check`.
- Manifest JSON parses successfully.
- Full regression suite is run with `bash run-all-tests.sh`.
- Browser/mobile visual acceptance still requires the user's deployed GitHub Pages environment.
