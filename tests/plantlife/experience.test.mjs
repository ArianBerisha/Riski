import assert from 'node:assert/strict';
import test from 'node:test';
import {processStatus} from '../../src/plantlife/status.mjs';
import {operating} from '../../src/plantlife/operations.mjs';
test('overview distinguishes capacity shortfall, scheduled stop and failed circulation',()=>{
  const s={scenario:'normal',month:0,load:.8,proof:'unknown'},en=(_,e)=>e;
  const normal=operating(s);
  assert.equal(processStatus(normal,en),'Modelled cooling duty covered');
  assert.ok(normal.blocked.includes('proof')); // Capacity coverage never clears safety.
  assert.equal(processStatus(operating({...s,scenario:'fouled',load:1.2}),en),'Cooling capacity below demand');
  assert.equal(processStatus(operating({...s,scenario:'failed'}),en),'Coolant circulation stopped');
  assert.match(processStatus({...normal,maintenanceWindow:true,running:false},en),/^Maintenance window/);
});
test('numeric presentation keeps missing, exact zero and tiny nonzero values distinguishable',async()=>{
  globalThis.location=new URL('http://localhost/?lang=en');
  const {measure}=await import('../../src/platform/metrics.mjs');
  assert.equal(measure(null),'—');assert.equal(measure(NaN),'—');assert.equal(measure(0),'0.0');
  assert.notEqual(measure(.000001),'0.0');assert.equal(measure(12.345),'12.3');
});
