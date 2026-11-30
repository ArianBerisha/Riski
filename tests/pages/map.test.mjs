import test from 'node:test';
import assert from 'node:assert/strict';
import {mountMap} from '../../src/routes/map-view.mjs';
class E {
  constructor(tag){this.tag=tag;this.children=[];this.attrs={}}
  setAttribute(k,v){this.attrs[k]=v}
  append(...e){this.children.push(...e)}
  replaceChildren(){this.children=[]}
}
test('map has a viewport without endpoints; pan/zoom, tile failure and route selection are independent',()=>{
  globalThis.document={createElementNS:(_,tag)=>new E(tag)};
  try{
    const root=new E('svg'),map=mountMap(root,d=>d);
    const tiles=()=>root.children.filter(e=>e.tag==='image');
    const xy=()=>tiles()[0].attrs.x;
    map.draw(null,-1,1,true,()=>{});
    assert.ok(tiles().length>0);
    const initial=xy();
    root.onkeydown({key:'ArrowLeft',preventDefault(){}});
    assert.notEqual(xy(),initial);
    const url=tiles()[0].attrs.href;
    map.draw(null,-1,2,true,()=>{});assert.notEqual(tiles()[0].attrs.href,url);
    const image=tiles()[0];image.remove=()=>{root.children=root.children.filter(e=>e!==image)};image.onerror();
    assert.ok(root.children.some(e=>e.tag==='rect'));
    const liveRoute={parts:[{road:'rural',coords:[[11,48],[11.01,48]]}]};
    let hit=-1;map.draw(liveRoute,-1,1,false,i=>hit=i);
    assert.equal(tiles().length,0);assert.equal(root.children.filter(e=>e.tag==='circle').length,2);
    root.children.find(e=>e.tag==='polyline').onclick();assert.equal(hit,0);
    map.draw(null,-1,1,true,()=>{});assert.ok(tiles().length);assert.ok(!root.children.some(e=>e.tag==='polyline'));
  }finally{delete globalThis.document}
});
