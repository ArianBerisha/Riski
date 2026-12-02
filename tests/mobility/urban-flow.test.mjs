import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fixture,all,texts} from '../integrated/dom.mjs';

// Controlled DOM and source responses. This verifies workflow wiring, not browser layout or NYC data.
test('planner selects a physical segment, compares measures, restores assumptions and exports the analysis',async()=>{
 const get=fixture('urban.html'),host=get('body'),NodeType=host.constructor;
 globalThis.Node=NodeType;
 NodeType.prototype.querySelectorAll=function(tag){return all(this).filter(e=>e.tag===tag)};
 NodeType.prototype.click=function(){this.onclick?.()};
 Object.defineProperty(NodeType.prototype,'valueAsNumber',{get(){return this.value===''?NaN:Number(this.value)}});
 globalThis.addEventListener=()=>{};
 const store=new Map();globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
 const oldFetch=globalThis.fetch,oldURL=URL.createObjectURL;let blob;
 URL.createObjectURL=b=>{blob=b;return 'blob:test'};
 const road={physicalid:'test-road',full_street_name:'Test street',the_geom:{type:'LineString',coordinates:[[-73.994,40.734],[-73.99,40.734]]}};
 const event={collision_id:1,crash_date:'2024-01-03',longitude:-73.992,latitude:40.734,number_of_cyclist_injured:1,number_of_cyclist_killed:0};
 globalThis.fetch=async url=>{
  if(String(url).includes('inkn-q76z'))return {ok:true,json:async()=>[road]};
  if(String(url).includes('h9gi-nx95'))return {ok:true,json:async()=>[event]};
  return {ok:true,json:async()=>JSON.parse(readFileSync(new URL(url),'utf8'))};
 };
 try{
  await import('../../src/mobility/urban-view.mjs');
  await new Promise(resolve=>setImmediate(resolve));
  const tab=id=>all(get('spaces')).find(e=>e.dataset.space===id).click();
  assert.equal(host.querySelectorAll('path').length,1);assert.equal(host.querySelectorAll('circle').length,1);
  host.querySelectorAll('path')[0].click();assert.match(texts(host),/Test street/);
  tab('risk');assert.match(texts(host),/No compatible exposure/);
  tab('scenarios');const inputs=host.querySelectorAll('input');
  [-25,0,-50,-25].forEach((v,i)=>{inputs[i].value=String(v);inputs[i].oninput()});
  host.querySelectorAll('button').find(b=>b.textContent==='Save comparison').click();assert.equal(store.size,1);
  tab('explore');tab('scenarios');host.querySelectorAll('button').find(b=>b.textContent==='Restore comparison').click();
  tab('report');host.querySelectorAll('button').find(b=>b.textContent==='CSV').click();
  const csv=await blob.text();assert.match(csv,/"reported_matched_collisions","1"/);assert.match(csv,/"illustrative_count_range","0.75\.\.1"/);
  assert.match(csv,/"collisions_per_million_bicycle_km",""/);
  assert.match(csv,/h9gi-nx95/);assert.match(csv,/inkn-q76z/);
 }finally{globalThis.fetch=oldFetch;URL.createObjectURL=oldURL}
});
