import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {publicProject} from '../../src/plantlife/route-b/public-model.mjs';
import {labRevision} from '../../src/plantlife/route-b/lab-revision.mjs';
import {projectState} from '../../src/plantlife/route-b/lab-state.mjs';
import {spatialRoutes} from '../../src/plantlife/route-b/lab-routes.mjs';
const d=JSON.parse(readFileSync(new URL('../../data/plantlife/lab-public.json',import.meta.url)));const raw=labRevision(publicProject(d)),m=projectState(raw);
test('current public viewer retains every engineering identity, drawing occurrence and unresolved coordinate',()=>{
 assert.equal(m.objects.size,35);assert.equal(m.placed.length,20);assert.equal(m.connections.length,41);assert.deepEqual(m.sheets.map(s=>s.anchors.length),[4,14,8,2,5,6]);
 for(const a of m.placed)assert.equal(a.engineering.position.value,null);
 for(const id of ['ES0001','BE0202','BE0201','ES0002','BE0301','BE0302'])assert.ok(m.placed.some(a=>a.id===id));
 assert.equal(m.objects.get('BE0202').fields['Gesamtvolumen'].value,'2,0');assert.match(m.objects.get('ES0001').fields['Quellenabgleich / Source reconciliation'].limitations,/90 kWh/);
});
test('functional options do not become as-built connections',()=>{const routes=spatialRoutes(m.objects,m.connections);assert.equal(routes.length,41);for(const r of routes){if(r.medium==='H₂-Versorgungsoption')assert.equal(r.points.length,0);if(r.points.length)assert.equal(r.spatialStatus,'assumed')}assert.ok(routes.some(r=>r.medium==='Wasserstoff'&&r.points.length));assert.ok(routes.some(r=>r.kind==='tray'&&r.points.length))});
