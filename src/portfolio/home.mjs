// Product modules mount only inside their own figure. No application shells or stored profiles.
export function productHome(main,sections,{el,link,lang,ui}){
 const t=(de,en)=>lang==='en'?en:de;
 for(const [i,s] of sections.entries()){
  const plant=s.preview==='plant',map=s.preview==='route';
  const section=el('section',null,plant?'product-lead hero':map?'product-route story':'concept story closing');section.id=s.id;
  const copy=el('div',null,'product-copy');copy.append(el(i?'h2':'h1',s.title),el('p',s.text));if(s.action)copy.append(link(s.action,s.href,plant?'cta':'action'));section.append(copy);main.append(section);
  if(!plant&&!map)continue;
  const fig=el('figure',null,'product-figure'),stage=el('div',null,'product-stage'),caption=el('figcaption',s.caption),status=el('p',ui.loading,'product-status');status.setAttribute('role','status');fig.append(stage,caption);stage.append(status);section.append(fig);
  if(plant){const canvas=el('canvas');canvas.tabIndex=0;canvas.setAttribute('aria-label',ui.controls);stage.prepend(canvas);let scene,dead=false,failed=false;
   const fail=async()=>{if(dead||failed)return;failed=true;scene?.dispose();stage.querySelector('.fit-lab')?.remove();const image=el('canvas');image.setAttribute('role','img');image.setAttribute('aria-label',s.title);canvas.replaceWith(image);caption.textContent=t('Wasserstoff-Reallabor · Gesamtansicht des räumlichen Planungsmodells.','Hydrogen research laboratory · full view of the spatial planning model.');status.hidden=false;status.textContent=ui.loading;try{const {still}=await import('./twin.mjs');if(dead)return;await still(image);status.hidden=true}catch{image.hidden=true;status.textContent=ui.failed}};
   import('./twin.mjs').then(({preview})=>preview(canvas,fail)).then(next=>{if(dead||failed){next.dispose();return}scene=next;status.hidden=true;const fit=el('button',t('Gesamtansicht','Fit laboratory'),'fit-lab');fit.onclick=()=>scene.focus([],'full');stage.append(fit)}).catch(fail);
   window.addEventListener('pagehide',e=>{if(!e.persisted){dead=true;if(!failed)scene?.dispose()}});
  }else{const draw=()=>import('./route-preview.mjs').then(m=>m.routePreview(stage,caption,s.caption,t)).catch(()=>{status.hidden=false;status.textContent=t('Karte nicht verfügbar. Die Fahrt lässt sich in Mobility öffnen.','Map unavailable. Open Mobility to explore a journey.')});if('IntersectionObserver' in window){const obs=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){obs.disconnect();draw()}},{rootMargin:'80px'});obs.observe(stage)}else draw()}
 }
}
