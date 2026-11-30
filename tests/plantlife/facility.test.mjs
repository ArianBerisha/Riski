import test from 'node:test';
import assert from 'node:assert/strict';
import {assets,condition,pipes,selectedPoint} from '../../src/plantlife/equipment.mjs';
import {diagram} from '../../src/plantlife/scene.mjs';
import {plantProjection} from '../../src/plantlife/projection.mjs';
import {operating} from '../../src/plantlife/operations.mjs';
class E{
  constructor(){this.attrs={};this.children=[]}
  setAttribute(k,v){this.attrs[k]=String(v)}
  append(...x){this.children.push(...x)}
}
test('one selection updates both diagrams, not the underlying operating state',()=>{
  globalThis.document={createElementNS:()=>new E()};
  const s={scenario:'worn',month:0,load:1,proof:'unknown'},r=operating(s);
  let selected='HX-101';const views=()=>['plant','pid'].map(mode=>diagram(mode,selected,r,s,'base',(de,en)=>en,id=>selected=id));
  const asset=(view,id)=>view.children.find(g=>g.attrs['data-asset']===id);
  try{
    for(const [from,id] of [[0,'P-101'],[1,'HX-101']]){
      asset(views()[from],id).onclick({preventDefault(){}});
      for(const diagram of views()){
        assert.equal(diagram.children.filter(g=>g.attrs['data-asset']).length,assets.length);
        assert.equal(asset(diagram,id).attrs['aria-current'],'true');
        assert.equal(asset(diagram,'P-101').attrs['data-state'],'degraded');
      }
    }
    for(const [,ids] of pipes)assert.ok(ids.every(id=>assets.some(a=>a.id===id)));
  }finally{delete globalThis.document}
});
test('selected trajectory drives maintenance interval, recovery and synchronized capacity',()=>{
  const s={scenario:'fouled',load:1,proof:'demo-pass'};
  const report=plantProjection(30,{...s,current:{scenario:s.scenario,action:'clean'}});
  const trace=report.scenarios.find(x=>x.id==='current').points;
  for(const {values:v} of trace){
    const r=selectedPoint(operating({...s,month:v.month},'clean'),v);
    assert.equal(r.cooling,v.capacity);assert.equal(r.energy,v.energy);assert.deepEqual(r.blocked,v.blocked);
    assert.equal(condition('HX-101',r,s.scenario,'clean',r.maintenanceWindow),v.service?'maintenance':'degraded');
  }
  assert.equal(trace[0].values.flow,0);assert.equal(trace[0].values.outlet,null);
  assert.ok(trace[0].values.blocked.includes('maintenance'));assert.ok(trace[1].values.flow>0);
  assert.equal(trace[1].values.uptime,4000/365-8);
});
test('failure is not maintenance clearance; standby requires explicit scenario; horizon stops',()=>{
  const trace=scenario=>plantProjection(30,{current:{scenario,action:'base'}}).scenarios.at(-1).points[0].values;
  assert.equal(trace('failed').flow,0);assert.ok(trace('standby').flow>0);assert.ok(trace('standby').blocked.includes('proof'));
  const outside=plantProjection(30,{startMonth:24,current:{scenario:'normal',action:'base'}}).scenarios.at(-1).points[1].values;
  assert.equal(outside.capacity,null);assert.deepEqual(outside.blocked,['horizon']);
});
