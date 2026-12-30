import test from 'node:test';
import assert from 'node:assert/strict';
import {METHODS,CATS,PC_CATS,NPC_CATS,DEPTS,TEAMS,defaults,calculate,teamPlan,ACTUAL,prior,priorTeam,sum,validate,revenuePlan,revenueForecast,SEGMENTS,ASSETS,PROJECT_PHASE,performanceReport,perMillionToBps,favourability,MARKET_SCENARIOS,marketScenario,matchScenario,upgrade,performanceFeeFactor} from '../dist/model.js';
const near=(a,b,msg='')=>assert.ok(Math.abs(a-b)<.00001,`${msg}: ${a} ≠ ${b}`);
// The base plan without its three planned hires, for checks that need a level team.
const noHires=()=>{const s=defaults();s.teams.forEach(d=>d.hires=0);return s;};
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
test('bottom-up workforce formula uses loaded pay and fractional FTE',()=>{const s=defaults();const d=s.teams.find(t=>t.id==='sales');d.heads=21;d.workload=50;d.hires=2;d.hireMonth=7;const p=teamPlan(s,d);near(p.avgFte,11.5);near(p.endFte,12.5);near(p.categories.personnel,80000*1.22/12*(10.5*(3+9*1.03)+2*6*1.03));near(p.categories.external,.5*200*650);});
test('January vs December hires cost 12 months vs one month',()=>{const s=defaults(),d=s.teams[0];s.payRiseMonth=1;d.heads=0;d.hires=3;d.hireMonth=1;const a=teamPlan(s,d);d.hireMonth=12;const b=teamPlan(s,d);near(a.categories.personnel,12*b.categories.personnel);near(b.monthly.personnel[10],0);near(b.avgFte,.25);near(b.endFte,3);});
test('top-down ceiling allocates exactly, even if weights do not sum to 100',()=>{const s=defaults();s.method='topdown';s.costCap=1234567;s.teams.forEach((d,i)=>d.weight=i+1);const r=calculate(s);near(r.cost,1234567);near(r.departments[0].cost,1234567/28);near(r.departments[4].cost,1234567*18/28);});
test('driver model links volume, rates, workload, projects and timed seat costs',()=>{const s=defaults();s.method='driver';s.units=500;s.vendorUnit=200;s.projectUnit=50000;s.teams[0].hires=4;s.teams[0].hireMonth=10;const r=calculate(s),d=r.departments[0];near(d.categories.vendor,500*.29*200);near(d.categories.project,50000);near(d.categories.other,13*350*12+s.teams[0].fixedOther);near(d.categories.it,13*250*12+s.teams[0].fixedIt);near(r.teams[0].monthly.other[9]-r.teams[0].monthly.other[8],4*350);near(r.teams[0].monthly.it[9]-r.teams[0].monthly.it[8],4*250);});
test('incremental uplifts compound category and department adjustments',()=>{const s=defaults();s.method='incremental';s.uplifts.personnel=10;s.teams[0].adjust=-5;const r=calculate(s);near(r.departments[0].categories.personnel,priorTeam(TEAMS[0]).personnel*1.1*.95);near(r.avgFte,45);s.uplifts=Object.fromEntries(CATS.map(k=>[k,0]));s.teams[0].adjust=0;near(calculate(s).cost,prior().cost);});
test('zero-based excludes unapproved packages and capacity without changing actuals',()=>{const s=defaults();s.method='zero';const before=calculate(s);for(const d of s.teams)for(const c of CATS)d.approved[c]=false;const after=calculate(s);near(after.cost,0);near(after.avgFte,0);near(after.externalFte,0);near(after.ytdCost,before.ytdCost);s.teams[0].approved.vendor=true;near(calculate(s).cost,s.teams[0].vendor);});
test('actuals stay invariant across all methods, assumptions, and forecast adjustments',()=>{const s=defaults(),before=calculate(s);s.segments.forEach(g=>{g.aumM=0;g.flowM=0;});s.performanceFees=0;for(const k of Object.keys(ASSETS))s.market[k]=-50;s.payRise=80;s.payRiseMonth=1;s.units=0;for(const d of DEPTS)s.forecastAdjust[d.id]=100;s.forecastRevenue=-100;for(const {id}of METHODS){const r=calculate(s,id);near(r.ytdCost,before.ytdCost);near(r.ytdRevenue,before.ytdRevenue);}});
test('forecast uses actuals only for closed months and adjustments only for open months',()=>{
 const s=defaults(),a=calculate(s);s.forecastRevenue=10;for(const d of DEPTS)s.forecastAdjust[d.id]=-5;const b=calculate(s);
 near(b.forecastRevenue,a.ytdRevenue+(a.forecastRevenue-a.ytdRevenue)*1.1);near(b.forecastCost,a.ytdCost+(a.forecastCost-a.ytdCost)*.95);
 for(let i=0;i<6;i++){near(b.monthly[i].forecastRevenue,ACTUAL.revenue[i]);near(b.monthly[i].forecastCost,b.monthly[i].actualCost);}
});
test('cutoff endpoints, zero revenue, zero budgets and negative margin remain finite',()=>{for(const {id}of METHODS){const s=defaults();s.method=id;s.cutoff=0;s.segments.forEach(g=>{g.aumM=0;g.flowM=0;});s.performanceFees=0;s.units=0;let r=calculate(s);near(r.forecastRevenue,r.revenue);near(r.forecastCost,r.cost);assert.equal(r.margin,null);assert.equal(r.aum.feeMarginBps,null);s.cutoff=12;r=calculate(s);near(r.forecastRevenue,r.ytdRevenue);near(r.forecastCost,r.ytdCost);assert.ok(Number.isFinite(r.profit));}const s=defaults();s.method='topdown';s.costCap=0;near(calculate(s).cost,0);});
test('validation rejects invalid numeric values and unusable allocations',()=>{const s=defaults();s.forecastRevenue=-101;assert.ok(validate(s).length);s.forecastRevenue=NaN;assert.ok(validate(s).length);s.forecastRevenue=0;assert.equal(validate(s).length,0);s.method='driver';s.teams.forEach(d=>d.weight=0);assert.ok(validate(s).length);});
test('validation rejects unusable revenue inputs, including outflows larger than AuM',()=>{
 const bad=f=>{const s=defaults();f(s);assert.ok(validate(s).length,f.toString());};
 bad(s=>s.segments[0].aumM=-1);bad(s=>s.segments[0].feeBps=NaN);bad(s=>s.market.equity=-101);bad(s=>delete s.market);bad(s=>s.segments.pop());bad(s=>delete s.segments);bad(s=>s.performanceFees=-1);
 bad(s=>s.segments[6].flowM=-100);
 const s=defaults();s.market.equity=-100;assert.equal(validate(Object.assign(s,{segments:s.segments.map(g=>({...g,flowM:0}))})).length,0);
});
test('base cost plan: five departments, about EUR 6.7m, sub-teams only in Finance',()=>{
 const r=calculate(defaults());assert.deepEqual(r.departments.map(d=>d.name),['Portfolio Management','Sales & Distribution','Operations','IT & Data','Finance']);
 assert.ok(Math.abs(r.cost-6.68e6)<10000,'cost '+r.cost);for(const {id} of METHODS)assert.ok(Math.abs(calculate(defaults(),id).cost-6.65e6)<75000,id);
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
 const p=calculate(defaults()).departments[0].pcParts;near(p.salary,12*98000);near(p.payRise,12*98000*.03*9/12);near(p.onCost,12*98000*(1+.03*9/12)*.22);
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
 const r=calculate(defaults());near(r.total.costPerFte,r.cost/46.5);near(r.total.pcPerFte,r.total.pc/46.5);near(r.departments[0].pcPerFte,98000*(1+.03*9/12)*1.22);near(r.departments[4].costPerFte,r.departments[4].cost/9.5);
 const s=defaults();s.teams[0].heads=0;const e=calculate(s).departments[0];assert.equal(e.costPerFte,null);assert.equal(e.pcPerFte,null);assert.ok(e.cost>0);
 s.teams[0].hires=2;s.teams[0].hireMonth=7;near(calculate(s).departments[0].pcPerFte,98000*1.03*1.22);
});
test('validation rejects missing or unknown Run/Change tags and wrong teams',()=>{
 const bad=f=>{const s=defaults();f(s);assert.ok(validate(s).length,f.toString());};
 bad(s=>s.teams[0].tags.it='both');bad(s=>delete s.teams[0].tags.vendor);bad(s=>delete s.teams[0].tags);bad(s=>s.teams.pop());bad(s=>s.teams.reverse());bad(s=>s.teams[0].it=-1);bad(s=>s.itSeat=NaN);
});
test('pay rise applies only from its effective month (default April)',()=>{
 const s=defaults();assert.equal(s.payRiseMonth,4);
 for(const id of ['bottomup','driver','zero']){const p=teamPlan(s,s.teams[0],id),old=12*98000*1.22/12;
  p.monthly.personnel.forEach((v,i)=>near(v,i<3?old:old*1.03,id+' month '+i));near(p.categories.personnel,sum(p.monthly.personnel));}
 const cost=m=>calculate(Object.assign(defaults(),{payRiseMonth:m})).cost,payroll=sum(TEAMS.map(t=>t.fte*t.salary))*1.22,newPay=(58000+72000+60000)*1.22;
 near(cost(1)-cost(4),payroll*.03*3/12);near(cost(1)-cost(12),payroll*.03*11/12+newPay*.03*5/12);
});
test('hires before the effective month start on old pay; hires after it start on new pay',()=>{
 const s=defaults(),d=s.teams[0];d.heads=0;d.hires=1;d.hireMonth=3;let p=teamPlan(s,d);near(p.monthly.personnel[1],0);near(p.monthly.personnel[2],98000*1.22/12);near(p.monthly.personnel[3],98000*1.03*1.22/12);
 near(p.pcParts.salary,98000*10/12);near(p.pcParts.payRise,98000*.03*9/12);
 d.hireMonth=9;p=teamPlan(s,d);near(p.pcParts.payRise,98000*.03*4/12);
});
test('top-down keeps its ceiling and level FTE when the pay rise month moves; incremental ignores it',()=>{
 const s=defaults(),a=calculate(s,'topdown'),i=calculate(s,'incremental');near(a.teams[0].monthly.personnel[3]/a.teams[0].monthly.personnel[2],1.03);
 s.payRiseMonth=12;const b=calculate(s,'topdown');near(b.cost,a.cost);assert.ok(b.avgFte>a.avgFte);near(calculate(s,'incremental').cost,i.cost);
});
test('run-rate forecast carries each department\'s average monthly variance forward, checked by hand',()=>{
 for(const n of [1,6,11]){const s=defaults();s.cutoff=n;const r=calculate(s);
  for(const d of r.departments){const trend=(sum(d.actualMonths.slice(0,n))-sum(d.budgetMonths.slice(0,n)))/n;near(d.runRate,trend);
   d.forecastMonths.forEach((v,i)=>near(v,i<n?d.actualMonths[i]:d.budgetMonths[i]+trend,d.id+' '+i));
   near(d.forecast,d.ytdActual+(d.cost-d.ytdBudget)+trend*(12-n));}
  assert.equal(new Set(r.departments.map(d=>d.runRate.toFixed(2))).size,5);}
});
test('a manual adjustment changes only its own department, on top of the trend',()=>{
 const s=defaults(),a=calculate(s);s.forecastAdjust.operations=-10;const b=calculate(s);
 a.departments.forEach((d,i)=>{const e=b.departments[i],open=d.forecast-d.ytdActual;near(e.adjustment,d.id==='operations'?-.1*open:0);near(e.forecast,d.forecast+e.adjustment);near(e.carried,d.carried);near(e.cost,d.cost);});
 s.forecastAdjust.finance=5;const f=calculate(s).departments[4];near(f.adjustment,sum(f.teams.map(t=>t.adjustment)));near(f.adjustment,.05*(a.departments[4].forecast-a.departments[4].ytdActual));
});
test('cost forecast bridge adds up for every method and cutoff, and never goes below zero',()=>{
 for(const {id} of METHODS)for(let n=0;n<=12;n++){const s=defaults();s.cutoff=n;s.forecastAdjust.sales=7;s.teams[0].project=5e6;const r=calculate(s,id);
  for(const d of [...r.teams,...r.departments,r.total]){near(d.forecast,d.ytdActual+d.cost-d.ytdBudget+d.carried+d.adjustment,id+n);assert.ok(d.forecastMonths.every(v=>v>=0));}}
});
test('revenue forecast rolls forward from actual AuM at the cutoff, not from budget AuM',()=>{
 const s=defaults(),r=calculate(s),f=r.aumForecast,actual=sum(ACTUAL.segments.map(g=>g.months[5].closing));
 near(f.cutoffAum,actual);near(f.months[6].opening,actual);assert.ok(actual<r.aum.months[5].closing);
 let revenue=0;s.segments.forEach((g,k)=>{let aum=ACTUAL.segments[k].months[5].closing;for(let i=6;i<12;i++){const close=aum*(1+s.market[g.asset]/100)**(1/12)+g.flowM*1e6/12;revenue+=(aum+close)/2*g.feeBps/10000/12;aum=close;}near(f.segments[k].closing,aum);});
 near(r.forecastRevenue,r.ytdRevenue+revenue+s.performanceFees);
 s.segments[0].aumM*=2;const b=calculate(s);assert.ok(b.revenue>r.revenue);near(b.forecastRevenue,r.forecastRevenue);
 s.cutoff=0;const c=calculate(s);near(c.forecastRevenue,c.revenue);near(c.aumForecast.closing,c.aum.closing);
});
test('open-month revenue still reacts to market, flow and fee assumptions; outflows stop at zero AuM',()=>{
 const base=calculate(defaults()).forecastRevenue;
 for(const [f,up] of [[s=>s.market.equity=-20,false],[s=>s.segments[3].flowM+=100,true],[s=>s.segments[0].feeBps+=5,true]]){const s=defaults();f(s);assert.equal(calculate(s).forecastRevenue>base,up);}
 const s=defaults();Object.assign(s.segments[6],{aumM:500,flowM:-480});assert.equal(validate(s).length,0);
 const g=revenueForecast(s).segments[6];near(g.closing,0);g.months.forEach(m=>{assert.ok(m.closing>=0);near(m.closing,m.opening+m.flow+m.market);});
});
test('validation rejects bad pay rise months and forecast adjustments',()=>{
 for(const f of [s=>s.payRiseMonth=0,s=>s.payRiseMonth=13,s=>s.payRiseMonth=4.5,s=>delete s.payRiseMonth,s=>s.forecastAdjust.sales=-101,s=>s.forecastAdjust.finance=NaN,s=>delete s.forecastAdjust.portfolio,s=>delete s.forecastAdjust]){const s=defaults();f(s);assert.ok(validate(s).length,f.toString());}
});
test('sample actual payroll also rises 3% in April, so its variance to a level team is the same % in every month',()=>{
 const r=calculate(noHires());
 for(const [k,t] of ACTUAL.teams.entries()){const pay=t.monthly.personnel;near(pay[2],pay[0]);near(pay[3]/pay[2],1.03);near(pay[11],pay[3]);
  pay.forEach((v,i)=>near(v/r.teams[k].monthly.personnel[i],1.04/1.03));}
});
test('PC and NPC forecasts add up to each team, department and company for every method and cutoff',()=>{
 for(const {id} of METHODS)for(let n=0;n<=12;n++){const s=defaults();s.cutoff=n;s.forecastAdjust.sales=7;s.teams[0].project=5e6;const r=calculate(s,id);
  for(const d of [...r.teams,...r.departments,r.total]){const {pc,npc}=d.byType;near(pc.budget,d.pc);near(npc.budget,d.npc);near(pc.budget+npc.budget,d.cost);
   for(const k of ['ytdBudget','ytdActual','forecast'])near(pc[k]+npc[k],d[k],id+n+k);}}
});
test('PC forecast carries its own monthly variance forward, checked by hand',()=>{
 const r=calculate(defaults()),pc=r.total.byType.pc;near(pc.forecast,pc.budget+(pc.ytdActual-pc.ytdBudget)*2);
 near(pc.ytdActual,sum(ACTUAL.teams.map(t=>sum(t.monthly.personnel.slice(0,6)))));
});
test('favourable means above budget for revenue and profit, below budget for costs',()=>{
 assert.equal(favourability(110,100),'favourable');assert.equal(favourability(90,100),'unfavourable');
 assert.equal(favourability(110,100,true),'unfavourable');assert.equal(favourability(90,100,true),'favourable');
 assert.equal(favourability(100.4,100),'neutral');assert.equal(favourability(-50,-100),'favourable');
 const p=performanceReport(defaults());assert.deepEqual(p.lines.map(x=>[x.id,x.cost]),[['revenue',false],['pc',true],['npc',true],['costs',true],['profit',false]]);assert.ok(p.departments.every(d=>d.cost===true));
});
test('performance report lines reconcile to the company result',()=>{
 for(const n of [0,6,12]){const s=defaults();s.cutoff=n;const r=calculate(s),p=performanceReport(s,r),[rev,pc,npc,costs,profit]=p.lines;
  for(const k of ['budget','ytdBudget','ytdActual','forecast']){near(pc[k]+npc[k],costs[k]);near(rev[k]-costs[k],profit[k]);near(sum(p.departments.map(d=>d[k])),costs[k]);}
  near(rev.forecast,r.forecastRevenue);near(profit.forecast,r.forecastProfit);near(profit.ytdActual,r.ytdProfit);}
});
test('key ratios: cost-income, cost per EUR m of AuM (YTD annualised) and margin',()=>{
 const s=defaults(),r=calculate(s),[ci,aum,margin]=performanceReport(s,r).kpis;
 near(ci.budget,r.cost/r.revenue*100);near(ci.ytdActual,r.ytdCost/r.ytdRevenue*100);near(ci.forecast,r.forecastCost/r.forecastRevenue*100);
 for(const k of ['budget','ytdBudget','ytdActual','forecast'])near(ci[k]+margin[k],100);
 near(aum.budget,r.cost/(r.aum.average/1e6));near(aum.forecast,r.forecastCost/(sum(r.aumForecast.months.map(m=>m.average))/12/1e6));
 near(aum.ytdActual,r.ytdCost*2/(sum(ACTUAL.segments.map(g=>sum(g.months.slice(0,6).map(m=>m.average))))/6/1e6));
 s.cutoff=0;for(const k of performanceReport(s).kpis){assert.equal(k.ytdActual,null);assert.equal(k.ytdBudget,null);near(k.forecast,k.budget);}
 s.performanceFees=0;s.segments.forEach(g=>{g.aumM=0;g.flowM=0;});for(const k of performanceReport(s).kpis)assert.equal(k.budget,null);
});
test('cost per EUR m of AuM converts to basis points of average AuM',()=>{
 near(perMillionToBps(2650),26.5);assert.equal(perMillionToBps(null),null);
 const r=calculate(defaults()),k=performanceReport(defaults(),r).kpis[1];near(perMillionToBps(k.budget),r.cost/r.aum.average*10000);
});
test('profit gap: revenue drivers and cost drivers add up to it',()=>{
 for(const n of [0,6,12])for(const f of [()=>{},s=>{s.segments[0].feeBps+=5;s.forecastRevenue=-3;s.forecastAdjust.finance=10;}]){const s=defaults();s.cutoff=n;f(s);const r=calculate(s),p=performanceReport(s,r);
  near(sum(Object.values(p.revenueDrivers)),r.forecastRevenue-r.revenue);near(sum(p.costDrivers.map(d=>d.value)),r.forecastCost-r.cost);near(p.profitGap,r.forecastProfit-r.profit);}
 const s=defaults();s.cutoff=12;near(performanceReport(s).revenueDrivers.performanceFees,-90000);
});
test('headline explains the base plan gap and its largest drivers',()=>{
 assert.equal(performanceReport(defaults()).headline,'Forecast profit is EUR 664k below budget: EUR 416k from lower revenue as AuM trails plan, EUR 248k from cost overspend, led by NPC in IT & Data (EUR 58k).');
});
test('headline follows the inputs: no gap, gains, offsets and other revenue drivers',()=>{
 const say=f=>{const s=defaults();f(s);return performanceReport(s).headline;};
 assert.equal(say(s=>s.cutoff=0),'Forecast profit is in line with budget.');
 assert.match(say(s=>s.cutoff=12),/^Full-year profit is EUR 640k below budget/);
 assert.match(say(s=>{s.cutoff=0;s.forecastRevenue=10;}),/^Forecast profit is EUR 960k above budget: EUR 960k from higher revenue, mainly the manual revenue adjustment\.$/);
 assert.match(say(s=>{s.cutoff=0;s.forecastAdjust.sales=-10;}),/above budget: EUR 125k from lower costs, mainly PC in Sales & Distribution \(EUR 90k\)\.$/);
 assert.match(say(s=>{for(const d of DEPTS)s.forecastAdjust[d.id]=-10;}),/below budget: EUR 416k from lower revenue as AuM trails plan, partly offset by EUR \d+k from lower costs/);
 assert.match(say(s=>s.segments.forEach(g=>g.aumM*=.8)),/above budget: EUR [\d.]+m from higher revenue as AuM runs ahead of plan, partly offset by EUR 248k from cost overspend/);
});
const scenario=(id,month=7)=>({...MARKET_SCENARIOS.find(x=>x.id===id),month});
test('market scenario presets match the agreed list, and the default is Base from July',()=>{
 assert.deepEqual(MARKET_SCENARIOS.map(x=>[x.name,x.market,x.flowM]),[['Base',0,0],['Markets -10%',-10,0],['Markets +10%',10,0],['Outflows EUR 300m',0,-300],['Stress',-20,-300]]);
 const s=defaults();assert.deepEqual(s.shock,{market:0,flowM:0,month:7});assert.equal(matchScenario(s.shock).id,'base');assert.equal(matchScenario({market:-5,flowM:0}),undefined);
 const m=marketScenario(s);assert.equal(m.month,s.cutoff+1);for(const v of Object.values(m.change))near(v,0);
});
test('market scenarios move revenue and profit one for one, and never costs',()=>{
 for(const {id:method} of METHODS)for(const x of MARKET_SCENARIOS){const s=defaults();s.method=method;const r=calculate(s),m=marketScenario(s,scenario(x.id),r);
  assert.equal(m.scenario.costs,r.forecastCost);assert.equal(m.change.costs,0);near(m.base.revenue,r.forecastRevenue);near(m.base.profit,r.forecastProfit);
  near(m.change.profit,m.change.revenue);near(m.scenario.margin+m.scenario.costIncome,100);near(m.scenario.costIncome,r.forecastCost/m.scenario.revenue*100);}
 const s=defaults(),change=id=>marketScenario(s,scenario(id)).change;
 assert.ok(change('down').revenue<0&&change('down').margin<0&&change('down').costIncome>0);near(change('up').revenue,-change('down').revenue);assert.ok(change('stress').revenue<change('outflow').revenue);
});
test('market scenario checked by hand: one segment, no other growth',()=>{
 const s=defaults();s.cutoff=0;s.performanceFees=0;s.segments.forEach(g=>{g.aumM=0;g.flowM=0;});s.market.equity=0;Object.assign(s.segments[0],{aumM:1000,feeBps:60});
 // 1,000m for six months, then 1,000 x 0.8 - 300 = 500m for six months, at 60 bps.
 const m=marketScenario(s,scenario('stress'));near(m.base.revenue,6e6);near(m.scenario.revenue,4.5e6);near(m.scenario.closingAum,500e6);near(m.scenario.averageAum,750e6);
});
test('scenarios leave earlier months alone and AuM still rolls forward',()=>{
 const s=defaults(),r=calculate(s),m=marketScenario(s,scenario('stress',9),r),base=r.aumForecast.months;
 m.months.forEach((x,i)=>{near(x.closing,x.opening+x.flow+x.market);if(i)near(x.opening,m.months[i-1].closing);if(i<8){near(x.revenue,base[i].revenue);near(x.closing,base[i].closing);}else assert.ok(x.revenue<base[i].revenue);});
 near(m.months[8].flow-base[8].flow,-300e6);
 assert.ok(marketScenario(s,scenario('stress',12)).change.revenue>marketScenario(s,scenario('stress',7)).change.revenue);
});
test('a scenario only hits open months: closed start months move on, a closed year has no effect',()=>{
 const s=defaults();s.cutoff=9;const m=marketScenario(s,scenario('stress',7));assert.equal(m.month,10);near(m.change.revenue,marketScenario(s,scenario('stress',10)).change.revenue);
 m.months.slice(0,9).forEach((x,i)=>near(x.revenue,ACTUAL.revenue[i]));
 s.cutoff=12;const closed=marketScenario(s,scenario('stress',7));assert.equal(closed.month,null);near(closed.change.revenue,0);near(closed.change.profit,0);
});
test('outflows stop at zero AuM, and zero AuM gives no ratios',()=>{
 const s=defaults();s.cutoff=0;s.performanceFees=0;s.segments.forEach(g=>{g.aumM=10;g.flowM=0;});
 const m=marketScenario(s,scenario('outflow'));near(m.flow,-calculate(s).aumForecast.months[6].opening);near(m.scenario.closingAum,0);assert.ok(m.scenario.revenue>0);
 s.segments.forEach(g=>g.aumM=0);const none=marketScenario(s,scenario('stress'));assert.equal(none.scenario.margin,null);assert.equal(none.change.costIncome,null);
});
test('the chosen scenario changes neither the budget nor the base forecast',()=>{
 const s=defaults(),before=calculate(s);s.shock={market:-20,flowM:-300,month:7};s.actions={bonusShare:20,bonusCut:50,freezeHires:true};assert.deepEqual(calculate(s),before);
});
test('scenario inputs are validated, and plans saved without them are upgraded',()=>{
 for(const [k,v] of [['market',-51],['market',NaN],['flowM',1001],['month',0],['month',13],['month',7.5]]){const s=defaults();s.shock[k]=v;assert.deepEqual(validate(s),['shock.'+k]);}
 const old=defaults();old.units=999;delete old.shock;delete old.actions;assert.ok(validate(old).length);const s=upgrade(old);assert.deepEqual(validate(s),[]);assert.equal(s.units,999);
 const step5={...defaults(),shock:{market:-10,flowM:0,month:8}};delete step5.actions;assert.deepEqual(upgrade(step5),{...step5,actions:defaults().actions});
 for(const [k,v] of [['bonusCut',101],['bonusCut',-1],['bonusShare',51],['freezeHires',1]]){const a=defaults();a.actions[k]=v;assert.deepEqual(validate(a),['actions.'+k]);}
 const kept={...defaults(),shock:{market:-10,flowM:0,month:8}};assert.equal(upgrade(kept),kept);assert.equal(upgrade(null),null);
});
test('performance fees scale with the market move and are zero in Stress',()=>{
 const s=defaults(),fees=id=>marketScenario(s,scenario(id)).scenario.performanceFees;
 near(fees('base'),300000);near(fees('down'),270000);near(fees('up'),330000);near(fees('outflow'),300000);assert.equal(fees('stress'),0);
 near(performanceFeeFactor(-19),.81);assert.equal(performanceFeeFactor(-20),0);assert.equal(performanceFeeFactor(-50),0);
 // They fall in December only, and an outlook adjustment on revenue applies to them too.
 const with0=defaults();with0.performanceFees=0;const a=marketScenario(s,scenario('down')).months,b=marketScenario(with0,scenario('down')).months;a.forEach((m,i)=>near(m.revenue-b[i].revenue,i===11?270000:0));
 s.forecastRevenue=10;near(fees('down'),297000);s.cutoff=12;near(fees('stress'),210000);
});
test('management actions are off by default and never change the scenario before actions',()=>{
 const s=defaults(),off=marketScenario(s,scenario('stress'));assert.equal(off.savings.total,0);assert.deepEqual(off.after,off.scenario);assert.equal(off.offset,0);
 s.actions={bonusShare:15,bonusCut:50,freezeHires:true};const on=marketScenario(s,scenario('stress'));assert.deepEqual(on.scenario,off.scenario);assert.deepEqual(on.change,off.change);
});
test('bonus cut = personnel forecast x pool share x cut, and offsets part of the hit',()=>{
 const s=defaults();s.actions={bonusShare:20,bonusCut:25,freezeHires:false};const r=calculate(s),m=marketScenario(s,scenario('stress'),r),saved=r.total.byType.pc.forecast*.05;
 near(m.savings.bonus,saved);near(m.savings.total,saved);near(m.after.profit,m.scenario.profit+saved);near(m.after.costs,r.forecastCost-saved);near(m.after.revenue,m.scenario.revenue);
 near(m.offset,saved/(m.base.profit-m.scenario.profit)*100);near(m.after.costIncome,m.after.costs/m.after.revenue*100);
 assert.equal(marketScenario(s,scenario('up'),r).offset,null);assert.equal(marketScenario(s,scenario('base'),r).offset,null);
});
test('hiring freeze stops hires from the scenario start month only, checked by hand',()=>{
 const s=noHires(),sales=s.teams.find(t=>t.id==='sales'),ops=s.teams.find(t=>t.id==='operations');Object.assign(sales,{hires:3,hireMonth:9});Object.assign(ops,{hires:2,hireMonth:7});s.actions={bonusShare:15,bonusCut:0,freezeHires:true};
 const salesCost=3*80000*1.03*1.22*4/12,opsCost=2*58000*1.03*1.22*6/12;
 const all=marketScenario(s,scenario('stress',7));assert.equal(all.savings.openHires,5);near(all.savings.hiring,salesCost+opsCost);
 const later=marketScenario(s,scenario('stress',8));assert.equal(later.savings.openHires,3);near(later.savings.hiring,salesCost);
 assert.equal(marketScenario(s,scenario('stress',10)).savings.hiring,0);
 // Together with a bonus cut, the pool no longer contains the hires that are not made.
 s.actions.bonusCut=100;const both=marketScenario(s,scenario('stress',7)),none=noHires();near(both.savings.bonus,calculate(none).total.byType.pc.forecast*.15);
});
test('hiring freeze follows the budgeting method, and a closed year leaves nothing to save',()=>{
 const s=noHires();Object.assign(s.teams[0],{hires:4,hireMonth:10});s.actions={bonusShare:15,bonusCut:50,freezeHires:true};
 const saved=method=>{s.method=method;return marketScenario(s,scenario('down')).savings;};
 near(saved('driver').hiring-saved('bottomup').hiring,4*(350+250)*3);assert.equal(saved('topdown').hiring,0);assert.equal(saved('incremental').openHires,0);
 s.teams[0].approved.personnel=false;assert.equal(saved('zero').openHires,0);
 s.method='bottomup';s.cutoff=12;const closed=marketScenario(s,scenario('stress'));assert.equal(closed.savings.total,0);near(closed.after.profit,closed.base.profit);
});
test('base plan has three hires from July: under 2% more cost, no effect on actuals or the months before',()=>{
 const s=defaults(),r=calculate(s),level=calculate(noHires()),added=(58000+72000+60000)*1.03*1.22/2;
 assert.deepEqual(s.teams.filter(d=>d.hires).map(d=>[d.id,d.hires,d.hireMonth]),[['operations',1,7],['technology',1,7],['accounting',1,7]]);
 near(r.cost-level.cost,added);near(r.forecastCost-level.forecastCost,added);assert.ok(added/level.cost<.02);near(r.ytdBudgetCost,level.ytdBudgetCost);near(r.ytdCost,level.ytdCost);
 // The fixed actuals hold the opening team only, all year.
 for(const [k,t] of ACTUAL.teams.entries())near(t.monthly.personnel[11],TEAMS[k].fte*TEAMS[k].salary*1.22*1.04/12);
});
test('the base plan hiring freeze saves exactly the planned hires',()=>{
 const s=defaults();s.actions.freezeHires=true;const m=marketScenario(s,scenario('stress'));assert.equal(m.savings.openHires,3);near(m.savings.hiring,(58000+72000+60000)*1.03*1.22/2);near(m.after.profit-m.scenario.profit,m.savings.hiring);
});
