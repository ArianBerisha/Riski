import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('real workspace handlers: select HX, clean, inspect day one, select standby from P&ID',async()=>{
  class E{
    constructor(tag){this.tag=tag;this.children=[];this.attrs={};this.textContent='';this.value=''}
    append(...x){this.children.push(...x)} replaceChildren(...x){this.children=x}
    add(o){if(!this.children.length)this.value=o.value;this.append(o)}
    setAttribute(k,v){this.attrs[k]=String(v)} focus(){}
  }
  const html=readFileSync(new URL('../../engineering.html',import.meta.url),'utf8');
  const ids=new Map(Array.from(html.matchAll(/id="([^"]+)"/g),m=>[m[1],new E('div')]));
  const get=id=>ids.get(id),all=e=>[e,...e.children.flatMap(all)],text=e=>all(e).map(x=>x.textContent).join(' ');
  globalThis.document={documentElement:{},getElementById:get,querySelector:()=>new E('header'),createElement:t=>new E(t),createElementNS:(_,t)=>new E(t)};
  globalThis.location=new URL('http://localhost/engineering.html?lang=en');globalThis.Option=class{constructor(label,v){this.value=String(v);this.textContent=label;this.children=[]}};
  try{
    await import('../../src/plantlife/facility.mjs');
    assert.deepEqual(get('tabs').children.map(b=>b.textContent),['Overview','Plant','Analysis','Scenarios']);
    const tag=id=>all(get('view')).find(e=>e.attrs.id===id);
    tag('plant-HX-101').onclick({preventDefault(){}});
    assert.equal(tag('pid-HX-101').attrs['aria-current'],'true');
    all(get('view')).find(e=>e.tag==='button'&&e.textContent==='Cleaning').onclick();
    assert.equal(tag('plant-HX-101').attrs['data-state'],'maintenance');
    assert.match(text(get('view')),/Maintenance window/);
    get('tabs').children[3].onclick();assert.equal(get('plant-outlook').hidden,false);
    const cursor=all(get('plant-outlook')).find(e=>e.type==='range');
    cursor.value='1';cursor.oninput();
    get('tabs').children[1].onclick();assert.equal(get('plant-outlook').hidden,true);
    assert.equal(tag('pid-HX-101').attrs['data-state'],'running');
    assert.match(text(get('view')),/Day 1/);
    tag('pid-P-102').onclick({preventDefault(){}});
    assert.equal(tag('plant-P-102').attrs['aria-current'],'true');
    const sc=get('settings').children[0].children[0];sc.value='standby';sc.onchange();
    assert.equal(tag('pid-P-102').attrs['data-state'],'running');
    assert.equal(tag('plant-P-101').attrs['data-state'],'failed');
  }finally{delete globalThis.Option;delete globalThis.document;delete globalThis.location}
});
