import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {catalog,assess} from '../../src/mobility/model.mjs';
import {highways,summarize,lower,mobilityProjection} from '../../src/routes/intelligence.mjs';
import {enrich} from '../../src/routes/osm.mjs';
import {plantProjection} from '../../src/plantlife/projection.mjs';
import {payload} from '../../src/prediction/series.mjs';
const d=await catalog(readFileSync(new URL('../../data/registry.json',import.meta.url)));
const params={belt:'unknown',esc:false,seat:'front',age:'mid'};
const edge={name:'Test',km:1,seconds:60,road:'unknown',coords:[[11,48],[11.01,48]]};
function tagged(tags){return enrich({parts:[edge]},[{id:123,tags,geometry:edge.coords.map(([lon,lat])=>({lon,lat}))}]).parts[0]}
test('all nine highway tags remain inspectable; only explicit rate contexts unlock a value',()=>{
  assert.equal(Object.keys(highways).length,9);
  for(const highway of Object.keys(highways)){
    const p=tagged({highway}),s=summarize([p],params,d,'OSRM');
    assert.equal(s.rows[0].metadata.id,123);assert.equal(s.rows[0].highway,highway);
    assert.equal(s.total!==null,highway==='motorway');
  }
  assert.equal(tagged({highway:'primary','source:maxspeed':'DE:rural'}).road,'rural');
});
test('segment, group and total call the verified kernel; partial comparisons cannot win',()=>{
  const p=tagged({highway:'primary','zone:traffic':'DE:rural'});
  const a=summarize([p],params,d,'OSRM'),b=summarize([{...p,km:2}],params,d,'OSRM');
  const expected=assess([{...params,mode:'car',road:'rural',id:'0',n:1}],d).endpoints.death;
  assert.equal(a.total,expected.totalValue);assert.equal(a.rows[0].value,expected.covered[0].value);
  assert.equal(a.groups[0].value,a.total);assert.equal(lower(a,b),'A');
  const c=summarize([p,edge],params,d,'OSRM');
  assert.equal(c.total,null);assert.equal(c.coverage,.5);assert.equal(c.rows[1].value,null);
  assert.equal(lower(c,b),null);assert.equal(lower(a,{...b,source:'DEMO'}),null);
});
test('static exposure projection matches repeated exposure; export retains provenance, units and null',()=>{
  const a=summarize([tagged({highway:'motorway'})],params,d,'OSRM');
  const r=mobilityProjection(a,d,30,7),base=r.scenarios[0].points;
  assert.equal(base.length,31);assert.equal(base[0].values.total,0);
  assert.equal(base[1].values.total,a.total*1e6);assert.ok(base[30].values.total>base[1].values.total);
  assert.ok(r.scenarios[1].points[30].values.total<base[30].values.total);
  const partial=mobilityProjection(summarize([edge],params,d,'OSRM'),d,30);
  const ex=JSON.parse(payload(partial,'total',['baseline'],10,'µMort'));
  assert.equal(ex.scenarios[0].points[10].values.total,null);assert.equal(ex.inputs.snapshot.catalog,d.release);
  assert.equal(ex.inspection.units,'µMort');assert.equal(ex.kind,'deterministic');
});
test('plant daily integration, failure, standby and uncertainty boundaries',()=>{
  const report=plantProjection(365,{load:1,eventDay:15,proof:'demo-pass'});
  const series=id=>report.scenarios.find(s=>s.id===id).points;
  for(const {points} of report.scenarios){
    assert.equal(points.length,366);assert.equal(points[0].values.energy,0);assert.equal(points[0].values.availability,null);
    for(let i=1;i<points.length;i++){assert.equal(points[i].day,i);assert.ok(points[i].values.energy>=points[i-1].values.energy)}
  }
  assert.ok(series('baseline')[365].values.pump<series('baseline')[0].values.pump);
  assert.ok(series('baseline')[365].values.fouling>series('baseline')[0].values.fouling);
  assert.equal(series('failure')[15].values.capacity,0);assert.equal(series('failure')[15].values.energy,series('failure')[14].values.energy);
  assert.ok(series('failure')[15].values.everBlocked);assert.ok(series('standby')[15].values.capacity>0);
  assert.ok(series('replacement')[0].values.co2>0);assert.equal(series('baseline')[0].values.co2,0);
  assert.ok(plantProjection(30).scenarios.every(s=>s.points.every(p=>p.values.everBlocked)));
});
