import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('view wiring: select group, asset, intervention, safety case and language', async()=>{
  class Node {
    constructor(){this.children=[];this.attrs={};this.textContent='';}
    append(...n){this.children.push(...n)}
    replaceChildren(...n){this.children=n}
    setAttribute(k,v){this.attrs[k]=v}
    add(n){this.append(n)}
    focus(){}
  }
  const html=readFileSync(new URL('../../plantlife.html',import.meta.url),'utf8');
  const ids=new Map(Array.from(html.matchAll(/id="([^"]+)"/g),m=>[m[1],new Node()]));
  globalThis.document={documentElement:{},getElementById:id=>ids.get(id),createElement:()=>new Node(),createElementNS:()=>new Node(),querySelector:()=>new Node()};
  globalThis.Option=class {};
  try{
    await import('../../src/plantlife/view.mjs');
    const at=id=>ids.get(id);
    assert.equal(at('symbols').children.length,9);
    at('groups').children[1].onclick();assert.equal(at('panel').children[0].textContent,'Pumpengruppe');
    at('symbols').children[3].onclick({preventDefault(){}});assert.match(at('panel').children[0].textContent,/HX-01/);
    assert.ok(at('options').children.every(r=>r.children[1].textContent.includes('Gesperrt')));
    const proof=at('controls').children[2].children[0];proof.value='demo-pass';proof.onchange();
    assert.ok(at('options').children.some(r=>r.children[1].textContent==='Pareto'));
    at('options').children[1].children[0].children[0].onclick();assert.match(at('panel').children[1].textContent,/Reinigung/);
    at('lang').onclick();assert.match(at('panel').children[1].textContent,/Cleaning/);
  }finally{delete globalThis.Option;delete globalThis.document}
});
