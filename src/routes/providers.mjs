import {enrich} from './osm.mjs';
// Provider contract: search(text) -> candidates; route(start,end) -> contiguous sections.
const finite=x=>Number.isFinite(x)&&x>=0;
const point=p=>Array.isArray(p)&&p.length>=2&&p.slice(0,2).every(Number.isFinite)&&Math.abs(p[0])<=180&&Math.abs(p[1])<=90;
export function osrm(json){
  if(json.code!=='Ok')throw Error('route');
  const r=json.routes?.[0],parts=[];
  if(!finite(r?.distance)||!finite(r.duration))throw Error('route');
  for(const leg of r.legs)for(const step of leg.steps){
    if(step.distance===0)continue;
    const coords=step.geometry?.coordinates;
    if(!finite(step.distance)||!finite(step.duration)||!Array.isArray(coords)||coords.length<2||!coords.every(point))throw Error('geometry');
    const ints=step.intersections;
    // Conservative: do not infer urban/rural from names, speed or settlement.
    const motorway=step.mode==='driving'&&ints?.length>0&&ints.every(x=>x.classes?.includes('motorway'));
    parts.push({name:step.name||'—',road:motorway?'motorway':'unknown',km:step.distance/1000,seconds:step.duration,coords});
  }
  if(!parts.length)throw Error('empty');
  return {source:'OSRM / OpenStreetMap',km:r.distance/1000,seconds:r.duration,parts};
}
export function liveProvider(request=fetch){
  const cache=new Map();let next=0;
  async function get(url){
    if(cache.has(url))return cache.get(url);
    const when=Math.max(Date.now(),next);next=when+1200;
    await new Promise(resolve=>setTimeout(resolve,Math.max(0,when-Date.now())));
    const res=await request(url,{signal:AbortSignal.timeout(15000),credentials:'omit'});
    if(!res.ok)throw Error('HTTP '+res.status);
    const data=await res.json();if(cache.size>=30)cache.delete(cache.keys().next().value);cache.set(url,data);return data;
  }
  return {async search(q){
    const j=await get('https://photon.komoot.io/api/?limit=4&q='+encodeURIComponent(q));
    return j.features.filter(f=>point(f.geometry?.coordinates)).map(f=>({name:[f.properties.name,f.properties.street,f.properties.housenumber,f.properties.city,f.properties.country].filter(Boolean).join(', '),xy:f.geometry.coordinates.slice(0,2)}));
  },async route(a,b,{tags=false}={}){
    if(!point(a.xy)||!point(b.xy))throw Error('point');
    const data=await get(`https://router.project-osrm.org/route/v1/driving/${a.xy.join(',')};${b.xy.join(',')}?steps=true&geometries=geojson&overview=false&annotations=nodes`);
    const r=osrm(data);if(!tags)return r;
    const ids=[...new Set(data.routes[0].legs.flatMap(l=>l.annotation?.nodes??[]))].filter(n=>Number.isSafeInteger(n)&&n>0);
    if(!ids.length||ids.length>250)return {...r,tagStatus:'limited'};
    try{
      const query=`[out:json][timeout:8];node(id:${ids.join(',')});way(bn)[highway];out geom;`;
      const ways=await get('https://overpass-api.de/api/interpreter?data='+encodeURIComponent(query));
      if(ways.remark||!Array.isArray(ways.elements))throw Error('tags');
      return {...enrich(r,ways.elements),tagStatus:'matched'};
    }catch{return {...r,tagStatus:'unavailable'}}
  }};
}
// Fictional local road graph. A user must explicitly select this source.
const places=[['Werkstor 1',[10,50]],['Dorfplatz 2',[10.03,50.006]],['Nordring 3',[10.07,50.022]],['Terminal 4',[10.11,50.014]]].map(([name,xy],id)=>({name,xy,id}));
const edges=[[0,1,'urban',3,300],[1,2,'rural',4,260],[2,3,'motorway',4,160],[1,3,'unknown',9,720]];
export const demoProvider={search:q=>places.filter(p=>p.name.toLowerCase().includes(q.trim().toLowerCase())),route(a,b){
  if(a.id===b.id)throw Error('same');
  const queue=[{id:a.id,parts:[],seconds:0}],seen=new Set();
  while(queue.length){
    queue.sort((x,y)=>x.seconds-y.seconds);const n=queue.shift();
    if(n.id===b.id)return {source:'DEMO',km:n.parts.reduce((s,p)=>s+p.km,0),seconds:n.seconds,parts:n.parts};
    if(seen.has(n.id))continue;seen.add(n.id);
    for(const [u,v,road,km,seconds] of edges){const j=n.id===u?v:n.id===v?u:null;if(j===null||seen.has(j))continue;
      const p=places[n.id],q=places[j];
      queue.push({id:j,seconds:n.seconds+seconds,parts:[...n.parts,{name:p.name+' → '+q.name,road,km,seconds,coords:[p.xy,q.xy]}]});
    }
  }throw Error('route');
}};
