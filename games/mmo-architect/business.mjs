// Deterministic market competition and operating forecasts.
export function marketConditions(day,quality,price,reputation){
 const rivals=[{name:'Iron Realms',quality:65+10*Math.sin(day/12),price:12},{name:'Astral Odyssey',quality:75+8*Math.sin(day/19+2),price:15},{name:'Evergreen Online',quality:50+12*Math.sin(day/8+1),price:0}];
 const appeal=(q,p)=>Math.max(5,q-p*1.5);
 const own=appeal(quality,price)*(0.6+Math.max(0,Math.min(100,reputation))/100);
 const total=own+rivals.reduce((sum,r)=>sum+appeal(r.quality,r.price),0);
 const share=own/total;
 return {rivals,share,multiplier:Math.max(.25,Math.min(1.5,share*4))};
}
export function operatingForecast(history,cash){
 const days=history.slice(-7),net=days.length?days.reduce((sum,d)=>sum+d.revenue-d.expense,0)/days.length:0;
 return {net,monthly:net*30,runway:net<0?Math.max(0,cash)/-net:null,days:days.length};
}

export function supportState(b){return b.support??={staff:0,tickets:[],resolved:0,serial:0,payroll:0}}
export function openTicket(b,player,reason,day){let st=supportState(b);if(st.tickets.length>=100||st.tickets.some(t=>t.player===player))return false;st.tickets.push({id:++st.serial,player,reason,day,work:0});return true}
export function supportStep(b,days,onResolve){let st=supportState(b),budget=Math.max(0,days)*st.staff*8;while(budget>0&&st.tickets.length){let t=st.tickets[0],used=Math.min(budget,1-t.work);t.work+=used;budget-=used;if(t.work>=1-1e-9){st.tickets.shift();st.resolved++;onResolve(t)}else break}let cost=days*st.staff*20;st.payroll+=cost;return cost}

export function infrastructure(b){return b.infrastructure??={level:0,payroll:0}}
export function infrastructureMetrics(level,load){level=Math.max(0,Math.min(3,level));load=Math.max(0,load);return {cost:[0,8,20,45][level],latency:Math.round(30+Math.max(0,load-.55-level*.12)*300),penalty:Math.max(0,load-.7-level*.1)*30}}

export const specialistRoles={design:{name:'Game designers',hire:200,wage:30},qa:{name:'QA testers',hire:150,wage:25},platform:{name:'Platform engineers',hire:250,wage:40},marketing:{name:'Marketing specialists',hire:150,wage:25}};
export function specialists(b){return b.specialists??={design:0,qa:0,platform:0,marketing:0}}
export function specialistEffects(b){let s=specialists(b);return {quality:s.design*3+s.qa*2,latencyReduction:s.platform*8,awareness:s.marketing*.012,payroll:Object.entries(specialistRoles).reduce((sum,[k,r])=>sum+(s[k]||0)*r.wage,0)}}

export const campaignTypes={social:{name:'Social media',cost:100,duration:2,boost:.04},creator:{name:'Creator sponsorship',cost:350,duration:4,boost:.09},launch:{name:'Launch campaign',cost:800,duration:7,boost:.16}};
export function campaignState(b){return b.campaigns??={active:null,history:[]}}
export function campaignTick(b,day){let s=campaignState(b);if(s.active&&day>=s.active.end){s.history.unshift(s.active);s.history=s.history.slice(0,20);s.active=null}return s.active}
export function startCampaign(b,key,day,cash){let s=campaignState(b),r=campaignTypes[key];if(!r||s.active||cash<r.cost)return 0;s.active={key,start:day,end:day+r.duration,cost:r.cost,visitors:0,accounts:0};return r.cost}

export function financeState(b){return b.finance??={debt:0,borrowed:0,principalPaid:0,interestPaid:0}}
export function borrow(b,amount){let f=financeState(b);if(![500,1000,2500].includes(amount)||f.debt+amount>5000)return 0;f.debt+=amount;f.borrowed+=amount;return amount}
export function repay(b,amount,cash){let f=financeState(b),paid=Math.max(0,Math.min(amount,cash,f.debt));f.debt-=paid;f.principalPaid+=paid;return paid}
export function financeStep(b,days){let f=financeState(b),interest=f.debt*.01*Math.max(0,days);f.interestPaid+=interest;return interest}

export function retentionState(b){return b.retention??={departures:[],snapshots:[]}}
export function recordDeparture(b,day,segment,reason){let r=retentionState(b);r.departures.push({day,segment,reason});r.departures=r.departures.slice(-1000)}
export function retentionSnapshot(b,day,accounts,registered,churn){let r=retentionState(b);r.snapshots.push({day,accounts,registered,churn});r.snapshots=r.snapshots.slice(-31)}
export function retentionReport(b,day){let r=retentionState(b),recent=r.departures.filter(d=>d.day>=day-7),reasons={};for(let d of recent)reasons[d.reason]=(reasons[d.reason]||0)+1;let first=r.snapshots[0],last=r.snapshots.at(-1);return {departures:recent.length,reasons,net:first&&last?last.accounts-first.accounts:0,days:first&&last?last.day-first.day:0}}
