import {renderer} from './gpu.mjs';
import {initial,frame,fit,zoom,pan,orbit} from './orbit.mjs';
import {labMesh} from './lab-geometry.mjs';
export function labScene(canvas,placed,onPick,onFailure){
  const gpu=renderer(canvas);let bounds,c=initial(),selected='',near=new Set(),drag=null,active=true;
  const aspect=()=>Math.max(.1,canvas.clientWidth/Math.max(1,canvas.clientHeight));
  const draw=()=>{if(!active||!canvas.clientWidth||!canvas.clientHeight)return;
    const d=Math.min(2,devicePixelRatio||1),w=Math.ceil(canvas.clientWidth*d),h=Math.ceil(canvas.clientHeight*d);
    if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
    gpu.draw(frame(c,aspect()),{selection:!!selected||!!near.size,flow:false});
  };
  function marks(id,ids){selected=id;near=new Set(ids);const bytes=new Uint8Array(512);
    placed.forEach((a,i)=>bytes[(i+1)*4]=a.id===id?255:near.has(a.id)?128:0);gpu.state(bytes);draw()}
  function focus(ids=[],top=false){if(bounds.size){const camera=top?{...c,az:0,el:1.535}:c;c=fit(bounds,ids,aspect(),camera)}draw()}
  function rebuild(options){const m=labMesh(placed,options);bounds=m.bounds;gpu.geometry(m.vertices);draw()}
  function hit(e){const b=canvas.getBoundingClientRect();return placed[gpu.draw(frame(c,aspect()),{flow:false},[2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height])-1]?.id}
  canvas.onpointerdown=e=>{if(e.button!==0)return;drag={x:e.clientX,y:e.clientY,m:0};canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{if(!drag){canvas.title=hit(e)??'';return}const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.m+=Math.hypot(dx,dy);if(e.shiftKey)pan(c,dx,dy,canvas.clientHeight);else orbit(c,dx,dy);draw()};
  canvas.onpointerup=e=>{if(drag&&drag.m<4){const id=hit(e);if(id)onPick(id)}drag=null};
  canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null};
  canvas.onwheel=e=>{e.preventDefault();zoom(c,Math.exp(Math.max(-300,Math.min(300,e.deltaY))*.002));draw()};
  canvas.onkeydown=e=>{const delta={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]}[e.key];if(delta){if(e.shiftKey)pan(c,...delta,canvas.clientHeight);else orbit(c,...delta)}else if(e.key==='Home')focus();else if(['+','=','-'].includes(e.key))zoom(c,e.key==='-'?1.18:.85);else return;e.preventDefault();draw()};
  const obs=new ResizeObserver(draw);obs.observe(canvas);
  canvas.onwebglcontextlost=e=>{e.preventDefault();active=false;onFailure()};
  rebuild({});marks('',[]);focus();
  return {rebuild,marks,focus,draw,dispose(){active=false;obs.disconnect();canvas.onwebglcontextlost=null;gpu.dispose()}};
}
