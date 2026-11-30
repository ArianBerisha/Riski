import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {catalog} from '../../src/mobility/model.mjs';
import {evidenceIndex,availability,statusLabels} from '../../src/classic/evidence.mjs';
import {evaluateDay} from '../../src/classic/assessment.mjs';
import {project} from '../../src/classic/trajectory.mjs';
import {deriveCandidate} from '../../src/classic/derive.mjs';
import {reviewedRates,observations,units} from '../../src/classic/reviewed.mjs';
const bytes=n=>readFileSync(new URL('../../data/'+n+'.json',import.meta.url));
const d=await catalog(bytes('registry')),params=JSON.parse(bytes('parameters')),archive=JSON.parse(bytes('browser_registry')),rows=evidenceIndex(d,params,archive);
const a=(mode,n,unit,studyId)=>({id:mode,mode,n,unit,studyId});
const run=(xs,rs=rows)=>evaluateDay(xs,d,rs).endpoints;
test('DfT published pedestrian mile independently checks both endpoints and their separation',()=>{
 const e=run([a('walk',1.609344,'person_km')]);assert.ok(Math.abs(e.death.totalValue+Math.expm1(-27e-9))<1e-21);assert.ok(Math.abs(e.reportedCasualty.totalValue+Math.expm1(-1291e-9))<1e-19);assert.equal(e.serious.totalValue,null);assert.equal(e.death.rateInterval,undefined);assert.equal(observations.find(r=>r.modeId==='walk').fatalities,405);
});
test('cohort requires explicit ID, correct mode and exact exposure; CI is a fixed-rate projection',()=>{
 const id='ENG-0709-cycle-M17to20-h';for(const activity of [a('bicycle',1,'person_hour'),a('bicycle',1,'person_km',id),a('ebike',1,'person_hour',id)])assert.equal(run([activity]).death.totalValue,null);
 const e=run([a('bicycle',2,'person_hour',id)]).death;assert.ok(Math.abs(e.totalValue+Math.expm1(-.48e-6))<1e-19);const p=project(e,7,3).at(-1);assert.ok(Math.abs(p.lower+Math.expm1(-.12e-6*2*3))<1e-19);assert.ok(Math.abs(p.upper+Math.expm1(-.45e-6*2*3))<1e-19);
 assert.equal(run([a('walk',1,'person_km'),a('bicycle',2,'person_hour',id)]).death.rateInterval,undefined);
});
test('ski runs give only the study-specific injury outcome',()=>{const e=run([a('ski',1,'skier_run','ES-1314-snowpark-feature-v1')]);assert.equal(e.death.totalValue,null);assert.ok(Math.abs(e.snowparkInjury.totalValue+Math.expm1(-.0009))<1e-16)});
for(const m of ['walk','bicycle','ebike','scooter'])test('admitted matching test-only rate resolves for '+m,()=>{const r={...reviewedRates[0],id:'test-'+m,modeId:m,estimate:.01};const index=evidenceIndex(d,params,archive,[r]);assert.ok(run([a(m,2,'person_km')],index).death.totalValue>0);assert.equal(run([a(m,2,'vehicle_km')],index).death.totalValue,null)});
test('source status labels distinguish registered evidence from missing evidence',()=>{for(const [mode,expected] of Object.entries({walk:'empirical',car:'research',ebike:'eventsOnly',scooter:'insufficient',van:'incompatible',boat:'notIdentified'}))assert.equal(availability(rows.get(mode)),expected);assert.equal(Object.keys(statusLabels).length,8);assert.ok(Object.values(statusLabels).every(x=>x.length===2));assert.equal(availability({status:'proxy'}),'proxy');assert.equal(availability({observations:[{measuredExposure:100}]}),'exposureOnly')});
const shared={modeId:'walk',geography:'fixture',period:'fixture period',population:'fixture cohort',role:'pedestrian',inclusion:'same open-road journeys',territorialBasis:'territorial',sourceUrl:'https://example.invalid/',locator:'fixture row'};
for(const unit of units)test('observation join preserves denominator '+unit,()=>{const event={...shared,kind:'observed-events',id:'n',count:2,outcome:'fatality',expectedUnit:unit},exposure={...shared,kind:'measured-exposure',id:'e',amount:200,unit};const p=deriveCandidate(event,exposure);assert.equal(p.estimate,.01);assert.equal(p.unit,unit);assert.equal(p.decision,'requires-review');assert.equal(p.interval,null);assert.throws(()=>deriveCandidate(event,{...exposure,period:'other'}));assert.throws(()=>deriveCandidate(event,{...exposure,amount:0}));assert.throws(()=>deriveCandidate(event,{...exposure,territorialBasis:'residents'}));assert.equal(deriveCandidate({...event,count:0},exposure).zeroEvents,true)});
