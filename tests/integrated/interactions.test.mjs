import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// Controlled DOM wiring test, not a browser or a visual/accessibility audit.
function fixture(file){
  class Element{
    constructor(tag){this.tag=tag;this.children=[];this.attrs={};this.textContent='';this.value='';this.checked=false;this.validity={valid:true}}
    append(...items){this.children.push(...items)}
    replaceChildren(...items){this.children=items}
    add(o){if(!this.children.length)this.value=o.value;this.append(o)}
    setAttribute(k,v){this.attrs[k]=String(v)}
    focus(){}
  }
  const html=readFileSync(new URL('../../'+file,import.meta.url),'utf8'),ids=new Map();
  for(const m of html.matchAll(/<(\w+)[^>]*?\bid="([^"]+)"/g))ids.set(m[2],new Element(m[1]));
  const header=new Element('header');
  globalThis.document={documentElement:{},createElement:t=>new Element(t),createElementNS:(_,t)=>new Element(t),getElementById:id=>ids.get(id),querySelector:()=>header};
  globalThis.Option=class{constructor(label,value){this.textContent=label;this.value=String(value)}};
  globalThis.location=new URL('http://127.0.0.1/Riski/'+file+'?lang=en');
  return id=>ids.get(id);
}
const texts=e=>[e.textContent,...e.children.flatMap(texts)].join(' ');
test('route UI: switch provider, search two addresses, see result, edit and invalidate stale assessment',async()=>{
  const el=fixture('routes.html'),original=globalThis.fetch;
  const bytes=readFileSync(new URL('../../data/registry.json',import.meta.url));
  globalThis.fetch=async path=>{assert.equal(path,'./data/registry.json');return new Response(bytes)};
  try{
    await import('../../src/routes/workspace.mjs');
    const [source,from,to,,go]=el('search').children;
    source.children[0].value='demo';source.children[0].onchange();
    await go.onclick();
    assert.match(el('summary').textContent,/11 km · 12 min · DEMO/);assert.equal(el('parts').children.length,3);
    el('parts').children[0].children[0].onclick();assert.equal(el('parts').children[0].children[0].attrs['aria-pressed'],'true');
    const before=el('result').textContent;
    const belt=el('factors').children[0].children[0];belt.value='belted';belt.onchange();assert.notEqual(el('result').textContent,before);
    to.children[0].value='Dorf';to.children[0].oninput();assert.equal(el('summary').textContent,'—');
    await go.onclick();assert.match(el('summary').textContent,/3 km/);
    from.children[0].value='No match';from.children[0].oninput();await go.onclick();
    assert.match(el('status').textContent,/No match/);assert.equal(el('parts').children.length,0);
    const manual=el('manual').children;manual[2].children[0].value='5';manual[2].children[0].valueAsNumber=5;manual[3].onclick();
    assert.match(el('breakdown').textContent,/Urban: 5 km/);
  }finally{globalThis.fetch=original}
});
test('PlantLife UI: four workspaces, failed main, explicit standby, pump group and report action',async()=>{
  const el=fixture('engineering.html');await import('../../src/plantlife/studio.mjs');
  const tabs=el('tabs'),settings=el('settings'),view=el('view');
  assert.equal(tabs.children.length,4);
  for(let i=0;i<4;i++){tabs.children[i].onclick();assert.ok(view.children[0].children.length>1)}
  assert.match(texts(view),/Download report/);
  const scenario=settings.children[0].children[0];scenario.value='failed';scenario.onchange();
  tabs.children[3].onclick();assert.match(texts(view),/Flow/);assert.doesNotMatch(texts(view),/✓/);
  scenario.value='standby';scenario.onchange();tabs.children[1].onclick();
  const map=view.children[0].children.find(e=>e.className==='facility-layout').children[0];
  map.children.find(n=>n.textContent==='Pump train').onclick();assert.match(texts(view),/Running/);
});
