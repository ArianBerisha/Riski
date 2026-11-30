import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
test('classic and workspace cascades meet only in a token-only stylesheet',()=>{
  const tokens=read('design-tokens.css');
  const palette=['#F7F5F0','#C63C25','#A93220','#23231F','#5F5D56','#FBFAF7','#F0EEE8','#D4D0C6'];
  assert.match(tokens,/:root\s*\{/);
  assert.equal((tokens.match(/\{/g)||[]).length,1);
  for(const name of ['styles.css','platform.css']){
    const sheet=read(name);assert.match(sheet,/^@import url\("\.\/design-tokens\.css"\);/);
    for(const color of palette){assert.ok(tokens.includes(color));assert.ok(!sheet.includes(color),name+': duplicated '+color)}
    for(const [,token] of sheet.matchAll(/var\((--[\w-]+)\)/g))assert.ok(tokens.includes(token+':'),token);
  }
  const css=read('platform.css').replace(/\/\*[\s\S]*?\*\//g,'');
  for(const [,selector] of css.matchAll(/(?:^|[;{}])\s*([^;{}]+)\{/g)){
    if(selector.startsWith('@media'))continue;
    assert.ok(selector.startsWith('.workspace'),selector);
  }
});
test('each workspace opts in; classic entry and service-worker asset list stay independent',()=>{
  for(const name of ['engineering','routes','platform','plantlife']){
    const html=read(name+'.html');assert.match(html,/<body class="workspace">/);
    assert.match(html,/href="platform\.css"/);assert.doesNotMatch(html,/<style\b|href="styles\.css"/);
  }
  assert.ok(read('platform.html').includes('index.html?classic=1'));
  assert.ok(read('sw.js').includes("'design-tokens.css'"));
});
