import {evaluateDay} from '../classic/assessment.mjs';

const contexts=new Set(['motorway','rural','urban']);
export const defaultFactors=Object.freeze({belt:'unknown',seat:'front',age:'mid',esc:false});
export function coordinates(text){
  const match=/^\s*([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)\s*$/.exec(text);
  if(!match)return null;
  const lat=Number(match[1]),lon=Number(match[2]);
  if(Math.abs(lat)>90||Math.abs(lon)>180)throw RangeError('coordinates');
  return {name:`${lat}, ${lon}`,xy:[lon,lat]};
}
const validPoint=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&Math.abs(p[0])<=180&&Math.abs(p[1])<=90;
export async function normalizeRoute(raw,mode='car'){
  if(mode!=='car'||!(raw.km>0)||!Number.isFinite(raw.km)||!raw.parts?.length)throw RangeError('route');
  let sum=0;for(const p of raw.parts){if(!(p.km>=0)||!Number.isFinite(p.km)||p.coords?.length<2||!p.coords?.every(validPoint))throw RangeError('segment');sum+=p.km}
  // OSRM reports metres to one decimal place. Allow per-step rounding, capped at 0.1% of route distance.
  const tolerance=Math.min(raw.km*.001,.0001*(raw.parts.length+1));
  if(!(sum>0)||Math.abs(sum-raw.km)>tolerance+1e-12)throw RangeError('distance reconciliation');
  const bytes=new TextEncoder().encode(JSON.stringify([mode,raw.source,raw.parts.map(p=>[p.coords,p.km])]));
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
  const routeId='route:'+hash;const parts=raw.parts.map((p,i)=>{
    const tags=p.osm?.tags??{};const ambiguous=p.osm?.match==='ambiguous';
    const road=ambiguous?'unknown':['motorway','motorway_link'].includes(tags.highway)?'motorway':contexts.has(p.road)?p.road:'unknown';
    const category=road!=='unknown'?road:tags.highway&&!ambiguous?'other':'unknown';
    return {...p,id:`${routeId}:${i}`,routeId,mode,road,category,rawKm:p.km,km:p.km*raw.km/sum,percent:100*p.km/sum,tags,method:ambiguous?'ambiguous':raw.source==='DEMO'?'synthetic-network':p.osm?.match??(road==='motorway'?'OSRM-intersection-class':'no-match'),classification:ambiguous?'uncertain':road==='unknown'?'unresolved':'classified',provenance:raw.source};
  });return {...raw,id:routeId,mode,parts,reconciliation:{rawSegmentKm:sum,deltaKm:raw.km-sum,toleranceKm:tolerance,method:'proportional rounding correction'}};
}
export function parameterFor(segment,row,d){
  if(row?.id!==segment.mode||segment.mode!=='car')return {reason:'noModeRouteRate'};
  if(row.exposure_unit!=='vehicle_km')return {reason:'unitConflict'};
  if(row.status!=='carModel'||!contexts.has(segment.road)||!Object.hasOwn(d.car.road,segment.road))return {reason:'noContextRate'};
  return {unit:'vehicle_km',endpoint:'death',parameter:`car.road.${segment.road}`,evidence:'classic-research-scenario'};
}
export function evaluateJourney(route,d,rows,factors=defaultFactors){
  const activities=[],missing=[],trace=[];let coveredKm=0;
  for(const p of route.parts){const match=parameterFor(p,rows.get(p.mode),d);trace.push({id:p.id,km:p.km,...match});
    if(match.reason){missing.push({id:p.id,reason:match.reason});continue}
    activities.push({...factors,id:p.id,mode:p.mode,unit:match.unit,n:p.km,road:p.road});coveredKm+=p.km;
  }
  const report=evaluateDay(activities,d,rows);
  if(report.state==='invalid')return {...report,coveredKm:0,km:route.km};
  const endpoints=Object.fromEntries(['crash','minor','serious','death'].map(key=>{
    const base=report.endpoints?.[key]??{covered:[],excluded:[],coveredValue:null};const excluded=[...base.excluded,...missing];
    return [key,{...base,excluded,status:!base.covered.length?'notEstimable':excluded.length?'partial':'estimated',totalValue:excluded.length?null:base.coveredValue}];
  }));
  return {...report,state:'assessed',adapter:'route-exposure/1',routeId:route.id,coveredKm,km:route.km,segments:trace,endpoints};
}
