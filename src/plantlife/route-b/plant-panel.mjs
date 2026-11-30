import {node,t,button,field,select,num} from '../../platform/ui.mjs';
import {objects,groups} from './network.mjs';
import {solve} from './solver.mjs';
import {drawing,emptyCamera} from './drawing.mjs';
import {createTwin} from './twin.mjs';
import {attachLab} from '../../intelligence/twin-panel.mjs';
export function plantPanel({changeSelection,inspectDetails,names,groupNames}){
 let mode='3d',multi=false,cam=emptyCamera(),labels=false,twin,last;
 function choose(id,extend=false){const set=new Set(last.selected);if(multi||extend){set.has(id)?set.delete(id):set.add(id)}else{set.clear();set.add(id)}changeSelection(set)}
 function switchTo(m){mode=m;render(last);last.parent.querySelector(`[data-projection="${m}"]`)?.focus()}
 function render(context){last=context;const {parent,r,selected,inputs}=context;parent.replaceChildren();
 const bar=node('div');bar.className='rb-twin-bar';parent.append(bar);
 for(const [id,title] of [['3d',t('3D-Anlage','3D plant')],['pid','P&ID']]){const b=button(title,()=>switchTo(id));b.dataset.projection=id;b.setAttribute('aria-pressed',String(mode===id));bar.append(b)}
 const mult=button(t('Mehrfachauswahl','Multi-select'),()=>{multi=!multi;render(context);parent.querySelector('[data-multi]')?.focus()});mult.dataset.multi='';mult.setAttribute('aria-pressed',String(multi));bar.append(mult,button(t('Auswahl löschen','Clear selection'),()=>changeSelection(new Set())));
 const g=select([['',t('Leitungsgruppe','Piping group')],...Object.entries(groupNames)]);g.setAttribute('aria-label',t('Leitungsgruppe','Piping group'));g.onchange=()=>{if(g.value)changeSelection(new Set([...(multi?selected:[]),...groups[g.value]]))};
 const item=select([['',t('Tag suchen','Find tag')],...[...objects.keys()].map(id=>[id,id])]);item.setAttribute('aria-label',t('Objektregister','Object register'));if(selected.size===1)item.value=[...selected][0];item.onchange=()=>{if(item.value)choose(item.value)};bar.append(g,item);
 const layout=node('div'),scene=node('div'),details=node('aside');layout.className='rb-inspect';details.id='rb-detail';layout.append(scene,details);parent.append(layout);
 if(mode==='3d'){twin??=createTwin({t,selectId:choose,connect:changeSelection,toPid:()=>switchTo('pid')});scene.append(twin.element);twin.update(r,selected,multi)}
 else{twin?.hide();const controls=node('div');controls.className='rb-twin-tools';const redraw=fn=>()=>{fn();render(context)};controls.append(button('+',redraw(()=>cam.z=Math.min(4,cam.z*1.5))),button('−',redraw(()=>cam.z=Math.max(1,cam.z/1.5))),button(t('Gesamtansicht','Fit drawing'),redraw(()=>cam=emptyCamera())),button(t('Leitungstags','Line tags'),redraw(()=>labels=!labels)));scene.append(controls,drawing({view:'pid',r,selected,cam,t,labels,choose:(id,shift)=>{choose(id,shift);last.parent.querySelector(`[data-id="${id}"]`)?.focus()}}))}
 details.append(node('small',t('Inspektion','Inspection')+' / '+selected.size));if(!selected.size)details.append(node('p',t('Objekt im Modell oder Register wählen.','Select an object in the model or register.')));else for(const id of selected)inspectDetails(details,id);
 attachLab(details,scene,r,selected);
 const base=solve(inputs,'base'),comp=node('details');comp.open=r.action!=='base';comp.className='rb-change';comp.append(node('summary',t('Betriebspunkt · Referenzvergleich','Operating point · baseline comparison')),node('p',`${names[r.action]} · ${t('gleicher Fall und Modellmonat','same case and model month')}`));
 for(const [name,v,b,unit] of [['Q',r.q,base.q,'m³/h'],['P',r.kw,base.kw,'kW'],[t('Kapazität','Capacity'),r.thermal.capacity,base.thermal.capacity,'kW']])comp.append(node('span',`${name}: ${num(b,2)} → ${num(v,2)} ${unit} · Δ ${num(v-b,2)} ${unit}`));scene.append(comp);
 }
 return {render,openPid(){mode='pid'},hide(){twin?.hide()},dispose(){twin?.dispose()}};
}
