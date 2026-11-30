import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {catalog,assess} from '../../src/mobility/model.mjs';
const d=await catalog(readFileSync(new URL('../../data/registry.json',import.meta.url)));
const car={id:'a',mode:'car',n:20,road:'urban',belt:'unknown',seat:'front',age:'mid',esc:false};
const bike={id:'b',mode:'bicycle',n:20};
test('v8.2 urban: individual and daily death remain distinct',()=>{
  const {death}=assess([car],d).endpoints;
  assert.equal(death.covered[0].value,3.999999920000001e-8);
  assert.equal(death.totalValue,3.999999920178965e-8);
});
test('zero, missing, invalid and empty are distinct',()=>{
  assert.equal(assess([{...car,n:1e-12}],d).endpoints.death.totalValue,2.0000000000000002e-21);
  assert.equal(assess([{...car,n:0}],d).endpoints.death.totalValue,0);
  for(const n of [null,'',NaN,-1,Infinity]) assert.equal(assess([{...car,n}],d).state,'invalid');
  assert.equal(assess([],d).state,'empty');
  assert.equal(assess([bike],d).endpoints.death.status,'notEstimable');
  assert.equal(assess([{...bike,n:0}],d).endpoints.death.status,'notEstimable');
});
test('partial has no total, records the excluded activity and survives JSON',()=>{
  const r=JSON.parse(JSON.stringify(assess([car,bike],d))).endpoints.death;
  assert.equal(r.status,'partial'); assert.ok(!('totalValue' in r));
  assert.equal(r.coveredValue,assess([car],d).endpoints.death.totalValue);
  assert.deepEqual(r.excluded,[{id:'b',reason:'noRate'}]);
});
test('all catalog modes: status is endpoint-specific; motorcycle unit conflict blocks death',()=>{
  for(const m of d.modes){
    const r=assess([{...car,mode:m.id}],d).endpoints;
    assert.equal(r.death.status,['car','train','bus','plane'].includes(m.id)?'estimated':'notEstimable',m.id);
    for(const k of ['crash','minor','serious'])assert.equal(r[k].status,m.id==='car'?'estimated':'notEstimable');
    if(m.id==='motorcycle')assert.equal(r.death.excluded[0].reason,'unitConflict');
  }
});
test('unexpected catalog bytes, invalid car attributes and duplicate IDs rejected',async()=>{
  await assert.rejects(catalog(new Uint8Array([0])));
  assert.equal(assess([{...car,road:'invalid'}],d).state,'invalid');
  assert.equal(assess([car,car],d).state,'invalid');
  assert.equal(assess([car,car],d).state,'invalid');
});
