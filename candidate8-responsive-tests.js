const fs = require('fs');
const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const checks = [
  ['narrow-screen breakpoint is defined', /@media\s*\(max-width:\s*420px\)/.test(html)],
  ['very narrow-screen breakpoint is defined', /@media\s*\(max-width:\s*340px\)/.test(html)],
  ['mobile archive rows reflow without horizontal columns', /\.boss-archive-row\{grid-template-columns:22px minmax\(0,1fr\)/.test(html)],
  ['battle log exposes a labelled list', /class="boss-event-list" role="list" aria-labelledby="weekly-boss-attacks-title"/.test(html)],
  ['each battle log event exposes its accessible status and damage', /role="listitem" aria-label="\$\{esc\(p\.name\)\}/.test(html)],
  ['reduced motion preference remains supported', /prefers-reduced-motion:\s*reduce/.test(html)]
];
let failed = 0;
for (const [name, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); if (!ok) failed++; }
if (failed) process.exit(1);
console.log(`Candidate 8 responsive/accessibility checks: ${checks.length} passed, 0 failed.`);
