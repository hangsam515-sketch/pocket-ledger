# Phase 3.12 – Deployment Readiness & Regression Suite Repair

## Scope
Phase 3.12 hardens the Candidate 18 validation package before the next GitHub Pages acceptance deployment. It does not add gameplay or change financial behaviour.

## Issue found and corrected
The Phase 3.5 through Phase 3.10 test files still asserted that the service-worker cache identifier contained `candidate-17`, while Candidate 18's actual service worker correctly uses `pocket-ledger-v1-8-weekly-boss-candidate-18`. Running the full suite therefore produced false failures in six older phase test files. Their assertions have been updated to match Candidate 18. This is a test maintenance correction, not a service-worker behaviour change.

## Deployment-readiness checks
- Confirmed service-worker cache identifier is Candidate 18.
- Confirmed app shell and manifest are precached.
- Confirmed activation removes only obsolete Pocket Ledger caches.
- Confirmed navigation is network-first with cached index fallback.
- Confirmed non-GET and cross-origin requests are not intercepted.
- Added a regression test to prevent stale cache-version assertions.
- Added a manual UAT checklist for GitHub Pages and mobile acceptance.

## Results
See `TEST-RESULTS-CANDIDATE-18.txt` for exact results from the complete suite.

## Data safety
No financial engine, transaction, account, credit-card, refund, budget, recurring transaction, or Weekly Boss damage logic changes. No new Local Storage keys or persisted fields. No live deployment or production-data migration performed.

## Limitations
Automated source-level checks cannot replace browser, installability, offline, update lifecycle, or physical mobile testing. Those remain manual UAT tasks.
