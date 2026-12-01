import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {publicProject} from '../../src/plantlife/route-b/public-model.mjs';
import {projectState} from '../../src/plantlife/route-b/lab-state.mjs';
import {labMesh} from '../../src/plantlife/route-b/lab-geometry.mjs';
const m=projectState(publicProject(JSON.parse(readFileSync(new URL('../../data/plantlife/lab-public.json',import.meta.url)))));
test('all equipment parts remain filterable under their original GPU identity',()=>{
 for(const [i,a] of m.placed.entries()){
  const mesh=labMesh(m.placed,{allowed:new Set([a.id])});assert.deepEqual([...mesh.bounds.keys()],[a.id]);assert.ok(mesh.vertices.every(Number.isFinite));
  for(let j=10;j<mesh.vertices.length;j+=12)assert.equal(mesh.vertices[j],i+1);
  if(!['room','partition','zone'].includes(a.display.primitive.value))assert.ok(mesh.vertices.length>36*12,a.id);
 }
});
