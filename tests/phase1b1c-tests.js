// Pocket Ledger V1.8 Phase 1B/1C regression suite.
// Tests extract and execute the actual function bodies from index.html in isolated VM contexts.
const fs = require('fs');
const vm = require('vm');
const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
let passed = 0, failed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('PASS', name); }
  catch (error) { failed++; console.error('FAIL', name, '-', error.message); }
}
function assert(condition, message) { if (!condition) throw new Error(message || 'assertion failed'); }
function eq(actual, expected, message) { if (Math.abs(Number(actual) - Number(expected)) > 0.005) throw new Error(`${message}: expected ${expected}, got ${actual}`); }
function extractFunction(name) {
  const marker = `function ${name}(`;
  const start = html.indexOf(marker);
  if (start < 0) throw new Error(`Missing function ${name}`);
  const brace = html.indexOf('{', html.indexOf(')', start));
  let depth = 0, quote = null, escaped = false, lineComment = false, blockComment = false;
  for (let i = brace; i < html.length; i++) {
    const c = html[i], n = html[i + 1];
    if (lineComment) { if (c === '\n') lineComment = false; continue; }
    if (blockComment) { if (c === '*' && n === '/') { blockComment = false; i++; } continue; }
    if (quote) { if (escaped) escaped = false; else if (c === '\\') escaped = true; else if (c === quote) quote = null; continue; }
    if (c === '/' && n === '/') { lineComment = true; i++; continue; }
    if (c === '/' && n === '*') { blockComment = true; i++; continue; }
    if (c === '"' || c === "'" || c === '`') { quote = c; continue; }
    if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return html.slice(start, i + 1);
  }
  throw new Error(`Could not extract ${name}`);
}
function makeContext(extra = {}) {
  const ctx = { console, Math, Date, Number, String, Boolean, Array, Object, Set, Map, JSON, Infinity, ...extra };
  vm.createContext(ctx);
  return ctx;
}
function runFunctions(ctx, names) { vm.runInContext(names.map(extractFunction).join('\n'), ctx); }

// 1. Credit-card statement allocation and carried balance behavior.
{
  const statements = [
    { id: 'jan', accountId: 'card', periodEnd: '2026-01-31', closingBalance: 100, transactionIds: [], adjustmentSnapshot: [] },
    { id: 'feb', accountId: 'card', periodEnd: '2026-02-28', closingBalance: 150, transactionIds: [], adjustmentSnapshot: [] }
  ];
  const tx = [{ id: 'pay-feb', type: 'transfer', accountId: 'bank', toAccountId: 'card', amount: 150, date: '2026-03-05', status: 'posted' }];
  const cardPayments = [{ id: 'p1', transactionId: 'pay-feb', cardAccountId: 'card', amount: 150, allocations: [{ statementId: 'feb', amount: 150 }] }];
  const ctx = makeContext({ statements, tx, cardPayments, cardAdjustments: [], isCardRefund: t => t.type === 'income' && !!t.creditCardRefundId, roundMoney: n => Math.round((Number(n) + Number.EPSILON) * 100) / 100, today: () => '2026-03-10' });
  runFunctions(ctx, ['statementCredited', 'statementCarried', 'statementUnpaid', 'statementOutstanding', 'paymentStatusFor', 'paymentAllocationPlan']);
  test('payment allocated to February is not also credited to January', () => {
    eq(ctx.statementCredited(statements[0]), 0, 'January credited');
    eq(ctx.statementCredited(statements[1]), 150, 'February credited');
  });
  test('carried statement is not offered as a second payable balance', () => {
    assert(ctx.statementCarried(statements[0]) === true, 'January should be carried');
    eq(ctx.statementOutstanding(statements[0]), 0, 'January current outstanding');
    eq(ctx.statementOutstanding(statements[1]), 0, 'February current outstanding');
    assert(ctx.paymentStatusFor(statements[0]) === 'carried', 'January status should be carried');
    assert(ctx.paymentStatusFor(statements[1]) === 'paid', 'February status should be paid');
  });
  test('partial allocation reduces only the allocated statement', () => {
    cardPayments[0].allocations = [{ statementId: 'feb', amount: 40 }];
    eq(ctx.statementCredited(statements[0]), 0, 'January credited');
    eq(ctx.statementUnpaid(statements[1]), 110, 'February unpaid');
    assert(ctx.paymentStatusFor(statements[1]) === 'partiallyPaid', 'February status');
  });
  test('payment allocation preview respects latest open statement and leaves overpayment unallocated', () => {
    cardPayments[0].allocations = [];
    eq(ctx.paymentAllocationPlan('card', 200).allocations.length, 1, 'allocation count');
    eq(ctx.paymentAllocationPlan('card', 200).allocations[0].amount, 150, 'allocation amount');
    eq(ctx.paymentAllocationPlan('card', 200).unallocated, 50, 'unallocated overpayment');
  });
  test('legacy unallocated payment is assigned only to latest closed statement', () => {
    cardPayments.length = 0;
    eq(ctx.statementCredited(statements[0]), 0, 'old statement credit');
    eq(ctx.statementCredited(statements[1]), 150, 'latest statement credit');
  });
  test('post-statement refund and liability credit are not duplicated across old statements', () => {
    tx.push({ id: 'refund', type: 'income', accountId: 'card', amount: 20, date: '2026-03-06', status: 'posted', creditCardRefundId: 'rf1' });
    ctx.cardAdjustments.push({ id: 'adj', cardAccountId: 'card', date: '2026-03-07', liabilityDelta: -10 });
    eq(ctx.statementCredited(statements[0]), 0, 'January credit');
    eq(ctx.statementCredited(statements[1]), 180, 'February credit includes refund and adjustment');
  });
}

// 2. Statement generation calculation: previous balance, purchases, fees, refunds, payments, adjustments.
{
  const card = { id: 'card', type: 'creditCard', openingBalance: 100 };
  const accounts = [card];
  const tx = [
    { id: 'old-purchase', type: 'expense', accountId: 'card', amount: 50, date: '2026-01-05', status: 'posted' },
    { id: 'old-refund', type: 'income', accountId: 'card', amount: 5, date: '2026-01-08', status: 'posted', creditCardRefundId: 'rf-old' },
    { id: 'old-payment', type: 'transfer', accountId: 'bank', toAccountId: 'card', amount: 20, date: '2026-01-12', status: 'posted' },
    { id: 'purchase', type: 'expense', accountId: 'card', amount: 200, date: '2026-02-10', status: 'posted' },
    { id: 'pending', type: 'expense', accountId: 'card', amount: 99, date: '2026-02-11', status: 'pending' },
    { id: 'fee', type: 'expense', accountId: 'card', amount: 10, date: '2026-02-12', status: 'posted', creditCardFeeId: 'fee1' },
    { id: 'refund', type: 'income', accountId: 'card', amount: 30, date: '2026-02-13', status: 'posted', creditCardRefundId: 'rf1' },
    { id: 'payment', type: 'transfer', accountId: 'bank', toAccountId: 'card', amount: 50, date: '2026-02-14', status: 'posted' },
    { id: 'credit-return', type: 'transfer', accountId: 'card', toAccountId: 'bank', amount: 5, date: '2026-02-15', status: 'posted' }
  ];
  const ctx = makeContext({ accounts, tx, statements: [], cardAdjustments: [
    { id: 'old-adj', cardAccountId: 'card', date: '2026-01-20', liabilityDelta: 10 },
    { id: 'adj', cardAccountId: 'card', date: '2026-02-16', liabilityDelta: 20 }
  ], isCardRefund: t => t.type === 'income' && !!t.creditCardRefundId, roundMoney: n => Math.round((Number(n) + Number.EPSILON) * 100) / 100,
    latestClosedCycle: () => ({ periodStart: '2026-02-01', periodEnd: '2026-02-28', paymentDueDate: '2026-03-15' }), statementFor: () => null,
    statementTransactions: (c, start, end) => tx.filter(t => (String(t.accountId) === c.id || (t.type === 'transfer' && String(t.toAccountId) === c.id)) && t.date >= start && t.date <= end && t.status !== 'pending').sort((a,b)=>a.date.localeCompare(b.date))
  });
  runFunctions(ctx, ['buildStatement']);
  test('statement build includes only posted transactions and all liability components once', () => {
    const result = ctx.buildStatement(card).statement;
    eq(result.previousBalance, 135, 'previous balance');
    eq(result.purchases, 200, 'purchases');
    eq(result.fees, 10, 'fees');
    eq(result.refunds, 30, 'refunds');
    eq(result.payments, 50, 'payments');
    eq(result.adjustments, 20, 'adjustments');
    eq(result.closingBalance, 290, 'closing balance');
    assert(!result.transactionIds.includes('pending'), 'pending purchase must not be snapshotted');
  });
}

// 3. Backup validation: strict dates, statement links, payment allocation integrity, legacy compatibility.
{
  const ctx = makeContext({ isBackupRefund: t => t && t.type === 'income' && !!t.creditCardRefundId, QUEST_DAILY_TASKS: [{id:'ledger-check'},{id:'spending-scout'},{id:'budget-radar'},{id:'savings-signal'}], isValidISODate: value => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [y,m,d] = value.split('-').map(Number); if (y<1000||m<1||m>12||d<1) return false;
    const leap=y%4===0&&(y%100!==0||y%400===0); return d <= [31,leap?29:28,31,30,31,30,31,31,30,31,30,31][m-1];
  }});
  runFunctions(ctx, ['validMissionData','validateBackup']);
  const base = () => ({ app: 'Pocket Ledger', version: '1.7-old', accounts: [
    { id: 'bank', name: 'Bank', type: 'bank', openingBalance: 1000 },
    { id: 'card', name: 'Card', type: 'creditCard', bankName: 'Bank', cardName: 'Visa', creditLimit: 5000, statementDay: 28, paymentDueDay: 15, openingBalance: 0 }
  ], transactions: [], budgets: {}, creditCardStatements: [], creditCardPayments: [], creditCardAdjustments: [], creditCardBalanceRefunds: [], recurringRules: [], recurringOccurrences: [] });
  test('legacy backup without settlement data remains valid', () => assert(ctx.validateBackup(base()).ok, 'legacy backup should pass'));
  test('impossible calendar date is rejected', () => { const b=base(); b.transactions=[{id:'bad',type:'expense',amount:1,accountId:'bank',date:'2026-02-31'}]; assert(!ctx.validateBackup(b).ok, 'impossible date should fail'); });
  test('invalid statement period is rejected', () => { const b=base(); b.creditCardStatements=[{id:'s',accountId:'card',periodStart:'2026-02-31',periodEnd:'2026-03-01',closingBalance:10}]; assert(!ctx.validateBackup(b).ok, 'bad statement date should fail'); });
  test('payment allocations cannot exceed payment amount or statement closing balance', () => { const b=base(); b.creditCardStatements=[{id:'s',accountId:'card',periodStart:'2026-01-01',periodEnd:'2026-01-31',closingBalance:100}]; b.transactions=[{id:'p-tx',type:'transfer',amount:120,accountId:'bank',toAccountId:'card',date:'2026-02-02',creditCardPaymentId:'p'}]; b.creditCardPayments=[{id:'p',transactionId:'p-tx',cardAccountId:'card',bankAccountId:'bank',amount:120,date:'2026-02-02',allocations:[{statementId:'s',amount:120}]}]; assert(!ctx.validateBackup(b).ok, 'over allocation should fail'); });
  test('duplicate statement allocation within one payment is rejected', () => { const b=base(); b.creditCardStatements=[{id:'s',accountId:'card',periodStart:'2026-01-01',periodEnd:'2026-01-31',closingBalance:100}]; b.transactions=[{id:'p-tx',type:'transfer',amount:50,accountId:'bank',toAccountId:'card',date:'2026-02-02',creditCardPaymentId:'p'}]; b.creditCardPayments=[{id:'p',transactionId:'p-tx',cardAccountId:'card',bankAccountId:'bank',amount:50,date:'2026-02-02',allocations:[{statementId:'s',amount:20},{statementId:'s',amount:30}]}]; assert(!ctx.validateBackup(b).ok, 'duplicate allocation should fail'); });
  test('new settlement data is accepted when structurally valid', () => { const b=base(); b.missions={settlements:[{id:'settlement-2026-01-r1',monthKey:'2026-01',revision:1,kind:'original',createdAt:'2026-02-01T00:00:00.000Z',fingerprint:'{}',snapshot:{monthKey:'2026-01',periodStart:'2026-01-01',periodEnd:'2026-01-31',financials:{netSavings:100}}}]}; assert(ctx.validateBackup(b).ok, 'valid settlement backup should pass'); });
  test('malformed settlement history is rejected by backup validation', () => { const b=base(); b.missions={settlements:[{id:'s',monthKey:'2026-01',revision:1,kind:'original',createdAt:'x',fingerprint:'f',snapshot:{monthKey:'2026-01',periodStart:'2026-01-01',periodEnd:'2026-01-31',financials:{}}}]}; assert(!ctx.validateBackup(b).ok, 'invalid settlement snapshot should fail'); });
  test('impossible recurring start date is rejected', () => { const b=base(); b.recurringRules=[{id:'r1',type:'expense',frequency:'monthly',postingMode:'confirm',amount:10,accountId:'bank',startDate:'2026-02-31'}]; assert(!ctx.validateBackup(b).ok, 'invalid recurring date should fail'); });
  test('malformed optional statement array is rejected without throwing', () => { const b=base(); b.creditCardStatements='not-an-array'; const result=ctx.validateBackup(b); assert(!result.ok && result.errors.some(x=>x.includes('creditCardStatements')), 'malformed statements should fail cleanly'); });
  test('null allocation entries are rejected without throwing', () => { const b=base(); b.creditCardStatements=[{id:'s',accountId:'card',periodStart:'2026-01-01',periodEnd:'2026-01-31',closingBalance:100}]; b.transactions=[{id:'p-tx',type:'transfer',amount:50,accountId:'bank',toAccountId:'card',date:'2026-02-02',creditCardPaymentId:'p'}]; b.creditCardPayments=[{id:'p',transactionId:'p-tx',cardAccountId:'card',bankAccountId:'bank',amount:50,date:'2026-02-02',allocations:[null]}]; const result=ctx.validateBackup(b); assert(!result.ok, 'null allocation should fail'); });
}

// 4. Recurring schedule date generation and duplicate prevention.
{
  const ctx = makeContext({ isoDate: d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}` });
  runFunctions(ctx, ['addMonthsClamped', 'addYearsClamped', 'occurrenceDates']);
  test('monthly recurring dates preserve the intended 31st across short months', () => {
    const dates = ctx.occurrenceDates({startDate:'2026-01-31',frequency:'monthly'},'2026-04-30');
    assert(JSON.stringify(dates) === JSON.stringify(['2026-01-31','2026-02-28','2026-03-31','2026-04-30']), JSON.stringify(dates));
  });
  test('yearly recurring dates clamp leap day safely', () => {
    const dates = ctx.occurrenceDates({startDate:'2024-02-29',frequency:'yearly'},'2028-03-01');
    assert(JSON.stringify(dates) === JSON.stringify(['2024-02-29','2025-02-28','2026-02-28','2027-02-28','2028-02-29']), JSON.stringify(dates));
  });
  const runCtx=makeContext({
    today:()=> '2026-03-31', isoDate:d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,
    accounts:[{id:'bank',type:'bank',active:true}], tx:[], recurringOccurrences:[],
    recurringRules:[
      {id:'auto',active:true,type:'expense',frequency:'monthly',postingMode:'auto',startDate:'2026-01-31',amount:10,accountId:'bank',category:'Food'},
      {id:'confirm',active:true,type:'expense',frequency:'monthly',postingMode:'confirm',startDate:'2026-01-31',amount:20,accountId:'bank',category:'Food'}
    ], accountIsActive:()=>true, saveRecurring:()=>{}, save:()=>{}, render:()=>{}, renderRecurring:()=>{}, alert:()=>{}
  });
  runFunctions(runCtx,['addMonthsClamped','addYearsClamped','occurrenceDates','generateRecurring']);
  test('recurring catch-up generates each due date once and does not duplicate on relaunch',()=>{
    runCtx.generateRecurring(true);
    assert(runCtx.recurringOccurrences.length===6,'expected six occurrence records');
    assert(runCtx.tx.length===3,'only auto-post rules should create transactions');
    assert(runCtx.recurringOccurrences.filter(x=>x.status==='awaiting').length===3,'confirm rules should remain awaiting');
    runCtx.generateRecurring(true);
    assert(runCtx.recurringOccurrences.length===6&&runCtx.tx.length===3,'second launch duplicated records');
  });
}

// 5. Immutable settlement and amended settlement behavior.
{
  const ctx = makeContext({
    missionData: { months: {'2026-11': {target:200,reward:'Dinner',source:'manual'}}, hud:{reserve:null}, settlements:[] },
    tx: [
      {id:'inc',type:'income',amount:500,accountId:'bank',date:'2026-11-05',status:'posted'},
      {id:'exp',type:'expense',amount:250,accountId:'bank',date:'2026-11-10',status:'posted'}
    ], accounts: [{id:'bank',type:'bank',openingBalance:1000}], budgets: {'2026-11':{total:200}}, cardAdjustments: [],
    today: () => '2026-12-29', month: d => String(d).slice(0,7),
    shiftDay: (day,delta) => { const [y,m,d]=day.split('-').map(Number),dt=new Date(y,m-1,d+delta,12);return `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`; },
    roundMoney: n => Math.round((Number(n)+Number.EPSILON)*100)/100,
    financialDateIncluded: (d,asOf) => !asOf || String(d)<=String(asOf),
    saveMissions: () => {}, reserveMaxHp: () => null,
    missionBudget: key => Number(ctx.budgets[key]?.total||0), budgetSourceMonth: key => Object.keys(ctx.budgets).filter(x=>x<=key).sort().pop()||null,
    netAssets: () => 1250
  });
  runFunctions(ctx, ['getTransactionTotals','getPeriodTotals','missionOverBudget','settlementMonthEnd','settlementSource','settlementStatus','recordMonthlySettlement','ensureMonthlySettlement']);
  // The source uses the real as-of-aware calculator; supply its balance dependency.
  ctx.isCardRefund = t => t.type === 'income' && !!t.creditCardRefundId;
  ctx.roundMoney = n => Math.round((Number(n)+Number.EPSILON)*100)/100;
  ctx.getTransactionTotals = function(list, options={}) { const rows=list.filter(t=>!options.asOfDate||t.date<=options.asOfDate); const inc=rows.filter(t=>t.type==='income'&&!ctx.isCardRefund(t)&&t.status!=='pending').reduce((n,t)=>n+t.amount,0);const gross=rows.filter(t=>t.type==='expense'&&t.status!=='pending').reduce((n,t)=>n+t.amount,0);const refunds=rows.filter(ctx.isCardRefund).reduce((n,t)=>n+t.amount,0);return {inc:ctx.roundMoney(inc),exp:ctx.roundMoney(gross-refunds),grossExpenses:ctx.roundMoney(gross),refunds:ctx.roundMoney(refunds)};};
  ctx.getPeriodTotals = (key,options={}) => ctx.getTransactionTotals(ctx.tx.filter(t=>t.date.slice(0,7)===key),options);
  ctx.missionOverBudget = (key,asOf) => Math.max(0,ctx.getPeriodTotals(key,{asOfDate:asOf}).exp-ctx.missionBudget(key));
  ctx.netAssets = () => 1250;
  ctx.missionBudget = key => Number(ctx.budgets[ctx.budgetSourceMonth(key)]?.total||0);
  ctx.budgetSourceMonth = key => Object.keys(ctx.budgets).filter(x=>x<=key).sort().pop()||null;
  ctx.money = n => `RM ${Number(n).toFixed(2)}`; ctx.esc = s => String(s); ctx.month = d => String(d).slice(0,7);
  test('month-end snapshot records net savings, target and budget values', () => {
    const record=ctx.recordMonthlySettlement('2026-11');
    assert(record && record.kind==='original' && record.revision===1, 'original record');
    eq(record.snapshot.financials.netSavings,250,'net savings');
    eq(record.snapshot.budget.overBudget,50,'budget overrun');
  });
  test('later transaction change creates an amended snapshot without overwriting original', () => {
    const original=ctx.missionData.settlements[0];
    ctx.tx.push({id:'exp2',type:'expense',amount:20,accountId:'bank',date:'2026-11-20',status:'posted'});
    const status=ctx.settlementStatus('2026-11'); assert(status.changed,'change should be detected');
    const amended=ctx.recordMonthlySettlement('2026-11');
    assert(amended.kind==='amended'&&amended.revision===2,'revision 2 should be amended');
    assert(ctx.missionData.settlements[0]===original,'original object must remain unchanged');
    eq(original.snapshot.financials.netSavings,250,'original net savings preserved');
    eq(amended.snapshot.financials.netSavings,230,'amended net savings');
  });
  test('unchanged settlement is idempotent and does not create duplicate revisions', () => {
    const before=ctx.missionData.settlements.length; const latest=ctx.recordMonthlySettlement('2026-11');
    assert(latest.revision===2,'latest revision'); eq(ctx.missionData.settlements.length,before,'revision count');
  });
  test('month rollover helper creates an original once and is idempotent',()=>{
    const before=ctx.missionData.settlements.length;
    ctx.ensureMonthlySettlement('2026-10');
    eq(ctx.missionData.settlements.length,before+1,'first auto settlement');
    ctx.ensureMonthlySettlement('2026-10');
    eq(ctx.missionData.settlements.length,before+1,'duplicate auto settlement');
  });
}


// 6. Historical reserve replay and settlement opening/closing HP.
{
  const ctx = makeContext({
    accounts: [{id:'bank',type:'bank',openingBalance:5000}],
    tx: [
      {id:'early',type:'expense',amount:150,accountId:'bank',date:'2026-11-10',status:'posted'},
      {id:'late',type:'expense',amount:100,accountId:'bank',date:'2026-11-30',status:'posted'}
    ],
    budgets: {'2026-11':{total:100}}, cardAdjustments: [],
    missionData: {months:{'2026-11':{target:200,reward:'Dinner',source:'manual'}},hud:{reserve:{initialBalance:1000,maxHp:1000,startMonth:'2026-11',startDate:'2026-11-01',baselineOverBudget:0,topUps:[]}},settlements:[]},
    today:()=> '2026-12-29', month:d=>String(d).slice(0,7), saveMissions:()=>{},
    roundMoney:n=>Math.round((Number(n)+Number.EPSILON)*100)/100,
    financialDateIncluded:(d,asOf)=>!asOf||String(d)<=String(asOf), isCardRefund:t=>t.type==='income'&&!!t.creditCardRefundId,
    budgetSourceMonth:key=>Object.keys(ctx.budgets).filter(x=>x<=key&&Number(ctx.budgets[x]?.total)>0).sort().pop()||null,
    missionBudget:key=>Number(ctx.budgets[ctx.budgetSourceMonth(key)]?.total||0)
  });
  runFunctions(ctx, ['financialDateIncluded','bal','totalAssets','totalCardLiabilities','netAssets','getTransactionTotals','getPeriodTotals','missionExpense','missionOverBudget','reserveMaxHp','reserveLedger','shiftDay','settlementMonthEnd','settlementSource']);
  test('historical HP replay excludes transactions after its as-of date',()=>{
    eq(ctx.reserveLedger('2026-11-20').hp,950,'HP as of Nov 20');
    eq(ctx.reserveLedger('2026-11-30').hp,850,'HP as of Nov 30');
  });
  test('first reserve month settlement uses initial reserve as opening HP',()=>{
    const snap=ctx.settlementSource('2026-11');
    eq(snap.reserve.openingHp,1000,'opening HP');
    eq(snap.reserve.closingHp,850,'closing HP');
    eq(snap.budget.overBudget,150,'month over budget');
    assert(snap.settlementState==='goal-not-reached','goal state');
  });
  test('settlement before reserve creation records no HP instead of a false zero reserve',()=>{
    const snap=ctx.settlementSource('2026-10');
    assert(snap.reserve.openingHp===null&&snap.reserve.closingHp===null,'HP should be not applicable before reserve existed');
  });
}

// 7. Settlement backup schema and local normalization retain immutable revisions.
{
  const QUEST_DAILY_TASKS=[{id:'ledger-check'},{id:'spending-scout'},{id:'budget-radar'},{id:'savings-signal'}];
  const ctx=makeContext({QUEST_DAILY_TASKS,RPG_CLASS_CATALOG:{adventurer:{name:'Adventurer'}},isValidISODate:value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&!Number.isNaN(Date.parse(value)),validAvatar:()=>false,cleanSkills:()=>[],cleanQuests:()=>({}),validDay:()=>false,cleanDays:()=>[]});
  runFunctions(ctx,['emptyRpgData','validRpgData','normalizeRpgData','emptyMissionData','validMissionData','normalizeMissionData']);
  const valid={months:{},settlements:[{id:'s1',monthKey:'2026-11',revision:1,kind:'original',createdAt:'2026-12-01T00:00:00.000Z',fingerprint:'f1',snapshot:{monthKey:'2026-11',periodStart:'2026-11-01',periodEnd:'2026-11-30',financials:{netSavings:250}}},{id:'s2',monthKey:'2026-11',revision:2,kind:'amended',createdAt:'2026-12-02T00:00:00.000Z',fingerprint:'f2',snapshot:{monthKey:'2026-11',periodStart:'2026-11-01',periodEnd:'2026-11-30',financials:{netSavings:230}}}]};
  test('settlement validator accepts original plus amended history',()=>assert(ctx.validMissionData(valid),'valid settlement history rejected'));
  test('settlement validator rejects duplicate revisions',()=>{const bad=JSON.parse(JSON.stringify(valid));bad.settlements[1].revision=1;assert(!ctx.validMissionData(bad),'duplicate revision should fail')});
  test('mission normalizer preserves settlement history',()=>{const normalized=ctx.normalizeMissionData(valid);assert(normalized.settlements.length===2,'settlements not preserved');assert(normalized.settlements[0].kind==='original'&&normalized.settlements[1].kind==='amended','revision kinds lost')});
  test('legacy mission data receives an empty settlement list',()=>{const normalized=ctx.normalizeMissionData({months:{}});assert(Array.isArray(normalized.settlements)&&normalized.settlements.length===0,'legacy default missing')});
  test('legacy mission data initializes RPG progression as Adventurer',()=>{const normalized=ctx.normalizeMissionData({months:{}});assert(normalized.rpg.profile.activeClassId==='adventurer'&&normalized.rpg.xpLedger.length===0,'Adventurer migration missing')});
  test('RPG progression data passes backup validation',()=>{const withRpg={...valid,rpg:ctx.emptyRpgData('2026-12-30T00:00:00.000Z')};assert(ctx.validMissionData(withRpg),'valid RPG data rejected')});
  test('malformed RPG XP ledger is rejected by backup validation',()=>{const withRpg={...valid,rpg:ctx.emptyRpgData('2026-12-30T00:00:00.000Z')};withRpg.rpg.xpLedger=[{eventId:'bad',sourceType:'quest',sourceId:'x',xp:-5,awardedAt:'2026-12-30T00:00:00Z',rulesVersion:1}];assert(!ctx.validMissionData(withRpg),'negative XP should be rejected')});
}

console.log(`\nPhase 1B/1C regression results: ${passed} passed, ${failed} failed.`);
if (failed) process.exit(1);
