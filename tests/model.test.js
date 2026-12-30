import test from 'node:test';
import assert from 'node:assert/strict';
import {METHODS,CATS,PC_CATS,NPC_CATS,DEPTS,TEAMS,defaults,calculate,teamPlan,ACTUAL,prior,priorTeam,sum,validate,revenuePlan,SEGMENTS,ASSETS,PROJECT_PHASE} from '../dist/model.js';
const near=(a,b,msg='')=>assert.ok(Math.abs(a-b)<.00001,`${msg}: ${a} ≠ ${b}`);
test('project seasonal profile sums to one',()=>{near(sum(PROJECT_PHASE),1);});
test('base revenue plan: EUR 2.4bn opening AuM, eight segments, about EUR 9.6m revenue',()=>{
 const r=revenuePlan(defaults());assert.equal(r.segments.length,8);assert.equal(new Set(SEGMENTS.map(g=>g.asset+g.channel)).size,8);
 near(r.opening,2.4e9);assert.ok(Math.abs(r.revenue-9.6e6)<50000,'revenue '+r.revenue);assert.ok(r.performanceFees<r.revenue*.05);
});
test('AuM rolls forward: previous + net new money + market performance, in every segment and month',()=>{
 const r=revenuePlan(defaults());
 for(const g of r.segments)g.months.forEach((m,i)=>{near(m.closing,m.opening+m.flow+m.market);if(i)near(m.opening,g.months[i-1].closing);});
 near(r.closing,r.opening+r.flow+r.market);near(r.closing,r.months[11].closing);near(r.flow,72e6);
});
test('management fee = average monthly AuM x bps / 12, checked by hand',()=>{
 const s=defaults();s.segments.forEach(g=>{g.aumM=0;g.flowM=0;});s.performanceFees=0;s.market.equity=0;
 Object.assign(s.segments[0],{aumM:100,flowM:12,feeBps:60});
 const r=revenuePlan(s);near(r.months[0].closing,101e6);near(r.months[0].average,100.5e6);near(r.months[0].managementFee,50250);
 near(r.average,106e6);near(r.managementFees,636000);near(r.feeMarginBps,60);
});
test('annual market performance compounds to the stated rate and hits only its own asset class',()=>{
 const s=defaults();s.segments.forEach(g=>g.flowM=0);const before=revenuePlan(s);s.market.equity=-20;const after=revenuePlan(s);
 after.segments.forEach((g,i)=>g.asset==='equity'?near(g.closing,g.opening*.8):near(g.closing,before.segments[i].closing));
 assert.ok(after.revenue<before.revenue);
});
test('performance fees fall in December and stay out of the fee margin',()=>{
 const s=defaults(),a=revenuePlan(s);s.performanceFees+=100000;const b=revenuePlan(s);
 near(b.revenue-a.revenue,100000);near(b.months[11].revenue-a.months[11].revenue,100000);near(b.months[10].revenue,a.months[10].revenue);near(a.feeMarginBps,b.feeMarginBps);
});
test('all five methods use the same revenue, month by month',()=>{
 const s=defaults();s.units=1;s.segments[3].feeBps=20;const plan=revenuePlan(s);
 for(const {id} of METHODS){const r=calculate(s,id);near(r.revenue,plan.revenue);r.monthly.forEach((m,i)=>near(m.budgetRevenue,plan.months[i].revenue));}
});
test('every method reconciles departments, categories, months and profit',()=>{
 for(const {id} of METHODS){const s=defaults();s.method=id;const r=calculate(s);near(r.cost,sum(r.departments.map(d=>d.cost)));near(r.cost,sum(r.monthly.map(m=>m.budgetCost)));near(r.revenue,sum(r.monthly.map(m=>m.budgetRevenue)));near(r.profit,r.revenue-r.cost);near(r.forecastProfit,r.forecastRevenue-r.forecastCost);for(const d of r.teams)for(const c of CATS)near(d.categories[c],sum(d.monthly[c]),id+' '+c);assert.equal(validate(s).length,0);}
});
test('bottom-up workforce formula uses loaded pay and fractional FTE',()=>{const s=defaults();const d=s.teams.find(t=>t.id==='sales');d.heads=21;d.workload=50;d.hires=2;d.hireMonth=7;const p=teamPlan(s,d);near(p.avgFte,11.5);near(p.endFte,12.5);near(p.categories.personnel,11.5*80000*1.03*1.22);near(p.categories.external,.5*200*650);});
test('January vs December hires cost 12 months vs one month',()=>{const s=defaults(),d=s.teams[0];d.heads=0;d.hires=3;d.hireMonth=1;const a=teamPlan(s,d);d.hireMonth=12;const b=teamPlan(s,d);near(a.categories.personnel,12*b.categories.personnel);near(b.monthly.personnel[10],0);near(b.avgFte,.25);near(b.endFte,3);});
test('top-down ceiling allocates exactly, even if weights do not sum to 100',()=>{const s=defaults();s.method='topdown';s.costCap=1234567;s.teams.forEach((d,i)=>d.weight=i+1);const r=calculate(s);near(r.cost,1234567);near(r.departments[0].cost,1234567/28);near(r.departments[4].cost,1234567*18/28);});
test('driver model links volume, rates, workload, projects and timed seat costs',()=>{const s=defaults();s.method='driver';s.units=500;s.vendorUnit=200;s.projectUnit=50000;s.teams[0].hires=4;s.teams[0].hireMonth=10;const r=calculate(s),d=r.departments[0];near(d.categories.vendor,500*.29*200);near(d.categories.project,50000);near(d.categories.other,13*350*12+s.teams[0].fixedOther);near(d.categories.it,13*250*12+s.teams[0].fixedIt);near(r.teams[0].monthly.other[9]-r.teams[0].monthly.other[8],4*350);near(r.teams[0].monthly.it[9]-r.teams[0].monthly.it[8],4*250);});
test('incremental uplifts compound category and department adjustments',()=>{const s=defaults();s.method='incremental';s.uplifts.personnel=10;s.teams[0].adjust=-5;const r=calculate(s);near(r.departments[0].categories.personnel,priorTeam(TEAMS[0]).personnel*1.1*.95);near(r.avgFte,45);s.uplifts=Object.fromEntries(CATS.map(k=>[k,0]));s.teams[0].adjust=0;near(calculate(s).cost,prior().cost);});
test('zero-based excludes unapproved packages and capacity without changing actuals',()=>{const s=defaults();s.method='zero';const before=calculate(s);for(const d of s.teams)for(const c of CATS)d.approved[c]=false;const after=calculate(s);near(after.cost,0);near(after.avgFte,0);near(after.externalFte,0);near(after.ytdCost,before.ytdCost);s.teams[0].approved.vendor=true;near(calculate(s).cost,s.teams[0].vendor);});
test('actuals stay invariant across all methods, assumptions, and forecast adjustments',()=>{const s=defaults(),before=calculate(s);s.segments.forEach(g=>{g.aumM=0;g.flowM=0;});s.performanceFees=0;for(const k of Object.keys(ASSETS))s.market[k]=-50;s.payRise=80;s.units=0;s.forecastCost=100;s.forecastRevenue=-100;for(const {id}of METHODS){const r=calculate(s,id);near(r.ytdCost,before.ytdCost);near(r.ytdRevenue,before.ytdRevenue);}});
test('forecast uses actuals only for closed months and adjustments only for open months',()=>{const s=defaults();s.cutoff=6;s.forecastRevenue=10;s.forecastCost=-5;const r=calculate(s);near(r.forecastRevenue,r.ytdRevenue+(r.revenue-r.ytdBudgetRevenue)*1.1);near(r.forecastCost,r.ytdCost+(r.cost-r.ytdBudgetCost)*.95);for(let i=0;i<6;i++){near(r.monthly[i].forecastRevenue,ACTUAL.revenue[i]);near(r.monthly[i].forecastCost,r.monthly[i].actualCost);}});
test('cutoff endpoints, zero revenue, zero budgets and negative margin remain finite',()=>{for(const {id}of METHODS){const s=defaults();s.method=id;s.cutoff=0;s.segments.forEach(g=>{g.aumM=0;g.flowM=0;});s.performanceFees=0;s.units=0;s.forecastRevenue=0;s.forecastCost=0;let r=calculate(s);near(r.forecastRevenue,r.revenue);near(r.forecastCost,r.cost);assert.equal(r.margin,null);assert.equal(r.aum.feeMarginBps,null);s.cutoff=12;r=calculate(s);near(r.forecastRevenue,r.ytdRevenue);near(r.forecastCost,r.ytdCost);assert.ok(Number.isFinite(r.profit));}const s=defaults();s.method='topdown';s.costCap=0;near(calculate(s).cost,0);});
test('validation rejects invalid numeric values and unusable allocations',()=>{const s=defaults();s.forecastCost=-101;assert.ok(validate(s).length);s.forecastCost=NaN;assert.ok(validate(s).length);s.forecastCost=0;s.method='driver';s.teams.forEach(d=>d.weight=0);assert.ok(validate(s).length);});
test('validation rejects unusable revenue inputs, including outflows larger than AuM',()=>{
 const bad=f=>{const s=defaults();f(s);assert.ok(validate(s).length,f.toString());};
 bad(s=>s.segments[0].aumM=-1);bad(s=>s.segments[0].feeBps=NaN);bad(s=>s.market.equity=-101);bad(s=>delete s.market);bad(s=>s.segments.pop());bad(s=>delete s.segments);bad(s=>s.performanceFees=-1);
 bad(s=>s.segments[6].flowM=-100);
 const s=defaults();s.market.equity=-100;assert.equal(validate(Object.assign(s,{segments:s.segments.map(g=>({...g,flowM:0}))})).length,0);
});
test('base cost plan: five departments, about EUR 6.6m, sub-teams only in Finance',()=>{
 const r=calculate(defaults());assert.deepEqual(r.departments.map(d=>d.name),['Portfolio Management','Sales & Distribution','Operations','IT & Data','Finance']);
 assert.ok(Math.abs(r.cost-6.6e6)<50000,'cost '+r.cost);for(const {id} of METHODS)assert.ok(Math.abs(calculate(defaults(),id).cost-6.6e6)<50000,id);
 assert.deepEqual(r.departments.filter(d=>d.teams.length>1).map(d=>d.id),['finance']);
 assert.deepEqual(r.departments[4].teams.map(t=>t.id),['finance-core','accounting','workforce']);
 assert.ok(TEAMS.every(t=>DEPTS.some(d=>d.id===t.dept)));near(sum(TEAMS.map(t=>t.weight)),100);
});
test('departments equal the sum of their teams, including months, YTD and forecast',()=>{
 for(const {id} of METHODS){const r=calculate(defaults(),id);
  for(const d of [...r.departments,{...r.total,teams:r.teams}]){
   for(const k of ['cost','pc','npc','run','change','avgFte','ytdBudget','ytdActual','forecast'])near(d[k],sum(d.teams.map(t=>t[k])),id+' '+k);
   for(const c of CATS)near(d.categories[c],sum(d.teams.map(t=>t.categories[c])));near(d.cost,sum(d.budgetMonths));
  }}
});
test('PC is internal workforce only; PC + NPC = cost everywhere',()=>{
 assert.deepEqual(PC_CATS,['personnel']);assert.deepEqual(NPC_CATS,['external','vendor','it','project','other']);
 for(const {id} of METHODS){const r=calculate(defaults(),id);for(const d of [...r.teams,...r.departments,r.total]){near(d.pc,d.categories.personnel);near(d.pc+d.npc,d.cost);}}
 const s=defaults(),a=calculate(s).total;s.teams[3].ext+=1;const b=calculate(s).total;near(b.pc,a.pc);near(b.npc-a.npc,200*750);
 s.payRise+=5;const c=calculate(s).total;assert.ok(c.pc>b.pc);near(c.npc,b.npc);
});
test('PC splits into base salary, pay rise and employer on-cost under every method',()=>{
 for(const {id} of METHODS){const r=calculate(defaults(),id);for(const d of [...r.teams,...r.departments,r.total])near(sum(Object.values(d.pcParts)),d.pc,id);}
 const p=calculate(defaults()).departments[0].pcParts;near(p.salary,12*98000);near(p.payRise,12*98000*.03);near(p.onCost,12*98000*1.03*.22);
 const s=defaults();s.teams[0].adjust=-5;const i=calculate(s,'incremental').departments[0].pcParts;near(i.salary,12*98000);near(i.payRise,12*98000*(1.04*.95-1));
 s.uplifts.personnel=-100;near(calculate(s,'incremental').total.pcParts.salary,0);
});
test('Run + Change = cost everywhere; default Change is projects plus IT & Data contractors',()=>{
 for(const {id} of METHODS){const r=calculate(defaults(),id);for(const d of [...r.teams,...r.departments,r.total])near(d.run+d.change,d.cost,id);}
 const r=calculate(defaults());near(r.total.change,r.total.categories.project+r.departments[3].categories.external);near(r.total.change,635000);
});
test('retagging moves the full amount between Run and Change without changing cost or actuals',()=>{
 const s=defaults(),a=calculate(s);s.teams[0].tags.it='change';const b=calculate(s);
 near(b.cost,a.cost);near(b.ytdCost,a.ytdCost);near(b.total.change-a.total.change,210000);near(b.departments[0].change,270000);near(b.departments[1].change,a.departments[1].change);
});
test('cost per FTE uses average internal FTE and is null without FTE',()=>{
 const r=calculate(defaults());near(r.total.costPerFte,r.cost/45);near(r.total.pcPerFte,r.total.pc/45);near(r.departments[0].pcPerFte,98000*1.03*1.22);near(r.departments[4].costPerFte,r.departments[4].cost/9);
 const s=defaults();s.teams[0].heads=0;const e=calculate(s).departments[0];assert.equal(e.costPerFte,null);assert.equal(e.pcPerFte,null);assert.ok(e.cost>0);
 s.teams[0].hires=2;s.teams[0].hireMonth=7;near(calculate(s).departments[0].pcPerFte,98000*1.03*1.22);
});
test('validation rejects missing or unknown Run/Change tags and wrong teams',()=>{
 const bad=f=>{const s=defaults();f(s);assert.ok(validate(s).length,f.toString());};
 bad(s=>s.teams[0].tags.it='both');bad(s=>delete s.teams[0].tags.vendor);bad(s=>delete s.teams[0].tags);bad(s=>s.teams.pop());bad(s=>s.teams.reverse());bad(s=>s.teams[0].it=-1);bad(s=>s.itSeat=NaN);
});
