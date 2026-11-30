import test from 'node:test';
import assert from 'node:assert/strict';
import {objects,assets,instruments,lines,groups,adjacent} from '../../src/plantlife/route-b/network.mjs';
import {solve,basis,losses,modes,actions} from '../../src/plantlife/route-b/solver.mjs';
import {outlook,screen,lineTemperature,signal} from '../../src/plantlife/route-b/lifecycle.mjs';
const ok={mode:'normal',month:0,proof:'fixture-pass',reserve:true};
const close=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,`${a} vs ${b}`);
test('one semantic registry; every directed edge, tapping and group resolves',()=>{
 assert.equal(objects.size,assets.length+instruments.length+lines.length);
 for(const l of lines){assert.deepEqual(adjacent(l.id),[l.from,l.to]);assert.ok(adjacent(l.from).includes(l.id));assert.ok(l.length>0&&l.innerM>0)}
 for(const i of instruments)assert.ok(adjacent(i.on).includes(i.id));for(const g of Object.values(groups))assert.ok(g.every(id=>objects.has(id)));
});
for(const mode of modes)test(`${mode}: primary conservation, pressure closure, thermal and electrical balances`,()=>{
 for(const action of Object.keys(actions)){const r=solve({...ok,mode},action);
 for(const circuit of ['primary','secondary']){const balances={};for(const l of lines.filter(l=>groups[circuit].includes(l.path))){}for(const l of lines.filter(l=>groups[circuit].includes(l.id))){const q=r.line[l.id].q;balances[l.from]=(balances[l.from]??0)-q;balances[l.to]=(balances[l.to]??0)+q}for(const [id,q] of Object.entries(balances))close(q,id==='CW-S'?-r.cw:id==='CW-R'?r.cw:0)}
 const lineLoss=lines.filter(l=>groups.primary.includes(l.id)).reduce((n,l)=>n+r.line[l.id].dp,0);
 close(r.head,lineLoss+r.hxDp+r.strainerDp);close(r.kw*r.eta,r.q*r.head/3600);
 close(r.thermal.removed+r.thermal.unmet,r.duty);if(r.q)close(r.thermal.removed,r.q*basis.rho/3600*basis.cp*(r.thermal.hotIn-r.thermal.hotOut));else assert.equal(r.thermal.hotIn,null);
 if(r.cw)close(r.thermal.removed,r.cw*basis.rho/3600*basis.cp*(r.thermal.coldOut-r.thermal.coldIn));
 assert.ok(r.thermal.eff>=0&&r.thermal.eff<=1);assert.ok(r.kw>=0&&Number.isFinite(r.kw))}
});
test('flow, speed and measured-vs-modelled instrument semantics',()=>{const r=solve(ok),b=solve({...ok,mode:'transfer'});
 assert.equal(b.line['L-104A'].q,0);assert.ok(b.line['L-104B'].q>0);assert.equal(signal('rpmA',b)[0],0);assert.equal(signal('rpmB',b)[0],b.rpm);
 assert.ok(b.blocked.includes('redundancy'));assert.equal(signal('flow',r)[0],r.q);assert.equal(signal('processPressure',r)[0],null);
 close(lineTemperature(objects.get('L-109'),r),r.thermal.hotOut);assert.equal(lineTemperature(objects.get('L-103B'),r),null);
});
test('independent pipe velocity, local pressure and operating point',()=>{const l=objects.get('L-109'),x=losses(l,36);close(x.v,.01/(Math.PI*.1**2/4));close(x.local,basis.rho*x.v**2*l.K/2000);assert.ok(losses(l,36,true).dp<x.dp);close(losses(l,0).dp,0);const r=solve(ok);close(r.head,140*.83-.021*r.q**2);assert.ok(solve(ok,'speed').kw<r.kw)});
test('fouling affects both sides of the calculation, not just asset colour',()=>{const f=solve({...ok,mode:'fouled'}),r=solve(ok);assert.ok(f.hxDp>r.hxDp&&f.thermal.capacity<r.thermal.capacity&&f.thermal.unmet>0);assert.ok(solve({...ok,mode:'fouled'},'clean').thermal.capacity>=f.duty)});
test('no saving buys feasibility; unknown proof has no numeric life claim',()=>{assert.equal(outlook({...ok,proof:'unknown'},'speed').months,null);for(const s of [{...ok,proof:'failed'},{...ok,reserve:false},{...ok,mode:'isolated'}])assert.ok(screen(s).every(r=>!r.front));const rows=screen(ok);assert.ok(rows.some(x=>x.front));assert.ok(rows.find(x=>x.action==='replace').blocked.includes('availability'));assert.ok(rows.every(x=>!x.front||!x.blocked.length))});
test('system horizon is a functional crossing, not mean asset life',()=>{const h=outlook(ok,'base');assert.ok(h.months>0&&!h.censored);assert.equal(solve({...ok,month:h.months-1}).blocked.length,0);assert.deepEqual(solve({...ok,month:h.months}).blocked,h.reasons);assert.equal(outlook({...ok,mode:'failed'},'base').months,0)});
test('reject invalid age, proof, scenario and intervention',()=>{for(const opts of [{mode:'bad'},{month:-1},{month:121},{month:NaN},{reserve:'true'},{proof:'assumed'}])assert.throws(()=>solve(opts));assert.throws(()=>solve({},'unregistered'))});
