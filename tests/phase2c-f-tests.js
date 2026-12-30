const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync(__dirname+'/../index.html','utf8');
function extract(name){const starts=[source.indexOf('function '+name+'('),source.indexOf('async function '+name+'(')].filter(x=>x>=0).sort((a,b)=>a-b);assert(starts.length,'missing '+name);const start=starts[0],brace=source.indexOf('{',start);let depth=0,quote=null,escape=false;for(let i=brace;i<source.length;i++){const c=source[i];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote=null;continue}if(c==='"'||c==="'"||c==='`'){quote=c;continue}if(c==='{')depth++;if(c==='}'&&--depth===0)return source.slice(start,i+1)}throw Error('unclosed '+name)}
const current={rpg:{profile:{characterName:'Current Hero',titleId:'',activeAvatarId:'c1',customAvatars:[{id:'c1',name:'Current Avatar'}]}}};
const incoming={rpg:{profile:{characterName:'Backup Hero',titleId:'title-1',activeAvatarId:'b1',customAvatars:[{id:'b1',name:'Backup Avatar'}]}}};
const elements={restoreMode:{value:'replace'},restoreModePreview:{innerHTML:''}};
const context={missionData:current,pendingBackup:{missions:incoming},document:{getElementById:id=>elements[id]},normalizeMissionData:x=>x,esc:x=>String(x),String,Set,Array};vm.createContext(context);vm.runInContext([extract('restoreProfileSnapshot'),extract('restoreProfileCard'),extract('renderRestoreModePreview')].join('\n'),context);
assert.equal(context.restoreProfileSnapshot(incoming).name,'Backup Hero');
context.renderRestoreModePreview();assert(elements.restoreModePreview.innerHTML.includes('Backup Hero'),'replace preview shows incoming profile');
elements.restoreMode.value='preserve';context.renderRestoreModePreview();assert(elements.restoreModePreview.innerHTML.includes('Current Hero'),'preserve preview shows current profile');
elements.restoreMode.value='merge';context.renderRestoreModePreview();assert(elements.restoreModePreview.innerHTML.includes('Backup Hero')&&elements.restoreModePreview.innerHTML.includes('Current Hero'),'merge preview compares both profiles');
assert(source.includes('Skipped damaged/missing avatars:'),'restore confirmation must report skipped avatars');
assert(source.includes('Skipped avatars: ${skippedAvatars.length}'),'restore completion summary must report skipped avatars');
assert(source.includes('document.getElementById("restoreMode").addEventListener("change",renderRestoreModePreview)'),'mode changes refresh preview');
assert(fs.readFileSync(__dirname+'/../service-worker.js','utf8').includes('pocket-ledger-v1-8-final'),'PWA cache is versioned for Final Release');
console.log('PASS: Final Release restore profile preview modes, comparison summaries, skipped-avatar reporting and cache version');
