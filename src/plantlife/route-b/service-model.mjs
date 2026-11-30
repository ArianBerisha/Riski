import {objects} from './network.mjs';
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
  if(physical){let crossing=null;for(let m=now;m<=Math.min(calendarEnd,120);m++){if(condition(m)<=basis.threshold){crossing=m;break}}
   if(crossing!==null){end=crossing;reason='condition'}else if(end>120){end=120;reason='model-range';censored=true}}
  const rul=Math.max(0,end-now),history=[{month:installed,type:newUnit?action:'commission'}];
  for(let m=installed+interval;m<=now;m+=interval){if(affected&&m>=0)break;history.push({month:m,type:'inspect'})}
  if(affected){if(!newUnit)history.push({month:0,type:action});for(let m=interval;m<=now;m+=interval)history.push({month:m,type:'inspect'})}
  const next=lastReset+(Math.floor((now-lastReset)/interval)+1)*interval;
  const review=!censored&&rul<=interval?now:null;
  const duty=m=>{const running=m<0?initial:at(m),host=o.on??id;
   if(/^P-101[AB]$/.test(host))return running.q&&running.branch===host.at(-1)?basis.hours/12:0;
   if(o.kind==='line')return running.line[id].q>0?basis.hours/12:0;
   if(host.startsWith('CW-')||host.endsWith('-201'))return running.cw>0?basis.hours/12:0;
   return running.q>0?basis.hours/12:0};
  let hours=0;for(let m=installed;m<now;m++)hours+=duty(m);
  // Calendar hours in service, not cumulative run time, are used by the calendar proxy.
  const pastStart=Math.max(installed,now-24),futureEnd=Math.max(now,Math.min(end,now+60,physical?120:Infinity));
  const points=[];for(let m=pastStart;m<=futureEnd;m++)points.push({month:m,h:condition(m)});
  const result={id,physical,installed,life,interval,hours,condition:condition(now),rul,end,reason,censored,
   history,next,review,points,now,asOf:dateAt(now),method:physical?'solver-index':'calendar-proxy'};
  records.set(id,result);return result;
 }
 const evaluated=outlook(s,action),conditional=evaluated.months===null?outlook({...s,proof:'fixture-pass',reserve:true},action):evaluated;
 return {s,action,current,asset,evaluated,conditional,
  maintenance:()=>[...objects.keys()].map(asset).filter(Boolean).sort((a,b)=>a.next-b.next||a.id.localeCompare(b.id))};
}
