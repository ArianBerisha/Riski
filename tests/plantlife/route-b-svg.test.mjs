import test from 'node:test';
import assert from 'node:assert/strict';
import {objects} from '../../src/plantlife/route-b/network.mjs';
import {solve} from '../../src/plantlife/route-b/solver.mjs';
import {drawing,emptyCamera} from '../../src/plantlife/route-b/drawing.mjs';
test('SVG wiring: both projections expose all tags with the same selection, states and keyboard actions',()=>{
 class Element{constructor(){this.attrs={};this.children=[]}setAttribute(k,v){this.attrs[k]=String(v)}append(...els){this.children.push(...els)}}
 const prev=globalThis.document;globalThis.document={createElementNS:()=>new Element()};
 try{const cam=emptyCamera(),r=solve({mode:'transfer'}),selected=new Set(['L-109']);for(const view of ['plant','pid']){const f=drawing({view,r,cam,selected,choose:id=>selected.add(id),t:(_,en)=>en});const targets=new Map(f.children.filter(e=>e.attrs['data-id']).map(e=>[e.attrs['data-id'],e]));assert.equal(targets.size,objects.size);assert.equal(targets.get('L-109').attrs['aria-pressed'],'true');assert.equal(targets.get('P-101A').attrs['data-state'],'failed');assert.equal(targets.get('L-104B').attrs['data-state'],'flow');targets.get('HX-101').onkeydown({key:'Enter',preventDefault(){}});assert.ok(selected.has('HX-101'));if(view==='pid')assert.equal(targets.get('HX-101').attrs['aria-pressed'],'true')}}finally{globalThis.document=prev}
});
