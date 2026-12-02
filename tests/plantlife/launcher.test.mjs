import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {localized} from '../../src/platform/preferences.mjs';
const read = path => readFileSync(new URL('../../'+path,import.meta.url),'utf8');
test('homepage links directly to the two engineering applications in each language',()=>{
 const html=read('index.html'), main=html.match(/<main[^>]*>(.*?)<\/main>/s)[1];
 const entries=[...main.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)];
 assert.deepEqual(entries.map(m=>m.slice(1)),[['./plantlife.html','PlantLife Intelligence'],['./mobility.html','Mobility Intelligence']]);
 for(const lang of ['en','de']){
  const edition=JSON.parse(read(`content/portfolio/${lang}.json`));
  assert.deepEqual(Object.keys(edition.apps),['plantlife.html','mobility.html']);
  for(const entry of entries){const u=new URL(localized(entry[1],'https://host.invalid/Riski/',lang));assert.equal(u.search,'?lang='+lang);assert.equal(u.pathname,'/Riski/'+entry[1].slice(2))}
  assert.ok(!edition.navigation.some(n=>n.href.startsWith('industrial.html')));
 }
 assert.doesNotMatch(read('industrial.html'),/<script[^>]+src=|rel="stylesheet"/);
 assert.doesNotMatch(read('src/platform/ui.mjs'),/industrial\.html/);
});
