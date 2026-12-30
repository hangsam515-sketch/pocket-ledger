const fs=require('fs');const assert=require('assert');const h=fs.readFileSync(__dirname+'/index.html','utf8');const sw=fs.readFileSync(__dirname+'/service-worker.js','utf8');
const checks=[
 ['no raw CSS after document close',()=>assert(!/<\/html>\s*\/\*/i.test(h))],
 ['accordion styles are inside style element',()=>assert(h.includes('.boss-accordion>summary')&&/<style>[\s\S]*\.boss-accordion[\s\S]*<\/style>/i.test(h))],
 ['hunt history is collapsible',()=>assert(h.includes('HUNT HISTORY & BADGES <small>'))],
 ['badge collection is collapsible',()=>assert(h.includes('<summary>WEEKLY BOSS BADGE COLLECTION</summary>'))],
 ['collection milestones are collapsible',()=>assert(h.includes('<summary>COLLECTION MILESTONES'))],
 ['collection field report is collapsible',()=>assert(h.includes('<summary>COLLECTION FIELD REPORT</summary>'))],
 ['monthly and yearly performance is collapsible',()=>assert(h.includes('<summary>HUNT PERFORMANCE · MONTHLY & YEARLY</summary>'))],
 ['monster codex is collapsible',()=>assert(h.includes('<summary>WEEKLY MONSTER CODEX'))],
 ['cross-navigation opens parent accordion',()=>assert(h.includes('const accordion=target.closest(".boss-accordion");if(accordion)accordion.open=true'))],
 ['service worker uses Candidate 21 cache',()=>assert(sw.includes('pocket-ledger-v1-8-weekly-boss-candidate-21'))]
];for(const [name,fn] of checks){fn();console.log('PASS',name)}console.log(`Phase 3.14: ${checks.length} passed, 0 failed.`);
