import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
import {portfolioSections,localized} from '../../src/portfolio/architecture.mjs';
const file=p=>new URL('../../'+p,import.meta.url), read=p=>readFileSync(file(p),'utf8'),media=JSON.parse(read('content/media.json'));
for(const lang of ['de','en'])test(lang+' portfolio destinations, media and old editorial bookmarks',()=>{
 const c=JSON.parse(read(`content/portfolio/${lang}.json`));
 const targets=['plantlife.html','mobility.html#journey'];
 assert.deepEqual(Object.keys(c.pages),['home']);assert.deepEqual(c.navigation.map(n=>n.href),targets);
 const sections=portfolioSections(c.pages.home.sections);assert.deepEqual(sections.map(s=>s.href),targets);
 assert.equal(new Set(sections.map(s=>s.id)).size,sections.length);
 for(const x of [...c.navigation,...sections]){const u=new URL(localized(x.href,'https://host.invalid/Riski/',lang));assert.equal(u.searchParams.get('lang'),lang);assert.ok(existsSync(file(x.href.split('#')[0])));if(u.hash)assert.ok(read(x.href.split('#')[0]).includes(`id="${u.hash.slice(1)}"`))}
 for(const alias of ['about','vision','technology']){const html=read(alias+'.html');assert.doesNotMatch(html,/rel="stylesheet"|type="module"/);const loc=new URL(`https://host.invalid/Riski/${alias}.html?lang=${lang}&ref=bookmark#old`);let result;loc.replace=p=>result=new URL(p,loc).href;vm.runInNewContext(html.match(/<script>(.*?)<\/script>/s)[1],{location:loc});assert.equal(result,`https://host.invalid/Riski/index.html?lang=${lang}&ref=bookmark#applications`)}
});
test('all homepage media slots are local and bilingual; no bitmap wordmark',()=>{assert.deepEqual(Object.keys(media).sort(),['homeHero','mobilityPreview','plantPreview']);for(const item of Object.values(media)){if(item.path){assert.ok(item.path.startsWith('assets/'));assert.ok(existsSync(file(item.path)))}for(const lang of ['de','en'])assert.ok(item.alt[lang])}assert.ok(!Object.hasOwn(media,'logo'))});
