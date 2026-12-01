import {labMesh} from './lab-geometry.mjs';
import {envelopeMesh} from './evidence.mjs';
const zinc=[.55,.59,.59],rail=[.32,.37,.38],base=[.63,.65,.63];
// Add only display details. Use the existing vertex format, GPU identity and world bounds.
export function industrialMesh(placed,options={}){
 const applies=placed.some(a=>a.display.position?.source==='L:industrial-1');if(!applies)return labMesh(placed,options);
 const input=placed.map(a=>a.id==='room'?{...a,display:{...a.display,parts:{...a.display.parts,value:a.display.parts.value.filter((_,i)=>i!==1)}}}:a);
 const core=labMesh(input,options),extra=[];
 for(const [i,a] of placed.entries()){
  const b=core.bounds.get(a.id);if(!b)continue;const id=i+1,g=a.display,[x,y,z]=g.position.value,[w,h,d]=g.dimensions.value,zone=g.zone?.value;
  function put(p,n,c,metal){extra.push(...p,...n,...c,metal,id,-1);p.forEach((v,k)=>{b.min[k]=Math.min(b.min[k],v);b.max[k]=Math.max(b.max[k],v)})}
  function box(pos,size,c=rail,m=.38){const v=envelopeMesh([{id:a.id,display:{position:{value:pos},dimensions:{value:size},rotation:{value:[0,0,0]}}}]).vertices;for(let j=0;j<v.length;j+=12)put(v.subarray(j,j+3),v.subarray(j+3,j+6),c,m)}
  if(a.id==='room'){for(const X of [-8,-4,0,4,8])box([X,.051,0],[.016,.002,8.85],[.50,.54,.52],.04);for(const Z of [-1.22,.96])box([0,.053,Z],[19.65,.002,.025],[.65,.61,.43],.04);
   if(options.walls!==false){for(const X of [-1.6,1.6])box([9.92,0,X],[.1,1.39,.12],rail);box([9.92,1.39,0],[.10,.10,3.32],zinc)}continue}
  if(a.id==='pv'){box([x,0,z],[w+.36,.055,d+.28],base,.05);for(const X of [-.42,.42])box([x+w*X,y,z],[.09,h*.66,d*.75],zinc);continue}
  if(a.id==='zone-control'){box([x-.38,.08,z-.22],[w*.67,.12,.6],rail);for(const side of [-.29,.29])box([x+w*side-.38,.19,z-.22],[.08,.38,.48],zinc);box([x-.38,.57,z-.22],[w*.67,.06,.64],zinc);for(const side of [-.16,.16])box([x+w*side-.38,.64,z-.32],[.56,.31,.06],[.20,.29,.30]);continue}
  if(a.id==='zone-store')continue;
  // Baked contact shading: concentric floor-coloured rings under grounded equipment only.
  if(y<=.11&&w>.35){const Y=y+.002,floor=zone==='D'||['PC0201','PG0201'].includes(a.id)?[.64,.66,.65]:base;const point=(k,r)=>[x+Math.cos(k*Math.PI/12)*w*.67*r,Y,z+Math.sin(k*Math.PI/12)*d*.67*r];for(let j=0;j<24;j++)for(const [k,r] of [[j,.58],[j+1,.58],[j,1],[j,1],[j+1,.58],[j+1,1]])put(point(k,r),[0,1,0],floor.map(v=>v*(r===1?1:.64)),.05)}
  if(['RX0101','RX0102','EN0401','EN0501','EN0601','ES0002','PC0201','BE0202'].includes(a.id)){for(const s of [-1,1])box([x,y+.01,z+s*d*.46],[w*1.04,.06,.052],rail);for(const s of [-.36,.36])box([x+s*w,y+.015,z],[.055,.052,d],zinc)}
  if(a.id.startsWith('LT ')){const side=a.id.endsWith('01')?1:-1;box([x+side*.07,y+h*.32,z],[.18,.04,.05],zinc)}
  if(a.id==='VY0201'){box([x,y+h*.55,z],[w*1.13,.09,d*.63],zinc);box([x,y+h*.96,z],[w*.78,.045,d*.64],rail)}
 }
 const vertices=new Float32Array(core.vertices.length+extra.length);vertices.set(core.vertices);vertices.set(extra,core.vertices.length);return {vertices,bounds:core.bounds};
}
