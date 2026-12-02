import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {demoProvider} from '../../src/routes/providers.mjs';
import {viewport} from '../../src/routes/viewport.mjs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
for(const lang of ['en','de'])test(lang+' primary lab, secondary journey, explanatory concept',()=>{const {sections}=JSON.parse(read(`content/portfolio/${lang}.json`)).pages.home;assert.deepEqual(sections.map(s=>[s.title,s.href]),[['PlantLife Intelligence','engineering.html'],['Mobility Intelligence','mobility.html#journey'],['RISKⁱ Intelligence','technology.html']]);assert.equal(sections[0].preview,'plant');assert.equal(sections[1].preview,'route');assert.ok(sections.every(s=>!s.image))});
test('previewed campus trip can be reproduced from the actual route graph and fits the application viewport',()=>{const r=demoProvider.route(demoProvider.search('Werkstor')[0],demoProvider.search('Terminal')[0]);assert.equal(r.km,11);assert.deepEqual(r.parts.map(p=>[p.road,p.km]),[['urban',3],['rural',4],['motorway',4]]);const v=viewport(r.parts.map(p=>p.coords));for(const p of r.parts)for(const xy of p.coords){const [x,y]=v.xy(xy);assert.ok(x>=0&&x<=640&&y>=0&&y<=360)}});
