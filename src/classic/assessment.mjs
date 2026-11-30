import {assess,keys} from '../mobility/model.mjs';
import {cumulative} from './trajectory.mjs';
export function evaluateDay(activities,d,rows){
  const base={schema:'classic-assessment/1',catalog:d.release,state:'invalid'};
  const ids=new Set(),usable=[],excluded=[],trace=[];
  for(const a of activities){const e=rows.get(a?.mode);if(!a||!e||!a.id||ids.has(a.id)||!Number.isFinite(a.n)||a.n<0)return base;ids.add(a.id);
    const unit=a.unit===undefined?e.exposure_unit:a.unit; // Legacy r8a uses catalog input units, never the parameter unit.
    const why=unit!==e.exposure_unit?'unitConflict':!['researchRate','carModel'].includes(e.status)?e.status:null;
    trace.push({id:a.id,mode:a.mode,n:a.n,unit,parameterId:why?null:e.activeId,candidateId:e.parameter?.parameter_id??null,reason:why});if(why)excluded.push({id:a.id,reason:why});else usable.push(a);
  }
  if(!activities.length)return {...base,state:'empty',trace};
  const core=assess(usable,d);if(core.state==='invalid')return base;
  const endpoints=Object.fromEntries(keys.map(k=>{const row=core.endpoints?.[k],covered=row?.covered??[],missing=[...(row?.excluded??[]),...excluded],value=cumulative(covered.map(x=>x.value),1);return [k,{status:!covered.length?'notEstimable':missing.length?'partial':'estimated',totalValue:missing.length?null:value,coveredValue:value,covered,excluded:missing}]}));
  return {...base,state:'assessed',model:core.model,catalogSha256:core.catalogSha256,trace,endpoints};
}
