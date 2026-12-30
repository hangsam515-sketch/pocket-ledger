Pocket Ledger V1.8 — Phase 2A Candidate

This is an independent development candidate based on V1.8 Phase 1C.

New in Phase 2A:
- Separate Earned RPG XP and RPG Rank.
- Adventurer starting class.
- Idempotent XP ledger.
- Daily Quest XP (10 per verified cleared quest instance).
- Monthly Quest XP (100 after a claimed monthly reward).
- XP history panel on the Character page.
- RPG data included in existing mission backup/restore data.
- Legacy data migration and RPG backup validation.
- Updated Service Worker cache version.

Important:
- Financial Level and Record Level retain their existing meanings.
- XP is not money and does not change financial records or balances.
- Pre-activation historical quests are not awarded retroactive XP.
- No GitHub deployment has been performed.
- Live mobile/PWA and real-data backup/restore testing remain pending.

Test commands (Node.js):
  node phase1a-tests.js
  node phase1b1c-tests.js
  node phase2a-tests.js

See PHASE2A-RPG-PROGRESSION-REPORT.md for details.
