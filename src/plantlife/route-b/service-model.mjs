import {objects,lines} from './network.mjs';
import {solve,basis} from './solver.mjs';
import {outlook} from './lifecycle.mjs';
// Illustrative fleet policy: commissioning month relative to Jan 2026, calendar reference life,
// inspection interval. These are NOT manufacturer values, observed failures or safety limits.
const policy={
 pump:[-24,180,6],hx:[-36,240,12],vessel:[-48,300,24],jacket:[-48,240,12],
 line:[-36,300,24],header:[-36,300,24],valve:[-18,144,6],check:[-18,144,12],
 strainer:[-12,144,3],relief:[-18,144,12],instrument:[-12,144,12]
};
const special={'P-101B':[-18,180,6],'CW-S':[-24,180,6]};
const work={overhaul:'P-101A',clean:'HX-101',replace:'P-101A',resize:'L-109'};
// Follow-up inspections are planning fixtures, not a maintenance instruction.
const followUp={overhaul:2,clean:1,replace:1,resize:3};
export const epoch='2026-01-01';
export const dateAt=m=>new Date(Date.UTC(2026,m,1)).toISOString().slice(0,10);
const bounded=v=>Math.max(0,Math.min(1,v));
export function serviceStudy(s,action='base'){
 if(!Number.isInteger(s.month))throw RangeError('whole model months required');
 const current=solve(s,action),now=s.month,cache=new Map([[now,current]]),records=new Map();
 const at=m=>{if(!cache.has(m))cache.set(m,solve({...s,month:m},action));return cache.get(m)};
 const initial=solve({...s,mode:'normal',month:0},'base');
 function asset(id){
  if(records.has(id))return records.get(id);
  const o=objects.get(id);if(!o)throw RangeError('unknown asset');
  const spec=special[id]??policy[o.kind];if(!spec)return null;
  const [original,life,interval]=spec,affected=work[action]===id,newUnit=affected&&['replace','resize'].includes(action);
  const installed=newUnit?0:original,lastReset=affected?0:installed,calendarEnd=installed+life;
  const physical=Object.hasOwn(current.indices,id);
  const condition=m=>{
   if(m<installed)return null;
   if(!physical)return bounded(1-(1-basis.threshold)*(m-installed)/life);
   if(m<0)return bounded(1+(initial.indices[id]-1)*(m-original)/(-original));
   return at(m).indices[id];
  };
  let end=calendarEnd,reason='calendar',censored=false;
  if(physical){let crossing=null;for(let m=0;m<=Math.min(calendarEnd,120);m++){if(condition(m)<=basis.threshold){crossing=m;break}}
   if(crossing!==null){end=crossing;reason='condition'}else if(end>120){end=120;reason='model-range';censored=true}}
  const rul=Math.max(0,end-now),history=[{month:installed,type:newUnit?action:'commission'}];
  for(let m=installed+interval;m<=now;m+=interval){if(affected&&m>=0)break;history.push({month:m,type:'inspect'})}
  if(affected){if(!newUnit)history.push({month:0,type:action});for(let m=interval;m<=now;m+=interval)history.push({month:m,type:'inspect'})}
  const routine=lastReset+(Math.floor((now-lastReset)/interval)+1)*interval;
  const check=affected?followUp[action]:null;
  if(check!==null&&check<=now){history.push({month:check,type:'inspect',kind:'follow-up'});history.sort((a,b)=>a.month-b.month)}
  const next=check!==null&&check>now?Math.min(check,routine):routine;
  const review=!censored&&rul<=interval?now:null;
  const host=o.on??id,connections=lines.filter(l=>l.from===host||l.to===host);
  const active=r=>o.kind==='line'?r.line[id].q>0:host==='HX-101'?r.thermal.removed>0:
   host==='R-101'?r.q>0:connections.some(l=>r.line[l.id].q>0);
  // Static pressure exposure and energized instrument hours are not measured by the loop.
  let hours=null;if(!['EV-101','RV-101','AV-101','DV-101'].includes(host)){
   let activeMonths=0;for(let m=installed;m<now;m++)if(active(m<0?initial:at(m)))activeMonths++;
   hours=activeMonths*basis.hours/12;
  }
  // Calendar age, not accumulated duty hours, is used by the calendar proxy.
  const pastStart=Math.max(installed,now-24),futureEnd=Math.max(now,end);
  const points=[];for(let m=pastStart;m<=futureEnd;m++)points.push({month:m,h:condition(m)});
  const result={id,physical,installed,life,interval,hours,condition:condition(now),rul,end,reason,censored,
   history,next,review,points,now,asOf:dateAt(now),method:physical?'solver-index':'calendar-proxy'};
  records.set(id,result);return result;
 }
 const evaluated=outlook(s,action),conditional=evaluated.months===null&&s.proof!=='failed'?outlook({...s,proof:'fixture-pass',reserve:true},action):evaluated;
 return {s,action,current,asset,evaluated,conditional,
  maintenance:()=>[...objects.keys()].map(asset).filter(Boolean).sort((a,b)=>a.next-b.next||a.id.localeCompare(b.id))};
}
