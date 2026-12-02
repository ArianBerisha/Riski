// Read-through history. No migration writes and no inferred coverage for old scalar records.
export const workspaces=['today','journey','trajectory'];
export function destination(hash){const id=hash.replace(/^#/,'').toLowerCase();if(workspaces.includes(id))return id;return ['calendar','history','verlauf','projection','insights'].includes(id)?'trajectory':['routes','route','map'].includes(id)?'journey':'today'}
export function read(storage,key,fallback){const s=storage.getItem(key);return s===null?fallback:JSON.parse(s)}
export function appendRecord(storage,key,record){const items=read(storage,key,[]);if(!Array.isArray(items))throw Error('history');storage.setItem(key,JSON.stringify([record,...items]))}
const probability=v=>Number.isFinite(v)&&v>=0&&v<=1?v:null;
export function historyRows(days,journeys,legacy=[]){return [...days.map(h=>[h,'day']),...journeys.map(h=>[h,'journey']),...legacy.map(h=>[h,'day'])].map(([h,kind])=>{const report=h?.assessment??h?.result,end=report?.endpoints?.death,status=end?.status??h?.status??'legacy';const total=status==='estimated'?probability(end?.totalValue??h?.v):null;const covered=status==='partial'?probability(end?.coveredValue??h?.coveredValue):null;const legacyValue=status==='legacy'?probability(h?.v):null;
 const units={};if(kind==='journey'&&Number.isFinite(report?.km))units.vehicle_km=report.km;else for(const a of report?.trace??[]){if(['person_km','vehicle_km'].includes(a.unit)&&Number.isFinite(a.n)&&a.n>=0)units[a.unit]=(units[a.unit]??0)+a.n}
 return {kind,at:h?.at??null,status,total,covered,legacyValue,units,coveredKm:report?.coveredKm??null,source:h?.source??null};}).sort((a,b)=>(Date.parse(b.at)||0)-(Date.parse(a.at)||0))}
// Summarise snapshots, not cumulative lifetime risk: a journey may be part of a saved day.
export function summary(items){const values=items.map(h=>h.total).filter(v=>v!==null).sort((a,b)=>a-b),mid=Math.floor(values.length/2);return {count:items.length,complete:values.length,median:values.length?(values.length%2?values[mid]:(values[mid-1]+values[mid])/2):null}}
