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
  const lang=new URL(location.href);lang.searchParams.set('lang',en?'de':'en');
  header.append(logo,link('Mobility','routes.html'+lng),link('PlantLife','engineering.html'+lng),link(en?'Deutsch':'English',lang.href));
  if(globalThis.navigator?.serviceWorker)navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
