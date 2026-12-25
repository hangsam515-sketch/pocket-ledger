Pocket Ledger V1.7 Phase 3.0.1 – Core Transaction Integration Fix

Deploy all files in this folder to the GitHub Pages repository root, replacing matching files.

Important: Do NOT clear browser Local Storage. Existing V1.7 account, transaction, statement, payment, adjustment, balance-refund and budget data are retained in place. Export a fresh JSON backup before deployment.

Changes in 3.0.1:
- Credit Card accounts are selectable for Expense transactions.
- Credit Card accounts remain excluded from Income and ordinary Transfer selectors.
- Ordinary Transfer remains asset-account to asset-account only; dedicated payment/refund flows handle card transfers.
- Added Pending / Posted status for credit-card purchases. Pending purchases do not affect posted liability, expense, budget or statements, but reduce available credit. Editing the same transaction to Posted updates the existing record.
- Monthly reports and budgets now recognize refunds in the actual refund month and offset the original expense category, without treating refunds as income.
- Transaction filter includes all account types.
- Backup validation checks credit-card transaction roles and refund source relationships.
- Service worker cache version updated.

Existing records without a status field are treated as Posted. No Local Storage migration or destructive reset is performed.
