import {node,button,field,select,t,en,shell} from '../../platform/ui.mjs';
import {projectState,isLoopback} from './lab-state.mjs';
import {labScene} from './lab-scene.mjs';
import {publicProject} from './public-model.mjs';
shell();
const $=id=>document.getElementById(id),root=$('view'),bar=$('settings'),nav=$('tabs'),notice=$('notice');
document.querySelector('main').classList.add('rb','svc');$('plant-outlook').hidden=true;notice.setAttribute('role','status');
let scene=null,generation=0;
if(isLoopback(location.hostname)&&new URLSearchParams(location.search).get('project')==='review'){
  const file=node('input');file.type='file';file.accept='.json';bar.append(field(t('Lokales Anlagenprojekt','Local plant project'),file));notice.textContent=t('Projektdatei öffnen. Die Daten bleiben im Browser.','Open the project file. Its contents stay in this browser.');
  file.onchange=async()=>{const token=++generation,blob=file.files[0];if(!blob)return;scene?.dispose();scene=null;nav.replaceChildren();root.replaceChildren();try{if(blob.size>64*1024*1024)throw Error('64 MiB limit');const raw=JSON.parse(await blob.text());if(token===generation)mount(projectState(raw),raw)}catch(e){if(token===generation){nav.replaceChildren();root.replaceChildren();notice.textContent=t('Projekt nicht geladen: ','Project not loaded: ')+e.message}}};
}else{
  bar.hidden=true;notice.textContent=t('Labormodell wird geladen …','Loading laboratory model …');try{const res=await fetch(new URL('../../../data/plantlife/lab-public.json',import.meta.url));if(!res.ok)throw Error(`HTTP ${res.status}`);const raw=publicProject(await res.json());mount(projectState(raw),raw)}catch(e){root.replaceChildren();nav.replaceChildren();notice.textContent=t('Labormodell nicht geladen: ','Laboratory model not loaded: ')+e.message}
}
window.addEventListener('pagehide',e=>{if(!e.persisted){generation++;scene?.dispose()}});
function renderFact(host,k,f){const d=node('p');d.append(node('strong',`${k}: `),node('span',`${f.value??'—'} ${f.unit??''}`),node('small',`${f.status} · ${f.source} · ${f.visibility} · ${f.limitations}`));host.append(d)}
// Discrete planning facts only. Never parse ranges, inequalities or prose as exact points.
function analysis(a){const fig=node('figure'),groups=new Map();fig.className='svc-figure';fig.append(node('figcaption',a.id+' · '+t('Grafische Analyse','Graphical analysis')));
  for(const [key,f] of Object.entries(a.fields)){if(!f.unit||f.status!=='documented'||!/^\d+(?:[.,]\d+)?$/.test(String(f.value)))continue;const n=Number(String(f.value).replace(',','.'));if(!Number.isFinite(n))continue;if(!groups.has(f.unit))groups.set(f.unit,[]);groups.get(f.unit).push({key,f,n})}
  for(const [unit,rows] of groups){const max=Math.max(...rows.map(r=>r.n),0);if(!max)continue;const out=node('output');fig.append(node('small',`${t('Planungswerte','Planning values')} · 0 – ${rows.find(r=>r.n===max).f.value} ${unit}`));
    const inspect=r=>{out.textContent=`${r.key}: ${r.f.value} ${unit} · ${r.f.status} · ${r.f.source} · ${r.f.limitations}`};
    for(const r of rows){const b=button(`${r.key} · ${r.f.value} ${unit}`,()=>inspect(r)),mark=node('span');mark.style.cssText=`display:block;height:.45rem;width:${100*r.n/max}%;background:var(--a,currentColor)`;b.style.cssText='display:block;width:100%;text-align:left';b.append(mark);b.onfocus=b.onpointerenter=()=>inspect(r);fig.append(b)}inspect(rows[0]);fig.append(out)
  }
  fig.append(node('p',t('Keine Zeitreihe oder Kennlinie im Datensatz. Einzelwerte sind keine Messkurve.','No time series or characteristic curve in this dataset. Individual ratings are not a measured curve.')));return fig;
}
function mount(m,raw){
  notice.textContent=t('Planungsmodell · keine Messdaten oder Betriebsfreigabe.','Planning model · no measurements or operating clearance.');
  const name=a=>en?(a.fields.nameEn?.value??a.fields.Bezeichnung?.value):a.fields.Bezeichnung?.value;
  const chooser=(label,items,fn)=>{const s=select(items);s.setAttribute('aria-label',label);s.onchange=()=>fn(s.value);nav.append(field(label,s));return s};
  const search=node('input');search.type='search';nav.append(field(t('Suchen','Search'),search));
  let sub='',medium='',scenario=null,id='',view='3d',walls=true,sheet=m.sheets[0],scale=1,animate=!matchMedia('(prefers-reduced-motion: reduce)').matches,pending=null;
  const all=t('Alle','All'),options=keys=>[['',all],...[...keys].map(k=>[k,k])];
  const subMenu=chooser(t('Subsystem','Subsystem'),options(m.subs.keys()),v=>{sub=v;filter(true)}),pathMenu=chooser(t('Stoff-/Energiepfad','Process / utility path'),options(m.media.keys()),v=>{medium=v;filter(false)}),reg=chooser(t('Objektregister','Object register'),[],v=>pick(v,true));
  if(m.scenarios.length)chooser(t('Szenarioreferenz','Scenario reference'),[['','—'],...m.scenarios.map(s=>[s.id,s.title.value])],v=>{scenario=m.scenarios.find(s=>s.id===v);sync()});
  const layout=node('div'),left=node('section'),details=node('aside'),toolbar=node('div'),stage=node('div'),canvas=node('canvas'),fallback=node('p'),paper=node('div'),sheetInfo=node('p'),scroll=node('div'),layer=node('div'),caption=node('small');
  details.id='rb-detail';layout.className='rb-inspect';stage.className='rb-stage';toolbar.className='rb-twin-tools';canvas.tabIndex=0;canvas.setAttribute('aria-label',t('3D: Pfeile drehen, Umschalt+Pfeile verschieben, +/− zoomen','3D: arrows orbit, Shift+arrows pan, +/- zoom'));stage.append(canvas);left.append(toolbar,stage,fallback,caption,paper);layout.append(left,details);root.append(layout);
  const three=button('3D',()=>projection('3d')),pid=button('P&ID / PFD',()=>projection('pid'));toolbar.append(three,pid);
  const controls=[];function control(label,fn){const b=button(label,fn);controls.push(b);toolbar.append(b);return b}
  for(const [key,de,eng] of [['full','Gesamtansicht','Fit'],['front','Vorne','Front view'],['side','Seite','Side view'],['top','Draufsicht','Top view']])control(t(de,eng),()=>scene?.focus([],key));
  control(t('Vorherige Ansicht','Previous view'),()=>scene?.back());const wall=control('',()=>{walls=walls===true?'frame':walls==='frame'?false:true;wallLabel();rebuild(false)});
  function wallLabel(){wall.textContent=t('Wände: ','Walls: ')+(walls===true?t('massiv','solid'):walls?t('Rahmen','frame'):t('aus','off'))}wallLabel();
  const play=control(t('Flussanimation','Flow animation'),()=>{animate=!animate;sync()});
  const pages=select(m.sheets.map(s=>[s.page,`${s.page} · ${s.title}`]));pages.onchange=()=>{sheet=m.sheets.find(s=>s.page===Number(pages.value));scale=1;drawing()};
  scroll.tabIndex=0;scroll.style.cssText='max-height:65vh;max-width:100%;overflow:auto';layer.style.position='relative';scroll.append(layer);const zoom=n=>{scale=Math.min(6,Math.max(1,scale*n));layer.style.width=`${100*scale}%`};paper.append(field(t('Zeichnung','Drawing'),pages),button('+',()=>zoom(1.5)),button('−',()=>zoom(1/1.5)),scroll,sheetInfo);
  let drag=null;scroll.onpointerdown=e=>{if(e.button||e.target.closest('button'))return;drag=[e.clientX,e.clientY,scroll.scrollLeft,scroll.scrollTop];scroll.setPointerCapture(e.pointerId)};scroll.onpointermove=e=>{if(drag){scroll.scrollLeft=drag[2]+drag[0]-e.clientX;scroll.scrollTop=drag[3]+drag[1]-e.clientY}};scroll.onpointercancel=scroll.onpointerup=()=>{drag=null};
  const edges=()=>medium?m.connections.filter(c=>c.relation.value[2]===medium):m.links.get(id)??[];
  const related=()=>new Set([...edges().flatMap(c=>c.relation.value.slice(0,2)),...(scenario?.assets.value??[])]);
  function drawing(){layer.replaceChildren();zoom(1);if(!sheet)return;sheetInfo.textContent=`${sheet.code} · ${sheet.revision} · ${sheet.date} | ${t('Nicht zugeordnet','Unmapped')}: ${sheet.unmapped.join(', ')||'—'}`;
    const data=raw.pageImages?.[sheet.page],image=typeof data==='string'&&/^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/=\s]+$/.test(data);if(image){const img=node('img');img.src=data;img.alt=sheet.title;img.draggable=false;img.style.cssText='width:100%;display:block';layer.append(img)}else layer.append(node('p',t('Geprüfte Blattverweise. Originalzeichnung nicht zur Weitergabe freigegeben.','Verified sheet references. Original drawing not cleared for redistribution.')));
    const group=related();for(const [i,a] of sheet.anchors.entries()){const b=button(image?a.id:`${i+1} · ${a.id}`,()=>pick(a.id,true));b.dataset.id=a.id;b.title=a.review?.role??a.id;b.setAttribute('aria-pressed',String(id===a.id));if(image)b.style.cssText=`position:absolute;left:${100*a.point.value[0]}%;top:${100*a.point.value[1]}%;transform:translate(-50%,-50%);padding:1px 3px;min-height:0;font-size:.7rem`;if(id===a.id||group.has(a.id))b.style.outline=id===a.id?'3px solid var(--a)':'2px dashed var(--m)';layer.append(b)}
  }
  function sync(){const a=m.objects.get(id),links=edges(),group=related();reg.value=id;scene?.marks(id,group);scene?.paths(links,animate);play.setAttribute('aria-pressed',String(animate));
    caption.textContent=t('Ziehen: drehen · Umschalt+Ziehen: verschieben · Rad/Pinch: zoomen. Gestrichelte Pfeile: dokumentierte Beziehungen, keine Leitungstrassen oder Betriebswerte.','Drag to orbit · Shift-drag to pan · wheel/pinch to zoom. Dashed arrows show documented relationships, not pipe routes or operating values.');
    details.replaceChildren();if(a){details.append(node('h2',`${id} · ${name(a)}`),node('small',`${a.visibility} · ${a.display.geometryStatus?.value??t('Keine Geometrie','No geometry')}`));if(a.display.position){details.append(node('small',t('Bauteildetails schematisch; keine CAD-Maße.','Component detail is illustrative, not dimensioned CAD.')),button(t('Auswahl fokussieren','Focus selection'),()=>{projection('3d');scene?.focus([id])}))}details.append(analysis(a));
      const facts=node('details');facts.append(node('summary',t('Daten und Quellen','Data and sources')));for(const [k,f] of Object.entries(a.fields))renderFact(facts,k,f);if(raw.visibility==='public')for(const [k,d] of Object.entries(raw.documents))facts.append(node('small',`${k} · ${d.filename}`));for(const [k,f] of Object.entries(a.engineering))renderFact(facts,'Engineering · '+k,f);for(const [k,f] of Object.entries(a.display))renderFact(facts,'Display · '+k,f);details.append(facts);
      for(const c of a.conflicts??[]){details.append(node('strong',t('Ungeklärter Widerspruch: ','Unresolved conflict: ')+c.property));for(const f of c.candidates)renderFact(details,t('Quelle','Source'),f)}if(!m.sheetFor(id))details.append(node('small',t('Kein Zeichnungsanker.','No drawing anchor.')));for(const s of m.sheets.filter(s=>s.anchors.some(a=>a.id===id)))details.append(button(`${s.code} · ${s.page}`,()=>{sheet=s;pages.value=String(s.page);projection('pid')}));
    }else details.append(node('h2',t('Keine Auswahl','No selection')));
    for(const c of links){const [from,to,med]=c.relation.value,d=node('p');d.append(button(from,()=>pick(from,true)),node('span',` → ${med} → `),button(to,()=>pick(to,true)),node('small',`${c.relation.source} · ${c.relation.status} · ${c.visibility} · ${c.relation.limitations}`));details.append(d)}if(scenario){for(const k of ['title','inputs','validation'])renderFact(details,k,scenario[k]);for(const x of scenario.assets.value)details.append(button(x,()=>pick(x,true)))}if(view==='pid')drawing();
  }
  function list(){const rows=m.matches(search.value,sub,medium);reg.replaceChildren(...rows.map(a=>new Option(`${a.id} · ${name(a)}`,a.id)));return rows}
  function rebuild(focus){scene?.rebuild({walls,allowed:m.subs.get(sub)});if(focus)scene?.focus()}
  function filter(focus){const rows=list();if(!rows.some(a=>a.id===id))id=rows[0]?.id??'';rebuild(focus);pick(id,false)}
  function pick(next,focus){if(next&&!m.matches(search.value,sub,medium).some(a=>a.id===next)){sub=subMenu.value='';medium=pathMenu.value='';search.value='';list();rebuild(false)}id=next;pending=null;const s=m.sheetFor(id,sheet);if(s){sheet=s;pages.value=String(s.page)}if(focus&&m.objects.get(id)?.display.position){if(view==='3d')scene?.focus([id]);else pending=id}sync()}
  function projection(v){view=v;const threeD=v==='3d';stage.hidden=caption.hidden=!threeD;paper.hidden=threeD;for(const b of controls)b.hidden=!threeD;three.setAttribute('aria-pressed',String(threeD));pid.setAttribute('aria-pressed',String(!threeD));sync();if(threeD){if(pending)scene?.focus([pending]);pending=null;scene?.draw()}}
  function failed(){canvas.hidden=true;fallback.textContent=t('3D nicht verfügbar. Register und Zeichnungen bleiben nutzbar.','3D unavailable. Use the register and drawings.');for(const b of controls)b.disabled=true;scene?.dispose();scene=null}
  try{scene=m.placed.length?labScene(canvas,m.placed,x=>pick(x,false),failed):null;if(!scene)failed()}catch{failed()}search.oninput=()=>filter(false);filter(false);projection('3d');
}
