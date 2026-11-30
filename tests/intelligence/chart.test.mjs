import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('shared chart recalculates both domains; inspection, baseline deltas, toggles and null gaps',async()=>{
  class E{
    constructor(){this.children=[];this.attrs={};this.textContent='';this.value=''}
    append(...e){this.children.push(...e)}
    add(o){if(!this.children.length)this.value=o.value;this.append(o)}
    replaceChildren(...e){this.children=e}
    setAttribute(k,v){this.attrs[k]=v}
  }
  globalThis.Option=class{constructor(text,value){this.textContent=text;this.value=String(value)}};
  globalThis.document={createElement:()=>new E(),createElementNS:()=>new E()};
  globalThis.location=new URL('http://localhost/?lang=en');
  const {chart}=await import('../../src/prediction/chart.mjs');
  const root=new E();let last;
  const refresh=chart(root,{build:n=>{last=n;return {horizon:n,scenarios:['baseline','adverse'].map((id,i)=>({id,points:Array.from({length:n+1},(_,day)=>({day,values:{x:i?null:day}}))}))}},metrics:[{id:'x',label:'Index',unit:'%',threshold:40}],names:{baseline:'Base',adverse:'Adverse'},describe:s=>s.id,warning:'test'});
  const [,note,tools,legend,plot,output]=root.children;
  assert.equal(last,30);assert.ok(note.textContent.includes('Adverse'));
  const [h,,day]=tools.children.map(x=>x.children[0]);
  h.value='90';h.onchange();assert.equal(last,90);
  day.value='7';day.oninput();assert.match(output.children[0].textContent,/Day 7/);
  assert.match(output.children[2].textContent,/—/);
  assert.ok(plot.children.some(e=>e.textContent.includes('Threshold: 40')));
  legend.children[1].onclick();assert.equal(output.children.length,2);
  refresh();assert.equal(legend.children[1].attrs['aria-pressed'],'false');
  const styles=readFileSync(new URL('../../src/platform/intelligence.css',import.meta.url),'utf8');
  assert.match(styles,/\.wordmark i\s*{[^}]*background: var\(--a\)/);
});
