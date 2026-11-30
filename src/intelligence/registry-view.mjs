import {node,t,num,field,select} from '../platform/ui.mjs';
export function comparison(root,versions,table){
 if(versions.length<2)return;
 const options=versions.map(v=>[v.id,v.id]),a=select(options),b=select(options);b.selectedIndex=1;const out=node('div');
 const update=()=>{const x=versions.find(v=>v.id===a.value),y=versions.find(v=>v.id===b.value);out.replaceChildren();if(x.id===y.id||x.dataset!==y.dataset||x.task!==y.task){out.append(node('p',t('Zwei Versionen gleicher Aufgabe und Datenbasis wählen.','Select two versions with the same task and dataset.')));return}
 out.append(node('p',`${x.features.join(', ')} → ${y.features.join(', ')}`),table(['Test',x.id,y.id,'Δ'],['precision','recall','f1','falsePositiveRate'].map(k=>{const p=x.evaluation.test[k],q=y.evaluation.test[k];return [k,p==null?'—':num(p,4),q==null?'—':num(q,4),p==null||q==null?'—':num(q-p,4)]})))};
 a.onchange=b.onchange=update;root.append(node('h3',t('Vergleich derselben Testkampagnen','Compare on identical test campaigns')),field('A',a),field('B',b),out);update();
}
