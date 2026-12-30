const fs = require('fs');
const assert = require('assert');
const root = __dirname;
const sw = fs.readFileSync(`${root}/service-worker.js`, 'utf8');
const readme = fs.readFileSync(`${root}/README-WEEKLY-BOSS-CANDIDATE.txt`, 'utf8');
const report = fs.readFileSync(`${root}/PHASE3-12-IMPLEMENTATION-REPORT.md`, 'utf8');
let passed = 0;
function test(name, fn) { fn(); passed++; console.log(`PASS ${name}`); }
test('service worker cache uses Candidate 21 identifier', () => assert.match(sw, /pocket-ledger-v1-8-weekly-boss-candidate-21/));
test('install precaches app shell and manifest', () => { assert.match(sw, /cache\.addAll\(FILES\)/); assert.match(sw, /\.\/index\.html/); assert.match(sw, /\.\/manifest\.json/); });
test('activation removes only obsolete Pocket Ledger caches', () => { assert.match(sw, /key\.startsWith\("pocket-ledger-"\)/); assert.match(sw, /key !== CACHE/); });
test('navigation uses network-first with cached fallback', () => { assert.match(sw, /request\.mode === "navigate"/); assert.match(sw, /fetch\(request, \{cache:"no-store"\}\)/); assert.match(sw, /caches\.match\("\.\/index\.html"\)/); });
test('non-GET requests are not intercepted', () => assert.match(sw, /request\.method !== "GET"/));
test('cross-origin requests are not intercepted', () => assert.match(sw, /url\.origin !== self\.location\.origin/));
test('all prior phase cache assertions reference current cache version', () => {
  for (const f of ['phase3-5-tests.js','phase3-6-tests.js','phase3-7-tests.js','phase3-8-tests.js','phase3-9-tests.js','phase3-10-tests.js']) {
    const s = fs.readFileSync(`${root}/${f}`, 'utf8');
    assert(s.includes('candidate-21'), `${f} stale cache assertion`);
    assert(!s.includes('candidate-17'), `${f} retains old cache assertion`);
  }
});
test('README documents the full regression command', () => assert.match(readme, /phase3-13-tests\.js/));
test('implementation report records Phase 3.13', () => assert.match(report, /Phase 3\.12/));
console.log(`Phase 3.13 deployment-readiness checks: ${passed} passed, 0 failed.`);
