import test from 'node:test';
import assert from 'node:assert/strict';
import {serviceStudy,dateAt} from '../../src/plantlife/route-b/service-model.mjs';
import {solve,basis} from '../../src/plantlife/route-b/solver.mjs';
import {objects} from '../../src/plantlife/route-b/network.mjs';
const input={mode:'normal',month:0,proof:'unknown',reserve:false};
test('calendar is UTC and service events are ordered, dated and never ahead of the inspection month',()=>{
 assert.equal(dateAt(-1),'2025-12-01');assert.equal(dateAt(12),'2027-01-01');
 for(const action of ['base','replace','resize','overhaul','clean']){const study=serviceStudy({...input,month:12},action);
 for(const id of objects.keys()){const a=study.asset(id);if(id==='CW-R'){assert.equal(a,null);continue}
 assert.ok(a.installed<=a.now&&a.now<a.next&&a.next<=a.now+a.interval);assert.ok(a.hours>=0);
 assert.ok(a.history.every((e,i)=>e.month<=a.now&&(!i||e.month>a.history[i-1].month)));
 assert.equal(a.points.find(p=>p.month===a.now).h,a.condition);assert.ok(a.points.every(p=>p.h>=0&&p.h<=1));assert.ok(a.points[0].month>=a.installed);
 } }
});
test('pump service limit follows the first index crossing; overhaul is not a new commissioning',()=>{
 const b=serviceStudy(input).asset('P-101A'),a=serviceStudy(input,'overhaul').asset('P-101A');assert.equal(b.rul,72);assert.equal(a.rul,94);
 assert.equal(a.installed,b.installed);assert.equal(a.history.at(-1).type,'overhaul');assert.equal(dateAt(b.next),'2026-07-01');assert.equal(dateAt(a.next),'2026-03-01');
 for(const [x,act] of [[a,'overhaul'],[b,'base']]){assert.ok(solve({...input,month:x.end-1},act).indices[x.id]>basis.threshold);assert.ok(solve({...input,month:x.end},act).indices[x.id]<=basis.threshold)}
 const old=serviceStudy({...input,month:88}).asset('P-101A');assert.equal(old.rul,0);assert.equal(old.end,72);assert.equal(old.review,88);
});
test('replacement resets only the affected installed unit and hour counter',()=>{
 const newPump=serviceStudy(input,'replace'),b=serviceStudy(input);assert.equal(newPump.asset('P-101A').installed,0);assert.equal(newPump.asset('P-101A').hours,0);
 assert.deepEqual(newPump.asset('HX-101'),b.asset('HX-101'));assert.equal(serviceStudy(input,'resize').asset('L-109').installed,0);
 assert.equal(newPump.conditional.months,0);assert.ok(newPump.conditional.reasons.includes('availability'));
});
test('heat exchanger cleaning changes the individual and conditional service horizons by different amounts',()=>{
 const b=serviceStudy(input),c=serviceStudy(input,'clean');assert.equal(b.asset('HX-101').rul,63);assert.equal(c.asset('HX-101').rul,83);
 assert.equal(b.conditional.months,41);assert.equal(c.conditional.months,60);assert.deepEqual(c.conditional.reasons,['capacity']);
 assert.equal(dateAt(b.asset('HX-101').next),'2027-01-01');assert.equal(dateAt(c.asset('HX-101').next),'2026-02-01');
 assert.equal(c.evaluated.months,null);assert.equal(serviceStudy({...input,proof:'failed'}).conditional.months,null);
 assert.equal(serviceStudy({...input,proof:'fixture-pass',reserve:true},'clean').evaluated.months,60);
});
test('reserve transfer preserves circulation but loses redundancy; failed or isolated components get no invented operating hours',()=>{
 const t=serviceStudy({...input,month:6,mode:'transfer',proof:'fixture-pass',reserve:true});
 assert.ok(t.current.q>0);assert.equal(t.evaluated.months,0);assert.equal(t.asset('P-101A').rul,0);
 assert.ok(t.asset('P-101B').hours>0);assert.equal(serviceStudy({...input,month:6}).asset('P-101B').hours,0);
 assert.equal(serviceStudy({...input,month:6,mode:'isolated'},'resize').asset('L-109').hours,0);
});
test('calendar proxies are explicitly separate from solver health; no unbounded extrapolation',()=>{
 const b=serviceStudy(input),c=b.asset('TT-101');assert.equal(c.method,'calendar-proxy');assert.equal(c.rul,c.installed+c.life);assert.equal(c.points.at(-1).month,c.end);
 const spare=b.asset('P-101B');assert.equal(spare.censored,true);assert.equal(spare.end,120);
 assert.throws(()=>serviceStudy({...input,month:.5}));assert.throws(()=>b.asset('NO-TAG'));
});
