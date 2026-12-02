import {demoProvider,liveProvider} from '../routes/providers.mjs';
import {mountMap} from '../routes/map-view.mjs';
import {normalizeRoute} from '../mobility/journey.mjs';

// Use Mobility's published campus graph offline. Load real streets only by request.
export function routePreview(stage,caption,initialCaption,t){
 const el=(k,txt)=>{const e=document.createElement(k);if(txt)e.textContent=txt;return e};
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 640 360');svg.setAttribute('role','group');
 const camera=mountMap(svg,t),legend=el('div'),detail=el('p'),external=el('button'),privacy=el('small',t('Verwendet OSRM, Overpass und OpenStreetMap. Nur feste Beispielkoordinaten.','Uses OSRM, Overpass and OpenStreetMap with fixed example coordinates only.')),credit=el('a','© OpenStreetMap contributors');
 credit.href='https://www.openstreetmap.org/copyright';detail.setAttribute('role','status');legend.className='route-key';
 const demo=demoProvider.route(demoProvider.search('Werkstor 1')[0],demoProvider.search('Terminal 4')[0]);let route=demo,live=false,selected=-1;
 const label={urban:t('Innerorts','Urban'),rural:t('Außerorts','Rural'),motorway:t('Autobahn','Motorway'),unknown:t('Nicht eingeordnet','Unclassified')};const num=n=>new Intl.NumberFormat(t('de','en'),{maximumFractionDigits:2}).format(n);
 const mapButton=t('Reale Route in Berlin laden','Load a real Berlin route');
 function draw(){camera.draw(route,selected,1,live,i=>{selected=i;draw()});const p=route.parts[selected];detail.textContent=p?`${p.name} · ${label[p.road]} · ${num(p.km)} km`:`${t('Pkw','Car')} · ${num(route.km)} km · ${num(route.seconds/60)} min`;
  for(const b of legend.children)b.setAttribute('aria-pressed',String(b.dataset.road===p?.road))
 }
 function render(){selected=-1;camera.home();credit.hidden=!live;external.textContent=live?t('Werksnetz zeigen','Show campus example'):mapButton;
  caption.textContent=live?t('Berlin · berechnete OSRM-Route, Straßenkontext nur soweit belegt.','Berlin · calculated OSRM route; road context shown only where supported.'):initialCaption;
  legend.replaceChildren();const groups=new Map();for(const p of route.parts)groups.set(p.road,(groups.get(p.road)??0)+p.km);
  for(const [k,n] of groups){const b=el('button',`${label[k]} · ${num(n)} km`);b.dataset.road=k;b.onclick=()=>{selected=route.parts.findIndex(p=>p.road===k);draw()};legend.append(b)}draw()
 }
 external.onclick=async()=>{if(live){route=demo;live=false;render();return}external.disabled=true;detail.textContent=t('Berlin-Route wird geladen …','Loading Berlin route …');
  try{const a={xy:[13.38886,52.517037]},b={xy:[13.428555,52.523219]};route=await normalizeRoute(await liveProvider().route(a,b,{tags:true}));live=true;render()}
  catch{detail.textContent=t('Berlin-Route nicht verfügbar. Angezeigt bleibt das fiktive Werksnetz.','Berlin route unavailable. The fictional campus example remains on display.')}finally{external.disabled=false}
 };
 stage.replaceChildren(svg,detail,legend,external,privacy,credit);render();
}
