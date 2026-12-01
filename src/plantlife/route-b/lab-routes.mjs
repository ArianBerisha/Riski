// Scene units only. Connectivity comes exclusively from validated relation records.
const classes = {
  Wasserstoff:['pipe',[.12,.43,.85]],Speisewasser:['pipe',[.17,.69,.78]],
  Sauerstoff:['pipe',[.38,.67,.95]],Stickstoff:['pipe',[.62,.50,.78]],
  Luft:['pipe',[.64,.72,.74]],Abgas:['pipe',[.50,.49,.45]],
  Strom:['tray',[.77,.49,.21]],Füllstandsignal:['signal',[.23,.56,.39]],Wasserablauf:['drain',[.32,.56,.58]],Entlastung:['relief',[.37,.50,.61]]
};
function style(m){return Object.hasOwn(classes,m)?classes[m]:
  /^(NT-|HT-|Primärseitige Wärme|Wärmeübertragung)/.test(m)?
    ['pipe',m.startsWith('NT')?[.75,.34,.22]:[.91,.15,.13]]:null}
export function spatialRoutes(objects,connections){
  const ports=new Map(),lanes=new Map(),rows=[];
  const port=(a,edge,role)=>{
    const g=a.display;if(!g.position)return null;
    const n=ports.get(a.id)??0;ports.set(a.id,n+1);
    const [x,y,z]=g.position.value,[w,h,d]=g.dimensions.value;
    const pump=g.primitive?.value==='pump',vessel=g.primitive?.value==='tank',s=role==='from'?1:-1;
    return {id:`${edge}:${role}`,asset:a.id,engineeringPort:null,status:'assumed',
      point:pump?[x+w*(s>0?.24:.48),y+h*(s>0?.99:.45),z]:vessel?[x+s*w*.055,y+h*.99,z]:[x+w*((n%5)-2)*.075,y+h,z+d*(Math.floor(n/5)%2?.12:-.12)]}
  };
  for(const edge of connections){
    const f=edge.relation,[from,to,medium]=f.value,st=style(medium);
    const r={id:edge.id,from,to,medium,direction:[from,to],evidence:f,spatialStatus:'unrouted',ports:[null,null],points:[],kind:st?.[0]??'relationship',color:st?.[1]??null};rows.push(r);
    if(edge.summaryVia||!st||!(f.status==='documented'||edge.demoSegment===true&&f.status==='derived')||!objects.get(from)?.display.position||!objects.get(to)?.display.position)continue;
    const p=port(objects.get(from),edge.id,'from'),q=port(objects.get(to),edge.id,'to');
    r.ports=[p,q];const a=p.point,b=q.point;
    if(st[0]==='drain'){const g=objects.get(from).display;a[1]=g.position.value[1]+g.dimensions.value[1]*.18;a[2]=g.position.value[2]+g.dimensions.value[2]*.5;r.spatialStatus='assumed';r.points=[a,[a[0],a[1],b[2]],[b[0],a[1],b[2]],b];continue}
    // Keep an outdoor-to-outdoor edge on its own rack, not across the room.
    const outside=a[2]<-4.55&&b[2]<-4.55;
    const bank=st[0]==='tray'||st[0]==='signal'?2:/Wärme|Kühl/.test(medium)?1:0;
    const key=`${outside}:${bank}`,i=lanes.get(key)??0;lanes.set(key,i+1);
    const side=(outside?-5.50:-.74)+bank*.55+(i%5)*.10,height=Math.max(a[1]+.25,b[1]+.25,2.1)+bank*.18+Math.floor(i/5)*.15;
    r.rack={yard:outside,bank,side,height};r.rounded=true;
    r.spatialStatus='assumed';r.points=[a,[a[0],height,a[2]],[a[0],height,side],[b[0],height,side],[b[0],height,b[2]],b].filter((v,j,arr)=>!j||v.some((x,k)=>Math.abs(x-arr[j-1][k])>1e-7));
    const instrument=objects.get(edge.instrument)?.display;
    if(instrument?.position){const [x,y,z]=instrument.position.value,[,h]=instrument.dimensions.value,tee=[a[0],(a[1]+height)/2,a[2]];r.tap={instrument:edge.instrument,parent:edge.id,status:'assumed',points:[tee,[x,tee[1],tee[2]],[x,tee[1],z],[x,y+h*.66,z]]}}
  }return rows
}
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n);
const unit=a=>mul(a,1/(Math.hypot(...a)||1)),cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
export function routeMesh(routes,highlight=new Set()){
  const out=[],bounds={min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]};
  function vertex(p,n,c,arc){out.push(...p,...n,...c,.36,0,arc);p.forEach((v,i)=>{bounds.min[i]=Math.min(bounds.min[i],v);bounds.max[i]=Math.max(bounds.max[i],v)})}
  function sweep(a,b,rad,color,tray=false,start=-1){
    const axis=unit(sub(b,a)),u=unit(cross(axis,Math.abs(axis[1])>.8?[1,0,0]:[0,1,0])),v=cross(axis,u);
    const sides=tray?4:10;for(let i=0;i<sides;i++){
      const ring=j=>{const t=2*Math.PI*j/sides+(tray?Math.PI/4:0);return add(mul(u,Math.cos(t)*(tray?2:1)),mul(v,Math.sin(t)*(tray?.55:1)))};
      const l=ring(i),r=ring(i+1);for(const [p,n] of [[a,l],[b,l],[a,r],[a,r],[b,l],[b,r]])vertex(add(p,mul(n,rad)),unit(n),color,start<0?-1:start+(p===b?Math.hypot(...sub(b,a)):0))
    }
  }
  for(const r of routes){if(!r.points.length)continue;const c=!highlight.size||highlight.has(r.id)?r.color:r.color.map(v=>v*.46+.21),rad=r.kind==='signal'?.014:.036;
    if(r.tap){const p=r.tap.points;for(let i=1;i<p.length;i++)if(Math.hypot(...sub(p[i],p[i-1]))>1e-6)sweep(p[i-1],p[i],.016,[.53,.57,.57])}
    const pts=r.rounded?elbows(r.points):r.points,lit=r.kind!=='relief'&&(!highlight.size||highlight.has(r.id));let arc=0;for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i],delta=sub(b,a),len=Math.hypot(...delta);if(!len)continue;
      if(r.kind==='signal'){const n=Math.max(1,Math.ceil(len/.15));for(let j=0;j<n;j++)sweep(add(a,mul(delta,j/n)),add(a,mul(delta,(j+.62)/n)),rad,c)}
      else{sweep(a,b,rad,c,r.kind==='tray',lit?arc:-1);if(len>.24&&r.kind!=='tray'){const d=unit(delta);sweep(add(a,mul(d,.06)),add(a,mul(d,.088)),rad*1.36,[.54,.59,.60])}}arc+=len;
    }
  }
  // Shared structural bents under actual trunk segments. Do not invent supports for absent runs.
  const spans=new Map();for(const r of routes){if(r.kind==='drain')continue;const p=r.points;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];if(Math.abs(a[0]-b[0])<.3||a[1]!==b[1]||a[2]!==b[2])continue;
    const lo=Math.min(a[0],b[0]),hi=Math.max(a[0],b[0]),xs=[];for(let x=Math.ceil(lo/2)*2;x<=hi;x+=2)xs.push(x);if(!xs.length)xs.push((lo+hi)/2);
    for(const x of xs){const key=x+':'+(r.rack?.yard??false);const s=spans.get(key)??{x,y:a[1],lo:a[2],hi:a[2],saddles:[]};s.y=Math.min(s.y,a[1]);s.lo=Math.min(s.lo,a[2]);s.hi=Math.max(s.hi,a[2]);s.saddles.push([a[1],a[2]]);spans.set(key,s)}
  }}
  for(const {x,y,lo,hi,saddles} of spans.values()){const steel=[.36,.41,.42],level=y-.14;sweep([x,level,lo-.09],[x,level,hi+.09],.037,steel,true);for(const z of [lo-.09,hi+.09])sweep([x,.05,z],[x,level,z],.034,steel,true);for(const [h,z] of saddles)sweep([x,level,z],[x,h-.032,z],.023,steel)}
  return {vertices:new Float32Array(out),bounds:out.length?bounds:null};
}
function elbows(p){if(p.length<3)return p;const out=[p[0]];for(let i=1;i<p.length-1;i++){const b=p[i],u=sub(p[i-1],b),v=sub(p[i+1],b),r=Math.min(.14,Math.hypot(...u)*.3,Math.hypot(...v)*.3),a=add(b,mul(unit(u),r)),c=add(b,mul(unit(v),r));for(let j=0;j<=4;j++){const t=j/4;out.push(a.map((x,k)=>(1-t)**2*x+2*t*(1-t)*b[k]+t*t*c[k]))}}return [...out,p.at(-1)]}
export function pointAlong(points,t){
  const lens=points.slice(1).map((b,i)=>Math.hypot(...sub(b,points[i])));let d=Math.max(0,Math.min(1,t))*lens.reduce((a,b)=>a+b,0);
  for(let i=0;i<lens.length;i++){if(d<=lens[i]&&lens[i])return add(points[i],mul(sub(points[i+1],points[i]),d/lens[i]));d-=lens[i]}return points.at(-1)
}
