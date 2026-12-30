// Isolated regression checks against function bodies extracted from index.html.
const fs = require('fs');
const vm = require('vm');
const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
function fn(name) {
  const marker = `function ${name}(`;
  const start = html.indexOf(marker);
  if (start < 0) throw new Error(`Missing function ${name}`);
  if (name === 'reserveLedger') return html.slice(start, html.indexOf('\nfunction healState', start));
  const signatureEnd = html.indexOf('){', start);
  const brace = signatureEnd >= 0 ? signatureEnd + 1 : html.indexOf('{', start);
  let depth = 0, quote = null, escaped = false, template = false;
  for (let i = brace; i < html.length; i++) {
    const c = html[i];
    if (quote) { if (escaped) escaped = false; else if (c === '\\') escaped = true; else if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'" || c === '`') { quote = c; continue; }
    if (c === '{') depth++;
    if (c === '}' && --depth === 0) return html.slice(start, i + 1);
  }
  throw new Error(`Could not extract ${name}`);
}
const names = ['financialDateIncluded','roundMoney','isCardRefund','bal','totalAssets','totalCardLiabilities','netAssets','getTransactionTotals','totals','getPeriodTotals','getAccountBalances','getNetAssets','missionBudget','missionExpense','missionOverBudget','reserveMaxHp','netAssetsAt','reserveLedger','hasPostedExpenseOn','hasPendingExpenseOn','hasExpenseOn','isCheckedIn','isSafeDay','safeDays'];
const ctx = {
  accounts: [], tx: [], cardAdjustments: [], budgets: {}, missionData: {hud:{reserve:{initialBalance:100,maxHp:100,startMonth:'2026-12',startDate:'2026-12-01',baselineOverBudget:0,topUps:[]}},camp:{checkins:['2026-12-10']}},
  today: ()=>'2026-12-20', month: d=>String(d).slice(0,7), saveMissions:()=>{}, budgetSourceMonth: m=>m,
  reserveMaxHp: undefined,
  console
};
ctx.roundMoney = v => Math.round((Number(v)+Number.EPSILON)*100)/100;
ctx.shiftDay = (d,n)=>{const [y,m,day]=d.split('-').map(Number);const x=new Date(y,m-1,day+n,12);return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`};
ctx.previousMonthKey = ()=> '2026-11';
vm.createContext(ctx);
vm.runInContext(names.map(fn).join('\n'), ctx);
function eq(actual, expected, label) { if (Math.abs(actual-expected)>0.001) throw new Error(`${label}: expected ${expected}, got ${actual}`); console.log('PASS',label); }
ctx.accounts = [{id:'bank',type:'bank',openingBalance:1000},{id:'card',type:'creditCard',openingBalance:0}];
ctx.tx = [
 {id:'p',type:'expense',amount:80,accountId:'card',date:'2026-12-10',status:'pending'},
 {id:'c',type:'expense',amount:100,accountId:'card',date:'2026-12-11',status:'posted'},
 {id:'i',type:'income',amount:300,accountId:'bank',date:'2026-12-12',status:'posted'},
 {id:'t',type:'transfer',amount:50,accountId:'bank',toAccountId:'card',date:'2026-12-13',status:'posted'},
 {id:'r',type:'income',amount:20,accountId:'card',date:'2026-12-14',status:'posted',creditCardRefundId:'r',originalTransactionId:'c'},
 {id:'future',type:'expense',amount:200,accountId:'bank',date:'2026-12-30',status:'posted'}
];
ctx.cardAdjustments=[];
eq(ctx.bal(ctx.accounts[1]),30,'pending purchase excluded; posted purchase, repayment and refund included');
eq(ctx.bal(ctx.accounts[0],'2026-12-20'),1250,'as-of bank balance excludes future transaction');
const totals=ctx.getTransactionTotals(ctx.tx);
eq(totals.inc,300,'card refund excluded from income');
eq(totals.exp,280,'refund deducted from posted expense; pending excluded; future-dated expense remains in full-period total');
eq(ctx.getPeriodTotals('2026-12',{asOfDate:'2026-12-20'}).exp,80,'period totals honor as-of date');
ctx.tx = [{id:'today',type:'expense',amount:150,accountId:'bank',date:'2026-12-10',status:'posted'},{id:'future',type:'expense',amount:200,accountId:'bank',date:'2026-12-30',status:'posted'}];
ctx.budgets={'2026-12':{total:100}};
ctx.missionData.hud.reserve={initialBalance:100,maxHp:100,startMonth:'2026-12',startDate:'2026-12-01',baselineOverBudget:0,topUps:[]};
eq(ctx.reserveLedger().hp,50,'current-month HP excludes future-dated spending');
ctx.tx=[{type:'expense',amount:10,accountId:'card',date:'2026-12-10',status:'pending'}];
eq(ctx.isSafeDay('2026-12-10')?1:0,1,'Pending purchase does not break Safe Day');
ctx.tx.push({type:'expense',amount:10,accountId:'bank',date:'2026-12-10',status:'posted'});
eq(ctx.isSafeDay('2026-12-10')?1:0,0,'Posted expense breaks Safe Day');
console.log('All Phase 1A isolated tests passed.');
