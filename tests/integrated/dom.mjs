import {readFileSync} from 'node:fs';
// Controlled fixture, not a rendering engine. Browser checks are separate.
export const all=e=>[e,...e.children.flatMap(all)],texts=e=>all(e).map(x=>x.textContent).join(' ');
export function fixture(file){class E{
  constructor(tag,text=''){this.tag=tag;this.textContent=text;this.children=[];this.attrs={};this.style={};this.dataset={};this.value='';this.checked=false;this.open=false}
  append(...items){for(let x of items){if(typeof x==='string')x=new E('#text',x);x.parentElement=this;this.children.push(x)}}
  replaceChildren(...items){this.children=[];this.append(...items)} add(o){if(!this.children.length)this.value=o.value;this.append(o)}setAttribute(k,v){this.attrs[k]=String(v)}focus(){} reportValidity(){return true}
  querySelector(sel){return all(this).find(x=>sel==='[aria-pressed=true]'?x.attrs['aria-pressed']==='true':sel===`[data-key="${x.dataset?.key}"]`)}
}
const html=readFileSync(new URL('../../'+file,import.meta.url),'utf8'),ids=new Map(Array.from(html.matchAll(/<(\w+)[^>]*?\bid="([^"]+)"/g),m=>[m[2],new E(m[1])]));const header=new E('header');globalThis.document={documentElement:{},getElementById:id=>ids.get(id),querySelector:()=>header,createElement:t=>new E(t),createElementNS:(_,t)=>new E(t)};globalThis.Option=class extends E{constructor(label,v){super('option',label);this.value=String(v)}};globalThis.location=new URL('http://localhost/'+file+'?lang=en');return id=>ids.get(id)}
