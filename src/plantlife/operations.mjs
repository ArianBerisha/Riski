import {basis,actions,simulate} from './model.mjs';
export const scenarios=['normal','worn','failed','standby','fouled'];
export function operating(s,action='base'){
  if(!scenarios.includes(s.scenario))throw RangeError('scenario');
  const ref=simulate(s,action),row=actions.find(([id])=>id===action);
  const failed=['failed','standby'].includes(s.scenario);
  // Standby is running ONLY in the explicit transfer scenario. Never infer successful start.
  const standby=s.scenario==='standby',running=!failed||standby;
  const main=failed?0:Math.max(0,ref.pump-(s.scenario==='worn'?.22:0));
  const pump=standby?.78:main,hx=Math.max(.05,ref.hx-(s.scenario==='fouled'?.20:0));
  const resistance=1+(1-hx)*.6;
  const flow=running?basis.flow*row[3]*Math.sqrt(pump/resistance):0;
  const head=basis.head*resistance*(flow/basis.flow)**2;
  const power=basis.power*(flow/basis.flow)*(head/basis.head)/(.65+.35*pump)/(standby?1:row[4]);
  const cooling=basis.capacity*hx*Math.sqrt(flow/basis.flow);
  const outlet=flow>0?basis.inlet+ref.duty/(1.16*flow):null;
  const outage=running?ref.outage:basis.hours,available=100*(1-outage/basis.hours);
  const energy=power*(basis.hours-outage),co2=energy*basis.grid+ref.material*basis.materialFactor;
  const times=[(pump-basis.threshold)/basis.trends.pump,(hx-basis.threshold)/basis.trends.hx,(ref.vessel-basis.threshold)/basis.trends.vessel];
  const life=Math.max(0,Math.min(...times)/s.load);
  const blocked=[...(s.proof==='demo-pass'?[]:['proof']),...(flow<basis.minFlow?['flow']:[]),...(cooling<ref.duty?['capacity']:[]),...(available<basis.minAvailability?['availability']:[])];
  return {...ref,main,standby,running,hx,flow,head,power,cooling,outlet,outage,available,energy,co2,life,blocked,
    efficiency:power>0?flow/power:null};
}
export function options(s){
  const rows=actions.map(([id])=>operating(s,id)),metrics=r=>[-r.life,r.energy,r.material,r.outage,r.co2];
  return rows.map(r=>({...r,front:!r.blocked.length&&!rows.some(o=>!o.blocked.length&&metrics(o).every((v,i)=>v<=metrics(r)[i])&&metrics(o).some((v,i)=>v<metrics(r)[i]))}));
}
