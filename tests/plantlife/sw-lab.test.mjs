import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {readFileSync as read} from 'node:fs';
const root = new URL('../../', import.meta.url);
const base = 'https://example.github.io/Riski/';
const template = read(new URL('sw.js', root), 'utf8');
const json = path => JSON.parse(read(new URL(path, root)));
const groups = json('src/platform/public-files.json'), media = json('content/media.json');
const paths = [...new Set([...Object.entries(groups).flatMap(([dir,names]) =>
  names.map(n => dir === '.' ? n : dir+'/'+n)), ...Object.values(media).map(m => m.path).filter(Boolean)])];
const expected = paths.map(p => base+p).sort();
const staged = revision => template.replace('null; // @staged-policy', JSON.stringify({paths, revision})+';');
function boot(code) {
  const handlers = {}, removed = [], old = 'riski-platform:'+base+':old', other = 'riski-platform:https://other.example/:v1';
  let urls = [], version, online = false, missing = false, status = 200;
  const cache = {keys:async()=>[], addAll:async rs => { urls = Array.from(rs, r => r.url); }};
  runInNewContext(code, {self:{registration:{scope:base},addEventListener:(k,v)=>handlers[k]=v},URL,Request,
    fetch:async r=>{
      if (typeof r === 'string') return {ok:true,json:async()=>json(r.slice(base.length))};
      if (!online) throw Error('offline');
      return {url:r.url,status};
    }, caches:{has:async()=>false,open:async k=>{version=k;return cache},keys:async()=>[old,other,version],
      delete:async k=>removed.push(k),match:async(k,o)=>{assert.ok(o.cacheName.startsWith('riski-platform:'+base+':'));return missing?undefined:{url:k,status:200}}}});
  const life = async k=>{let done;handlers[k]({waitUntil:p=>done=p});await done;};
  const request = (path, overrides={}) => {
    let task;
    handlers.fetch({request:{method:'GET',mode:'cors',url:new URL(path,base).href,headers:new Headers(),...overrides},respondWith:p=>task=p});
    return task;
  };
  return {request,life,removed,old,urls:()=>urls,version:()=>version,
    online:n=>{online=true;status=n},miss:()=>{missing=true}};
}
for(const [kind, code] of [['checkout',template],['staged',staged('new')]]) {
  test(kind+': install exactly the public inventory, activate only this scope',async()=>{
    const w=boot(code); await w.life('install');await w.life('activate');
    assert.deepEqual(w.urls().sort(),expected);
    for(const p of ['classic.html','routes.html','engineering.html','src/plantlife/route-b/lab-view.mjs'])assert.ok(w.urls().includes(base+p));
    assert.ok(!w.urls().some(u=>/route-b\/(?:planner|workspace|service-viewport)|hydrogen-lab\.json/.test(u)));
    assert.deepEqual(w.removed,[w.old]);
  });
}
test('cold staged worker does not intercept non-public or non-GET traffic',()=>{
  const w=boot(staged('new'));
  for(const path of ['private.json','assets/unlisted.svg','src/plantlife/route-b/planner.mjs','api/inference','unknown.html','../other/index.html','blob:https://example.github.io/id','https://other.example/index.html'])assert.equal(w.request(path),undefined,path);
  for(const method of ['POST','HEAD','PUT'])assert.equal(w.request('index.html',{method}),undefined);
  assert.equal(w.request('index.html',{headers:new Headers({Range:'bytes=0-9'})}),undefined);
  assert.equal(w.request('index.html?secret=value',{mode:'navigate'}),undefined);
});
test('offline navigation and assets match only their own installed key',async()=>{
  const w=boot(staged('new'));
  for(const [path,key] of [['?lang=en','index.html'],['engineering.html?lang=de#pid','engineering.html'],['mobility.html?lang=en#journey','mobility.html']])assert.equal((await w.request(path,{mode:'navigate'})).url,base+key);
  assert.equal((await w.request('src/platform/ui.mjs')).url,base+'src/platform/ui.mjs');
  w.miss();await assert.rejects(w.request('plantlife.html',{mode:'navigate'}),/offline/);
  w.online(404);assert.equal((await w.request('plantlife.html',{mode:'navigate'})).status,404);
});
test('different revisions install into different caches',async()=>{
  const a=boot(staged('A')), b=boot(staged('B'));
  await a.life('install'); await b.life('install');assert.notEqual(a.version(),b.version());
});
