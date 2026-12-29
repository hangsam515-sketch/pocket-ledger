POCKET LEDGER V1.8 — PHASE 1A CANDIDATE

This is a development candidate based on Pocket Ledger V1.7 Phase 4.30.

Included:
- index.html: Phase 1A Financial Calculation Layer and HP/Safe Day corrections.
- PHASE1A-FINANCIAL-ENGINE-AUDIT.md: implementation notes, rules and limitations.
- phase1a-tests.js: isolated regression tests extracted from index.html.
- Updated DEVELOPMENT-DECISIONS.md and PHASE4-TECHNICAL-AND-TEST-REPORT.md.

Validation performed:
- JavaScript syntax check passed.
- Isolated calculation tests passed.

Not yet done:
- Browser/mobile UI acceptance.
- Full credit-card statement/payment allocation regression.
- Settlement snapshot implementation.
- Backup/restore compatibility tests for new settlement/RPG data.

Do not deploy over the existing live app yet. Export a fresh backup before any future device testing. Keep the original V1.7 Phase 4.30 ZIP unchanged as rollback baseline.
