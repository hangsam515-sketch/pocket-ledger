POCKET LEDGER V1.8 — PHASE 1C CANDIDATE

This package continues from the V1.7 Phase 4.30 baseline and the approved V1.8 Phase 1A candidate.

What changed in Phase 1B/1C:
- Fixed historical credit-card statement payment attribution so a repayment is credited only to the statement allocation recorded for it.
- Added integrity checks for statement periods, repayment allocations, duplicate allocation links and malformed backup data.
- Added strict calendar-date validation to backup records.
- Added immutable monthly settlement snapshots with amended revisions after qualifying later changes.
- Added historical as-of-date HP replay for month-end settlement snapshots.
- Kept legacy backups without settlement history compatible.
- Kept Net Assets Level separate from future Quest/Achievement XP.

Owner decisions retained:
- Safe Day A: Pending does not break a Safe Day; Posted expense does.
- Monthly Settlement A: preserve original snapshot and create amended revisions; never overwrite the original.
- EXP A: retain Net Assets-derived Level; earned Quest/Achievement XP is a separate future metric.

Test evidence:
- Phase 1A: 8 passed, 0 failed.
- Phase 1B/1C: 31 passed, 0 failed.
- Combined: 39 passed, 0 failed.
- JavaScript syntax, manifest JSON, duplicate HTML IDs and archive integrity checks passed.

Important:
- This is a candidate build. It has not been deployed to GitHub Pages.
- No live user Local Storage or transaction data was modified.
- Keep V1.7 Phase 4.30 as the rollback baseline.
- Browser/device interaction and a real backup/restore cycle still require owner acceptance. Back up current data before installing this candidate.

See PHASE1B-1C-REGRESSION-AND-FIX-REPORT.md for the detailed findings and test coverage.
