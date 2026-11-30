import test from 'node:test';
import assert from 'node:assert/strict';
import {admit} from '../../src/classic/reviewed.mjs';
import {evaluateDay} from '../../src/classic/assessment.mjs';
import {project} from '../../src/classic/trajectory.mjs';
// Test-only mathematical fixture. Not an empirical estimate; never registered in the app.
const rows=new Map([['walk',{id:'walk',exposure_unit:'person_km'}],['tram',{id:'tram',status:'noRate',exposure_unit:'person_km'}]]);
const r={modeId:'walk',id:'fixture',sourceTitle:'fixture',sourceUrl:'https://example.invalid/',locator:'fixture',population:'fixture',geography:'fixture',period:'fixture',studyDesign:'fixture',outcomeDefinition:'fixture',exposureDefinition:'fixture',quality:'fixture',transferNotes:'fixture',reviewer:'test',status:'reviewed',sourceType:'primary-study',publicationYear:2000,outcome:'fatality',unit:'person_km',estimate:.02,interval:{lower:.01,upper:.04,level:.95,method:'fixture'}};
test('reject incompatible source or limits before any calculation',()=>{for(const patch of [{unit:'person_hour'},{sourceType:'synthetic'},{locator:''},{interval:{...r.interval,upper:.001}}])assert.throws(()=>admit({...r,...patch},rows))});
test('two legs sharing one parameter reuse the same bound; missing legs suppress joint bounds',()=>{const index=new Map(rows);index.set('walk',admit(r,rows));const a=[{id:'one',mode:'walk',n:1},{id:'two',mode:'walk',n:2}];const end=xs=>evaluateDay(xs,{release:'fixture'},index).endpoints.death;const p=project(end(a),7,3).at(-1);assert.equal(p.lower,-Math.expm1(-.01*3*3));assert.equal(p.upper,-Math.expm1(-.04*3*3));assert.ok(p.lower<p.p&&p.p<p.upper);assert.equal(end([...a,{id:'three',mode:'tram',n:1}]).rateInterval,undefined)});
