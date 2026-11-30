import test from 'node:test';
import assert from 'node:assert/strict';
import {benchmarks} from '../../src/classic/benchmark.mjs';
import {reviewedRates} from '../../src/classic/reviewed.mjs';
test('network rate from actual count and measured traffic reproduces each rounded DfT Table 2 reference',()=>{
 for(const r of benchmarks){assert.equal(Math.round(r.estimate*1e9*1.609344),r.publishedPerBillionVehicleMiles);assert.equal(r.use,'network-benchmark-only');assert.equal(r.interval,null);assert.ok(!reviewedRates.some(p=>p.modeId===r.modeId))}
});
