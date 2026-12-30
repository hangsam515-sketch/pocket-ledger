# Weekly Boss Hunt — Phase 2 Design Notes

Status: design proposal / unresolved items. Do not treat unresolved values as owner-approved.

## Implemented in this candidate

1. Account-aware attack presentation: Cash, Bank, E-Wallet = physical weapon presentation; Credit Card = magic presentation with identical damage; Campfire = ranged presentation.
2. Read-only weekly hunt history and badge-status display.
3. Badge labels distinguish Not earned, Earned, Revoked / awaiting re-defeat and Re-earned.
4. Archived recovery remains historical only and does not reopen an old weekly battle or affect the current boss.

## Monthly budget defence: unresolved contradiction

Owner's examples and verbal direction need one final mathematical definition:
- Numerical example: when 20% of the monthly budget remains, a 100-base hit deals 80 damage (20% defence).
- Verbal direction: as the budget becomes lower / more depleted, the monster should become tougher.

These can imply opposite curves depending on whether “lower budget” means a smaller configured budget or less remaining budget. No curve is implemented. Candidate remains neutral defence until a complete table/formula is approved.

## Blacksmith and Temple — safe proposal for next design round

- Refund to Cash / Bank / E-Wallet may open a Blacksmith repair interaction for the corresponding physical-weapon presentation.
- Refund to Credit Card may open a Temple mana-restoration interaction for the magic presentation.
- Refund must not change original Battle damage or Monster HP.
- No repair/mana amount, durability, resource cost, cooldown, or reward is defined yet.
- Avoid linking facility value directly to refund amount or encouraging purchases/returns. Any resource must be non-monetary, cosmetic or progression-only and must not affect real account balances, debt, credit limit, financial reports, or battle damage in a way that rewards borrowing or spending.
- Existing app's supported refund pathways must be mapped before implementation. Do not classify an ordinary income record as a refund without an explicit, accounting-correct refund model and source link.

## Finance skill attacks — safe proposal

The existing Skill Bar currently saves quick expense templates. It must not be silently repurposed as finance-management skills.

A separate finance-skill action should require a meaningful completion condition, such as:
- Inspect: open and review current budget / posted vs pending category breakdown.
- Guard: review or save a budget plan through the existing budget workflow; no automatic budget write.
- Plan: review upcoming recurring items or card statement due dates.
- Reconcile: complete a genuine account balance check using the existing reconciliation/correction workflow, without treating a correction itself as an attack transaction.
- Learn: complete a short finance knowledge prompt.

Page opens and repeated taps alone must not generate attacks. Each qualifying skill should be idempotent per defined period and share the same daily first-strike state and 300 base-damage cap. Skill-specific damage values and eligibility windows are not yet approved.

## Required tests before implementation

- Refund to each account type maps to the correct facility without altering financial calculations.
- Refund does not change original battle event damage or boss HP.
- Facility interaction cannot create income, expense, transfer, debt, credit limit or balance changes.
- Repeated refund import / event replay cannot duplicate repair or mana resources.
- Skills cannot be repeated by reopening the same page or tapping repeatedly.
- Skills and transaction attacks share the daily first-strike and damage-cap state.
- Archived badge updates do not reopen old battles or change the current boss.
