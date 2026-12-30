# Pocket Ledger V1.8 — Phase 1A Financial Engine Audit

**Status:** Phase 1A completed; Phase 1B/1C regression and fixes completed in the V1.8 Phase 1C candidate. Browser/device acceptance remains outstanding.
**Baseline:** Pocket Ledger V1.7 Phase 4.30. The original ZIP remains unchanged.
**Owner decisions recorded:** Safe Day = A; Monthly Settlement = A; EXP = A.

## 1. Owner decisions

- **Safe Day A:** Pending card purchases do not break a Safe Day; a Posted discretionary expense does. Pending purchases are disclosed separately.
- **Settlement A:** Preserve the original settlement snapshot and create an amended snapshot after qualifying later changes. The settlement record itself is Phase 1B/1C work; this phase does not silently rewrite historical results.
- **EXP A:** Preserve the existing Net Assets-derived financial milestone Level and add earned Quest/Achievement XP as a separate future RPG metric. XP must never change Net Assets.

## 2. Phase 1A implementation

### 2.1 Shared calculation layer added

The candidate now provides these shared calculation functions:

- `financialDateIncluded(recordDate, asOfDate)` — ISO local-calendar date inclusion.
- `bal(account, asOfDate)` — account balance as of a date, including posted transactions and dated card adjustments; Pending card purchases remain excluded from card liability.
- `totalAssets(asOfDate)` and `totalCardLiabilities(asOfDate)`.
- `netAssets(asOfDate)` / `getNetAssets(asOfDate)`.
- `getTransactionTotals(list, {asOfDate})` — posted income, posted expense and card refund treatment, with currency-boundary rounding.
- `getPeriodTotals(monthKey, {asOfDate})`.
- `getAccountBalances(asOfDate)`.

Existing callers continue to use compatible wrappers (`totals`, `netAssets`, `bal`) so existing screens do not need wholesale rewrites in Phase 1A.

### 2.2 HP future-date issue corrected

`reserveLedger()` now caps the current month at the device's local `today()` and only processes dated activity/top-ups up to that date. Past months are replayed as completed periods. The final current-month damage is based on the as-of-today over-budget amount, not the entire future-dated month. `netAssetsAt(day)` now uses the same as-of-date balance calculation.

### 2.3 Safe Day state rule implemented

- Posted expense activity invalidates a Safe Day.
- Pending expense authorisations do not invalidate it.
- The Campfire panel displays a separate Pending warning.
- Safe Day count, title and trophy functions share the same posted-expense predicate.

**Known schema limitation:** The current transaction model has no explicit `discretionary` / `fixed bill` classification. To avoid incorrectly granting a Safe Day when an ordinary posted expense exists, the current candidate conservatively treats every Posted expense as discretionary. A later phase should add a user-controlled expense classification or explicit Safe-Day eligibility flag before exempting fixed bills. Recurring auto-posted expenses are currently Posted transactions and therefore count; Awaiting recurring occurrences do not exist as transactions and do not count.

## 3. Calculation rules documented for the next phases

- Pending card purchases: excluded from posted balances, posted expense totals and Safe Day; may affect estimated available credit separately.
- Posted income: included in income.
- Posted expense: included in expense.
- Card purchase refund: reduces net expense and card liability; never income.
- Transfer / card repayment: excluded from income and expense; updates account/card balances.
- Opening balances and balance corrections: affect balances, not income/expense.
- Recurring Awaiting: workflow-only; no ledger impact until confirmed.
- Recurring Auto Post: creates a Posted transaction and follows ordinary Posted treatment.
- Reserve setup, damage and healing: virtual HP marker only; no account transaction.
- RPG XP: separate progression metric; never a financial balance or transaction.

## 4. Test evidence

The included `phase1a-tests.js` extracts the relevant function bodies from the actual candidate `index.html` and runs isolated assertions for:

1. Pending credit-card purchase excluded from posted card liability.
2. Posted credit-card purchase included in liability.
3. Transfer excluded from income/expense totals.
4. Card refund excluded from income and deducted from expense.
5. As-of-date balances exclude later transactions.
6. Current-month HP excludes future-dated spending.
7. Pending purchase does not break Safe Day; Posted expense does.

`node --check` passed for all inline JavaScript blocks. These tests are not a substitute for full browser, mobile, statement-allocation or backup/restore regression tests.

## 5. Phase 1B/1C completion status

- Immutable monthly settlement snapshots and amended settlement workflow: implemented.
- Credit-card statement/payment-allocation regression matrix: implemented and tested.
- Backup schema validation and settlement-history compatibility: implemented and tested.
- Explicit fixed-vs-discretionary expense classification: not yet implemented; all Posted expenses conservatively break Safe Day.
- Earned Quest/Achievement XP: intentionally deferred to RPG Core under EXP=A.
- Browser/device acceptance and live-data testing: still outstanding.

## 6. Release and data safety

This is a candidate build only. No GitHub deployment, Local Storage mutation, account reset, transaction migration, or live user-data operation was performed. Keep V1.7 Phase 4.30 as the untouched rollback baseline. Do not replace the deployed app until Phase 1B/1C regression and owner device acceptance are complete.


**Phase 1B/1C test result:** `phase1b1c-tests.js` passed 31/31; `phase1a-tests.js` passed 8/8. See `PHASE1B-1C-REGRESSION-AND-FIX-REPORT.md`.
