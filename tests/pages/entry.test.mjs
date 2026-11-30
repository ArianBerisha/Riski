import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
test('root and platform alias contain the same accessible static navigation without Classic bootstrap',()=>{
  const page=read('index.html');assert.equal(read('platform.html'),page);
  for(const [path,name] of [['routes','Mobility Intelligence'],['engineering','PlantLife Optimizer'],['classic','Classic Mobility']]){
    assert.ok(page.includes(`href="./${path}.html">${name}</a>`));assert.ok(read(path+'.html').includes('<main'));
  }
  assert.ok(!page.includes('src="app.js"'));assert.ok(!page.includes('location.replace'));
});
test('Classic is the complete original markup, apart from title and home link',()=>{
  const original=read('classic.html').trimEnd().replace('Classic Mobility · RISKⁱ','RISKⁱ').replace('href="index.html"','href="#today"');
  const hash=createHash('sha1').update(`blob ${Buffer.byteLength(original)}\0`).update(original).digest('hex');
  assert.equal(hash,'e3b370937f0f9a33436a8f4e78c53ec1c3273a20');
});
