export const areas={union:{name:'Union Square',box:[-73.996,40.730,-73.985,40.739]},flatiron:{name:'Flatiron',box:[-73.997,40.739,-73.985,40.747]}};
export const terms='https://data.cityofnewyork.us/stories/s/Terms-of-Use/k9k7-3cje';
export const years=[2022,2023,2024];
const host='https://data.cityofnewyork.us/';
export function queries(area,year){
 if(!Object.hasOwn(areas,area)||!years.includes(year))throw Error('scope');
 const [w,s,e,n]=areas[area].box,polygon=`POLYGON((${w} ${s},${e} ${s},${e} ${n},${w} ${n},${w} ${s}))`;
 const query=(id,select,where,order)=>host+'resource/'+id+'.json?'+new URLSearchParams({$select:select,$where:where,$order:order,$limit:'2001'});
 return [query('inkn-q76z','physicalid,full_street_name,rw_type,bike_lane,the_geom',`intersects(the_geom,'${polygon}')`,'physicalid'),query('h9gi-nx95','collision_id,crash_date,longitude,latitude,number_of_cyclist_injured,number_of_cyclist_killed',`longitude between ${w} and ${e} AND latitude between ${s} and ${n} AND crash_date >= '${year}-01-01T00:00:00' AND crash_date < '${year+1}-01-01T00:00:00' AND (number_of_cyclist_injured > 0 OR number_of_cyclist_killed > 0)`,'collision_id')];
}
export function sources(area,year,at){return queries(area,year).map((query,i)=>({provider:i?'NYPD':'NYC OTI',dataset:i?'Motor Vehicle Collisions – Crashes':'Centerline',url:host+'d/'+(i?'h9gi-nx95':'inkn-q76z'),query,terms,retrieved:at,period:i?String(year):'current at retrieval',bbox:areas[area].box,crs:'EPSG:4326; longitude,latitude',resolution:i?'reported collision point':'road-bed segment',unit:i?'police-reported collision involving cyclist injury or death':'physical road-bed geometry',limitations:i?'Geolocated reports only; not all bicycle crashes.':'Current geometry; not historical lane conditions.'}));}
const text=v=>typeof v==='string'||typeof v==='number'?String(v).trim():'';
export function numeric(v){if((typeof v!=='number'&&typeof v!=='string')||text(v)===''||!Number.isFinite(Number(v)))throw Error('number');return Number(v)}
function point(xy){if(!Array.isArray(xy)||xy.length<2)throw Error('coordinate');const p=xy.slice(0,2).map(numeric);if(Math.abs(p[0])>180||Math.abs(p[1])>=85)throw Error('coordinate');return p}
function distinct(rows){if(new Set(rows.map(r=>r.id)).size!==rows.length||rows.some(r=>!r.id))throw Error('duplicate or empty ID');return rows}
export function roads(input){const rows=input?.type==='FeatureCollection'?input.features.map(f=>({...f.properties,the_geom:f.geometry})):input;
 if(!Array.isArray(rows)||!rows.length||rows.length>2000)throw Error('network size');return distinct(rows.map(r=>{const g=r.the_geom,lines=g?.type==='LineString'?[g.coordinates]:g?.type==='MultiLineString'?g.coordinates:null;if(!lines?.length||lines.some(l=>!Array.isArray(l)||l.length<2||l.length>10000))throw Error('line geometry');return {id:text(r.physicalid),name:text(r.full_street_name)||text(r.physicalid),road:text(r.rw_type),bike:text(r.bike_lane),lines:lines.map(l=>l.map(point))}}));}
// CSV adapter for numeric NYC crash exports; handles quoted fields and CRLF.
export function csvRows(s){const rows=[],row=[];let v='',quoted=false;s=s.replace(/^\uFEFF/,'');for(let i=0;i<s.length;i++){const c=s[i];if(c==='"'){if(quoted&&s[i+1]==='"'){v+='"';i++}else quoted=!quoted}else if(!quoted&&(c===','||c==='\n')){row.push(v.replace(/\r$/,''));v='';if(c==='\n'){rows.push(row.splice(0))}}else v+=c}if(quoted)throw Error('CSV quote');if(row.length||v)rows.push([...row,v.replace(/\r$/,'')]);const head=rows.shift();if(!head||new Set(head).size!==head.length)throw Error('CSV header');return rows.map(a=>{if(a.length!==head.length)throw Error('CSV width');return Object.fromEntries(head.map((k,i)=>[k,a[i]]))});}
export function events(input,area,year){if(!Object.hasOwn(areas,area)||!years.includes(year))throw Error('scope');const rows=typeof input==='string'?csvRows(input):input;if(!Array.isArray(rows)||rows.length>2000)throw Error('collision size');const [w,s,e,n]=areas[area].box;return distinct(rows.map(r=>{const xy=point([r.longitude,r.latitude]),day=text(r.crash_date).slice(0,10),inj=numeric(r.number_of_cyclist_injured),dead=numeric(r.number_of_cyclist_killed);if(![inj,dead].every(x=>Number.isSafeInteger(x)&&x>=0)||!(inj+dead)||!/^\d{4}-\d{2}-\d{2}$/.test(day)||new Date(day).toISOString().slice(0,10)!==day||Number(day.slice(0,4))!==year||xy[0]<w||xy[0]>e||xy[1]<s||xy[1]>n)throw Error('collision outside schema/scope');return {id:text(r.collision_id),xy,day,severity:dead?'fatal':'injury'}}));}
export function parseStudy(raw){
 if(raw?.schema!=='riski-nyc/1'||!Object.hasOwn(areas,raw.area)||!years.includes(raw.year)||typeof raw.retrieved!=='string'||!Number.isFinite(Date.parse(raw.retrieved)))throw Error('study metadata');
 const crs=raw.roads?.crs?.properties?.name;
 if(raw.roads?.crs&&!['EPSG:4326','urn:ogc:def:crs:OGC:1.3:CRS84','urn:ogc:def:crs:EPSG::4326'].includes(crs))throw Error('expected WGS84 longitude,latitude');
 if(typeof raw.crashes==='string'){
  const keys=raw.crashes.replace(/^\uFEFF/,'').split(/\r?\n/,1)[0].split(',').map(k=>k.replace(/^"|"$/g,''));
  if(!['collision_id','longitude','latitude','crash_date','number_of_cyclist_killed','number_of_cyclist_injured'].every(k=>keys.includes(k)))throw Error('missing collision CSV header');
 }
 const network=roads(raw.roads),[w,s,e,n]=areas[raw.area].box;
 let vertices=0;
 for(const r of network){
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
  for(const l of r.lines)for(const [x,y] of l){vertices++;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  if(x1<w||x0>e||y1<s||y0>n)throw Error('road outside study window');
 }
 const observations=events(raw.crashes,raw.area,raw.year);
 if(vertices>100000||vertices*observations.length>15000000)throw Error('extract too large for interactive matching');
 const metadata=sources(raw.area,raw.year,raw.retrieved);
 if(raw.timestampKind)for(const record of metadata){record.retrieved='unverified';record.imported=raw.retrieved;record.queryRole='reference query, not verified import origin'}
 return {network,observations,sources:metadata,raw};
}
export async function loadStudy(area,year,signal,request=fetch){const [network,crashes]=await Promise.all(queries(area,year).map(async url=>{const r=await request(url,{signal,credentials:'omit'});if(!r.ok)throw Error(`NYC HTTP ${r.status}`);return r.json()}));return parseStudy({schema:'riski-nyc/1',area,year,retrieved:new Date().toISOString(),roads:network,crashes});}
