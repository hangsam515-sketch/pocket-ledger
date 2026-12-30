# Pocket Ledger V1.8 — Final Release Acceptance Checklist

## Automated and static checks completed

- [x] Phase 1A financial-engine regression suite.
- [x] Phase 1B/1C regression suite (34 passed, 0 failed).
- [x] Phase 2A RPG progression (26 assertions).
- [x] Phase 2B migration, attributes, class switching and financial isolation.
- [x] Phase 2C schema, migration, avatar metadata and ordering.
- [x] Phase 2C-D avatar merge, ID/content conflicts, active-avatar choice, 10-avatar limit and corrupted-image fallback.
- [x] Phase 2C-E draft serialization, baseline conflict detection, cleanup, restore progress and accessibility wiring.
- [x] Phase 2C-F restore mode previews, comparison summary and skipped-avatar reporting.
- [x] Phase 2C-G financial-isolation, safety snapshot/rollback, avatar validation and draft persistence hardening.
- [x] Final-release restore preflight, crop-cancellation confirmation, accessible progress and PWA cache checks.
- [x] Chromium UI smoke test: app startup, Character Profile, system/title galleries, live preview, crop-to-WebP, custom avatar save, draft recovery flow and discard confirmation (with in-memory storage shims).
- [x] Responsive smoke checks at 390px, 768px and 1365px; no horizontal overflow.
- [x] All four inline JavaScript blocks pass `node --check`.
- [x] Service-worker JavaScript passes `node --check`.
- [x] `manifest.json` parses as valid JSON.
- [x] HTML parses; no duplicate element IDs.
- [x] All referenced local PWA assets exist.
- [x] Release ZIP integrity verified.

## Manual acceptance still required

- [ ] Open the published app in a supported desktop browser with real browser storage and confirm no startup JavaScript errors.
- [ ] Open Character Profile with real IndexedDB, change name/title/avatar, close/reopen or reload; verify draft recovery prompt and restored values.
- [ ] Replace a custom avatar, discard the profile draft, and verify the original image remains.
- [ ] Save profile and verify the new image survives page reload.
- [ ] Test crop zoom, pointer drag, touch drag, cancel confirmation and WebP output.
- [ ] Test Restore All, Preserve Current Profile and Merge Character Profile using disposable backups.
- [ ] Test duplicate images, same-ID/different-image conflict, more than 10 avatars, corrupted/missing images and cancellation before commit.
- [ ] Validate native IndexedDB quota/open/transaction failures and verify prior data remains recoverable (test shims are not a substitute).
- [ ] Test keyboard focus, Escape, screen-reader labels, reduced motion, forced colors and text scaling.
- [ ] Test on an actual mobile browser and confirm gallery, crop and restore flows.
- [ ] Re-run financial regression checks after browser acceptance.

## Environment limitation

Chromium was launched and UI smoke tests ran through `page.set_content`; however, the environment blocks navigation to local/remote origins and denies native Local Storage/IndexedDB access on the opaque test origin. The UI tests therefore used in-memory storage shims. No end-to-end acceptance with native browser storage, service-worker installation or a real mobile device is claimed. Complete the manual checks above after deploying to a test GitHub Pages URL.
