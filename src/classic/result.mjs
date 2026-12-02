import {keys} from '../mobility/model.mjs';
export function paintResult(report,{txt,fmt,node}){
 const $=id=>document.getElementById(id),end=report.endpoints?.death,v=end?.coveredValue;
 $('value').textContent=v==null?'—':fmt(v*1e6);
 $('current').textContent=end?.status==='partial'?txt('Nur bewerteter Anteil – Gesamtwert unbekannt.','Assessed portion only — total unknown.'):end?.status==='estimated'?txt('Modellierte Todeswahrscheinlichkeit · Forschungswert','Modelled fatality probability · research estimate'):report.state==='empty'?txt('Keine Exposition.','No exposure.'):report.state==='invalid'?txt('Ungültige Eingabe – keine Bewertung.','Invalid input — no assessment.'):txt('Nicht berechenbar – fehlende kompatible Evidenz.','Not estimable — compatible evidence missing.');
 const dot=$('dot');dot.hidden=end?.status!=='estimated';if(!dot.hidden)dot.style.left=Math.min(100,Math.max(0,(Math.log10(Math.max(.01,v*1e6))+2)/8*100))+'%';
 const names=[txt('Unfall mit Personenschaden','Injury crash'),txt('Leichte Verletzung','Minor injury'),txt('Schwere Verletzung','Serious injury'),txt('Tod','Fatality')];
 ($('outcomes')??$('endpoints')).replaceChildren(...keys.map((k,i)=>{const e=report.endpoints?.[k],box=node('div');box.className='endpoint';box.append(node('span',names[i]),node('strong',e?.coveredValue==null?'—':fmt(e.coveredValue*100)+' %'),node('small',e?.status==='partial'?txt('Teilwert','Partial'):e?.status==='estimated'?txt('Modell','Model'):txt('Nicht berechenbar','Not estimable')));return box}));
}
