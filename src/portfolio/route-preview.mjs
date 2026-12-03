
import {demoProvider,liveProvider} from '../routes/providers.mjs';
import {mountMap} from '../routes/map-view.mjs';
import {normalizeRoute} from '../mobility/journey.mjs';

export async function routePreview(stage,caption,initialCaption,t){
 const lang=t('de','en');
 const res=await fetch(new URL(`../../content/portfolio/map.${lang}.json`,import.meta.url));
 if(!res.ok)throw Error('map edition');

 const txt=await res.json();
 const el=(k,word)=>{
  const e=document.createElement(k);
  if(word)e.textContent=word;
  return e;
 };

 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 640 360');
 svg.setAttribute('role','group');

 const camera=mountMap(svg,t);
 svg.setAttribute('aria-label',txt.aria);

 const legend=el('div');
 const detail=el('p');
 const external=el('button');
 const privacy=el('small',txt.privacy);
 const credit=el('a',txt.credit);

 credit.href='https://www.openstreetmap.org/copyright';
 detail.setAttribute('role','status');
 legend.className='route-key';

 const demo=demoProvider.route(
  demoProvider.search('Werkstor 1')[0],
  demoProvider.search('Terminal 4')[0]
 );

 const live=liveProvider();

 let route=null;
 let isLive=false;
 let selected=-1;

 const num=n=>new Intl.NumberFormat(lang,{
  maximumFractionDigits:2
 }).format(n);

 function draw(){
  if(!route)return;

  camera.draw(route,selected,1,isLive,i=>{
   selected=i;
   draw();
  });

  const p=route.parts[selected];

  detail.textContent=p
   ?`${p.name} · ${txt[p.road]} · ${num(p.km)} km`
   :`${txt.mode} · ${num(route.km)} km · ${num(route.seconds/60)} min`;

  for(const b of legend.children){
   b.setAttribute('aria-pressed',String(b.dataset.road===p?.road));
  }
 }

 function render(){
  selected=-1;
  camera.home();

  credit.hidden=!isLive;
  external.textContent=isLive?txt.demo:txt.load;

  caption.textContent=isLive
   ?(txt.liveCaption||initialCaption)
   :initialCaption;

  legend.replaceChildren();

  if(!route){
   detail.textContent=txt.loading;
   return;
  }

  const groups=new Map();

  for(const p of route.parts){
   groups.set(p.road,(groups.get(p.road)??0)+p.km);
  }

  for(const [k,n] of groups){
   const b=el('button',`${txt[k]} · ${num(n)} km`);
   b.dataset.road=k;
   b.onclick=()=>{
    selected=route.parts.findIndex(p=>p.road===k);
    draw();
   };
   legend.append(b);
  }

  draw();
 }

 async function loadBerlin(){
  external.disabled=true;
  detail.textContent=txt.loading;

  try{
   route=await normalizeRoute(
    await live.route(
     {xy:[13.38886,52.517037]},
     {xy:[13.428555,52.523219]},
     {tags:true}
    )
   );

   isLive=true;
   render();

  }catch{
   if(!route){
    route=demo;
    isLive=false;
    render();
   }

   detail.textContent=txt.unavailable;

  }finally{
   external.disabled=false;
  }
 }

 external.onclick=async()=>{
  if(isLive){
   route=demo;
   isLive=false;
   render();
   return;
  }

  await loadBerlin();
 };

 stage.replaceChildren(
  svg,
  detail,
  legend,
  external,
  privacy,
  credit
 );

 render();

 // Berlin wird beim Öffnen der Startseiten-Vorschau geladen.
 await loadBerlin();
}
