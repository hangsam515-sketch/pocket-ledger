Pocket Ledger V1.7 Phase 4.5 — Character and Battle Pages

This package adds a pixel-arcade interface and local-first savings quests.

- Monthly savings progress uses the app's existing monthly income minus expense totals. Transfers are excluded; pending credit-card purchases are not counted. The displayed progress follows the selected transaction dates and recalculates after edits.
- Set the first monthly target and reward manually. In later months, the app proposes a target from the median net savings of the latest three completed months containing income or expense records, rounded down to RM 10. The user must confirm or edit the suggestion. If no positive suggestion can be formed, enter a target manually.
- One optional daily quest is randomly chosen per local calendar day and stays the same that day. It does not repeat on consecutive assigned days. Missed tasks expire without penalties or lost progress. Completion is self-confirmed and has no effect on money records.
- Quest settings/history are stored in this browser and included in JSON export, import, pre-restore backup, and rollback. Older backups without quest data remain accepted; restoring one resets quest history to empty.
- No bank connection, automatic money movement, spending restriction, or cloud sync is added.

Deployment remains the owner's decision. Before any deployment, export a fresh JSON backup. Do not clear Local Storage to install this update.
See DEVELOPMENT-DECISIONS.md and PHASE4-TECHNICAL-AND-TEST-REPORT.md for the design and validation details.
Phase 4.3 also adds a three-meter character HUD: net assets as EXP/level, remaining budget as Shield, and the virtual marked savings reserve as HP. HP target uses the current monthly savings goal. Budget overruns deduct from the reserve; manual replenishments only reclassify existing net assets and never create a transfer. Level can fall with current net assets; RECORD LV keeps the highest level. WEAKENED appears below the configured 15% or 20% HP threshold.

Phase 4.4 separates the character HUD, quest board and recent transactions from Overview into a new Guild page. Guild is the first page when the app opens. Recent Transactions is labeled Battle Log, with a link to the full transaction list. The HUD has its own privacy toggle.

Phase 4.5 removes Overview. Its net worth, monthly income and expenses, credit-card totals, and upcoming due statements now appear on Accounts and use the Accounts privacy toggle. Guild is renamed Character; its HUD shows numeric values without RM labels and has no separate hide control. Recent transactions were removed from Character. The navigation label is Battle and the full page title is Battle Log.

Phase 4.6: separate HP maximum, HP never below 0, healing only after the monthly savings quest is met (capped by net savings), EXP shows net assets / next level, local-date fix.

Phase 4.7: month-end settlement, budget carry-over, HP capped at net assets, each level spans RM 1,000.
Accounts page: assets, card liabilities, net assets and this month's income/expense are one summary card.
Accounts page: removed the duplicate credit-card totals (still on the Credit Cards page).

Phase 4.8: English interface, dungeon-stone pixel theme, built-in 5x7 pixel font and pixel icons. Stored data keys (including category values) are unchanged.

Phase 4.9: Bag/Gear tabs with new icons, Gold and Equipped Relics page titles, RPG wording in the add-transaction form.

Phase 4.10 - battle-style wording across the whole app (display text only; stored data unchanged).

Phase 4.11 - expense categories shown as enemies (two-line names) and pixel-style option picker. Stored data unchanged.

Phase 4.12 - income categories named as loot; new pixel icon for every expense and income category.

Phase 4.13 - new pixel app icon (upload the icons folder too; old icon-192/512 can be deleted) and hero avatar with upload in Game menu.

Phase 4.14 - raid scroll status follows later repayments/salvage; older unpaid scrolls show Carried over; due date can fall in the same month; Raid scrolls page reordered.

Phase 4.15 - total shield is the sum of enemy shields (older months keep their saved total until re-forged); battle messages in Battle log.

Phase 4.16 - battle message shown above the amount; help buttons on the Raid scrolls page.

Phase 4.17 - card repayment help button beside its heading; Raid scrolls explanations in plain financial terms.

Phase 4.18 - Campfire zero-spend check-in: streak, safe days, titles, trophies, Safe Passage entries. No EXP/HP rewards.

Phase 4.19 - Skill bar: up to four one-tap expenses on the Hero page.

Phase 4.20 - Scout report: read-only daily summary at the top of the Hero page.

Phase 4.21 - Bestiary: read-only page with one profile per expense enemy, opened from the Hero page.

Phase 4.22 - Bestiary moved below Trophies; battle action button shows crossed swords.

Phase 4.23 - Card tools moved into Gear (status, Repair, History, Fix a problem); Raid scrolls page removed; plain finance wording. Calculations unchanged.

Phase 4.24 - Reconcile a storage in Bag (balance-only correction, undo latest); backup reminder in the Scout report after 7 days.

Phase 4.25 - Reconcile renamed Recount; English / Traditional Chinese switch in Camp menu (display only).

Phase 4.26 - Buttons no longer stay white after a tap (removed leftover light hover styles).

Phase 4.27 - Daily quests (Guild, Alchemist, Blacksmith), repayment bounty, renown and selectable titles. Replaces the old single daily quest.

Phase 4.28: Quests has its own tab; reserve, food limit and HUD settings moved to Game menu; Repair due list removed from Bag; red dots on Gear (repair due within 7 days or overdue) and Quests (results to claim).

Phase 4.29: Reserve, food limit and HUD settings sit between Hero avatar and Save data in Game menu.

Phase 4.30: Optional 6-digit screen lock (Game menu). Relocks after 5 minutes away or when the app is closed; a reload does not ask again. Recovery code for a forgotten passcode. Screen only: data and save files are not encrypted.
