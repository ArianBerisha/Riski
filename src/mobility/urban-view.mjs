import {t,en,node,field,select,button,shell} from '../platform/ui.mjs';
import {localized} from '../platform/preferences.mjs';
import {viewport} from '../routes/viewport.mjs';
import {areas,years,loadStudy,parseStudy} from './urban-data.mjs';
import {associate,summary,compare,rate,csv} from './urban-analysis.mjs';

const $=id=>document.getElementById(id), host=$('body'), status=$('status');
shell();
const area=select(Object.entries(areas).map(([id,a])=>[id,a.name]));
const year=select(years.map(n=>[n,n])); year.value='2024';
const severity=select([['all',t('Alle Folgen','All outcomes')],['fatal',t('Radfahrende getötet','Cyclist death')],['injury',t('Verletzt, nicht getötet','Injury, no cyclist death')]]);
const tabs=[['overview',t('Übersicht','Overview')],['explore',t('Erkunden','Explore')],['risk',t('Sicherheitsanalyse','Risk analysis')],['scenarios',t('Maßnahmen','Scenarios')],['report',t('Bericht','Reports')]];
const concepts=[
 {id:'speed_management',name:t('Geschwindigkeitsmanagement','Speed management'),check:t('Geschwindigkeiten, Beschilderung und Durchsetzung prüfen.','Review measured speed, signage and enforcement.')},
 {id:'protected_lane',name:t('Geschützter Radweg','Protected cycle lane'),check:t('Breite, Knotenpunkte, Lieferzugang und bauliche Trennung prüfen.','Review width, junctions, loading access and separation.')}
];
const label=t('Gemeldete Kollisionen mit verletzten oder getöteten Radfahrenden','Reported collisions with cyclist injury or death');
const unknown=t('Keine passende Exposition. Die Anzahl ist keine Unfallwahrscheinlichkeit.','No compatible exposure. A count is not a collision probability.');
const number=v=>Number(v).toLocaleString(en?'en':'de',{maximumFractionDigits:2});
const rank=r=>[...r.counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
let tab='explore',study=null,observations=[],selected='',zoom=1,pan=[0,0],layer=true,local=false,assumptions={},exposure=null,serial=0,controller;

function show(id){tab=id;for(const b of $('spaces').querySelectorAll('button'))b.setAttribute('aria-pressed',String(id===b.dataset.space));draw()}
for(const [id,title] of tabs){const b=button(title,()=>show(id));b.dataset.space=id;$('spaces').append(b)}
const personal=node('a',t('Persönliche Mobilität →','Personal Mobility →'));
personal.href=localized('mobility.html#today',location.href,en?'en':'de');$('spaces').append(personal);
const upload=node('input');upload.type='file';upload.multiple=true;upload.accept='.json,.geojson,.csv';
const help=node('details');help.append(node('summary',t('Quellen und lokaler Import','Sources and local import')));
for(const [id,name] of [['inkn-q76z','NYC OTI · Centerline'],['h9gi-nx95','NYPD · Motor Vehicle Collisions – Crashes']]){const a=node('a',name);a.href='https://data.cityofnewyork.us/d/'+id;const p=node('p');p.append(a);help.append(p)}
help.append(node('p',t('Ein Studienpaket (.json) oder zusammen ein Straßennetz (.geojson) und Unfallmeldungen (.csv) wählen. Bei zwei Dateien das passende Fenster und Jahr zuerst einstellen. Nur NYC-Feldnamen und WGS84. Keine Übertragung.','Select a study package (.json), or select a street network (.geojson) and collision records (.csv) together. For paired files choose the matching window and year first. NYC field names and WGS84 only. Files stay in this browser.')),upload);
$('controls').append(field(t('Untersuchungsfenster · Manhattan','Study window · Manhattan'),area),field(t('Beobachtungsjahr','Observation year'),year),field(t('Radverkehr · Unfallfolge','Cycling · outcome'),severity),button(t('Neu laden','Reload'),load),help);
function invalidate(){serial++;controller?.abort();study=null;observations=[];selected='';assumptions={};exposure=null;draw();return serial}
function accept(s,imported){study=s;local=imported;observations=associate(s);area.value=s.raw.area;year.value=String(s.raw.year);severity.value='all';selected=rank(summary(s.network,observations))[0][0];zoom=1;pan=[0,0];status.textContent=local?t('Lokaler Import · Herkunft nicht unabhängig geprüft.','Local import · provenance not independently verified.'):t('NYC Open Data · geladene Beobachtungen','NYC Open Data · retrieved observations');draw()}
async function load(){const rev=invalidate();controller=new AbortController();status.textContent=t('Straßennetz und Meldungen werden geladen …','Loading street network and reports …');try{const s=await loadStudy(area.value,Number(year.value),AbortSignal.any([controller.signal,AbortSignal.timeout(30000)]));if(rev===serial)accept(s,false)}catch(e){if(rev===serial)status.textContent=t('Daten nicht verfügbar – keine Auswertung. Erneut laden oder Dateien öffnen. ','Data unavailable — no analysis. Retry or open local files. ')+e.message}}
area.onchange=year.onchange=load;severity.onchange=()=>{assumptions={};draw()};
upload.onchange=async()=>{
 const files=Array.from(upload.files);if(!files.length)return;const rev=invalidate();
 try{
  if(files.reduce((a,f)=>a+f.size,0)>8000000)throw Error('8 MB');
  let raw;if(files.length===1){raw=JSON.parse(await files[0].text())}else{
   const geo=files.find(f=>/\.geojson$/i.test(f.name)),c=files.find(f=>/\.csv$/i.test(f.name));if(files.length!==2||!geo||!c)throw Error('GeoJSON + CSV');
   raw={schema:'riski-nyc/1',area:area.value,year:Number(year.value),retrieved:new Date().toISOString(),timestampKind:'local import; original retrieval unverified',filenames:[geo.name,c.name],roads:JSON.parse(await geo.text()),crashes:await c.text()};
  }
  const s=parseStudy(raw);if(rev===serial)accept(s,true);
 }catch(e){if(rev===serial)status.textContent=t('Import abgelehnt: ','Import rejected: ')+e.message}finally{upload.value=''}
};
function pick(id){if(id!==selected){selected=id;assumptions={};exposure=null}draw()}
function table(head,rows){const wrap=node('div'),tb=node('table'),h=node('tr');wrap.className='scroll';for(const c of head)h.append(node('th',c));tb.append(h);for(const row of rows){const tr=node('tr');for(const c of row){const td=node('td');if(c instanceof Node)td.append(c);else td.textContent=c;tr.append(td)}tb.append(tr)}wrap.append(tb);return wrap}
function download(name,data,type){const url=URL.createObjectURL(new Blob([data],{type})),a=node('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function svg(tag,attrs){const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e}
function explore(r,road,count){
 const grid=node('div'),left=node('div'),side=node('aside');grid.className='urban-grid';host.append(grid);grid.append(left,side);
 const map=svg('svg',{viewBox:'0 0 640 360',role:'group','aria-label':t('Straßen und gemeldete Kollisionen','Roads and reported collisions')}),tools=node('div');tools.className='urban-tools';
 left.append(map,tools,node('small',t('Grau: keine Zuordnung im Filter · Ocker: mindestens eine · Rot: Auswahl. Punkte: Meldungen; hohl: nicht eindeutig zugeordnet.','Grey: no match in filter · ochre: one or more · red: selection. Dots: reports; hollow: not uniquely assigned.')));
 const lines=study.network.flatMap(s=>s.lines);
 function paint(){const v=viewport(lines,-1,zoom,pan);map.replaceChildren();for(const a of study.network){const d=a.lines.map(l=>l.map((p,i)=>(i?'L':'M')+v.xy(p).join(' ')).join(' ')).join(' ');const path=svg('path',{d,class:a.id===selected?'chosen':r.counts.get(a.id)?'marked':''});path.onclick=()=>pick(a.id);const title=svg('title',{});title.textContent=a.name+' · '+a.id;path.append(title);map.append(path)}if(layer)for(const o of r.filtered){const [cx,cy]=v.xy(o.xy);map.append(svg('circle',{cx,cy,r:3,class:o.status==='matched'?'':'unassigned'}))}}
 function move(x,y){pan=[pan[0]+x,pan[1]+y];paint()}
 for(const [text,fn] of [['+',()=>{zoom=Math.min(8,zoom*2);paint()}],['−',()=>{zoom=Math.max(.5,zoom/2);paint()}],['←',()=>move(64,0)],['→',()=>move(-64,0)],['↑',()=>move(0,36)],['↓',()=>move(0,-36)],[t('Einpassen','Fit'),()=>{zoom=1;pan=[0,0];paint()}]])tools.append(button(text,fn));
 const toggle=node('input');toggle.type='checkbox';toggle.checked=layer;toggle.onchange=()=>{layer=toggle.checked;paint()};tools.append(field(t('Unfallmeldungen','Collision layer'),toggle));paint();
 side.append(node('h2',road.name),node('p',`ID ${selected} · ${t('Straßentyp (Quellcode)','Road type (source code)')}: ${road.road||'—'} · ${t('Radwegcode','Bike-lane code')}: ${road.bike||'—'}`),node('strong',`${count} · ${label}`),node('p',t('Meldungen sind keine individuelle Unfallwahrscheinlichkeit.','Reports are not an individual collision probability.')),button(t('Maßnahmen vergleichen','Compare measures'),()=>show('scenarios')));
}
function risk(road,count,scope,rows,quality){
 host.append(node('h2',road.name),node('p',`${label}: ${count}`),node('p',quality),node('p',t('Zuordnung ≤25 m, bei Abstandsdifferenz ≤5 m keine eindeutige Zuordnung. Aktuelles Netz und historische Meldungen können abweichen.','Match within 25 m; a distance gap ≤5 m is ambiguous. Current roads may differ from the historical network.')),table([t('Quartal','Quarter'),label],[1,2,3,4].map(q=>['Q'+q,rows.filter(o=>Math.ceil(Number(o.day.slice(5,7))/3)===q).length])));
 const value=node('input'),source=node('input'),out=node('output');value.type='number';value.min=0;value.step='any';value.value=exposure?.value??'';source.value=exposure?.source??'';
 function apply(){exposure={...scope,mode:'cycling',unit:'bicycle_km',value:value.valueAsNumber,source:source.value.trim()};const v=rate(count,exposure,scope);out.textContent=v===null?unknown:`${number(v)} / 1,000,000 ${t('Fahrrad-km · Nutzereingabe, keine Wahrscheinlichkeit','bicycle-km · user-supplied denominator, not probability')}`}
 value.oninput=source.oninput=apply;host.append(node('h3',t('Exposition auf diesem Segment innerhalb des Fensters und Jahres','Exposure on this segment inside the window and year')),field('Bicycle-km / Fahrrad-km',value),field(t('Quelle und Methode','Source and method'),source),out);apply();
}
function scenarios(count){
 host.append(node('h2',t('Maßnahmenvergleich','Intervention comparison')),node('p',`${t('Beobachteter Ausgangswert','Observed baseline')}: ${count}. `+t('Konstante Exposition. Prozentänderungen sind eigene Annahmen, keine belegte Wirkung.','Exposure held constant. Percentage changes are your assumptions, not measured effects.')));
 for(const c of concepts){
  const group=node('fieldset'),out=node('output');group.append(node('legend',c.name),node('p',c.check));
  const edits=(assumptions[c.id]??[null,null]).map((n,j)=>{const e=node('input');e.type='number';e.min=-100;e.max=100;e.step='any';e.value=n??'';group.append(field(j?t('Obere Änderung (%)','Upper change (%)'):t('Untere Änderung (%)','Lower change (%)'),e));return e});
  function update(){const values=edits.map(e=>e.value===''?null:e.valueAsNumber);assumptions[c.id]=values;try{const span=compare(count,...values);out.textContent=span?`${t('Rechenbeispiel','What-if count')}: ${span.map(number).join(' – ')}`:t('Keine Wirkungsannahme','No effect assumption')}catch{out.textContent=t('Ungültiger Bereich','Invalid range')}}
  edits.forEach(e=>e.oninput=update);group.append(out);host.append(group);update();
 }
 host.append(node('p',t('Investition, Emissionen und kausale Sicherheitswirkung: nicht belegt.','Investment, emissions and causal safety effects: not established.')));
 const key='riski.urban.scenario/1:'+JSON.stringify([study.raw.area,study.raw.year,selected,severity.value,study.raw.retrieved]);
 host.append(button(t('Vergleich speichern','Save comparison'),()=>{try{for(const c of concepts)if(!compare(count,...assumptions[c.id]))throw Error();localStorage.setItem(key,JSON.stringify(assumptions));status.textContent=t('Vergleich lokal gespeichert.','Comparison saved locally.')}catch{status.textContent=t('Nicht gespeichert. Eingaben und Speicher prüfen.','Not saved. Check inputs and storage.')}}),button(t('Vergleich laden','Restore comparison'),()=>{try{const v=JSON.parse(localStorage.getItem(key));if(!v||!concepts.every(c=>Array.isArray(v[c.id])&&v[c.id].length===2&&compare(count,...v[c.id])))throw Error();assumptions=v;draw()}catch{status.textContent=t('Kein gültiger Vergleich für diesen Datenstand.','No valid comparison for this data snapshot.')}}));
}
function report(road,count,scope,r,rows){
 const {raw}=study;const v=rate(count,exposure,scope);
 const data=[['schema','riski-urban-report/1'],['area',raw.area],['bbox',areas[raw.area].box.join(';')],['year',raw.year],['mode','cycling'],['filter',severity.value],['segment',selected],['street',road.name],['reported_matched_collisions',count],['window_reports',r.filtered.length],['window_ambiguous',r.ambiguous],['window_unmatched',r.unmatched],['method','nearest line <=25 m; gap <=5 m ambiguous'],['source_type',local?'user-supplied; unverified':'NYC Open Data response'],['retrieved_or_imported',raw.retrieved],['timestamp_kind',raw.timestampKind??'retrieval'],['input_files',raw.filenames?.join(';')],['bicycle_km',v===null?null:exposure.value],['exposure_source',exposure?.source],['collisions_per_million_bicycle_km',v],['limitation','Reported cyclist injury/death events only; not probability or causal effect.'],...study.sources.flatMap(s=>Object.entries(s).map(([k,val])=>[s.dataset+':'+k,String(val)])),...rows.map(o=>['collision_id',o.id])];
 for(const c of concepts){const range=assumptions[c.id]??[null,null];let span;try{span=compare(count,...range)}catch{}data.push([c.id,span?'user assumption; constant exposure':'no valid assumption'],['change_percent',range.join('..')],['illustrative_count_range',span?.join('..')??''],['constraint',c.check])}
 host.append(node('h2',t('Analysebericht','Analysis report')),node('p',road.name+' · '+raw.year),button('CSV',()=>download('riski-urban.csv',csv(data),'text/csv;charset=utf-8')),button(t('Studienpaket (JSON)','Study package (JSON)'),()=>download('riski-nyc.json',JSON.stringify(raw),'application/json')),button(t('Drucken / PDF','Print / PDF'),()=>window.print()),table([t('Feld','Field'),t('Wert','Value')],data));
}
function draw(){
 host.replaceChildren();if(!study)return;const {network,raw}=study,r=summary(network,observations,severity.value),road=network.find(x=>x.id===selected),count=r.counts.get(selected),scope={area:raw.area,year:raw.year,segment:selected};
 const quality=t('Zugeordnet / mehrdeutig / außerhalb der Toleranz','Matched / ambiguous / beyond tolerance')+`: ${r.matched} / ${r.ambiguous} / ${r.unmatched}`;
 if(tab==='overview'){
  host.append(node('h2',areas[raw.area].name+' · '+raw.year),node('p',`${label}: ${r.filtered.length} · ${network.length} ${t('Straßensegmente','road segments')}`),node('p',quality),node('p',t('Keine amtliche Fahrrad-km-Exposition in diesen Quellen.','These sources contain no official bicycle-km exposure.')),node('h3',t('Segmente zur Prüfung','Segments to investigate')));
  for(const [id,n] of rank(r).filter(([,n])=>n>0).slice(0,5)){const a=network.find(x=>x.id===id);host.append(button(`${a.name} · ${id} (${n})`,()=>{pick(id);show('explore')}))}return;
 }
 const choose=select(network.map(s=>[s.id,`${s.name} · ${s.id}`]));choose.value=selected;choose.onchange=()=>pick(choose.value);host.append(field(t('Straßensegment','Street segment'),choose));
 const rows=r.filtered.filter(o=>o.segment===selected);
 if(tab==='explore')explore(r,road,count);else if(tab==='risk')risk(road,count,scope,rows,quality);else if(tab==='scenarios')scenarios(count);else report(road,count,scope,r,rows);
}
show('explore');load();
