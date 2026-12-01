import {node,button,field,select,t,en,shell} from '../../platform/ui.mjs';
import {projectState,isLoopback} from './lab-state.mjs';
import {labScene} from './lab-scene.mjs';
import {publicProject} from './public-model.mjs';
shell();
const $=id=>document.getElementById(id),root=$('view'),bar=$('settings'),nav=$('tabs'),notice=$('notice');
document.querySelector('main').classList.add('rb','svc');$('plant-outlook').hidden=true;
notice.setAttribute('role','status');
let scene=null,generation=0;
if(isLoopback(location.hostname)&&new URLSearchParams(location.search).get('project')==='review'){
  const file=node('input');file.type='file';file.accept='.json';bar.append(field(t('Lokales Anlagenprojekt','Local plant project'),file));
  notice.textContent=t('Projektdatei öffnen. Die Daten bleiben im Browser.','Open the project file. Its contents stay in this browser.');
  file.onchange=async()=>{const token=++generation,blob=file.files[0];if(!blob)return;scene?.dispose();scene=null;nav.replaceChildren();root.replaceChildren();
    try{if(blob.size>64*1024*1024)throw Error('64 MiB limit');const raw=JSON.parse(await blob.text());if(token!==generation)return;mount(projectState(raw),raw)}
    catch(e){if(token===generation){nav.replaceChildren();root.replaceChildren();notice.textContent=t('Projekt nicht geladen: ','Project not loaded: ')+e.message}}
  };
}else{
  bar.hidden=true;
  notice.textContent=t('Labormodell wird geladen …','Loading laboratory model …');
  try{
    const res=await fetch(new URL('../../../data/plantlife/lab-public.json',import.meta.url));
    if(!res.ok)throw Error(`HTTP ${res.status}`);
    const raw=publicProject(await res.json());mount(projectState(raw),raw);
  }catch(e){root.replaceChildren();nav.replaceChildren();notice.textContent=t('Labormodell nicht geladen: ','Laboratory model not loaded: ')+e.message}
}
window.addEventListener('pagehide',e=>{if(!e.persisted){generation++;scene?.dispose()}});
function mount(m,raw){
  notice.textContent=t('Planungsmodell · keine Messdaten oder Betriebsfreigabe.','Planning model · no measurements or operating clearance.');
  const name=a=>en?(a.fields.nameEn?.value??a.fields.Bezeichnung?.value):a.fields.Bezeichnung?.value;
  const chooser=(label,items,fn)=>{const s=select(items);s.setAttribute('aria-label',label);s.onchange=()=>fn(s.value);nav.append(field(label,s));return s};
  const search=node('input');search.type='search';nav.append(field(t('Suchen','Search'),search));
  let sub='',medium='',scenario=null,id='',view='3d',walls=true,sheet=m.sheets[0],scale=1;
  const all=t('Alle','All'),options=keys=>[['',all],...[...keys].map(k=>[k,k])];
  const subMenu=chooser(t('Subsystem','Subsystem'),options(m.subs.keys()),v=>{sub=v;filter(true)});
  const pathMenu=chooser(t('Stoff-/Energiepfad','Process / utility path'),options(m.media.keys()),v=>{medium=v;filter(false)});
  const reg=chooser(t('Objektregister','Object register'),[],v=>pick(v,true));
  if(m.scenarios.length)chooser(t('Szenarioreferenz','Scenario reference'),[['','—'],...m.scenarios.map(s=>[s.id,s.title.value])],v=>{scenario=m.scenarios.find(s=>s.id===v);sync()});
  const layout=node('div'),left=node('section'),details=node('aside'),toolbar=node('div'),stage=node('div'),canvas=node('canvas'),fallback=node('p'),paper=node('div'),sheetInfo=node('p'),scroll=node('div'),layer=node('div');
  details.id='rb-detail';layout.className='rb-inspect';stage.className='rb-stage';toolbar.className='rb-twin-tools';canvas.tabIndex=0;
  canvas.setAttribute('aria-label',t('3D: Pfeile drehen, Umschalt+Pfeile verschieben, +/− zoomen','3D: arrows orbit, Shift+arrows pan, +/- zoom'));
  stage.append(canvas,fallback);left.append(toolbar,stage,paper,mappingPlaceholder());function mappingPlaceholder(){return node('span')}layout.append(left,details);root.append(layout);
  const three=button('3D',()=>projection('3d')),pid=button('P&ID / PFD',()=>projection('pid'));
  const top=button(t('Draufsicht','Top view'),()=>scene?.focus([],true)),fit=button(t('Einpassen','Fit'),()=>scene?.focus());
  const wall=button(t('Wände','Walls'),()=>{walls=!walls;wall.setAttribute('aria-pressed',String(walls));rebuild(false)});wall.setAttribute('aria-pressed','true');toolbar.append(three,pid,top,fit,wall);
  const pages=select(m.sheets.map(s=>[s.page,`${s.page} · ${s.title}`]));
  pages.onchange=()=>{sheet=m.sheets.find(s=>s.page===Number(pages.value));scale=1;drawing()};
  scroll.tabIndex=0;scroll.style.cssText='max-height:65vh;max-width:100%;overflow:auto';layer.style.position='relative';scroll.append(layer);
  const zoom=n=>{scale=Math.min(6,Math.max(1,scale*n));layer.style.width=`${100*scale}%`};
  paper.append(field(t('Zeichnung','Drawing'),pages),button('+',()=>zoom(1.5)),button('−',()=>zoom(1/1.5)),scroll,sheetInfo);
  let drag=null;scroll.onpointerdown=e=>{if(e.button||e.target.closest('button'))return;drag=[e.clientX,e.clientY,scroll.scrollLeft,scroll.scrollTop];scroll.setPointerCapture(e.pointerId)};
  scroll.onpointermove=e=>{if(drag){scroll.scrollLeft=drag[2]+drag[0]-e.clientX;scroll.scrollTop=drag[3]+drag[1]-e.clientY}};
  scroll.onpointercancel=scroll.onpointerup=()=>{drag=null};
  const related=()=>new Set([...(m.media.get(medium)??[]),...(scenario?.assets.value??[])]);
  function drawing(){
    layer.replaceChildren();zoom(1);if(!sheet)return;
    sheetInfo.textContent=`${sheet.code} · ${sheet.revision} · ${sheet.date} | ${t('Nicht zugeordnet','Unmapped')}: ${sheet.unmapped.join(', ')||'—'}`;
    const data=raw.pageImages?.[sheet.page];if(typeof data!=='string'||!/^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/=\s]+$/.test(data)){
      sheetInfo.textContent=`${sheet.code} · ${sheet.revision} · ${sheet.date}`;
      layer.append(node('p',t('Geprüfte Blattverweise. Originalzeichnung nicht zur Weitergabe freigegeben.','Verified sheet references. Original drawing not cleared for redistribution.')));
      const group=related();for(const [i,a] of sheet.anchors.entries()){const b=button(`${i+1} · ${a.id}`,()=>pick(a.id,false));b.dataset.id=a.id;b.title=a.review?.role??a.id;b.setAttribute('aria-pressed',String(id===a.id));if(id===a.id||group.has(a.id))b.style.outline=id===a.id?'3px solid var(--a)':'2px dashed var(--m)';layer.append(b)}return
    }
    const img=node('img');img.src=data;img.alt=sheet.title;img.draggable=false;img.style.cssText='width:100%;display:block';layer.append(img);
    const group=related();for(const a of sheet.anchors){const b=button(a.id,()=>pick(a.id,false));b.dataset.id=a.id;b.setAttribute('aria-pressed',String(a.id===id));b.style.cssText=`position:absolute;left:${100*a.point.value[0]*100/100}%;top:${100*a.point.value[1]}%;transform:translate(-50%,-50%);padding:1px 3px;min-height:0;font-size:.7rem`;
      if(a.id===id||group.has(a.id))b.style.outline=a.id===id?'3px solid var(--a)':'2px dashed var(--m)';layer.append(b)}
  }
  function renderFact(host,k,f){const d=node('p');d.append(node('strong',`${k}: `),node('span',`${f.value??'—'} ${f.unit??''}`),node('small',`${f.status} · ${f.source} · ${f.visibility} · ${f.limitations}`));host.append(d)}
  function sync(){
    const a=m.objects.get(id),group=related();reg.value=id;scene?.marks(id,group);details.replaceChildren();
    if(a){details.append(node('h2',`${id} · ${name(a)}`),node('small',`${a.visibility} · ${a.display.geometryStatus?.value??t('Keine Geometrie','No geometry')}`));
      for(const [k,f] of Object.entries(a.fields))renderFact(details,k,f);
      if(raw.visibility==='public')details.append(node('small','T · '+raw.documents.T.filename+' | D · '+raw.documents.D.filename+' | I · '+raw.documents.I.filename));
      for(const [k,f] of Object.entries(a.engineering))renderFact(details,'Engineering · '+k,f);
      for(const k of ['position','rotation','dimensions'])if(a.display[k])renderFact(details,'Display · '+k,a.display[k]);
      for(const c of a.conflicts??[]){details.append(node('strong',t('Ungeklärter Widerspruch: ','Unresolved conflict: ')+c.property));for(const f of c.candidates)renderFact(details,t('Quelle','Source'),f)}
      if(!m.sheetFor(id))details.append(node('small',t('Kein Zeichnungsanker.','No drawing anchor.')));
      for(const s of m.sheets.filter(s=>s.anchors.some(a=>a.id===id)))details.append(button(`${s.code} · ${s.page}`,()=>{sheet=s;pages.value=String(s.page);projection('pid')}));
    }else details.append(node('h2',t('Keine Auswahl','No selection')));
    const edges=medium?m.connections.filter(c=>c.relation.value[2]===medium):m.links.get(id)??[];
    for(const c of edges){const [from,to,med]=c.relation.value;const d=node('p');d.append(button(from,()=>pick(from,true)),node('span',` → ${med} → `),button(to,()=>pick(to,true)),node('small',`${c.relation.source} · ${c.relation.status} · ${c.visibility} · ${c.relation.limitations}`));details.append(d)}
    if(scenario){for(const k of ['title','inputs','validation'])renderFact(details,k,scenario[k]);for(const x of scenario.assets.value)details.append(button(x,()=>pick(x,true)))}
    if(view==='pid')drawing();
  }
  function list(){const rows=m.matches(search.value,sub,medium);reg.replaceChildren(...rows.map(a=>new Option(`${a.id} · ${name(a)}`,a.id)));return rows}
  function rebuild(focus){const ids=m.subs.get(sub);scene?.rebuild({walls,allowed:ids});if(focus)scene?.focus();scene?.marks(id,related())}
  function filter(focus){const rows=list();if(!rows.some(a=>a.id===id))id=rows[0]?.id??'';rebuild(focus);pick(id,false)}
  function pick(next,focus){
    if(next&&!m.matches(search.value,sub,medium).some(a=>a.id===next)){sub=subMenu.value='';medium=pathMenu.value='';search.value='';list();rebuild(false)}
    id=next;const s=m.sheetFor(id,sheet);if(s){sheet=s;pages.value=String(s.page)}
    if(focus&&id&&m.placed.some(a=>a.id===id))scene?.focus([id]);sync();
  }
  function projection(v){view=v;const threeD=v==='3d';stage.hidden=!threeD;paper.hidden=threeD;for(const b of [top,fit,wall])b.hidden=!threeD;three.setAttribute('aria-pressed',String(threeD));pid.setAttribute('aria-pressed',String(!threeD));sync();if(threeD)scene?.draw()}
  function failed(){canvas.hidden=true;fallback.textContent=t('3D nicht verfügbar. Register und Zeichnungen bleiben nutzbar.','3D unavailable. Use the register and drawings.');for(const b of [top,fit,wall])b.disabled=true;scene?.dispose();scene=null}
  try{scene=m.placed.length?labScene(canvas,m.placed,x=>pick(x,false),failed):null;if(!scene)failed()}catch{failed()}
  search.oninput=()=>filter(false);filter(false);projection('3d');
}
