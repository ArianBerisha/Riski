// home.mjs loads this module on demand. Use explicit imports so the public
// dependency audit sees the same model assembly as the browser.
import {publicProject} from '../plantlife/route-b/public-model.mjs';
import {labRevision} from '../plantlife/route-b/lab-revision.mjs';
import {stations} from '../plantlife/route-b/lab-stations.mjs';
import {projectState} from '../plantlife/route-b/lab-state.mjs';

async function model() {
  const res = await fetch(new URL('../../data/plantlife/lab-public.json', import.meta.url));
  if (!res.ok) throw Error('public model');
  return projectState(stations(labRevision(publicProject(await res.json()))));
}
export async function preview(canvas,onFailure){const [m,{spatialRoutes},{labScene}]=await Promise.all([model(),import('../plantlife/route-b/lab-routes.mjs'),import('../plantlife/route-b/lab-scene.mjs')]);const scene=labScene(canvas,m.placed,id=>scene.focus([id]),onFailure,spatialRoutes(m.objects,m.connections));scene.rebuild({walls:'frame'});scene.focus([],'full');return scene}
export async function still(canvas){const [m,{paintStill}]=await Promise.all([model(),import('./lab-still.mjs')]);paintStill(canvas,m)}
