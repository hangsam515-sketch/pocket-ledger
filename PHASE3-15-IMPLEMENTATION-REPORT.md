# Phase 3.15 – Battle Accordion Usability & Navigation Controls

## Implemented
- Added accessible Expand all and Collapse all controls above the six top-level Weekly Boss information cards.
- Bulk actions target only direct child `.boss-accordion` panels, so nested monster cards and attack-detail accordions retain independent state.
- Improved mobile summary touch target to 48px minimum.
- Added keyboard-visible focus styling for bulk controls.
- Bumped Service Worker cache ID to Candidate 22.

## Safety
- No financial calculations, transaction storage, credit-card statements, refunds, recurring transactions, or boss damage rules changed.
- Accordion state is transient UI state and is not written to Local Storage.

## Validation
- Full regression suite: run `bash run-all-tests.sh`.
- Phase 3.15 checks cover top-level targeting, nested accordion isolation, accessibility, mobile touch target, and cache version.
- Actual GitHub Pages browser/mobile acceptance remains dependent on the deployed site.
