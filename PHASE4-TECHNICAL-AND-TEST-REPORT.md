# Pocket Ledger V1.7 Phase 4.0 – Recurring Transactions

**Build status:** Implementation candidate; awaiting owner device acceptance.  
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
