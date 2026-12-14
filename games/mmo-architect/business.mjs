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
