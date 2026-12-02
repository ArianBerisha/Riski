import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read = p => readFileSync(new URL('../../'+p, import.meta.url), 'utf8');

test('canonical product URLs and fallback links', () => {
  const page = read('index.html');
  assert.deepEqual([...page.matchAll(/<a href="\.\/(\w+)\.html">([^<]+)<\/a>/g)].map(m=>m.slice(1)), [['plantlife','PlantLife Intelligence'],['mobility','Mobility Intelligence']]);
  assert.match(read('plantlife.html'), /src="src\/plantlife\/route-b\/entry\.mjs"/);
  assert.match(read('plantlife.html'), /rel="canonical" href="\.\/plantlife\.html"/);
});
for (const [alias,target] of [['platform','index'],['engineering','plantlife']]) {
  test(`${alias} is only a redirect and preserves bookmark state`, () => {
    const page = read(`${alias}.html`);
    assert.doesNotMatch(page, /type="module"|rel="stylesheet"/);
    assert.ok(page.includes(`href="./${target}.html"`));
    const code = page.match(/<script>(.*?)<\/script>/s)[1];
    for (const suffix of ['', '?lang=en&project=review#pid','?lang=de#plant']) {
      const location = new URL(`https://host.invalid/Riski/${alias}.html${suffix}`);
      let result;
      location.replace = path => { result = new URL(path,location).href; };
      vm.runInNewContext(code,{URL,location});
      assert.equal(result,`https://host.invalid/Riski/${target}.html${suffix}`);
    }
  });
}
test('Mobility aliases preserve workspaces and reference modules', () => {
  for(const p of ['classic','routes','suite']) assert.match(read(p+'.html'), /src="src\/mobility\/compat\.mjs"/);
  const page = read('mobility.html');
  assert.match(page, /<body class="workspace"><header><\/header>/);
  for(const key of ['today','journey','trajectory']) assert.ok(page.includes(`id="${key}"`));
  for(const mod of ['assessment','evidence','trajectory','plot','saved']) assert.ok(read('src/classic/'+mod+'.mjs').length);
});
