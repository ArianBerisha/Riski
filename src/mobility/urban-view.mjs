import {t,en,node,field,link,button,select,shell} from '../platform/ui.mjs';
import {viewport} from '../routes/viewport.mjs';
import {loadStudy,evidence,modes} from './urban-data.mjs';
import {observations,report} from './urban-analysis.mjs';

const $=id=>document.getElementById(id);
const tasks={network:t('Erkunden','Explore'),risk:t('Risikoanalyse','Risk Analysis'),infrastructure:t('Infrastrukturszenarien','Infrastructure Scenarios')};
const labels=[t('Alle Beteiligten','All modes'),t('Fahrrad','Bicycle'),t('Pkw','Car'),t('Fußverkehr','Pedestrian'),t('Kraftrad','Motorcycle'),t('Güter-Kfz','Goods vehicle')];
const urban=new URL(location.href).searchParams.get('perspective')==='urban';
const perspectives=$('perspectives');
perspectives.setAttribute('aria-label',t('Analyseperspektive','Analysis perspective'));
for(const [city,title,hash] of [[false,t('Persönliche Mobilität','Personal Mobility'),'today'],[true,t('Städtische Mobilität','Urban Mobility'),'network']]){
  const u=new URL('mobility.html',location.href);u.searchParams.set('lang',en?'en':'de');if(city)u.searchParams.set('perspective','urban');u.hash=hash;
  const a=link(title,u.href);if(city===urban)a.setAttribute('aria-current','true');perspectives.append(a);
}
$('orientation').textContent=urban?t('Straßenabschnitte anhand erfasster Unfälle untersuchen.','Investigate street segments using recorded injury crashes.'):t('Aktivitäten erfassen, Fahrten bewerten und mit gespeicherten Ergebnissen vergleichen.','Record activities, assess a journey and compare it with saved results.');
if(urban){shell();startUrban()}else{await import('./workspaces.mjs')}

function startUrban(){
  const host=$('urban-result'),controls=$('urban-controls'),status=$('notice'),nav=$('tabs'),tabLinks=new Map();
  $('urban').hidden=false;nav.setAttribute('aria-label',t('Städtische Analysen','Urban workspaces'));
  for(const [id,title] of Object.entries(tasks)){const a=link(title,'#'+id);tabLinks.set(id,a);nav.append(a)}
  const load=button(t('Berliner Straßendaten laden','Load Berlin street data'),()=>get());
  const upload=node('input');upload.type='file';upload.multiple=true;upload.accept='.json,.geojson';
  const source=node('details'),credits=node('p');
  credits.append(link('Unfallatlas 2018 · Statistische Ämter des Bundes und der Länder',evidence.atlas),' (',link('dl-de/by-2-0',evidence.licence),')',node('br'),'Land Berlin / Detailnetz · ',link('Tagesspiegel Unfallatlas 2018',evidence.source),' (',link('ODC-By 1.0',evidence.terms),')');
  source.append(node('summary',t('Quellen und lokale Dateien','Sources and local files')),node('p',t('13.652 Unfälle mit Personenschaden in der Berliner Jahresauswertung. Abschnittszuordnung: Tagesspiegel. Das Teilnetz ist keine vollständige Straßenkarte.','13,652 injury crashes in the Berlin annual analysis. Tagesspiegel assigned observations to segments. This subset is not a complete street network.')),credits,link(t('Radzählstellen: Querschnittszählungen, keine Fahrrad-km','Cycle counters: crossings, not bicycle-km'),evidence.counts),field(t('Beide unveränderten Pilotdateien öffnen','Open both original pilot files'),upload));
  const area=select([]),mode=select(modes.map((k,i)=>[k,labels[i]])),segment=select([]),inputs=node('div');inputs.className='study-fields';inputs.hidden=true;
  inputs.append(field(t('Ortsteil','Locality'),area),field(t('Verkehrsbeteiligung','Involvement'),mode),field(t('Straßenabschnitt','Street segment'),segment));
  controls.append(node('h2','Berlin 2018'),node('p',t('Unfallatlas und Berliner Detailnetz. Historischer Jahresbestand.','Accident Atlas and Berlin Detailnetz. Historical annual edition.')),load,inputs,source);
  let data,roads=[],ticket=0,focused=false,assumptions={},layers={points:true,marked:true};
  upload.onchange=()=>{const f=Array.from(upload.files);if(f.length)get(f);upload.value=''};
  async function get(files){
    const n=++ticket;load.disabled=true;status.textContent=t('Pilotdaten werden geprüft …','Checking the pilot files …');
    try{const result=await loadStudy(files);if(n!==ticket)return;data=result;area.replaceChildren();for(const name of [...new Set(data.roads.map(r=>r.area))].sort())area.add(new Option(name,name));if(data.roads.some(r=>r.area==='Mitte'))area.value='Mitte';inputs.hidden=false;load.hidden=true;chooseArea();status.textContent=t('Dateiversion geprüft. Nicht zugeordnete Beobachtungen: ','File revision verified. Unassigned observations: ')+data.unmatched}
    catch{if(n===ticket)status.textContent=data?t('Ersatzdateien nicht geladen. Vorherige Daten weiterhin aktiv.','Replacement files not loaded. Previous data remain active.'):t('Keine Abschnittsdaten geladen. Verbindung prüfen oder Originaldateien öffnen.','No segment data loaded. Check the connection or open the original files.')}
    finally{if(n===ticket)load.disabled=false}
  }
  function chooseArea(){roads=data.roads.filter(r=>r.area===area.value).sort((a,b)=>a.name.localeCompare(b.name)||a.id.localeCompare(b.id));segment.replaceChildren();for(const r of roads)segment.add(new Option(`${r.name} · ${r.id}`,r.id));segment.value=roads.reduce((a,b)=>a.events.length>=b.events.length?a:b).id;reset()}
  function reset(){focused=false;assumptions={};draw()}
  area.onchange=chooseArea;segment.onchange=mode.onchange=reset;
  function svg(tag,attrs){const el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el}
  function explore(r){
    const figure=node('figure'),map=svg('svg',{viewBox:'0 0 640 360',role:'img','aria-label':t('Straßennetz; Auswahl auch über die Abschnittsliste','Street network; also selectable via the segment list')}),legend=node('figcaption');
    const projection=viewport(focused?r.lines:roads.flatMap(s=>s.lines)),xy=p=>projection.xy(p).join(' ');
    const paths=new Map();for(const s of roads){const path=svg('path',{d:s.lines.map(l=>l.map((p,i)=>(i?'L':'M')+xy(p)).join(' ')).join(' '),class:r.id===s.id?'chosen':layers.marked&&observations(s,mode.value).events.length?'marked':''});const title=svg('title',{});title.textContent=s.name;path.append(title);path.onclick=()=>{segment.value=s.id;reset()};paths.set(s.id,path);if(s.id!==r.id)map.append(path)}map.append(paths.get(r.id));
    if(layers.points)for(const e of observations(r,mode.value).events){const [cx,cy]=projection.xy(e.xy);map.append(svg('circle',{cx,cy,r:3}))}
    for(const [style,text] of [['chosen',t('Auswahl','Selection')],['marked',t('Mit passenden Unfällen','With matching crashes')],['points',t('Unfallort auf Auswahl','Crash on selected segment')]]){if(layers[style]===false)continue;const item=node('span',text);item.className=style;legend.append(item)}
    const options=node('div');options.className='layer-controls';
    for(const [key,text] of [['marked',t('Unfallabschnitte markieren','Highlight affected segments')],['points',t('Unfallorte zeigen','Show crash locations')]]){const box=node('input');box.type='checkbox';box.checked=layers[key];box.id='layer-'+key;box.onchange=()=>{layers[key]=box.checked;draw();$(box.id)?.focus()};options.append(field(text,box))}
    const zoom=button(focused?t('Ortsteil zeigen','Show locality'):t('Abschnitt vergrößern','Focus segment'),()=>{focused=!focused;draw();$('urban-focus')?.focus()});zoom.id='urban-focus';options.append(zoom);figure.append(map,legend);host.append(figure,options);
  }
  function risk(rec){const list=node('dl');[t('Mit Getöteten','With fatalities'),t('Mit Schwerverletzten','With serious injuries'),t('Mit Leichtverletzten','With slight injuries')].forEach((v,i)=>list.append(node('dt',v),node('dd',String(rec.by_severity[i]))));host.append(list,node('p',t('Beteiligung unbekannt: ','Unknown involvement: ')+rec.unknown_involvement),node('h3',t('Expositionsbezogene Rate','Exposure-adjusted rate')),node('p',t('Nicht bestimmbar: Für Abschnitt, Jahr und Verkehrsart fehlen kompatible Wegstrecken. Eine Häufung ist keine persönliche Wahrscheinlichkeit.','Crash rate not estimable: no compatible distance exposure for this segment, year and mode. A concentration is not an individual probability.')))}
  function scenarios(r){
    host.append(node('p',t('Vergleich mit der beobachteten Ausgangslage bei gleicher Exposition. Die Änderung ist eine Annahme, kein Wirksamkeitsnachweis.','Compare with the observed baseline at constant exposure. The change is an assumption, not evidence of effectiveness.')));
    for(const [id,name] of [['speed',t('Geschwindigkeitsmanagement','Speed management')],['junction',t('Knotenpunktumbau','Junction redesign')]]){const row=node('div'),input=node('input'),out=node('output');row.className='scenario-row';input.id='assume-'+id;input.type='number';input.min=-100;input.max=100;input.step='any';input.value=assumptions[id]??'';out.setAttribute('for',input.id);const update=()=>{const n=input.value===''?null:input.valueAsNumber;assumptions[id]=Number.isFinite(n)&&n>=-100&&n<=100?n:null;const v=report(r,mode.value,assumptions).scenarios[id].illustrative_count;out.textContent=v==null?t('Keine gültige Annahme','No valid assumption'):t('Rechenbeispiel: ','Illustrative count: ')+new Intl.NumberFormat(en?'en':'de').format(v)};input.oninput=update;row.append(field(name+' (Δ %)',input),out);host.append(row);update()}
  }
  function exportReport(r){const u=URL.createObjectURL(new Blob([JSON.stringify(report(r,mode.value,assumptions),null,2)],{type:'application/json'}));const a=node('a');a.href=u;a.download=`riski-berlin-2018-${r.id}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}
  function draw(){
    const key=Object.hasOwn(tasks,location.hash.slice(1))?location.hash.slice(1):'network';for(const [id,a] of tabLinks)a.setAttribute('aria-current',key===id?'page':'false');
    host.replaceChildren();if(!data){host.append(node('h2',tasks[key]),node('p',({network:t('Pilotdaten laden, dann Ortsteil und Straße auf der Karte auswählen.','Load the pilot files, then select a locality and street on the map.'),risk:t('Die Analyse benötigt geprüfte Unfalldaten. Fehlende Daten bedeuten nicht null Unfälle.','Analysis requires verified observations. Missing data do not mean zero crashes.'),infrastructure:t('Für einen Vergleich zuerst die beobachtete Ausgangslage laden.','Load the observed baseline before comparing interventions.')})[key]));return}
    const r=roads.find(x=>x.id===segment.value),rec=report(r,mode.value,assumptions);host.append(node('h2',r.name),node('p',`${r.area} · ${t('Abschnitt','Segment')} ${r.id}`),node('strong',`${rec.injury_crashes} ${t('erfasste Unfälle mit Personenschaden','recorded injury crashes')} (${labels[modes.indexOf(mode.value)]})`));
    if(key==='network')explore(r);else if(key==='risk')risk(rec);else scenarios(r);
    const actions=node('div');actions.className='report-actions';actions.append(button(t('Abschnittsbericht herunterladen (JSON)','Download segment report (JSON)'),()=>exportReport(r)),button(t('Drucken / PDF','Print / PDF'),()=>window.print()));host.append(actions);
  }
  status.textContent=t('Abschnittsdaten noch nicht geladen.','Segment data not yet loaded.');addEventListener('hashchange',draw);draw();
}
