import assert from 'node:assert/strict';
import test from 'node:test';
import {normalizeRoute,evaluateJourney,defaultFactors} from '../../src/mobility/journey.mjs';
import {evaluateDay} from '../../src/classic/assessment.mjs';
import {historyRows} from '../../src/mobility/records.mjs';
const d={release:'test',modes:[{id:'car'}],car:{road:{urban:[.4,5],rural:[.19,23],motorway:[.08,15]},seat:{front:1},age:{mid:1},belt:{unknown:1,belted:.55},esc:.8,minor:.8,serious:.2}},rows=new Map([['car',{id:'car',status:'carModel',exposure_unit:'vehicle_km'}]]);
const raw={km:11,seconds:720,source:'DEMO',parts:[['urban',3],['rural',4],['motorway',4]].map(([road,km],i)=>({road,km,coords:[[10+i*.01,50],[10+(i+1)*.01,50]]}))};
test('Today: exposure and belt/ESC reach the established endpoint calculation',()=>{const calc=(extra)=>evaluateDay([{id:'a',mode:'car',n:10,road:'urban',...defaultFactors,...extra}],d,rows).endpoints.death;assert.ok(Math.abs(calc({}).totalValue-(-Math.expm1(-2e-8)))<1e-20);assert.ok(Math.abs(calc({belt:'belted',esc:true}).totalValue-(-Math.expm1(-2e-8*.55*.8)))<1e-20);assert.equal(calc({unit:'person_km'}).totalValue,null)});
test('Journey → history: three environments, reconciled distance and partial result',async()=>{const route=await normalizeRoute(raw);const r=evaluateJourney(route,d,rows);assert.equal(r.coveredKm,11);assert.ok(Math.abs(r.endpoints.death.totalValue-(-Math.expm1(-28.28e-9)))<1e-18);route.parts[1].road='unknown';const partial=evaluateJourney(route,d,rows);const [row]=historyRows([],[{at:'2026-01-02',assessment:partial}]);assert.equal(row.total,null);assert.ok(row.covered>0);assert.equal(row.coveredKm,7);assert.equal(row.units.vehicle_km,11);await assert.rejects(normalizeRoute({...raw,km:12}))});
