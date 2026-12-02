// Public, versioned data files; not a geocoder. Never send visitor locations.
export const revision='9778a16784d1c00714eebded1e56d9b470fd383f';
const base=`https://raw.githubusercontent.com/tagesspiegel/Unfallatlas-Berlin-2018/${revision}/`;
export const files=[['unfaelle_berlin_2018_abschnitte.geo.json',2152995,'565ae5aaafc5ba4619a6cf155ca23bc6271a9b4a'],['unfaelle_berlin_2018.geo.json',4984820,'ab6a3432956b790a77eb441596637d27927537cb']];
export const evidence={area:'Berlin',year:2018,crs:'WGS84',revision,atlas:'https://unfallatlas.statistikportal.de/',original:'Statistische Ämter des Bundes und der Länder · Unfallatlas 2018 · dl-de/by-2-0',licence:'https://www.govdata.de/dl-de/by-2-0',network:'Land Berlin · Detailnetz',association:'Tagesspiegel Unfallatlas 2018 · dn_id · ODC-By 1.0',source:'https://interaktiv.tagesspiegel.de/lab/alle-unfaelle-berlins-auf-einer-karte/',terms:'https://opendatacommons.org/licenses/by/1-0/',counts:'https://daten.berlin.de/datensaetze/radzahldaten-in-berlin'};
export const modes=['all','IstRad','IstPKW','IstFuss','IstKrad','IstGkfz'];
const coord=p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&p[0]>=12.9&&p[0]<=14&&p[1]>=52.2&&p[1]<=52.8;
const id=v=>v==null?'':String(v).trim();
function props(feature){return Object.fromEntries(Object.entries(feature.properties??{}).map(([k,v])=>[k.toLowerCase(),v]))}
export function study(roads,points){
 if(!Array.isArray(roads?.features)||!Array.isArray(points?.features))throw Error('GeoJSON');
 const network=new Map();let unmatched=0;
 for(const f of roads.features){const p=props(f),key=id(p.dn_id),g=f.geometry,lines=g?.type==='LineString'?[g.coordinates]:g?.type==='MultiLineString'?g.coordinates:null;
  if(!key||network.has(key)||!lines?.length||!lines.every(l=>l.length>=2&&l.every(coord)))throw Error('Detailnetz');
  network.set(key,{id:key,name:String(p.str_name||key),area:String(p.oteil||p.bezirk||'Berlin'),lines,events:[]});}
 for(const f of points.features){const p=props(f),road=network.get(id(p.dn_id));if(!road){unmatched++;continue}const xy=f.geometry?.coordinates,category=Number(p.ukategorie);if(!coord(xy)||![1,2,3].includes(category))throw Error('Unfallort');
  const flags=Object.fromEntries(modes.slice(1).map(k=>{const v=p[k.toLowerCase()];return [k,v===1||v==='1'||v===true?true:v===0||v==='0'||v===false?false:null]}));road.events.push({xy,category,flags});}
 if(!network.size)throw Error('Detailnetz');return {roads:[...network.values()],unmatched};
}
export async function decode(bytes,spec){if(bytes.byteLength!==spec[1])throw Error('size');const header=new TextEncoder().encode(`blob ${bytes.byteLength}\0`),raw=new Uint8Array(header.length+bytes.byteLength);raw.set(header);raw.set(new Uint8Array(bytes),header.length);const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1',raw)),n=>n.toString(16).padStart(2,'0')).join('');if(digest!==spec[2])throw Error('revision');return JSON.parse(new TextDecoder().decode(bytes));}
export async function loadStudy(local=null){const pair=await Promise.all(files.map(async spec=>{let bytes;if(local){const file=local.find(f=>f.size===spec[1]);if(!file)throw Error('edition');bytes=await file.arrayBuffer()}else{const r=await fetch(base+spec[0],{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error('HTTP '+r.status);bytes=await r.arrayBuffer()}return decode(bytes,spec)}));return study(...pair)}
