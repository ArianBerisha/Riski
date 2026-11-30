import {t,node,link,button,en} from '../platform/ui.mjs';
import {localLab,api,taskFor} from './client.mjs';
import {snapshot} from './context.mjs';
import {finding} from './findings.mjs';
import {remember} from './session.mjs';
import {solve} from '../plantlife/route-b/solver.mjs';
let pending;
export function attachLab(panel,scene,r,selected){
 pending?.abort();const ctrl=new AbortController();pending=ctrl;
 // The 3D viewport survives panel redraws. Never leave a finding from a previous selection on it.
 scene.querySelectorAll?.('.ii-twin-badge').forEach(e=>e.remove());
 const ids=[...selected],task=ids.length===1?taskFor(ids[0]):null;
 const url='industrial.html'+(en?'?lang=en':'');panel.append(link(t('Industrial Intelligence öffnen','Open Industrial Intelligence'),url));
 if(ids.length===1&&r.line[ids[0]]){const id=ids[0],base=solve({mode:r.mode,month:r.month},'base').line[id],line=r.line[id];panel.append(node('p',`${t('Hydraulischer Referenzvergleich, kein ML-Befund','Hydraulic reference comparison, not an ML finding')}: ${id} · Δp ${base.dp.toFixed(2)} → ${line.dp.toFixed(2)} kPa`),node('small',t('Keine unabhängige Druckmessung zur Leckage- oder Verstopfungsdiagnose.','No independent pressure observation for leak or obstruction diagnosis.')))}
 if(!task)return;
 if(!localLab()){panel.append(node('small',t('Lokale Modellinferenz nicht verbunden. Anlagenrechnung bleibt aktiv.','Local model inference disconnected. Engineering calculations remain active.')));return}
 const out=node('div'),badge=node('output'),stage=scene.querySelector?.('.rb-stage');badge.className='ii-twin-badge';out.setAttribute('role','status');panel.append(out);(stage??scene).prepend(badge);
 async function inspect(){out.textContent=t('Aktives Modell wird abgefragt …','Requesting active model …');try{
   const result=await api('infer',{task,context:snapshot(r)},AbortSignal.any([ctrl.signal,AbortSignal.timeout(8000)]));if(!out.isConnected||ctrl.signal.aborted)return;
   remember(result,snapshot(r),r.mode);out.replaceChildren(finding(result));badge.textContent=`${ids[0]} · ML / ${result.status} · ${result.version}`;
   if(result.status==='deviation')out.append(button(t('Technische Alternativen vergleichen','Compare engineering alternatives'),()=>(document.querySelector('[data-space="optimization"]')??document.querySelector('#tabs')?.children[4])?.click()));
 }catch(e){if(out.isConnected&&!ctrl.signal.aborted){out.textContent=t('Modell nicht verfügbar: ','Model unavailable: ')+e.message;badge.textContent=''}}}
 inspect();
}
