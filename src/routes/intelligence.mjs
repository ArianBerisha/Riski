import {analyze} from './analysis.mjs';
import {version,digest} from '../mobility/model.mjs';
import {project} from '../prediction/series.mjs';
export const highways={__proto__:null,motorway:['Autobahn','Motorway'],trunk:['Fernstraße','Trunk road'],primary:['Hauptstraße','Primary road'],secondary:['Regionalstraße','Secondary road'],tertiary:['Verbindungsstraße','Tertiary road'],residential:['Wohnstraße','Residential road'],unclassified:['Sonstige Verbindungsstraße','Minor public road'],service:['Erschließungsweg','Service road'],living_street:['Verkehrsberuhigter Bereich','Living street']};
export function summarize(parts,params,d,source){
  const run=analyze(parts,params,d);
  const rows=parts.map((p,i)=>({name:p.name,km:p.km,seconds:Number.isFinite(p.seconds)?p.seconds:null,road:p.road,highway:p.osm?.tags?.highway??null,
    metadata:p.osm??null,source:p.coords?source:'manual',value:run.contributions.get(i)??null}));
  const totalKm=rows.reduce((s,p)=>s+p.km,0),knownKm=totalKm-run.km.unknown;
  const groups=[...new Set(rows.map(p=>p.highway??'—'))].map(highway=>{
    const subset=rows.filter(p=>(p.highway??'—')===highway);
    const r=analyze(subset,params,d);return {highway,km:subset.reduce((s,p)=>s+p.km,0),status:r.status,value:r.value??null};
  });
  return {source,params:{...params},unit:'vehicle_km',endpoint:'fatality',evidence:'research',roadExposure:run.km,catalog:d.release,digest,version,rows,groups,totalKm,knownKm,
    methodology:'H=vehicle_km*crashes_per_million/1e6*ESC*severity_per_1000/1000*belt*seat*age; P=-expm1(-H); combine complementary probabilities in assess().',
    coefficients:structuredClone(d.car),
    seconds:rows.length&&rows.every(p=>p.seconds!==null)?rows.reduce((s,p)=>s+p.seconds,0):null,
    coverage:totalKm>0?knownKm/totalKm:null,status:run.status,total:run.status==='estimated'?run.value:null,covered:run.value??null};
}
export function lower(a,b){
  if(!a||!b||a.source!==b.source||a.total===null||b.total===null||a.total===b.total)return null;
  return a.total<b.total?'A':'B';
}
export function mobilityProjection(snapshot,d,horizon,weekly=7){
  if(!Number.isInteger(weekly)||weekly<1||weekly>28)throw RangeError('weekly');
  const groups=Object.entries(snapshot.rows.reduce((km,p)=>{km[p.road]=(km[p.road]??0)+p.km;return km},{}));
  const cases=[['baseline',weekly,snapshot.params.belt],['improvement',Math.floor(weekly/2),snapshot.params.belt],['adverse',weekly*2,snapshot.params.belt],['intervention',weekly,'belted']].map(([id,f,belt])=>({id,assumptions:{tripsPerWeek:f,belt,schedule:'floor(day * tripsPerWeek / 7)'},
    step(day){
      const trips=Math.floor(day*f/7);
      const parts=groups.map(([road,n])=>({road,km:n*trips}));
      const r=analyze(parts,{...snapshot.params,belt},d),v=r.value===undefined?null:r.value*1e6;
      return {trips,km:snapshot.totalKm*trips,total:r.status==='estimated'?v:null,covered:v,status:r.status};
    }}));
  return project('mobility',version,{snapshot,weekly,source:'static exposure; no traffic forecast'},horizon,cases);
}
