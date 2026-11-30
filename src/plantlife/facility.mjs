import {t,en,num,node,button,field,select,shell,link} from '../platform/ui.mjs';
import {basis,actions} from './model.mjs';
import {scenarios,operating,options} from './operations.mjs';
import {assets,groups,selectionIds,condition,selectedPoint} from './equipment.mjs';
import {diagram} from './scene.mjs';
import {mountOutlook} from './outlook.mjs';

const $=id=>document.getElementById(id);
const names={base:t('Referenz','Baseline'),clean:t('Reinigung','Cleaning'),overhaul:t('Überholung','Overhaul'),speed:t('Drehzahl anpassen','Adjust speed'),retrofit:'Retrofit',replace:t('Ersatz','Replacement')};
const sn=[t('Normalbetrieb','Normal'),t('Pumpenverschleiß','Main pump wear'),t('Pumpenausfall','Main pump failure'),t('Reserve explizit in Betrieb','Standby explicitly running'),t('Tauscher verschmutzt','Exchanger fouling')];
const labels={running:t('In Betrieb','Running'),idle:t('Stillstand','Stopped'),standby:t('Reserve unbestätigt','Standby unconfirmed'),maintenance:t('In Wartung','Under maintenance'),failed:t('Ausgefallen','Failed'),degraded:t('Degradiert','Degraded')};
const gates={flow:t('Durchfluss','Flow'),capacity:t('Kühlkapazität','Capacity'),availability:t('Verfügbarkeit','Availability'),proof:t('Safety-Nachweis','Safety evidence'),maintenance:t('Wartungsfenster','Maintenance window')};
const gn={thermal:t('Wärmekreis','Thermal loop'),pumps:t('Pumpengruppe','Pump train'),sensors:t('Messkette','Instruments')};
const tabs=[t('Anlagenübersicht','Plant Overview'),'Digital Twin',t('Asset-Zustand','Asset Health'),t('Wartungsausblick','Predictive Maintenance'),'Simulation',t('Optimierung','Optimization'),t('Berichte','Reports')];
const s={scenario:'normal',month:0,load:1,proof:'unknown'};
let action='base',selected='HX-101',tab=0,point,refresh;
function box(parent,title){const b=node('section');b.className='panel';b.append(node('h2',title));parent.append(b);return b}
const v=(x,u)=>x==null?'—':num(x)+' '+u;
function table(parent,cols,rows){const wrap=node('div'),tbl=node('table');wrap.className='scroll';for(const [i,row] of [cols,...rows].entries()){
  const tr=node('tr');for(const x of row)tr.append(node(i?'td':'th',String(x)));tbl.append(tr)}wrap.append(tbl);parent.append(wrap)}
function control(label,items,val,set){const e=select(items);e.value=String(val);e.onchange=()=>{set(e.value);refresh()};$('settings').append(field(label,e));return e}
function reading(id,r){return ({
  'R-101':v(r.vessel*100,'%'),'P-101':v(r.main*100,'%'),'HX-101':v(r.hx*100,'%'),
  'P-102':r.standby&&r.running?t('In Betrieb','Running'):t('Startnachweis fehlt','No start evidence'),
  'TT-101':v(r.outlet,'°C'),'PT-101':v(r.head,'kPa Δp'),'FT-101':v(r.flow,'m³/h'),'L-101':v(r.flow,'m³/h'),'XV-101':t('Offen angenommen','Assumed open')
})[id]}
function assetDetails(parent,r){
  for(const id of selectionIds(selected)){const a=assets.find(x=>x.id===id);
    parent.append(node('h3',`${id} · ${en?a.en:a.de}`),node('p',labels[condition(id,r,s.scenario,action,r.maintenanceWindow)]+' · '+reading(id,r)));
    if(r.maintenanceWindow)parent.append(node('small',t('Stillstand. Zustandsindizes sind Modellwerte nach dem Eingriff.','Offline. Condition indices are modelled post-intervention values.')));
    if(id==='HX-101')table(parent,[t('Kenngröße','Quantity'),t('Demowert','Demo value')],[
      [t('Indexverlust / Fouling-Proxy','Index loss / fouling proxy'),v(100*(1-r.hx),'%')],[gates.capacity,v(r.cooling,'kW')],
      [t('Bedarf / Kühlreserve','Duty / cooling margin'),`${v(r.duty,'kW')} / ${v(r.cooling-r.duty,'kW')}`],
      [t('Kühlmittel ein / aus','Coolant in / out'),`${v(basis.inlet,'°C')} / ${v(r.outlet,'°C')}`],
      [t('Lokaler Druckverlust','Local pressure drop'),t('Nicht modelliert','Not modelled')] ]);
    if(['P-101','P-102'].includes(id)){
      const active=r.running&&(id==='P-102'?r.standby:!r.standby);
      table(parent,[t('Betriebspunkt','Operating point'),t('Demowert','Demo value')],[
        [gates.flow,v(active?r.flow:0,'m³/h')],[t('Pumpendifferenzdruck','Pump differential pressure'),active?v(r.head,'kPa'):'—'],
        [t('Antriebsleistung','Drive power'),v(active?r.power:0,'kW')],[t('Spezifische Förderung','Volume per energy'),active?v(r.efficiency,'m³/kWh'):'—'],
        [t('Individuelle Verfügbarkeit','Individual availability'),t('Keine Ausfallrate','No failure rate')] ]);
    }
    if(id==='HX-101'||id==='P-101'){parent.append(node('p',id==='HX-101'?t('Beläge mindern Kapazität und Durchfluss.','Deposits reduce capacity and flow.'):t('Verschleiß reduziert die Förderleistung. Reserveanlauf ist nicht automatisch.','Wear reduces delivery. Standby activation is not automatic.')));
      for(const key of id==='HX-101'?['clean','retrofit']:['overhaul','replace','speed']){
        parent.append(button(names[key],()=>{action=key;actionControl.value=key;refresh()}))}
    }
  }
}
function twin(parent,r){
  const layout=node('div');layout.className='facility-layout';parent.append(layout);
  const scene=box(layout,t('Anlagenmodell','Plant model')),detail=box(layout,gn[selected]??selected);
  function choose(id,mode){selected=id;draw();document.getElementById(mode+'-'+id)?.focus()}
  scene.append(diagram('plant',selected,r,s,action,t,choose));
  for(const [k,label] of Object.entries(gn)){const b=button(label,()=>choose(k,'group'));b.id='group-'+k;b.setAttribute('aria-pressed',String(selected===k));scene.append(b)}
  scene.append(node('h3','P&ID'),diagram('pid',selected,r,s,action,t,choose));
  assetDetails(detail,r);
}
function draw(){
  const host=$('view');host.replaceChildren();
  $('tabs').replaceChildren(...tabs.map((name,i)=>{const b=button(name,()=>{tab=i;draw();$('tabs').children[i].focus()});b.setAttribute('aria-pressed',String(tab===i));return b}));
  const top=box(host,tabs[tab]),p=point.values,day=point.day;
  if(p.month==null){top.append(node('p',t('Außerhalb des Modellbereichs. Inspektionstag oder Anfangsalter reduzieren.','Outside the model range. Reduce inspection day or starting age.')));return}
  const op={...s,month:p.month},r=selectedPoint(operating(op,action),p),gate=r.blocked.map(k=>gates[k]).join(', ')||t('Nur im Demoprüffall zulässig','Eligible in demo fixture only');
  if(tab<=1)twin(top,r);
  top.append(node('p',`${t('Tag','Day')} ${day} · ${sn[scenarios.indexOf(s.scenario)]} · ${names[action]} · ${gate}`));
  if(p.everBlocked&&!r.blocked.length)top.append(node('p',t('Frühere Sperre im Projektionsverlauf.','Earlier constraint violation in this trajectory.')));
  if(tab<=1)table(top,[gates.capacity,gates.flow,t('Energie kum.','Energy to date'),t('Verfügbarkeit kum.','Availability to date'),'CO₂e',t('Resthorizont','Threshold horizon')],[[v(r.cooling,'kW'),v(r.flow,'m³/h'),v(p.energy,'kWh'),v(p.availability,'%'),v(p.co2,'kg'),v(r.life,t('Monate','months'))]]);
  if(tab===2)table(top,['Asset',t('Zustand','State'),t('Index / Signal','Index / signal')],assets.map(a=>[a.id+' '+(en?a.en:a.de),labels[condition(a.id,r,s.scenario,action,r.maintenanceWindow)],reading(a.id,r)]));
  if(tab===3){top.append(node('p',t('Linearer Schwellenhorizont; keine Ausfallwahrscheinlichkeit. Zeitvergleich im Diagramm.','Linear threshold horizon, not a failure probability. Compare trajectories below.')));
    table(top,[t('Restmonate','Months left'),t('Maßnahmendauer','Intervention downtime'),t('Wartungszustand','Maintenance state')],[[v(r.life,''),v(actions.find(a=>a[0]===action)[6],'h'),r.maintenanceWindow?labels.maintenance:(p.maintenance?t('Schwelle erreicht','Threshold reached'):'—')]]);
    table(top,[t('Modellmonat','Model month'),'P-101 / %','HX-101 / %',t('Restmonate','Months left')],[0,6,12,18,24].map(month=>{const x=operating({...s,month},action);return [month,num(x.main*100),num(x.hx*100),num(x.life)]}));
  }
  if(tab===4){top.append(node('p',t('Stationäre Betriebspunkte nach Eingriff; keine transienten Reaktortemperaturen.','Steady post-intervention operating points; not transient reactor temperatures.')));table(top,[t('Betriebsfall','Scenario'),'m³/h','kPa Δp','°C','kW',t('Kühlreserve / kW','Cooling margin / kW')],scenarios.map((scenario,i)=>{const x=operating({...op,scenario},action);return [sn[i],num(x.flow),num(x.head),v(x.outlet,''),num(x.power),num(x.cooling-x.duty)]}))}
  if(tab===5)table(top,[t('Option (nach Eingriff)','Option (after intervention)'),t('Prüfung','Screening'),t('Restmonate','Months left'),'kWh','kg','h','kg CO₂e'],options(op).map(x=>[names[x.action],x.blocked.length?x.blocked.map(k=>gates[k]).join(', '):x.front?'Pareto':'✓',num(x.life),num(x.energy),x.material,x.outage,num(x.co2)]));
  if(tab===6){const report={schema:'plantlife-facility/1',synthetic:true,selected,inputs:{...s,action},inspected:point,operating:r,assumptions:basis,postInterventionOptions:options(op)};
    top.append(button(t('Bericht herunterladen','Download report'),()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const a=link('JSON',u);a.download='plantlife-facility.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}),link(t('Basis-Modell und Annahmen','Baseline model and assumptions'),'plantlife.html'))}
}
shell();
control(t('Betriebsfall','Scenario'),scenarios.map((v,i)=>[v,sn[i]]),s.scenario,v=>s.scenario=v);
control(t('Anfangsmonat','Starting month'),[0,6,12,18,24].map(v=>[v,v]),0,v=>s.month=+v);
control(t('Last','Load'),[.8,1,1.2].map(v=>[v,v*100+' %']),1,v=>s.load=+v);
control(t('Safety-Testfall','Safety fixture'),[['unknown',t('Unbekannt','Unknown')],['failed',t('Nicht bestanden','Failed')],['demo-pass',t('Synthetisch bestanden','Synthetic pass')]],s.proof,v=>s.proof=v);
const actionControl=control(t('Maßnahme','Intervention'),Object.entries(names),action,v=>action=v);
$('notice').textContent=t('Synthetischer Kühlkreislauf. Keine Messdaten, Betriebsanweisung, Sicherheitsfreigabe oder validierte Ausfallprognose.','Synthetic cooling loop. No measurements, operating guidance, safety clearance or validated prediction.');
refresh=mountOutlook($('plant-outlook'),()=>({startMonth:s.month,load:s.load,proof:s.proof,current:{scenario:s.scenario,action}}),p=>{point=p;draw()});
