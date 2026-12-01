const params=new URLSearchParams(location.search);
const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
if(local && params.get('project')==='review'){
  await import('./evidence-view.mjs');
}else if(params.has('baseline')){document.querySelector('h1').textContent='Reactor Cooling Loop';const back=document.createElement('a'),url=new URL(location.href);url.searchParams.delete('baseline');back.href=url.href;back.textContent='PlantLife Intelligence';document.querySelector('main').prepend(back);await import('../studio.mjs')}
else if(params.get('revision')==='B1'){await import('./workspace.mjs')}
else{
  await import('./planner.mjs');
  if(local){const a=document.createElement('a'),url=new URL(location.href);url.searchParams.set('project','review');a.href=url.href;a.textContent=document.documentElement.lang==='en'?'Open local engineering project':'Lokales Anlagenprojekt öffnen';document.getElementById('notice').after(a)}
}
