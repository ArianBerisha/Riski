import {renderer} from './gpu.mjs';
import {initial,frame,fit,zoom,pan,orbit} from './orbit.mjs';
import {envelopeMesh} from './evidence.mjs';
export function reviewScene(canvas,placed,choose) {
  const gpu=renderer(canvas), {vertices,bounds}=envelopeMesh(placed);
  gpu.geometry(vertices);
  const aspect=()=>Math.max(.1,canvas.clientWidth/Math.max(1,canvas.clientHeight));
  let c=fit(bounds,[],aspect(),initial()), selected=null, drag=null;
  const draw=()=>{
    const w=Math.max(1,Math.round(canvas.clientWidth*devicePixelRatio)),h=Math.max(1,Math.round(canvas.clientHeight*devicePixelRatio));
    if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
    gpu.draw(frame(c,aspect()),{selection:selected!==null,flow:false});
  };
  function select(id){
    const i=placed.findIndex(a=>a.id===id),bytes=new Uint8Array(512);
    selected=i<0?null:id;if(i>=0)bytes[(i+1)*4]=255;gpu.state(bytes);draw();
  }
  select(null);
  function hit(e){const b=canvas.getBoundingClientRect();return placed[gpu.draw(frame(c,aspect()),{flow:false},[2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height])-1]?.id}
  canvas.onpointerdown=e=>{if(e.button!==0)return;drag={x:e.clientX,y:e.clientY,sum:0};canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{if(!drag){canvas.title=hit(e)??'';return}const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.sum+=Math.hypot(dx,dy);if(e.shiftKey)pan(c,dx,dy,canvas.clientHeight);else orbit(c,dx,dy);draw()};
  canvas.onpointerup=e=>{if(drag && drag.sum<4){const id=hit(e);if(id)choose(id)}drag=null};
  canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null};
  canvas.onwheel=e=>{e.preventDefault();zoom(c,Math.exp(Math.max(-300,Math.min(300,e.deltaY))*.002));draw()};
  canvas.onkeydown=e=>{
    const delta={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]}[e.key];
    if(delta){if(e.shiftKey)pan(c,...delta,canvas.clientHeight);else orbit(c,...delta)}
    else if(e.key==='Home')c=fit(bounds,[],aspect(),initial());
    else if(['+','=','-'].includes(e.key))zoom(c,e.key==='-'?1.18:.85);else return;
    e.preventDefault();draw();
  };
  const obs=new ResizeObserver(draw);obs.observe(canvas);
  return {select,dispose(){obs.disconnect();gpu.dispose()}};
}
