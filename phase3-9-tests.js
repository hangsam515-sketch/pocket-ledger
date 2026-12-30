const fs=require('fs'),assert=require('assert');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
const start=html.indexOf('function bossWeek('),end=html.indexOf('function renderWeeklyBoss(',start);
assert(start>=0&&end>start,'Weekly Boss module exists');
let missionData={weeklyBoss:{current:null,history:[]}};
function today(){return '2026-12-30'} function saveMissions(){} function esc(x){return String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
eval(html.slice(start,end)+'\n;globalThis.__p39={weeklyBossPeriodStats,weeklyBossPeriodStatsPanel,weeklyBossRecords};');
const x=globalThis.__p39;
assert.equal(x.weeklyBossPeriodStats().total,0,'empty history is safe');
assert.equal(x.weeklyBossPeriodStats().months.length,6,'six recent months are shown');
assert(x.weeklyBossPeriodStatsPanel().includes('HUNT PERFORMANCE · MONTHLY & YEARLY'),'period report renders');
missionData.weeklyBoss.history=[
{id:'a',weekStart:'2026-12-07',status:'victory',badgeStatus:'earned',events:[]},
{id:'b',weekStart:'2026-12-14',status:'failed',badgeStatus:'none',events:[]},
{id:'c',weekStart:'2026-11-02',status:'victory',badgeStatus:'re-earned',events:[]},
{id:'d',weekStart:'2026-10-05',status:'archived-recovery',badgeStatus:'revoked',events:[]},
{id:'e',weekStart:'2025-06-02',status:'victory',badgeStatus:'earned',events:[]}
];
let s=x.weeklyBossPeriodStats();
assert.equal(s.total,5,'all valid weekly records counted');
assert.deepEqual(s.months.find(m=>m.period==='2026-12'),{period:'2026-12',hunts:2,victories:1},'month totals count hunts and confirmed victories separately');
assert.deepEqual(s.months.find(m=>m.period==='2026-11'),{period:'2026-11',hunts:1,victories:1},'re-earned victory is included');
assert.deepEqual(s.months.find(m=>m.period==='2026-10'),{period:'2026-10',hunts:1,victories:0},'revoked archived recovery is not a victory');
assert.deepEqual(s.years.find(y=>y.period==='2026'),{period:'2026',hunts:4,victories:2},'yearly aggregation is correct');
assert.deepEqual(s.years.find(y=>y.period==='2025'),{period:'2025',hunts:1,victories:1},'prior year retained');
assert(x.weeklyBossPeriodStatsPanel().includes('2026'),'yearly table renders');
assert(x.weeklyBossPeriodStatsPanel().includes('latest six calendar months'),'monthly chart has accessible description');
assert(x.weeklyBossPeriodStatsPanel().includes('Reversed/revoked victories are excluded'),'exclusion rule disclosed');
assert(fs.readFileSync(__dirname+'/service-worker.js','utf8').includes('candidate-22'),'service worker cache bumped');
console.log('Phase 3.9 Monthly/Yearly Hunt Statistics: 10 passed, 0 failed.');
