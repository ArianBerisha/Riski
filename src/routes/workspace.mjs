import {shell,t,num,node,field,button,select,link} from '../platform/ui.mjs';
import {catalog} from '../mobility/model.mjs';
import {liveProvider,demoProvider} from './providers.mjs';
import {analyze} from './analysis.mjs';
import {mountMap} from './map-view.mjs';
import {routeTools} from './outlook.mjs';
import {highways} from './intelligence.mjs';
shell();
const $=id=>document.getElementById(id),live=liveProvider(),provider=()=>source.value==='live'?live:demoProvider;
const source=select([['live','OpenStreetMap · Photon / OSRM'],['demo',t('Synthetisches Werksnetz','Synthetic campus network')]]);
const from=node('input'),to=node('input'),go=button(t('Adressen suchen','Search addresses'),search);
const tags=node('input');tags.type='checkbox';tags.onchange=reset;
for(const e of [from,to]){e.maxLength=180;e.oninput=reset;e.onkeydown=k=>{if(k.key==='Enter')search()}}
$('search').append(field(t('Quelle','Source'),source),field(t('Startadresse','Origin address'),from),field(t('Zieladresse','Destination address'),to),field(t('OSM-Tags via Overpass','OSM tags via Overpass'),tags),go);
const roadNames={urban:t('Innerorts','Urban'),rural:t('Außerorts','Rural'),motorway:t('Autobahn','Motorway'),unknown:t('Unbekannt','Unknown')};
const entries=Object.entries(roadNames),belt=select([['unknown',t('Unbekannt','Unknown')],['belted',t('Angelegt','Fastened')],['unbelted',t('Nicht angelegt','Unfastened')]]),esc=node('input');esc.type='checkbox';
const seat=select([['front',t('Vorne','Front')],['rear',t('Hinten','Rear')]]),age=select([['mid','6–15'],['new','≤5'],['old','>15']]);
$('factors').append(field(t('Gurt','Belt'),belt),field('ESC',esc),field(t('Sitz','Seat'),seat),field(t('Fahrzeugalter (Jahre)','Vehicle age (years)'),age));
let ticket=0,route=null,d=null,current=-1,zoom=1,manual=[];
function reset(){++ticket;route=null;current=-1;zoom=1;$('matches').replaceChildren();go.disabled=false;$('status').textContent='';draw()}
function sourceChanged(){
  const demo=source.value==='demo';from.value=demo?'Werkstor 1':'';to.value=demo?'Terminal 4':'';
  $('privacy').textContent=demo?t('Fiktives Netz, keine OSM-Daten: Werkstor 1, Dorfplatz 2, Nordring 3, Terminal 4.','Fictional network, not OSM: Werkstor 1, Dorfplatz 2, Nordring 3, Terminal 4.'):
    t('Kartenkacheln: OpenStreetMap. Nach Suche: Adressen an Photon, Koordinaten an OSRM. Optional Straßenknoten an Overpass. Keine vertraulichen Adressen.','Map tiles: OpenStreetMap. On search: addresses to Photon, coordinates to OSRM. Optionally road nodes to Overpass. Do not enter confidential addresses.');
  reset();
}
async function search(){
  if(go.disabled)return;
  reset();if(!from.value.trim()||!to.value.trim())return;
  const id=ticket,p=provider();go.disabled=true;$('status').textContent=t('Suche läuft …','Searching …');
  try{
    const a=await p.search(from.value.trim());if(id!==ticket)return;
    const b=await p.search(to.value.trim());if(id!==ticket)return;
    if(!a.length||!b.length)throw Error('matches');
    const opts=list=>select([['',t('Treffer auswählen','Choose match')],...list.map((x,i)=>[String(i),x.name])]);
    const x=opts(a),y=opts(b);
    $('matches').append(field(t('Starttreffer','Origin match'),x),field(t('Zieltreffer','Destination match'),y));
    if(a.length===1)x.value='0';if(b.length===1)y.value='0';
    const calculate=async()=>{
      const rev=++ticket;route=null;zoom=1;current=-1;draw();
      if(x.value===''||y.value===''){$('status').textContent=t('Treffer bestätigen.','Confirm matches.');return}
      $('status').textContent=t('Route wird berechnet …','Calculating route …');
      try{const r=await p.route(a[+x.value],b[+y.value],{tags:tags.checked});if(rev!==ticket)return;route=r;$('status').textContent=r.source+(r.tagStatus&&r.tagStatus!=='matched'?t(' · Zusatzdaten nicht verfügbar oder Abfragelimit erreicht',' · Extra tags unavailable or query limit reached'):'');draw()}
      catch{if(rev===ticket)failed()}
    };x.onchange=y.onchange=calculate;go.disabled=false;await calculate();
  }catch{if(id===ticket){go.disabled=false;failed()}}
}
function failed(){$('status').textContent=t('Kein Ergebnis oder Dienst nicht verfügbar. Adressen ändern oder manuell erfassen.','No match or service unavailable. Edit addresses or use manual entry.');draw()}
const manualRoad=select(entries.slice(0,3)),distance=node('input');distance.type='number';distance.min=0;distance.step='any';
$('manual').append(node('h2',t('Manuelle Zusatzstrecke','Manual additional distance')),field(t('Kategorie (eigene Angabe)','Category (user supplied)'),manualRoad),field('km',distance),button(t('Hinzufügen','Add'),()=>{
  if(distance.value!==''&&distance.validity.valid&&Number.isFinite(distance.valueAsNumber)){manual.push({road:manualRoad.value,km:distance.valueAsNumber,name:t('Manuell','Manual')});distance.value='';draw()}
}),button(t('Manuelle Strecken löschen','Clear manual distances'),()=>{manual=[];draw()}),link(t('Weitere Aktivitäten in v8.2','Other activities in v8.2'),'classic.html'));
$('mapTitle').textContent=t('Interaktive Streckenkarte','Interactive route map');$('assTitle').textContent=t('Pkw-Forschungsmodell','Car research model');
$('zoom').append(button('+',()=>{zoom=Math.min(8,zoom*2);draw()}),button('−',()=>{zoom=Math.max(.25,zoom/2);draw()}),button(t('Gesamtansicht','Fit route'),()=>{camera.home();current=-1;zoom=1;draw()}));
const camera=mountMap($('map'),t);
const insights=routeTools($('route-insights'));
function map(){camera.draw(route,current,zoom,source.value==='live',i=>{current=i;draw()})}
function draw(){
  map();const parts=[...(route?.parts??[]),...manual];$('parts').replaceChildren();
  $('summary').textContent=route?`${num(route.km)} km · ${num(route.seconds/60,1)} min · ${route.source}`:'—';
  $('credit').replaceChildren();if(source.value==='live')$('credit').append(link('© OpenStreetMap contributors','https://www.openstreetmap.org/copyright'),node('span',' · Photon / OSRM'));
  if(!d){$('result').textContent=t('Kein Modell geladen','No model loaded');return}
  const params={belt:belt.value,seat:seat.value,age:age.value,esc:esc.checked};
  const res=analyze(parts,params,d);
  const prefix={partial:t('Nur berechenbarer Anteil','Assessed portion only'),unknown:t('Nicht bestimmbar','Not estimable'),estimated:t('Modellierte Todeswahrscheinlichkeit','Modelled fatality probability'),empty:t('Keine Strecken','No segments')}[res.status];
  const micro=v=>new Intl.NumberFormat(document.documentElement.lang,{maximumSignificantDigits:5}).format(v*1e6)+' µMort';
  $('result').textContent=prefix+(res.value===undefined?'':': '+micro(res.value));
  $('breakdown').textContent=entries.map(([k,label])=>label+': '+num(res.km[k])+' km').join(' · ');
  parts.forEach((p,i)=>{const item=node('li'),v=res.contributions.get(i),tag=p.osm?.tags?.highway;
    const title=highways[tag]?t(...highways[tag]):tag??t('OSM-Klasse unbekannt','OSM class unavailable');
    const text=`${p.name} · ${title} [highway=${tag??'—'}] · ${num(p.km)} km · ${roadNames[p.road]} · ${v===undefined?'—':micro(v)}`;
    const choose=button(text,()=>{current=i;if(p.coords)zoom=2;draw()});choose.setAttribute('aria-pressed',String(i===current));item.append(choose);
    $('parts').append(item)});
  insights({parts,params,d,source:route?route.source+(manual.length?' + manual':''):'manual',selected:current});
}
belt.onchange=esc.onchange=seat.onchange=age.onchange=draw;source.onchange=sourceChanged;sourceChanged();
try{const r=await fetch('./data/registry.json');if(!r.ok)throw Error();d=await catalog(await r.arrayBuffer());draw()}catch{$('result').textContent=t('Katalogfehler – keine Bewertung.','Catalog error – no assessment.')}
