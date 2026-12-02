import {language} from './preferences.mjs';
import {identity,mark,navigation,languageLink,favicon} from './identity.mjs';
let preferences;try{preferences=globalThis.sessionStorage}catch{}
export const en=language(location.search,preferences)==='en';export const t=(de,english)=>en?english:de;
export const num=(v,n=2)=>Number(v).toLocaleString(en?'en':'de',{maximumFractionDigits:n});
export function node(tag,text){const e=document.createElement(tag);if(text!=null)e.textContent=text;return e}
export function link(text,url){const a=node('a',text);a.href=url.replace(/^engineering\.html(?=[?#]|$)/,'plantlife.html');return a}
export function button(text,fn){const b=node('button',text);b.type='button';b.onclick=fn;return b}
export function select(items){const e=node('select');for(const [v,s] of items)e.add(new Option(s,v));return e}
export function field(text,input){const e=node('label',text);e.append(input);return e}
export function shell(){const lang=en?'en':'de';document.documentElement.lang=lang;const header=document.querySelector('header'),pending=link(t('English','Deutsch'),'?lang='+(en?'de':'en')+location.hash);header.append(pending);identity(lang).then(cfg=>{header.replaceChildren(mark(cfg),navigation(cfg),languageLink(cfg));favicon(cfg);const page=cfg.edition.apps?.[location.pathname.split('/').pop()];if(page){document.title=page.title+' · RISKⁱ';const h=document.querySelector('main>h1');if(h)h.textContent=page.title;let m=document.querySelector('meta[name=description]');if(!m){m=node('meta');m.name='description';document.head.append(m)}m.content=page.description}}).catch(()=>{header.replaceChildren(link(t('Startseite','Home'),'index.html?lang='+lang),pending)});
 if(/\/(plantlife|industrial)\.html$/.test(location.pathname)){const aside=node('footer');aside.append(link('Industrial Intelligence','industrial.html?lang='+lang));document.body.append(aside)}
 const localTraining=location.port==='8765'&&['localhost','127.0.0.1'].includes(location.hostname);if(!localTraining&&globalThis.navigator?.serviceWorker)navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
