// DOM wiring test, not a browser. Real UI handlers, generator, HTTP API, training worker and SQLite.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {setTimeout as sleep} from 'node:timers/promises';
const worker=spawn(process.env.PYTHON??'python',['-u','tests/intelligence-lab/rpc.py'],{env:{...process.env,PYTHONPATH:'.'},stdio:['pipe','pipe','inherit']});
const pending=[];createInterface({input:worker.stdout}).on('line',l=>pending.shift()?.(JSON.parse(l)));
globalThis.fetch=async(path,o)=>{const wait=new Promise(resolve=>pending.push(resolve));worker.stdin.write(JSON.stringify({path,method:o.method,body:o.body?JSON.parse(o.body):null})+'\n');const r=await wait;return {ok:r.status<400,status:r.status,json:()=>r.data}};
class E{constructor(tag){this.tag=tag;this.children=[];this.attrs={};this.textContent='';this.value='';this.style={};this.dataset={};this.isConnected=true}
 append(...nodes){this.children.push(...nodes)}prepend(...nodes){this.children.unshift(...nodes)}replaceChildren(...nodes){this.children=nodes}setAttribute(k,v){this.attrs[k]=String(v)}focus(){}reportValidity(){return true}get valueAsNumber(){return Number(this.value)}add(o){if(!this.children.length)this.value=o.value;this.append(o)}}
globalThis.Node=E;globalThis.Option=class extends E{constructor(s,v){super('option');this.textContent=s;this.value=v}};
globalThis.location=new URL('http://127.0.0.1:8765/industrial.html?lang=en');const store=new Map();globalThis.sessionStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
const ids=new Map(['ii-status','ii-nav','lab','scope'].map(k=>[k,new E('div')]));globalThis.document={documentElement:{},getElementById:k=>ids.get(k),querySelector:()=>new E('header'),createElement:k=>new E(k),createElementNS:(_,k)=>new E(k)};
const all=e=>[e,...e.children.flatMap(all)],root=ids.get('lab'),nav=ids.get('ii-nav'),find=(tag,s)=>all(root).find(e=>e.tag===tag&&e.textContent===s),click=async s=>{const b=find('button',s);assert.ok(b,s);assert.notEqual(b.disabled,true);await b.onclick()};
try{
 await import('../../src/intelligence/lab.mjs');for(let i=0;i<200&&ids.get('ii-status').textContent!=='Local lab connected';i++)await sleep(25);
 assert.equal(ids.get('ii-status').textContent,'Local lab connected');assert.equal(nav.children.length,7);
 nav.children[4].onclick();await click('Generate solver dataset');await click('Start training');nav.children[5].onclick();await click('Register');await click('Activate');
 nav.children[1].onclick();const mode=all(root).find(e=>e.tag==='select');mode.value='fouled';mode.onchange();await click('Run active model');assert.ok(find('h3','Outside reference behavior'));
 nav.children[6].onclick();all(root).find(e=>e.tag==='input').value='which source?';await click('Explain evidence');assert.match(all(root).find(e=>e.tag==='output').textContent,/process-v1.*ds-/);
 const {attachLab}=await import('../../src/intelligence/twin-panel.mjs'),{solve}=await import('../../src/plantlife/route-b/solver.mjs');const panel=new E('aside'),scene=new E('section');attachLab(panel,scene,solve({mode:'limited'}),new Set(['J-101']));for(let i=0;i<80&&!all(panel).some(e=>e.dataset.finding==='deviation');i++)await sleep(20);
 assert.ok(all(panel).some(e=>e.dataset.finding==='deviation'));assert.match(all(scene).find(e=>e.tag==='output').textContent,/J-101.*process-v1/);
 console.log('PASS model development → register → activate → infer → explain → selected twin asset with real local ASGI backend');
}finally{worker.stdin.end();worker.kill()}
