import {reviewedRates,admit} from './reviewed.mjs';
// Join exported evidence by identity. Neither a source directory nor a non-null rate is approval.
const split=[['car_driver','Pkw-Fahrer','Car driver','car'],['car_passenger','Pkw-Mitfahrer','Car passenger','car'],['rail_regional','Regionalbahn','Regional rail','train'],['rail_distance','Fernbahn','Long-distance rail','train']];
const near=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&a>0&&Math.abs(a-b)<=1e-12*a;
export function evidenceIndex(d,parameters,archive,reviewed=reviewedRates){
  const rows=new Map();
  for(const mode of d.modes){
    const candidates=parameters.filter(p=>p.mode_id===mode.id&&p.endpoint==='fatality');if(candidates.length!==1)throw Error('Ambiguous or missing evidence record: '+mode.id);
    const p=candidates[0],old=archive.parameters.find(x=>x.mode_id===mode.id&&x.endpoint===p.endpoint),dataset=archive.datasets.find(x=>x.dataset_id===old?.dataset_id),source=archive.sources.find(x=>x.source_id===dataset?.source_id),gate=archive.evidence_gate.find(x=>x.parameter_id===old?.parameter_id);
    let status='noRate';
    if(mode.id==='car')status='carModel'; // Direct aggregate rate is NOT used in this channel.
    else if(p.rate!=null){if(mode.exposure_unit!=='person_km'||p.rate_unit!=='fatalities/passenger-km')status='unitConflict';
      else if(!['bus','train','plane'].includes(mode.id)||gate?.decision!=='research'||p.evidence_status!=='research'||mode.evidence_status!=='research'||!near(mode.rate,p.rate)||!near(old?.rate,p.rate)||!near(p.numerator/p.denominator,p.rate)||!source||!p.period)status='unverified';else status='researchRate'}
    rows.set(mode.id,{...mode,parameter:p,source:source??null,dataset:dataset??null,gate:gate??null,archiveId:old?.parameter_id??null,natural:archive.modes.find(x=>x.mode_id===mode.id)?.natural_exposure??null,status,activeId:status==='carModel'?'car.road × severity × modifiers':status==='researchRate'?p.parameter_id:null,sourceType:status==='carModel'?'model-derived':p.rate==null?null:'secondary compilation',originalVerified:false,interval:null});
  }
  const ids=new Set(parameters.map(p=>p.parameter_id)),modes=new Set();for(const r of reviewed){if(ids.has(r.id)||modes.has(r.modeId))throw Error('Duplicate preferred parameter');const row=admit(r,rows);rows.set(row.id,row);ids.add(r.id);modes.add(r.modeId)}
  for(const [id,de,en,parent] of split)rows.set(id,{id,de,en,parent,status:'notSeparated',exposure_unit:null,parameter:null,activeId:null,interval:null});
  return rows;
}
