import test from 'node:test';
import assert from 'node:assert/strict';
import {simulate,compare} from '../../src/plantlife/model.mjs';
test('missing and failed safety evidence exclude all actions',()=>{
  for(const proof of ['unknown','failed'])for(const r of compare({proof})){
    assert.ok(r.blocked.includes('proof'));assert.equal(r.front,false);
  }
});
test('cleaning changes HX condition and flow, not pump condition',()=>{
  const b=simulate(),c=simulate({},'clean');
  assert.ok(c.hx>b.hx && c.flow>b.flow && c.cooling>b.cooling);assert.equal(c.pump,b.pump);
});
test('lower energy does not trump capacity or downtime constraints',()=>{
  const s={proof:'demo-pass',load:1.2};
  const speed=compare(s).find(x=>x.action==='speed');
  assert.ok(speed.energy<simulate(s).energy && speed.blocked.includes('capacity') && !speed.front);
  assert.ok(simulate({},'replace').blocked.includes('availability'));
});
test('stress envelope and outlook are deterministic and finite across slider range',()=>{
  for(const month of [0,12,24])for(const load of [.8,1,1.2])for(const r of compare({month,load})){
    assert.ok(Object.values(r).filter(x=>typeof x==='number').every(Number.isFinite));
    assert.ok(simulate({month,load,trend:.75},r.action).life>=simulate({month,load,trend:1.25},r.action).life);
  }
  assert.throws(()=>simulate({month:-1}));assert.throws(()=>simulate({},'other'));
});
test('synthetic gate allows only feasible candidates on front',()=>{
  const r=compare({proof:'demo-pass'});
  assert.ok(r.some(x=>x.front));assert.ok(r.filter(x=>x.front).every(x=>!x.blocked.length));
});
