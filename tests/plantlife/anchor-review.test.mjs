import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewedSheet} from '../../src/plantlife/route-b/lab-state.mjs';
test('only visually verified engineering tags can be selected; unresolved points stay listed',()=>{
  const pt=(id,review)=>({id,point:{status:'derived'},review});
  const sheet={unmapped:['no mapping'],anchors:[pt('label',{status:'verified_label',basis:'visual_original',source:'F:1',role:'interface reference'}),pt('unknown'),pt('bad',{status:'failed'}),pt('partial',{status:'verified_label'})]};
  const s=reviewedSheet(sheet);
  assert.deepEqual(s.anchors.map(a=>a.id),['label']);
  assert.deepEqual(s.unmapped,['no mapping','unknown · unresolved','bad · failed','partial · unresolved']);
  assert.equal(sheet.anchors.length,4);assert.equal(sheet.unmapped.length,1);
});
