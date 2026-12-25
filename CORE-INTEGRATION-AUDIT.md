# Pocket Ledger V1.7 Core Integration Audit & Repair

**Build:** V1.7 Phase 3.0.1  
**Compared:** V1.6 baseline ZIP, V1.7 Phase 2.2.1, V1.7 Phase 3.0  
**Purpose:** Restore integration between the original transaction system and the credit-card subsystem before continuing Phase 3.

## Findings

1. Phase 3.0 `refreshAccountOptions()` excluded every `creditCard` account from all transaction selectors. This prevented the core Expense form from creating card purchases, while the balance engine, statement generator and refund module expected those transactions.
2. Pending transaction support existed only partially in the balance/statement logic. The general transaction form had no Pending/Posted control, and available credit read an account property instead of calculating pending purchases from transactions.
3. Monthly refund accounting was inconsistent: refunds were excluded from income, but monthly totals did not reduce expense in the actual refund month. Category/budget calculations also only netted refunds against the original purchase month.
4. The account filter also excluded credit cards, making card purchases impossible to filter even if such transactions existed.

## Repairs in 3.0.1

- Expense account selector includes all account types, including Credit Card.
- Income and ordinary Transfer selectors exclude Credit Card.
- Ordinary transfers remain asset-account-to-asset-account; credit-card payments and credit-balance refunds remain on their dedicated workflows.
- Transaction account filter includes all accounts.
- Added a Pending/Posted control for credit-card Expense transactions. Existing transactions without a status remain Posted by compatibility convention.
- Pending card purchases do not affect posted liability, expense, budget or statements; they reduce available credit. Editing the same transaction to Posted preserves its transaction ID and posts it once.
- Monthly totals, category analysis and budgets now record refunds in the actual refund month, offsetting the original expense category and never treating refunds as income.
- Backup validation checks transaction status, credit-card account roles, and linked posted card-purchase refund sources.
- Updated the Service Worker cache name to force the repaired app shell to be fetched.
- No Local Storage keys were removed or renamed; no destructive migration or data reset was introduced.

## Checks performed

- JavaScript syntax check: passed.
- HTML parser check: passed; no duplicate element IDs found.
- ZIP integrity check: passed.
- Logic tests: Expense selector includes cards; Income/Transfer exclude cards; account filter includes cards; Pending is excluded from posted balance/expense and deducted from available credit; refund offsets expense in the actual refund month and is not income.
- Backup validation tests: valid Pending/Posted card purchases and linked refunds accepted; direct card income and unlinked card transfers rejected.

**Not claimed:** real-device/mobile browser acceptance. The owner must deploy and verify the UI on the live GitHub Pages PWA. Existing local data must not be cleared.
