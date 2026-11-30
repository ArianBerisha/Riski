import {en} from './ui.mjs';
const url=new URL(location.href);
if(url.searchParams.get('classic')==='1'){location.replace('./classic.html'+(en?'?lang=en':'')+url.hash)}else{
 document.documentElement.lang=en?'en':'de';const toggle=document.getElementById('language');url.searchParams.set('lang',en?'de':'en');toggle.href=url.href;toggle.textContent=en?'Deutsch':'English';toggle.lang=en?'de':'en';
 if(en){for(const e of document.querySelectorAll('[data-en]'))e.textContent=e.dataset.en;for(const a of document.querySelectorAll('#modules a')){const to=new URL(a.href);to.searchParams.set('lang','en');a.href=to.href}}
 if(navigator.serviceWorker)navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
