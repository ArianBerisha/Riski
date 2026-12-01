import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {readFileSync as read} from 'node:fs';
test('Pages cache is scope-local, keeps Mobility and excludes retired PlantLife and private data',async()=>{
  const base='https://example.github.io/Riski/',old='riski-platform:'+base+':plantlife-service-1',other='riski-platform:https://other.example/:v1',handlers={};
  let urls=[],removed=[],task;
  const source=read(new URL('../../sw.js',import.meta.url),'utf8');
  runInNewContext(source,{URL,self:{registration:{scope:base},addEventListener:(k,v)=>handlers[k]=v},caches:{open:async()=>({addAll:async u=>urls=u}),keys:async()=>[old,other],delete:async k=>removed.push(k)}});
  const event={waitUntil:t=>task=t};handlers.install(event);await task;handlers.activate(event);await task;
  assert.deepEqual(removed,[old]);assert.ok(urls.every(u=>u.startsWith(base)));
  for(const p of ['classic.html','routes.html','engineering.html','src/plantlife/route-b/lab-view.mjs'])assert.ok(urls.includes(base+p));
  assert.ok(!urls.some(u=>/route-b\/(?:planner|workspace|service-viewport)|hydrogen-lab\.json/.test(u)));
  for(const url of [base+'private.json',base+'src/plantlife/route-b/planner.mjs','blob:https://example.github.io/id'])handlers.fetch({request:{method:'GET',url},respondWith:()=>assert.fail('unexpected interception')});
});
