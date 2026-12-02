// Shared, local content and media; editorial and application layouts keep distinct behaviour.
import {localized} from '../portfolio/architecture.mjs';
const root=new URL('../../',import.meta.url),cache=new Map();
function json(path){if(!cache.has(path))cache.set(path,fetch(new URL(path,root)).then(r=>{if(!r.ok)throw Error(path);return r.json()}).catch(e=>{cache.delete(path);throw e}));return cache.get(path)}
export async function identity(lang){if(document.body.dataset.page==='home'&&!document.querySelector('link[data-brand-layout]')){const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.setAttribute('data-brand-layout','');sheet.href=new URL('src/portfolio/brand-layout.css',root).href;document.head.append(sheet)}const [edition,media]=await Promise.all([json(`content/portfolio/${lang}.json`),json('content/media.json')]);return {edition,media,lang}}
export function asset(path){if(typeof path!=='string'||!/^assets\/[\w./ -]+$/.test(path)||path.split('/').includes('..'))throw Error('Use a repository-relative assets/ path');return new URL(path,root).href}
export function mediaImage(record,lang){const img=document.createElement('img');img.src=asset(record.path);img.alt=record.alt?.[lang]??'';img.style.objectPosition=record.position||'50% 50%';return img}
export function mark({lang}){
 const a=document.createElement('a'),workspace=document.body.classList.contains('workspace');a.href=localized('index.html',location.href,lang);a.setAttribute('aria-label','RISKⁱ');a.className=workspace?'brand':'mark';
 const word=workspace?document.createElement('span'):a;if(workspace){word.className='wordmark';a.append(word)}word.textContent='RISK';const sup=document.createElement('sup');sup.textContent='i';const dot=document.createElement('i');dot.setAttribute('aria-hidden','true');word.append(sup,dot);return a;
}
export function navigation({edition,lang}){const nav=document.createElement('nav');nav.setAttribute('aria-label',edition.ui.nav);for(const n of edition.navigation){const a=document.createElement('a');a.textContent=n.label;a.href=localized(n.href,location.href,lang);if(new URL(a.href).pathname===location.pathname)a.setAttribute('aria-current','page');nav.append(a)}return nav}
export function languageLink({edition,lang}){const a=document.createElement('a'),other=lang==='de'?'en':'de';a.textContent=edition.ui.language;a.lang=a.hreflang=other;const sync=()=>{a.href=localized(location.href,location.href,other)};sync();addEventListener('hashchange',sync);return a}
// There is no separate approved favicon; never derive one from the reference artwork.
export function favicon(){document.querySelector('link[rel=icon][href$="riski-logo.jpeg"]')?.remove()}
