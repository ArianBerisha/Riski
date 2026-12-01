// Scene units only. Connectivity comes exclusively from validated relation records.
const classes = {
  Wasserstoff:['pipe',[.12,.43,.85]],Speisewasser:['pipe',[.17,.69,.78]],
  Sauerstoff:['pipe',[.38,.67,.95]],Stickstoff:['pipe',[.62,.50,.78]],
  Luft:['pipe',[.64,.72,.74]],Abgas:['pipe',[.50,.49,.45]],
  Strom:['tray',[.96,.55,.16]],Füllstandsignal:['signal',[.23,.69,.38]],Wasserablauf:['drain',[.32,.56,.58]]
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
    return {id:`${edge}:${role}`,asset:a.id,engineeringPort:null,status:'assumed',
      point:[x+w*((n%5)-2)*.075,y+h,z+d*(Math.floor(n/5)%2?.12:-.12)]}
  };
  for(const edge of connections){
    const f=edge.relation,[from,to,medium]=f.value,st=style(medium);
    const r={id:edge.id,from,to,medium,direction:[from,to],evidence:f,spatialStatus:'unrouted',ports:[null,null],points:[],kind:st?.[0]??'relationship',color:st?.[1]??null};rows.push(r);
    if(edge.summaryVia||!st||!(f.status==='documented'||edge.demoSegment===true&&f.status==='derived')||!objects.get(from)?.display.position||!objects.get(to)?.display.position)continue;
    const p=port(objects.get(from),edge.id,'from'),q=port(objects.get(to),edge.id,'to');
    r.ports=[p,q];const a=p.point,b=q.point;
    if(st[0]==='drain'){const g=objects.get(from).display;a[1]=g.position.value[1]+g.dimensions.value[1]*.18;a[2]=g.position.value[2]+g.dimensions.value[2]*.5;r.spatialStatus='assumed';r.points=[a,[a[0],a[1],b[2]],[b[0],a[1],b[2]],b];continue}
    // Keep an outdoor-to-outdoor edge on its own rack, not across the room.
    const outside=a[2]<-3&&b[2]<-3,key=outside?'yard':'lab',i=lanes.get(key)??0;lanes.set(key,i+1);
    const side=outside?-3.50-i*.095:.55+(i%13)*.11,height=Math.max(a[1],b[1],outside?1.50:1.75)+.16*Math.floor(i/13)+.03*(i%3);
    r.spatialStatus='assumed';r.points=[a,[a[0],height,a[2]],[a[0],height,side],[b[0],height,side],[b[0],height,b[2]],b].filter((v,j,arr)=>!j||v.some((x,k)=>Math.abs(x-arr[j-1][k])>1e-7));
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
  for(const r of routes){const c=!highlight.size||highlight.has(r.id)?r.color:r.color.map(v=>v*.46+.21),rad=r.kind==='signal'?.014:.036;
    const pts=r.points,lit=!highlight.size||highlight.has(r.id);let arc=0;for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i],delta=sub(b,a),len=Math.hypot(...delta);if(!len)continue;
      if(r.kind==='signal'){const n=Math.max(1,Math.ceil(len/.15));for(let j=0;j<n;j++)sweep(add(a,mul(delta,j/n)),add(a,mul(delta,(j+.62)/n)),rad,c)}
      else{sweep(a,b,rad,c,r.kind==='tray',lit?arc:-1);if(i<pts.length-1){const d=unit(delta);sweep(sub(b,mul(d,.055)),add(b,mul(d,.038)),rad*1.24,c,r.kind==='tray')}}arc+=len;
    }
  }
  // Shared structural bents under actual trunk segments. Do not invent supports for absent runs.
  const spans=new Map();for(const r of routes){if(r.kind==='drain')continue;const p=r.points;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];if(Math.abs(a[0]-b[0])<.3||a[1]!==b[1]||a[2]!==b[2])continue;
    const count=Math.max(1,Math.ceil(Math.abs(a[0]-b[0])/2.0));for(let k=0;k<count;k++){const x=Math.round((a[0]+(b[0]-a[0])*(k+.5)/count)*2)/2,key=x+':'+(a[2]<-3);const s=spans.get(key)??{x,y:a[1],lo:a[2],hi:a[2]};s.y=Math.min(s.y,a[1]);s.lo=Math.min(s.lo,a[2]);s.hi=Math.max(s.hi,a[2]);spans.set(key,s)}
  }}
  for(const {x,y,lo,hi} of spans.values()){const steel=[.42,.46,.47];sweep([x,y-.075,lo-.09],[x,y-.075,hi+.09],.037,steel,true);sweep([x,.05,lo-.09],[x,y-.075,lo-.09],.03,steel,true)}
  return {vertices:new Float32Array(out),bounds:out.length?bounds:null};
}
export function pointAlong(points,t){
  const lens=points.slice(1).map((b,i)=>Math.hypot(...sub(b,points[i])));let d=Math.max(0,Math.min(1,t))*lens.reduce((a,b)=>a+b,0);
  for(let i=0;i<lens.length;i++){if(d<=lens[i]&&lens[i])return add(points[i],mul(sub(points[i+1],points[i]),d/lens[i]));d-=lens[i]}return points.at(-1)
}
