# Candidate 19 – Phase 3.12 package revision

Candidate 19 carries forward the Candidate 18 application unchanged. The only corrections are to stale Phase 3.5–3.10 test assertions that still expected the Candidate 17 service-worker cache identifier. The complete regression suite now runs successfully using `./run-all-tests.sh`.

Manual browser/mobile acceptance is still required. Deploy as a separate UAT build and use a separate browser profile; a different repository under the same GitHub Pages origin is not guaranteed to isolate Local Storage.
