const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync(__dirname+'/../index.html','utf8');
function extract(name){const starts=[source.indexOf('function '+name+'('),source.indexOf('async function '+name+'(')].filter(x=>x>=0).sort((a,b)=>a-b);assert(starts.length,'missing '+name);const start=starts[0],brace=source.indexOf('{',start);let depth=0,quote=null,escape=false;for(let i=brace;i<source.length;i++){const c=source[i];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote=null;continue}if(c==='"'||c==="'"||c==='`'){quote=c;continue}if(c==='{')depth++;if(c==='}'&&--depth===0)return source.slice(start,i+1)}throw Error('unclosed '+name)}
const profile={characterName:'Adventurer',titleId:'',activeAvatarId:'default',customAvatars:[{id:'a1',name:'One'}],avatarOrder:['a1']};
const context={missionData:{quests:{title:''}},Map,JSON,String,Date,CHARACTER_DRAFT_ID:'current-profile-draft'};vm.createContext(context);vm.runInContext([extract('serializeCharacterDraft'),extract('profileDraftBase'),extract('profileDraftBaseMatches')].join('\n'),context);
const draft={name:'My Hero',titleId:'title-a',activeAvatarId:'a1',customAvatars:[{id:'a1',name:'One'}],avatarOrder:['a1'],pendingAssets:[{id:'a1',dataUrl:'data:image/webp;base64,AAA'}],replacedAssetBackups:new Map([['a1','data:image/webp;base64,OLD']]),avatarTab:'custom',avatarStyle:'all',baseProfile:context.profileDraftBase(profile)};
const serialized=context.serializeCharacterDraft(draft);
assert.equal(serialized.name,'My Hero');assert.equal(serialized.pendingAssets.length,1);assert.equal(serialized.replacedAssetBackups[0][0],'a1');assert(context.profileDraftBaseMatches(serialized,profile),'draft must match its original profile baseline');
const changed={...profile,characterName:'Another'};assert(!context.profileDraftBaseMatches(serialized,changed),'stale draft must not overwrite a changed profile');
assert(source.includes('indexedDB.open(CHARACTER_DRAFT_DB,1)'),'drafts must be stored in IndexedDB');
assert(source.includes('await clearCharacterProfileDraft()'),'saved drafts must be cleared after save/discard');
assert(source.includes('setRestoreProgress("Restoring avatar image library…",70)'),'restore progress must report avatar restore stage');
assert(source.includes('installCharacterDialogAccessibility(overlay'),'dialogs must install keyboard focus management');
console.log('PASS: Phase 2C-E persistent draft serialization, profile baseline conflict detection, draft cleanup, restore progress and dialog accessibility');
