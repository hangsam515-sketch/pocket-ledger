const fs = require('fs');
const assert = require('assert');
const html = fs.readFileSync('index.html','utf8');
const sw = fs.readFileSync('service-worker.js','utf8');
const checks = [
  ['accordion bulk controls are rendered in Battle panel', html.includes('data-boss-accordion-action="expand"') && html.includes('data-boss-accordion-action="collapse"')],
  ['bulk controls have an accessible group label', html.includes('aria-label="Weekly Boss information panels"')],
  ['expand action only opens top-level boss panels', html.includes('host.querySelectorAll(":scope > details.boss-accordion")') && html.includes('panel.open=action==="expand"')],
  ['collapse action closes top-level boss panels', html.includes('panel.open=action==="expand"')],
  ['nested monster and attack detail accordions are not targeted', html.includes(':scope > details.boss-accordion')],
  ['controls have visible keyboard focus styling', html.includes('.boss-accordion-tools button:focus-visible')],
  ['mobile accordion summary touch target is at least 48px', html.includes('min-height:48px')],
  ['service worker cache is Candidate 22', sw.includes('pocket-ledger-v1-8-weekly-boss-candidate-22')],
  ['six content panels remain native details accordions', (html.match(/<details class="boss-accordion"/g)||[]).length >= 6],
  ['accordion controls are bound after panel render', html.includes('bindBossAccordionControls(host)')]
];
let failed=0;
for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);if(!ok)failed++;}
console.log(`Phase 3.15 accordion usability checks: ${checks.length-failed} passed, ${failed} failed.`);
if(failed)process.exit(1);
