import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {evidenceIndex} from '../../src/classic/evidence.mjs';
import {coverageView} from '../../src/classic/matrix.mjs';
import {evaluateDay} from '../../src/classic/assessment.mjs';
const read=n=>JSON.parse(readFileSync(new URL('../../data/'+n+'.json',import.meta.url)));
const d=read('registry'),rows=evidenceIndex(d,read('parameters'),read('browser_registry'));
const node=(tag,text='')=>({tag,text,children:[],append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x}});
const flatten=e=>[e.text,...e.children.flatMap(flatten)];
for(const lang of [0,1])test('search and disclosure show evidence and exclude unrelated modes: '+lang,()=>{
 const h={node,unitName:u=>u,txt:(...s)=>s[lang]},root=node('div');
 coverageView(root,rows,d,h,'walk');const text=flatten(root).join(' ');
 assert.match(text,/Department for Transport/);assert.match(text,/27 \/ 1000000000 person_mile/);assert.match(text,/Latvia/);assert.doesNotMatch(text,/Snow-park/);
 coverageView(root,rows,d,h,'ebike','blocked');assert.match(flatten(root).join(' '),/TraumaRegister DGU/);
 coverageView(root,rows,d,h,'not-a-mode');assert.ok(flatten(root).includes(lang?'No matches':'Keine Treffer'));
});
test('provenance refers only to the active car kernel, not the unused EU direct rate',()=>{
 const a={id:'a',mode:'car',n:1,road:'urban',age:'mid',seat:'front',esc:false,belt:'unknown'};const r=evaluateDay([a],d,rows);
 assert.ok(r.endpoints.death.totalValue>0);assert.equal(r.trace[0].sourceUrl,null);assert.equal(r.trace[0].candidateId,'eu2019_car_fatal');assert.notEqual(r.trace[0].parameterId,r.trace[0].candidateId);
});
test('a saved case cannot silently acquire units; fractional runs and negative distances are invalid',()=>{
 const a={id:'s',mode:'ski',studyId:'ES-1314-snowpark-feature-v1',n:2};assert.equal(evaluateDay([a],d,rows).trace[0].reason,'unitConflict');
 assert.equal(evaluateDay([{...a,n:.5,unit:'skier_run'}],d,rows).state,'invalid');
 assert.equal(evaluateDay([{id:'w',mode:'walk',n:-1}],d,rows).state,'invalid');
});
