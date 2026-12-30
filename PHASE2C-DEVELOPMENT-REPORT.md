# Pocket Ledger V1.8 — Phase 2C Development Report

**Candidate:** Phase 2C-C (Profile Foundation + System Avatar Gallery + Crop / Replace Editor + Title Gallery)  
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

- Service-worker cache advanced to `pocket-ledger-v1-8-phase2c-b`.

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

## 3. Remaining Phase 2C work

1. More detailed avatar artwork and richer preview/details treatment; current system presets are simple SVG emblems.
2. Full title gallery cards, descriptions and decorative badge treatment.
3. Complete profile comparison and restore choices: Replace All / Merge / Preserve Current Profile.
4. Duplicate detection and merge conflict resolution by ID + image content.
5. Active avatar conflict prompt, corrupted-image skip/fallback, detailed progress and restore summary.
6. Persistent temporary draft retention across refresh/app close until saved or discarded.
7. Full screen-reader announcements, keyboard focus flow, high contrast, text scaling and reduced-motion acceptance.
8. Browser/mobile device acceptance, storage quota testing, IndexedDB failure injection and end-to-end backup/restore tests.

## 4. Data safety boundaries

- No financial transaction, account balance, budget, statement, settlement or financial calculation is changed by the new profile functions.
- Existing RPG progression records are migrated additively.
- The original Phase 2B candidate archive is retained unchanged.
- This candidate has not been deployed to GitHub Pages.

## 5. Next development milestone

Proceed with the replace-existing-avatar preview flow, then complete title gallery and full backup/restore merge/conflict handling before final browser/mobile acceptance.
