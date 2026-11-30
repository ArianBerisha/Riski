import {node,select,field,button,t,en,link} from '../platform/ui.mjs';
import {payload} from './series.mjs';
const palette=['#23231F','#267064','#A93220','#725390','#466B83','#926023','#65554A','#4D6527'];
export const format=v=>v==null?'—':new Intl.NumberFormat(en?'en':'de',{maximumSignificantDigits:5}).format(v);
const svg=(tag,attrs,text)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text)e.textContent=text;return e};
export function chart(root,{build,metrics,names,describe,controls=[],warning,onInspect,initialDay=30}){
  const horizon=select([30,90,365].map(n=>[n,String(n)])),metric=select(metrics.map(m=>[m.id,m.label]));
  const range=node('input');range.type='range';range.min='0';range.step='1';range.value=String(initialDay);
  const tools=node('div');tools.className='tools';
  const legend=node('div'),plot=svg('svg',{viewBox:'0 0 640 220',class:'forecast',role:'img'}),out=node('div'),note=node('p',warning);
  legend.className='tools';out.setAttribute('aria-live','polite');
  let report,active=new Set(),first=true;
  const download=button(t('Szenarien exportieren','Export scenarios'),()=>{
    const url=URL.createObjectURL(new Blob([payload(report,metric.value,active,+range.value,metrics.find(m=>m.id===metric.value).unit)],{type:'application/json'}));
    const a=link('JSON',url);a.download=`riski-${report.domain}-scenarios.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
  });
  tools.append(...controls,field(t('Horizont (Tage)','Horizon (days)'),horizon),field(t('Messgröße','Metric'),metric),field(t('Tag prüfen','Inspect day'),range),download);
  root.replaceChildren(node('h2',t('Szenarioprojektion','Scenario projection')),note,tools,legend,plot,out);
  function draw(){
    const m=metrics.find(x=>x.id===metric.value),day=+range.value,n=report.horizon;
    const visible=report.scenarios.filter(s=>active.has(s.id));
    const vals=visible.flatMap(s=>s.points.map(p=>p.values[m.id])).filter(Number.isFinite);
    const max=Math.max(1e-20,...vals,...(m.threshold==null?[]:[m.threshold]))*1.05;
    const x=i=>84+528*i/n,y=v=>174-145*v/max;
    plot.replaceChildren(svg('path',{d:'M84 23V174H614',fill:'none',stroke:'#5F5D56'}));
    plot.setAttribute('aria-label',`${m.label} (${m.unit}) / ${t('Tage','days')}`);
    for(const [xx,yy,text] of [[4,17,m.unit],[3,34,format(max)],[66,176,'0'],[84,199,'0'],[565,199,`${n} ${t('Tage','days')}`]])plot.append(svg('text',{x:xx,y:yy},text));
    if(m.threshold!=null){const h=y(m.threshold);plot.append(svg('path',{d:`M84 ${h}H613`,stroke:'#A93220','stroke-dasharray':'4 4'}),svg('text',{x:88,y:h-3},`${t('Schwelle','Threshold')}: ${m.threshold}`))}
    for(const s of visible){let line='',gap=true;for(const p of s.points){
      const v=p.values[m.id];if(!Number.isFinite(v)){gap=true;continue}line+=`${gap?'M':'L'}${x(p.day)} ${y(v)} `;gap=false;
    }plot.append(svg('path',{d:line,fill:'none',stroke:palette[report.scenarios.indexOf(s)%palette.length],'stroke-width':2}))}
    plot.append(svg('line',{x1:x(day),x2:x(day),y1:24,y2:174,stroke:'#777','stroke-dasharray':'2 4'}));
    const base=report.scenarios[0].points[day].values[m.id];
    out.replaceChildren(node('strong',`${m.label} · ${t('Tag','Day')} ${day} (${m.unit})`));
    for(const s of visible){const v=s.points[day].values[m.id],p=s.points[day].values;
      out.append(node('p',`${names[s.id]}: ${format(v)} · Δ ${names.baseline}: ${v==null||base==null?'—':format(v-base)}${p.everBlocked?t(' · gesperrt',' · blocked'):''}`))}
    if(!vals.length)out.append(node('p',t('Keine berechenbare Kurve ausgewählt.','No estimable curve selected.')));
    onInspect?.(report,day);
  }
  function refresh(){
    report=build(+horizon.value);report.metrics=metrics.map(m=>({...m}));range.max=horizon.value;range.value=String(Math.min(+range.value,+horizon.value));
    if(first){active=new Set(report.scenarios.map(s=>s.id));first=false}
    legend.replaceChildren(...report.scenarios.map((s,i)=>{const b=button(names[s.id],()=>{active.has(s.id)?active.delete(s.id):active.add(s.id);b.setAttribute('aria-pressed',String(active.has(s.id)));draw()});
      b.setAttribute('style',`border-bottom:4px solid ${palette[i%palette.length]}`);b.setAttribute('aria-pressed',String(active.has(s.id)));return b}));
    note.textContent=warning+' '+report.scenarios.map(s=>`${names[s.id]}: ${describe(s)}`).join(' · ');
    draw();
  }
  horizon.onchange=refresh;metric.onchange=range.oninput=draw;refresh();return refresh;
}
