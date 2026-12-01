import test from 'node:test';
import assert from 'node:assert/strict';
import {industrialMesh} from '../../src/plantlife/route-b/industrial-mesh.mjs';
import {labMesh} from '../../src/plantlife/route-b/lab-geometry.mjs';
const ids=['ES0001','BE0202','RX0101','EN0501','EN0601','EX0001','pv','zone-control'];
const f=value=>({value,source:'L:industrial-1'}),items=ids.map((id,i)=>({id,display:{position:f([i,.055,0]),rotation:f([0,0,0]),dimensions:f([1,1,1]),color:f([1,.1,.1]),primitive:f(id==='pv'?'panel':id==='zone-control'?'partition':'housing')}}));
test('fixture details are visible triangles of their original pick owner',()=>{for(const [i,id] of ids.entries()){const opts={allowed:new Set([id])},a=industrialMesh(items,opts),b=labMesh(items,opts);assert.ok(a.vertices.length>b.vertices.length,id);assert.deepEqual([...a.bounds.keys()],[id]);assert.ok(a.vertices.every(Number.isFinite));for(let j=10;j<a.vertices.length;j+=12)assert.equal(a.vertices[j],i+1)}});
test('renderer does not mutate field colors or source positions',()=>{const before=structuredClone(items);industrialMesh(items);assert.deepEqual(items,before)});
test('private review keeps the supplied material and original mesh',()=>{const a=structuredClone(items);for(const v of a)v.display.position.source='D:local';assert.deepEqual(industrialMesh(a),labMesh(a))});
