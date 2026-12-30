# Pocket Ledger V1.8 — Phase 1B / Phase 1C Regression and Fix Report

**Status:** Phase 1B regression suite and Phase 1C fixes completed in a release candidate.

**Baseline:** `PocketLedger-V1.7-Phase4.30.zip` (retained unchanged).

**Candidate:** `PocketLedger-V1.8-Phase1C-Candidate.zip`.

**Owner-approved decisions:**
- Safe Day = A: Pending expense does not break Safe Day; Posted expense does. Pending activity is disclosed separately.
- Monthly Settlement = A: keep the original settlement snapshot immutable; later qualifying changes create an amended revision.
- EXP = A: keep the existing Net Assets-derived financial Level; future Quest/Achievement XP remains a separate RPG progression metric.

## 1. Phase 1B — regression work performed

### Credit-card statements and payment allocation

- Exercised statement creation arithmetic for previous balance, posted purchases, card fees, refunds, repayments within the statement period, card-to-bank credit-balance withdrawals, and balance adjustments.
- Verified Pending card purchases are excluded from a generated statement snapshot.
- Verified a payment allocated to a newer statement is not also displayed as a payment against every older carried statement.
- Verified partial allocation reduces only the statement receiving the allocation.
- Verified older carried statements are not offered as a second payable balance in the payment-allocation preview.
- Verified excess repayment remains unallocated rather than being presented as payment against an unrelated historical statement.
- Verified legacy repayments without an allocation are attributed only to the latest statement already closed on the repayment date.
- Verified post-statement refunds and liability credits are not duplicated across older statements.

### Recurring transactions

- Verified monthly dates anchored on the 31st clamp correctly through February and return to the intended day in later months.
- Verified yearly leap-day schedules clamp to February 28 in non-leap years and return to February 29 in a leap year.
- Verified catch-up generation creates each due occurrence once.
- Verified repeated app-launch generation does not duplicate either Posted transactions or Awaiting occurrences.
- Verified Auto Post creates ledger transactions while Confirm mode remains Awaiting until the user confirms.

### Backup / restore data validation

- Verified old backups without settlement history remain accepted.
- Added strict calendar-date validation for transaction, statement, card-payment, card-adjustment, balance-refund, recurring-rule, and recurring-occurrence dates.
- Added statement identity, card ownership, period, due-date, and closing-balance checks.
- Added duplicate card-period detection.
- Added repayment allocation checks: referenced statement must belong to the same card; duplicate allocations within one payment are rejected; allocations cannot exceed the payment amount; aggregate allocations cannot exceed the statement closing balance; one repayment transaction cannot be linked to multiple payment records.
- Hardened malformed optional arrays and null allocation entries so validation returns an error instead of throwing during preview.
- Verified settlement revisions survive mission-data normalization and are accepted only when their required structure is valid.

## 2. Phase 1C — fixes and implementation

### Statement credit allocation correction

**Defect found:** the previous `statementCredited()` logic added the full amount of a post-statement repayment to every older statement. If a payment was allocated to a later statement, an older carried statement could incorrectly show the same payment as a credit too.

**Fix:** repayment credits now use the saved allocation for the exact statement. Legacy repayments without an allocation are attributed only to the latest statement closed by the repayment date. Post-statement refunds and negative liability adjustments are likewise attributed to the latest statement closed by their event date, rather than repeated across every earlier statement.

### Strict backup date validation

**Defect found:** a regular-expression plus `Date.parse()` check can accept impossible calendar dates in some JavaScript runtimes because invalid day values may be normalized.

**Fix:** introduced an explicit ISO calendar-date validator with month-length and leap-year checks. It is used for transaction dates and relevant backup sub-record dates.

### Allocation integrity validation

**Defect found:** imported payment allocations could be duplicated or exceed the payment amount / statement balance, allowing a malformed backup to represent more repayment than was actually made.

**Fix:** added per-payment duplicate checks, payment-total limits, aggregate statement allocation limits, and unique repayment-transaction linkage validation.

### Immutable monthly settlement snapshots

The Quest month-end panel now supports a persistent settlement record containing:
- Month and period boundaries.
- Income, gross expenses, refunds, net expenses and net savings.
- Goal target, reward, achievement result and reward-claimed state.
- Budget amount, budget source month and over-budget amount.
- Reserve opening HP, month-end closing HP, maximum HP and healing amount/top-up details when the reserve existed during the period.
- Net assets at the period end.
- Transaction, card-adjustment and account-correction snapshots.
- Settlement state and a source fingerprint.

The first closed-month render automatically records an Original snapshot. The saved record is never overwritten. If later changes to qualifying source data are detected, the panel offers **Create amended settlement**. Each revision is retained with its own creation time, fingerprint and snapshot. Reward claims and healing actions also save the updated settlement state as a new revision where needed.

Legacy backups without a `settlements` field remain compatible and normalize to an empty settlement history. Settlement history is carried in the existing `missions` backup field, included in pre-restore safety saves, read-back verified during restore, and restored by the existing rollback path.

### Historical reserve replay

`reserveLedger()` now accepts an optional as-of date so month-end snapshots can calculate historical HP without using today's date. The first reserve month uses the configured initial balance as its opening HP; months before reserve setup record HP as not applicable rather than a misleading zero.

## 3. Test evidence

The test scripts execute function bodies extracted from the actual candidate `index.html` in isolated Node VM contexts.

| Test suite | Result |
|---|---:|
| Phase 1A financial calculation tests | 8 passed, 0 failed |
| Phase 1B/1C regression and settlement tests | 31 passed, 0 failed |
| **Combined** | **39 passed, 0 failed** |

Additional static checks:
- Inline JavaScript syntax: passed (`node --check`).
- Service-worker JavaScript syntax: passed.
- Test-script JavaScript syntax: passed.
- `manifest.json` parse: passed.
- HTML duplicate-ID scan: none found.
- Ten `.page` destinations remain present.
- Required manifest, service-worker and icon assets are present.
- ZIP archive integrity: checked during packaging.

## 4. Known limitations and remaining acceptance

- **Fixed vs discretionary expenses:** the current transaction model still has no explicit classification. Safe Day conservatively treats every Posted expense as a Safe-Day-breaking expense. This is deliberate until a classification field is designed and migrated safely.
- **Full live UI/device acceptance:** not completed. The available local browser preview was blocked by the execution environment, so the PWA install/update path, touch interactions, visual layout, and real browser Local Storage restore flow still require owner-device testing.
- **Real user data:** no live Local Storage, existing account data, deployed GitHub Pages site, or user backup was modified.
- **Deployment:** not performed. This package is a candidate, not a production deployment.
- **Earned Quest/Achievement XP:** intentionally not introduced in Phase 1B/1C; it remains separate future RPG work under the approved EXP=A decision.

## 5. Release recommendation

Phase 1B and Phase 1C code work is complete for this candidate. Preserve V1.7 Phase 4.30 as the rollback baseline. Before deploying, the owner should install/test the candidate on a separate browser profile or a backed-up device, verify one JSON export/import cycle, inspect the previous-month settlement panel, and confirm no personal data has been overwritten. Proceed to RPG optimization only after that acceptance step.
