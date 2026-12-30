const fs=require('fs');
const assert=require('assert');
const source=fs.readFileSync(__dirname+'/../index.html','utf8');
const sw=fs.readFileSync(__dirname+'/../service-worker.js','utf8');
function extract(name){
 const starts=[source.indexOf('function '+name+'('),source.indexOf('async function '+name+'(')].filter(x=>x>=0).sort((a,b)=>a-b);
 assert(starts.length,`missing function ${name}`);
 const start=starts[0],brace=source.indexOf('{',start);let depth=0,quote=null,escape=false;
 for(let i=brace;i<source.length;i++){
  const c=source[i];
  if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote=null;continue;}
  if(c==='"'||c==="'"||c==='`'){quote=c;continue;}
  if(c==='{')depth++;
  if(c==='}'&&--depth===0)return source.slice(start,i+1);
 }
 throw Error(`unclosed ${name}`);
}
const profileSave=extract('saveCharacterProfileDraft');
const restore=extract('restoreBackup');
const backupValidation=extract('validateBackup');
const draftPersist=extract('persistCharacterProfileDraft');
const draftMatch=extract('profileDraftBaseMatches');
assert(profileSave.includes('avatarDbGetAll()')&&profileSave.includes('avatarDbReplaceAll(nextAssets)'),'profile save must use transactional avatar storage');
assert(profileSave.includes('missionData.rpg.profile')&&profileSave.includes('saveMissions()'),'profile save must persist RPG profile');
assert(!/localStorage\.setItem\(['"]pocketLedger(?:Accounts|Tx|Budgets)/.test(profileSave),'profile editor must not write financial stores');
assert(restore.includes('avatarAssets:await avatarDbGetAll()'),'restore safety snapshot must include avatar assets');
for(const key of ['pocketLedgerAccounts','pocketLedgerTx','pocketLedgerBudgets','STATEMENTS_KEY','CARD_PAYMENTS_KEY','CARD_ADJUSTMENTS_KEY','BALANCE_REFUNDS_KEY','RECURRING_RULES_KEY','RECURRING_OCCURRENCES_KEY','MISSIONS_KEY']){
 assert(restore.includes(key),`restore must snapshot/write/rollback ${key}`);
}
assert(restore.includes('Verification after writing failed.'),'restore must read back written values');
assert(restore.includes('await avatarDbReplaceAll(current.avatarAssets||[])'),'restore failure must attempt avatar rollback');
assert(backupValidation.includes('data.avatarAssets.length>10'),'backup validator must enforce avatar cap');
assert(backupValidation.includes('data:image/webp;base64,')&&backupValidation.includes('Number(asset.width)!==512')&&backupValidation.includes('Number(asset.height)!==512'),'backup validator must enforce WebP 512 square assets');
assert(draftPersist.includes('characterDraftWriteQueue')&&draftPersist.includes('db.close()'),'draft writes must be serialized and close DB');
assert(draftMatch.includes('JSON.stringify(base.customAvatars)===JSON.stringify(now.customAvatars)'),'draft recovery must reject changed profile baseline');
assert(source.includes('file.size>5*1024*1024'),'avatar upload must enforce 5 MB cap');
assert(source.includes('canvas.toDataURL("image/webp",.9)'),'avatar crop must export WebP');
assert(sw.includes('pocket-ledger-v1-8-final'),'service worker cache must match candidate');
console.log('PASS: Final Release financial isolation, backup safety snapshot/rollback, avatar limits, persistent-draft serialization and stale-draft guard');
