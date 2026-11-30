import {t,en,num,node,button,field,select,shell} from '../platform/ui.mjs';
import {basis} from './model.mjs';
import {scenarios,operating} from './operations.mjs';
import {assets,selectionIds,condition,selectedPoint} from './equipment.mjs';
import {diagram} from './scene.mjs';
import {mountOutlook} from './outlook.mjs';
import {overview,analysis,comparison} from './workbench.mjs';

const $=id=>document.getElementById(id);
const names={base:t('Referenz','Baseline'),clean:t('Reinigung','Cleaning'),overhaul:t('Überholung','Overhaul'),speed:t('Drehzahl anpassen','Adjust speed'),retrofit:'Retrofit',replace:t('Ersatz','Replacement')};
const sn=[t('Normalbetrieb','Normal'),t('Pumpenverschleiß','Main pump wear'),t('Pumpenausfall','Main pump failure'),t('Reserve explizit in Betrieb','Standby explicitly running'),t('Tauscher verschmutzt','Exchanger fouling')];
const labels={running:t('In Betrieb','Running'),idle:t('Stillstand','Stopped'),standby:t('Reserve unbestätigt','Standby unconfirmed'),maintenance:t('In Wartung','Under maintenance'),failed:t('Ausgefallen','Failed'),degraded:t('Degradiert','Degraded')};
const gates={flow:t('Durchfluss','Flow'),capacity:t('Kühlkapazität','Capacity'),availability:t('Verfügbarkeit','Availability'),proof:t('Safety-Nachweis','Safety evidence'),maintenance:t('Wartungsfenster','Maintenance window')};
const gn={thermal:t('Wärmekreis','Thermal loop'),pumps:t('Pumpengruppe','Pump train'),sensors:t('Messkette','Instruments')};
const tabs=[t('Übersicht','Overview'),t('Anlage','Plant'),t('Analyse','Analysis'),t('Szenarien','Scenarios')];
const s={scenario:'normal',month:0,load:1,proof:'unknown'};
let action='base',selected='HX-101',tab=0,point,refresh,pidOpen=false;
function box(parent,title){const b=node('section');b.className='panel';b.append(node('h2',title));parent.append(b);return b}
const v=(x,u)=>x==null?'—':num(x)+' '+u;
function table(parent,cols,rows){const wrap=node('div'),tbl=node('table');wrap.className='scroll';for(const [i,row] of [cols,...rows].entries()){
  const tr=node('tr');for(const x of row)tr.append(node(i?'td':'th',String(x)));tbl.append(tr)}wrap.append(tbl);parent.append(wrap)}
function control(label,items,val,set){const e=select(items);e.value=String(val);e.onchange=()=>{set(e.value);refresh()};$('settings').append(field(label,e));return e}
function disclosure(parent,title,open=false){const e=node('details');e.open=open;e.append(node('summary',title));parent.append(e);return e}
function go(i){tab=i;draw();$('tabs').children[i].focus()}
function reading(id,r){return ({
  'R-101':v(r.vessel*100,'%'),'P-101':v(r.main*100,'%'),'HX-101':v(r.hx*100,'%'),
  'P-102':r.standby&&r.running?t('In Betrieb','Running'):t('Startnachweis fehlt','No start evidence'),
  'TT-101':v(r.outlet,'°C'),'PT-101':v(r.head,'kPa Δp'),'FT-101':v(r.flow,'m³/h'),'L-101':v(r.flow,'m³/h'),'XV-101':t('Offen angenommen','Assumed open')
})[id]}
function assetDetails(parent,r){
  for(const id of selectionIds(selected)){const a=assets.find(x=>x.id===id);
    parent.append(node('h3',`${id} · ${en?a.en:a.de}`),node('p',labels[condition(id,r,s.scenario,action,r.maintenanceWindow)]+' · '+reading(id,r)));
    if(r.maintenanceWindow)parent.append(node('small',t('Stillstand. Zustandsindizes sind Modellwerte nach dem Eingriff.','Offline. Condition indices are modelled post-intervention values.')));
    if(id==='HX-101')table(disclosure(parent,t('Thermische Detailwerte','Thermal details')),[t('Kenngröße','Quantity'),t('Demowert','Demo value')],[
      [t('Indexverlust / Fouling-Proxy','Index loss / fouling proxy'),v(100*(1-r.hx),'%')],[gates.capacity,v(r.cooling,'kW')],
      [t('Bedarf / Kühlreserve','Duty / cooling margin'),`${v(r.duty,'kW')} / ${v(r.cooling-r.duty,'kW')}`],
      [t('Kühlmittel ein / aus','Coolant in / out'),`${v(basis.inlet,'°C')} / ${v(r.outlet,'°C')}`],
      [t('Lokaler Druckverlust','Local pressure drop'),t('Nicht modelliert','Not modelled')] ]);
    if(['P-101','P-102'].includes(id)){
      const active=r.running&&(id==='P-102'?r.standby:!r.standby);
      table(disclosure(parent,t('Hydraulische Detailwerte','Hydraulic details')),[t('Betriebspunkt','Operating point'),t('Demowert','Demo value')],[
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
  function choose(id,mode){selected=id;pidOpen=true;draw();document.getElementById(mode+'-'+id)?.focus()}
  scene.append(diagram('plant',selected,r,s,action,t,choose));
  for(const [k,label] of Object.entries(gn)){const b=button(label,()=>choose(k,'group'));b.id='group-'+k;b.setAttribute('aria-pressed',String(selected===k));scene.append(b)}
  const pid=disclosure(scene,t('Rohrleitungs- und Instrumentenschema (P&ID)','Piping and instrumentation diagram (P&ID)'),pidOpen);
  pid.ontoggle=()=>{if(pid.isConnected)pidOpen=pid.open};
  pid.append(diagram('pid',selected,r,s,action,t,choose));
  assetDetails(detail,r);
}
function draw(){
  const host=$('view');host.replaceChildren();
  $('tabs').replaceChildren(...tabs.map((name,i)=>{const b=button(name,()=>{go(i)});b.setAttribute('aria-pressed',String(tab===i));return b}));
  $('plant-outlook').hidden=tab!==3;
  const top=box(host,tabs[tab]),p=point.values,day=point.day;
  if(p.month==null){top.append(node('p',t('Außerhalb des Modellbereichs. Inspektionstag oder Anfangsalter reduzieren.','Outside the model range. Reduce inspection day or starting age.')));return}
  const op={...s,month:p.month},r=selectedPoint(operating(op,action),p),gate=r.blocked.map(k=>gates[k]).join(', ')||t('Nur im Demoprüffall zulässig','Eligible in demo fixture only');
  function openAsset(id,mode){selected=id;pidOpen=true;tab=1;draw();document.getElementById(mode+'-'+id)?.focus()}
  const context={r,op,s,action,selected,gates,names,labels,point,p,day,sn,gate,detail:disclosure,table,reading,openAsset};
  if(tab===0)overview(top,context);
  if(tab===1){top.append(node('p',`${t('Tag','Day')} ${day} · ${sn[scenarios.indexOf(s.scenario)]} · ${gate}`));twin(top,r)}
  if(tab===2)analysis(top,context);
  if(tab===3)comparison(top,context);
  if(p.everBlocked&&!r.blocked.length)top.append(node('p',t('Frühere Sperre im Projektionsverlauf.','Earlier constraint violation in this trajectory.')));

}
shell();
control(t('Betriebsfall','Scenario'),scenarios.map((v,i)=>[v,sn[i]]),s.scenario,v=>s.scenario=v);
control(t('Anfangsmonat','Starting month'),[0,6,12,18,24].map(v=>[v,v]),0,v=>s.month=+v);
control(t('Last','Load'),[.8,1,1.2].map(v=>[v,v*100+' %']),1,v=>s.load=+v);
control(t('Safety-Testfall','Safety fixture'),[['unknown',t('Unbekannt','Unknown')],['failed',t('Nicht bestanden','Failed')],['demo-pass',t('Synthetisch bestanden','Synthetic pass')]],s.proof,v=>s.proof=v);
const actionControl=control(t('Maßnahme','Intervention'),Object.entries(names),action,v=>action=v);
$('notice').textContent=t('Synthetischer Kühlkreislauf. Keine Messdaten, Betriebsanweisung, Sicherheitsfreigabe oder validierte Ausfallprognose.','Synthetic cooling loop. No measurements, operating guidance, safety clearance or validated prediction.');
refresh=mountOutlook($('plant-outlook'),()=>({startMonth:s.month,load:s.load,proof:s.proof,current:{scenario:s.scenario,action}}),p=>{point=p;draw()});
