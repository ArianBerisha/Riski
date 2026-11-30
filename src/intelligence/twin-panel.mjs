import {t,node,link,button,en} from '../platform/ui.mjs';
import {localLab,api,taskFor} from './client.mjs';
import {snapshot} from './context.mjs';
import {finding} from './findings.mjs';
import {remember} from './session.mjs';
let pending;
export function attachLab(panel,scene,r,selected){
 pending?.abort();const ctrl=new AbortController();pending=ctrl;
 const ids=[...selected],task=ids.length===1?taskFor(ids[0]):null;
 const url='industrial.html'+(en?'?lang=en':'');panel.append(link(t('Industrial Intelligence öffnen','Open Industrial Intelligence'),url));
 if(!task)return;
 if(!localLab()){panel.append(node('small',t('Lokale Modellinferenz nicht verbunden. Anlagenrechnung bleibt aktiv.','Local model inference disconnected. Engineering calculations remain active.')));return}
 const out=node('div'),badge=node('output');badge.className='ii-twin-badge';out.setAttribute('role','status');panel.append(out);scene.prepend(badge);
 async function inspect(){out.textContent=t('Aktives Modell wird abgefragt …','Requesting active model …');try{
   const result=await api('infer',{task,context:snapshot(r)},AbortSignal.any([ctrl.signal,AbortSignal.timeout(8000)]));if(!out.isConnected||ctrl.signal.aborted)return;
   remember(result,snapshot(r),r.mode);out.replaceChildren(finding(result));badge.textContent=`${ids[0]} · ML / ${result.status} · ${result.version}`;
   if(result.status==='deviation')out.append(button(t('Technische Alternativen vergleichen','Compare engineering alternatives'),()=>document.querySelector('#tabs')?.children[4]?.click()));
 }catch(e){if(out.isConnected&&!ctrl.signal.aborted){out.textContent=t('Modell nicht verfügbar: ','Model unavailable: ')+e.message;badge.textContent=''}}}
 inspect();
}
