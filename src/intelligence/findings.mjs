import {node,t,num} from '../platform/ui.mjs';
export function finding(result){
 const box=node('section');box.className='ii-finding';box.dataset.finding=result.status;
 box.append(node('small',t('Modellausgabe · synthetisch','Model output · synthetic')+' · '+result.asset+' · '+result.version));
 if(result.status==='abstained'){box.append(node('p',t('Keine Bewertung: ','No estimate: ')+result.reason));return box}
 box.append(node('h3',result.status==='deviation'?t('Abweichung vom Referenzbereich','Outside reference behavior'):t('Im Referenzbereich','Within reference behavior')),
 node('p',`${t('Distanz','Distance')} ${num(result.score,3)} · ${t('Schwelle','threshold')} ${num(result.threshold,3)}`));
 const ul=node('ul');for(const e of result.evidence)ul.append(node('li',`${e.feature}: ${num(e.value,3)} ${e.unit} · ${t('Referenzmittel','reference mean')} ${num(e.reference,3)} (${num(e.standardizedDeviation,2)} σ)`));box.append(ul,node('small',t('Einzelabweichungen, keine kausalen Beiträge. Keine Ausfalldiagnose.','Marginal deviations, not causal contributions. Not a failure diagnosis.')));
 const more=node('details');more.append(node('summary',t('Herkunft','Provenance')),node('pre',JSON.stringify({dataset:result.dataset,artifact:result.sha256,scope:result.provenance},null,2)));box.append(more);return box;
}
