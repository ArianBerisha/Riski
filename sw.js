// A coherent offline shell; no location queries or remote map requests are intercepted.
const base=self.registration.scope,prefix='riski-platform:'+base+':',version=prefix+'experience-2';
const files=['./','index.html','platform.html','classic.html','suite.html','src/platform/landing.mjs','src/foundation/shell.mjs','src/mobility/day.mjs','src/routes/map-view.mjs','platform.css','src/platform/intelligence.css','src/prediction/series.mjs','src/prediction/chart.mjs','src/plantlife/outlook.mjs','src/plantlife/projection.mjs','src/routes/outlook.mjs','src/routes/intelligence.mjs','design-tokens.css','routes.html','engineering.html','src/plantlife/facility.css','src/plantlife/facility.mjs','src/plantlife/equipment.mjs','src/plantlife/scene.mjs','src/plantlife/workbench.mjs','src/plantlife/status.mjs','src/plantlife/skid.mjs','src/plantlife/machinery.mjs','src/platform/metrics.mjs','app.js','styles.css','data/registry.json','manifest.webmanifest','docs/Personal_Quantitative_Risk_Assessment_PQRA.pdf','plantlife.html','src/platform/ui.mjs','src/platform/preferences.mjs','src/mobility/model.mjs','src/routes/providers.mjs','src/routes/osm.mjs','src/routes/viewport.mjs','src/routes/analysis.mjs','src/routes/workspace.mjs','src/plantlife/model.mjs','src/plantlife/view.mjs','src/plantlife/operations.mjs','src/plantlife/studio.mjs'];
const urls=new Set(files.map(p=>new URL(p,base).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll([...urls]))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==version&&k.startsWith(prefix)).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);u.search='';u.hash='';
  if(!urls.has(u.href))return;
  e.respondWith(fetch(e.request).catch(async()=>await (await caches.open(version)).match(u.href) || Response.error()));
});
