import {t,node,num} from '../../platform/ui.mjs';
import {dateAt} from './service-model.mjs';
import {basis} from './solver.mjs';
const svg=(tag,attrs,text)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text!=null)e.textContent=text;return e};
export function serviceChart(a){
 const box=node('figure');box.className='svc-figure';const title=t('Zustand · Modellverlauf','Condition · model trajectory'),caption=node('figcaption',title);
 const plot=svg('svg',{viewBox:'0 0 360 142',role:'img','aria-label':title+' · '+a.id}),out=node('output'),slider=node('input');slider.type='range';slider.min=0;slider.max=a.points.length-1;slider.value=a.points.findIndex(p=>p.month===a.now);slider.setAttribute('aria-label',t('Modellmonat untersuchen','Inspect model month'));const pts=a.points,start=pts[0].month,span=Math.max(1,pts.at(-1).month-start),x=m=>26+312*(m-start)/span,y=h=>106-88*h;
 for(const [h,label] of [[1,'100%'],[basis.threshold,'40%'],[0,'0']]){plot.append(svg('line',{x1:26,x2:338,y1:y(h),y2:y(h),class:h===basis.threshold?'svc-limit':'svc-grid'}),svg('text',{x:0,y:y(h)+3},label))}
 const series=(sub,cls)=>{if(sub.length)plot.append(svg('path',{d:sub.map((p,i)=>(i?'L':'M')+x(p.month)+' '+y(p.h)).join(' '),class:cls,fill:'none'}))};
 series(pts.filter(p=>p.month<=a.now),'svc-history');series(pts.filter(p=>p.month>=a.now),'svc-projection');
 plot.append(svg('line',{x1:x(a.now),x2:x(a.now),y1:9,y2:111,class:'svc-now'}),svg('circle',{cx:x(a.now),cy:y(a.condition),r:3.5,class:'svc-dot'}));
 for(const e of [...a.history,{month:a.next,type:'scheduled'}].filter(e=>e.month>=start&&e.month<=pts.at(-1).month)){const m=svg('path',{d:`M${x(e.month)-3} 115l3 -6 3 6Z`,fill:e.month>a.now?'none':'currentColor',stroke:'currentColor'});m.append(svg('title',{},dateAt(e.month)+' · '+e.type));plot.append(m)}
 plot.append(svg('text',{x:26,y:132},dateAt(start).slice(0,7)),svg('text',{x:338,y:132,'text-anchor':'end'},dateAt(pts.at(-1).month).slice(0,7)));
 const dot=svg('circle',{r:3,fill:'var(--a)'});plot.append(dot);
 function inspect(i){const p=pts[i];slider.value=i;dot.setAttribute('cx',x(p.month));dot.setAttribute('cy',y(p.h));out.textContent=`${dateAt(p.month)} · ${num(100*p.h,1)}% · ${p.month<a.now?t('simulierter Verlauf','simulated history'):p.month===a.now?t('Modellstand','current model'):t('Projektion','projection')}`}
 slider.oninput=()=>inspect(+slider.value);plot.onpointermove=plot.onclick=e=>{const m=plot.getScreenCTM();if(!m)return;const px=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse()).x;inspect(Math.max(0,Math.min(pts.length-1,Math.round((px-26)*span/312))))};
 const legend=node('small',t('━ Verlauf  ┄ Projektion  △ Inspektion','━ History  ┄ Projection  △ Inspection'));legend.className='svc-legend';
 inspect(+slider.value);box.append(caption,plot,legend,out,slider);return box;
}
