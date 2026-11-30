import test from 'node:test';
import assert from 'node:assert/strict';
import {serviceStudy} from '../../src/plantlife/route-b/service-model.mjs';
test('standby branch fittings do not acquire duty hours while isolated; static vessel exposure stays unknown',()=>{const r=serviceStudy({mode:'normal',month:6,proof:'unknown',reserve:false});assert.equal(r.asset('XV-101B').hours,0);assert.equal(r.asset('LT-101').hours,null);assert.equal(r.asset('P-101A').hours,10000)});
