import {destination} from './records.mjs';
const old=new URL(location.href),u=new URL('mobility.html',old);u.search=old.search;u.hash=old.pathname.endsWith('/routes.html')?'journey':destination(old.hash);if(!u.searchParams.has('lang')){try{const saved=localStorage.r8l;if(saved==='de'||saved==='en')u.searchParams.set('lang',saved)}catch{}}location.replace(u.href);
