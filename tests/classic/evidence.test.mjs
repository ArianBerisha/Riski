import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {evidenceIndex} from '../../src/classic/evidence.mjs';
import {evaluateDay} from '../../src/classic/assessment.mjs';
import {project,cumulative} from '../../src/classic/trajectory.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../../data/'+p+'.json',import.meta.url)));
const d=read('registry'),params=read('parameters'),archive=read('browser_registry'),rows=evidenceIndex(d,params,archive);
const make=(mode,n=12)=>({id:mode,mode,n,road:'urban',seat:'front',age:'mid',belt:'unknown',esc:false}),run=a=>evaluateDay(a,d,rows);
const close=(a,b)=>assert.ok(Math.abs(a-b)<=1e-12*Math.abs(b),`${a} vs ${b}`);
const perKm={car:.4/1e6*5/1000,bus:.24/1e9,train:.09/1e9,plane:.08/1e9,walk:27/(1.609344e9)};
for(const m of d.modes)test('activity → parameter → endpoint → trace: '+m.id,()=>{
  const result=run([make(m.id)]),end=result.endpoints.death,row=rows.get(m.id);
  assert.equal(result.trace[0].unit,m.exposure_unit);assert.equal(result.trace[0].candidateId,row.parameter.parameter_id);
  if(Object.hasOwn(perKm,m.id)){assert.ok(end.totalValue>0);close(end.totalValue,-Math.expm1(-12*perKm[m.id]));assert.equal(end.covered[0].id,m.id);assert.equal(result.trace[0].parameterId,row.activeId);assert.equal(run([make(m.id,0)]).endpoints.death.totalValue,0)}
  else{assert.equal(end.totalValue,null);assert.equal(end.coveredValue,null);assert.equal(end.excluded[0].reason,m.id==='motorcycle'?'unitConflict':'noRate');assert.equal(result.trace[0].parameterId,null)}
  assert.equal(result.endpoints.serious.status,m.id==='car'?'estimated':'notEstimable');
});
test('walking is included; e-bike remains a named exclusion',()=>{const full=run([make('walk'),make('bus')]);close(full.endpoints.death.totalValue,-Math.expm1(-12*(perKm.walk+perKm.bus)));const r=run([make('walk'),make('ebike')]);assert.equal(r.endpoints.death.status,'partial');assert.equal(r.endpoints.death.totalValue,null);assert.equal(r.endpoints.death.excluded[0].id,'ebike');assert.deepEqual(project(run([make('ebike')]).endpoints.death,30,7),[]);assert.ok(project(r.endpoints.death,30,7).at(-1).p>0)});
test('role/service splits, missing quantity, invalid IDs and denominator mismatch',()=>{for(const k of ['car_driver','car_passenger','rail_regional','rail_distance','bus_only','coach'])assert.equal(rows.get(k).status,'notSeparated');assert.equal(run([{...make('bus'),unit:'vehicle_km'}]).endpoints.death.totalValue,null);assert.equal(run([make('bus',null)]).endpoints.death.excluded[0].reason,'missingExposure');assert.equal(run([make('bus'),make('bus')]).state,'invalid');assert.equal(run([]).state,'empty')});
test('repeating profiles accumulates hazards, not summed probabilities',()=>{const endpoint=run([make('bus',8e7),make('train',3e7)]).endpoints.death;const path=project(endpoint,365,3);assert.equal(path[0].p,0);assert.equal(path[7].repeats,3);close(path[7].p,1-Math.exp(-3*(8e7*perKm.bus+3e7*perKm.train)));assert.ok(path.every((p,i)=>p.p<=1&&(!i||p.p>=path[i-1].p)));assert.equal(cumulative([1],0),0);assert.equal(cumulative([1],1),1);assert.ok(cumulative([1e-25],1)>0);assert.throws(()=>project(endpoint,30,8))});
test('a stale or unmatched direct-rate record is not an allowed estimate',()=>{const bad=params.map(p=>p.mode_id==='bus'?{...p,rate:p.rate*2}:p);assert.equal(evidenceIndex(d,bad,archive).get('bus').status,'unverified')});
