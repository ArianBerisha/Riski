import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {catalog,assess,keys} from '../../src/mobility/model.mjs';
const read = p => readFileSync(new URL('../../'+p,import.meta.url));
test('unchanged numerical paths match the actual v8.2 functions',async()=>{
  const source=read('app.js'), bytes=read('data/registry.json');
  assert.equal(createHash('sha1').update(`blob ${source.length}\0`).update(source).digest('hex'),'0b9f44eb1f9299af1ea2c0ddd711577092c41f58');
  const d=await catalog(bytes);
  const ctx=vm.createContext({localStorage:{},document:{querySelector:()=>({})},fetch:()=>new Promise(()=>{}),registry:bytes.toString()});
  vm.runInContext(source.toString(),ctx);
  vm.runInContext('D=JSON.parse(registry)',ctx);
  const base={mode:'car',n:20,road:'urban',belt:'unknown',seat:'front',age:'mid',esc:false};
  function compare(items){
    ctx.rows=items.map((a,i)=>({...a,id:String(i)}));
    const r=assess(ctx.rows,d);
    const old=vm.runInContext('A=rows; ({each:A.map(calc), day:total()})',ctx);
    for(const k of keys){
      for(const row of r.endpoints[k].covered)assert.equal(row.value,old.each[Number(row.id)][k],k);
      if(r.endpoints[k].status==='estimated')assert.equal(r.endpoints[k].totalValue,old.day[k],k);
    }
  }
  for(const road of Object.keys(d.car.road))for(const belt of Object.keys(d.car.belt))
    for(const seat of Object.keys(d.car.seat))for(const age of Object.keys(d.car.age))
      for(const esc of [false,true])compare([{...base,road,belt,seat,age,esc}]);
  const generic=['bus','train','plane'].map(mode=>({mode,n:20}));
  for(const a of generic)compare([a]);
  compare([base,...generic]);compare([...generic,base].reverse());
  compare([{...base,n:10},{...base,n:10}]);
});
