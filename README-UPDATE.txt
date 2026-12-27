Pocket Ledger V1.7 Phase 4.2 — Pixel Quests

This package adds a pixel-arcade interface and local-first savings quests.

- Monthly savings progress uses the app's existing monthly income minus expense totals. Transfers are excluded; pending credit-card purchases are not counted. The displayed progress follows the selected transaction dates and recalculates after edits.
- Set the first monthly target and reward manually. In later months, the app proposes a target from the median net savings of the latest three completed months containing income or expense records, rounded down to RM 10. The user must confirm or edit the suggestion. If no positive suggestion can be formed, enter a target manually.
- One optional daily quest is randomly chosen per local calendar day and stays the same that day. It does not repeat on consecutive assigned days. Missed tasks expire without penalties or lost progress. Completion is self-confirmed and has no effect on money records.
- Quest settings/history are stored in this browser and included in JSON export, import, pre-restore backup, and rollback. Older backups without quest data remain accepted; restoring one resets quest history to empty.
- No bank connection, automatic money movement, spending restriction, or cloud sync is added.

Deployment remains the owner's decision. Before any deployment, export a fresh JSON backup. Do not clear Local Storage to install this update.
See DEVELOPMENT-DECISIONS.md and PHASE4-TECHNICAL-AND-TEST-REPORT.md for the design and validation details.