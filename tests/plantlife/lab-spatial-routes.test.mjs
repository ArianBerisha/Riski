import test from 'node:test';
import assert from 'node:assert/strict';
import {spatialRoutes,routeMesh,pointAlong} from '../../src/plantlife/route-b/lab-routes.mjs';
import {labMesh} from '../../src/plantlife/route-b/lab-geometry.mjs';
const asset=(id,p)=>({id,display:p?{position:{value:p},dimensions:{value:[1,1,1]},rotation:{value:[0,0,0]}}:{}});
const items=[asset('A',[0,0,0]),asset('B',[3,0,2]),asset('C',null)],objects=new Map(items.map(a=>[a.id,a]));
const edge=(id,m,to='B',status='documented')=>({id,relation:{value:['A',to,m],status,source:'D:fixture'}});
const edges=[edge('h','Wasserstoff'),edge('e','Strom'),edge('s','Füllstandsignal'),edge('u','Luft','C'),edge('v','H₂-Versorgungsoption'),edge('x','Abgas','B','assumed')];
const routes=spatialRoutes(objects,edges),placed=routes.filter(r=>r.points.length);
test('one record per evidence edge; no routes for options, missing placement or undocumented links',()=>{
 assert.equal(routes.length,edges.length);assert.deepEqual(placed.map(r=>r.kind),['pipe','tray','signal']);
 routes.forEach((r,i)=>assert.equal(r.evidence,edges[i].relation));assert.deepEqual(routes.slice(3).map(r=>r.spatialStatus),['unrouted','unrouted','unrouted']);
});
test('distinct display ports, overhead orthogonal path, exact animation endpoints',()=>{
 assert.equal(new Set(placed.flatMap(r=>r.ports.map(p=>p.id))).size,6);
 for(const r of placed){assert.equal(r.spatialStatus,'assumed');assert.equal(r.ports[0].engineeringPort,null);assert.deepEqual(pointAlong(r.points,0),r.ports[0].point);
 assert.ok(Math.hypot(...pointAlong(r.points,1).map((v,i)=>v-r.ports[1].point[i]))<1e-8);
 assert.ok(r.points.some(v=>v[1]>1));r.points.slice(1).forEach((p,i)=>assert.equal(p.filter((v,k)=>v!==r.points[i][k]).length,1))}
});
test('route solids use finite WebGL triangles and non-asset IDs',()=>{
 const m=routeMesh(placed,new Set(['h']));assert.ok(m.vertices.every(Number.isFinite));assert.equal(m.vertices.length%36,0);assert.ok(m.bounds.max[1]>1);
 for(let i=10;i<m.vertices.length;i+=12)assert.equal(m.vertices[i],0);assert.equal(routeMesh([]).bounds,null);
});
test('all seven new illustrative shapes plus bottle bundles retain their own GPU ID',()=>{
 const ids=['BE0201','ES0002','RX0102','DX0101','DX0102','WT0301','EX0001','BE0202'],a=ids.map((id,i)=>asset(id,[i,0,0]));
 for(const [i,id] of ids.entries()){const m=labMesh(a,{allowed:new Set([id])});assert.ok(m.vertices.length>36*12);assert.ok(m.vertices.every(Number.isFinite));for(let j=10;j<m.vertices.length;j+=12)assert.equal(m.vertices[j],i+1)}
});
