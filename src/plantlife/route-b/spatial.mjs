import {assets,instruments,lines,objects} from './network.mjs';
import {utilitySkid} from './utility-skid.mjs';
export const tags=[null,...objects.keys()],index=new Map(tags.map((s,i)=>[s,i]));
export const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n);
export const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
export const norm=a=>mul(a,1/(Math.hypot(...a)||1)),mix=(a,b,t)=>add(a,mul(sub(b,a),t));
const X=(x,y,h)=>[(x-575)/55,h,(y-275)/55],up=[0,1,0];
const heights={vessel:1.55,jacket:1.1,pump:.65,hx:1.55,header:1.12,valve:1,check:.85,strainer:1.05,relief:1.42,boundary:1.1};
const pos=new Map(assets.map(o=>[o.id,X(o.x,o.y,heights[o.kind])]));
const reactor=pos.get('R-101');pos.set('J-101',add(reactor,[0,-.52,0]));
for(const o of instruments){const a=objects.get(o.on),p=pos.get(o.on);pos.set(o.id,add(p,[(o.x-a.x)/115,.85+(a.id==='R-101'?1.32:0),(o.y-a.y)/115]))}
// Presentation-only routing coordinates. Never use tessellated lengths for engineering losses.
function nozzle(o,towards,l){const p=pos.get(o.id),v=norm([towards[0]-p[0],0,towards[2]-p[2]]);
 if(o.kind==='hx'){const pts={'L-108':[-1.28,0,0],'L-109':[1.28,0,0],'L-203':[.78,.42,0],'L-204':[-.78,.42,0]};return add(p,pts[l.id])}
 return add(p,mul(v,({pump:.35,jacket:.82,vessel:.48,header:.16,boundary:.1})[o.kind]??.11))}
export function route(l){
 const f=objects.get(l.from),t=objects.get(l.to),a=pos.get(f.id),b=pos.get(t.id);
 const level=l.id==='L-109'?3.15:l.path==='closed'?2.55:l.path==='utility'?1.56:l.path==='closedCW'?.56:l.path==='aux'?.39:l.path==='A'?.84:l.path==='B'?.72:1.16;
 const bends=l.bends.map(([x,z])=>X(x,z,level)),start=nozzle(f,bends[0]??b,l),end=nozzle(t,bends.at(-1)??a,l);
 const raw=[start,[start[0],level,start[2]],...bends,[end[0],level,end[2]],end].filter((v,i,a)=>!i||Math.hypot(...sub(v,a[i-1]))>1e-5);
 const pts=[raw[0]];for(let i=1;i<raw.length-1;i++){const p=raw[i],v=sub(raw[i-1],p),w=sub(raw[i+1],p),r=Math.min(.23,Math.hypot(...v)*.42,Math.hypot(...w)*.42),a=add(p,mul(norm(v),r)),b=add(p,mul(norm(w),r));pts.push(a);for(let j=1;j<=6;j++){const u=j/6;pts.push(mix(mix(a,p,u),mix(p,b,u),u))}}pts.push(raw.at(-1));return pts;
}
const materials={steel:[.67,.71,.71,.83],alloy:[.48,.55,.57,.9],paint:[.20,.38,.38,.34],jacket:[.78,.79,.74,.66],utility:[.35,.49,.59,.56],return:[.49,.62,.65,.49],rubber:[.105,.12,.12,.1],concrete:[.77,.76,.71,.04],frame:[.28,.32,.32,.48],glass:[.44,.69,.70,.9],accent:[.65,.39,.22,.46]};
export const stride=12;
export function model3D(res){
 const data=[],bounds=new Map(),routeInfo=new Map();let tag=null,mat='steel',flow=-1,arc=0;
 const vertex=(p,n)=>{data.push(...p,...n,...materials[mat],index.get(tag)??0,flow<0?-1:arc);if(tag){let b=bounds.get(tag);if(!b)bounds.set(tag,b={min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]});for(let i=0;i<3;i++){b.min[i]=Math.min(b.min[i],p[i]);b.max[i]=Math.max(b.max[i],p[i])}}};
 function box(c,s,m){mat=m;const p=(a,b,d)=>[c[0]+a*s[0]/2,c[1]+b*s[1]/2,c[2]+d*s[2]/2];const q=(v,n)=>{for(const i of [0,1,2,0,2,3])vertex(v[i],n)};
 for(const k of [-1,1]){q([p(k,-1,-1),p(k,1,-1),p(k,1,1),p(k,-1,1)],[k,0,0]);q([p(-1,k,-1),p(1,k,-1),p(1,k,1),p(-1,k,1)],[0,k,0]);q([p(-1,-1,k),p(1,-1,k),p(1,1,k),p(-1,1,k)],[0,0,k])}}
 function tube(points,r,m,N=12,animated=false,rEnd=r){mat=m;const rings=[];let len=0,axis;
 for(let i=0;i<points.length;i++){const p=points[i],dir=norm(sub(points[Math.min(i+1,points.length-1)],points[Math.max(0,i-1)]));if(i)len+=Math.hypot(...sub(p,points[i-1]));
 if(!axis||Math.abs(dot(axis,dir))>.96)axis=norm(cross(Math.abs(dir[1])<.85?up:[1,0,0],dir));else axis=norm(sub(axis,mul(dir,dot(axis,dir))));
 const v=cross(dir,axis),ring=[];for(let j=0;j<N;j++){const h=2*Math.PI*j/N,n=add(mul(axis,Math.cos(h)),mul(v,Math.sin(h)));ring.push({p:add(p,mul(n,r+(rEnd-r)*i/(points.length-1))),n,s:len})}rings.push(ring)}
 flow=animated?1:-1;for(let i=1;i<rings.length;i++)for(let j=0;j<N;j++){const k=(j+1)%N,a=rings[i-1],b=rings[i];for(const v of [a[j],a[k],b[j],b[j],a[k],b[k]]){arc=v.s;vertex(v.p,v.n)}}flow=-1;
 for(const i of [0,points.length-1]){const n=norm(sub(points[i],points[i?i-1:1]));for(let j=0;j<N;j++){vertex(points[i],n);vertex(rings[i][j].p,n);vertex(rings[i][(j+1)%N].p,n)}}return len}
 const cyl=(c,dir,length,r,m,n=20,rEnd=r)=>tube([add(c,mul(dir,-length/2)),add(c,mul(dir,length/2))],r,m,n,false,rEnd);
 function dome(c,rad,ry,m){mat=m;let last;for(let i=0;i<=6;i++){const a=i*Math.PI/12,ring=[];for(let j=0;j<28;j++){const b=j*2*Math.PI/28,n=[Math.cos(a)*Math.cos(b),Math.sin(a),Math.cos(a)*Math.sin(b)];ring.push([add(c,[rad*n[0],ry*n[1],rad*n[2]]),norm([n[0]/rad,n[1]/ry,n[2]/rad])])}if(last)for(let j=0;j<28;j++){const k=(j+1)%28;for(const v of [last[j],ring[j],last[k],last[k],ring[j],ring[k]])vertex(...v)}last=ring}}
 const along=[1,0,0],front=[0,0,1];box([0,-.14,0],[22,.24,11.4],'concrete');
 for(const xx of [-7,-2,3,7]){for(const zz of [-4.6,-3.9])box([xx,1.35,zz],[.11,2.7,.11],'frame');box([xx,2.71,-4.25],[.18,.13,1.12],'frame')}for(const zz of [-4.6,-3.9])box([0,2.69,zz],[16,.14,.12],'frame');
 for(const l of lines){tag=l.id;const p=route(l),r=Math.max(.055,res.line[l.id].D*1.35),m=l.path==='utility'||l.path==='closedCW'?(l.id==='L-204'||l.id==='L-205'?'return':'utility'):l.insulated?'jacket':'alloy';const length=tube(p,r,m,12,true);routeInfo.set(tag,{points:p,length,radius:r});
 for(const [a,b] of [[p[0],p[1]],[p.at(-1),p.at(-2)]]){const dir=norm(sub(b,a));cyl(add(a,mul(dir,.06)),dir,.064,r*1.42,'alloy');cyl(add(a,mul(dir,.11)),dir,.023,r*1.36,'rubber')}
 // Saddles and supports are non-process geometry; picking them never invents an asset.
 tag=null;const i=Math.floor((p.length-1)/2),c=mix(p[i],p[i+1]??p[i],.5);if(l.length>=8&&c[1]>.5){box([c[0],(c[1]-r)/2,c[2]],[.095,c[1]-r,.095],'frame');box([c[0],.035,c[2]],[.3,.07,.29],'alloy')}}
 for(const o of assets){tag=o.id;const c=pos.get(tag),at=(x,y,z)=>add(c,[x,y,z]),floor=(y)=>[c[0],y,c[2]];
 if(o.kind==='vessel'){const big=tag==='R-101',r=big?.77:.43,h=big?2.45:1.3,base=big?.55:.38;box(floor(.09),[r*2.7,.18,r*2.7],'concrete');for(const sign of [-1,1])box([c[0]+sign*r*.64,base/2,c[2]],[.17,base,.45],'frame');cyl(floor(base+h/2),up,h,r,'steel',28);dome(floor(base+h),r,r*.48,'steel');cyl(floor(base+h+r*.45),up,.22,r*.25,'alloy');cyl(floor(base+h+r*.52),up,.06,r*.31,'steel');for(const y of [base+.13,base+h-.1])cyl(floor(y),up,.054,r*1.035,'alloy',28);if(big){for(const x of [-.22,.22])box(at(x,.19,.85),[.04,2.7,.04],'frame');for(let i=0;i<10;i++)box(at(0,-1.08+i*.28,.85),[.46,.035,.04],'steel');box(at(0,.65,.77),[.14,.72,.07],'glass')}}
 else if(o.kind==='jacket'){cyl(c,up,.84,.83,'jacket',28);for(const y of [-.39,0,.39])cyl(at(0,y,0),up,.043,.86,'alloy',28)}
 else if(o.kind==='pump'){box(floor(.12),[1.9,.24,1.1],'concrete');box(floor(.29),[1.72,.1,.91],'frame');cyl(at(-.34,0,0),along,.82,.29,'paint');for(let i=0;i<8;i++)cyl(at(-.69+.092*i,0,0),along,.038,.325,'paint');cyl(at(.2,0,0),along,.23,.17,'rubber');cyl(at(.48,0,0),front,.39,.36,'paint');cyl(at(.48,0,.21),front,.065,.30,'alloy');box(at(-.33,.31,0),[.34,.16,.28],'frame');for(const x of [-.54,.48])box(at(x,-.25,0),[.2,.23,.46],'alloy')}
 else if(o.kind==='hx'){for(const x of [-.85,.85]){box([c[0]+x,.1,c[2]],[.55,.2,1.25],'concrete');box(at(x,-.77,0),[.25,1.24,.66],'frame')}cyl(c,along,2.44,.48,'steel',32);for(const x of [-1.22,-.92,.92,1.22])cyl(at(x,0,0),along,.065,.52,'alloy',28);for(const x of [-1.25,1.25]){cyl(at(x,0,0),along,.1,.44,'paint');for(let i=0;i<12;i++){const h=i*Math.PI/6;cyl(at(x*1.025,.47*Math.cos(h),.47*Math.sin(h)),along,.085,.035,'frame',6)}}}
 else if(['valve','check','relief'].includes(o.kind)){cyl(c,along,.47,.18,'paint',16,.105);cyl(at(0,.18,0),up,.35,.052,'steel');if(o.kind==='valve'){cyl(at(0,.4,0),up,.09,.18,tag==='CV-201'?'paint':'accent');cyl(at(0,.35,0),up,.07,.065,'rubber')}else cyl(at(0,.26,0),up,.13,.115,'alloy')}
 else if(tag==='CW-S'||tag==='CW-R')utilitySkid(tag,c,pos.get('CW-S'),{box,cyl,tube,add});
 else if(o.kind==='strainer'){cyl(c,along,.6,.18,'alloy');cyl(at(.07,-.15,0),norm([.65,-1,0]),.41,.14,'steel')}
 else {cyl(c,along,o.kind==='header'?.63:.36,.18,'alloy');box(at(0,-c[1]/2,0),[.08,c[1],.08],'frame')}}
 for(const o of instruments){tag=o.id;const c=pos.get(tag),base=pos.get(o.on),a=add(base,[.1,.12,.05]),b=[c[0],c[1]-.12,c[2]];tube([a,[c[0],a[1],c[2]],b],.025,'alloy',8);cyl(c,front,.18,.145,'frame');cyl(add(c,[0,0,.096]),front,.026,.117,'glass');box(add(c,[0,0,.115]),[.123,.018,.012],'steel')}
 return {vertices:new Float32Array(data),bounds,routeInfo};
}
