import {assess,keys} from '../mobility/model.mjs';
import {cumulative} from './trajectory.mjs';
import {outcomes} from './reviewed.mjs';
export const selectedStudy=(a,row)=>a.studyId?(row?.cases??[]).find(r=>r.restricted&&r.id===a.studyId):row?.reviewed;
export function evaluateDay(activities,d,rows){
 const base={schema:'classic-assessment/2',catalog:d.release,state:'invalid'},ids=new Set(),usable=[],missing=[],trace=[],direct=[];
 for(const a of activities){const row=rows.get(a?.mode);if(!a||!row||typeof a.id!=='string'||!a.id||ids.has(a.id)||a.n!=null&&(!Number.isFinite(a.n)||a.n<0))return base;ids.add(a.id);
  const r=selectedStudy(a,row),unit=a.unit===undefined&&!a.studyId?row.exposure_unit:a.unit,required=r?.unit??row.exposure_unit;
  if(a.n!=null&&['trip','journey','skier_run'].includes(unit)&&!Number.isSafeInteger(a.n))return base;
  const why=a.studyId&&!r?'scopeMismatch':a.n==null?'missingExposure':unit!==required?'unitConflict':!r&&!['researchRate','carModel'].includes(row.status)?row.status:null;
  const archiveRate=!why&&!r&&row.status==='researchRate';
  trace.push({id:a.id,mode:a.mode,n:a.n,unit,parameterId:why?null:r?.id??row.activeId,candidateId:row.parameter?.parameter_id??null,reason:why,sourceUrl:r?.sourceUrl??(archiveRate?row.source?.url:null)??null,geography:r?.geography??(archiveRate?row.dataset?.coverage:null)??null,period:r?.period??(archiveRate?row.parameter?.period:null)??null,population:r?.population??(archiveRate?row.parameter?.population:null)??null});
  if(why)missing.push({id:a.id,reason:why});else if(r)direct.push({a,records:[r,...(row.cases??[]).filter(c=>c.companionOf===r.id)]});else usable.push(a);
 }
 if(!activities.length)return {...base,state:'empty',trace};const core=assess(usable,d);if(core.state==='invalid')return base;
 const channels=new Set([...keys,...direct.flatMap(x=>x.records.map(r=>outcomes[r.outcome]))]);const endpoints={};
 for(const k of channels){const old=core.endpoints?.[k],covered=[...(old?.covered??[])],excluded=[...missing,...(old?.excluded??[])];if(!keys.includes(k))excluded.push(...usable.map(a=>({id:a.id,reason:'noEndpoint'})));
  for(const {a,records} of direct){const r=records.find(r=>outcomes[r.outcome]===k);if(!r)excluded.push({id:a.id,reason:'noEndpoint'});else covered.push({id:a.id,parameterId:r.id,value:-Math.expm1(-a.n*r.estimate)})}
  const value=cumulative(covered.map(x=>x.value),1);endpoints[k]={status:!covered.length?'notEstimable':excluded.length?'partial':'estimated',totalValue:excluded.length?null:value,coveredValue:value,covered,excluded};
 }
 const r=direct[0]?.records[0];if(r?.interval&&r.outcome==='fatality'&&direct.length===activities.length&&direct.every(x=>x.records[0].id===r.id))endpoints.death.rateInterval={...r.interval,parameterId:r.id,exposure:direct.reduce((s,x)=>s+x.a.n,0),unit:r.unit};return {...base,state:'assessed',model:core.model,catalogSha256:core.catalogSha256,trace,endpoints};
}
