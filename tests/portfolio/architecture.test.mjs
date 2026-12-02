import test from 'node:test';
import assert from 'node:assert/strict';
import {portfolioSections,visionAlias,localized} from '../../src/portfolio/architecture.mjs';
for(const lang of ['de','en']){
 const base=`https://example.test/Riski/index.html?lang=${lang}`;
 test(lang+' link destinations, query and fragment',()=>{
  for(const path of ['index.html','engineering.html','vision.html','about.html','mobility.html#journey']){
   const url=new URL(localized(path,base,lang));assert.equal(url.searchParams.get('lang'),lang);assert.equal(url.pathname,'/Riski/'+path.split('#')[0]);assert.equal(url.hash,path.includes('#')?'#journey':'');
  }
  assert.equal(localized('https://github.com/ArianBerisha/Riski',base,lang),'https://github.com/ArianBerisha/Riski')
 });
 test(lang+' legacy technology bookmarks',()=>{
  for(const [old,next] of [['exposure','understand'],['scenarios','decide'],['connections','represent'],['predict','predict']]){
   assert.equal(visionAlias(`https://example.test/Riski/technology.html?lang=${lang}&ref=legacy#${old}`),`https://example.test/Riski/vision.html?lang=${lang}&ref=legacy#${next}`)
  }
 });
 test(lang+' language switch on all public pages',()=>{
  for(const path of ['index.html','vision.html','about.html','platform.html']){
   const old=`https://example.test/Riski/${path}?lang=${lang}&ref=example#decide`;const next=new URL(localized(old,old,lang==='de'?'en':'de'));assert.equal(next.pathname,'/Riski/'+path);assert.equal(next.searchParams.get('ref'),'example');assert.equal(next.hash,'#decide');assert.notEqual(next.searchParams.get('lang'),lang)
  }
 });
}
test('ordering cannot drift by language',()=>{for(const ps of [['plant','route'],['route','plant']])assert.deepEqual(portfolioSections(ps.map(preview=>({preview}))).map(s=>s.preview),['plant','route']);assert.throws(()=>portfolioSections([{preview:'route'}]));assert.throws(()=>portfolioSections([{preview:'plant'},{preview:'plant'},{preview:'route'}]))});
