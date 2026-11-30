import {reviewedRates,admit,observations} from './reviewed.mjs';
import {literature} from './literature.mjs';
const split=[['car_driver','Pkw-Fahrer','Car driver','car'],['car_passenger','Pkw-Mitfahrer','Car passenger','car'],['rail_regional','Regionalbahn','Regional rail','train'],['rail_distance','Fernbahn','Long-distance rail','train'],['coach','Reisebus (separat)','Coach separately','bus'],['bus_only','Linienbus (separat)','Bus separately','bus']];
const near=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&a>0&&Math.abs(a-b)<=1e-12*a;
export const statusLabels={empirical:['Empirische Rate','Empirical rate available'],research:['Forschungswert','Research estimate available'],proxy:['Näherungswert','Proxy available'],eventsOnly:['Ereignisse belegt, Exposition fehlt','Event data available, exposure missing'],exposureOnly:['Exposition belegt, Ereignisdaten fehlen','Exposure available, event data missing'],incompatible:['Unpassender Nenner oder Personenbezug','Incompatible denominator or population'],insufficient:['Daten vorhanden, nicht allgemein anwendbar','Data available, insufficient evidence'],notIdentified:['Kein belastbarer Datensatz im Register','No reliable data identified in registry']};
export function availability(row){
 if(row.reviewed)return 'empirical';
 if(['carModel','researchRate'].includes(row.status))return 'research';
 if(row.status==='proxy')return 'proxy';
 if(row.cases?.some(r=>r.restricted)||row.literature?.some(r=>r.reported)||row.status==='notSeparated'||row.status==='unverified')return 'insufficient';
 if(row.status==='unitConflict'||row.observations?.some(x=>x.fatalityRate!=null))return 'incompatible';
 if(row.literature?.some(x=>x.eventCount!=null)||row.observations?.some(x=>x.fatalities!=null))return 'eventsOnly';
 if(row.observations?.some(x=>x.measuredExposure!=null))return 'exposureOnly';
 return 'notIdentified';
}
export function evidenceIndex(d,parameters,archive,reviewed=reviewedRates){
 const rows=new Map();
 for(const mode of d.modes){
  const candidates=parameters.filter(p=>p.mode_id===mode.id&&p.endpoint==='fatality');
  if(candidates.length!==1)throw Error('Ambiguous or missing evidence record: '+mode.id);
  const p=candidates[0],old=archive.parameters.find(x=>x.mode_id===mode.id&&x.endpoint===p.endpoint),dataset=archive.datasets.find(x=>x.dataset_id===old?.dataset_id),source=archive.sources.find(x=>x.source_id===dataset?.source_id),gate=archive.evidence_gate.find(x=>x.parameter_id===old?.parameter_id);
  let status='noRate';
  if(mode.id==='car')status='carModel';
  else if(p.rate!=null){
   if(mode.exposure_unit!=='person_km'||p.rate_unit!=='fatalities/passenger-km')status='unitConflict';
   else if(!['bus','train','plane'].includes(mode.id)||gate?.decision!=='research'||p.evidence_status!=='research'||mode.evidence_status!=='research'||!near(mode.rate,p.rate)||!near(old?.rate,p.rate)||!near(p.numerator/p.denominator,p.rate)||!source||!p.period)status='unverified';
   else status='researchRate';
  }
  rows.set(mode.id,{...mode,parameter:p,source:source??null,dataset:dataset??null,gate:gate??null,archiveId:old?.parameter_id??null,natural:archive.modes.find(x=>x.mode_id===mode.id)?.natural_exposure??null,status,activeId:status==='carModel'?'car.road × severity × modifiers':status==='researchRate'?p.parameter_id:null,sourceType:status==='carModel'?'model-derived':p.rate==null?null:'secondary compilation',originalVerified:false,interval:null,cases:[],observations:observations.filter(o=>o.modeId===mode.id),literature:literature.filter(o=>o.modeId===mode.id)});
 }
 const ids=new Set(parameters.map(p=>p.parameter_id));
 for(const r of reviewed){
  if(ids.has(r.id))throw Error('Duplicate parameter');ids.add(r.id);
  const base=rows.get(r.modeId),row=admit(r,rows);
  if(r.restricted||r.companionOf)base.cases.push(r);
  else {if(base.reviewed||r.outcome!=='fatality')throw Error('Ambiguous default');rows.set(row.id,row)}
 }
 for(const row of rows.values()){
  const endpoints=new Set();
  for(const c of row.cases)if(c.companionOf){
   if(c.companionOf!==row.reviewed?.id||c.unit!==row.reviewed.unit||c.outcome==='fatality'||endpoints.has(c.outcome))throw Error('Invalid companion');
   endpoints.add(c.outcome);
  }
 }
 for(const [id,de,en,parent] of split)rows.set(id,{id,de,en,parent,status:'notSeparated',exposure_unit:null,parameter:null,activeId:null,interval:null,cases:[],observations:[],literature:[]});
 return rows;
}
