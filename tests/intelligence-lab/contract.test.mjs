import test from 'node:test';
import assert from 'node:assert/strict';
import {generate} from '../../industrial/generate.mjs';
import {snapshot,channels} from '../../src/intelligence/context.mjs';
import {solve} from '../../src/plantlife/route-b/solver.mjs';
import {objects} from '../../src/plantlife/route-b/network.mjs';
import {localLab,api,taskFor} from '../../src/intelligence/client.mjs';
import {recent,remember} from '../../src/intelligence/session.mjs';
test('one snapshot contract resolves real project tags, transfer and missing observations',()=>{
 for(const [id] of Object.values(channels))assert.ok(objects.has(id),id);
 assert.equal(snapshot(solve({mode:'transfer'})).pump,'P-101B');assert.equal(snapshot(solve({mode:'maintenance'})).signals.hot_out_c,null);
 for(const mode of ['normal','wear','fouled','limited']){const r=solve({mode}),s=snapshot(r);assert.equal(s.signals.line_dp_kpa,r.line['L-109'].dp);assert.equal(s.signals.hx_dp_kpa,r.hxDp);assert.equal(s.provenance,'synthetic-solver')}
 assert.equal(taskFor('HX-101'),'hx');assert.equal(taskFor('SI-101A'),'pump');assert.equal(taskFor('P-101B'),null);
});
test('generator is deterministic, labels and interventions stay outside inference inputs',()=>{
 const a=generate(71);assert.deepEqual(a,generate(71));assert.equal(a.rows.length,1536);
 assert.deepEqual(Object.keys(a.rows[0].signals),Object.keys(channels));assert.equal(a.rows.filter(r=>r.mode==='maintenance').length,24);assert.ok(a.rows.some(r=>r.action==='clean'));assert.ok(a.rows.some(r=>r.action==='overhaul'));
});
test('Pages never probes local inference',async()=>{globalThis.location=new URL('https://example.test/Riski/engineering.html');const orig=globalThis.fetch;let count=0;globalThis.fetch=()=>{count++;throw Error()};try{await assert.rejects(api('status'),/Local service/);assert.equal(count,0);assert.ok(localLab(new URL('http://127.0.0.1:8765/industrial.html')));assert.ok(!localLab(new URL('http://localhost:9000/')))}finally{globalThis.fetch=orig}});
test('tab-local evidence history bounded and excludes real data',()=>{let value=null;globalThis.sessionStorage={getItem:()=>value,setItem:(_,s)=>value=s};try{for(let i=0;i<16;i++)remember({provenance:'synthetic-solver',n:i},{provenance:'synthetic-solver'},'normal');remember({provenance:'measured'},{provenance:'measured'},'normal');assert.equal(recent().length,12);assert.equal(recent()[0].result.n,15)}finally{delete globalThis.sessionStorage}});
