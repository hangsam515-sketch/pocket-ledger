# Phase 3.13 – Browser/PWA Acceptance Preparation

## Scope
Candidate 20 is based on Candidate 19's application source. This phase adds deployment smoke checks and a version-aligned UAT pack. It does not change financial calculations, transaction schemas, credit-card logic, refunds, recurring rules, or Weekly Boss damage rules.

## Changes
- Bumped the service-worker cache identifier to `pocket-ledger-v1-8-weekly-boss-candidate-20` so a GitHub Pages test deployment can distinguish this build from prior candidates.
- Updated the UAT checklist and README to Candidate 20.
- Added source-level smoke checks for app shell, navigation, Weekly Boss entry point, manifest/service-worker registration, and cache version alignment.
- Added a browser-console acceptance script for the user to run after deployment; it is read-only and does not create transactions or alter stored app data.

## Browser execution limitation
A local headless Chromium launch was attempted in this environment, but the browser did not finish rendering within the allotted time and produced no DOM output. Therefore no browser-rendering, touch, installability, offline, or real-device acceptance is claimed. Those checks remain explicit manual UAT steps.

## Data safety
No new persistent keys or schema fields were introduced. The browser-console script only inspects the loaded page and service-worker state. Use a separate browser profile and disposable test data for UAT.

## Automated results
- Phase 1A: 8/8
- Phase 1B/1C: 31/31
- Weekly Boss core: 26/26; visual: 5/5; victory summary: 4/4; archive outcomes: 6/6; source/badge details: 9/9; history search/filter/detail: 9/9
- Phase 3.5 through 3.11: 13/13, 12/12, 10/10, 15/15, 10/10, 12/12, 16/16
- Phase 3.12 deployment-readiness regression: 9/9
- Phase 3.13 deployment/browser readiness: 10/10
- Inline JavaScript syntax and manifest JSON: passed

## Navigation note
In this app the bottom navigation label “Battle” opens the page with internal id `records`; Weekly Boss Hunt is rendered at the top of that page. The smoke test checks the actual internal page id rather than assuming the label is the page id.
