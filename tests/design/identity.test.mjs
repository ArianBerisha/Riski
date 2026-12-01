import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const css=readFileSync(new URL('../../design-tokens.css',import.meta.url),'utf8');
const tokens=new Map([...css.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([,k,v])=>[k,v]));
function color(k){const v=tokens.get(k),alias=/^var\(--([\w-]+)\)$/.exec(v);return alias?color(alias[1]):v}
function light(k){const s=color(k);assert.match(s,/^#[0-9a-f]{6}$/i);const c=s.slice(1).match(/../g).map(h=>parseInt(h,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]}
const ratio=(a,b)=>(Math.max(light(a),light(b))+.05)/(Math.min(light(a),light(b))+.05);
test('primary, secondary and selected text retain contrast on their actual surfaces',()=>{for(const [a,b] of [['ink','paper'],['ink-secondary','paper'],['ink-secondary','canvas'],['focus-ink','selection-wash']])assert.ok(ratio(a,b)>=4.5,a+' on '+b)});
test('series and medium keys are readable against the drawing and projection surfaces',()=>{for(const k of [...tokens.keys()].filter(k=>k.startsWith('line-')||k.startsWith('graph-')))for(const b of ['paper','inset'])assert.ok(ratio(k,b)>=3,k+' on '+b)});
test('alarm and engineering media do not alias the brand selection color',()=>{for(const k of [...tokens.keys()].filter(k=>/^(line-|status-)/.test(k)))assert.notEqual(color(k),color('brand'))});
