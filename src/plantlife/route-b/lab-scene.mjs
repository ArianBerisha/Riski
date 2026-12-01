import {renderer} from './gpu.mjs';
import {initial,frame,fit,zoom,pan,orbit,blend,project} from './orbit.mjs';
import {labMesh} from './lab-geometry.mjs';
import {routeMesh,pointAlong} from './lab-routes.mjs';
const presets={full:initial(),front:{az:0,el:.10},side:{az:Math.PI/2,el:.10},top:{az:0,el:1.535}};
export function labScene(canvas,placed,onPick,onFailure,routes=[]){
  const gpu=renderer(canvas),motion=matchMedia('(prefers-reduced-motion: reduce)'),history=[],pointers=new Map();
  const overlay=document.createElement('canvas');overlay.className='lab-flow-overlay';overlay.setAttribute('aria-hidden','true');overlay.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';canvas.after(overlay);
  const ctx=overlay.getContext('2d');canvas.style.touchAction='none';
  let bounds,c=initial(),anim=null,request=0,active=true,selected=false,hover=0,moved=false,playing=false,lastAspect=1,solid,shown=[],keys=new Set(),key='',visibleRoutes=true;
  const aspect=()=>canvas.clientHeight?(lastAspect=Math.max(.1,canvas.clientWidth/canvas.clientHeight)):lastAspect;
  function invalidate(){if(active&&!request)request=requestAnimationFrame(draw)}
  function upload(){const pipes=routeMesh(visibleRoutes?shown:[],keys),vertices=new Float32Array(solid.length+pipes.vertices.length);vertices.set(solid);vertices.set(pipes.vertices,solid.length);gpu.geometry(vertices);bounds.delete(Symbol.for('route-bounds'));if(pipes.bounds)bounds.set(Symbol.for('route-bounds'),pipes.bounds);invalidate()}
  function flows(f,w,h,d,now){ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);if(!visibleRoutes)return false;let running=false;
    for(const r of shown){if(!keys.has(r.id))continue;const t=playing&&!motion.matches?.02+.94*((now%3200)/3200):.62;
      const a=project(pointAlong(r.points,t),f),b=project(pointAlong(r.points,t+.015),f);if(!a||!b)continue;const dx=(b[0]-a[0])*w,dy=(a[1]-b[1])*h;if(Math.hypot(dx,dy)<.01)continue;running=true;
      ctx.save();ctx.translate((a[0]+1)*w/2,(1-a[1])*h/2);ctx.rotate(Math.atan2(dy,dx));ctx.beginPath();ctx.moveTo(6,0);ctx.lineTo(-5,-4);ctx.lineTo(-5,4);ctx.closePath();ctx.fillStyle='white';ctx.fill();ctx.strokeStyle='#27343a';ctx.stroke();ctx.restore();
    }return running;
  }
  function draw(now){request=0;const w=canvas.clientWidth,h=canvas.clientHeight;if(!active||!w||!h||document.hidden)return;
    const d=Math.min(2,devicePixelRatio||1);for(const el of [canvas,overlay]){if(el.width!==Math.ceil(w*d))el.width=Math.ceil(w*d);if(el.height!==Math.ceil(h*d))el.height=Math.ceil(h*d)}
    if(anim){const t=motion.matches?1:Math.max(0,Math.min(1,(now-anim.start)/340));c=blend(anim.from,anim.to,t*t*(3-2*t));if(t===1)anim=null}
    const f=frame(c,aspect());gpu.draw(f,{selection:selected,hover,flow:false});const visible=flows(f,w,h,d,now);if(anim||visible&&playing&&!motion.matches)invalidate();
  }
  function marks(id,ids){const near=new Set(ids),bytes=new Uint8Array(512);selected=!!id||near.size>0;placed.forEach((a,i)=>bytes[(i+1)*4]=a.id===id?255:near.has(a.id)?128:0);gpu.state(bytes);invalidate()}
  function remember(){history.push({...c,target:[...c.target]});if(history.length>20)history.shift()}
  function transition(to){anim={from:{...c,target:[...c.target]},to,start:performance.now()};invalidate()}
  function focus(ids=[],preset){if(!bounds.size)return;remember();const view=presets[preset===true?'top':preset];transition(fit(bounds,ids,aspect(),{...c,...view}))}
  function rebuild(options){const m=labMesh(placed,options);bounds=m.bounds;hover=0;solid=m.vertices;shown=routes.filter(r=>r.points.length>1&&bounds.has(r.from)&&bounds.has(r.to));upload()}
  function hit(e){const b=canvas.getBoundingClientRect();return gpu.draw(frame(c,aspect()),{flow:false},[2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height])}
  canvas.onpointerdown=e=>{if(e.button>2)return;anim=null;if(!pointers.size){remember();moved=false}else moved=true;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,total:0,pan:e.shiftKey||e.button!==0});canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true})};
  canvas.onpointermove=e=>{const p=pointers.get(e.pointerId);if(!p){if(!pointers.size){hover=hit(e);canvas.style.cursor=hover?'pointer':'grab';canvas.title=placed[hover-1]?.id??'';invalidate()}return}
    const dx=e.clientX-p.x,dy=e.clientY-p.y,other=[...pointers.values()].find(v=>v!==p);p.total+=Math.hypot(dx,dy);moved||=p.total>3;
    if(other){const dist=(x,y)=>Math.max(1,Math.hypot(x-other.x,y-other.y));zoom(c,dist(p.x,p.y)/dist(e.clientX,e.clientY));pan(c,dx/2,dy/2,canvas.clientHeight)}else if(moved){if(p.pan||e.shiftKey)pan(c,dx,dy,canvas.clientHeight);else orbit(c,dx,dy)}p.x=e.clientX;p.y=e.clientY;hover=0;invalidate()};
  canvas.onpointerup=e=>{if(!pointers.delete(e.pointerId))return;if(!moved&&e.button===0){const id=placed[hit(e)-1]?.id;if(id)onPick(id)}invalidate()};canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);canvas.onpointerleave=()=>{hover=0;invalidate()};canvas.oncontextmenu=e=>e.preventDefault();
  function wheel(e){e.preventDefault();anim=null;zoom(c,Math.exp(Math.max(-300,Math.min(300,e.deltaY))*.002));invalidate()}canvas.addEventListener('wheel',wheel,{passive:false});
  canvas.onkeydown=e=>{const step={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]}[e.key];anim=null;if(step){if(e.shiftKey)pan(c,...step,canvas.clientHeight);else orbit(c,...step)}else if(e.key==='Home')focus([],'full');else if(['+','=','-'].includes(e.key))zoom(c,e.key==='-'?1.18:.85);else return;e.preventDefault();invalidate()};
  const obs=new ResizeObserver(invalidate);obs.observe(canvas);document.addEventListener('visibilitychange',invalidate);motion.addEventListener('change',invalidate);
  canvas.onwebglcontextlost=e=>{e.preventDefault();onFailure()};rebuild({});marks('',[]);if(bounds.size)c=fit(bounds,[],aspect(),c);
  return {draw:invalidate,rebuild,marks,focus,back(){const prev=history.pop();if(prev)transition(prev)},showRoutes(v){visibleRoutes=v;upload()},paths(list,animate){const ids=list.map(r=>r.id),next=JSON.stringify(ids);if(key!==next){key=next;keys=new Set(ids);upload()}playing=animate;invalidate()},dispose(){active=false;cancelAnimationFrame(request);obs.disconnect();document.removeEventListener('visibilitychange',invalidate);motion.removeEventListener('change',invalidate);canvas.removeEventListener('wheel',wheel);for(const k of ['onpointerdown','onpointermove','onpointerup','onpointercancel','onlostpointercapture','onpointerleave','oncontextmenu','onkeydown','onwebglcontextlost'])canvas[k]=null;overlay.remove();gpu.dispose()}};
}
