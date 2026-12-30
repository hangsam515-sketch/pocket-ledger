# Pocket Ledger V1.8 — Phase 2C Development Report

**Release candidate:** Pocket Ledger V1.8 Final Release (Phase 2C-G hardening + release fixes)  
**Baseline:** `PocketLedger-V1.8-Phase2B-Candidate.zip`  
**Status:** Development candidate; not deployed  
**Date:** 30 December 2026

## 1. Scope delivered

### 1.1 Additive RPG schema migration

- RPG schema advances from version 2 to version 3.
- Existing XP ledger, attributes, attribute settings, monthly reviews, class unlocks/history and exploration milestones are preserved by normalization.
- New profile fields: `characterName`, `titleId`, `activeAvatarId`, `customAvatars`, and `avatarOrder`.
- Default character name is `Adventurer`; default avatar ID is `default`.
- Backup validation accepts RPG schema versions 1, 2 and 3. Normalization migrates older schemas to version 3.
- Custom avatar metadata uses stable IDs and validates order references; maximum 10 custom records.
- System avatar IDs are validated against the built-in catalog and do not require custom image assets.

### 1.2 Avatar image storage foundation

- Added IndexedDB database `PocketLedgerCharacterAvatars`, object store `images`.
- Custom image data is stored separately from `missionData.rpg.profile` metadata.
- Upload accepts JPG, PNG and WebP, maximum 5 MB, and exports 512 × 512 WebP.
- Existing legacy HUD avatar is migrated to the new image store when WebP conversion and IndexedDB are available. If migration cannot complete, the legacy avatar remains available as a fallback.
- Image cache is rehydrated from IndexedDB at startup.

### 1.3 System Avatar Gallery and crop workflow

- Added eight built-in SVG system avatar presets across Anime, Fantasy, Minimal and Pixel Art categories.
- Added separate System Avatars / My Custom Avatars tabs and art-style filters. System avatar order is fixed by the catalog.
- Selected system avatar is shown in the active-avatar area and the live profile preview; selected state is indicated in the gallery.
- Added a square crop editor for uploaded images, with zoom control and pointer-based drag repositioning on desktop and touch devices.
- Crop output is 512 × 512 WebP. New uploads create custom avatars; Replace opens the same crop editor and stages an overwrite of the selected custom avatar ID. Both operations remain draft-only until Save Profile. The previous image is retained in memory so cancelling the profile edit restores the original asset.
- The current built-in presets are simple vector emblem designs, not a finished commissioned/illustrated artwork collection.

### 1.4 Character Profile editor

- Added Character Profile edit entry from the Character HUD avatar and Edit Profile action.
- Character Name supports Unicode and grapheme-aware 2–20 character validation in the editor.
- Title selection reuses currently unlocked existing titles and supports No Title.
- Custom Avatar gallery supports active avatar display, upload, rename, delete, selection and manual order.
- Sorting supports drag-and-drop and Move Up / Move Down; order changes are saved with the Profile. Reset returns to Added Date order.
- Profile editing uses a temporary in-memory draft. Upload, rename, delete, reorder and avatar selection remain draft changes until Save Profile.
- Profile save snapshots existing avatar assets, updates IndexedDB and profile metadata, and attempts rollback on failure.

### 1.5 JSON backup / restore foundation

- JSON export includes `avatarAssets` records from IndexedDB.
- Backup validation checks the avatar asset collection, WebP data URLs, dimensions, unique IDs, maximum count and metadata-to-image references.
- Restore preview includes the custom avatar image count.
- Restore writes avatar assets together with existing data; rollback restores the pre-restore avatar asset collection if the restore fails.
- Older backups without `avatarAssets` remain accepted and are treated as having no new-format avatar image assets; legacy HUD avatar migration can run after load.

### 1.6 PWA cache

- Service-worker cache advanced to `pocket-ledger-v1-8-phase2c-f`.

## 2. Regression and automated test results

- Inline JavaScript syntax check (`node --check`): passed.
- Phase 1A isolated tests: passed.
- Phase 1B/1C regression tests: 34 passed, 0 failed.
- Phase 2A RPG progression tests: 26 passed.
- Phase 2B migration / attribute / class tests: passed.
- Phase 2C schema, migration, Unicode grapheme validation, custom avatar metadata/order, system avatar ID/catalog/category and SVG-render tests: passed. Phase 2C-C title gallery and selection wiring passed source/syntax validation; dedicated browser interaction acceptance remains pending.

Automated tests do not replace browser/device acceptance. No browser/device acceptance pass is claimed.


### Phase 2C-C increment
- Added a visual Character Title Gallery alongside the existing title selector.
- Displays unlocked and locked titles, with unlock requirements derived from the existing renown and safe-day rules.
- Unlocked titles can be selected from the gallery; the live character preview updates before saving.
- Selecting a title remains a draft change and requires confirmation when Save Profile applies a changed title.
- If a previously selected title is no longer unlocked, the editor safely falls back to No Title rather than retaining an invalid selection.

### Phase 2C-D increment — backup / restore profile modes and avatar merge

- Added restore mode selection: Restore All, Preserve Current Character Profile, and Merge Character Profile. Each mode still restores the financial dataset from the selected backup; Preserve keeps the current character profile metadata and avatar assets.
- Added avatar image validation during restore by decoding each WebP and checking its 512 × 512 dimensions. Missing or damaged avatar records are skipped, profile references are removed, and a damaged active avatar falls back to Default.
- Added avatar merge duplicate rules: same ID + same image keeps one record; different ID + same image deduplicates to the existing asset; same ID + different image receives a new unique ID and is preserved as a separate avatar; different images are both retained.
- Added active-avatar conflict confirmation. If merged avatars exceed 10, the user is asked to select up to 10 records before any restore commit. Cancelling the selection aborts the restore before data writes.
- Fixed the pre-restore safety snapshot to include the IndexedDB avatar assets. Restore rollback now has the previous avatar asset collection available, and the in-memory avatar cache is refreshed after a successful restore.
- Bumped the service-worker cache to `pocket-ledger-v1-8-phase2c-d`.

Phase 2C-D automated tests cover ID/content duplicate rules, ID conflict renaming, active-avatar selection, profile name/title retention, the 10-avatar selection cap, and corrupted-image fallback. Existing Phase 1A, Phase 1B/1C, Phase 2A, Phase 2B and Phase 2C regression suites also pass. Browser/device acceptance has not yet passed and is not claimed.

### Phase 2C-E increment — persistent draft, restore progress and accessibility

- Added a dedicated IndexedDB database (`PocketLedgerCharacterDrafts`) for temporary Character Profile drafts. Draft data includes name, title, active avatar, custom-avatar metadata/order, staged WebP image assets, replacement rollback image data, selected gallery tab/filter, and a baseline snapshot of the committed profile.
- Profile edits are queued to IndexedDB as changes are made. On reopening the editor, a saved draft is offered for recovery only when its committed-profile baseline still matches the current profile. Stale drafts are discarded rather than overwriting newer committed profile data.
- Drafts are cleared after a successful profile save or an explicitly confirmed discard. A storage failure is announced in the editor; in that case the draft is only retained in the current page session.
- Added a visible Restore progress region with stages for safety backup preparation, writing records, restoring avatar images, verification and completion/failure. This is an operation-stage indicator, not a byte-accurate percentage for every record.
- Added keyboard focus cycling and Escape handling for Character Profile and Crop dialogs, descriptive dialog labels, visible focus indicators, larger touch targets, mobile layout adjustments, forced-colors support and reduced-motion styling.
- Updated the service-worker cache identifier to `pocket-ledger-v1-8-phase2c-f`.

Phase 2C-E automated tests cover draft serialization, baseline conflict detection, draft cleanup wiring, restore progress wiring and dialog accessibility wiring. All previous regression suites also pass. Actual IndexedDB/browser persistence, keyboard/screen-reader behavior and mobile device acceptance remain pending because this environment did not provide a completed end-to-end browser run.

### Phase 2C-F increment — restore-mode preview and outcome summary

- Added a restore preview that updates when the restore mode changes.
- Restore All preview shows the incoming Character Profile (name, title, active avatar and custom-avatar count).
- Preserve Current Profile preview shows the current profile that will remain while financial data is restored from the selected save.
- Merge preview compares current and incoming Character Profiles and gives an explicitly labelled pre-deduplication avatar-count estimate; the actual merge still applies image-content duplicate detection and the 10-avatar cap.
- Pre-restore confirmation now summarizes accounts, transactions, budget months, profile handling, avatar count and damaged/missing avatar records skipped during sanitization.
- Successful restore history records mode, avatar count and skipped-avatar count; the completion message reports the same outcome summary.
- Updated service-worker cache identifier to `pocket-ledger-v1-8-phase2c-f`.
- Added Phase 2C-F automated tests for all three restore preview modes, profile comparison, skipped-avatar reporting and cache versioning.

Phase 2C-F automated tests pass. Existing Phase 1A, Phase 1B/1C, Phase 2A, Phase 2B, Phase 2C, Phase 2C-D and Phase 2C-E regression suites also pass. Inline JavaScript syntax checks pass. A headless Chromium smoke attempt did not complete within the execution environment timeout; therefore browser/device acceptance remains pending and is not claimed.

## 3. Remaining Phase 2C work

1. Richer illustrated system-avatar artwork; current built-in presets are simple SVG emblems.
2. Successful end-to-end browser acceptance for draft recovery, crop interactions, all restore modes and keyboard/screen-reader behavior.
3. Real mobile-device acceptance for gallery, crop editor and restore flows.
4. Storage quota and IndexedDB failure-injection tests, including recovery after browser termination during a draft write or restore.

## 4. Data safety boundaries

- No financial transaction, account balance, budget, statement, settlement or financial calculation is changed by the new profile functions.
- Existing RPG progression records are migrated additively.
- The original Phase 2B candidate archive is retained unchanged.
- This candidate has not been deployed to GitHub Pages.

## 5. Next development milestone

Proceed with browser/mobile acceptance and storage failure-injection testing. Do not mark Phase 2C complete until these acceptance checks pass.

### Phase 2C-G increment — validation hardening

- Added a dedicated Phase 2C-G regression suite for Character Profile financial-store isolation, Restore safety snapshot and rollback coverage, avatar backup limits, draft write serialization, stale-draft baseline protection, upload size and WebP crop output.
- Re-ran all regression suites: Phase 1A, Phase 1B/1C (34 passed, 0 failed), Phase 2A (26 assertions), Phase 2B, Phase 2C, Phase 2C-D, Phase 2C-E, Phase 2C-F and Phase 2C-G; all passed.
- Rechecked all four inline JavaScript blocks with `node --check`; all passed.
- Added `PHASE2C-ACCEPTANCE-CHECKLIST.md` to separate completed automated checks from outstanding manual acceptance.
- Attempted browser acceptance with Playwright. The environment blocked navigation to both local HTTP and `file://` pages with `ERR_BLOCKED_BY_ADMINISTRATOR`. No browser/device acceptance pass is claimed.

Phase 2C remains a development candidate pending actual desktop/mobile browser acceptance and IndexedDB failure-injection tests.


### Final release preparation — 30 December 2026

- Updated the app title and settings label to `Pocket Ledger V1.8 Final Release`.
- Advanced the service-worker cache key to `pocket-ledger-v1-8-final` so GitHub Pages clients receive the final static assets rather than retaining the Phase 2C-F cache.
- Hardened Restore preflight: avatar database read failures and cancelled/failed profile merge preparation now return a clear message before any data writes.
- Added accessible progressbar semantics (`role=progressbar`, min/max/current value) to Restore progress.
- Crop editor Close and Cancel now both ask for confirmation before discarding the crop.
- Re-ran all automated suites, including a new final-release suite: Phase 1A, Phase 1B/1C (34/34), Phase 2A (26 assertions), Phase 2B, Phase 2C, Phase 2C-D, Phase 2C-E, Phase 2C-F, Phase 2C-G and final-release checks; all passed.
- Revalidated the inline JavaScript, service-worker JavaScript, manifest JSON, HTML IDs and local asset references.
- Chromium rendering/interaction smoke tests passed using `page.set_content` with in-memory Local Storage and IndexedDB test shims: app startup, Character Profile opening, 8 system avatar cards, title cards, live name preview, crop-to-WebP, custom-avatar staging and save, IndexedDB asset record shape, draft persistence/recovery flow, and discard confirmation. Responsive checks at 390px, 768px and 1365px showed no horizontal overflow and no page-level JavaScript errors.
- Because the execution environment blocks navigation to local/remote origins and denies real browser storage on the opaque `about:blank` origin, these Chromium checks used storage shims. They validate UI wiring and application logic, but do not certify native IndexedDB behavior, service-worker installation, true browser reload persistence or real Restore execution. Those remain deployment-browser acceptance items.

**Release qualification:** The package is structured for GitHub Pages static hosting. Automated and static checks pass. This execution environment cannot launch Chromium (even a blank page hangs before rendering), so desktop browser, mobile-device, screen-reader and IndexedDB failure-injection acceptance are not certified here. Do not interpret the automated suite as a substitute for those checks. No GitHub repository was modified and no deployment was performed.
