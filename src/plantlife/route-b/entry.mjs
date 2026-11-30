const params=new URLSearchParams(location.search);
if(params.has('baseline')){document.querySelector('h1').textContent='Reactor Cooling Loop';const back=document.createElement('a'),url=new URL(location.href);url.searchParams.delete('baseline');back.href=url.href;back.textContent='PlantLife Intelligence';document.querySelector('main').prepend(back);await import('../studio.mjs')}
else if(params.get('revision')==='B1'){await import('./workspace.mjs')}
else{await import('./planner.mjs')}
