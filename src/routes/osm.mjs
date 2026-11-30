// Match both endpoints of consecutive OSM way nodes, never nearest-road proximity.
const pos=([x,y])=>`${x.toFixed(5)},${y.toFixed(5)}`;
const pair=(a,b)=>[pos(a),pos(b)].sort().join(';');
export function taggedRoad(tags={}){
  if(tags.highway==='motorway')return 'motorway';
  const classes=['zone:traffic','source:maxspeed','maxspeed:type'].map(k=>/^[A-Z]{2}:(urban|rural)$/.exec(tags[k])?.[1]).filter(Boolean);
  return classes.length&&classes.every(v=>v===classes[0])?classes[0]:'unknown';
}
const radians=Math.PI/180;
const length=(a,b)=>Math.hypot((b[0]-a[0])*Math.cos((b[1]+a[1])*radians/2),b[1]-a[1]);
export function enrich(route,ways){
  const index=new Map();
  for(const w of ways){
    if(!Array.isArray(w.geometry))continue;
    const tags=Object.fromEntries(['highway','name','ref','maxspeed','surface','lanes','zone:traffic','source:maxspeed','maxspeed:type'].filter(k=>typeof w.tags?.[k]==='string').map(k=>[k,w.tags[k]]));
    const record={id:w.id??null,tags,match:'geometry-pair-5dp',road:taggedRoad(tags)};
    for(let i=1;i<w.geometry.length;i++){
      const pts=[w.geometry[i-1],w.geometry[i]].map(p=>[p?.lon,p?.lat]);
      if(!pts.flat().every(Number.isFinite))continue;
      const k=pair(...pts),old=index.get(k);
      index.set(k,old&&old!==record?{match:'ambiguous',tags:{},road:'unknown'}:record);
    }
  }
  const parts=route.parts.flatMap(p=>{
    const groups=[];
    for(let i=1;i<p.coords.length;i++){
      const a=p.coords[i-1],b=p.coords[i],k=pair(a,b),osm=index.get(k)??null,road=osm?.road??p.road;
      let g=groups.at(-1);if(!g||g.road!==road||g.osm!==osm){g={road,osm,len:0,coords:[a]};groups.push(g)}
      g.len+=length(a,b);g.coords.push(b);
    }
    const total=groups.reduce((s,g)=>s+g.len,0);
    return total?groups.map(g=>({...p,osm:g.osm,road:g.road,coords:g.coords,km:p.km*g.len/total,seconds:p.seconds*g.len/total})):[p];
  });
  return {...route,parts};
}
