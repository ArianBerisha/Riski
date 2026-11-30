import {node,select,field,button,t,en,link} from '../platform/ui.mjs';
import {payload} from './series.mjs';
const palette=['#23231F','#267064','#A93220','#725390','#466B83','#926023','#65554A','#4D6527'];
export const format=v=>v==null?'—':new Intl.NumberFormat(en?'en':'de',{maximumSignificantDigits:5}).format(v);
const svg=(tag,attrs,text)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text)e.textContent=text;return e};
export function chart(root,{build,metrics,names,describe,controls=[],warning,onInspect,initialDay=30}){
  const horizon=select([30,90,365].map(n=>[n,String(n)])),metric=select(metrics.map(m=>[m.id,m.label]));
  const range=node('input');range.type='range';range.min='0';range.step='1';range.value=String(initialDay);
  const tools=node('div'),legend=node('div'),out=node('div'),note=node('p',warning),hint=node('p',t('Kurve berühren oder anklicken, um den Inspektionstag zu setzen.','Click or tap the curve to set the inspection day.'));
  const plot=svg('svg',{viewBox:'0 0 640 220',class:'forecast',role:'img',style:'cursor:crosshair;font-variant-numeric:tabular-nums'});tools.className=legend.className='tools';out.setAttribute('aria-live','polite');
  let report,active=new Set(),first=true,overlay,preview;
  const saved=node('span');saved.setAttribute('role','status');
  const download=button(t('Szenarien exportieren','Export scenarios'),()=>{const unit=metrics.find(m=>m.id===metric.value).unit;const url=URL.createObjectURL(new Blob([payload(report,metric.value,active,+range.value,unit)],{type:'application/json'}));const a=link('JSON',url);a.download=`riski-${report.domain}-scenarios.json`;a.click();saved.textContent=t('Download angefordert.','Download requested.');setTimeout(()=>URL.revokeObjectURL(url),2000)});
  tools.append(...controls,field(t('Horizont (Tage)','Horizon (days)'),horizon),field(t('Messgröße','Metric'),metric),field(t('Tag prüfen','Inspect day'),range),download,saved);
  root.replaceChildren(node('h2',t('Szenarioprojektion','Scenario projection')),note,tools,legend,plot,out,hint);
  function dayAt(e){const matrix=plot.getScreenCTM();if(!matrix)return null;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());if(p.x<84||p.x>612||p.y<20||p.y>176)return null;return Math.round((p.x-84)*report.horizon/528)}
  plot.onpointermove=e=>preview(dayAt(e));plot.onpointerleave=()=>preview(null);plot.onclick=e=>{const day=dayAt(e);if(day!==null){range.value=String(day);draw()}};
  function draw(){
    const m=metrics.find(x=>x.id===metric.value),day=+range.value,n=report.horizon,visible=report.scenarios.filter(s=>active.has(s.id));
    const vals=visible.flatMap(s=>s.points.map(p=>p.values[m.id])).filter(Number.isFinite),min=Math.min(0,...vals,m.threshold??0),upper=Math.max(0,...vals,m.threshold??0),max=upper+(upper-min)*.05||1;
    const x=i=>84+528*i/n,y=v=>174-145*(v-min)/(max-min);
    plot.replaceChildren();plot.setAttribute('aria-label',`${m.label} (${m.unit}) / ${t('Tage','days')}`);
    for(const v of [min,(min+max)/2,max])plot.append(svg('line',{x1:84,x2:612,y1:y(v),y2:y(v),stroke:'var(--b)'}),svg('text',{x:78,y:y(v)+4,'text-anchor':'end'},format(v)));
    plot.append(svg('text',{x:84,y:17},m.unit),svg('text',{x:84,y:201},'0'),svg('text',{x:612,y:201,'text-anchor':'end'},`${n} ${t('Tage','days')}`));
    if(m.threshold!=null){const h=y(m.threshold);plot.append(svg('path',{d:`M84 ${h}H613`,stroke:'#A93220','stroke-dasharray':'4 4'}),svg('text',{x:88,y:h-3},`${t('Schwelle','Threshold')}: ${m.threshold} ${m.unit}`))}
    for(const s of visible){let line='',gap=true;const color=palette[report.scenarios.indexOf(s)%palette.length];for(const p of s.points){const v=p.values[m.id];if(!Number.isFinite(v)){gap=true;continue}line+=`${gap?'M':'L'}${x(p.day)} ${y(v)} `;gap=false}plot.append(svg('path',{d:line,fill:'none',stroke:color,'stroke-width':2}));const v=s.points[day].values[m.id];if(Number.isFinite(v))plot.append(svg('circle',{cx:x(day),cy:y(v),r:3,fill:color}))}
    plot.append(svg('line',{x1:x(day),x2:x(day),y1:24,y2:174,stroke:'var(--m)','stroke-dasharray':'2 4'}));overlay=svg('g',{'pointer-events':'none'});plot.append(overlay);
    let last;preview=i=>{if(i===last)return;last=i;overlay.replaceChildren();if(i===null)return;const bx=x(i)>330?x(i)-235:x(i)+6,height=21*(visible.length+1);overlay.append(svg('line',{x1:x(i),x2:x(i),y1:24,y2:174,stroke:'var(--m)'}),svg('rect',{x:bx,y:2,width:230,height,fill:'var(--e)',stroke:'var(--b)'}),svg('text',{x:bx+7,y:17},`${t('Tag','Day')} ${i}`));visible.forEach((s,j)=>overlay.append(svg('text',{x:bx+7,y:37+j*20,'font-size':12},`${names[s.id]}: ${format(s.points[i].values[m.id])} ${m.unit}`)))};
    const base=report.scenarios.find(s=>s.id==='baseline')?.points[day].values[m.id];out.replaceChildren(node('strong',`${m.label} · ${t('Tag','Day')} ${day} (${m.unit})`));for(const s of visible){const v=s.points[day].values[m.id];out.append(node('p',`${names[s.id]}: ${format(v)} ${m.unit} · Δ ${names.baseline}: ${v==null||base==null?'—':format(v-base)}${s.points[day].values.everBlocked?t(' · gesperrt',' · blocked'):''}`))}if(!vals.length)out.append(node('p',t('Keine berechenbare Kurve ausgewählt.','No estimable curve selected.')));onInspect?.(report,day);
  }
  function refresh(){report=build(+horizon.value);report.metrics=metrics.map(m=>({...m}));range.max=horizon.value;range.value=String(Math.min(+range.value,+horizon.value));if(first){active=new Set(report.scenarios.map(s=>s.id));first=false}
    legend.replaceChildren(...report.scenarios.map((s,i)=>{const b=button(names[s.id],()=>{active.has(s.id)?active.delete(s.id):active.add(s.id);b.setAttribute('aria-pressed',String(active.has(s.id)));draw()});b.setAttribute('style',`border-bottom:4px solid ${palette[i%palette.length]}`);b.setAttribute('aria-pressed',String(active.has(s.id)));return b}));note.textContent=warning+' '+report.scenarios.map(s=>`${names[s.id]}: ${describe(s)}`).join(' · ');draw()}
  horizon.onchange=refresh;metric.onchange=range.oninput=draw;refresh();return refresh;
}
