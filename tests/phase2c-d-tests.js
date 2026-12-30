const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync(__dirname+'/../index.html','utf8');
function extract(name){const a=source.indexOf('function '+name+'('),b=source.indexOf('async function '+name+'('),start=(b>=0&&(a<0||b<a))?b:a;assert(start>=0,'missing '+name);let brace=source.indexOf('{',start),depth=0,quote=null,escape=false;for(let i=brace;i<source.length;i++){const c=source[i];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote=null;continue}if(c==='"'||c==="'"||c==='`'){quote=c;continue}if(c==='{')depth++;if(c==='}'&&--depth===0)return source.slice(start,i+1)}throw Error('unclosed '+name)}
const rowsCurrent=[{id:'same',name:'Same Current'},{id:'conflict',name:'Current Conflict'},{id:'current-only',name:'Current Only'}];
let dbAssets=[{id:'same',dataUrl:'data:image/webp;base64,AAA'},{id:'conflict',dataUrl:'data:image/webp;base64,OLD'},{id:'current-only',dataUrl:'data:image/webp;base64,ONLY'}];
let promptValue='1,2,3,4,5,6,7,8,9,10',confirmValue=true;
const context={console,Map,Set,JSON,String,Number,Array,Date,Error,
 normalizeMissionData:d=>d,
 avatarDbGetAll:async()=>dbAssets,
 Image:class{set src(v){this.naturalWidth=v.includes('broken')?256:512;this.naturalHeight=v.includes('broken')?256:512;queueMicrotask(()=>this.onload&&this.onload())}},
 prompt:()=>promptValue,confirm:()=>confirmValue};
vm.createContext(context);vm.runInContext([extract('uniqueAvatarId'),extract('avatarImageIsUsable'),extract('mergeCharacterProfile'),extract('sanitizeRestoredCharacterProfile')].join('\n'),context);
(async()=>{
 assert.equal(context.uniqueAvatarId('a',new Set(['a'])),'a-2');
 const incomingRows=[{id:'same',name:'Same ID same image'},{id:'conflict',name:'Same ID different image'},{id:'different-id',name:'Different ID same image'},{id:'new-image',name:'New image'}];
 const importedAssets=[{id:'same',dataUrl:'data:image/webp;base64,AAA'},{id:'conflict',dataUrl:'data:image/webp;base64,NEW'},{id:'different-id',dataUrl:'data:image/webp;base64,ONLY'},{id:'new-image',dataUrl:'data:image/webp;base64,NEWIMAGE'}];
 const current={rpg:{profile:{characterName:'Current',titleId:'',activeAvatarId:'conflict',avatarId:'conflict',customAvatars:rowsCurrent,avatarOrder:['same','conflict','current-only']}}};
 const imported={rpg:{profile:{characterName:'Imported',titleId:'title-x',activeAvatarId:'new-image',avatarId:'new-image',customAvatars:incomingRows,avatarOrder:incomingRows.map(x=>x.id)}}};
 const result=await context.mergeCharacterProfile(current,imported,importedAssets);
 assert.equal(result.avatarAssets.length,5,'duplicate image should not be copied; distinct image and ID conflict should be retained');
 assert.equal(result.missions.rpg.profile.customAvatars.length,5,'same-content duplicates should merge, ID conflict should get a new ID');
 assert(result.missions.rpg.profile.customAvatars.some(x=>x.id==='conflict-imported'));
 assert.equal(result.missions.rpg.profile.activeAvatarId,'new-image','confirmed imported active avatar should be selected');
 assert.equal(result.missions.rpg.profile.characterName,'Current','existing character name should be retained');
 assert.equal(result.missions.rpg.profile.titleId,'title-x','missing current title may be filled from import');
 promptValue='1,2,3,4,5,6,7,8,9,10';
 const tooManyCurrent=Array.from({length:9},(_,i)=>({id:'c'+i,name:'C'+i}));
 dbAssets=tooManyCurrent.map(x=>({id:x.id,dataUrl:'data:image/webp;base64,'+x.id}));
 const tooMany={rpg:{profile:{characterName:'A',customAvatars:tooManyCurrent,avatarOrder:tooManyCurrent.map(x=>x.id),activeAvatarId:'c0'}}};
 const incomingTen={rpg:{profile:{customAvatars:Array.from({length:3},(_,i)=>({id:'i'+i,name:'I'+i})),avatarOrder:['i0','i1','i2'],activeAvatarId:'i0'}}};
 const assetsTen=Array.from({length:3},(_,i)=>({id:'i'+i,dataUrl:'data:image/webp;base64,i'+i}));
 const capped=await context.mergeCharacterProfile(tooMany,incomingTen,assetsTen);
 assert.equal(capped.missions.rpg.profile.customAvatars.length,10,'selection must cap merged avatars at 10');
 const damaged=await context.sanitizeRestoredCharacterProfile({rpg:{profile:{activeAvatarId:'bad',avatarId:'bad',customAvatars:[{id:'bad',name:'Broken'}],avatarOrder:['bad']}}},[{id:'bad',dataUrl:'data:image/webp;base64,broken'}]);
 assert.equal(damaged.avatarAssets.length,0);assert.equal(damaged.missions.rpg.profile.activeAvatarId,'default');assert.equal(damaged.skipped.length,1);
 console.log('PASS: Phase 2C-D avatar ID/content merge, active-avatar choice, profile preservation, 10-avatar selection, corrupted-image fallback');
})().catch(e=>{console.error(e);process.exit(1)});
