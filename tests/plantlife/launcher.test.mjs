import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('English launcher retains only one link to each product and carries the language into the workspace',async()=>{
 const html=readFileSync(new URL('../../index.html',import.meta.url),'utf8'),main=html.match(/<main[^>]*>(.*?)<\/main>/s)[1];
 const entries=[...main.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)];assert.deepEqual(entries.map(m=>m[2]),['Classic Mobility','PlantLife Intelligence','Mobility Intelligence']);assert.doesNotMatch(main,/<p\b|<button\b/);
 globalThis.location=new URL('https://example.test/Riski/index.html?lang=en');const anchors=entries.map(m=>({href:new URL(m[1],location).href})),toggle={},labels=[{dataset:{en:'Established'}},{dataset:{en:'In development'}}];
 globalThis.document={documentElement:{},getElementById:()=>toggle,querySelectorAll:s=>s==='[data-en]'?labels:anchors};
 await import('../../src/platform/landing.mjs');assert.ok(anchors.every(a=>a.href.endsWith('?lang=en')));assert.equal(toggle.lang,'de');assert.equal(toggle.textContent,'Deutsch');assert.equal(labels[1].textContent,'In development');assert.equal(document.documentElement.lang,'en');
});
