import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fixture,texts} from './dom.mjs';
test('route search, bounded inspection, map and model stay synchronized',async()=>{
 const el=fixture('routes.html'),original=globalThis.fetch;const bytes=readFileSync(new URL('../../data/registry.json',import.meta.url));globalThis.fetch=async path=>{assert.equal(path,'./data/registry.json');return new Response(bytes)};
 try{await import('../../src/routes/workspace.mjs');const [source,from,to,,go]=el('search').children;source.children[0].value='demo';source.children[0].onchange();await go.onclick();assert.match(el('summary').textContent,/11 km · 12 min · DEMO/);assert.equal(el('parts').children.length,0);assert.equal(el('composition').children.length,3);
 el('inspector').open=true;el('inspector').ontoggle();assert.equal(el('parts').children.length,3);el('parts').children[0].children[0].onclick();assert.equal(el('parts').children[0].children[0].attrs['aria-pressed'],'true');assert.match(texts(el('selection')),/Werkstor/);
 const before=el('result').textContent,belt=el('factors').children[0].children[0];belt.value='belted';belt.onchange();assert.notEqual(el('result').textContent,before);
 to.children[0].value='Dorf';to.children[0].oninput();assert.equal(el('overview').hidden,true);await go.onclick();assert.match(el('summary').textContent,/3 km/);from.children[0].value='No match';from.children[0].oninput();await go.onclick();assert.match(el('status').textContent,/No match/);assert.equal(el('parts').children.length,0);
 const manual=el('manual').children;manual[1].children[0].valueAsNumber=5;manual[2].onclick();assert.match(el('breakdown').textContent,/Urban: 5 km/);
 }finally{globalThis.fetch=original}
});
test('PlantLife: four workspaces, failed main, explicit standby, pump group and report action',async()=>{const el=fixture('engineering.html');await import('../../src/plantlife/studio.mjs');const tabs=el('tabs'),settings=el('settings'),view=el('view');assert.equal(tabs.children.length,4);for(let i=0;i<4;i++){tabs.children[i].onclick();assert.ok(view.children[0].children.length>1)}assert.match(texts(view),/Download report/);const scenario=settings.children[0].children[0];scenario.value='failed';scenario.onchange();tabs.children[3].onclick();assert.match(texts(view),/Flow/);assert.doesNotMatch(texts(view),/✓/);scenario.value='standby';scenario.onchange();tabs.children[1].onclick();const map=view.children[0].children.find(e=>e.className==='facility-layout').children[0];map.children.find(n=>n.textContent==='Pump train').onclick();assert.match(texts(view),/Running/)});
