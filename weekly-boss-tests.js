const fs=require('fs'),assert=require('assert');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
const start=html.indexOf('function bossWeek('),end=html.indexOf('function renderWeeklyBoss(',start);
assert(start>=0&&end>start,'Weekly Boss functions exist');
let clock='2026-12-30';
let missionData={weeklyBoss:{current:null,history:[]}};
let accounts=[{id:'cash1',type:'cash'},{id:'bank1',type:'bank'},{id:'wallet1',type:'ewallet'},{id:'card1',type:'creditCard'}];
function today(){return clock} function saveMissions(){} function isCardRefund(t){return !!t.cardRefund} function esc(x){return String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const code=html.slice(start,end);
eval(code+'\n;globalThis.__test={bossWeek,newWeeklyBoss,ensureWeeklyBoss,bossDailyBaseUsed,bossAttack,bossAttackForTransaction,reverseBossTransaction,bossAttackPresentation,bossBadgeLabel,bossStatusLabel,bossHistoryPanel,bossIdentity,WEEKLY_BOSS_ROSTER,weeklyBossRecords,weeklyBossBadgeCollection,weeklyBadgeCollectionPanel,weeklyMonsterCodexPanel,bossOutcomeSummary,bossVictoryPanel,bossAttackCategory,bossSourceBreakdown,bossBadgeDetail};');
const x=globalThis.__test;
assert.deepStrictEqual(x.bossWeek('2026-12-30'),{start:'2026-12-28',end:'2027-01-03'});
assert.equal(x.bossIdentity({weekStart:'2026-12-28'}).key,x.bossIdentity({weekStart:'2026-12-28'}).key,'monster identity is stable within a week');
assert(x.WEEKLY_BOSS_ROSTER.some(m=>m.key===x.bossIdentity({weekStart:'2026-12-28'}).key),'weekly monster comes from the defined roster');
let b=x.ensureWeeklyBoss();assert.equal(b.hp,1000);assert.equal(b.maxHp,1000);
let e1=x.bossAttack('transaction','t1','cash','Dinner');assert.equal(e1.baseDamage,100);assert.equal(b.hp,900);
let e2=x.bossAttack('transaction','t2','cash','Lunch');assert.equal(e2.baseDamage,40);assert.equal(b.hp,860);
for(let i=3;i<=8;i++)x.bossAttack('transaction','t'+i,'cash','Expense');
assert.equal(x.bossDailyBaseUsed(b),300,'daily base cap');
assert.equal(x.bossAttack('transaction','t9','cash','Expense'),null,'no damage after cap');
const hpBefore=b.hp;x.reverseBossTransaction('t1');assert.equal(b.hp,hpBefore+100);assert.equal(x.bossDailyBaseUsed(b),300);
assert.equal(x.bossAttackForTransaction({id:'pending',type:'expense',status:'pending',accountId:'cash1'}),null);
assert.equal(x.bossAttackForTransaction({id:'refund',type:'expense',status:'posted',accountId:'cash1',cardRefund:true}),null);
clock='2026-12-31';let e3=x.bossAttack('campfire','campfire:2026-12-31');assert.equal(e3.baseDamage,100);
b.hp=30;b.status='active';let e4=x.bossAttack('transaction','last','cash');assert.equal(b.status,'victory');x.reverseBossTransaction('last');assert.equal(b.status,'active');assert.equal(b.hp,40);assert.equal(b.badgeStatus,'revoked');
assert.equal(x.bossAttackPresentation({sourceType:'transaction',accountType:'creditCard'}).icon,'✨','credit card uses magic presentation');
assert.equal(x.bossAttackPresentation({sourceType:'transaction',accountType:'cash'}).icon,'🗡️','cash uses physical weapon presentation');
assert.equal(x.bossAttackPresentation({sourceType:'campfire'}).icon,'🏹','campfire uses ranged presentation');
assert.equal(x.bossBadgeLabel('revoked'),'Revoked · awaiting re-defeat');
assert.equal(x.bossStatusLabel('failed'),'Failed');
missionData.weeklyBoss.history=[{weekStart:'2026-12-21',weekEnd:'2026-12-27',status:'failed',hp:120,maxHp:1000,badgeStatus:'none'}];
assert(x.bossHistoryPanel().includes('2026-12-21 — 2026-12-27'),'history panel shows archived week');
assert(x.bossHistoryPanel().includes('Failed'),'history panel shows outcome');
// Collection derives only from earned/re-earned weekly badges and never duplicates a monster slot.
const sampleWeekFor=key=>{for(let d=1;d<=28;d++){const date=`2026-11-${String(d).padStart(2,'0')}`;if(x.bossIdentity({weekStart:date}).key===key)return date}throw new Error('no sample week for '+key)};
const roster0=x.WEEKLY_BOSS_ROSTER[0],roster1=x.WEEKLY_BOSS_ROSTER[1];
missionData.weeklyBoss.history=[{weekStart:sampleWeekFor(roster0.key),weekEnd:'2026-11-08',status:'archived-recovery',hp:0,maxHp:1000,badgeStatus:'earned',events:[]},{weekStart:sampleWeekFor(roster0.key),weekEnd:'2026-11-15',status:'archived-recovery',hp:0,maxHp:1000,badgeStatus:'re-earned',events:[]}];
missionData.weeklyBoss.current={weekStart:sampleWeekFor(roster1.key),weekEnd:'2026-11-22',status:'failed',hp:400,maxHp:1000,badgeStatus:'none',events:[]};
const collection=x.weeklyBossBadgeCollection();assert.equal(collection.total,1,'duplicate victories do not duplicate monster badge slot');assert.equal(collection.wins.length,2,'total victories remain countable');assert(collection.earnedKeys.has(roster0.key));assert(!collection.earnedKeys.has(roster1.key),'failed hunt does not award badge');
assert(x.weeklyBadgeCollectionPanel().includes('1 / 10'),'badge collection shows unique completion count');
assert(x.weeklyBadgeCollectionPanel().includes('aria-live=\"polite\"'),'badge collection announces updates accessibly');
assert(html.includes('role=\"progressbar\" aria-label=\"Monster health\"'),'boss health exposes accessible progress semantics');
assert(x.weeklyMonsterCodexPanel().includes('2 / 10'),'codex counts encountered monsters, including failed hunt');
console.log('Weekly Boss isolated tests: 26 passed, 0 failed.');
assert(html.includes('@keyframes boss-hit-shake'),'physical boss-hit animation is defined');
assert(html.includes('@keyframes boss-magic-pulse'),'magic attack visual feedback is defined');
assert(html.includes('@keyframes boss-victory-glow'),'victory feedback animation is defined');
assert(html.includes('@media(prefers-reduced-motion:reduce)'),'reduced-motion preference disables combat animations');
assert(html.includes('boss-event-new'),'latest active attack receives an entry animation');
console.log('Weekly Boss visual feedback checks: 5 passed, 0 failed.');

// Victory summary is derived from active battle events only and remains presentation-only.
const victoryFixture={status:'victory',badgeStatus:'earned',events:[{status:'active',finalDamage:100,baseDamage:100},{status:'active',finalDamage:40,baseDamage:40},{status:'reversed',finalDamage:40,baseDamage:40}]};
const outcome=x.bossOutcomeSummary(victoryFixture);assert.equal(outcome.damage,140,'reversed damage excluded from victory total');assert.equal(outcome.base,140);assert.equal(outcome.attacks,2);assert.equal(outcome.reversed,1);assert.equal(outcome.badge,'Earned');
const victoryMarkup=x.bossVictoryPanel(victoryFixture,{name:'Test Beast',icon:'🐲'});assert(victoryMarkup.includes('Weekly Hunt Complete!'));assert(victoryMarkup.includes('Total damage'));assert(victoryMarkup.includes('2'));assert(victoryMarkup.includes('reversed attack record(s) excluded'));
assert.equal(x.bossVictoryPanel({...victoryFixture,status:'active'},{name:'Test Beast',icon:'🐲'}),'','victory panel hidden unless hunt is won');
console.log('Weekly Boss victory summary checks: 4 passed, 0 failed.');

// Candidate 9: explicit failed-hunt and recovery explanations in the archive.
missionData.weeklyBoss.history=[
 {weekStart:'2026-12-07',weekEnd:'2026-12-13',status:'failed',hp:420,maxHp:1000,badgeStatus:'none',events:[{status:'active',finalDamage:580,baseDamage:580}]},
 {weekStart:'2026-12-14',weekEnd:'2026-12-20',status:'archived-recovery',hp:60,maxHp:1000,badgeStatus:'revoked',events:[{status:'active',finalDamage:940,baseDamage:940},{status:'reversed',finalDamage:120,baseDamage:120}]},
 {weekStart:'2026-12-21',weekEnd:'2026-12-27',status:'victory',hp:0,maxHp:1000,badgeStatus:'earned',events:[{status:'active',finalDamage:1000,baseDamage:1000}]}
];
const historyMarkup=x.bossHistoryPanel();
assert(historyMarkup.includes('Hunt ended before the boss was defeated.'),'failed hunt explains why no badge was awarded');
assert(historyMarkup.includes('No victory badge was awarded.'),'failed hunt explicitly states badge outcome');
assert(historyMarkup.includes('Archived recovery record.'),'recovery record is distinguished from an ordinary failure');
assert(historyMarkup.includes('Victory recorded.'),'successful hunt receives a concise outcome summary');
assert(historyMarkup.includes('WEEKLY MONSTER CODEX'),'history view includes the monster codex');
assert(html.includes('.boss-history-status.failed'),'failed status has distinct visual treatment');
console.log('Candidate 9 archive outcome checks: 6 passed, 0 failed.');

// Candidate 10: source breakdown and badge-earned date details.
const sourceFixture={events:[
 {sourceType:"transaction",accountType:"cash",status:"active",finalDamage:100},
 {sourceType:"transaction",accountType:"bank",status:"reversed",finalDamage:40},
 {sourceType:"transaction",accountType:"creditCard",status:"active",finalDamage:40},
 {sourceType:"campfire",status:"active",finalDamage:100},
 {sourceType:"skill",status:"active",finalDamage:40}
]};
const breakdown=x.bossSourceBreakdown(sourceFixture);
assert.equal(breakdown.find(v=>v.key==="physical").active,1,'physical breakdown counts active cash/bank/e-wallet attacks');
assert.equal(breakdown.find(v=>v.key==="physical").reversed,1,'reversed physical attack is separately counted');
assert.equal(breakdown.find(v=>v.key==="magic").damage,40,'magic damage is grouped independently');
assert.equal(breakdown.find(v=>v.key==="ranged").attacks,1,'Campfire attack is ranged');
assert.equal(breakdown.find(v=>v.key==="skill").attacks,1,'finance skill has its own category');
const firstBadgeWeek=sampleWeekFor(roster0.key);let secondBadgeWeek=null;for(let d=1;d<=31;d++){const date=`2026-12-${String(d).padStart(2,'0')}`;if(x.bossIdentity({weekStart:date}).key===roster0.key){secondBadgeWeek=date;break}}assert(secondBadgeWeek,'second sample week exists');missionData.weeklyBoss.history=[{weekStart:firstBadgeWeek,weekEnd:'2026-11-08',badgeStatus:'earned'},{weekStart:secondBadgeWeek,weekEnd:'2027-01-03',badgeStatus:'re-earned'}];
const badgeDetail=x.bossBadgeDetail(roster0);
assert.equal(badgeDetail.count,2,'badge detail counts repeat victories');
assert.equal(badgeDetail.first,firstBadgeWeek,'badge detail preserves first earned week');
assert.equal(badgeDetail.latest,secondBadgeWeek,'badge detail shows latest victory week');
assert(x.weeklyBadgeCollectionPanel().includes('first '+badgeDetail.first),'collection UI shows first earned date');
assert(x.weeklyBadgeCollectionPanel().includes('latest '+secondBadgeWeek),'collection UI shows latest victory date');
assert(html.includes('WEEKLY ATTACK BREAKDOWN'),'current boss UI exposes attack source breakdown');
console.log('Candidate 10 source and badge detail checks: 9 passed, 0 failed.');

// Candidate 11: searchable/filterable history and per-hunt event details.
missionData.weeklyBoss.history=[
 {weekStart:'2026-12-21',weekEnd:'2026-12-27',status:'failed',hp:220,maxHp:1000,badgeStatus:'none',events:[{sourceType:'transaction',accountType:'cash',day:'2026-12-22',status:'active',finalDamage:100}]},
 {weekStart:'2026-12-14',weekEnd:'2026-12-20',status:'victory',hp:0,maxHp:1000,badgeStatus:'earned',events:[{sourceType:'campfire',day:'2026-12-15',status:'reversed',finalDamage:40}]}
];
const candidate11History=x.bossHistoryPanel();
assert(candidate11History.includes('bossHistorySearch'),'history provides text search');
assert(candidate11History.includes('bossHistoryStatus'),'history provides outcome filter');
assert(candidate11History.includes('data-boss-status="failed"'),'failed records expose filter metadata');
assert(candidate11History.includes('data-boss-status="victory"'),'victory records expose filter metadata');
assert(candidate11History.includes('View attack details (1)'),'each hunt has expandable attack details');
assert(candidate11History.includes('Reversed · 40 DMG'),'reversed attack state is visible in details');
assert(candidate11History.includes('2026-12-21'),'history record date remains searchable');
assert(html.includes('.boss-history-tools')&&html.includes('@media(max-width:520px){.boss-history-tools'),'history controls have mobile layout rules');
assert(html.includes('function bindBossHistoryFilters()'),'history filter event handlers are defined');
console.log('Candidate 11 history search, filters and detail checks: 9 passed, 0 failed.');
