# Pocket Ledger V1.7 Phase 4.3 – Pixel HUD and Savings Quests

**Build status:** Reviewed candidate; awaiting owner device acceptance.  
**Baseline:** V1.7 Phase 3.0.1 (owner acceptance passed 14/14).  
**Data policy:** No cloud sync, no account reset, no destructive migration. Existing Local Storage keys and records are preserved.

## 1. Scope

- Recurring income and expense rules only.
- Frequencies: weekly, monthly, yearly.
- Start date and optional end date.
- Auto Post or Awaiting Confirmation.
- Per-occurrence snapshot of amount, category, account, due date, note and rule reference.
- Confirm, edit, skip or cancel an occurrence awaiting confirmation.
- Edit/deactivate/reactivate a rule; edits affect only occurrences generated in the future.
- Idempotent generation using a stable `ruleId:dueDate` occurrence key.
- Recurring data included in JSON export, restore validation, pre-restore safety backup, read-back verification and rollback.

## 2. Explicit exclusions

- No recurring transfers, credit-card repayments, refunds, card fees, balance adjustments or statement operations.
- No automatic bank connection or background scheduler. Due occurrences are generated when the user opens the Recurring page or taps “Generate due items”.
- No deletion of historical occurrences or generated transactions.

## 3. Data model

Local Storage keys:
- `pocketLedgerRecurringRules`
- `pocketLedgerRecurringOccurrences`

Rule fields: `id`, `type`, `amount`, `category`, `accountId`, `frequency`, `startDate`, `endDate`, `postingMode`, `note`, `active`, `createdAt`, `updatedAt`.

Occurrence fields: `id`, `occurrenceKey`, `ruleId`, `dueDate`, `type`, `amount`, `category`, `accountId`, `note`, `postingMode`, `status`, `createdAt`, `transactionId`, optional resolution/edit timestamps.

Statuses: `awaiting`, `posted`, `skipped`, `cancelled`. Auto Post creates a posted transaction immediately. Awaiting Confirmation creates no transaction until explicit confirmation.

## 4. Financial treatment

- Generated income/expense uses the existing transaction engine and category/report/budget logic.
- Credit cards are valid accounts for recurring expenses, not recurring income.
- Pending card transaction semantics are not reused: Awaiting Confirmation is a workflow state, not a posted transaction and not a credit-card Pending transaction.
- Confirming an occurrence creates exactly one transaction; a duplicate reference check blocks a second posting.
- Skipped/cancelled occurrences never create transactions.
- Auto Post creates a normal `posted` transaction; it is included in reports and budgets under the transaction's due date.

## 5. Regression controls

- General transaction form must continue to include credit-card accounts for Expense, while Income and ordinary Transfer exclude credit cards.
- Account filter still includes all accounts.
- Existing credit-card payment/refund/fee/adjustment logic is not replaced.
- Existing Local Storage keys are not renamed or cleared.
- Existing V1.7 Phase 3.0.1 backups remain valid; missing recurring arrays restore as empty arrays.
- New recurring arrays are validated and restored together with existing data. Restore read-back and rollback include both new keys.

## 6. Checks performed in build environment

- JavaScript syntax check (`node --check`) passed.
- ZIP integrity and HTML structural checks are run before release.
- Date calculation tests cover weekly, monthly end-of-month clamping and yearly schedules.
- Idempotency and occurrence state-transition tests cover duplicate generation and duplicate posting prevention.
- Static regression assertions cover credit-card expense selector inclusion and account filter inclusion.

**Limitation:** No real browser/mobile acceptance is claimed here. The owner must deploy the candidate and complete the guided acceptance steps. A syntax check is not a substitute for UI testing.

## 6a. Review update

- Moved the due-processing action to the top of the Recurring page and labeled it **Generate / Process Due** with Chinese guidance. The original control was present lower beside the rules heading, which made it easy to miss.
- Entering the Recurring page still checks due items automatically. After creating a rule while already on that page, use the visible action to check it immediately.
- Confirmed the general Expense account selector includes credit cards, while Income and ordinary Transfer exclude them; the account filter includes all accounts.
- Confirmed inline JavaScript syntax with `node --check` after the UI change.
- No GitHub deployment or live data changes were made.

## 7. Owner acceptance sequence

1. Deploy the update without clearing Local Storage; export a fresh JSON backup first.
2. Confirm existing accounts, transactions and credit-card records remain intact.
3. Create a monthly expense rule on a bank account with Awaiting Confirmation; verify it creates an awaiting occurrence but no transaction.
4. Confirm it once; verify exactly one transaction is created and appears in Reports/Budget.
5. Attempt to confirm again; verify no duplicate transaction is created.
6. Create a recurring expense rule using a credit-card account; verify the card is selectable and the generated expense increases card liability.
7. Create an Auto Post income rule using a bank account; verify immediate posted transaction creation.
8. Edit a rule; verify historical occurrence snapshots do not change.
9. Edit, skip and cancel separate awaiting occurrences; verify each state and no unintended transaction.
10. Export JSON; verify both recurring arrays exist. Validate restore preview and restore to a test copy only if the owner explicitly chooses; do not risk current live data during acceptance.

## 6b. V1.6 follow-up features implemented

- Main Dashboard hides net balance, monthly totals, account overview balances and credit-card summary behind its privacy toggle. The Recent Transactions and Upcoming Due Statements amounts remain visible.
- Added an independent Credit Cards page with Card View and Table View. Per-card details include posted balance, credit limit, posted available credit, estimated available credit after Pending purchases, utilisation, next due date and statement status.
- Added independent privacy toggles for Main Dashboard, My Accounts and Credit Cards. Their sensitive amounts start hidden, reset when leaving the page, and reset when the app enters the background. Visibility state is not saved.
- Credit cards without linked financial history can be deleted after confirmation. Cards with linked transactions or financial records can only be deactivated; inactive cards remain available for repayments and historical views, but are removed from new purchase and recurring-expense selectors.
- Card `active` state is optional and backward-compatible. Restore validation accepts older backups without the field and validates it when present.

Validation in this workspace covers JavaScript syntax, duplicate HTML IDs, literal DOM ID references, required page/control references, credit-card selector filtering, and ZIP contents. Live browser and phone acceptance remains outstanding.
- My Accounts has its own privacy toggle covering total assets, account balances, opening balances, card limits and available credit.
## 8. Phase 4.2 — Pixel interface and savings quests

- Added a CSS-only pixel-arcade visual theme with no external assets and a new Missions page linked from More. The Dashboard includes a mission teaser.
- Monthly goal setup is manual the first time. Later months show a user-confirmed suggestion based on the median net savings of the latest three prior months with recorded income/expense activity, rounded down to RM 10. If the median does not yield a positive suggestion, the user enters a target manually.
- Monthly progress uses the existing `totals()` function, matching the Statistics page: recorded income minus net expenses/refunds. Transfers and Pending card purchases are excluded. Transaction edits cause the progress to be recalculated.
- One daily quest is selected randomly once per local date and saved, so reopening the app does not reroll it. Consecutive assigned days do not repeat the same quest. Missed tasks expire without penalty; completion is user-confirmed and never writes a transaction.
- Mission settings and daily history are stored under `pocketLedgerMissions`. JSON export, import, pre-restore safety backup, read-back verification, rollback, and reset include the new data. Older backups without `missions` remain valid and restore with empty quest data.
- Bumped the service-worker cache ID to Phase 4.2 so the updated app shell can be fetched.
- JavaScript syntax check passed. Isolated quest checks passed for monthly median/rounding, manual fallback, transfer/Pending exclusions, target persistence, daily persistence, no consecutive repeats, expiry history, and schema validation.
- Static checks found no duplicate IDs and retained all ten page routes, including the new Missions page. A live browser/mobile visual acceptance check remains outstanding.

No GitHub deployment was performed.
## 9. Phase 4.3 — Pixel HUD and virtual reserve

- Dashboard HUD maps net assets to EXP/level, remaining monthly budget to Shield, and the virtual savings reserve to HP. Level uses RM 1,000 bands and can decrease; the highest reached level is retained as a record tag.
- Monthly budget overruns draw down HP one-for-one after Shield reaches zero. The reserve is a virtual earmark of existing assets. Setup and top-ups do not create transactions or change net assets.
- The monthly savings target caps the HP meter. A user-selected 15% or 20% threshold controls the WEAKENED tag; the default is 20%.
- Dashboard privacy masks the HUD values, tags and fill meters. New HUD settings and reserve data are included in export, import, safety backup, rollback, and reset paths.

### Phase 4.3 verification

- `node --check` passed for the app's inline JavaScript.
- Isolated checks passed for savings target median/rounding and fallback; Shield-first reserve depletion; HP thresholds; level demotion and retained record level; daily assignment persistence/non-repeat/expiry; HUD schema validation; and legacy backup normalization.
- Static review confirmed unique IDs, retained page routes and credit-card controls, and mission data in export/import/rollback/reset paths. Release archive contents were inspected.
- No GitHub deployment was made. Browser/mobile rendering and interactive device acceptance are not claimed; the app was not exercised in a live mobile browser in this environment.
## 10. Phase 4.4 — Guild landing page

- Added a Guild page before Overview in the app markup and navigation. It is active by default on launch.
- Moved the HUD, quest teaser, and recent transaction list out of Overview and into Guild. Renamed the list heading to Battle Log; its link opens the existing full Records page.
- Added independent HUD privacy control and kept the existing Dashboard amount privacy control scoped to Overview. The app clears both privacy states when switching away or returning from the background.
- JavaScript syntax and static DOM/navigation checks passed. Financial and mission logic was not changed. No GitHub deployment was performed; live phone acceptance remains outstanding.
## 11. Phase 4.5 — Character, Accounts and Battle

- Removed the Overview page and moved its unique net worth, monthly income/expense, credit summary and due-statement modules into Accounts. They follow the existing Accounts privacy toggle.
- Renamed Guild to Character, set it as the default page, and removed its recent transaction list. Character retains the HUD and quest teaser.
- Renamed Records navigation to Battle and its page heading to Battle Log; underlying transaction filtering and actions remain unchanged.
- Removed the HUD hide control and RM prefixes. EXP, HP and Shield display only their numeric progress values.
- JavaScript syntax and static route, page-order, element-presence, and stale-reference checks passed. No GitHub deployment was performed. Live mobile/browser acceptance remains outstanding.
### Phase 4.5 post-review correction

A packaging review found that the first Phase 4.5 candidate omitted shared transaction and account rendering functions, which stopped the app during startup. The functions were restored from the reviewed Phase 4.4 baseline, while retaining the new page structure. The corrected inline script passes `node --check`; static checks confirm the shared render functions exist and every page has a matching route. The replacement archive below contains this corrected build.
## V1.8 Phase 1A — Financial Engine Audit candidate (2026-12-29)

Owner decisions: Safe Day A; Monthly Settlement A; EXP A.

Implemented in the candidate:
- Added as-of-date-aware balance and transaction-total APIs (`bal`, `totalAssets`, `totalCardLiabilities`, `netAssets`, `getTransactionTotals`, `getPeriodTotals`, `getAccountBalances`, `getNetAssets`).
- Current-month Reserve HP now uses only financial activity through local `today()`; future-dated transactions no longer reduce current HP.
- Safe Day ignores Pending expenses; Campfire shows a separate Pending purchase warning.
- Added `PHASE1A-FINANCIAL-ENGINE-AUDIT.md` and `phase1a-tests.js`.

Validation:
- Inline JavaScript syntax check passed.
- Eight isolated calculation assertions passed against extracted functions from the candidate HTML.
- Browser/mobile acceptance, full statement-allocation matrix and backup/restore regression remain outstanding.

Known limitation: no explicit fixed-vs-discretionary transaction field exists. The candidate conservatively treats every Posted expense as discretionary for Safe Day until that classification is designed. This is documented and must not be silently relaxed.

No GitHub deployment or live-data modification was performed. V1.7 Phase 4.30 remains the rollback baseline.

---

# V1.8 Phase 1B/1C Addendum (2026-12-29)

- Fixed post-statement repayment attribution to respect exact statement allocations and avoid duplicate credit against older carried statements.
- Added strict ISO calendar date validation and credit-card statement/payment allocation integrity checks to backup validation.
- Added immutable monthly settlement snapshots and amended revisions in the existing mission-data backup path.
- Added historical HP replay for settlement opening/closing balances.
- Regression evidence: Phase 1A 8/8; Phase 1B/1C 31/31; combined 39/39.
- No deployment or live user-data migration performed. Browser/device acceptance remains outstanding.
- See `PHASE1B-1C-REGRESSION-AND-FIX-REPORT.md` for detailed cases and limitations.
