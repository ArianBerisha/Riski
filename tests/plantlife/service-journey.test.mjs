import test from 'node:test';
import assert from 'node:assert/strict';
// DOM event wiring only. WebGL unavailable deliberately exercises P&ID fallback.
test('select pump, inspect trajectory, compare interventions, retain tag across technical and P&ID views',async()=>{
 class E{
  constructor(tag,text=''){this.tag=tag;this.textContent=text;this.children=[];this.dataset={};this.style={};this.attrs={};this.classList={add(){}};this.value='';this.parent=null}
  append(...items){for(let e of items){if(!(e instanceof E))e=new E('text',String(e));e.remove();e.parent=this;this.children.push(e)}}
  prepend(e){this.append(e);this.children.unshift(this.children.pop())}
  remove(){if(this.parent){this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null}}
  replaceChildren(...items){this.children=[];this.append(...items)}
  setAttribute(k,v){this.attrs[k]=String(v)}
  add(o){if(!this.children.length)this.value=o.value;this.append(o)}
  addEventListener(){} focus(){} getContext(){return null}
  querySelectorAll(sel){const m=sel.match(/^\[data-(space|id|projection)="([^"]+)"\]$/);return all(this).slice(1).filter(e=>m?(e.dataset[m[1]]??e.attrs['data-'+m[1]])===m[2]:sel[0]==='.'?e.className===sel.slice(1):e.tag===sel)}
  querySelector(s){return this.querySelectorAll(s)[0]??null}
 }
 const all=e=>[e,...e.children.flatMap(all)],text=e=>all(e).map(x=>x.textContent).join(' ');
 const main=new E('main'),head=new E('header'),h1=new E('h1'),ids=Object.fromEntries(['view','tabs','notice','settings','plant-outlook'].map(id=>[id,new E('div')]));main.append(h1,...Object.values(ids));
 globalThis.Node=E;globalThis.Option=class extends E{constructor(s,v){super('option',s);this.value=String(v)}};
 globalThis.location=new URL('https://example.test/engineering.html?lang=en');globalThis.window={addEventListener(){}};
 globalThis.document={documentElement:{},querySelector:k=>({'main':main,'h1':h1,'header':head,'header nav':head.querySelector('nav')})[k],getElementById:id=>ids[id],createElement:k=>new E(k),createElementNS:(_,k)=>new E(k),addEventListener(){}};
 globalThis.ResizeObserver=globalThis.IntersectionObserver=class{observe(){} disconnect(){}};
 globalThis.matchMedia=()=>({matches:true,addEventListener(){}});globalThis.cancelAnimationFrame=()=>{};
 await import('../../src/plantlife/route-b/planner.mjs');
 const view=ids.view,settings=ids.settings,tabs=ids.tabs,btn=(e,s)=>all(e).find(x=>x.tag==='button'&&x.textContent===s),choose=(root,label,v)=>{const s=all(root).find(x=>x.tag==='select'&&x.attrs['aria-label']===label);assert.ok(s,label);s.value=v;s.onchange()};
 assert.equal(tabs.children.length,6);assert.match(text(view),/Plant condition/);assert.equal(view.querySelectorAll('table').length,0);
 choose(view,'Object register','P-101A');assert.match(text(view),/72 months/);assert.match(text(view),/2026-07-01/);
 const slider=all(view).find(x=>x.type==='range');slider.value=0;slider.oninput();assert.match(text(view),/simulated history/);
 choose(view,'Intervention','overhaul');assert.match(text(view),/94 months/);assert.match(text(view),/41 months → 42 months/);
 btn(view,'P&ID').onclick();const hx=view.querySelector('[data-id="HX-101"]');hx.onkeydown({key:'Enter',preventDefault(){}});assert.match(text(view),/63 months/);
 choose(view,'Intervention','clean');assert.match(text(view),/83 months/);assert.match(text(view),/41 months → 60 months/);
 btn(view,'Technical data →').onclick();assert.match(text(view),/Thermal|UA/);const q=all(view).find(x=>x.type==='search');q.value='not-a-tag';q.oninput();assert.match(text(view),/No matches/);
 btn(tabs,'Optimization').onclick();assert.doesNotMatch(text(view),/Pareto/);choose(settings,'Proof (fixture)','fixture-pass');choose(settings,'Reserve proven','true');assert.match(text(view),/Pareto/);
});
