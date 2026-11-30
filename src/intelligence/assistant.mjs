import {node,t,button,field,num} from '../platform/ui.mjs';
import {api} from './client.mjs';
export function assistant(root,task,context){
 const question=node('input');question.maxLength=300;const local=node('input');local.type='checkbox';const out=node('output'),submit=button(t('Belege erklären','Explain evidence'),async()=>{
  if(!question.value.trim())return;submit.disabled=true;
  try{const {facts,plan}=await api('explain',{task,context,question:question.value.trim(),localGenerator:local.checked});
   const text=plan.topic==='source'?`${facts.version} · ${facts.dataset} · ${facts.sha256}`:plan.topic==='limits'?t('Nur synthetischer Referenzvergleich. Keine Diagnose, Lebensdauer oder Betriebsfreigabe.','Synthetic reference comparison only. No diagnosis, lifetime or clearance.'):facts.status==='abstained'?facts.reason:`${facts.status} · ${num(facts.score,3)} / ${num(facts.threshold,3)} · `+facts.evidence.filter(x=>plan.features.includes(x.feature)).map(x=>`${x.feature}: ${num(x.value,3)} vs ${num(x.reference,3)} ${x.unit}`).join(' · ');
   out.textContent=`${plan.generator} · ${text}${plan.warning?' · '+plan.warning:''}`;
  }catch(e){out.textContent=e.message}finally{submit.disabled=false}
 });out.setAttribute('aria-live','polite');root.append(field(t('Frage zu Quelle, Abweichung oder Grenzen','Question about source, deviation or limits'),question),field(t('Optionales lokales Sprachmodell für Belegauswahl','Optional local language model for evidence selection'),local),submit,out);
}
