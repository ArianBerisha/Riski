import {field,select,t} from '../platform/ui.mjs';
import {chart} from '../prediction/chart.mjs';
import {plantProjection} from './projection.mjs';
const load=select([.8,1,1.2].map(n=>[n,`${100*n}%`])),event=select([7,15,30,90].map(n=>[n,String(n)])),proof=select([['unknown',t('Unbekannt','Unknown')],['failed',t('Nicht bestanden','Failed')],['demo-pass',t('Synthetisch bestanden','Synthetic pass')]]);
load.value='1';event.value='15';
const names={baseline:t('Normalbetrieb','Normal'),improvement:t('Reduzierte Last','Lower load'),degradation:t('Verschleiß','Degradation'),failure:t('Pumpenausfall','Pump failure'),standby:t('Reserve aktiv','Standby transfer'),preventive:t('Reinigung','Preventive cleaning'),replacement:t('Ersatz','Replacement'),optimization:t('Drehzahl','Operating point')};
const metrics=[
 ['health',t('Niedrigster Asset-Index','Minimum health'),'% ',40],['pump',t('Hauptpumpenzustand','Main pump health'),'%',40],
 ['fouling',t('Indexverlust Tauscher','Exchanger index loss'),'%',60],['capacity',t('Kühlkapazität','Cooling capacity'),'kW'],
 ['energy',t('Betriebsenergie kumuliert','Cumulative energy'),'kWh'],['availability',t('Betriebszeitanteil','Operating availability'),'%'],
 ['life',t('Zeit bis Zustandsschwelle','Time to condition threshold'),t('Monate','months'),0],
 ['maintenance',t('Zustandsschwelle erreicht','Condition threshold reached'),'0/1',1],['co2',t('Emissionen kumuliert','Cumulative emissions'),'kg CO₂e']
].map(([id,label,unit,threshold])=>({id,label,unit,threshold}));
const refresh=chart(document.querySelector('#plant-outlook'),{
  build:h=>plantProjection(h,{load:+load.value,eventDay:+event.value,proof:proof.value}),metrics,names,
  controls:[field(t('Projektionslast','Projection load'),load),field(t('Ereignistag','Event day'),event),field(t('Safety-Prüffall','Safety fixture'),proof)],
  warning:t('Synthetisch, deterministisch. Eigene Annahmen für diese Projektion. Keine Konfidenzintervalle oder Freigabe.','Synthetic, deterministic. Independent projection assumptions. No confidence intervals or clearance.'),
  describe:({assumptions:a})=>`${a.load*100}% · ${a.action!=='base'?`${a.action} @ 0`:a.event==='normal'?'—':`${a.event} @ ${a.eventDay}`}`
});
load.onchange=event.onchange=proof.onchange=refresh;
