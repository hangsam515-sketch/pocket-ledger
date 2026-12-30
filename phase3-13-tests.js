const fs = require('fs');
const assert = require('assert');
const html = fs.readFileSync('index.html','utf8');
const sw = fs.readFileSync('service-worker.js','utf8');
const manifest = JSON.parse(fs.readFileSync('manifest.json','utf8'));
const uat = fs.readFileSync('UAT-CHECKLIST-GITHUB-PAGES.md','utf8');
const readme = fs.readFileSync('README-WEEKLY-BOSS-CANDIDATE.txt','utf8');
const tests = [
  ['service worker uses Candidate 20 cache identifier', () => assert(sw.includes('pocket-ledger-v1-8-weekly-boss-candidate-20'))],
  ['app shell has main document and page navigation', () => { assert(html.includes('<body')); assert(html.includes('data-page=')); }],
  ['Battle navigation and Weekly Boss implementation are present', () => { assert(/data-page="records"/.test(html)); assert(html.includes('Weekly Boss Hunt') || html.includes('weeklyBoss')); }],
  ['Monster Codex and collection entry points are present', () => { assert(html.includes('bestiary')); assert(html.includes('Badge Collection')); }],
  ['manifest has app identity and start URL', () => { assert(manifest.name || manifest.short_name); assert(manifest.start_url); }],
  ['service worker precaches app shell and manifest', () => { assert(sw.includes('./index.html')); assert(sw.includes('./manifest.json')); }],
  ['UAT checklist references Candidate 20', () => assert(uat.includes('Candidate 20'))],
  ['README references Candidate 20', () => assert(readme.includes('Candidate 20'))],
  ['no stale Candidate 18 cache ID remains', () => { assert(!sw.includes('candidate-18')); }],
  ['phase report documents browser limitation', () => assert(fs.readFileSync('PHASE3-13-IMPLEMENTATION-REPORT.md','utf8').includes('did not finish rendering'))]
];
let failed=0;
for (const [name,fn] of tests) { try { fn(); console.log('PASS',name); } catch(e) { failed++; console.error('FAIL',name,e.message); } }
console.log(`Phase 3.13 deployment/browser readiness: ${tests.length-failed} passed, ${failed} failed.`);
if (failed) process.exit(1);
