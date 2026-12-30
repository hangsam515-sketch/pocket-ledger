const fs=require('fs'),assert=require('assert');
const source=fs.readFileSync(__dirname+'/../index.html','utf8');
const sw=fs.readFileSync(__dirname+'/../service-worker.js','utf8');
function extract(name){
 const starts=[source.indexOf('function '+name+'('),source.indexOf('async function '+name+'(')].filter(x=>x>=0).sort((a,b)=>a-b);
 assert(starts.length,`missing ${name}`);const start=starts[0],brace=source.indexOf('{',start);let depth=0,quote=null,escape=false;
 for(let i=brace;i<source.length;i++){const c=source[i];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote=null;continue;}if(c==='"'||c==="'"||c==='`'){quote=c;continue;}if(c==='{')depth++;if(c==='}'&&--depth===0)return source.slice(start,i+1)}throw Error('unclosed '+name);
}
const restore=extract('restoreBackup');
assert(restore.includes('Restore cannot start because current avatar storage could not be read'),'restore must handle avatar storage preflight failure');
assert(restore.includes('Restore preparation was cancelled or failed'),'restore preparation cancellation must be handled without unhandled rejection');
assert(restore.indexOf('Restore preparation was cancelled or failed')<restore.indexOf('const modeLabel'),'preparation errors must return before writes');
const crop=extract('openCharacterCropEditor');
const idFactory=extract('newCharacterAvatarId');
assert((crop.match(/Discard this crop and return to the profile\?/g)||[]).length>=2,'both crop close and cancel must confirm discard');
assert(source.includes('role="progressbar" aria-label="Restore progress"'),'restore progress must expose accessible progress semantics');
const vm=require('vm');const idContext={crypto:{},Date,Math};vm.createContext(idContext);vm.runInContext(idFactory,idContext);assert(/^avatar-[a-z0-9-]+$/.test(idContext.newCharacterAvatarId()),'avatar ID generation must work without crypto.randomUUID');
assert(sw.includes('pocket-ledger-v1-8-final'),'service worker cache must use final release version');
assert(source.includes('<title>Pocket Ledger V1.8 Final Release</title>'),'HTML title must identify final release');
assert(!source.includes('Pocket Ledger V1.8 Phase 2C-F Candidate'),'stale candidate label must be removed');
console.log('PASS: final release restore preflight, crop cancellation, accessible progress and PWA cache checks');
