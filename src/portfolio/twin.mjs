// Load only after the visitor asks to see the actual project render. No private drawings.
export async function preview(canvas,onFailure){
 const root='../plantlife/route-b/';
 const [{publicProject},{labRevision},{stations},{projectState},{spatialRoutes},{labScene}]=await Promise.all(['public-model','lab-revision','lab-stations','lab-state','lab-routes','lab-scene'].map(n=>import(root+n+'.mjs')));
 const res=await fetch(new URL('../../data/plantlife/lab-public.json',import.meta.url));if(!res.ok)throw Error('public model');
 const m=projectState(stations(labRevision(publicProject(await res.json()))));
 const scene=labScene(canvas,m.placed,id=>scene.focus([id]),onFailure,spatialRoutes(m.objects,m.connections));scene.rebuild({walls:'frame'});scene.focus([],'full');return scene;
}
