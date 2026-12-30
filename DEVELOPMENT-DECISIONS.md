# Pocket Ledger V1.7 Phase 4.3 — Development Decisions and Regression Guard

**Purpose:** Keep future interface work from accidentally changing the accepted accounting behavior or breaking existing entry points. Read this note before editing the app.

**Current artifact:** `index.html` in this package. Phase 4.3 adds the pixel HUD, virtual reserve, and opt-in savings quests while retaining existing accounting rules.

## Current UI decisions

### Dashboard privacy

- Dashboard summary figures, dashboard account balances, and the dashboard credit summary use the Dashboard privacy toggle and start hidden.
- Amounts in **Recent Transactions** and **Upcoming Due Statements** remain visible.
- **My Accounts** has an independent privacy toggle for account totals and account/card amounts.
- The **Credit Cards** page has its own independent privacy toggle.
- Privacy visibility is temporary and resets when leaving the corresponding page or when the app goes into the background.

### Credit-card statement actions

Five existing forms are presented as native expandable cards so the page is easier to scan. The forms open when their summary card is clicked:

| UI action | Existing form ID | Existing behavior owner |
| --- | --- | --- |
| Credit card repayment | `cardPaymentForm` | Existing repayment submit handler |
| Credit card purchase refund | `cardRefundForm` | Existing refund submit handler |
| Credit card fee | `cardFeeForm` | Existing fee submit handler |
| Credit Balance return to bank | `balanceRefundForm` | Existing balance-refund submit handler |
| Credit card balance adjustment | `cardAdjustmentForm` | Existing adjustment submit handler |

The disclosure changes presentation only. Each original form body, required field, input ID, preview, validation, confirmation, storage path, and submit handler must remain intact.

### Bottom navigation

Four frequent destinations remain visible: **Dashboard**, **Accounts**, **Credit Cards**, and **Records**. The **More** popover contains the remaining destinations: **Statements**, **Statistics**, **Budgets**, **Recurring**, and **Settings**.

All nine existing page IDs remain the navigation destinations. Existing page buttons continue to call `showPage(...)`; the More menu uses native HTML popover behavior to dismiss after a destination is selected.

## Non-negotiable behavior boundaries

- Presentation-only requests may change HTML layout and CSS. Do not change JavaScript or accounting logic unless the owner explicitly changes that scope.
- Do not rename or remove page IDs, form IDs, input IDs, `data-page` values, or existing submit/change handlers. Existing JavaScript finds these elements by ID and depends on them.
- Keep each credit-card form and its controls together under its disclosure. Do not introduce nested forms or move controls to a different form.
- Keep the original nine destinations reachable, including from the More menu. Do not hide a destination without providing a working route to it.
- Do not alter Local Storage keys, backup format, transaction models, posting rules, account/card calculations, or credit-card history.
- Do not clear or migrate user data as part of a visual update.
- Do not deploy or publish to GitHub unless the owner explicitly asks.

## Checks required for future UI-only changes

1. Run `node --check` on the inline JavaScript.
2. Compare the inline JavaScript before and after; it should be identical for a UI-only task.
3. Confirm each of the five form bodies and IDs are unchanged and remain inside one disclosure each.
4. Check for duplicate HTML IDs and balanced disclosure tags.
5. Confirm all nine `data-page` destinations remain present and reachable.
6. Review the UI at phone width and a wider viewport when browser access is available. Test opening and closing each card and opening More, choosing each item, and returning to a primary tab.
7. Verify the ZIP contains `index.html`, `service-worker.js`, `manifest.json`, icons, this note, and the release report.

## Phase 4.1 UI-only validation record (historical)

- Inline JavaScript matches the pre-update version and passes `node --check`.
- All five form bodies match the pre-update version.
- No duplicate HTML IDs were found; disclosure tags are balanced.
- All nine original page destinations are retained.
- ZIP contents were verified.
- A live browser rendering and phone interaction check was not completed because the available browser tool blocked local-file preview. Treat the visual interaction as pending device acceptance.
- No GitHub deployment was made.

## Files in the release package

- `index.html` — app interface and existing app logic.
- `service-worker.js`, `manifest.json`, `icons/` — existing offline/install support.
- `README-UPDATE.txt` — release notes.
- `PHASE4-TECHNICAL-AND-TEST-REPORT.md` — technical scope and test notes.
- `DEVELOPMENT-DECISIONS.md` — this continuity and regression note.

## Phase 4.2 pixel quests

- The monthly quest uses the same 	otals() calculation as the financial report: recorded income minus expenses, with transfers excluded and Pending card purchases excluded. The goal and reward are user-entered for the first month.
- For later months, the app proposes the median net savings from the latest three prior months that contain recorded income or expense activity, rounded down to RM 10. The user must confirm or edit the proposal. If the result is not positive, the app requests a manual target.
- The daily quest is randomly selected once per local date, persisted so refreshes do not reroll it, and avoids repeating the prior assigned quest. A missed daily quest expires without a penalty. Completion is self-confirmed and does not create or alter a transaction.
- Quest data is stored under pocketLedgerMissions, exported/imported with JSON backups, read-back verified on restore, and included in pre-restore rollback. Legacy backups without the field load with empty quest history.
- The service-worker cache identifier is versioned for the new UI and mission code.

### Phase 4.2 verification

- JavaScript syntax and isolated quest logic checks passed for median target, manual fallback, same-day persistence, no consecutive repeat, expiry history, and mission schema validation.
- No live phone/browser acceptance has been performed.

## Phase 4.3 — HUD, reserve and status

- EXP and current level use current net assets. Each level spans RM 1,000; level may fall when net assets fall. `RECORD LV` stores the highest level reached.
- Shield is the remaining current-month budget. The app’s posted expense/refund totals determine shield use; amounts over budget reduce HP one-for-one.
- HP is a virtual earmark of existing tracked assets. The owner sets the initial reserve and can manually add more from unmarked net assets. It is not a separate account or transaction, is not added to net assets, and cannot cause a transfer.
- HP is capped for display at the monthly savings target. If the reserve is depleted, further budget overrun is shown as an amount beyond reserve.
- `WEAKENED` appears when HP is below the owner-selected 15% or 20% threshold (default 20%). Dashboard privacy hides the HUD amounts, tags, and fill levels.
- Mission/HUD data remains local and travels with JSON export/import, pre-restore backup, read-back verification, rollback, and reset. Legacy backups remain supported.
- Phase 4.3 verification: inline JavaScript syntax, static IDs/routes/required controls, isolated mission and HUD rules, and release ZIP contents. No GitHub deployment was made. Live mobile/browser acceptance remains outstanding.
## Phase 4.4 — Guild landing page

- The new Guild page is the first page and the default page on launch. It contains the character HUD, quest teaser/board link, and the five most recent transactions under the Battle Log heading.
- Overview now contains its financial summary and no longer duplicates the HUD, quest teaser, or recent transaction list.
- The Guild HUD has its own privacy toggle. It masks level, status tags, amounts, and bar fill; leaving the Guild page or hiding the app clears the visible state.
- Full transaction details remain on the existing Records page, reachable from Battle Log.
- No transaction, budget, mission, backup, or account calculation was changed.
## Phase 4.5 — Character, Accounts and Battle

- Removed Overview. Its net worth, monthly income/expenses, credit-card totals and upcoming due statements moved to Accounts. The Accounts privacy toggle masks these figures and due statement amounts.
- Renamed Guild to Character and made it the default page. Character contains the HUD and quest teaser only; the recent transaction list and its click handler were removed.
- Renamed the navigation item for Records to Battle and its page title to Battle Log. Existing filters and full transaction actions remain in place.
- Removed the Character HUD privacy control. EXP, HP and Shield labels show numeric progress only, without RM. Existing level and HP calculation rules remain unchanged.
- Phase 4.5 checks passed for inline JavaScript syntax, page routes/order, moved account elements, absence of stale Overview references, and unit-free HUD labels.
## Phase 4.6 — EXP, Shield, HP and healing rules (owner-requested logic change)

- EXP label is net assets / next level threshold (LV.n threshold = n × RM 1,000). The bar shows progress inside the current level.
- HP has its own owner-set maximum (`hud.reserve.maxHp`), independent of the monthly savings target. Existing reserves are asked to set it once.
- HP floors at 0; overspend beyond it is not carried as debt. HP is replayed month by month from budgets and transactions.
- Healing unlocks only when this month's net savings >= this month's target. Available = min(net savings − already healed this month, max HP − HP). Healing adds no transaction. Heals already confirmed are not revoked by later edits.
- Each heal stores `overAtHeal` and `maxAtHeal` so replay keeps the order of damage and healing.
- `today()` now uses the device's local date instead of UTC.

## Phase 4.7 — settlement, budget carry-over, asset ceiling, level curve

- Rewards and healing are claimed for the previous month, from the 1st to the last day of the current month, then expire. Healing uses that month's net savings.
- A month without its own total budget inherits the latest earlier one.
- HP <= net assets, replayed at the end of each ledger day from `reserve.startDate`. Later income does not restore it; correcting the transaction that caused it does.
- LV.n covers net assets (n-1) x 1,000 to n x 1,000 - 1.

## V1.8 Owner decisions — 2026-12-29

1. **Safe Day: Option A.** Pending card purchases do not invalidate Safe Day; Posted discretionary expenses do. Pending purchases must be shown as a separate warning. The current schema does not distinguish fixed bills from discretionary expenses, so Phase 1A conservatively counts all Posted expenses until an explicit classification is designed.
2. **Monthly Settlement: Option A.** Preserve the original settlement snapshot and create an amended settlement when later edits materially change the period. Never silently overwrite a previously claimed result. Snapshot implementation is scheduled after Phase 1A.
3. **EXP: Option A.** Preserve Net Assets-derived Level as a financial milestone. Add separate earned Quest/Achievement XP; XP must never alter Net Assets or create financial transactions.

## V1.8 Phase 1A implementation note

- Added an as-of-date-aware Financial Calculation Layer to the candidate `index.html`.
- Corrected current-month Reserve HP replay so future-dated expenses do not damage today's HP.
- Updated Safe Day to ignore Pending expenses, use one Posted-expense predicate for counts/titles/trophies, and show a Pending warning in Campfire.
- Original V1.7 Phase 4.30 ZIP remains the rollback baseline. No deployment or live Local Storage changes were made.

## V1.8 Phase 1A–1C owner decisions and implementation addendum

**Owner-confirmed decisions (2026-12-29):**
- Safe Day = A: Pending expense activity does not break a Safe Day; Posted expense activity does. Pending activity is shown separately.
- Monthly Settlement = A: preserve the original settlement snapshot; subsequent qualifying source-data changes create a new amended revision. Never overwrite the original.
- EXP = A: retain the existing Net Assets-derived financial Level and add Quest/Achievement XP as a separate future RPG metric. XP must not change financial balances.

**Phase 1B/1C implementation notes:**
- Statement repayment credit is attributed to the exact saved statement allocation. It is not repeated against older carried statements.
- Legacy repayments without an allocation are assigned only to the latest statement closed on the repayment date.
- Backup validation checks statement periods, payment allocations, unique repayment transaction links and strict calendar dates.
- Monthly settlement records are stored in `missionData.settlements`, included in JSON backup/restore and pre-restore rollback, and normalized to an empty list for legacy backups.
- Original settlement snapshots are created on the first Quest render after month rollover. Later source changes are surfaced for explicit amended settlement creation.
- The HP reserve ledger supports historical as-of-date replay for month-end snapshots.

**Candidate status:** Phase 1B/1C regression suite passed (31/31); Phase 1A suite passed (8/8). No GitHub deployment or live-data migration has been performed. Browser/device acceptance remains outstanding. V1.7 Phase 4.30 remains the rollback baseline.

## V1.8 Weekly Boss Hunt foundation — owner decisions and implementation note

Owner-confirmed design decisions:
- Weekly boss runs Monday 00:00 through Sunday 23:59 (Malaysia local time); each boss starts at 1,000 HP.
- Daily first effective attack is 100 base damage; later attacks are 40 base damage; daily base damage cap is 300.
- Cash, Bank and E-Wallet are physical-weapon presentation; credit card is magic presentation with the same damage.
- Campfire check-in and future qualifying finance-management skills share the same daily first-strike state and daily cap.
- Only Posted expenses trigger transaction attacks. Pending expenses do not; posting later triggers once.
- Deleting a linked transaction restores its recorded actual damage. Editing its amount does not change the original damage. Deletion does not reset daily first strike or daily damage usage.
- Deleting a transaction after Victory revives the current-week boss; the player must defeat it again.
- If an old-week transaction is deleted after a new boss has appeared, only the archived boss history and badge state are updated; the old battle is not reopened and the current boss is unaffected.
- Refunds do not change original attack damage or monster HP. Proposed flavor: Blacksmith repair for refunds returned to Cash/Bank/E-Wallet, Temple mana restoration for refunds returned to credit card. Facility mechanics remain to be specified.
- Week ends with Failed if boss HP remains above zero; early Victory immediately ends the hunt and waits for the next weekly boss.
- No monthly budget means neutral defence.

Implementation status in this candidate:
- Weekly Boss state, base damage engine, Posted-expense integration, today's Campfire attack, transaction deletion recovery, and weekly rollover persistence are implemented.
- Monthly budget defence curve is not yet implemented because the complete formula is not approved; neutral defence is used explicitly in this candidate.
- Blacksmith/Temple, further finance-management skill attacks, final badge/archive UI, and browser/mobile acceptance remain pending.
- Candidate remains undeployed; no live data migration was performed.

## Weekly Boss Hunt — Phase 2 presentation and archive update

- Added account-aware attack presentation: Cash, Bank and E-Wallet show physical weapon icons; Credit Card shows magic; Campfire shows ranged attack; finance-skill event type has a dedicated skill presentation slot. Damage values remain unchanged.
- Added explicit badge status labels (Not earned, Earned, Revoked / awaiting re-defeat, Re-earned).
- Added an archived weekly hunt history panel showing week range, final boss status, remaining HP and badge status. The panel is read-only and does not alter battle or financial state.
- Kept the monthly budget defence formula neutral and visibly marked as pending owner approval. No inferred formula was implemented.
- Blacksmith / Temple mechanics remain a design item only. Refunds continue to leave original Battle damage and boss HP unchanged. No repair resource, mana resource, durability or magic cost has been introduced.
- Updated service-worker cache version to avoid serving the previous candidate's cached UI.
- Regression tests: Phase 1A 8/8; Phase 1B/1C 31/31; Weekly Boss isolated tests 17/17. JavaScript syntax and static ID checks passed. Browser/mobile acceptance remains outstanding.


## Candidate 4 — Weekly Boss collection and codex (2026-12-30)
- Badge collection is derived from current/history records with badgeStatus earned or re-earned. One monster occupies one collection slot regardless of repeat victories.
- Weekly Monster Codex discovery is based on encountering a monster in a weekly record; failed hunts reveal the monster but do not award its badge.
- No separate badge ledger is created; no finance or transaction data is modified.
- Custom artwork remains deferred; current icons are emoji placeholders.

## Candidate 5 — Accessibility presentation pass (2026-12-30)

- Weekly Boss HP now exposes progress-bar semantics and accessible current/max HP values.
- Badge collection summary uses a polite live region.
- Badge and codex slots expose descriptive accessible labels; decorative icons are hidden from assistive technology.
- No financial, transaction, combat damage, badge eligibility, or persistence rules changed.
- Validation: Phase 1A 8/8; Phase 1B/1C 31/31; Weekly Boss 26/26; inline JavaScript syntax and manifest JSON passed.


### Candidate 6 — Battle Experience visual layer
- Visual-only feedback: hit shake, credit-card magic pulse, Campfire ranged flash, attack-log entrance, victory glow.
- Reduced-motion preferences disable animations.
- Existing financial engine and Weekly Boss damage rules remain unchanged.
- Browser/mobile acceptance remains required before deployment.

## Candidate 7 — Victory summary presentation (2026-12-30)

- Added a dedicated victory settlement panel with total active damage, active attack count, base damage, and badge status.
- Reversed attacks are excluded from the displayed totals and their count is disclosed.
- The panel is derived from existing Weekly Boss events and creates no new ledger, reward record, or financial write.
- No combat formula or accounting rule was changed.
- Automated validation: Phase 1A 8/8; Phase 1B/1C 31/31; Weekly Boss functional 26/26; visual checks 5/5; victory summary checks 4/4; inline JS syntax 4/4; manifest JSON passed.
- Browser/mobile acceptance and deployment are still pending.

## Candidate 8 — Mobile layout and Battle Log accessibility (2026-12-30)

- Added responsive rules at 420px and 340px for Weekly Boss, Victory Summary, Hunt History and collection layouts.
- Added labelled list semantics and per-event accessible descriptions to the daily attack log.
- Preserved reduced-motion behavior.
- No financial, transaction, boss damage, badge, or reward rules changed.
- Automated validation: Phase 1A 8/8; Phase 1B/1C 31/31; Weekly Boss 26/26; visual 5/5; victory summary 4/4; Candidate 8 responsive/accessibility 6/6; JavaScript syntax and manifest JSON passed.
- Browser/device acceptance and deployment remain pending.


## Candidate 11 — History Search and Detail
- Owner requested continued development; Candidate 11 adds presentation-only history search and outcome filtering.
- All archived records are rendered instead of limiting the view to the latest eight.
- Attack details are expandable and clearly label reversed events.
- No finance, transaction or migration logic changed.

## Candidate 12 — Phase 3.5 Codex, Badge Detail and Integrity
- Added expandable detail cards for Monster Codex and Badge Collection.
- Added original short lore, role descriptors and finance-awareness field notes for the ten existing roster entries; undiscovered monsters remain undisclosed in the Codex.
- Badge detail shows first earned week, latest victory week and total victories, derived from existing records.
- Added a read-only structural integrity check for weekly boss/event IDs, dates, HP ranges, allowed statuses, non-negative damage, duplicate active transaction attacks, and victory/badge consistency.
- No automatic repair or persistent data mutation occurs during the integrity check.
- No financial engine, transaction schema, combat damage, or badge eligibility rules changed.
- Tests: Phase 1A 8/8; Phase 1B/1C 31/31; Weekly Boss 26/26; visual 5/5; victory 4/4; archive 6/6; source/badge 9/9; history 9/9; Phase 3.5 13/13; inline JS syntax and manifest passed.

## Candidate 13 — Phase 3.6 Codex Search and Badge Collection Polish
- Added static field categories to the ten existing Weekly Boss roster entries.
- Added Monster Codex search across revealed entry details, plus category and discovery filters.
- Unrevealed monster lore remains concealed and is not included in searchable metadata until the monster has been encountered.
- Added Badge Collection search, earned/locked filters, and accessible collection completion progress.
- Filter state is transient and does not persist. Badge completion is derived from existing records.
- No finance, transaction, combat damage, badge eligibility, or storage schema changes.
- Updated service worker cache identifier to candidate-13.

## Candidate 14 — Phase 3.7
- Added a derived Collection Field Report: encountered monsters, unique earned badges, total victories, and category-level encounter/badge progress.
- Added a direct link from the report to Monster Codex.
- Added stable roster-key metadata to Codex entries.
- All values are derived from existing Weekly Boss history; no new persistent data or finance changes.
- Service worker cache identifier bumped to candidate-14.
- Automated Phase 3.7 tests: 10 passed, 0 failed; all prior regression suites passed.

## Candidate 15 — Phase 3.8 Badge Collection Milestones
- Added presentation-only badge grades derived from recorded wins: First Mark (1), Veteran (2–3), Champion (4–6), Legend (7+); zero wins remains Locked.
- Grade counts and labels are read-only summaries. They do not affect rewards, combat, damage, finance, or persistent data.
- Existing candidate-14 behavior and all financial logic remain unchanged.
- Updated service-worker cache to candidate-15.

## Candidate 16 — Phase 3.9 Monthly and Yearly Hunt Performance
- Added read-only monthly and yearly aggregation from retained Weekly Boss history.
- Monthly chart displays the latest six calendar months; yearly table displays up to five years present in retained records.
- Hunts count all valid weekly records; confirmed victories require `status: victory` and badge status `earned` or `re-earned`. Failed hunts remain in the denominator; archived recovery/revoked records do not count as wins.
- Statistics are derived only; no new persistent fields, ledger, finance writes, rewards, or combat changes.
- Updated service-worker cache identifier to candidate-16.
- Tests: Phase 1A 8/8; Phase 1B/1C 31/31; Weekly Boss 26/26; Phase 3.5 13/13; Phase 3.6 12/12; Phase 3.7 10/10; Phase 3.8 15/15; Phase 3.9 10/10; manifest passed.
- Browser/mobile acceptance and deployment remain pending.

## Candidate 17 / Phase 3.10
- Approved implementation scope: cross-navigation between Badge Collection and Monster Codex; badge grade distribution shown with Hunt Performance; read-only long-term history integrity checks.
- Stable monster keys are the shared identity for both collection views.
- Integrity checks report anomalies only; no automatic data repair/deletion.
- No new persisted data, no financial engine changes, and no changes to Weekly Boss attack/damage rules.
- Candidate 16 retained as rollback baseline.

## Candidate 18 / Phase 3.11
- Added an integration-level regression suite spanning Weekly Boss records, badge collection, Monster Codex discovery, display grades, monthly/yearly summaries, cross-navigation markup, and the read-only integrity audit.
- Verified archived recovery and failed hunts are excluded from confirmed victory totals.
- Verified integrity checks detect duplicate record IDs, duplicate weeks, duplicate event IDs, duplicate active transaction attacks, and badge/outcome mismatches without mutating source data.
- No product behaviour, financial logic, transaction schema, or persisted data fields changed.
- Service-worker cache identifier advanced to Candidate 18.
