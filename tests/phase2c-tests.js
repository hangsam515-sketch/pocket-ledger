const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
const markerA='const RPG_XP_RULES_VERSION=1;', markerMid='function validMissionData(data)', markerC='function rpgTotalXp()', markerB='function missionMonthNet(monthKey,asOfDate=null)';
const a=html.indexOf(markerA),m=html.indexOf(markerMid,a),c=html.indexOf(markerC,m),b=html.indexOf(markerB,c);
assert(a>=0&&m>a&&c>m&&b>c,'Phase 2B source blocks found');
const profileStart=html.indexOf('function profileGraphemes('),profileEnd=html.indexOf('function validDay(',profileStart);
assert(profileStart>=0&&profileEnd>profileStart,'Phase 2C profile source block found');
const source=html.slice(a,m)+html.slice(c,b)+html.slice(profileStart,profileEnd);
const tests=`
const assert=require('assert');
let saved=0;
let document=null;
let todayValue='2026-12-30';
function today(){return todayValue}
function month(d){return String(d).slice(0,7)}
function shiftDay(day,delta){const [y,m,d]=day.split('-').map(Number);const x=new Date(y,m-1,d+delta,12);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')}
function roundMoney(n){return Math.round((Number(n)||0)*100)/100}
function isValidISODate(x){return typeof x==='string'&&/^\\d{4}-\\d{2}-\\d{2}$/.test(x)&&!Number.isNaN(Date.parse(x+'T12:00:00'))}
function saveMissions(){saved++}
function renderPlayerHud(){}
function showToast(){}
function accountTypeLabel(t){return t}
function money(n){return 'RM '+Number(n||0).toFixed(2)}
function esc(x){return String(x)}
const CATS={expense:['Food','Rent','Transport'],income:['Salary']};
const CAT_EN={Food:'Food',Rent:'Rent',Transport:'Transport'};
let accounts=[{id:'bank1',name:'Reserve',type:'bank',openingBalance:5000},{id:'cash1',name:'Cash',type:'cash',openingBalance:1000},{id:'other1',name:'Other',type:'other',openingBalance:9999},{id:'cc1',name:'Card',type:'creditCard',openingBalance:2000}];
let tx=[
 {id:'e1',type:'expense',status:'posted',accountId:'bank1',date:'2026-09-10',category:'Food',amount:1000},
 {id:'e2',type:'expense',status:'posted',accountId:'bank1',date:'2026-10-10',category:'Food',amount:1000},
 {id:'e3',type:'expense',status:'pending',accountId:'bank1',date:'2026-10-11',category:'Food',amount:500},
 {id:'e4',type:'expense',status:'posted',accountId:'cc1',date:'2026-11-10',category:'Food',amount:1000},
 {id:'r1',type:'income',status:'posted',accountId:'cc1',date:'2026-11-20',category:'Refund',amount:100,creditCardRefundId:'r1',originalTransactionId:'e4'}
];
function isCardRefund(t){return t.type==='income'&&!!t.creditCardRefundId}
function monthlyExpenseRows(key){const rows=tx.filter(t=>t.type==='expense'&&t.status!=='pending'&&month(t.date)===key).map(t=>({...t}));tx.filter(t=>isCardRefund(t)&&month(t.date)===key).forEach(r=>{const orig=tx.find(t=>String(t.id)===String(r.originalTransactionId));rows.push({category:orig?.category||r.category,amount:-Number(r.amount||0),type:'refund'})});return rows}
let budgets={'2026-10':{total:1000},'2026-11':{total:2000}};
let statements=[];let cardPayments=[];
const statuses={};function questStatus(day,id,info){return statuses[day+':'+id]||'open'}
let missionData={rpg:emptyRpgData('2026-01-01T00:00:00Z'),months:{},settlements:[],camp:{activeDays:[],checkins:['2026-12-01','2026-12-02']},quests:{days:{}}};
// Phase 2A schema v1 migration preserves the XP ledger and starts with Adventurer.
const legacy={schemaVersion:1,activatedAt:'2026-01-01T00:00:00Z',profile:{activeClassId:'adventurer',unlockedClassIds:['adventurer'],avatarId:'default'},xpLedger:[{eventId:'old',sourceType:'quest.daily',sourceId:'d1',periodKey:'2026-01',xp:10,awardedAt:'2026-01-02T00:00:00Z',rulesVersion:1,reversedAt:null}]};
assert.equal(validRpgData(legacy),true);
const migrated=normalizeRpgData(legacy);assert.equal(migrated.schemaVersion,3);assert.equal(migrated.xpLedger.length,1);assert.deepEqual(Array.from(migrated.profile.unlockedClassIds),['adventurer']);assert.equal(validRpgData(migrated),true);
// STR: two achieved targets and one missed target; only latest six qualifying closed months.
for(const [key,target,net] of [['2026-07',500,600],['2026-08',500,300],['2026-09',400,450]]){missionData.months[key]={target,reward:'x'};missionData.settlements.push({id:'st-'+key,monthKey:key,revision:1,kind:'original',fingerprint:'x',createdAt:key+'-30T00:00:00Z',snapshot:{monthKey:key,financials:{netSavings:net}}})}
missionData.rpg=emptyRpgData('2026-01-01T00:00:00Z');
missionData.rpg.attributeSettings={reserveAccountIds:['bank1'],essentialExpenseCategories:['Food']};
missionData.camp.checkins=['2026-12-01','2026-12-02'];
missionData.quests.days={'2026-12-02':{tasks:['bestiary','war','shield','recount']}};
for(const id of ['bestiary','war','shield','recount'])statuses['2026-12-02:'+id]='cleared';
const financeBefore=JSON.stringify({accounts,tx,budgets,statements,cardPayments});
const attrs=rpgComputeAttributes();
assert.equal(attrs.values.str,40,'two of three savings targets achieved');
// VIT: selected bank only; pending excluded; credit card refund offsets its original essential category.
assert.equal(attrs.metrics.reserveBalance,3000);
assert.equal(attrs.metrics.essentialMonthlyAverage,966.67);
assert.equal(attrs.values.vit,78);
assert.equal(attrs.values.end,10,'two distinct active days count once each');
assert.equal(attrs.values.luk,100,'four distinct cleared exploration quests');
assert.equal(missionData.rpg.explorationMilestones.length,4);
assert.equal(rpgComputeAttributes().values.luk,100,'refresh does not duplicate exploration milestones');
assert.equal(validRpgData(missionData.rpg),true,'calculated Phase 2B RPG snapshot validates');
const panel=rpgAttributePanel();assert(panel.includes('Configure VIT reserve accounts'));assert(panel.includes('Monthly financial review'));assert(panel.includes('Adventurer'));
assert.equal(JSON.stringify({accounts,tx,budgets,statements,cardPayments}),financeBefore,'attribute calculation does not mutate financial data');
// VIT cannot use credit cards or other accounts as reserve accounts.
missionData.rpg.attributeSettings.reserveAccountIds=['cc1','other1'];
assert.equal(rpgComputeAttributes().values.vit,null,'unsupported reserve account types do not count');
// INT: distinct budgets plus reviews, capped independently.
missionData.rpg.reviewLedger=[1,2,3].map(i=>({id:'review-'+i,monthKey:'2026-0'+i,checkedItems:['transactions','budget','accounts'],completedAt:'2026-0'+i+'-28T00:00:00Z'}));
missionData.rpg.attributeSettings={reserveAccountIds:['bank1'],essentialExpenseCategories:['Food']};
assert.equal(rpgComputeAttributes().values.int,50,'two budget months plus three reviews');
// Class unlock: Merchant, Strategist, Alchemist, Guardian use criteria; Paladin uses statement allocations by due date.
missionData.rpg.attributes={formulaVersion:1,calculatedAt:'2026-12-30T00:00:00Z',values:{str:40,vit:50,int:60,end:10,luk:100},evidence:{settlementIds:[],budgetMonths:[],reviewEventIds:[],activeDays:[],explorationEventIds:[]},metrics:{achievedMonths:2,coverageMonths:2}};
missionData.rpg.reviewLedger=[1,2,3].map(i=>({id:'r'+i,monthKey:'2026-0'+i,checkedItems:['transactions','budget','accounts'],completedAt:'2026-0'+i+'-28T00:00:00Z'}));
budgets={'2026-10':{total:1000},'2026-11':{total:2000}};
statements=[1,2,3].map(i=>({id:'s'+i,accountId:'cc1',closingBalance:100,paymentDueDate:'2026-12-20'}));
cardPayments=statements.map((st,i)=>({id:'p'+i,date:i===0?'2026-12-21':'2026-12-10',allocations:[{statementId:st.id,amount:100}]}));
assert.equal(rpgClassEvidence().paidStatements,2,'payment after due date does not qualify for Paladin');
cardPayments[0].date='2026-12-10';
const unlocked=rpgUnlockClasses();assert.equal(unlocked.merchant,true);assert.equal(unlocked.guardian,true);assert.equal(unlocked.strategist,true);assert.equal(unlocked.alchemist,true);assert.equal(unlocked.paladin,true);
assert.equal(missionData.rpg.profile.unlockedClassIds.length,6);
const xpBefore=JSON.stringify(missionData.rpg.xpLedger),attrsBefore=JSON.stringify(missionData.rpg.attributes),financeBeforeSwitch=JSON.stringify({accounts,tx,budgets,statements,cardPayments});
rpgSwitchClass('merchant');assert.equal(missionData.rpg.profile.activeClassId,'merchant');assert.equal(JSON.stringify(missionData.rpg.xpLedger),xpBefore);assert.equal(JSON.stringify(missionData.rpg.attributes),attrsBefore);assert.equal(JSON.stringify({accounts,tx,budgets,statements,cardPayments}),financeBeforeSwitch);
// A monthly review is saved once per month and requires every applicable checklist item.
missionData.rpg.reviewLedger=[];document={getElementById:()=>({querySelectorAll:()=>['transactions','budget','accounts','statements'].map(value=>({value}))})};completeRpgMonthlyReview();assert.equal(missionData.rpg.reviewLedger.length,1);completeRpgMonthlyReview();assert.equal(missionData.rpg.reviewLedger.length,1,'refresh/second submission cannot duplicate monthly review');
// Without a credit card, statement review is explicitly stored as not applicable.
missionData.rpg.reviewLedger=[];accounts=accounts.filter(a=>a.type!=='creditCard');document={getElementById:()=>({querySelectorAll:()=>['transactions','budget','accounts'].map(value=>({value}))})};completeRpgMonthlyReview();assert.deepEqual(Array.from(missionData.rpg.reviewLedger[0].notApplicableItems),['statements']);
// Invalid class ids and malformed attribute values are rejected.
assert.equal(validRpgData({...migrated,profile:{...migrated.profile,activeClassId:'unknown',unlockedClassIds:['adventurer','unknown']}}),false);
const malformed=normalizeRpgData(migrated);malformed.attributes={formulaVersion:1,calculatedAt:'2026-12-30T00:00:00Z',values:{str:101,vit:null,int:0,end:0,luk:0},evidence:{settlementIds:[],budgetMonths:[],reviewEventIds:[],activeDays:[],explorationEventIds:[]},metrics:{}};assert.equal(validRpgData(malformed),false);
const freshProfile=emptyRpgData('2026-12-30T00:00:00.000Z');
assert.equal(freshProfile.schemaVersion,3,'new RPG state uses schema v3');
assert.equal(freshProfile.profile.characterName,'Adventurer');
assert.equal(freshProfile.profile.activeAvatarId,'default');
assert.deepEqual(Array.from(freshProfile.profile.customAvatars),[]);
assert.equal(validRpgData(freshProfile),true,'empty schema v3 profile validates');
const v2=JSON.parse(JSON.stringify(freshProfile));v2.schemaVersion=2;delete v2.profile.characterName;delete v2.profile.titleId;delete v2.profile.activeAvatarId;delete v2.profile.customAvatars;delete v2.profile.avatarOrder;
const migratedV2=normalizeRpgData(v2);
assert.equal(migratedV2.schemaVersion,3,'schema v2 migrates to v3');
assert.equal(migratedV2.profile.characterName,'Adventurer');
assert.equal(migratedV2.xpLedger.length,v2.xpLedger.length,'migration preserves XP ledger');
assert.equal(validRpgData(migratedV2),true,'migrated v2 data validates');
assert.equal(profileGraphemes('A'),1);
assert.equal(profileGraphemes('👩‍💻'),1,'emoji ZWJ sequence counts as one character');
assert.equal(validProfileName('  小勇者  ',2,20),true,'Unicode profile names are accepted after trim');
assert.equal(validProfileName('x',2,20),false,'too-short profile names are rejected');
assert.equal(validProfileName('   ',2,20),false,'blank profile names are rejected');
const invalidName=JSON.parse(JSON.stringify(freshProfile));invalidName.profile.characterName='x';
assert.equal(validRpgData(invalidName),false,'invalid character name is rejected');
const avatarMeta={id:'avatar-test',name:'Test Avatar',style:'custom',createdAt:'2026-12-30T00:00:00.000Z',updatedAt:'2026-12-30T00:00:00.000Z',mimeType:'image/webp',width:512,height:512};
const withAvatar=JSON.parse(JSON.stringify(freshProfile));withAvatar.profile.customAvatars=[avatarMeta];withAvatar.profile.avatarOrder=['avatar-test'];withAvatar.profile.activeAvatarId='avatar-test';withAvatar.profile.avatarId='avatar-test';
assert.equal(validRpgData(withAvatar),true,'custom avatar metadata and active selection validate');
const withSystemAvatar=JSON.parse(JSON.stringify(freshProfile));withSystemAvatar.profile.activeAvatarId='system:moon-mage';withSystemAvatar.profile.avatarId='system:moon-mage';
assert.equal(isSystemAvatarId('system:moon-mage'),true,'known system avatar IDs are recognized');
assert.equal(isSystemAvatarId('system:unknown'),false,'unknown system avatar IDs are rejected');
assert.equal(validRpgData(withSystemAvatar),true,'system avatar selection validates without custom image assets');
assert.equal(SYSTEM_AVATAR_CATALOG.length,8,'system avatar gallery contains eight starter presets');
assert.deepEqual(Array.from(new Set(SYSTEM_AVATAR_CATALOG.map(x=>x.style))).sort(),['Anime','Fantasy','Minimal','Pixel Art']);
assert(systemAvatarSVG('moon-mage').includes('<svg'),'system avatar artwork is rendered as inline SVG');
assert.equal(typeof openCharacterCropEditor,'function','crop editor is available');
assert.equal(typeof replaceCharacterAvatar,'function','existing custom avatar can be replaced');
const badOrder=JSON.parse(JSON.stringify(withAvatar));badOrder.profile.avatarOrder=['missing'];
assert.equal(validRpgData(badOrder),false,'avatar order cannot reference unknown IDs');
const overLimit=JSON.parse(JSON.stringify(freshProfile));overLimit.profile.customAvatars=Array.from({length:11},(_,i)=>({...avatarMeta,id:'a'+i}));overLimit.profile.avatarOrder=overLimit.profile.customAvatars.map(x=>x.id);
assert.equal(validRpgData(overLimit),false,'custom avatar limit is enforced');
console.log('PASS: Phase 2C schema v3, migration, grapheme validation, avatar metadata and order tests');
console.log('PASS: Phase 2B tests (migration, STR, VIT, INT, END, LUK, class unlocks, switching, financial isolation)');
`;
const context={require,console,Date,Math,Number,String,Set,Array,JSON};
vm.runInNewContext(source+'\n'+tests,context,{timeout:10000});
