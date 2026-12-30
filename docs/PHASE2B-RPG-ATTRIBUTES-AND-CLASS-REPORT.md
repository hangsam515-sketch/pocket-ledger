# Pocket Ledger V1.8 — Phase 2B Development Report

**Status:** Candidate implementation completed; regression suites passed  
**Baseline:** `PocketLedger-V1.8-Phase2A-Candidate.zip`  
**RPG schema:** Version 2

## 1. Implemented scope

- Added STR, VIT, INT, END and LUK calculations with 0–100 caps and explicit Not enough data states.
- Added attribute evidence and metric snapshots with formula version 1.
- Added VIT reserve-account and essential-expense configuration.
- Added one-per-month self-attested financial review checklist for INT.
- Added exploration milestone evidence from cleared quests.
- Added five specialist classes, unlock criteria, permanent unlocks, class history and manual switching.
- Added schemaVersion 1 to schemaVersion 2 migration while preserving Phase 2A XP ledger and Adventurer access.
- Added RPG backup validation for the new schema and cross-checks for VIT reserve-account references.
- Advanced the service-worker cache key to `pocket-ledger-v1-8-phase2b`.

## 2. Attribute implementation

### STR
Reads existing monthly target records and the latest settlement revision for each qualifying closed month. It awards 20 points per achieved target across up to six latest qualifying months. No separate target is introduced and a missed target does not subtract earlier points.

### VIT
Uses explicitly selected Cash, Bank and E-wallet accounts only. Posted balances are calculated as of the current local date, excluding pending and future-dated transactions. Essential expenses use the latest three closed calendar months, with pending transactions excluded and card refunds assigned to the original purchase category. Transfers and card repayments are not included as expenses. HP, its reserve settings and monthly healing are untouched.

### INT
Awards 10 points per distinct month with a saved budget (maximum 40) and 10 points per completed monthly review (maximum 60). A review can be recorded once per month. When no credit cards exist, the statement checklist item is explicitly stored as not applicable.

### END
Counts distinct local dates in the latest rolling 30 days where a Camp check-in/rest was recorded or a daily quest was cleared. Multiple events on one date count once; no transaction is required.

### LUK
Awards 25 points for each unique cleared Bestiary, War Report, Shield and Recount quest. Page visits and repeated clears do not add extra milestones.

## 3. Class implementation

- Merchant: INT ≥ 40 and budgets saved in at least two distinct months.
- Guardian: VIT ≥ 50 and at least one month of essential-expense reserve coverage.
- Strategist: INT ≥ 60 and three completed monthly reviews.
- Alchemist: STR ≥ 40 and at least one completed user-defined monthly savings target.
- Paladin: three separate positive-balance statements fully paid by their due dates, based on payment allocations and payment dates.

Unlocks are permanent. Manual switching is allowed only among unlocked classes and preserves XP, attributes and other progress. Class history records unlocks and manual switches.

## 4. Data integrity

- Phase 2A schemaVersion 1 is accepted and migrated to schemaVersion 2.
- Existing XP ledger and Adventurer class are preserved.
- Unknown class IDs, duplicate class IDs, malformed review records, duplicate monthly reviews, invalid exploration milestones and malformed attribute values are rejected.
- VIT account references must resolve to supported Cash, Bank or E-wallet accounts in backup validation.
- Attribute calculation does not write to accounts, transactions, budgets, statements, HP, Shield or Net Worth.

## 5. Test results

| Test suite | Result |
|---|---|
| JavaScript syntax (`node --check`) | Passed |
| Phase 1A financial engine | Passed |
| Phase 1B/1C regression | 34 passed, 0 failed |
| Phase 2A RPG progression | 26 passed |
| Phase 2B attributes, migration and classes | Passed |
| ZIP integrity | Passed (`unzip -t`) |

## 6. Not included in this candidate verification

- GitHub Pages deployment.
- Real-device PWA install/update and local-storage backup/restore acceptance.
- Full interactive browser UI acceptance. A headless Chromium run did not complete in this environment; no browser-pass claim is made.

The candidate must be treated as a development build until those release checks are completed.
