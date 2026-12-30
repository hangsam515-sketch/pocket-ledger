// Phase 3.11 end-to-end integration checks across Weekly Boss history, badge collection,
// monster discovery, grade milestones, period summaries and read-only integrity audit.
const fs=require('fs'),assert=require('assert'),vm=require('vm');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
const start=html.indexOf('function bossWeek('),end=html.indexOf('function renderWeeklyBoss(',start);
assert(start>=0&&end>start,'Weekly Boss module exists');
const context={
  missionData:{weeklyBoss:{current:null,history:[]}},
  today:()=> '2026-12-30', saveMissions:()=>{},
  esc:x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
  console, Date, Math, Set, Map
};
vm.createContext(context);vm.runInContext(html.slice(start,end),context);
const run=(name,...args)=>context[name](...args);
const roster=vm.runInContext('WEEKLY_BOSS_ROSTER',context);
assert(Array.isArray(roster)&&roster.length===10,'10-monster roster is available');
function record(weekStart,status,badgeStatus,hp=0,events=[]){return {id:'boss-'+weekStart,weekStart,weekEnd:weekStart,status,badgeStatus,hp,maxHp:1000,events}}
const weeks=['2026-07-06','2026-08-03','2026-09-07','2026-10-05','2026-11-02','2026-12-07'];
const wins=[
 record(weeks[0],'victory','earned',0,[{id:'e1',sourceType:'transaction',sourceId:'t1',status:'active',baseDamage:100,finalDamage:100,day:weeks[0]}]),
 record(weeks[1],'victory','earned',0,[{id:'e2',sourceType:'transaction',sourceId:'t2',status:'active',baseDamage:100,finalDamage:100,day:weeks[1]}]),
 record(weeks[2],'victory','earned',0,[{id:'e3',sourceType:'campfire',sourceId:null,status:'active',baseDamage:100,finalDamage:100,day:weeks[2]}]),
 record(weeks[3],'victory','earned',0,[{id:'e4',sourceType:'transaction',sourceId:'t4',status:'active',baseDamage:100,finalDamage:100,day:weeks[3]}]),
 record(weeks[4],'archived-recovery','revoked',100,[{id:'e5',sourceType:'transaction',sourceId:'t5',status:'reversed',baseDamage:100,finalDamage:100,day:weeks[4]}]),
 record(weeks[5],'failed','none',200,[{id:'e6',sourceType:'transaction',sourceId:'t6',status:'active',baseDamage:100,finalDamage:100,day:weeks[5]}])
];
context.missionData.weeklyBoss.history=wins;
context.missionData.weeklyBoss.current=record('2026-12-28','active','none',900,[]);
let collection=run('weeklyBossBadgeCollection');
assert.equal(collection.wins.length,4,'only earned/re-earned victories enter badge collection');
assert.equal(collection.total,new Set(wins.slice(0,4).map(b=>run('bossIdentity',b).key)).size,'unique badge count deduplicates by monster key');
const stats=run('weeklyBossCollectionStats');
assert.equal(stats.victories,4,'collection stats count valid victories');
assert(stats.encountered>=1,'monster discovery derives from history');
assert.equal(run('weeklyBadgeGrade',4).key,'champion','grade threshold integrates with recorded wins');
assert.equal(run('weeklyBadgeGrade',0).key,'locked','no victory remains locked');
const periods=run('weeklyBossPeriodStats');
assert.equal(periods.total,7,'period stats include history and current record');
assert(periods.years.some(y=>y.period==='2026'&&y.hunts===7&&y.victories===4),'yearly stats include all hunts but exclude failed/recovery outcomes from victories');
assert(periods.months.some(m=>m.period===weeks[4].slice(0,7)&&m.hunts>=1),'archived recovery appears in monthly hunt count');
assert.equal(run('weeklyBossIntegrityAudit').issues.length,0,'valid integrated data passes read-only integrity audit');
const before=JSON.stringify(context.missionData);
const auditPanel=run('weeklyBossIntegrityPanel');
assert(auditPanel.includes('Read-only check'),'integrity panel states read-only behaviour');
assert.equal(JSON.stringify(context.missionData),before,'integrity audit does not mutate persisted data');
const badgePanel=run('weeklyBadgeCollectionPanel'),codexPanel=run('weeklyMonsterCodexPanel');
assert(badgePanel.includes('data-boss-jump="codex"')&&codexPanel.includes('data-boss-jump="badge"'),'badge and codex cross-navigation both render');
assert(badgePanel.includes('data-monster-key=')&&codexPanel.includes('data-monster-key='),'both views expose stable monster keys');
// A deliberately corrupted record must be detected without repair.
context.missionData.weeklyBoss.history.push(record('2026-12-28','failed','earned',100,[
 {id:'dup',sourceType:'transaction',sourceId:'same-tx',status:'active',baseDamage:100,finalDamage:100},
 {id:'dup',sourceType:'transaction',sourceId:'same-tx',status:'active',baseDamage:100,finalDamage:100}
]));
const corrupted=run('weeklyBossIntegrityAudit');
assert(corrupted.issues.some(x=>x.includes('duplicate boss record ID')),'duplicate record IDs detected');
assert(corrupted.issues.some(x=>x.includes('duplicate weekly record')),'duplicate week records detected');
assert(corrupted.issues.some(x=>x.includes('duplicate event ID')),'duplicate event IDs detected');
assert(corrupted.issues.some(x=>x.includes('duplicate active transaction attack')),'duplicate active transaction attacks detected');
assert(corrupted.issues.some(x=>x.includes('failed hunt has an earned badge')),'badge/outcome mismatch detected');
console.log('Phase 3.11 Weekly Boss Integration: 16 passed, 0 failed.');
