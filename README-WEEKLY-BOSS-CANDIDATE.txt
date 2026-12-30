Pocket Ledger V1.8 – Weekly Boss Foundation Candidate 20

Candidate 20 is a deployment/UAT preparation build based on Candidate 19. The application business logic is unchanged; the service-worker cache identifier is bumped for clean test deployment and the acceptance pack is version-aligned.

Run the complete automated regression suite:
  ./run-all-tests.sh

Run the read-only browser smoke test after deploying to GitHub Pages:
  Open DevTools Console and paste BROWSER-CONSOLE-SMOKE-TEST.js

Important:
- Use a separate browser profile and disposable test data.
- Export a fresh backup from the current app before any testing.
- Do not treat automated source checks as browser/mobile acceptance.
- Candidate 20 has not been deployed to GitHub Pages.
- No financial engine, transaction, credit-card, refund, budget, recurring, or Weekly Boss damage logic was changed.

Individual Phase 3.13 checks can also be run with:
  node phase3-13-tests.js
