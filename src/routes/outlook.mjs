import {chart,format} from '../prediction/chart.mjs';
import {t,en,node,field,select,button,link} from '../platform/ui.mjs';
import {summarize,lower,mobilityProjection,highways} from './intelligence.mjs';
const km=n=>format(n)+' km', risk=v=>v==null?'—':format(v*1e6)+' µMort';
const category=k=>Object.hasOwn(highways,k)?highways[k][en?1:0]:(k&&k!=='—'?k:t('Nicht belegt','Unavailable'));
const status=k=>({estimated:t('Vollständig berechnet','Fully assessed'),partial:t('Nur Teilwert','Covered portion only'),unknown:t('Unbekannt','Unknown'),empty:t('Leer','Empty')})[k];
function table(cols,rows){const wrap=node('div'),tbl=node('table'),h=node('tr');wrap.className='scroll';for(const c of cols)h.append(node('th',c));tbl.append(h);for(const cells of rows){const tr=node('tr');for(const c of cells)tr.append(node('td',c));tbl.append(tr)}wrap.append(tbl);return wrap}
export function routeTools(root){
  if(!root)return ()=>{};
  let current,A,B,cat,signature='',weekly=7;
  const compare=node('section'),detail=node('section'),projection=node('section');
  for(const p of [compare,detail,projection])p.className='panel';root.append(detail,compare,projection);
  function comparison(){
    compare.replaceChildren(node('h2',t('Routenvergleich','Route comparison')),
      button(t('Aktuelle Route als A','Capture current as A'),()=>{if(current?.rows.length){A=structuredClone(current);comparison()}}),
      button(t('Aktuelle Route als B','Capture current as B'),()=>{if(current?.rows.length){B=structuredClone(current);comparison()}}));
    const winner=lower(A,B);
    if(A&&B)compare.append(button(t('Vergleich exportieren','Export comparison'),()=>{
      const url=URL.createObjectURL(new Blob([JSON.stringify({schema:'riski-route-comparison/1',A,B,lower:lower(A,B)},null,2)],{type:'application/json'}));
      const a=link('JSON',url);a.download='riski-route-comparison.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
    }));
    compare.append(table(['ID',t('Quelle','Source'),'vehicle-km','min',t('Bewertet','Covered'),t('Gesamtrisiko','Total risk'),t('Bewerteter Anteil','Covered risk'),t('OSM-Verteilung','OSM breakdown'),t('Modellkontext','Model context')],Object.entries({A,B}).filter(([,v])=>v).map(([k,v])=>[k,v.source,format(v.totalKm),format(v.seconds==null?null:v.seconds/60),km(v.knownKm),risk(v.total),risk(v.covered),v.groups.map(g=>category(g.highway)+': '+km(g.km)).join('; '),Object.entries(v.roadExposure).filter(([,n])=>n>0).map(([id,n])=>id+': '+km(n)).join('; ')])),
      node('p',winner?t('Niedrigeres modelliertes Risiko: ','Lower modelled risk: ')+winner:t('Kein eindeutiger Vergleich vollständiger Werte gleicher Herkunft.','No distinct comparable totals from the same source.')));
  }
  comparison();
  return ({parts,params,d,source,selected})=>{
    const key=JSON.stringify([source,parts.map(p=>[p.name,p.km,p.seconds,p.road,p.osm,p.coords?.[0],p.coords?.at(-1)]),params]);
    if(key!==signature){
      signature=key;cat=d;current=summarize(parts,params,d,source);comparison();projection.replaceChildren();
      if(parts.length){
        const frequency=select([1,3,5,7,14,21,28].map(n=>[n,String(n)]));frequency.value=String(weekly);
        const refresh=chart(projection,{build:h=>mobilityProjection(current,cat,h,weekly),metrics:[
          {id:'total',label:t('Kumuliertes Gesamtrisiko','Cumulative total risk'),unit:'µMort'},
          {id:'covered',label:t('Bewertete Exposition: Risiko','Covered exposure: risk'),unit:'µMort'},
          {id:'km',label:t('Exposition','Exposure'),unit:'vehicle-km'}],names:{baseline:t('Basis','Baseline'),improvement:t('Weniger Fahrten','Fewer trips'),adverse:t('Mehr Fahrten','More trips'),intervention:t('Gurt angelegt','Belt fastened')},
          controls:[field(t('Fahrten/Woche','Trips/week'),frequency)],describe:({assumptions:a})=>`${a.tripsPerWeek}/7 d · ${a.belt}`,
          warning:t('Konstante Raten und identische Fahrten. Keine Prognose von Verkehr, Wetter oder Unfällen.','Static rates and repeated identical trips. Not a forecast of traffic, weather or accidents.')});
        frequency.onchange=()=>{weekly=+frequency.value;refresh()};
      }
    }
    detail.replaceChildren(node('h2',t('Exposition und Beiträge','Exposure and contributions')));
    const v=current;detail.append(node('p',`${source} · ${status(v.status)} · ${km(v.knownKm)} / ${km(v.totalKm)} · ${v.coverage===null?'—':format(v.coverage*100)+'%'}`),
      table([t('Straßenklasse','Road category'),'highway','vehicle-km',t('Status','Status'),'µMort'],v.groups.map(g=>[category(g.highway),g.highway,format(g.km),status(g.status),risk(g.value)])),
      node('p',t('H = Fahrzeug-km × Unfallrate × Schwere × Faktoren; P = 1 − exp(−H), Tageswert = 1 − ∏(1 − Pᵢ). Einzelwahrscheinlichkeiten nicht addieren. OSM-Klasse allein belegt keine Innerorts-/Außerortsrate.','H = vehicle-km × crash rate × severity × modifiers; P = 1 − exp(−H), daily value = 1 − ∏(1 − Pᵢ). Do not add probabilities. Highway class alone does not establish urban/rural context.')),node('small',v.version+' · '+v.catalog+' · '+t('Forschungsstand','Research model')));
    const r=v.rows[selected];if(r)detail.append(node('h3',r.name),node('p',`${category(r.highway)} · highway=${r.highway??'—'} · ${km(r.km)} · ${format(r.seconds)} s · ${r.road} · ${risk(r.value)}`),node('code',JSON.stringify(r.metadata??{source:r.source,osm:'not available'})));
  };
}
