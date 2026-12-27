Pocket Ledger V1.7 Phase 4.1 – Dashboard Privacy and Credit Cards

Deployment:
1. Export a fresh JSON backup from the current live app.
2. Extract this ZIP.
3. Upload the contents to the ROOT of the existing GitHub Pages repository, replacing index.html and service-worker.js and retaining manifest.json and icons/.
4. Do NOT clear Local Storage and do NOT delete/recreate accounts.
5. Reopen/refresh the app and confirm V1.7 Phase 4.1.

This is an implementation candidate, not owner-accepted until the guided device tests pass.
See PHASE4-TECHNICAL-AND-TEST-REPORT.md for scope, data model, safeguards and test plan.

Phase 4.1 adds the Dashboard privacy controls, credit-card summary and separate Card/Table overview. It also adds safe credit-card deactivation and deletion rules. No Local Storage clearing or migration is required.
Privacy scope: Dashboard overview amounts are hidden by default. Recent Transactions and Upcoming Due Statements stay visible. My Accounts has an independent hide/show control for its total and account/card amounts.

This package includes a CSS-only visual refresh. HTML outside the style block and all JavaScript are unchanged.

UI update: credit-card actions are grouped in expandable cards, and less-used destinations are under More. This refresh changes HTML/CSS presentation only; JavaScript and form contents remain unchanged.
