const {execFileSync}=require('child_process');
const path=require('path');
const suites=['phase1a-tests.js','phase1b1c-tests.js','phase2a-tests.js','phase2b-tests.js','phase2c-tests.js','phase2c-d-tests.js','phase2c-e-tests.js','phase2c-f-tests.js','phase2c-g-tests.js','phase2c-release-tests.js'];
for(const suite of suites){console.log(`\n=== ${suite} ===`);execFileSync(process.execPath,[path.join(__dirname,suite)],{stdio:'inherit'});}
console.log('\nAll Pocket Ledger V1.8 regression suites passed.');
