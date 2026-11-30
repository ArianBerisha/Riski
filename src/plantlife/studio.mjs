import {shell,t,num,node,field,button,select,link} from '../platform/ui.mjs';
import {basis} from './model.mjs';
import {scenarios,operating,options} from './operations.mjs';
shell();
const s={scenario:'normal',month:0,load:1,proof:'unknown'};
let action='base',asset='HX',tab=0;
const views=[t('Anlagenübersicht','Plant Overview'),'Digital Twin',t('Asset-Zustand','Asset Health'),t('Wartungsausblick','Predictive Maintenance'),t('Simulation','Simulation'),t('Optimierung','Optimization'),t('Berichte','Reports')];
const scenarioNames=[t('Normalbetrieb','Normal operation'),t('Hauptpumpe degradiert','Degraded main pump'),t('Hauptpumpe ausgefallen','Main pump failed'),t('Reserve explizit in Betrieb','Standby explicitly running'),t('Tauscher verschmutzt','Fouled exchanger')];
const names={base:t('Referenz','Baseline'),clean:t('Reinigung','Cleaning'),overhaul:t('Überholung','Overhaul'),speed:t('Drehzahl anpassen','Adjust speed'),retrofit:'Retrofit',replace:t('Ersatz','Replacement')};
const gates={proof:t('Safety-Nachweis','Safety evidence'),flow:t('Durchfluss','Flow'),capacity:t('Kapazität','Capacity'),availability:t('Verfügbarkeit','Availability')};
const members={V:[65,120,t('Behälter','Vessel'),'vessel'],P:[215,62,t('Hauptpumpe','Main pump'),'main'],S:[215,180,t('Reservepumpe','Standby pump'),'standby'],HX:[460,120,t('Wärmetauscher','Heat exchanger'),'hx'],XV:[345,120,t('Ventil','Valve')],L:[275,230,t('Rücklauf','Return pipe')],TT:[470,200,t('Temperatur','Temperature')],PT:[310,60,t('Druck','Pressure')],FT:[330,180,t('Durchfluss','Flow')]};
const groups={thermal:['V','HX','L'],pumps:['P','S','XV'],sensors:['TT','PT','FT']};
const groupNames={thermal:t('Wärmekreis','Thermal loop'),pumps:t('Pumpengruppe','Pump train'),sensors:t('Messkette','Instruments')};
const $=id=>document.getElementById(id);
function ctrl(label,items,val,set){const el=select(items);el.value=val;el.onchange=()=>{set(el.value);draw()};$('settings').append(field(label,el));}
ctrl(t('Betriebsfall','Scenario'),scenarios.map((v,i)=>[v,scenarioNames[i]]),s.scenario,v=>s.scenario=v);
ctrl(t('Monat','Month'),[0,6,12,18,24].map(v=>[v,v]),0,v=>s.month=+v);
ctrl(t('Last','Load'),[.8,1,1.2].map(v=>[v,v*100+' %']),1,v=>s.load=+v);
ctrl(t('Safety-Testfall','Safety fixture'),[['unknown',t('Unbekannt','Unknown')],['failed',t('Nicht bestanden','Failed')],['demo-pass',t('Synthetisch bestanden','Synthetic pass')]],s.proof,v=>s.proof=v);
ctrl(t('Maßnahme','Intervention'),Object.entries(names),action,v=>action=v);
$('notice').textContent=t('Synthetische Demonstration · keine Betriebsanweisung, Sicherheitsfreigabe oder validierte Ausfallprognose.','Synthetic demonstration · not operating guidance, safety clearance or a validated failure prediction.');
function panel(parent,title){const p=node('section');p.className='panel';p.append(node('h2',title));parent.append(p);return p}
function table(parent,cols,rows){const wrap=node('div');wrap.className='scroll';const tbl=node('table'),h=node('tr');cols.forEach(c=>h.append(node('th',c)));tbl.append(h);for(const cells of rows){const tr=node('tr');cells.forEach(c=>tr.append(node('td',c)));tbl.append(tr)}wrap.append(tbl);parent.append(wrap)}
const value=(n,unit)=>n===null?'—':num(n)+' '+unit;
function state(id,r){return ({V:value(r.vessel*100,'%'),HX:value(r.hx*100,'%'),P:value(r.main*100,'%'),S:r.standby?t('In Betrieb','Running'):t('Bereitschaft unbestätigt','Readiness unconfirmed'),TT:value(r.outlet,'°C'),PT:value(r.head,'kPa Δp'),FT:value(r.flow,'m³/h'),L:value(r.flow,'m³/h'),XV:t('Offen angenommen','Assumed open')})[id]}
function twin(box,r){
  const grid=node('div');grid.className='grid';box.append(grid);const map=panel(grid,'PFD / CL-01'),detail=panel(grid,t('Asset-Analyse','Asset analysis'));
  const svg=(tag,attrs)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e};
  const fig=svg('svg',{viewBox:'0 0 550 260','aria-label':'Reactor Cooling Loop',class:'map'});
  const pipe=(d,on)=>fig.append(svg('path',{d,fill:'none',stroke:on?'#08756c':'#899b9d','stroke-width':5,'stroke-dasharray':on?'none':'6 4'}));
  pipe('M65 120 V62 H310 V120 H460 V230 H65 V120',r.running&&!r.standby);
  pipe('M65 120 V180 H330 V120 H460',r.standby);
  pipe('M345 120 H460 V230 H65 V120',r.running);
  for(const [id,[x,y,label]] of Object.entries(members)){
    const g=svg('a',{href:'#twin','aria-label':id+' '+label});g.onclick=e=>{e.preventDefault();asset=id;draw();document.getElementById('tag-'+id)?.focus()};g.id='tag-'+id;
    const color=(id===asset||groups[asset]?.includes(id))?'#ffe5ae':id==='P'&&r.main===0?'#f4b0a1':id==='S'&&!r.standby?'#ccd7d7':id==='HX'&&s.scenario==='fouled'?'#d8bd92':'#e3f3ec';
    const shape=id==='P'||id==='S'?svg('circle',{cx:x,cy:y,r:18}):id==='XV'?svg('path',{d:`M${x-18} ${y-12} l36 24 v-24 l-36 24z`}):svg('rect',{x:x-22,y:y-14,width:44,height:28,rx:id==='V'?12:4});
    shape.setAttribute('fill',color);shape.setAttribute('stroke','#18444a');g.append(shape);const text=svg('text',{x,y:y+5,'text-anchor':'middle'});text.textContent=id;g.append(text);fig.append(g);
  }map.append(fig);
  for(const [k,label] of Object.entries(groupNames))map.append(button(label,()=>{asset=k;draw()}));
  const mechanism={P:t('Verschleiß: Überholung und Ersatz vergleichen.','Wear: compare overhaul and replacement.'),S:t('Bereitschaft ist kein erfolgreicher Start.','Readiness is not a successful start.'),HX:t('Belagbildung: Referenz gegen Reinigung vergleichen.','Fouling: compare baseline and cleaning.'),V:t('Thermische Wechselbeanspruchung.','Thermal cycling.'),L:t('Ablagerungen im Rücklauf.','Return-line deposits.'),XV:t('Ventilreibung nicht separat modelliert.','Valve friction not separately modelled.')};
  for(const id of groups[asset]??[asset])detail.append(node('p',id+' · '+members[id][2]+' · '+state(id,r)),node('small',mechanism[id]??t('Synthetischer Messpunkt; Drift nicht kalibriert.','Synthetic instrument; drift not calibrated.')));
  detail.append(node('p',`${num(r.flow)} m³/h · ${num(r.power)} kW · ${value(r.efficiency,'m³/kWh')}`));
}
function draw(){
  const r=operating(s,action),box=$('view');box.replaceChildren();$('tabs').replaceChildren(...views.map((v,i)=>{const b=button(v,()=>{tab=i;draw();$('tabs').children[i].focus()});b.setAttribute('aria-pressed',String(i===tab));return b}));
  const top=panel(box,views[tab]),gate=r.blocked.length?t('Gesperrt: ','Blocked: ')+r.blocked.map(k=>gates[k]).join(', '):t('Nur im Demo-Prüffall zulässig','Eligible in synthetic fixture only');
  if(tab===0){top.append(node('p',scenarioNames[scenarios.indexOf(s.scenario)]+' · '+names[action]),node('p',gate));
    table(top,[t('Kenngröße','Metric'),t('Demowert','Demo value')],[[gates.capacity,value(r.cooling,'kW')],[gates.flow,value(r.flow,'m³/h')],[gates.availability,value(r.available,'%')],[t('Resthorizont','Threshold horizon'),value(r.life,t('Monate','months'))]]);twin(box,r)}
  if(tab===1)twin(top,r);
  if(tab===2)table(top,[t('Asset','Asset'),t('Index / Signal','Index / signal')],Object.entries(members).map(([id,a])=>[id+' · '+a[2],state(id,r)]));
  if(tab===3){top.append(node('p',t('Lineare synthetische Trends, keine Ausfallwahrscheinlichkeit. Zeit bis Index 0,4 beim ersten modellierten aktiven Bauteil.','Linear synthetic trends, not failure probabilities. Horizon to index 0.4 at the first modelled active component.')));
    table(top,[t('Prognosemonat','Forecast month'),'P / %','HX / %',t('Restmonate','Months left')],[0,6,12,18,24].map(month=>{const x=operating({...s,month},action);return [month,num(x.main*100),num(x.hx*100),num(x.life)]}));
    top.append(node('p',!r.running?t('Kein Durchfluss: keine belastbare Betriebsprognose.','No flow: no supported operating forecast.'):r.hx<r.main?t('Demo-Hinweis: Belagbildung und Reinigung vergleichen.','Demo prompt: compare fouling and cleaning.'):t('Demo-Hinweis: Pumpenverschleiß und Überholung vergleichen.','Demo prompt: compare pump wear and overhaul.')))}
  if(tab===4){top.append(node('p',t('Stationäre Wasserbilanz. Ohne Durchfluss keine Austrittstemperatur. Last und Betriebsfall oben ändern.','Steady water balance. No outlet temperature without flow. Change load and scenario above.')));
    table(top,[t('Szenario','Scenario'),'m³/h','kPa Δp','°C','kW',t('Kühlreserve / kW','Cooling margin / kW')],scenarios.map((scenario,i)=>{const x=operating({...s,scenario},action);return [scenarioNames[i],num(x.flow),num(x.head),value(x.outlet,''),num(x.power),num(x.cooling-x.duty)]}))}
  if(tab===5){top.append(node('p',t('Harte Sperren vor Pareto-Vergleich. Keine Verrechnung von Sicherheit mit CO₂e.','Hard constraints before Pareto comparison. No trade of safety for CO₂e.')));
    table(top,[t('Option','Option'),t('Eignung','Feasibility'),t('Restmonate','Months left'),'kWh','kg','h','kg CO₂e'],options(s).map(x=>[names[x.action],x.blocked.length?x.blocked.map(k=>gates[k]).join(', '):x.front?'Pareto':'✓',num(x.life),num(x.energy),x.material,x.outage,num(x.co2)]))}
  if(tab===6){const report={schema:'plantlife-demo/2',synthetic:true,scenario:{...s},action,assumptions:basis,result:r,comparison:options(s)};
    top.append(node('p',gate),node('p',t('Bericht enthält Eingaben, Modellannahmen, alle Sperrgründe und den Vergleich. Keine Messdaten oder Simcenter-Anbindung.','Report includes inputs, assumptions, all blocking reasons and comparison. No measurements or Simcenter integration.')),
    button(t('Bericht herunterladen','Download report'),()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const a=link('JSON',url);a.download='riski-plantlife-demo.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}),link(t('Basis-Demonstrator und Parameter','Baseline demonstrator and parameters'),'plantlife.html'))}
}
draw();
