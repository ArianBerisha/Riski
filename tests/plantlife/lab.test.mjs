import test from 'node:test';
import assert from 'node:assert/strict';
import {projectState,isLoopback} from '../../src/plantlife/route-b/lab-state.mjs';
import {labMesh} from '../../src/plantlife/route-b/lab-geometry.mjs';
const f=(value,unit=null)=>({value,unit,status:value===null?'missing':'synthetic',source:'F:1',limitations:'test fixture',visibility:'uncertain'});
function project(){
  const asset=(id,sub)=>({id,visibility:'uncertain',fields:{Subsystem:f(sub),Bezeichnung:f(id)},engineering:{position:f(null,'m'),dimensions:f(null,'m'),rotation:f(null,'deg')},display:{position:f([0,0,0],'scene'),dimensions:f([1,1,1],'scene'),rotation:f([0,0,0],'deg'),geometryStatus:f('conceptual')}});
  return {format:'plantlife-review/1',visibility:'uncertain',documents:{F:{filename:'test',sha256:'0'.repeat(64),visibility:'uncertain'}},visibility:'uncertain',assets:[asset('A','s1'),asset('B','s2')],connections:[{id:'path',visibility:'uncertain',relation:f(['A','B','heat'])}],sheets:[{page:1,title:'fixture',visibility:'uncertain',anchors:[{id:'B',point:f([.3,.5])}],unmapped:['C']}],scenarios:[]};
}
test('filter and original-sheet lookup use the same persistent identity',()=>{
  const m=projectState(project());assert.deepEqual(m.matches('b','s2','heat').map(a=>a.id),['B']);assert.equal(m.sheetFor('B').page,1);assert.equal(m.sheetFor('A'),null);assert.deepEqual([...m.media.get('heat')],['A','B']);assert.deepEqual(m.links.get('B')[0].relation.value,['A','B','heat']);
});
test('subsystem filtering preserves GPU IDs and never invents engineering coordinates',()=>{
  const m=projectState(project()),mesh=labMesh(m.placed,{allowed:new Set(['B'])});assert.deepEqual([...mesh.bounds.keys()],['B']);assert.ok(mesh.vertices.length>0);for(let n=10;n<mesh.vertices.length;n+=12)assert.equal(mesh.vertices[n],2);assert.equal(m.objects.get('B').engineering.position.value,null);
});
test('walls, cylinder geometry and source-absent scenes',()=>{
  const p=project();p.assets[0].display.primitive=f('room');p.assets[0].display.parts=f([[0,0,0,2,.1,2],[0,0,1,2,1,.1]]);p.assets[1].display.primitive=f('tank');
  const {placed}=projectState(p);assert.ok(labMesh(placed).vertices.length>labMesh(placed,{walls:false}).vertices.length);
  assert.equal(labMesh(placed,{allowed:new Set()}).vertices.length,0);assert.ok(labMesh(placed).vertices.every(Number.isFinite));
});
test('invalid conflicts, missing evidence and dangling scenarios rejected',()=>{
  for(const change of [p=>p.assets[0].conflicts=[{resolution:'verified',visibility:'public',candidates:[f(1),f(2)]}],
    p=>p.scenarios=[{id:'s',visibility:'uncertain',title:f('scenario'),assets:f(['no']),inputs:f(null),validation:f('not_assessed')}],
    p=>p.assets[1].display.color={...f([0,0,0]),source:'unknown:1'},
    p=>p.assets[1].fields.Bezeichnung.visibility='unknown']){const p=project();change(p);assert.throws(()=>projectState(p))}
});
test('non-loopback hosts including Pages have no private file entry',()=>{
  for(const h of ['localhost','127.0.0.1','[::1]'])assert.ok(isLoopback(h));
  for(const h of ['localhost.example','example.github.io','10.0.0.2',''])assert.equal(isLoopback(h),false);
});
