import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {demoProvider,liveProvider,osrm} from '../../src/routes/providers.mjs';
import {viewport} from '../../src/routes/viewport.mjs';
import {enrich,taggedRoad} from '../../src/routes/osm.mjs';
import {analyze} from '../../src/routes/analysis.mjs';
import {catalog} from '../../src/mobility/model.mjs';
import {operating,options} from '../../src/plantlife/operations.mjs';
const d=await catalog(readFileSync(new URL('../../data/registry.json',import.meta.url)));
const params={belt:'unknown',esc:false,seat:'front',age:'mid'};
test('typed demo addresses route over the fastest connected edges, reversible and editable',()=>{
  const search=q=>demoProvider.search(q)[0];const r=demoProvider.route(search('Werk'),search('term'));
  assert.equal(r.source,'DEMO');assert.equal(r.km,11);assert.equal(r.seconds,720);
  assert.equal(demoProvider.route(search('term'),search('Werk')).km,r.km);
  assert.equal(demoProvider.route(search('Dorf'),search('Nord')).km,4);
  const a=analyze(r.parts,params,d);
  assert.deepEqual(a.km,{urban:3,rural:4,motorway:4,unknown:0});assert.equal(a.contributions.size,3);
  assert.ok(analyze(r.parts,{...params,belt:'belted'},d).value<a.value);
});
const step={mode:'driving',name:'A',distance:1000,duration:50,geometry:{coordinates:[[11,48],[11.01,48]]},intersections:[{classes:['motorway']}]};
test('OSM exact-edge tags split distance without classifying adjacent or ambiguous roads',()=>{
  assert.equal(taggedRoad({highway:'primary',maxspeed:'50'}),'unknown');
  const p={coords:[[11,48],[11.01,48],[11.02,48]],road:'unknown',km:2,seconds:100};
  const w={geometry:[{lon:11,lat:48},{lon:11.01,lat:48}],tags:{'zone:traffic':'DE:urban'}};
  const r=enrich({parts:[p]},[w]);assert.deepEqual(r.parts.map(p=>p.road),['urban','unknown']);
  assert.equal(r.parts.reduce((n,p)=>n+p.km,0),2);
  assert.equal(enrich({parts:[p]},[w,{...w,tags:{'maxspeed:type':'DE:rural'}}]).parts[0].road,'unknown');
});
test('OSRM attributes, partial coverage and missing data: no inference or invented geometry',()=>{
  const route=steps=>osrm({code:'Ok',routes:[{distance:2000,duration:100,legs:[{steps}]}]});
  const r=route([step,{...step,intersections:[{}]}]);
  const a=analyze(r.parts,params,d);assert.equal(a.status,'partial');assert.equal(a.km.unknown,1);
  assert.equal(analyze(r.parts.slice(1),params,d).value,undefined);
  assert.throws(()=>route([{...step,geometry:{coordinates:[]}}]));assert.throws(()=>osrm({code:'NoRoute'}));
  assert.throws(()=>analyze([{road:'urban',km:-1}],params,d));
});
test('geocoding uses explicit encoded input, local cache, no silent fallback',async()=>{
  let calls=0;
  const p=liveProvider(async url=>{calls++;assert.ok(url.includes('Steg%202'));return {ok:true,json:async()=>({features:[{geometry:{coordinates:[11,48]},properties:{name:'Steg 2'}}]})}});
  assert.deepEqual(await p.search('Steg 2'),[{xy:[11,48],name:'Steg 2'}]);await p.search('Steg 2');assert.equal(calls,1);
  await assert.rejects(liveProvider(async()=>({ok:false,status:429})).search('A'),/429/);
});
test('map fits route to viewport; overlay and tile grid share projection',()=>{
  const lines=[step.geometry.coordinates],v=viewport(lines);
  assert.ok(v.tiles.length>0&&v.tiles.length<=12);
  for(const p of lines[0]){const [x,y]=v.xy(p);assert.ok(x>=0&&x<=640&&y>=0&&y<=360)}
  assert.ok(viewport(lines,0,4).xy(lines[0][0])[0]<v.xy(lines[0][0])[0]);
});
const s={scenario:'normal',month:0,load:1,proof:'demo-pass'};
test('pump failure is not free energy: no capacity, no outlook, no eligible option',()=>{
  const f={...s,scenario:'failed'},r=operating(f);
  assert.equal(r.flow,0);assert.equal(r.available,0);assert.equal(r.outlet,null);assert.equal(r.life,0);
  assert.ok(options(f).every(o=>!o.front&&o.blocked.includes('flow')));
  const standby=operating({...s,scenario:'standby'});assert.equal(standby.main,0);assert.ok(standby.standby&&standby.flow>0);
});
test('fouling, wear and interventions propagate into system results; safety is never weighted',()=>{
  const normal=operating(s),worn=operating({...s,scenario:'worn'}),f={...s,scenario:'fouled'};
  assert.ok(worn.flow<normal.flow);assert.ok(operating(f).cooling<normal.cooling);
  assert.ok(operating(f,'clean').cooling>operating(f).cooling);
  assert.ok(options({...s,proof:'unknown'}).every(r=>!r.front));assert.throws(()=>operating({...s,scenario:'invalid'}));
});
