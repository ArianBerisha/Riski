import test from 'node:test';
import assert from 'node:assert/strict';
import {objects,lines,groups} from '../../src/plantlife/route-b/network.mjs';
import {solve} from '../../src/plantlife/route-b/solver.mjs';
import {model3D,tags,index,stride,route,dot} from '../../src/plantlife/route-b/spatial.mjs';
import {fit,initial,frame,project,orbit,zoom,pan,blend} from '../../src/plantlife/route-b/orbit.mjs';
import {stateBytes} from '../../src/plantlife/route-b/twin.mjs';
const fixture=solve({}),m=model3D(fixture);
test('every triangle has one pick ID, finite vertices and a bounded state texture address',()=>{
 assert.equal(m.bounds.size,objects.size);assert.equal(tags.length,objects.size+1);assert.ok(tags.length<=128);assert.equal(m.vertices.length%(stride*3),0);
 const seen=new Set();assert.ok(m.vertices.every(Number.isFinite));
 for(let i=0;i<m.vertices.length;i+=stride*3){const id=m.vertices[i+10];assert.equal(id,m.vertices[i+stride+10]);assert.equal(id,m.vertices[i+2*stride+10]);if(id)seen.add(tags[id])}
 assert.deepEqual(seen,new Set(objects.keys()));for(const b of m.bounds.values())for(let j=0;j<3;j++)assert.ok(b.max[j]>b.min[j]);
});
test('3D swept routes retain flow direction and L-109 resizing does not change calculation length',()=>{
 const large=model3D(solve({},'resize'));for(const l of lines){const r=m.routeInfo.get(l.id);assert.ok(r.points.length>=2&&r.radius>0);assert.deepEqual(r.points,route(l));assert.deepEqual(large.routeInfo.get(l.id).points,r.points);
 if(l.id==='L-109')assert.equal(large.routeInfo.get(l.id).radius/r.radius,1.25);else assert.equal(large.routeInfo.get(l.id).radius,r.radius)}assert.equal(objects.get('L-109').length,24);
});
test('GPU flow channel tracks both circuits and goes quiet at isolation',()=>{
 for(const mode of ['normal','transfer','failed','maintenance','isolated','fouled']){const r=solve({mode}),s=stateBytes(r,new Set());for(const l of lines)assert.equal(s[index.get(l.id)*4+2]>0,r.line[l.id].q>0)}
 const b=stateBytes(solve({mode:'transfer'}),new Set());assert.equal(b[index.get('P-101A')*4+1],2);assert.equal(b[index.get('L-104A')*4+2],0);assert.ok(b[index.get('L-104B')*4+2]>0);
});
test('selection, connected equipment, intervention and alarm are independent channels',()=>{
 const b=stateBytes(solve({},'resize'),new Set(['L-109'])),i=index.get('L-109')*4;
 assert.equal(b[i],255);assert.equal(b[i+3],255);assert.equal(b[index.get('HX-101')*4],128);assert.equal(b[index.get('J-101')*4],128);assert.equal(b[index.get('P-101A')*4],0);
 const f=stateBytes(solve({mode:'fouled'}),new Set(['HX-101']));assert.ok(f[index.get('HX-101')*4+1]>0);
});
for(const aspect of [.68,1.85])test(`perspective camera frames all tags and representative selections at aspect ${aspect}`,()=>{
 for(const ids of [[],['HX-101'],['FT-201'],groups.primary,groups.secondary]){const c=fit(m.bounds,ids,aspect,initial()),f=frame(c,aspect);assert.ok(Math.abs(dot(f.right,f.up))<1e-10);
 for(const id of ids.length?ids:objects.keys()){const b=m.bounds.get(id);for(const x of [b.min[0],b.max[0]])for(const y of [b.min[1],b.max[1]])for(const z of [b.min[2],b.max[2]]){const p=project([x,y,z],f);assert.ok(p&&Math.abs(p[0])<1&&Math.abs(p[1])<1,id)}}}
});
test('orbit, zoom, pan and interpolation use bounded perspective camera coordinates',()=>{const c=initial(),start=structuredClone(c);orbit(c,30,5000);assert.ok(c.el<Math.PI/2);zoom(c,.0001);assert.equal(c.dist,1.7);pan(c,40,-20,500);assert.notDeepEqual(c.target,start.target);assert.deepEqual(blend(start,c,0),start);const f=frame(c,1);assert.ok(project(c.target,f)[2]>0);assert.equal(project(f.eye,f),null)});
