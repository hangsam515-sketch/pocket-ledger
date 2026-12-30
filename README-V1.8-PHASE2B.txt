Pocket Ledger V1.8 — Phase 2B Candidate

Baseline: PocketLedger-V1.8-Phase2A-Candidate.zip
Status: Owner-approved Phase 2B implementation candidate

New in Phase 2B:
- Versioned RPG schema migration from Phase 2A schemaVersion 1 to schemaVersion 2.
- Five attributes: STR, VIT, INT, END and LUK, each scored 0–100 or shown as Not enough data.
- STR reads the existing Monthly Main Quest savings target and latest accepted closed-month settlement revision. No second savings target is added.
- VIT independently reads explicitly selected Cash / Bank / E-wallet reserve accounts and selected essential expense categories. It does not reuse HP or alter HP, account balances or Net Worth.
- INT reads distinct saved budget months and one explicit monthly review checklist record per month.
- END reads distinct Camp check-in/rest dates and cleared daily-quest dates in the rolling 30-day window.
- LUK reads unique cleared Bestiary, War Report, Shield and Recount quests; page visits do not count.
- Merchant, Guardian, Strategist, Alchemist and Paladin class unlocks, permanent unlock history and manual switching among unlocked classes.
- Backup validation and migration support for Phase 2A schemaVersion 1 RPG data.
- Service worker cache version advanced to phase2b.

Testing:
- node --check all-inline.js — passed.
- node phase1a-tests.js — passed.
- node phase1b1c-tests.js — passed (34 regression assertions).
- node phase2a-tests.js — passed (26 RPG progression assertions).
- node phase2b-tests.js — passed (migration, formulas, evidence, class unlocks, class switching and financial isolation).

Known release boundary:
- This is a candidate build only. It has not been deployed to GitHub Pages.
- Automated browser/PWA acceptance on real devices has not been completed in this environment.
- Preserve the Phase 2A candidate and original V1.7 files; this candidate is additive and does not overwrite those archives.
