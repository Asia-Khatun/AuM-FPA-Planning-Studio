export const METHODS = [
 {id:'topdown',name:'Top-down',short:'Allocate a ceiling',description:'Set an operating cost ceiling. Department weights allocate the ceiling; last year’s category mix allocates each department’s costs. FTE is implied by the personnel allocation.'},
 {id:'bottomup',name:'Bottom-up',short:'Build from requests',description:'Add each department’s internal workforce, external workforce, vendor, IT and data, project and other requests. New hires cost only the months from their start month.'},
 {id:'driver',name:'Driver-based',short:'Connect activity to cost',description:'Workforce uses FTE and rates; vendor cost follows client mandate volume and workload share; projects use count × unit cost; IT and data and other NPC use a monthly cost per FTE plus a fixed amount.'},
 {id:'incremental',name:'Incremental',short:'Adjust last year',description:'Start with FY2025 actual costs, then apply category uplifts. Each department can add a cost adjustment. Headcount stays at last year’s level; payroll uplift changes pay, not FTE.'},
 {id:'zero',name:'Zero-based',short:'Justify each package',description:'Start each category at zero and include only approved packages. Amounts come from the department request inputs. Every included package has a visible business rationale; unapproved packages contribute no cost or FTE.'}
];
export const CATS=['personnel','external','vendor','it','project','other'];
export const LABELS={personnel:'Internal workforce',external:'External workforce',vendor:'Vendor services',it:'IT and data',project:'Projects',other:'Other NPC'};
export const COLORS={personnel:'#175e59',external:'#5a9a90',vendor:'#7b87b8',it:'#b49b70',project:'#b1b7d7',other:'#d9c59c'};
// Personnel costs (PC) are internal employees only. Everything else, contractors included, is non-personnel cost (NPC).
export const PC_CATS=['personnel'];
export const PC_PARTS={salary:'Base salary',payRise:'Pay rise',onCost:'Employer on-cost'};
export const NPC_CATS=CATS.filter(k=>!PC_CATS.includes(k));
export const COST_TYPES={pc:{name:'PC',cats:PC_CATS},npc:{name:'NPC',cats:NPC_CATS}};
// Run = keeping the business operating. Change = altering how it operates. Each team's cost category carries exactly one tag.
export const TAGS={run:'Run',change:'Change'};
export const MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
export const ASSETS={equity:'Equity',fixed:'Fixed Income',multi:'Multi-Asset',alt:'Alternatives'};
export const CHANNELS={retail:'Retail',inst:'Institutional'};
// Fictional opening book at 31 Dec 2025. aumM and flowM (annual net new money) are in EUR millions; feeBps is an annual rate.
export const SEGMENTS=[
 {id:'equity-retail',asset:'equity',channel:'retail',aumM:330,feeBps:67,flowM:10},
 {id:'equity-inst',asset:'equity',channel:'inst',aumM:380,feeBps:36,flowM:-14},
 {id:'fixed-retail',asset:'fixed',channel:'retail',aumM:240,feeBps:34,flowM:8},
 {id:'fixed-inst',asset:'fixed',channel:'inst',aumM:640,feeBps:14,flowM:24},
 {id:'multi-retail',asset:'multi',channel:'retail',aumM:300,feeBps:50,flowM:18},
 {id:'multi-inst',asset:'multi',channel:'inst',aumM:250,feeBps:27,flowM:6},
 {id:'alt-retail',asset:'alt',channel:'retail',aumM:60,feeBps:85,flowM:6},
 {id:'alt-inst',asset:'alt',channel:'inst',aumM:200,feeBps:50,flowM:14}
];
export const segmentName=g=>ASSETS[g.asset]+' · '+CHANNELS[g.channel];
// Performance fees crystallise once a year, in December.
export const PERFORMANCE_FEE_MONTH=11;
export const PROJECT_PHASE=[.02,.04,.09,.05,.08,.12,.05,.06,.14,.08,.12,.15];
export const DEPTS=[
 {id:'portfolio',name:'Portfolio Management'},
 {id:'sales',name:'Sales & Distribution'},
 {id:'operations',name:'Operations'},
 {id:'technology',name:'IT & Data'},
 {id:'finance',name:'Finance'}
];
// Costs are planned per team and rolled up to departments. Only Finance has more than one team.
// `change` lists the categories tagged Change by default; all others are Run. `hires` are planned new hires from July.
export const TEAMS=[
 {id:'portfolio',dept:'portfolio',name:'Portfolio Management',fte:12,salary:98000,ext:0,rate:800,vendor:90000,it:210000,project:60000,other:60000,projects:1,weight:29,change:['project']},
 {id:'sales',dept:'sales',name:'Sales & Distribution',fte:9,salary:80000,ext:.5,rate:650,vendor:80000,it:45000,project:50000,other:110000,projects:1,weight:19,change:['project']},
 {id:'operations',dept:'operations',name:'Operations',fte:9,hires:1,salary:58000,ext:1,rate:520,vendor:170000,it:95000,project:100000,other:45000,projects:2,weight:18,change:['project']},
 {id:'technology',dept:'technology',name:'IT & Data',fte:6,hires:1,salary:72000,ext:1.5,rate:750,vendor:40000,it:190000,project:150000,other:35000,projects:2,weight:18,change:['external','project']},
 {id:'finance-core',dept:'finance',name:'Finance core team',fte:3,salary:82000,ext:0,rate:700,vendor:20000,it:20000,project:50000,other:20000,projects:1,weight:6,change:['project']},
 {id:'accounting',dept:'finance',name:'Accounting',fte:4,hires:1,salary:60000,ext:.5,rate:550,vendor:60000,it:25000,project:0,other:22000,projects:0,weight:7,change:['project']},
 {id:'workforce',dept:'finance',name:'Workforce Controlling',fte:2,salary:66000,ext:0,rate:600,vendor:15000,it:15000,project:0,other:12000,projects:0,weight:3,change:['project']}
];
// Market scenarios: a one-off change to AuM at the start of a chosen open month. market is a % move in every segment;
// flowM is net new money in EUR millions (negative = outflow). Costs never follow the market; only management actions change them.
export const MARKET_SCENARIOS=[
 {id:'base',name:'Base',market:0,flowM:0},
 {id:'down',name:'Markets -10%',market:-10,flowM:0},
 {id:'up',name:'Markets +10%',market:10,flowM:0},
 {id:'outflow',name:'Outflows EUR 300m',market:0,flowM:-300},
 {id:'stress',name:'Stress',market:-20,flowM:-300}
];
// Largest custom move in either direction, for the sliders and for validation.
export const SHOCK_LIMITS={market:50,flowM:1000};
// Performance fees scale with the market move. From the Stress market fall (-20%) downwards there are none, so that a custom
// scenario harsher than Stress never earns more than Stress does.
export const NO_PERFORMANCE_FEE_MOVE=-20;
export const performanceFeeFactor=market=>market<=NO_PERFORMANCE_FEE_MOVE?0:1+market/100;
// Management actions, in %: size of the bonus pool as a share of personnel costs, and how much of it is cut.
export const ACTION_LIMITS={bonusShare:50,bonusCut:100};
export const sum=a=>a.reduce((s,v)=>s+v,0);
export const pct=(a,b)=>b===0?null:a/b*100;
export function defaults(){return {method:'bottomup',cutoff:6,segments:SEGMENTS.map(g=>({...g})),market:{equity:5,fixed:2,multi:3.5,alt:4},performanceFees:300000,costCap:6600000,units:320,load:22,payRise:3,payRiseMonth:4,days:200,vendorUnit:1500,projectUnit:60000,seat:350,itSeat:250,uplifts:{personnel:4,external:3,vendor:3,it:3,project:0,other:3},shock:{market:0,flowM:0,month:7},actions:{bonusShare:15,bonusCut:0,freezeHires:false},forecastRevenue:0,forecastAdjust:Object.fromEntries(DEPTS.map(d=>[d.id,0])),teams:TEAMS.map(d=>({id:d.id,heads:d.fte,workload:100,hires:d.hires??0,hireWorkload:100,hireMonth:7,salary:d.salary,ext:d.ext,rate:d.rate,vendor:d.vendor,it:d.it,project:d.project,other:d.other,projects:d.projects,fixedIt:d.it-d.fte*250*12,fixedOther:d.other-d.fte*350*12,weight:d.weight,adjust:0,tags:Object.fromEntries(CATS.map(k=>[k,d.change.includes(k)?'change':'run'])),approved:Object.fromEntries(CATS.map(k=>[k,true])),rationale:{personnel:'Core team for agreed service delivery',external:'Specialist capacity and temporary coverage',vendor:'Contracted professional and outsourced services',it:'Market data, software licences and infrastructure',project:'Approved transformation initiatives',other:'Travel, premises and operational overhead'}}))};}
export const clone=o=>JSON.parse(JSON.stringify(o));
// Plans saved before market scenarios or management actions existed get the neutral defaults, so they stay usable.
export const upgrade=s=>s&&typeof s==='object'&&!('shock' in s&&'actions' in s)?{shock:defaults().shock,actions:defaults().actions,...s}:s;
// FY2025 actual costs: the same team size at pre-rise salaries plus employer on-cost.
const PRIOR_LOAD=22;
export const priorTeam=d=>({personnel:d.fte*d.salary*(1+PRIOR_LOAD/100),external:d.ext*200*d.rate,vendor:d.vendor*.95,it:d.it*.94,project:d.project*.9,other:d.other*.97});
export function prior(){const costs=TEAMS.map(d=>sum(Object.values(priorTeam(d))));return {revenue:9000000,cost:sum(costs)};}
// Rolls one segment's AuM through the months from index `first` to December. Market performance is earned on opening AuM, so a month's
// own net new money earns a return from the next month. Average AuM for a month = (opening + closing) / 2.
// An optional shock {index,market,flow} (fractions of AuM) hits at the start of one month, so that month's average already carries it in
// full. Its two parts are reported inside that month's market performance and net new money.
function rollMonths(g,startAum,first,monthlyReturn,monthlyFlow,shock=null){
 let aum=startAum;
 return Array.from({length:12-first},(_,k)=>{
  const i=first+k,opening=aum,hit=shock?.index===i,shockMarket=hit?opening*shock.market:0,shockFlow=hit?(opening+shockMarket)*shock.flow:0,start=opening+shockMarket+shockFlow;
  const market=start*monthlyReturn(g,i),available=start+market,flow=monthlyFlow(g,i,available),closing=available+flow,average=(start+closing)/2;
  aum=closing;
  return {opening,flow:flow+shockFlow,market:market+shockMarket,closing,average,fee:average*g.feeBps/10000/12};
 });
}
const segmentYear=(g,months)=>({id:g.id,asset:g.asset,channel:g.channel,feeBps:g.feeBps,opening:months[0].opening,closing:months[11].closing,average:sum(months.map(m=>m.average))/12,flow:sum(months.map(m=>m.flow)),market:sum(months.map(m=>m.market)),fees:sum(months.map(m=>m.fee)),months});
export const rollForward=(segments,monthlyReturn,monthlyFlow)=>segments.map(g=>segmentYear(g,rollMonths(g,g.aumM*1e6,0,monthlyReturn,monthlyFlow)));
// Planned market performance and net new money, shared by the budget and the open months of the forecast.
const planReturn=s=>g=>(1+s.market[g.asset]/100)**(1/12)-1;
const planFlow=g=>g.flowM*1e6/12;
export const feeMargin=(fees,average)=>average?fees/average*10000:null;
// Revenue is one company-level plan, shared by all five budgeting methods.
export function revenuePlan(s){
 const segments=rollForward(s.segments,planReturn(s),planFlow);
 const total=k=>sum(segments.map(g=>g[k])),managementFees=total('fees'),performanceFees=s.performanceFees;
 const months=Array.from({length:12},(_,i)=>{
  const at=k=>sum(segments.map(g=>g.months[i][k])),performanceFee=i===PERFORMANCE_FEE_MONTH?performanceFees:0;
  return {opening:at('opening'),flow:at('flow'),market:at('market'),closing:at('closing'),average:at('average'),managementFee:at('fee'),performanceFee,revenue:at('fee')+performanceFee};
 });
 return {segments,months,opening:total('opening'),flow:total('flow'),market:total('market'),closing:total('closing'),average:total('average'),managementFees,performanceFees,revenue:managementFees+performanceFees,feeMarginBps:feeMargin(managementFees,total('average'))};
}
// AuM and revenue forecast: actual AuM for closed months, then a roll-forward from the actual AuM at the cutoff using planned
// market performance, net new money and fee rates. Without closed months it starts from planned opening AuM.
// `shock` comes from shockAt() and is used by market scenarios only.
export function revenueForecast(s,shock=null){
 const n=s.cutoff,openPerformanceFees=s.performanceFees*(shock?.performance??1);
 const segments=s.segments.map((g,k)=>{
  const closed=ACTUAL.segments[k].months.slice(0,n);
  // Actual AuM can be lower than planned, so outflows stop when a segment is empty.
  return segmentYear(g,[...closed,...rollMonths(g,n?closed[n-1].closing:g.aumM*1e6,n,planReturn(s),(x,i,available)=>Math.max(planFlow(x),-available),shock)]);
 });
 const months=Array.from({length:12},(_,i)=>{
  const at=k=>sum(segments.map(g=>g.months[i][k]));
  return {opening:at('opening'),flow:at('flow'),market:at('market'),closing:at('closing'),average:at('average'),revenue:i<n?ACTUAL.revenue[i]:(at('fee')+(i===PERFORMANCE_FEE_MONTH?openPerformanceFees:0))*(1+s.forecastRevenue/100)};
 });
 return {segments,months,cutoffAum:n?months[n-1].closing:months[0].opening,closing:months[11].closing,average:sum(months.map(m=>m.average))/12,revenue:sum(months.map(m=>m.revenue)),performanceFees:n>PERFORMANCE_FEE_MONTH?ACTUAL.revenue[PERFORMANCE_FEE_MONTH]-sum(ACTUAL.segments.map(g=>g.months[PERFORMANCE_FEE_MONTH].fee)):openPerformanceFees*(1+s.forecastRevenue/100)};
}
// Splits personnel cost into its parts. Working back from the total keeps the parts equal to it under every method.
function splitPersonnel(cost,rise,load){
 const gross=cost/(1+load),salary=1+rise?gross/(1+rise):0;
 return {salary,payRise:gross-salary,onCost:cost-gross};
}
export function teamPlan(s,d,method=s.method){
 const b=TEAMS.find(x=>x.id===d.id),p=priorTeam(b),categories={},monthly={},totalWeight=sum(s.teams.map(x=>x.weight));
 const openingFte=d.heads*d.workload/100,newFte=d.hires*d.hireWorkload/100;
 // The pay rise counts only from its effective month.
 const riseAt=m=>m+1>=s.payRiseMonth?s.payRise/100:0,fteAt=m=>openingFte+(m+1>=d.hireMonth?newFte:0);
 const loadedPay=MONTHS.map((_,m)=>d.salary*(1+riseAt(m))*(1+s.load/100)/12),loadedYear=sum(loadedPay);
 let avgFte=openingFte+newFte*(13-d.hireMonth)/12,endFte=openingFte+newFte,endHeads=d.heads+d.hires,externalFte=d.ext;
 if(method==='topdown'){
  const allocation=s.costCap*(totalWeight?d.weight/totalWeight:0),priorTotal=sum(Object.values(p));
  CATS.forEach(k=>categories[k]=allocation*p[k]/priorTotal);
  avgFte=loadedYear?categories.personnel/loadedYear:0;endFte=avgFte;endHeads=null;
  externalFte=s.days*d.rate?categories.external/(s.days*d.rate):0;
 }else if(method==='incremental'){
  CATS.forEach(k=>categories[k]=p[k]*(1+s.uplifts[k]/100)*(1+d.adjust/100));
  avgFte=b.fte;endFte=b.fte;endHeads=b.fte;externalFte=b.ext;
 }else{
  categories.personnel=sum(loadedPay.map((pay,m)=>fteAt(m)*pay));
  categories.external=d.ext*s.days*d.rate;
  categories.vendor=method==='driver'?s.units*(totalWeight?d.weight/totalWeight:0)*s.vendorUnit:d.vendor;
  categories.it=method==='driver'?avgFte*s.itSeat*12+d.fixedIt:d.it;
  categories.project=method==='driver'?d.projects*s.projectUnit:d.project;
  categories.other=method==='driver'?avgFte*s.seat*12+d.fixedOther:d.other;
  if(method==='zero'){
   CATS.forEach(k=>{if(!d.approved[k]) categories[k]=0;});
   if(!d.approved.personnel)avgFte=endFte=endHeads=0;
   if(!d.approved.external)externalFte=0;
  }
 }
 CATS.forEach(k=>monthly[k]=Array.from({length:12},(_,m)=>{
  if(k==='personnel'&&['bottomup','driver','zero'].includes(method))return method==='zero'&&!d.approved.personnel?0:fteAt(m)*loadedPay[m];
  // Top-down holds implied FTE level, so its payroll also steps up when the pay rise starts.
  if(k==='personnel'&&method==='topdown'&&loadedYear)return categories[k]*loadedPay[m]/loadedYear;
  // Per-FTE costs track hiring months in the driver model as well.
  if(k==='it'&&method==='driver')return fteAt(m)*s.itSeat+d.fixedIt/12;
  if(k==='other'&&method==='driver')return fteAt(m)*s.seat+d.fixedOther/12;
  return categories[k]*(k==='project'?PROJECT_PHASE[m]:1/12);
 }));
 // Average pay rise over the year, weighted by the FTE paid in each month (level FTE for top-down).
 const paid=MONTHS.map((_,m)=>method==='topdown'?1:fteAt(m)),averageRise=sum(paid)?sum(paid.map((v,m)=>v*riseAt(m)))/sum(paid):0;
 // Incremental plans start from FY2025 pay, so their uplift and department adjustment together act as the pay rise.
 const pcParts=method==='incremental'?splitPersonnel(categories.personnel,(1+s.uplifts.personnel/100)*(1+d.adjust/100)-1,PRIOR_LOAD/100):splitPersonnel(categories.personnel,averageRise,s.load/100);
 const cost=sum(Object.values(categories)),tagged=t=>sum(CATS.filter(k=>d.tags[k]===t).map(k=>categories[k]));
 return {id:d.id,dept:b.dept,name:b.name,categories,pcParts,monthly,cost,pc:sum(PC_CATS.map(k=>categories[k])),npc:sum(NPC_CATS.map(k=>categories[k])),run:tagged('run'),change:tagged('change'),avgFte,endFte,endHeads,externalFte};
}
// Cost per FTE divides by average internal FTE only, so it matches the months the costs cover. No FTE gives null, not zero.
const perFte=p=>({costPerFte:p.avgFte?p.cost/p.avgFte:null,pcPerFte:p.avgFte?p.pc/p.avgFte:null});
const TYPE_KEYS=['budget','ytdBudget','ytdActual','forecast'];
// Adds team plans together, for a department or the whole company.
function rollUp(teams){
 const total=k=>sum(teams.map(t=>t[k])),months=k=>Array.from({length:12},(_,i)=>sum(teams.map(t=>t[k][i])));
 const p=Object.fromEntries(['cost','pc','npc','run','change','avgFte','endFte','externalFte','ytdBudget','ytdActual','runRate','carried','adjustment','forecast'].map(k=>[k,total(k)]));
 return {...p,...perFte(p),endHeads:teams.some(t=>t.endHeads===null)?null:total('endHeads'),categories:Object.fromEntries(CATS.map(k=>[k,sum(teams.map(t=>t.categories[k]))])),pcParts:Object.fromEntries(Object.keys(PC_PARTS).map(k=>[k,sum(teams.map(t=>t.pcParts[k]))])),byType:Object.fromEntries(Object.keys(COST_TYPES).map(c=>[c,Object.fromEntries(TYPE_KEYS.map(k=>[k,sum(teams.map(t=>t.byType[c][k]))]))])),budgetMonths:months('budgetMonths'),actualMonths:months('actualMonths'),forecastMonths:months('forecastMonths')};
}
export function actuals(){
 // Actual payroll also gets a 3% pay rise in April and runs about 1% above plan all year.
 // The planned hires are not in the actuals: in this fictional year they were never made.
 const s=defaults();s.payRise=3;s.payRiseMonth=4;s.teams.forEach(d=>d.hires=0);
 const factors={personnel:1.04/1.03,external:1.08,vendor:1.10,it:1.05,project:1.12,other:1.06};
 const wobble=[1.02,.99,1.01,1.025,1.035,1.01,.98,1.01,1.03,1.01,1.02,1.025];
 const teams=s.teams.map(d=>{const p=teamPlan(s,d);const monthly=Object.fromEntries(CATS.map(k=>[k,p.monthly[k].map((v,i)=>v*factors[k]*(k==='personnel'?1:wobble[i]))]));return {id:d.id,monthly};});
 // Fictional monthly market returns (%) and net new money relative to plan: a weak first quarter, then a partial recovery.
 const returns={equity:[.4,-2.6,-3.4,.6,1.4,1.2,.9,-.4,1.1,.8,.5,.7],fixed:[.1,-.3,-.5,.2,.3,.2,.2,.1,.2,.1,.2,.1],multi:[.2,-1.4,-1.9,.4,.8,.7,.5,-.1,.6,.4,.3,.4],alt:[.3,.1,-.4,.2,.3,.3,.3,.2,.3,.3,.3,.4]};
 const flowPace=[.4,-.6,-1.2,.1,.5,.7,.9,.8,1,1.1,.9,1];
 const segments=rollForward(s.segments,(g,i)=>returns[g.asset][i]/100,(g,i)=>g.flowM*1e6/12*(g.flowM<0?2-flowPace[i]:flowPace[i]));
 const revenue=MONTHS.map((_,i)=>sum(segments.map(g=>g.months[i].fee))+(i===PERFORMANCE_FEE_MONTH?210000:0));
 return {teams,segments,revenue};
}
export const ACTUAL=actuals();
// Run-rate cost forecast for one team. The average monthly variance so far (EUR) is carried into every open month, then the
// department's manual adjustment is applied on top. A month never falls below zero.
// Forecast = actual YTD + remaining budget + carried variance + adjustment.
function runRateForecast(budgetMonths,actualMonths,n,adjust){
 const ytdBudget=sum(budgetMonths.slice(0,n)),ytdActual=sum(actualMonths.slice(0,n)),runRate=n?(ytdActual-ytdBudget)/n:0;
 const trend=budgetMonths.slice(n).map(v=>Math.max(0,v+runRate)),open=trend.map(v=>v*(1+adjust/100));
 const forecastMonths=[...actualMonths.slice(0,n),...open];
 return {ytdBudget,ytdActual,runRate,carried:sum(trend)-sum(budgetMonths.slice(n)),adjustment:sum(open)-sum(trend),forecastMonths,forecast:sum(forecastMonths)};
}
// Splits one team's budget, actuals and forecast into PC and NPC. Each type carries its own average monthly variance. The open
// months are then scaled to the team forecast, so PC + NPC always equals it, even where the zero floor applies.
function splitByType(budget,actual,n,forecastMonths){
 const types=Object.entries(COST_TYPES).map(([id,{cats}])=>{
  const months=source=>MONTHS.map((_,i)=>sum(cats.map(k=>source[k][i]))),b=months(budget),ytdBudget=sum(b.slice(0,n)),ytdActual=sum(months(actual).slice(0,n)),runRate=n?(ytdActual-ytdBudget)/n:0;
  return {id,budget:sum(b),ytdBudget,ytdActual,trend:b.map(v=>Math.max(0,v+runRate))};
 });
 const open=forecastMonths.map((v,i)=>{const total=sum(types.map(t=>t.trend[i]));return i>=n&&total?v/total:0;});
 return Object.fromEntries(types.map(({id,trend,...t})=>[id,{...t,forecast:t.ytdActual+sum(trend.map((v,i)=>v*open[i]))}]));
}
export function calculate(s,method=s.method){
 const n=s.cutoff,teams=s.teams.map(d=>{
  const p=teamPlan(s,d,method),a=ACTUAL.teams.find(x=>x.id===d.id);
  const budgetMonths=Array.from({length:12},(_,i)=>sum(CATS.map(k=>p.monthly[k][i])));
  const actualMonths=Array.from({length:12},(_,i)=>sum(CATS.map(k=>a.monthly[k][i])));
  const forecast=runRateForecast(budgetMonths,actualMonths,n,s.forecastAdjust[p.dept]);
  return {...p,...perFte(p),budgetMonths,actualMonths,...forecast,byType:splitByType(p.monthly,a.monthly,n,forecast.forecastMonths)};
 });
 const departments=DEPTS.map(b=>{const own=teams.filter(t=>t.dept===b.id);return {id:b.id,name:b.name,...rollUp(own),teams:own};}),total=rollUp(teams);
 const aum=revenuePlan(s),aumForecast=revenueForecast(s),revenue=aum.revenue,cost=total.cost;
 const monthly=Array.from({length:12},(_,i)=>({month:MONTHS[i],budgetRevenue:aum.months[i].revenue,actualRevenue:i<n?ACTUAL.revenue[i]:null,budgetCost:total.budgetMonths[i],actualCost:i<n?total.actualMonths[i]:null,forecastRevenue:aumForecast.months[i].revenue,forecastCost:total.forecastMonths[i]}));
 const ytdRevenue=sum(monthly.slice(0,n).map(x=>x.actualRevenue)),ytdBudgetRevenue=sum(monthly.slice(0,n).map(x=>x.budgetRevenue)),ytdCost=total.ytdActual,ytdBudgetCost=total.ytdBudget;
 const forecastRevenue=sum(monthly.map(x=>x.forecastRevenue)),forecastCost=sum(monthly.map(x=>x.forecastCost));
 return {method,departments,teams,total,monthly,aum,aumForecast,revenue,cost,profit:revenue-cost,margin:pct(revenue-cost,revenue),avgFte:total.avgFte,endFte:total.endFte,endHeads:total.endHeads,externalFte:total.externalFte,ytdRevenue,ytdBudgetRevenue,ytdCost,ytdBudgetCost,ytdProfit:ytdRevenue-ytdCost,forecastRevenue,forecastCost,forecastProfit:forecastRevenue-forecastCost,forecastMargin:pct(forecastRevenue-forecastCost,forecastRevenue)};
}
// Above budget is good for revenue, profit and AuM, and bad for costs. Differences below the tolerance count as on budget.
export function favourability(value,budget,cost=false,tolerance=.5){
 const d=value-budget;
 return Math.abs(d)<tolerance?'neutral':(cost?d<0:d>0)?'favourable':'unfavourable';
}
// Explains the revenue gap (forecast - budget) in EUR. The four parts add up to the gap.
function revenueDrivers(s,r){
 const plan=r.aum.segments,f=r.aumForecast.segments,allClosed=s.cutoff===12;
 const aum=sum(f.map((g,i)=>(g.average-plan[i].average)*plan[i].feeBps/10000));
 const feeRate=sum(f.map((g,i)=>g.fees-g.average*plan[i].feeBps/10000));
 const performanceFees=(allClosed?ACTUAL.revenue[PERFORMANCE_FEE_MONTH]-sum(ACTUAL.segments.map(g=>g.months[PERFORMANCE_FEE_MONTH].fee)):s.performanceFees)-s.performanceFees;
 return {aum,feeRate,performanceFees,adjustment:r.forecastRevenue-r.revenue-aum-feeRate-performanceFees};
}
const words=v=>{const a=Math.abs(v);return 'EUR '+(a>=999500?(a/1e6).toFixed(2)+'m':(a/1000).toFixed(0)+'k');};
const SMALL_GAP=500;
// One sentence on the forecast profit gap: revenue and cost effects, each with its largest driver.
function explainGap(s,r,drivers,costDrivers){
 const revenue=r.forecastRevenue-r.revenue,cost=r.forecastCost-r.cost,gap=revenue-cost,parts=[];
 if(Math.abs(revenue)>=SMALL_GAP){
  const up=revenue>0,[top]=Object.entries(drivers).sort((a,b)=>up?b[1]-a[1]:a[1]-b[1])[0],aumUp=r.aumForecast.average>r.aum.average;
  const why={aum:aumUp===up?(up?'as AuM runs ahead of plan':'as AuM trails plan'):'as AuM shifts towards '+(up?'higher':'lower')+'-fee segments',feeRate:'mainly '+(up?'higher':'lower')+' fee rates',performanceFees:'mainly '+(up?'higher':'lower')+' performance fees',adjustment:'mainly the manual revenue adjustment'}[top];
  parts.push({effect:revenue,text:words(revenue)+' from '+(up?'higher':'lower')+' revenue'+(why.startsWith('as ')?' ':', ')+why});
 }
 if(Math.abs(cost)>=SMALL_GAP){
  const top=[...costDrivers].sort((a,b)=>cost>0?b.value-a.value:a.value-b.value)[0];
  // "Mainly" only when one driver explains at least half of the gap.
  parts.push({effect:-cost,text:words(cost)+' from '+(cost>0?'cost overspend':'lower costs')+', '+(top.value/cost>=.5?'mainly ':'led by ')+top.name+' ('+words(top.value)+')'});
 }
 const subject=s.cutoff===12?'Full-year profit':'Forecast profit';
 if(Math.abs(gap)<SMALL_GAP)return subject+' is in line with budget'+(parts.length===2?': '+parts[0].text+', offset by '+parts[1].text:'')+'.';
 // Effects in the direction of the gap come first, then by size.
 parts.sort((a,b)=>Math.sign(gap)*(Math.sign(b.effect)-Math.sign(a.effect))||Math.abs(b.effect)-Math.abs(a.effect));
 const offset=parts.length===2&&parts[0].effect*parts[1].effect<0;
 return subject+' is '+words(gap)+(gap>0?' above':' below')+' budget: '+parts.map(p=>p.text).join(offset?', partly offset by ':', ')+'.';
}
// EUR per EUR m of AuM as basis points of AuM: EUR 100 per EUR m = 1 bp.
export const perMillionToBps=v=>v===null?null:v/100;
// Everything the Budget vs actual & forecast tab shows. `cost` marks lines where lower is better.
export function performanceReport(s,r=calculate(s)){
 const n=s.cutoff,types=d=>Object.entries(COST_TYPES).map(([id,t])=>({id,name:t.name,cost:true,...d.byType[id]}));
 const line=(id,name,cost,budget,ytdBudget,ytdActual,forecast)=>({id,name,cost,budget,ytdBudget,ytdActual,forecast});
 const costLine=(id,name,d)=>line(id,name,true,d.cost,d.ytdBudget,d.ytdActual,d.forecast);
 const revenue=line('revenue','Revenue',false,r.revenue,r.ytdBudgetRevenue,r.ytdRevenue,r.forecastRevenue),costs=costLine('costs','Operating costs',r.total);
 const profit=line('profit','Operating profit',false,r.profit,r.ytdBudgetRevenue-r.ytdBudgetCost,r.ytdProfit,r.forecastProfit);
 const departments=r.departments.map(d=>({...costLine(d.id,d.name,d),types:types(d)}));
 // Average AuM over the months covered. Costs for part of a year are annualised, so all columns read as EUR per year.
 const averageAum=(plan,months)=>months?sum(plan.months.slice(0,months).map(m=>m.average))/months:0;
 const columns={budget:[r.aum,12],ytdBudget:[r.aum,n],ytdActual:[r.aumForecast,n],forecast:[r.aumForecast,12]};
 const kpi=(id,name,unit,cost,value)=>({id,name,unit,cost,...Object.fromEntries(Object.entries(columns).map(([k,[plan,months]])=>[k,months?value(k,averageAum(plan,months),months):null]))});
 const kpis=[
  kpi('costIncome','Cost-income ratio','%',true,k=>pct(costs[k],revenue[k])),
  kpi('costPerAum','Cost per EUR m of AuM','EUR',true,(k,aum,months)=>aum?costs[k]*12/months/(aum/1e6):null),
  kpi('margin','Operating margin','%',false,k=>pct(profit[k],revenue[k]))
 ];
 const drivers=revenueDrivers(s,r),costDrivers=departments.flatMap(d=>d.types.map(t=>({id:d.id+'.'+t.id,name:t.name+' in '+d.name,value:t.forecast-t.budget})));
 return {lines:[revenue,...types(r.total),costs,profit],departments,costs,kpis,revenueDrivers:drivers,costDrivers,profitGap:profit.forecast-profit.budget,headline:explainGap(s,r,drivers,costDrivers)};
}
// Turns a scenario into the shock for rollMonths(). It can only hit an open month: a start month that is already closed moves to the
// first open month, and with 12 closed months there is no shock (null). The flow is spread over segments in proportion to their AuM
// after the market move, so every segment changes by the same fraction. Outflows stop at zero AuM.
function shockAt(s,base,{market,flowM,month}){
 if(s.cutoff===12)return null;
 const index=Math.max(month-1,s.cutoff),aum=base.months[index].opening*(1+market/100),flow=aum?Math.max(flowM*1e6,-aum)/aum:0;
 return {index,market:market/100,performance:performanceFeeFactor(market),flow,flowAmount:flow*aum};
}
// Savings from management actions, in EUR of full-year forecast cost. `month` is the scenario's first month (1-12), or null when the
// year is closed and nothing can be saved.
// Hiring freeze: hires planned from that month on are not made, which also saves their per-FTE costs in the driver-based plan.
// Bonus cut: the pool is a share of the full-year personnel forecast, already inside it. It is paid after year-end, so the whole
// pool can still be cut. The freeze comes first, so the bonus of a hire that is not made is not saved twice.
function managementSavings(s,r,month,{bonusShare,bonusCut,freezeHires}){
 if(month===null)return {openHires:0,bonusPool:0,hiring:0,bonus:0,total:0};
 const open=d=>d.hires>0&&d.hireMonth>=month&&!['topdown','incremental'].includes(r.method)&&!(r.method==='zero'&&!d.approved.personnel);
 const openHires=sum(s.teams.filter(open).map(d=>d.hires)),freeze=freezeHires&&openHires>0;
 const after=freeze?calculate({...s,teams:s.teams.map(d=>open(d)?{...d,hires:0}:d)},r.method):r;
 const hiring=r.forecastCost-after.forecastCost,bonusPool=after.total.byType.pc.forecast*bonusShare/100,bonus=bonusPool*bonusCut/100;
 return {openHires,bonusPool,hiring,bonus,total:hiring+bonus};
}
// One market scenario against the base forecast. Revenue follows AuM; before management actions, operating costs are the base forecast
// costs, unchanged. `change` = scenario - base; for the two ratios it is in percentage points. `after` is the scenario after management
// actions, and `offset` the share of the profit hit they win back in % (null when profit does not fall).
export function marketScenario(s,scenario=s.shock,r=calculate(s),actions=s.actions){
 const shock=shockAt(s,r.aumForecast,scenario),forecast=shock?revenueForecast(s,shock):r.aumForecast,month=shock?shock.index+1:null;
 const result=(f,costs)=>{const revenue=f.revenue,profit=revenue-costs;return {closingAum:f.closing,averageAum:f.average,revenue,performanceFees:f.performanceFees,costs,profit,margin:pct(profit,revenue),costIncome:pct(costs,revenue)};};
 const base=result(r.aumForecast,r.forecastCost),before=result(forecast,r.forecastCost),savings=managementSavings(s,r,month,actions);
 const change=Object.fromEntries(Object.keys(base).map(k=>[k,base[k]===null||before[k]===null?null:before[k]-base[k]]));
 return {month,flow:shock?shock.flowAmount:0,base,scenario:before,change,savings,after:result(forecast,r.forecastCost-savings.total),offset:change.profit<=-.5?savings.total/-change.profit*100:null,months:forecast.months};
}
// The preset with the same market move and flows, or undefined for a custom scenario.
export const matchScenario=shock=>MARKET_SCENARIOS.find(x=>x.market===shock.market&&x.flowM===shock.flowM);
export function validate(s){
 const errors=[];
 for(const [key,min,max] of [['performanceFees',0,1e9],['costCap',0,1e9],['units',0,100000],['load',0,100],['payRise',-50,100],['days',0,260],['vendorUnit',0,1e7],['projectUnit',0,1e8],['seat',0,100000],['itSeat',0,100000],['forecastRevenue',-100,500]])if(!Number.isFinite(s[key])||s[key]<min||s[key]>max)errors.push(key);
 if(!Number.isInteger(s.cutoff)||s.cutoff<0||s.cutoff>12)errors.push('cutoff');
 if(!Number.isInteger(s.payRiseMonth)||s.payRiseMonth<1||s.payRiseMonth>12)errors.push('payRiseMonth');
 for(const [k,max] of Object.entries(SHOCK_LIMITS))if(!Number.isFinite(s.shock?.[k])||Math.abs(s.shock[k])>max)errors.push('shock.'+k);
 for(const [k,max] of Object.entries(ACTION_LIMITS))if(!Number.isFinite(s.actions?.[k])||s.actions[k]<0||s.actions[k]>max)errors.push('actions.'+k);
 if(typeof s.actions?.freezeHires!=='boolean')errors.push('actions.freezeHires');
 if(!Number.isInteger(s.shock?.month)||s.shock.month<1||s.shock.month>12)errors.push('shock.month');
 for(const d of DEPTS)if(!Number.isFinite(s.forecastAdjust?.[d.id])||s.forecastAdjust[d.id]<-100||s.forecastAdjust[d.id]>500)errors.push('forecastAdjust.'+d.id);
 if(!METHODS.some(x=>x.id===s.method))errors.push('method');
 if(!Array.isArray(s.teams)||s.teams.length!==TEAMS.length||s.teams.some((d,i)=>d?.id!==TEAMS[i].id))return ['teams'];
 if(!Array.isArray(s.segments)||s.segments.length!==SEGMENTS.length||s.segments.some((g,i)=>g?.id!==SEGMENTS[i].id||g.asset!==SEGMENTS[i].asset||g.channel!==SEGMENTS[i].channel))return ['segments'];
 for(const k of Object.keys(ASSETS))if(!Number.isFinite(s.market?.[k])||s.market[k]<-100||s.market[k]>200)errors.push('market.'+k);
 for(const g of s.segments)for(const [k,min,max] of [['aumM',0,1e6],['feeBps',0,1000],['flowM',-1e6,1e6]])if(!Number.isFinite(g[k])||g[k]<min||g[k]>max)errors.push(g.id+'.'+k);
 // Outflows cannot exceed the money that is there. The tolerance only absorbs floating-point noise.
 if(!errors.length&&revenuePlan(s).segments.some(g=>g.months.some(m=>m.closing<-.01)))errors.push('negative AuM');
 for(const k of CATS)if(!Number.isFinite(s.uplifts[k])||s.uplifts[k]<-100||s.uplifts[k]>500)errors.push(k);
 s.teams.forEach(d=>{for(const k of CATS)if(!Object.hasOwn(TAGS,d.tags?.[k]))errors.push(d.id+'.tags.'+k);for(const k of ['heads','hires','salary','ext','rate','vendor','it','project','other','projects','fixedIt','fixedOther','weight'])if(!Number.isFinite(d[k])||d[k]<0||d[k]>1e9)errors.push(d.id+'.'+k);for(const k of ['workload','hireWorkload'])if(!Number.isFinite(d[k])||d[k]<1||d[k]>100)errors.push(k);if(!Number.isInteger(d.heads)||!Number.isInteger(d.hires))errors.push('headcount');if(!Number.isInteger(d.hireMonth)||d.hireMonth<1||d.hireMonth>12)errors.push('hireMonth');if(!Number.isFinite(d.adjust)||d.adjust<-100||d.adjust>500)errors.push('adjust');});
 if(!sum(s.teams.map(d=>d.weight))&&['topdown','driver'].includes(s.method))errors.push('allocation weights must total more than zero');
 return errors;
}
