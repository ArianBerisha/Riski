import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {publicProject} from '../../src/plantlife/route-b/public-model.mjs';
import {projectState} from '../../src/plantlife/route-b/lab-state.mjs';
import {labMesh} from '../../src/plantlife/route-b/lab-geometry.mjs';
const source=readFileSync(new URL('../../data/plantlife/lab-public.json',import.meta.url),'utf8');
const raw=publicProject(JSON.parse(source)),model=projectState(raw);
test('public resource is facts only; does not distribute source artwork or private project payloads',()=>{
  assert.doesNotMatch(source,/data:image|\/app\/|https?:|@|pageImages|shutdown|interlock/i);
  assert.equal(raw.visibility,'public');assert.equal(raw.scenarios.length,0);
  for(const a of raw.assets){assert.equal(a.visibility,'public');for(const group of [a.fields,a.engineering,a.display])for(const f of Object.values(group))assert.equal(f.visibility,'public')}
  assert.equal(model.objects.size,35);assert.equal(model.connections.length,41);
});
test('all reviewed sheet occurrences resolve to persistent IDs; repeated and interface references survive',()=>{
  assert.deepEqual(model.sheets.map(s=>s.anchors.length),[4,14,8,2,5,6]);
  for(const s of model.sheets)for(const a of s.anchors){assert.ok(model.objects.has(a.id));assert.equal(a.review.status,'verified_label');assert.equal(model.sheetFor(a.id,s).page,s.page)}
  assert.equal(model.sheets[1].anchors.filter(a=>a.id==='PC0201').length,2);
  assert.match(model.sheets[4].anchors.find(a=>a.id==='ES0001').review.role,/interface/);
});
test('mesh uses original scene IDs and approximate geometry; unknown engineering dimensions remain null',()=>{
  const mesh=labMesh(model.placed);assert.equal(mesh.bounds.size,13);assert.ok(mesh.vertices.every(Number.isFinite));
  assert.deepEqual([...mesh.bounds.keys()],model.placed.map(a=>a.id));
  assert.equal(model.placed.filter(a=>a.display.geometryStatus.value==='conceptual').length,2);
  for(const a of raw.assets)for(const f of Object.values(a.engineering)){assert.equal(f.value,null);assert.equal(f.status,'missing')}
  assert.equal(model.objects.get('EN0601').fields['Thermische Leistung'].status,'assumed');
  assert.equal(raw.assets.filter(a=>a.conflicts?.some(c=>c.resolution===null)).length,3);
});
