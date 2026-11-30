import {node,t,en,button,num,link} from '../platform/ui.mjs';
import {metric} from '../platform/metrics.mjs';
import {basis,actions} from './model.mjs';
import {assets,condition} from './equipment.mjs';
import {options,operating,scenarios} from './operations.mjs';
import {diagram} from './scene.mjs';
import {processStatus} from './status.mjs';
export function overview(top,{r,op,action,gate,p,day,labels,openAsset}){
  const normal=operating({...op,scenario:'normal'},'base');
  const strip=node('div');strip.className='metric-strip';
  strip.append(metric(t('Kühlreserve','Cooling margin'),r.cooling-r.duty,'kW',t('Modellkapazität abzüglich Wärmelast','Model capacity less heat duty'),normal.cooling-normal.duty),
    metric(t('Kühlmittelumlauf','Coolant circulation'),r.flow,'m³/h',t('Förderstrom im aktiven Strang','Delivery in the active branch'),normal.flow),
    metric(t('Verfügbarkeit bis heute','Availability to date'),p.availability,'%',t('Betriebszeit / geplante Stunden','Uptime / scheduled hours')));
  const head=node('h3',processStatus(r,t));
  top.append(head,node('p',`${t('Inspektionstag','Inspection day')} ${day} · ${gate}`),strip);
  const grid=node('div');grid.className='brief-layout';top.append(grid);
  grid.append(diagram('plant','',r,op,action,t,openAsset));
  const notes=node('div');notes.append(node('h3',t('Betriebliche Befunde','Operating findings')));
  const flags=assets.map(a=>[a,condition(a.id,r,op.scenario,action,r.maintenanceWindow)])
    .filter(([,state])=>['maintenance','degraded','failed'].includes(state));
  for(const [a,state] of flags)notes.append(button(`${a.id} · ${labels[state]} →`,()=>openAsset(a.id,'plant')));
  if(!flags.length)notes.append(node('p',t('Kein Asset im modellierten Warn-, Ausfall- oder Wartungszustand.','No equipment flagged for degradation, failure or maintenance.')));
  notes.append(node('p',r.standby&&r.running?t('Die Reserve übernimmt den Förderstrom.','The standby branch carries the flow.'):t('Ein automatischer Reserveanlauf ist nicht nachgewiesen.','Automatic standby start is not established.')),
    node('small',t('Δ: Normalbetrieb ohne Eingriff bei gleichem Modellalter und gleicher Last. Kein historischer Messwert.','Δ: normal operation without intervention at the same age and load. Not a historical measurement.')));
  grid.append(notes);
}
export function analysis(top,{r,op,s,action,selected,gates,labels,reading,sn,detail,table,openAsset}){
  const normal=operating({...op,scenario:'normal'},'base');
  const strip=node('div');strip.className='metric-strip';
  strip.append(metric(t('Thermische Kapazität','Cooling capacity'),r.cooling,'kW',t('Wasser-/Tauschermodell','Water-side exchanger model'),normal.cooling),
    metric(t('Antriebsleistung','Drive power'),r.power,'kW',t('Hydraulischer Betriebspunkt','Hydraulic operating point'),normal.power),
    metric(t('Resthorizont','Threshold horizon'),r.life,t('Monate','months'),t('Bis zum ersten Zustandsindex 0,4','Until the first condition index reaches 0.4')));
  top.append(strip);
  const list=detail(top,t('Welches Equipment ist betroffen?','Which equipment is affected?'),true);
  for(const a of assets)list.append(button(`${a.id} · ${en?a.en:a.de} · ${labels[condition(a.id,r,s.scenario,action,r.maintenanceWindow)]} · ${reading(a.id,r)}`,()=>openAsset(a.id,'plant')));
  const simulation=detail(top,t('Wie ändern sich die Betriebspunkte?','How do operating points change?'));
  simulation.append(node('p',t('Stationäre Betriebspunkte nach Eingriff. Keine transienten Reaktortemperaturen.','Steady post-intervention operating points. No transient reactor temperatures.')));
  table(simulation,[t('Betriebsfall','Case'),'m³/h','kPa Δp','°C','kW',t('Reserve / kW','Margin / kW')],scenarios.map((scenario,i)=>{
    const x=operating({...op,scenario},action);return [sn[i],num(x.flow),num(x.head),x.outlet===null?'—':num(x.outlet),num(x.power),num(x.cooling-x.duty)]}));
  const maintenance=detail(top,t('Wann wird die Zustandsschwelle erreicht?','When is the condition threshold reached?'));
  maintenance.append(node('p',t('Linearer Schwellenhorizont, keine Ausfallwahrscheinlichkeit. Eingriffsstunden: ','Linear threshold horizon, not a failure probability. Intervention hours: ')+actions.find(a=>a[0]===action)[6]));
  table(maintenance,[t('Modellmonat','Model month'),'P-101 / %','HX-101 / %',t('Restmonate','Months left')],[0,6,12,18,24].map(month=>{const x=operating({...s,month},action);return [month,num(x.main*100),num(x.hx*100),num(x.life)]}));
  const provenance=detail(top,t('Modell und Grenzen','Model and limitations'));
  table(provenance,[t('Bis zum Inspektionstag','Through inspection day'),t('Modellwert','Model value')],[
    [t('Energie · Leistung × Betriebsstunden','Energy · power × running hours'),num(r.energy)+' kWh'],
    ['CO₂e · '+t('Strom und Materialeinsatz','electricity and material'),num(r.co2)+' kg'],
    [t('Betriebszeitanteil','Operating availability'),r.available==null?'—':num(r.available)+' %']]);
  provenance.append(node('p',t('Zustandsindexverlust ist kein gemessener Wärmeverlust. Druck ist Pumpendifferenzdruck, nicht Behälterdruck. Modellwerte sind keine Betriebsfreigabe.','Condition index loss is not measured heat loss. Pressure is pump differential, not vessel pressure. Model values do not clear operation.')),
    node('pre',JSON.stringify(basis,null,2)),link(t('Basis-Demonstrator','Baseline demonstrator'),'plantlife.html'));
}
export function comparison(top,{r,op,s,action,selected,gates,names,point,table}){
  const opts=options(op);
  top.append(node('p',t('Nach dem Eingriff · nicht zulässige Betriebspunkte sind vom Pareto-Vergleich ausgeschlossen.','After intervention · infeasible operating points are excluded from Pareto comparison.')));
  table(top,[t('Maßnahme','Intervention'),t('Prüfung','Screening'),t('Restmonate','Months left'),'kWh',t('Material / kg','Material / kg'),t('Stillstand / h','Outage / h'),'kg CO₂e'],opts.map(x=>[names[x.action],x.blocked.length?x.blocked.map(k=>gates[k]).join(', '):x.front?'Pareto':'✓',num(x.life),num(x.energy),x.material,x.outage,num(x.co2)]));
  top.append(button(t('Bericht herunterladen','Download report'),()=>{const report={schema:'plantlife-facility/1',synthetic:true,selected,inputs:{...s,action},inspected:point,operating:r,assumptions:basis,postInterventionOptions:opts};
    const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const a=link('JSON',url);a.download='plantlife-facility.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}));
}
