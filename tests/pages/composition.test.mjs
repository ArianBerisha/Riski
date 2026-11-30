import test from 'node:test';
import assert from 'node:assert/strict';
import {categoryOf,composition} from '../../src/routes/composition.mjs';
test('raw OSM class does not supply a risk rate; links fold into their parent',()=>{const tagged=tag=>({road:'unknown',km:1,osm:{tags:{highway:tag}}});const parts=[tagged('primary'),tagged('primary_link'),tagged('unclassified'),{road:'unknown',km:2}];const c=composition(parts);assert.deepEqual(c.groups,[['primary',2],['unknown',2],['other',1]]);assert.equal(c.coverage,3/5);assert.equal(c.count,2);assert.equal(parts[0].road,'unknown')});
test('provider context is not a fabricated OSM tag; empty distance has no share',()=>{assert.equal(categoryOf({road:'motorway'}),'motorway');assert.equal(composition([]).coverage,null);assert.equal(composition([{road:'unknown',km:4}]).count,0)});
