export const METHODS = [
 {id:'topdown',name:'Top-down',short:'Allocate a ceiling',description:'Set an annual revenue target and operating cost ceiling. Department weights allocate the ceiling; last year’s category mix allocates each department’s costs. FTE is implied by the personnel allocation.'},
 {id:'bottomup',name:'Bottom-up',short:'Build from requests',description:'Add each department’s internal workforce, external capacity, vendor, project and other non-personnel requests. New hires cost only the months from their start month.'},
 {id:'driver',name:'Driver-based',short:'Connect activity to cost',description:'Revenue = engagements × fee. Workforce uses FTE and rates; vendor cost follows engagement volume and workload share; projects use count × unit cost; other NPC uses seat costs plus fixed overhead.'},
 {id:'incremental',name:'Incremental',short:'Adjust last year',description:'Start with FY2025 actuals, then apply revenue growth and category uplifts. Each department can add a cost adjustment. Headcount stays at last year’s level; payroll uplift changes pay, not FTE.'},
 {id:'zero',name:'Zero-based',short:'Justify each package',description:'Start each category at zero and include only approved packages. Amounts come from the department request inputs. Every included package has a visible business rationale; unapproved packages contribute no cost or FTE.'}
];
export const CATS=['personnel','external','vendor','project','other'];
export const LABELS={personnel:'Internal workforce',external:'External workforce',vendor:'Vendor services',project:'Project costs',other:'Other NPC'};
export const COLORS={personnel:'#175e59',external:'#5a9a90',vendor:'#7b87b8',project:'#b1b7d7',other:'#d9c59c'};
export const MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
export const REVENUE_PHASE=[.065,.065,.08,.075,.08,.09,.07,.065,.09,.10,.105,.115];
export const PROJECT_PHASE=[.02,.04,.09,.05,.08,.12,.05,.06,.14,.08,.12,.15];
export const DEPTS=[
 {id:'sales',name:'Sales',tag:'Commercial',fte:18,salary:72000,ext:2,rate:650,vendor:100000,project:120000,other:180000,projects:2,weight:35,priorPersonnel:1581120},
 {id:'marketing',name:'Marketing',tag:'Growth',fte:10,salary:65000,ext:1.5,rate:600,vendor:180000,project:90000,other:100000,projects:2,weight:23,priorPersonnel:793000},
 {id:'accounting',name:'Accounting',tag:'Control',fte:7,salary:62000,ext:1,rate:550,vendor:80000,project:60000,other:70000,projects:1,weight:13,priorPersonnel:529480},
 {id:'finance',name:'Finance',tag:'Planning',fte:9,salary:78000,ext:1,rate:700,vendor:110000,project:120000,other:90000,projects:2,weight:19,priorPersonnel:856440},
 {id:'workforce',name:'Workforce Controlling',tag:'People & capacity',fte:6,salary:68000,ext:.5,rate:600,vendor:50000,project:60000,other:60000,projects:1,weight:10,priorPersonnel:497760}
];
export const sum=a=>a.reduce((s,v)=>s+v,0);
export const pct=(a,b)=>b===0?null:a/b*100;
export function defaults(){return {method:'bottomup',cutoff:6,revenue:9600000,costCap:6600000,units:320,fee:30000,load:22,payRise:3,days:200,vendorUnit:1500,projectUnit:60000,seat:350,revenueGrowth:7,uplifts:{personnel:4,external:3,vendor:3,project:0,other:3},forecastRevenue:2,forecastCost:2,depts:DEPTS.map(d=>({id:d.id,heads:d.fte,workload:100,hires:0,hireWorkload:100,hireMonth:7,salary:d.salary,ext:d.ext,rate:d.rate,vendor:d.vendor,project:d.project,other:d.other,projects:d.projects,fixedOther:d.other-d.fte*350*12,weight:d.weight,adjust:0,approved:Object.fromEntries(CATS.map(k=>[k,true])),rationale:{personnel:'Core team for agreed service delivery',external:'Specialist capacity and temporary coverage',vendor:'Contracted platforms and professional services',project:'Approved transformation initiatives',other:'Travel, premises and operational overhead'}}))};}
export const clone=o=>JSON.parse(JSON.stringify(o));
export const priorDept=d=>({personnel:d.priorPersonnel,external:d.ext*200*d.rate,vendor:d.vendor*.95,project:d.project*.9,other:d.other*.97});
export function prior(){const costs=DEPTS.map(d=>sum(Object.values(priorDept(d))));return {revenue:9000000,cost:sum(costs)};}
export function annualRevenue(s,method=s.method){return method==='driver'?s.units*s.fee:method==='incremental'?9000000*(1+s.revenueGrowth/100):s.revenue;}
export function departmentPlan(s,d,method=s.method){
 const b=DEPTS.find(x=>x.id===d.id),p=priorDept(b),categories={},monthly={},totalWeight=sum(s.depts.map(x=>x.weight));
 const openingFte=d.heads*d.workload/100,newFte=d.hires*d.hireWorkload/100;
 let avgFte=openingFte+newFte*(13-d.hireMonth)/12,endFte=openingFte+newFte,endHeads=d.heads+d.hires,externalFte=d.ext;
 if(method==='topdown'){
  const allocation=s.costCap*(totalWeight?d.weight/totalWeight:0),priorTotal=sum(Object.values(p));
  CATS.forEach(k=>categories[k]=allocation*p[k]/priorTotal);
  const loadedSalary=d.salary*(1+s.payRise/100)*(1+s.load/100);
  avgFte=loadedSalary?categories.personnel/loadedSalary:0;endFte=avgFte;endHeads=null;
  externalFte=s.days*d.rate?categories.external/(s.days*d.rate):0;
 }else if(method==='incremental'){
  CATS.forEach(k=>categories[k]=p[k]*(1+s.uplifts[k]/100)*(1+d.adjust/100));
  avgFte=b.fte;endFte=b.fte;endHeads=b.fte;externalFte=b.ext;
 }else{
  const salary=d.salary*(1+s.payRise/100)*(1+s.load/100);
  categories.personnel=avgFte*salary;
  categories.external=d.ext*s.days*d.rate;
  categories.vendor=method==='driver'?s.units*(totalWeight?d.weight/totalWeight:0)*s.vendorUnit:d.vendor;
  categories.project=method==='driver'?d.projects*s.projectUnit:d.project;
  categories.other=method==='driver'?avgFte*s.seat*12+d.fixedOther:d.other;
  if(method==='zero'){
   CATS.forEach(k=>{if(!d.approved[k]) categories[k]=0;});
   if(!d.approved.personnel)avgFte=endFte=endHeads=0;
   if(!d.approved.external)externalFte=0;
  }
 }
 CATS.forEach(k=>monthly[k]=Array.from({length:12},(_,m)=>{
  if(k==='personnel'&&['bottomup','driver','zero'].includes(method))return method==='zero'&&!d.approved.personnel?0:(openingFte+(m+1>=d.hireMonth?newFte:0))*d.salary*(1+s.payRise/100)*(1+s.load/100)/12;
  // Seat costs track hiring months in the driver model as well.
  if(k==='other'&&method==='driver')return (openingFte+(m+1>=d.hireMonth?newFte:0))*s.seat+d.fixedOther/12;
  return categories[k]*(k==='project'?PROJECT_PHASE[m]:1/12);
 }));
 const cost=sum(Object.values(categories));
 return {id:d.id,name:b.name,categories,monthly,cost,avgFte,endFte,endHeads,externalFte};
}
export function actuals(){
 const s=defaults();s.payRise=0;
 const factors={personnel:1.04,external:1.08,vendor:1.10,project:1.12,other:1.06};
 const wobble=[1.02,.99,1.01,1.025,1.035,1.01,.98,1.01,1.03,1.01,1.02,1.025];
 const departments=s.depts.map(d=>{const p=departmentPlan(s,d);const monthly=Object.fromEntries(CATS.map(k=>[k,p.monthly[k].map((v,i)=>v*factors[k]*(k==='personnel'?1:wobble[i]))]));return {id:d.id,monthly};});
 const revenue=REVENUE_PHASE.map((p,i)=>9000000*1.05*p*[.98,.95,1.01,.98,.96,1,1.03,1.01,1.04,1.02,.98,1.01][i]);
 return {departments,revenue};
}
export const ACTUAL=actuals();
export function calculate(s,method=s.method){
 const n=s.cutoff,departments=s.depts.map(d=>{
  const p=departmentPlan(s,d,method),a=ACTUAL.departments.find(x=>x.id===d.id);
  const budgetMonths=Array.from({length:12},(_,i)=>sum(CATS.map(k=>p.monthly[k][i])));
  const actualMonths=Array.from({length:12},(_,i)=>sum(CATS.map(k=>a.monthly[k][i])));
  const forecastMonths=budgetMonths.map((v,i)=>i<n?actualMonths[i]:v*(1+s.forecastCost/100));
  return {...p,budgetMonths,actualMonths,forecastMonths,ytdBudget:sum(budgetMonths.slice(0,n)),ytdActual:sum(actualMonths.slice(0,n)),forecast:sum(forecastMonths)};
 });
 const revenue=annualRevenue(s,method),cost=sum(departments.map(d=>d.cost));
 const monthly=Array.from({length:12},(_,i)=>({month:MONTHS[i],budgetRevenue:revenue*REVENUE_PHASE[i],actualRevenue:i<n?ACTUAL.revenue[i]:null,budgetCost:sum(departments.map(d=>d.budgetMonths[i])),actualCost:i<n?sum(departments.map(d=>d.actualMonths[i])):null,forecastRevenue:i<n?ACTUAL.revenue[i]:revenue*REVENUE_PHASE[i]*(1+s.forecastRevenue/100),forecastCost:sum(departments.map(d=>d.forecastMonths[i]))}));
 const ytdRevenue=sum(monthly.slice(0,n).map(x=>x.actualRevenue)),ytdBudgetRevenue=sum(monthly.slice(0,n).map(x=>x.budgetRevenue)),ytdCost=sum(departments.map(d=>d.ytdActual)),ytdBudgetCost=sum(departments.map(d=>d.ytdBudget));
 const forecastRevenue=sum(monthly.map(x=>x.forecastRevenue)),forecastCost=sum(monthly.map(x=>x.forecastCost));
 return {method,departments,monthly,revenue,cost,profit:revenue-cost,margin:pct(revenue-cost,revenue),avgFte:sum(departments.map(d=>d.avgFte)),endFte:sum(departments.map(d=>d.endFte)),endHeads:method==='topdown'?null:sum(departments.map(d=>d.endHeads)),externalFte:sum(departments.map(d=>d.externalFte)),ytdRevenue,ytdBudgetRevenue,ytdCost,ytdBudgetCost,ytdProfit:ytdRevenue-ytdCost,forecastRevenue,forecastCost,forecastProfit:forecastRevenue-forecastCost,forecastMargin:pct(forecastRevenue-forecastCost,forecastRevenue)};
}
export function validate(s){
 const errors=[];
 for(const [key,min,max] of [['revenue',0,1e9],['costCap',0,1e9],['units',0,100000],['fee',0,1e7],['load',0,100],['payRise',-50,100],['days',0,260],['vendorUnit',0,1e7],['projectUnit',0,1e8],['seat',0,100000],['revenueGrowth',-100,500],['forecastRevenue',-100,500],['forecastCost',-100,500]])if(!Number.isFinite(s[key])||s[key]<min||s[key]>max)errors.push(key);
 if(!Number.isInteger(s.cutoff)||s.cutoff<0||s.cutoff>12)errors.push('cutoff');
 if(!METHODS.some(x=>x.id===s.method))errors.push('method');
 if(!Array.isArray(s.depts)||s.depts.length!==5)return ['departments'];
 for(const k of CATS)if(!Number.isFinite(s.uplifts[k])||s.uplifts[k]<-100||s.uplifts[k]>500)errors.push(k);
 s.depts.forEach(d=>{for(const k of ['heads','hires','salary','ext','rate','vendor','project','other','projects','fixedOther','weight'])if(!Number.isFinite(d[k])||d[k]<0||d[k]>1e9)errors.push(d.id+'.'+k);for(const k of ['workload','hireWorkload'])if(!Number.isFinite(d[k])||d[k]<1||d[k]>100)errors.push(k);if(!Number.isInteger(d.heads)||!Number.isInteger(d.hires))errors.push('headcount');if(!Number.isInteger(d.hireMonth)||d.hireMonth<1||d.hireMonth>12)errors.push('hireMonth');if(!Number.isFinite(d.adjust)||d.adjust<-100||d.adjust>500)errors.push('adjust');});
 if(!sum(s.depts.map(d=>d.weight))&&['topdown','driver'].includes(s.method))errors.push('allocation weights must total more than zero');
 return errors;
}
