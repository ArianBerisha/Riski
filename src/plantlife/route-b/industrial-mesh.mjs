import {labMesh} from './lab-geometry.mjs';
import {envelopeMesh} from './evidence.mjs';
// Display materials only. Neither display evidence nor engineering records are rewritten.
const finish={zinc:[.59,.62,.62],steel:[.31,.35,.36],concrete:[.65,.66,.64],enamel:[.66,.69,.66],graphite:[.23,.27,.28],jacket:[.68,.71,.70],glass:[.14,.23,.26],cell:[.16,.25,.31]};
const {zinc,steel:rail,concrete:base}=finish;
function coating(a){const id=a.id,k=a.display.primitive?.value;if(id==='pv')return finish.cell;if(id==='room'||id==='zone-store')return base;if(k==='tank'||k==='plates'||k==='dryer'||id==='ES0002')return finish.jacket;if(k==='pump'||id==='PC0201')return finish.graphite;if(k==='meter'||k==='terminal')return zinc;return finish.enamel}
export function industrialMesh(placed,options={}){
 if(!placed.some(a=>a.display.position?.source==='L:industrial-1'))return labMesh(placed,options);
 const input=placed.map(a=>{const g=a.display,c=coating(a);return {...a,display:{...g,color:{...g.color,value:c},...(a.id==='room'?{parts:{...g.parts,value:g.parts.value.filter((_,i)=>i!==1)}}:{})}});
 const core=labMesh(input,options),extra=[];
 for(const [i,a] of placed.entries()){
  const b=core.bounds.get(a.id);if(!b)continue;const id=i+1,g=a.display,[x,y,z]=g.position.value,[w,h,d]=g.dimensions.value,zone=g.zone?.value;
  function put(p,n,c,metal){extra.push(...p,...n,...c,metal,id,-1);p.forEach((v,k)=>{b.min[k]=Math.min(b.min[k],v);b.max[k]=Math.max(b.max[k],v)})}
  function box(pos,size,c=rail,m=.38){const v=envelopeMesh([{id:a.id,display:{position:{value:pos},dimensions:{value:size},rotation:{value:[0,0,0]}}}]).vertices;for(let j=0;j<v.length;j+=12)put(v.subarray(j,j+3),v.subarray(j+3,j+6),c,m)}
  // Local fixture coordinates keep panels, frames and guards inside their owning asset envelope.
  const local=(u,v,s,W,H,D,c,m)=>box([x+w*u,y+h*v,z+d*s],[W*w,H*h,D*d],c,m);
  function rackFace(u,v,s,W,H){local(u,v,s,W,H,.018,finish.graphite,.16);for(let j=0;j<5;j++)local(u,v+H*(.07+j*.19),s+.012,W*.88,H*.045,.014,zinc,.56)}
  function saddle(u){local(u,.07,0,.065,.17,.73,rail,.42);local(u,.035,0,.12,.042,.86,zinc,.61)}
  if(a.id==='room'){for(const X of [-8,-4,0,4,8])box([X,.051,0],[.016,.002,8.85],[.50,.54,.52],.04);for(const Z of [-1.22,.96])box([0,.053,Z],[19.65,.002,.025],[.65,.61,.43],.04);
   if(options.walls!==false){for(const X of [-1.6,1.6])box([9.92,0,X],[.1,1.39,.12],rail);box([9.92,1.39,0],[.10,.10,3.32],zinc);for(const X of [-8,-4,0,4,8])box([X,.06,-4.40],[.075,1.22,.11],zinc,.48)}continue}
  if(a.id==='pv'){box([x,0,z],[w+.36,.055,d+.28],base,.05);for(const X of [-.42,.42])box([x+w*X,y,z],[.09,h*.66,d*.75],zinc);for(const side of [-.48,.48])local(0,.82,side,.99,.035,.025,zinc,.68);for(const side of [-.49,0,.49])local(side,.82,0,.012,.035,.98,zinc,.68);continue}
  if(a.id==='zone-control'){box([x-.38,.08,z-.22],[w*.67,.12,.6],rail);for(const side of [-.29,.29])box([x+w*side-.38,.19,z-.22],[.08,.38,.48],zinc);box([x-.38,.57,z-.22],[w*.67,.06,.64],zinc);for(const side of [-.16,.16]){const xx=x+w*side-.38;box([xx,.64,z-.32],[.56,.31,.06],rail);box([xx,.655,z-.282],[.51,.275,.012],finish.glass,.58)}continue}
  if(a.id==='zone-store')continue;
  // Soft contact shading is baked into the static mesh, not a per-frame shadow pass.
  if(y<=.11&&w>.35){const Y=y+.002,floor=zone==='D'||['PC0201','PG0201'].includes(a.id)?[.64,.66,.65]:base;const point=(k,r)=>[x+Math.cos(k*Math.PI/12)*w*.67*r,Y,z+Math.sin(k*Math.PI/12)*d*.67*r];for(let j=0;j<24;j++)for(const [k,r] of [[j,.58],[j+1,.58],[j,1],[j,1],[j+1,.58],[j+1,1]])put(point(k,r),[0,1,0],floor.map(v=>v*(r===1?1:.64)),.05)}
  if(['RX0101','RX0102','EN0401','EN0501','EN0601','ES0002','PC0201','BE0202'].includes(a.id)){for(const s of [-1,1])box([x,y+.01,z+s*d*.46],[w*1.04,.06,.052],rail);for(const s of [-.36,.36])box([x+s*w,y+.015,z],[.055,.052,d],zinc)}
  if(a.id==='BE0202'){for(const u of [-.495,0,.495])for(const s of [-.46,.46])local(u,.08,s,.019,.88,.025,rail,.53);for(const s of [-.46,.46])local(0,.94,s,1,.028,.022,zinc,.56)}
  if(a.id==='RX0101'){for(const u of [-.47,.47])local(u,.10,.46,.025,.84,.025,rail,.54);local(0,.49,.46,.95,.03,.035,zinc,.62)}
  if(a.id==='EN0601'){rackFace(-.16,.24,.455,.45,.36);local(.29,.12,0,.17,.10,.79,zinc,.55)}
  if(a.id==='EN0501'){saddle(-.12);saddle(.34)}
  if(a.id==='EX0001'){rackFace(0,.18,.452,.74,.21);local(.38,.47,.45,.028,.15,.035,zinc,.64)}
  if(a.id==='ES0001'){for(let j=0;j<6;j++){const u=(j-2.5)*.16;local(u,.82,.46,.09,.055,.014,finish.graphite,.12);local(u+.052,.49,.46,.012,.10,.017,zinc,.56)}}
  if(a.id.startsWith('LT ')){const side=a.id.endsWith('01')?1:-1;box([x+side*.07,y+h*.32,z],[.18,.04,.05],zinc)}
  if(a.id==='VY0201'){box([x,y+h*.55,z],[w*1.13,.09,d*.63],zinc);box([x,y+h*.96,z],[w*.78,.045,d*.64],rail)}
 }
 const vertices=new Float32Array(core.vertices.length+extra.length);vertices.set(core.vertices);vertices.set(extra,core.vertices.length);return {vertices,bounds:core.bounds};
}
