import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {solve,basis,actions} from '../src/plantlife/route-b/solver.mjs';
import {assets,lines,instruments} from '../src/plantlife/route-b/network.mjs';
import {schema,channels,snapshot} from '../src/intelligence/context.mjs';
export function generate(seed){
 if(!Number.isInteger(seed)||seed<0||seed>2147483647)throw Error('seed');
 let x=seed;const rand=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296};
 const rows=[],steps=64;
 for(let c=0;c<24;c++){
  const start=rand()*8,event=20+Math.floor(rand()*5),end=event+12+Math.floor(rand()*5),fault=['wear','fouled','limited'][c%3];let load='normal';
  for(let i=0;i<steps;i++){
   if(i%5===0)load=['normal','low','high'][Math.floor(rand()*3)];
   const mode=i>=event&&i<end?fault:i===end?'maintenance':load;
   const action=i>end&&fault!=='limited'?(fault==='wear'?'overhaul':'clean'):'base';
   const month=start+i/30,r=solve({mode,month,proof:'unknown',reserve:false},action);
   rows.push({campaign:c,time:new Date(Date.UTC(2020,0,1)+(c*steps+i)*86400000).toISOString(),
    mode,action,month,fixture:{process:['wear','fouled','limited'].includes(mode),pump:mode==='wear',hx:mode==='fouled'},
    ...snapshot(r)});
  }
 }
 const sources=['../src/plantlife/route-b/solver.mjs','../src/plantlife/route-b/paths.mjs','../src/plantlife/route-b/network.mjs','../src/intelligence/context.mjs','./generate.mjs'];
 const digest=createHash('sha256');for(const file of sources)digest.update(readFileSync(new URL(file,import.meta.url)));
 return {schema,project:'PL-TM-101',provenance:'synthetic-solver',generator:'held-campaign/1',sourceDigest:digest.digest('hex'),seed,
  method:'24 independent simulated campaigns; 64 daily snapshots each. Seed changes initial model age, load schedule and event boundaries; rows are calculated by Route B, not measured.',
  intervalSeconds:86400,start:rows[0].time,end:rows.at(-1).time,channels,
  engineering:{evidence:'synthetic design assumptions; no measurement or safety validation',basis,
   equipment:assets.map(({id,kind})=>({id,kind})),taps:instruments.map(({id,on,signal})=>({id,on,signal})),
   piping:lines.map(({id,from,to,path,dn,innerM,length,roughnessM,K,material,fluid})=>({id,from,to,path,dn,innerM,length,roughnessM,K,material,fluid})),
   interventions:Object.entries(actions).map(([id,[materialKg,outageHours]])=>({id,materialKg,outageHours})),
   unavailable:['measured vibration','absolute suction/discharge pressure','actual maintenance history','observed failure times','traceable lifecycle CO2e']},rows};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)console.log(JSON.stringify(generate(Number(process.argv[2]))));
