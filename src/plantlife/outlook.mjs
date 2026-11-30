import {field,select,t} from '../platform/ui.mjs';
import {chart} from '../prediction/chart.mjs';
import {plantProjection} from './projection.mjs';
const names={current:t('Ausgewählter Anlagenfall','Selected plant case'),baseline:t('Normalbetrieb','Normal'),improvement:t('Reduzierte Last','Lower load'),degradation:t('Verschleiß','Degradation'),failure:t('Pumpenausfall','Pump failure'),standby:t('Reserve aktiv','Standby transfer'),preventive:t('Reinigung','Preventive cleaning'),replacement:t('Ersatz','Replacement'),optimization:t('Drehzahl','Operating point')};
const metrics=[
 ['health',t('Niedrigster Asset-Index','Minimum health'),'% ',40],['pump',t('Hauptpumpenzustand','Main pump health'),'%',40],
 ['fouling',t('Indexverlust Tauscher','Exchanger index loss'),'%',60],['capacity',t('Kühlkapazität','Cooling capacity'),'kW'],
 ['energy',t('Betriebsenergie kumuliert','Cumulative energy'),'kWh'],['availability',t('Betriebszeitanteil','Operating availability'),'%'],
 ['life',t('Zeit bis Zustandsschwelle','Time to condition threshold'),t('Monate','months'),0],
 ['maintenance',t('Zustandsschwelle erreicht','Condition threshold reached'),'0/1',1],['co2',t('Emissionen kumuliert','Cumulative emissions'),'kg CO₂e']
].map(([id,label,unit,threshold])=>({id,label,unit,threshold}));
export function mountOutlook(root,inputs,inspect){
const event=select([7,15,30,90].map(n=>[n,String(n)]));event.value='15';
const refresh=chart(root,{
  build:h=>plantProjection(h,{...inputs(),eventDay:+event.value}),metrics,names,initialDay:0,
  onInspect:(report,day)=>inspect(report.scenarios.find(s=>s.id==='current').points[day]),
  controls:[field(t('Ereignistag der Vergleichsfälle','Comparison event day'),event)],
  warning:t('Deterministische Demowerte. Der Inspektionstag steuert Anlage und P&ID. Jenseits des Modellmonats 24 keine Prognose.','Deterministic demo. The inspection day controls both plant and P&ID. No projection beyond model month 24.'),
  describe:({assumptions:a})=>`${a.load*100}% · ${a.action!=='base'?`${a.action} @ 0`:a.event==='normal'?'—':`${a.event} @ ${a.eventDay}`}`
});
event.onchange=refresh;return refresh;
}
