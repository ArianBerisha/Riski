import {t,node,button,field,select} from '../../platform/ui.mjs';
import {attachLab} from '../../intelligence/twin-panel.mjs';
import {localLab} from '../../intelligence/client.mjs';
import {objects,groups} from './network.mjs';
import {drawing,emptyCamera} from './drawing.mjs';
import {createTwin} from './twin.mjs';

export function serviceViewport({set,openAsset,inspect,summary}){
 let mode='3d',multi=false,cam=emptyCamera(),twin,cameraTools,context;
 function choose(id,extend=false){
  if(!objects.has(id))return;
  const ids=multi||extend?new Set(context.selected):new Set();
  if(ids.has(id))ids.delete(id);else ids.add(id);set(ids);
 }
 function changeMode(id){mode=id;render(context);context.host.querySelector(`[data-projection="${id}"]`)?.focus()}
 function picker(title,opts,val,fn){const e=select(opts);e.value=val;e.setAttribute('aria-label',title);e.onchange=()=>fn(e.value);return e}
 function render(c){
  context=c;const {host,selected,r}=c;host.replaceChildren();
  const bar=node('div');bar.className='svc-toolbar';
  for(const [id,title] of [['3d','3D'],['pid','P&ID']]){
   const b=button(title,()=>changeMode(id));b.dataset.projection=id;b.setAttribute('aria-pressed',String(mode===id));bar.append(b);
  }
  bar.append(picker(t('Objektregister','Object register'),[['',t('Objekt wählen','Select object')],...[...objects.keys()].map(id=>[id,id])],selected.size===1?[...selected][0]:'',v=>{if(v)choose(v)}));
  const tools=node('details');tools.className='svc-tools';tools.append(node('summary',t('Werkzeuge','Tools')));
  const m=node('input');m.type='checkbox';m.checked=multi;m.onchange=()=>{multi=m.checked;if(mode==='3d')twin?.update(r,selected,multi)};
  tools.append(field(t('Mehrfachauswahl','Multi-select'),m),picker(t('Leitungsgruppe','Piping group'),[['',t('Leitungsgruppe','Piping group')],...Object.keys(groups).map(k=>[k,k])],'',k=>{if(k)set([...(multi?selected:[]),...groups[k]])}),button(t('Leeren','Clear'),()=>set([])));bar.append(tools);host.append(bar);
  const layout=node('div'),scene=node('div'),panel=node('aside');layout.className='rb-inspect';panel.id='rb-detail';layout.append(scene,panel);host.append(layout);
  if(mode==='3d'){
   if(!twin){twin=createTwin({t,selectId:choose,connect:set,toPid:()=>changeMode('pid')});cameraTools=twin.element.querySelector('.rb-twin-tools')}
   scene.append(twin.element);tools.append(cameraTools);twin.update(r,selected,multi);
  }else{
   twin?.hide();scene.append(drawing({view:'pid',r,selected,cam,t,labels:false,choose:(id,shift)=>{choose(id,shift);context.host.querySelector(`[data-id="${id}"]`)?.focus()}}));
   tools.append(button('+',()=>{cam.z=Math.min(4,cam.z*1.5);render(c)}),button('−',()=>{cam.z=Math.max(1,cam.z/1.5);render(c)}),button(t('Einpassen','Fit drawing'),()=>{cam=emptyCamera();render(c)}));
  }
  if(selected.size===1)inspect(panel,[...selected][0]);
  else if(!selected.size)summary(panel);
  else{panel.append(node('h2',`${selected.size} · ${t('Auswahl','Selection')}`));for(const id of selected)panel.append(button(id,()=>openAsset(id)))}
  if(localLab())attachLab(panel,scene,r,selected);
 }
 return {render,projection(id){mode=id},hide(){twin?.hide()},dispose(){twin?.dispose()}};
}
