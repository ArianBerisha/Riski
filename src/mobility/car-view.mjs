
import {t,node,field,button,select,link,num} from '../platform/ui.mjs';
import {liveProvider,demoProvider} from '../routes/providers.mjs';
import {mountMap} from '../routes/map-view.mjs';
import {inspector} from '../routes/inspect.mjs';
import {normalizeRoute,coordinates,evaluateJourney,defaultFactors} from './journey.mjs';

const $=id=>document.getElementById(id);

export function mount(d,rows,publish){
 const form=$('route-search'),
 live=liveProvider(),
 camera=mountMap($('map'),t),
 a=node('input'),
 b=node('input'),
 go=node('button',t('Route suchen','Find route')),
 settings=node('details'),
 source=select([
  ['live','OpenStreetMap'],
  ['demo',t('Fiktives Werksnetz','Fictional campus network')]
 ]),
 tags=node('input'),
 privacy=node('small'),
 exposure=node('p'),
 factors={...defaultFactors};

 for(const e of [a,b]){
  e.required=true;
  e.maxLength=180;
  e.autocomplete='off';
 }

 go.type='submit';
 tags.type='checkbox';
 tags.checked=true;

 form.append(
  field(t('Startadresse oder Breite, Länge','Origin address or latitude, longitude'),a),
  field(t('Zieladresse oder Breite, Länge','Destination address or latitude, longitude'),b),
  go
 );

 form.after(privacy);
 form.before(exposure);

 settings.append(
  node('summary',t('Karte und Modellannahmen','Map and model settings'))
 );

 const fields=node('div');
 fields.className='tools';
 settings.append(fields);
 $('journey-details').append(settings);

 fields.append(
  field(t('Kartenquelle','Map source'),source),
  field(t('Straßenkontext bei Overpass abfragen','Request road context from Overpass'),tags)
 );

 for(const [k,title,choices] of [
  ['belt',t('Gurt','Belt'),[
   ['unknown',t('Unbekannt','Unknown')],
   ['belted',t('Angelegt','Fastened')],
   ['unbelted',t('Nicht angelegt','Unfastened')]
  ]],
  ['seat',t('Sitzplatz','Seat'),[
   ['front',t('Vorne','Front')],
   ['rear',t('Hinten','Rear')]
  ]],
  ['age',t('Fahrzeugalter (Jahre)','Vehicle age (years)'),[
   ['mid','6–15'],
   ['new','≤5'],
   ['old','>15']
  ]]
 ]){
  const e=select(choices);
  e.onchange=()=>{
   factors[k]=e.value;
   assess();
  };
  fields.append(field(title,e));
 }

 const esc=node('input');
 esc.type='checkbox';
 esc.onchange=()=>{
  factors.esc=esc.checked;
  assess();
 };
 fields.append(field('ESC',esc));

 settings.append(
  node('p',t(
   'Das Pkw-Modell verwendet Fahrzeug-km, keine Personen-km. Keine lokale Kalibrierung.',
   'The car model uses vehicle-km, not person-km. It is not locally calibrated.'
  ))
 );

 let rev=0,route=null,label='',zoom=1;

 const inspect=inspector(()=>{
  zoom=1;
  camera.home();
  map();
  inspect.refreshSelection();
 });

 function map(){
  if(route){
   camera.draw(
    route,
    inspect.index,
    zoom,
    source.value==='live',
    choose,
    inspect.matches
   );
  }
 }

 function choose(i,focus=false){
  inspect.select(i,focus);
  if(focus)zoom=2;
  camera.home();
  map();
 }

 for(const [symbol,delta,name] of [
  ['+',2,t('Vergrößern','Zoom in')],
  ['−',.5,t('Verkleinern','Zoom out')]
 ]){
  const z=button(symbol,()=>{
   zoom=Math.min(8,Math.max(.25,zoom*delta));
   map();
  });
  z.setAttribute('aria-label',name);
  $('zoom').append(z);
 }

 $('zoom').append(
  button(t('Einpassen','Fit route'),()=>{
   zoom=1;
   camera.home();
   camera.draw(route,-1,1,source.value==='live',choose,inspect.matches);
  })
 );

 function assess(){
  const r=route
   ?evaluateJourney(route,d,rows,factors)
   :{state:'empty'};

  publish(
   r,
   route
    ?{
      source:route.source,
      seconds:route.seconds,
      mode:route.mode,
      factors:{...factors}
     }
    :null
  );

  exposure.textContent=route
   ?`${t('Bewertete Exposition','Assessed exposure')}: ${num(r.coveredKm)} / ${num(r.km)} ${t('Fahrzeug-km','vehicle-km')} · ${t('Forschungsmodell, keine lokale Prognose','research model, not a local prediction')}`
   :'';
 }

 function render(){
  inspect.update(route,label,choose);
  $('map-wrap').hidden=!route;
  map();
  assess();
 }

 const status=s=>{
  $('route-status').textContent=s;
 };

 function reset(){
  ++rev;
  route=null;
  label='';
  zoom=1;
  $('matches').replaceChildren();
  go.disabled=false;
  status('');
  render();
 }

 function sourceChanged(){
  const demo=source.value==='demo';

  a.value=demo?'Werkstor 1':'';
  b.value=demo?'Terminal 4':'';

  tags.disabled=demo;

  privacy.textContent=demo
   ?t(
     'Fiktive Strecke, keine OSM-Geometrie.',
     'Fictional journey, not OSM geometry.'
    )
   :t(
     'Suche: Adressen an Photon, Koordinaten an OSRM, Straßenkontext an Overpass. Keine vertraulichen Adressen eingeben.',
     'Search sends addresses to Photon, coordinates to OSRM and road context to Overpass. Do not enter confidential addresses.'
    );

  $('credit').replaceChildren();

  if(!demo){
   $('credit').append(
    link(
     '© OpenStreetMap contributors',
     'https://www.openstreetmap.org/copyright'
    )
   );
  }

  reset();
 }

 form.onsubmit=async e=>{
  e.preventDefault();
  reset();

  if(!form.reportValidity())return;

  const ticket=rev;
  const p=source.value==='demo'?demoProvider:live;

  go.disabled=true;
  status(t('Suche läuft …','Searching …'));

  const search=q=>{
   const c=p===live?coordinates(q):null;
   return c?[c]:p.search(q.trim());
  };

  try{
   const origins=await search(a.value);
   if(ticket!==rev)return;

   const destinations=await search(b.value);
   if(ticket!==rev)return;

   if(!origins.length||!destinations.length){
    throw Error('matches');
   }

   const picker=list=>{
    const s=select([
     ['',t('Treffer auswählen','Choose match')],
     ...list.map((v,i)=>[String(i),v.name])
    ]);

    if(list.length===1)s.value='0';

    return s;
   };

   const x=picker(origins);
   const y=picker(destinations);

   for(const [list,s,name] of [
    [origins,x,t('Starttreffer','Origin match')],
    [destinations,y,t('Zieltreffer','Destination match')]
   ]){
    if(list.length>1){
     $('matches').append(field(name,s));
    }
   }

   go.disabled=false;

   const calculate=async()=>{
    const n=++rev;

    route=null;
    zoom=1;
    render();

    if(x.value===''||y.value===''){
     status(t('Treffer bestätigen.','Confirm matches.'));
     return;
    }

    status(t('Route wird berechnet …','Calculating route …'));

    try{
     const start=origins[+x.value];
     const end=destinations[+y.value];

     const r=await normalizeRoute(
      await p.route(start,end,{tags:tags.checked})
     );

     if(n!==rev)return;

     route=r;
     label=start.name+' → '+end.name;

     status(
      r.tagStatus&&r.tagStatus!=='matched'
       ?t('Straßenkontext unvollständig.','Road context incomplete.')
       :''
     );

     render();

    }catch(err){
     if(n===rev){
      status(
       err.message==='distance reconciliation'
        ?t(
          'Abschnittslängen widersprechen der Routendistanz. Keine Bewertung.',
          'Segment distances do not reconcile. No assessment.'
         )
        :t('Route nicht verfügbar.','Route unavailable.')
      );
     }
    }
   };

   x.onchange=y.onchange=calculate;

   await calculate();

  }catch{
   if(ticket===rev){
    go.disabled=false;
    status(
     t(
      'Keine passenden Orte gefunden oder Dienst nicht verfügbar.',
      'No matching locations or service unavailable.'
     )
    );
   }
  }
 };

 a.oninput=b.oninput=tags.onchange=reset;
 source.onchange=sourceChanged;

 // Berlin-Route als initiale Ansicht
 source.value='live';
 sourceChanged();

 a.value='52.5163, 13.3777';
 b.value='52.5219, 13.4132';

 form.requestSubmit();

 return assess;
}
