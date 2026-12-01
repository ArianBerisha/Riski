import test from 'node:test';
import assert from 'node:assert/strict';
import {readProject,envelopeMesh} from '../../src/plantlife/route-b/evidence.mjs';
const f=(value,status='synthetic',unit=null)=>({value,status,unit,source:'S:fixture',visibility:'uncertain',limitations:'Unit test only'});
function fixture(){
  const asset={id:'sample',visibility:'uncertain',fields:{label:f('Example')},engineering:Object.fromEntries(['position','rotation','dimensions'].map(k=>[k,f(null,'missing')])),display:{position:f([1,0,2],'synthetic','scene'),dimensions:f([2,4,6],'synthetic','scene'),rotation:f([0,90,0],'synthetic','deg'),geometryStatus:f('conceptual')}};
  return {format:'plantlife-review/1',documents:{S:{filename:'fixture',visibility:'uncertain',sha256:'0'.repeat(64)}},visibility:'uncertain',assets:[asset],connections:[],sheets:[]};
}
test('engineering null is not replaced by rotated display extents',()=>{
  const p=fixture(),m=readProject(p),mesh=envelopeMesh(m.placed);
  assert.equal(mesh.vertices.length,36*12);assert.ok(mesh.vertices.every(Number.isFinite));
  assert.ok(Math.abs(mesh.bounds.get('sample').min[0]+2)<1e-8);
  assert.equal(p.assets[0].engineering.position.value,null);
});
test('invalid field provenance, engineering/display units and identities fail closed',()=>{
  for(const change of [
    p=>delete p.assets[0].fields.label.visibility,p=>p.assets[0].fields.label.source='UNKNOWN:1',
    p=>p.assets[0].engineering.position.value=[0,0,0],p=>p.assets[0].display.dimensions.unit='m',
    p=>p.assets.push(p.assets[0]),p=>p.connections.push({id:'c',visibility:'uncertain',relation:f(['sample','other','heat'])}),
    p=>p.sheets.push({page:1,title:'Example',visibility:'uncertain',anchors:[{id:'sample',point:f([1.1,0])}],unmapped:[]})
  ]){const p=fixture();change(p);assert.throws(()=>readProject(p))}
});
