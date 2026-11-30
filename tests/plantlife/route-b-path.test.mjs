import test from 'node:test';
import assert from 'node:assert/strict';
import {lines} from '../../src/plantlife/route-b/network.mjs';
import {connectedPaths,tracePath} from '../../src/plantlife/route-b/paths.mjs';
test('a disconnected exchanger or closed path cannot carry flow',()=>{
 assert.equal(connectedPaths(lines.filter(l=>l.id!=='L-108'),'normal','A').primary.length,0);
 assert.equal(connectedPaths(lines.filter(l=>l.id!=='L-203'),'normal','A').utility.length,0);
 assert.equal(connectedPaths(lines,'isolated','A').primary.length,0);
});
test('never silently solve a meshed split with a series-path model',()=>{
 assert.throws(()=>tracePath(lines.filter(l=>['A','B','primary'].includes(l.path)),'J-101','J-101'),/flow split/);
});
