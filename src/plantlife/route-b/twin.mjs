import {objects,groups,adjacent} from './network.mjs';
import {tags,index,model3D} from './spatial.mjs';
import {renderer} from './gpu.mjs';
import {initial,frame,fit,zoom,pan,orbit,blend} from './orbit.mjs';
import {stateOf} from './drawing.mjs';
import {lineTemperature} from './lifecycle.mjs';
export function stateBytes(r,selected){
 const near=new Set([...selected].flatMap(adjacent)),bytes=new Uint8Array(512);
 for(const [id,o] of objects){const i=index.get(id)*4,s=stateOf(o,r);
 bytes[i]=selected.has(id)?255:near.has(id)?128:0;
 bytes[i+1]=({critical:2,failed:2,degraded:1,maintenance:3,isolated:4,standby:4,closed:4,idle:4})[s]??0;
 bytes[i+2]=r.line[id]?.q>0?Math.max(1,Math.min(255,Math.round(r.line[id].v/3*255))):0;
 // Alpha encodes a deliberate treatment mark (no fabricated maintenance feedback).
 bytes[i+3]=({clean:'HX-101',overhaul:'P-101A',replace:'P-101A',resize:'L-109'})[r.action]===id?255:0}return bytes;
}
const presetIds={reactor:['R-101','J-101','TT-101'],primary:groups.primary,secondary:groups.secondary,pumps:['P-101A','P-101B','SH-101','DH-101'],hx:groups.exchanger};
export function createTwin({t,selectId,connect,toPid}){
 const el=(tag,txt)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;return e},wrap=el('section'),toolbar=el('div'),stage=el('div'),canvas=el('canvas'),tip=el('output'),caption=el('small'),warn=el('div');
 wrap.className='rb-twin';toolbar.className='rb-twin-tools';stage.className='rb-stage';tip.className='rb-hit';tip.hidden=warn.hidden=true;warn.className='rb-fallback';
 canvas.tabIndex=0;canvas.setAttribute('aria-label',t('3D-Anlage: Pfeile drehen, Umschalt+Pfeile verschieben, +/− zoomen. Tags über das Objektregister wählen.','3D plant: arrows orbit, Shift+arrows pan, +/− zoom. Use the tag register to select by keyboard.'));
 const menu=el('select');menu.setAttribute('aria-label',t('Kameraperspektive','Camera preset'));const presets=[['full','Gesamtanlage','Full plant'],['front','Vorne','Front'],['side','Seite','Side'],['top','Oben','Top'],['reactor','Reaktor','Reactor'],['primary','Primärkreis','Primary circuit'],['secondary','Sekundärkreis','Secondary circuit'],['pumps','Pumpengruppe','Pump assembly'],['hx','Wärmetauscher','Heat exchanger']];for(const [id,de,en] of presets)menu.add(new Option(t(de,en),id));
 const btn=(s,fn)=>{const b=el('button',s);b.type='button';b.onclick=fn;toolbar.append(b);return b};toolbar.append(menu);
 let gpu,data,key,caseData,selection=new Set(),c=initial(),anim=null,raf=0,visible=false,inScreen=true,dirty=true,hover=0,last=0,phase=0,point=null,multi=false,flow=true,failed=false,initialFit=true,history=[];
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),clone=c=>({...c,target:[...c.target]}),aspect=()=>Math.max(.15,canvas.clientWidth/Math.max(1,canvas.clientHeight));
 const remember=()=>{history.push(clone(c));if(history.length>18)history.shift();back.disabled=false};
 function transition(next,save=true){if(save)remember();anim={from:clone(c),to:next,start:performance.now()};if(reduce.matches){c=next;anim=null}invalidate()}
 function preset(id){let next=initial();if(id==='front')next={...next,az:0,el:.14};if(id==='side')next={...next,az:Math.PI/2,el:.16};if(id==='top')next={...next,az:0,el:1.535};transition(fit(data.bounds,presetIds[id]??[],aspect(),next))}
 menu.onchange=()=>{if(data)preset(menu.value)};const focus=btn(t('Auswahl fokussieren','Focus selection'),()=>transition(fit(data.bounds,selection,aspect(),c))),neighbors=btn(t('Verbindungen wählen','Select connections'),()=>connect(new Set([...selection,...[...selection].flatMap(adjacent)])));
 const back=btn(t('Vorherige Ansicht','Previous view'),()=>{const p=history.pop();if(p)transition(p,false);back.disabled=!history.length});back.disabled=true;
 btn(t('Gesamtansicht','Fit plant'),()=>{menu.value='full';preset('full')});const motion=btn(t('Durchfluss','Flow markers'),()=>{flow=!flow;motion.setAttribute('aria-pressed',String(flow));invalidate()});motion.setAttribute('aria-pressed','true');
 stage.append(canvas,tip,warn);wrap.append(toolbar,stage,caption);caption.textContent=t('Ziehen: drehen · Umschalt+Ziehen: verschieben · Rad/Pinch: zoomen. Markierungen folgen der berechneten Strömung; keine Echtzeitmessung.','Drag to orbit · Shift-drag to pan · wheel/pinch to zoom. Markers follow calculated flow, not live measurements.');
 function fallback(){failed=true;warn.hidden=false;warn.replaceChildren(el('strong',t('WebGL nicht verfügbar.','WebGL unavailable.')));const b=el('button','P&ID →');b.onclick=toPid;warn.append(b);toolbar.hidden=true;canvas.hidden=true;tip.hidden=true}
 function upload(){if(!gpu)return;const k=caseData.action==='resize';if(key!==k||!data){key=k;data=model3D(caseData);gpu.geometry(data.vertices)}gpu.state(stateBytes(caseData,selection));dirty=true}
 function init(){try{gpu=renderer(canvas);failed=false;canvas.hidden=toolbar.hidden=false;warn.hidden=true;key=null;upload()}catch{fallback()}}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();gpu=null;data=null;cancelAnimationFrame(raf);raf=0;fallback()});canvas.addEventListener('webglcontextrestored',()=>{init();invalidate()});
 const flags=()=>({hover,selection:!!selection.size,time:phase,flow});
 const ndc=e=>{const b=canvas.getBoundingClientRect();return [2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height]};
 const hit=p=>gpu?.draw(frame(c,aspect()),flags(),p)??0;
 function tagTip(id,x,y){const tag=tags[id];tip.hidden=!tag;if(tag){const o=objects.get(tag),l=caseData.line[tag],tmp=l?lineTemperature(o,caseData):null;tip.textContent=`${tag} · ${stateOf(o,caseData)}`+(l?` · ${l.q.toFixed(1)} m³/h`:'')+(Number.isFinite(tmp)?` · ${tmp.toFixed(1)} °C`:'');tip.style.left=Math.max(2,Math.min(stage.clientWidth-tip.offsetWidth-2,x+10))+'px';tip.style.top=Math.max(2,Math.min(stage.clientHeight-tip.offsetHeight-2,y+10))+'px'}}
 function invalidate(){dirty=true;if(!raf&&visible&&inScreen&&!document.hidden&&!failed)raf=requestAnimationFrame(draw)}
 function draw(now){raf=0;if(!visible||!inScreen||document.hidden||failed||!gpu)return;const px=Math.min(1.75,devicePixelRatio||1),w=Math.max(1,Math.round(canvas.clientWidth*px)),h=Math.max(1,Math.round(canvas.clientHeight*px));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;dirty=true}
 if(initialFit){c=fit(data.bounds,[],aspect(),c);initialFit=false}if(anim){const x=Math.min(1,(now-anim.start)/320);c=blend(anim.from,anim.to,x*x*(3-2*x));if(x===1)anim=null;dirty=true}
 const f=frame(c,aspect());if(point){hover=hit(point);canvas.style.cursor=hover?'pointer':'grab';tagTip(hover,(point[0]+1)*canvas.clientWidth/2,(1-point[1])*canvas.clientHeight/2);point=null;dirty=true}
 const running=flow&&!reduce.matches&&(caseData.q>0||caseData.cw>0);if(dirty||running&&now-last>=32){if(running)phase+=Math.min(.1,(now-last)/1000);gpu.draw(f,flags());last=now;dirty=false}
 if(anim||running)raf=requestAnimationFrame(draw)}
 let pointers=new Map(),gesture=null;
 canvas.onpointerdown=e=>{if(!gpu||e.button>2)return;canvas.focus();canvas.setPointerCapture(e.pointerId);anim=null;tip.hidden=true;point=null;pointers.set(e.pointerId,[e.clientX,e.clientY]);gesture={start:[e.clientX,e.clientY],moved:pointers.size>1,save:false,pan:e.shiftKey||e.button!==0}};
 canvas.onpointermove=e=>{if(!pointers.has(e.pointerId)){if(!gesture){point=ndc(e);invalidate()}return}const old=pointers.get(e.pointerId),v=[e.clientX,e.clientY],other=[...pointers].find(([k])=>k!==e.pointerId)?.[1];pointers.set(e.pointerId,v);if(!gesture)return;
 if(Math.hypot(v[0]-gesture.start[0],v[1]-gesture.start[1])>3)gesture.moved=true;if(!gesture.moved)return;if(!gesture.save){remember();gesture.save=true}hover=0;
 if(other){const dist=p=>Math.max(1,Math.hypot(other[0]-p[0],other[1]-p[1]));zoom(c,dist(old)/dist(v));pan(c,(v[0]-old[0])/2,(v[1]-old[1])/2,canvas.clientHeight)}else if(gesture.pan)pan(c,v[0]-old[0],v[1]-old[1],canvas.clientHeight);else orbit(c,v[0]-old[0],v[1]-old[1]);invalidate()};
 canvas.onpointerup=e=>{if(!pointers.has(e.pointerId))return;const click=!gesture?.moved&&e.button===0;pointers.delete(e.pointerId);if(!pointers.size)gesture=null;if(click){const id=tags[hit(ndc(e))];if(id)selectId(id,multi||e.shiftKey);else if(!multi)connect(new Set())}invalidate()};
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{pointers.delete(e.pointerId);if(!pointers.size)gesture=null};canvas.onpointerleave=()=>{point=null;hover=0;tip.hidden=true;invalidate()};canvas.oncontextmenu=e=>e.preventDefault();
 canvas.addEventListener('wheel',e=>{e.preventDefault();anim=null;zoom(c,Math.exp(Math.max(-300,Math.min(300,e.deltaY))*.002));invalidate()},{passive:false});
 canvas.onkeydown=e=>{const step={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]}[e.key];if(step){anim=null;if(e.shiftKey)pan(c,...step,canvas.clientHeight);else orbit(c,...step)}else if(['+','=','-'].includes(e.key))zoom(c,e.key==='-'?1.18:.85);else if(e.key==='Home')preset('full');else if(e.key==='Escape')connect(new Set());else return;e.preventDefault();invalidate()};
 const resize=new ResizeObserver(invalidate);resize.observe(stage);const observer=new IntersectionObserver(([e])=>{inScreen=e.isIntersecting;if(inScreen)invalidate()});observer.observe(stage);document.addEventListener('visibilitychange',invalidate);reduce.addEventListener('change',invalidate);
 return {element:wrap,update(r,sel,m){caseData=r;selection=new Set(sel);multi=m;visible=true;hover=0;tip.hidden=true;if(!gpu&&!failed)init();else upload();focus.disabled=neighbors.disabled=!selection.size||failed;invalidate()},hide(){visible=false;cancelAnimationFrame(raf);raf=0;point=null;hover=0;tip.hidden=true},dispose(){this.hide();observer.disconnect();resize.disconnect();reduce.removeEventListener('change',invalidate);document.removeEventListener('visibilitychange',invalidate);gpu?.dispose();gpu=null}};
}
