import {shell,t,num,node,field,button,select,link} from '../platform/ui.mjs';
import {catalog} from '../mobility/model.mjs';
import {liveProvider,demoProvider} from './providers.mjs';
import {analyze} from './analysis.mjs';
import {mountMap} from './map-view.mjs';
import {routeTools} from './outlook.mjs';
import {inspector} from './inspect.mjs';
shell();
const $=id=>document.getElementById(id),live=liveProvider(),source=select([['live','OpenStreetMap · Photon / OSRM'],['demo',t('Synthetisches Werksnetz','Synthetic campus network')]]);
const from=node('input'),to=node('input'),tags=node('input'),go=button(t('Adressen suchen','Search addresses'),search);tags.type='checkbox';tags.onchange=reset;
for(const e of [from,to]){e.maxLength=180;e.required=true;e.oninput=reset;e.onkeydown=k=>{if(k.key==='Enter')search()}}
$('search').append(field(t('Quelle','Source'),source),field(t('Startadresse','Origin address'),from),field(t('Zieladresse','Destination address'),to),field(t('OSM-Tags via Overpass','OSM tags via Overpass'),tags),go);
const roadNames={urban:t('Innerorts','Urban'),rural:t('Außerorts','Rural'),motorway:t('Autobahn','Motorway'),unknown:t('Unbekannt','Unknown')};
const belt=select([['unknown',roadNames.unknown],['belted',t('Angelegt','Fastened')],['unbelted',t('Nicht angelegt','Unfastened')]]),esc=node('input'),seat=select([['front',t('Vorne','Front')],['rear',t('Hinten','Rear')]]),age=select([['mid','6–15'],['new','≤5'],['old','>15']]);esc.type='checkbox';
$('factors').append(field(t('Gurt','Belt'),belt),field('ESC',esc),field(t('Sitz','Seat'),seat),field(t('Fahrzeugalter (Jahre)','Vehicle age (years)'),age));
let ticket=0,route=null,d=null,zoom=1,manual=[],title='',catalogError=false;
const status=s=>{$('status').textContent=s};
function reset(){++ticket;route=null;zoom=1;title='';$('matches').replaceChildren();go.disabled=false;status('');draw()}
function sourceChanged(){const demo=source.value==='demo';from.value=demo?'Werkstor 1':'';to.value=demo?'Terminal 4':'';tags.disabled=demo;
  $('privacy').textContent=demo?t('Fiktives Netz, keine OSM-Daten: Werkstor 1, Dorfplatz 2, Nordring 3, Terminal 4.','Fictional network, not OSM: Werkstor 1, Dorfplatz 2, Nordring 3, Terminal 4.'):t('Kacheln: OpenStreetMap. Suche sendet Adressen an Photon, Koordinaten an OSRM und optional Knoten an Overpass. Keine vertraulichen Adressen.','Tiles: OpenStreetMap. Search sends addresses to Photon, coordinates to OSRM and optionally nodes to Overpass. Do not enter confidential addresses.');
  $('credit').replaceChildren();if(!demo)$('credit').append(link('© OpenStreetMap contributors','https://www.openstreetmap.org/copyright'));reset()}
async function search(){if(go.disabled)return;reset();if(!from.value.trim()||!to.value.trim()){status(t('Start und Ziel eingeben.','Enter an origin and destination.'));(!from.value.trim()?from:to).focus();return}
  const id=ticket,p=source.value==='live'?live:demoProvider;go.disabled=true;status(t('Suche läuft …','Searching …'));
  try{const a=await p.search(from.value.trim());if(id!==ticket)return;const b=await p.search(to.value.trim());if(id!==ticket)return;if(!a.length||!b.length)throw Error('matches');
    const opts=list=>select([['',t('Treffer auswählen','Choose match')],...list.map((x,i)=>[String(i),x.name])]),x=opts(a),y=opts(b);$('matches').append(field(t('Starttreffer','Origin match'),x),field(t('Zieltreffer','Destination match'),y));if(a.length===1)x.value='0';if(b.length===1)y.value='0';
    const calculate=async()=>{const rev=++ticket;route=null;zoom=1;draw();if(x.value===''||y.value===''){status(t('Treffer bestätigen.','Confirm matches.'));return}status(t('Route wird berechnet …','Calculating route …'));
      try{const start=a[+x.value],end=b[+y.value],r=await p.route(start,end,{tags:tags.checked});if(rev!==ticket)return;route=r;title=start.name+' → '+end.name;status(t('Route berechnet','Route calculated')+(r.tagStatus&&r.tagStatus!=='matched'?t(' · Zusatzdaten fehlen',' · Extra tags unavailable'):''));draw()}catch{if(rev===ticket)failed()}};
    x.onchange=y.onchange=calculate;go.disabled=false;await calculate();
  }catch{if(id===ticket){go.disabled=false;failed()}}}
function failed(){status(t('Kein Ergebnis oder Dienst nicht verfügbar. Adressen ändern oder manuell erfassen.','No match or service unavailable. Edit addresses or use manual entry.'));draw()}
const manualRoad=select(Object.entries(roadNames).slice(0,3)),distance=node('input'),manualList=node('ul');distance.type='number';distance.required=true;distance.min='0';distance.step='any';
$('manualTitle').textContent=t('Manuelle Zusatzstrecke','Manual additional distance');$('manual').append(field(t('Kategorie (eigene Angabe)','Category (user supplied)'),manualRoad),field('km',distance),button(t('Hinzufügen','Add'),()=>{if(!distance.reportValidity())return;manual.push({road:manualRoad.value,km:distance.valueAsNumber,name:t('Manuell','Manual')});distance.value='';assess()}),button(t('Manuelle Strecken löschen','Clear manual distances'),()=>{manual=[];assess()}),manualList,link('Classic Mobility','classic.html'));
$('mapTitle').textContent=t('Streckenkarte','Route map');$('assTitle').textContent=t('Risiko · Pkw-Forschungsmodell','Risk · Car research model');
const camera=mountMap($('map'),t),inspect=inspector(()=>{zoom=1;camera.home();map();inspect.refreshSelection()}),insights=routeTools($('route-insights'));
function choose(i,list=false){inspect.select(i,list);camera.home();if(list)zoom=2;map()}
function map(){camera.draw(route,inspect.index,zoom,source.value==='live',choose,inspect.matches)}
$('zoom').append(button('+',()=>{zoom=Math.min(8,zoom*2);map()}),button('−',()=>{zoom=Math.max(.25,zoom/2);map()}),button(t('Gesamtansicht','Fit route'),()=>{zoom=1;camera.home();camera.draw(route,-1,zoom,source.value==='live',choose,inspect.matches)}));
function assess(){const parts=[...(route?.parts??[]),...manual];manualList.replaceChildren(...manual.map(p=>node('li',`${roadNames[p.road]} · ${num(p.km)} km`)));
  if(!d){$('result').textContent=catalogError?t('Katalogfehler – keine Bewertung.','Catalog error – no assessment.'):t('Modell wird geladen …','Loading model …');return}
  const params={belt:belt.value,seat:seat.value,age:age.value,esc:esc.checked},res=analyze(parts,params,d),prefix={partial:t('Nur berechenbarer Anteil','Assessed portion only'),unknown:t('Nicht bestimmbar','Not estimable'),estimated:t('Modellierte Todeswahrscheinlichkeit','Modelled fatality probability'),empty:t('Noch keine Exposition','No exposure entered')}[res.status];
  $('result').textContent=prefix+(res.value===undefined?'':': '+new Intl.NumberFormat(document.documentElement.lang,{maximumSignificantDigits:5}).format(res.value*1e6)+' µMort');$('breakdown').textContent=parts.length?Object.entries(roadNames).map(([k,label])=>label+': '+num(res.km[k])+' km').join(' · '):'';
  insights({parts,params,d,title,route,source:route?route.source+(manual.length?' + manual':''):'manual',selected:-1})}
function draw(){inspect.update(route,title,choose);map();assess()}
belt.onchange=esc.onchange=seat.onchange=age.onchange=assess;source.onchange=sourceChanged;sourceChanged();
try{const r=await fetch('./data/registry.json');if(!r.ok)throw Error();d=await catalog(await r.arrayBuffer());assess()}catch{catalogError=true;assess()}
