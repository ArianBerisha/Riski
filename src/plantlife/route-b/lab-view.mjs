import {node,button,field,select,t,en,shell} from '../../platform/ui.mjs';
import {projectState,isLoopback} from './lab-state.mjs';
import {labScene} from './lab-scene.mjs';
import {publicProject} from './public-model.mjs';
import {labRevision} from './lab-revision.mjs';
import {spatialRoutes} from './lab-routes.mjs';
import {sheetViewer} from './lab-sheet-view.mjs';
import {analysis,fact} from './lab-analysis.mjs';
shell();
const $=id=>document.getElementById(id),root=$('view'),bar=$('settings'),nav=$('tabs'),notice=$('notice');
document.querySelector('main').classList.add('rb','svc');$('plant-outlook').hidden=true;notice.setAttribute('role','status');
let scene=null,generation=0;
if(isLoopback(location.hostname)&&new URLSearchParams(location.search).get('project')==='review'){
  const file=node('input');file.type='file';file.accept='.json';bar.append(field(t('Lokales Anlagenprojekt','Local plant project'),file));notice.textContent=t('Projektdatei öffnen. Die Daten bleiben im Browser.','Open the project file. Its contents stay in this browser.');
  file.onchange=async()=>{const token=++generation,blob=file.files[0];if(!blob)return;scene?.dispose();scene=null;nav.replaceChildren();root.replaceChildren();try{if(blob.size>64*1024*1024)throw Error('64 MiB limit');const raw=JSON.parse(await blob.text());if(token===generation)mount(projectState(raw),raw)}catch(e){if(token===generation){nav.replaceChildren();root.replaceChildren();notice.textContent=t('Projekt nicht geladen: ','Project not loaded: ')+e.message}}};
}else{
  bar.hidden=true;notice.textContent=t('Labormodell wird geladen …','Loading laboratory model …');try{const res=await fetch(new URL('../../../data/plantlife/lab-public.json',import.meta.url));if(!res.ok)throw Error(`HTTP ${res.status}`);const raw=labRevision(publicProject(await res.json()));mount(projectState(raw),raw)}catch(e){root.replaceChildren();nav.replaceChildren();notice.textContent=t('Labormodell nicht geladen: ','Laboratory model not loaded: ')+e.message}
}
window.addEventListener('pagehide',e=>{if(!e.persisted){generation++;scene?.dispose()}});
function mount(m,raw){
  m.routes=spatialRoutes(m.objects,m.connections);const byEdge=new Map(m.routes.map(r=>[r.id,r]));
  notice.textContent=t('Planungsmodell · keine Messdaten oder Betriebsfreigabe.','Planning model · no measurements or operating clearance.');
  const name=a=>en?(a.fields.nameEn?.value??a.fields.Bezeichnung?.value):a.fields.Bezeichnung?.value;
  const chooser=(label,items,fn)=>{const s=select(items);s.setAttribute('aria-label',label);s.onchange=()=>fn(s.value);nav.append(field(label,s));return s};
  const search=node('input');search.type='search';nav.append(field(t('Suchen','Search'),search));
  let sub='',medium='',scenario=null,id='',view='3d',walls=true,animate=!matchMedia('(prefers-reduced-motion: reduce)').matches,pending=null,racks=true;
  const all=t('Alle','All'),options=keys=>[['',all],...[...keys].map(k=>[k,k])];
  const subMenu=chooser(t('Subsystem','Subsystem'),options(m.subs.keys()),v=>{sub=v;filter(true)}),pathMenu=chooser(t('Stoff-/Energiepfad','Process / utility path'),options(m.media.keys()),v=>{medium=v;filter(false)}),reg=chooser(t('Objektregister','Object register'),[],v=>pick(v,true));
  if(m.scenarios.length)chooser(t('Szenarioreferenz','Scenario reference'),[['','—'],...m.scenarios.map(s=>[s.id,s.title.value])],v=>{scenario=m.scenarios.find(s=>s.id===v);sync()});
  const layout=node('div'),left=node('section'),details=node('aside'),toolbar=node('div'),stage=node('div'),canvas=node('canvas'),fallback=node('p'),caption=node('small'),sheet=sheetViewer(m,raw,x=>pick(x,true));
  details.id='rb-detail';layout.className='rb-inspect';stage.className='rb-stage';toolbar.className='rb-twin-tools';canvas.tabIndex=0;canvas.setAttribute('aria-label',t('3D: Pfeile drehen, Umschalt+Pfeile verschieben, +/− zoomen','3D: arrows orbit, Shift+arrows pan, +/- zoom'));stage.append(canvas);left.append(toolbar,stage,fallback,caption,sheet.element);layout.append(left,details);root.append(layout);
  const three=button('3D',()=>projection('3d')),pid=button('P&ID / PFD',()=>projection('pid'));toolbar.append(three,pid);
  const controls=[];function control(label,fn){const b=button(label,fn);controls.push(b);toolbar.append(b);return b}
  for(const [key,de,eng] of [['full','Gesamtansicht','Fit'],['front','Vorne','Front view'],['side','Seite','Side view'],['top','Draufsicht','Top view']])control(t(de,eng),()=>scene?.focus([],key));
  control(t('Vorherige Ansicht','Previous view'),()=>scene?.back());const wall=control('',()=>{walls=walls===true?'frame':walls==='frame'?false:true;wallLabel();rebuild(false)});
  function wallLabel(){wall.textContent=t('Wände: ','Walls: ')+(walls===true?t('massiv','solid'):walls?t('Rahmen','frame'):t('aus','off'))}wallLabel();
  const routes=control(t('Leitungstrassen','Overhead routes'),()=>{racks=!racks;routes.setAttribute('aria-pressed',String(racks));scene?.showRoutes(racks)});routes.setAttribute('aria-pressed','true');
  const play=control(t('Flussanimation','Flow animation'),()=>{animate=!animate;sync()});
  caption.textContent=t('Ziehen: drehen · Umschalt+Ziehen: verschieben · Rad/Pinch: zoomen. Leitungen: angenommene Darstellung, kein Bestandsplan. Blau: H₂ · Orange: Kabeltrasse · Rot: Wärme. Pfeile erklären die Richtung, nicht den Durchsatz.','Drag to orbit · Shift-drag to pan · wheel/pinch to zoom. Routes are display assumptions, not as-built. Blue: hydrogen · orange: cable tray · red: heat. Arrows explain direction, not throughput.');
  const edges=()=>medium?m.connections.filter(c=>c.relation.value[2]===medium):m.links.get(id)??[];
  function sync(){const a=m.objects.get(id),links=edges(),group=new Set([...links.flatMap(c=>c.relation.value.slice(0,2)),...(scenario?.assets.value??[])]);reg.value=id;scene?.marks(id,group);scene?.paths(links,animate);play.setAttribute('aria-pressed',String(animate));details.replaceChildren();
    if(a){details.append(node('h2',`${id} · ${name(a)}`),node('small',`${a.visibility} · ${a.display.geometryStatus?.value??t('Keine Geometrie','No geometry')}`));if(a.display.position)details.append(node('small',t('Bauteildetails schematisch; keine CAD-Maße.','Component detail is illustrative, not dimensioned CAD.')),button(t('Auswahl fokussieren','Focus selection'),()=>{projection('3d');scene?.focus([id])}));
      const reconciliation=a.fields['Quellenabgleich / Source reconciliation'];if(reconciliation)details.append(node('p',reconciliation.limitations));details.append(analysis(a));
      const facts=node('details');facts.append(node('summary',t('Daten und Quellen','Data and sources')));for(const [k,f] of Object.entries(a.fields))fact(facts,k,f);if(raw.visibility==='public')for(const [k,d] of Object.entries(raw.documents))facts.append(node('small',`${k} · ${d.filename}`));for(const [k,f] of Object.entries(a.engineering))fact(facts,'Engineering · '+k,f);for(const [k,f] of Object.entries(a.display))fact(facts,'Display · '+k,f);details.append(facts);
      for(const c of a.conflicts??[]){details.append(node('strong',t('Ungeklärter Widerspruch: ','Unresolved conflict: ')+c.property));for(const f of c.candidates)fact(details,t('Quelle','Source'),f)}if(!m.sheetFor(id))details.append(node('small',t('Kein Zeichnungsanker.','No drawing anchor.')));for(const s of m.sheets.filter(s=>s.anchors.some(a=>a.id===id)))details.append(button(`${s.code} · ${s.page}`,()=>{sheet.selectSheet(s);projection('pid')}));
    }else details.append(node('h2',t('Keine Auswahl','No selection')));
    for(const c of links){const r=byEdge.get(c.id),d=node('p');d.append(button(r.from,()=>pick(r.from,true)),node('span',` → ${r.medium} → `),button(r.to,()=>pick(r.to,true)),node('small',`${c.id} · ${c.relation.source} · ${c.relation.status} · ${c.visibility} · ${c.relation.limitations}`),node('small',r.points.length?t('3D-Trasse und Anschlüsse: angenommen.','3D route and ports: assumed.'):t('Nur Funktionsbeziehung; keine räumliche Trasse.','Functional relationship only; no spatial route.')));details.append(d)}if(scenario){for(const k of ['title','inputs','validation'])fact(details,k,scenario[k]);for(const x of scenario.assets.value)details.append(button(x,()=>pick(x,true)))}if(view==='pid')sheet.update(id,group);
  }
  function list(){const rows=m.matches(search.value,sub,medium);reg.replaceChildren(...rows.map(a=>new Option(`${a.id} · ${name(a)}`,a.id)));return rows}
  function rebuild(focus){scene?.rebuild({walls,allowed:m.subs.get(sub)});if(focus)scene?.focus()}
  function filter(focus){const rows=list();if(!rows.some(a=>a.id===id))id=rows[0]?.id??'';rebuild(focus);pick(id,false)}
  function pick(next,focus){if(next&&!m.matches(search.value,sub,medium).some(a=>a.id===next)){sub=subMenu.value='';medium=pathMenu.value='';search.value='';list();rebuild(false)}id=next;pending=null;sheet.forId(id);if(focus&&m.objects.get(id)?.display.position){if(view==='3d')scene?.focus([id]);else pending=id}sync()}
  function projection(v){view=v;const threeD=v==='3d';stage.hidden=caption.hidden=!threeD;sheet.element.hidden=threeD;for(const b of controls)b.hidden=!threeD;three.setAttribute('aria-pressed',String(threeD));pid.setAttribute('aria-pressed',String(!threeD));sync();if(threeD){if(pending)scene?.focus([pending]);pending=null;scene?.draw()}}
  function failed(){canvas.hidden=true;fallback.textContent=t('3D nicht verfügbar. Register und Zeichnungen bleiben nutzbar.','3D unavailable. Use the register and drawings.');for(const b of controls)b.disabled=true;scene?.dispose();scene=null}
  try{scene=m.placed.length?labScene(canvas,m.placed,x=>pick(x,false),failed,m.routes):null;if(!scene)failed()}catch{failed()}search.oninput=()=>filter(false);filter(false);projection('3d');
}
