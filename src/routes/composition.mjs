const major=new Set(['motorway','trunk','primary','secondary','tertiary','residential']);
export function categoryOf(p){
  // Reconciled journey segments expose risk environment first. Highway hierarchy stays on the segment for inspection.
  if(p.category)return p.category;
  const tag=p.osm?.tags?.highway;
  if(tag){const base=tag.replace(/_link$/,'');return major.has(base)?base:'other'}
  return ['urban','rural','motorway'].includes(p.road)?p.road:'unknown';
}
export function composition(parts){
 const groups=new Map();let total=0;for(const p of parts){const k=categoryOf(p);groups.set(k,(groups.get(k)??0)+p.km);total+=p.km}
 const unknown=groups.get('unknown')??0;return {groups:[...groups].sort((a,b)=>b[1]-a[1]),total,unknown,classified:total-unknown,count:groups.size-Number(groups.has('unknown')),coverage:total?(total-unknown)/total:null};
}
