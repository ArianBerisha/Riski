// Acceptance of the licensed edition (network or two local original files).
import {readFile} from 'node:fs/promises';
import {loadStudy} from '../src/mobility/urban-data.mjs';
const local=await Promise.all(process.argv.slice(2).map(async p=>{const b=await readFile(p);return {size:b.length,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}}));
try{
 const s=await loadStudy(local.length?local:null);
 const linked=s.roads.reduce((n,r)=>n+r.events.length,0);
 if(!linked)throw Error('No verified segment links');
 console.log(JSON.stringify({area:'Berlin',year:2018,segments:s.roads.length,linked,unmatched:s.unmatched}));
}catch(e){console.error('Berlin acceptance incomplete:',e.message,e.cause?.code??'');process.exitCode=1}
