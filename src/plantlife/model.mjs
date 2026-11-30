// Fictional water-side loop. No plant measurements, chemistry or control design.
export const basis = Object.freeze({flow:60, head:180, power:8, capacity:140, demand:96,
  inlet:25, hours:4000, grid:0.25, materialFactor:2, horizon:12, threshold:0.4,
  minFlow:40, minAvailability:99, trends:{pump:0.008,hx:0.012,vessel:0.002}})
// ID, initial health gain (pump/HX), speed ratio, pump efficiency factor, kg, outage hours
export const actions = [
  ['base',0,0,1,1,0,0],['clean',0,.22,1,1,3,8],
  ['overhaul',.23,0,1,1,18,24],['speed',0,0,.92,1,0,2],
  ['retrofit',.10,.06,1,1.12,35,32],['replace',.30,0,1,1.18,110,48]
];
export function simulate({month=0,load=1,proof='unknown',trend=1}={}, action='base'){
  if(!Number.isFinite(month)||month<0||month>24||![.8,1,1.2].includes(load)||
     ![.75,1,1.25].includes(trend)||!['unknown','failed','demo-pass'].includes(proof))throw RangeError('scenario');
  const row=actions.find(a=>a[0]===action); if(!row)throw RangeError('action');
  const [,pg,hg,speed,eff,material,outage]=row,b=basis;
  const h=(start,gain,rate)=>Math.max(0,Math.min(1,start+gain)-month*rate*load*trend);
  const pump=h(.72,pg,b.trends.pump), hx=h(.75,hg,b.trends.hx), vessel=h(.92,0,b.trends.vessel);
  const resistance=1+(1-hx)*.6, flow=b.flow*speed*Math.sqrt(pump/resistance);
  const head=b.head*resistance*(flow/b.flow)**2;
  const power=b.power*(flow/b.flow)*(head/b.head)/(.65+.35*pump)/eff;
  const cooling=b.capacity*hx*Math.sqrt(flow/b.flow);
  const duty=b.demand*load, outlet=b.inlet+duty/(1.16*flow);
  const available=(1-outage/b.hours)*100, energy=power*(b.hours-outage);
  const life=Math.max(0,Math.min(...[[pump,'pump'],[hx,'hx'],[vessel,'vessel']].map(([v,k])=>(v-b.threshold)/(b.trends[k]*load*trend))));
  const blocked=[];
  if(proof!=='demo-pass')blocked.push('proof');
  if(flow<b.minFlow)blocked.push('flow');
  if(cooling<duty)blocked.push('capacity');
  if(available<b.minAvailability)blocked.push('availability');
  return {action,pump,hx,vessel,flow,head,power,outlet,cooling,duty,life,available,energy,
    material,outage,co2:energy*b.grid+material*b.materialFactor,blocked};
}
export function compare(s){
  const rows=actions.map(([id])=>simulate(s,id));
  const eligible=rows.filter(r=>!r.blocked.length);
  // Pareto comparisons ONLY inside the feasible set. No weighted safety score.
  const objectives=r=>[-r.life,r.energy,r.material,r.outage,r.co2];
  return rows.map(r=>({...r,front:eligible.includes(r)&&!eligible.some(o=>{
    const a=objectives(o),b=objectives(r);
    return a.every((v,i)=>v<=b[i])&&a.some((v,i)=>v<b[i]);
  })}));
}
