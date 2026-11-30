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
  const lng=en?'?lang=en':'',header=document.querySelector('header');
  const logo=link('','platform.html'+lng);logo.className='brand';logo.setAttribute('aria-label','RISKⁱ');
  const word=node('span','RISK');word.className='wordmark';word.append(node('sup','i'),node('i'));logo.append(word);
  const nav=node('nav');nav.setAttribute('aria-label',t('Produkte','Products'));
  for(const [name,path,dev] of [['Classic Mobility','classic.html'],['PlantLife Intelligence','engineering.html',true],['Mobility Intelligence','routes.html',true]]){
    const a=link(name,path+lng);if(dev)a.append(node('small',t('Entwicklung','Development')));else a.style.fontWeight='700';
    if(location.pathname.endsWith('/'+path))a.setAttribute('aria-current','page');nav.append(a);
  }
  if(/\/(engineering|industrial)\.html$/.test(location.pathname)){const lab=link('Industrial Intelligence','industrial.html'+lng);if(location.pathname.endsWith('/industrial.html'))lab.setAttribute('aria-current','page');nav.append(lab)}
  const lang=new URL(location.href);lang.searchParams.set('lang',en?'de':'en');header.append(logo,nav,link(en?'Deutsch':'English',lang.href));
  const localTraining=location.port==='8765'&&['localhost','127.0.0.1'].includes(location.hostname);
  if(!localTraining&&globalThis.navigator?.serviceWorker)navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
