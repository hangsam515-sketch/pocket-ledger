# Pocket Ledger V1.8 — Phase 2A RPG Progression Foundation

**Status:** Development candidate completed; automated checks passed
**Baseline:** PocketLedger-V1.8-Phase1C-Candidate.zip
**Owner decision:** Starting class A — Adventurer
**Scope:** Progression foundation only; no Phase 2B attributes/classes or later combat/world features

## 1. Delivered

### 1.1 Additive RPG data model

Added `missionData.rpg` with:

- `schemaVersion: 1`
- `activatedAt` migration boundary
- `profile.activeClassId = "adventurer"`
- `profile.unlockedClassIds = ["adventurer"]`
- `profile.avatarId = "default"`
- `xpLedger` with stable event ID, source type/source ID, period key, awarded XP, timestamp, rules version and optional reversal timestamp

Existing mission data, HP, Shield, Financial Level, Record Level and Monthly Settlement records are retained. Legacy mission data without an RPG object receives a new empty Adventurer profile. Existing pre-activation quest history is not automatically back-awarded XP.

### 1.2 Separate progression tracks

- Existing Financial Level remains based on Net Assets and keeps its existing formula.
- Record Level remains the historical maximum Financial Level.
- New RPG Rank is based only on earned non-monetary XP.
- The existing HUD label was clarified from `EXP · Net worth` to `FINANCIAL LEVEL · Net worth`.
- A separate RPG panel displays Class, RPG Rank, total XP, next-rank progress and recent XP history.

### 1.3 XP rules implemented in Phase 2A

| Verified action | XP | Idempotency key |
|---|---:|---|
| Completed daily quest instance | 10 | `quest.daily:<date>:<questId>` |
| Claimed monthly quest reward | 100 | `quest.monthly:<monthKey>` |

Daily quest XP is synchronized from the existing quest state machine after the daily quest is drawn/rendered. Only quests whose status is `cleared` receive XP. Monthly XP is awarded after the monthly reward claim is saved; a synchronization pass can recover a missed award if the claimed reward and qualifying target remain present. Pre-activation months are excluded.

Other XP sources in the full specification (financial review, reconciliation, statement payment, first-time discovery and achievements) are not yet awarded because their verified event hooks are deferred to later phases. No page-open XP is awarded.

### 1.4 Rank curve

Cumulative XP thresholds:

| Rank | Total XP |
|---:|---:|
| 1 | 0 |
| 2 | 100 |
| 3 | 250 |
| 4 | 450 |
| 5 | 700 |
| 6 | 1,000 |
| 7 | 1,350 |
| 8 | 1,750 |
| 9 | 2,200 |
| 10 | 2,700 |

After Rank 10, the incremental threshold grows deterministically: 500 XP for Rank 11, then an additional 50 XP per rank step. This keeps the rank curve unbounded for normal use.

## 2. Data integrity and compatibility

- RPG state is stored inside the existing `pocketLedgerMissions` record, so the established JSON export/import path includes it without a new independent storage key.
- Backup validation checks RPG schema, profile, class IDs, XP event IDs, non-negative safe-integer XP, timestamps and rules version.
- Legacy backups with no RPG data remain valid; normalization initializes Adventurer with an empty XP ledger.
- Duplicate event IDs are blocked before awarding XP, preventing refresh/re-render/restore replay from granting the same award twice.
- XP writes only modify game state. They do not touch accounts, transactions, budgets, statements, balances, HP or Shield.
- Service-worker cache version was advanced to `pocket-ledger-v1-8-phase2a`.
- Export and pre-restore backup version labels were advanced to `1.8-phase2a`.

## 3. Tests

| Suite | Result |
|---|---:|
| Phase 1A isolated financial tests | 8 passed, 0 failed |
| Phase 1B/1C regression tests, including RPG backup migration/validation | 34 passed, 0 failed |
| Phase 2A RPG progression assertions | 26 passed, 0 failed |
| Combined | **68 passed, 0 failed** |
| Full inline JavaScript syntax check | Passed |
| ZIP integrity | Passed |

Phase 2A assertions cover Adventurer initialization, XP thresholds, rank boundaries, duplicate event prevention, XP total/progress, serialization round-trip, malformed XP rejection, pre-activation historical quest exclusion, daily quest award synchronization, monthly award synchronization and repeat-run idempotency.

## 4. Not yet verified

- A live browser/PWA smoke test was not completed in this environment; the available headless Chromium process did not finish startup/rendering before timeout.
- No mobile-device testing has been performed.
- No live user Local Storage backup/restore has been performed.
- No new sprite assets or pixel-art character animation were added in Phase 2A; the delivered work is the progression data and UI foundation.

These are release-candidate checks, not claimed as passed.

## 5. Files and version protection

- `index.html` — Phase 2A implementation
- `service-worker.js` — cache version bump
- `manifest.json` — updated description
- `phase2a-tests.js` — Phase 2A progression tests
- `phase1a-tests.js` — retained Phase 1A tests
- `phase1b1c-tests.js` — retained regression tests, updated for RPG migration/validation
- Original Phase 1C candidate remains unchanged outside this extracted working copy.

No GitHub deployment was performed and no user's live Local Storage was accessed or changed.

## 6. Next phase

Proceed to Phase 2B only after reviewing this candidate. Phase 2B will specify and implement transparent STR/VIT/INT/END/LUK formulas, class unlock criteria, class switching and class history. Exact attribute formulas remain intentionally unimplemented until a balancing and owner-approval pass.
