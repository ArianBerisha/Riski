import {language} from './preferences.mjs';
let preferences;
try{preferences=globalThis.sessionStorage}catch{}
export const en=language(location.search,preferences)==='en';
export const t=(de,english)=>en?english:de;
export const num=(v,n=2)=>Number(v).toLocaleString(en?'en':'de',{maximumFractionDigits:n});
export function node(tag,text){const e=document.createElement(tag);if(text!=null)e.textContent=text;return e}
export function link(text,url){const a=node('a',text);a.href=url;return a}
export function button(text,fn){const b=node('button',text);b.type='button';b.onclick=fn;return b}
export function select(items){const e=node('select');for(const [v,s] of items)e.add(new Option(s,v));return e}
export function field(text,input){const e=node('label',text);e.append(input);return e}
export function shell(){
  document.documentElement.lang=en?'en':'de';
  const lng=en?'?lang=en':'?lang=de',header=document.querySelector('header');
  const logo=link('','index.html'+lng);logo.className='brand';logo.setAttribute('aria-label','RISKⁱ');
  const word=node('span','RISK');word.className='wordmark';word.append(node('sup','i'),node('i'));logo.append(word);
  const nav=node('nav');nav.setAttribute('aria-label',t('Hauptnavigation','Main navigation'));
  for(const [name,path] of [['PlantLife','engineering.html'],['Mobility','mobility.html'],['Vision','vision.html'],[t('Über RISKⁱ','About'),'about.html']]){const a=link(name,path+lng+(path==='mobility.html'?'#journey':''));if(location.pathname.endsWith('/'+path))a.setAttribute('aria-current','page');nav.append(a)}
  const lang=new URL(location.href);lang.searchParams.set('lang',en?'de':'en');header.append(logo,nav,link(en?'Deutsch':'English',lang.href));
  // Retain the supporting lab link contextually, outside the four portfolio destinations.
  if(/\/(engineering|industrial)\.html$/.test(location.pathname)){const lab=link('Industrial Intelligence','industrial.html'+lng);if(location.pathname.endsWith('/industrial.html'))lab.setAttribute('aria-current','page');const aside=node('footer');aside.append(lab);document.body.append(aside)}
  const localTraining=location.port==='8765'&&['localhost','127.0.0.1'].includes(location.hostname);
  if(!localTraining&&globalThis.navigator?.serviceWorker)navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
