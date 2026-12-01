import {node,button,field,select,t,shell} from '../../platform/ui.mjs';
import {readProject} from './evidence.mjs';
import {reviewScene} from './evidence-scene.mjs';
shell();
const $=id=>document.getElementById(id),root=$('view'),file=node('input'),notice=$('notice');
document.querySelector('main').classList.add('rb','svc');
$('plant-outlook').hidden=true;file.type='file';file.accept='.json';notice.setAttribute('role','status');
$('settings').append(field(t('Lokales Anlagenregister','Local plant register'),file));
const prompt=t('Datei nur im Browser öffnen. Keine Übertragung oder Speicherung.','Open a local file in memory. Nothing is uploaded or saved.');
notice.textContent=prompt;
let gl,renderToken=0;
file.onchange=async()=>{
  const token=++renderToken,blob=file.files[0];if(!blob)return;
  gl?.dispose();gl=null;root.replaceChildren();$('tabs').replaceChildren();notice.textContent='';
  try{
    if(blob.size>64*1024*1024)throw Error('64 MiB limit');
    const raw=JSON.parse(await blob.text());if(token!==renderToken)return;
    show(readProject(raw),raw);
  }catch(e){if(token===renderToken)notice.textContent=t('Register nicht geladen: ','Project not loaded: ')+e.message}
};
function show(model,raw){
  const {objects,placed,connections,sheets}=model;
  const reg=select([...objects].map(([id,a])=>[id,`${id} · ${a.fields.Bezeichnung?.value??id}`]));
  const page=select(sheets.map(s=>[s.page,`${s.page} · ${s.title}`]));
  const layout=node('div'),left=node('div'),details=node('aside'),stage=node('div'),canvas=node('canvas'),paper=node('div'),mapping=node('p'),controls=node('div');
  layout.className='rb-inspect';stage.className='rb-stage';details.id='rb-detail';canvas.tabIndex=0;
  canvas.setAttribute('aria-label',t('3D: Pfeile drehen, Umschalt+Pfeile verschieben, +/− zoomen, Pos1 einpassen','3D: arrows orbit, Shift+arrows pan, +/- zoom, Home fits'));
  stage.append(canvas);left.append(stage,controls,paper,mapping);layout.append(left,details);root.append(layout);
  let id=reg.value,mode='3d',scale=1,sheet=sheets[0];
  const bar=$('tabs'),three=button('3D',()=>projection('3d')),pid=button('P&ID / PFD',()=>projection('pid'));
  bar.append(three,pid,field(t('Objektregister','Object register'),reg));reg.onchange=()=>choose(reg.value);
  const img=node('img'),layer=node('div'),scroller=node('div');layer.style.position='relative';scroller.style.cssText='max-height:65vh;overflow:auto';scroller.tabIndex=0;
  img.style.cssText='width:100%;display:block';scroller.append(layer);paper.append(scroller);
  function resize(){layer.style.width=`${100*scale}%`}
  function drawSheet(){
    layer.replaceChildren();resize();if(!sheet)return;
    const data=raw.pageImages?.[sheet.page];const ok=typeof data==='string' && /^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/=\s]+$/.test(data);
    if(ok){
      img.src=data;img.alt=sheet.title;layer.append(img);
      for(const a of sheet.anchors){
        const b=button(a.id,()=>choose(a.id,false));b.style.cssText=`position:absolute;left:${a.point.value[0]*100}%;top:${a.point.value[1]*100}%;transform:translate(-50%,-50%);padding:1px 3px;font-size:.7rem;min-height:0`;
        b.setAttribute('aria-pressed',String(a.id===id));if(a.id===id)b.style.outline='3px solid var(--a)';layer.append(b);
      }
    }else layer.append(node('p',t('Originalblatt nicht eingebunden. Register ohne Hintergrundzeichnung.','Original sheet not attached. Register only; no substitute drawing.')));
    mapping.textContent=`${sheet.code} · ${sheet.revision} · ${sheet.date} | ${t('Nicht zugeordnet','Unmapped')}: ${sheet.unmapped.join(', ')||'—'}`;
  }
  controls.append(field(t('Zeichnung','Drawing'),page),button('+',()=>{scale=Math.min(6,scale*1.5);resize()}),button('−',()=>{scale=Math.max(1,scale/1.5);resize()}));
  page.onchange=()=>{sheet=sheets.find(s=>s.page===Number(page.value));scale=1;drawSheet()};
  function choose(next,follow=true){
    id=next;reg.value=id;const a=objects.get(id);
    if(follow&&!sheet?.anchors.some(x=>x.id===id)){const match=sheets.find(s=>s.anchors.some(x=>x.id===id));if(match){sheet=match;page.value=String(sheet.page)}}
    details.replaceChildren(node('h2',id),node('small',t('Planungsunterlage · keine Zustandsbewertung','Planning evidence · condition not assessed')));
    const dl=node('dl');
    for(const [k,f] of [...Object.entries(a.fields),...Object.entries(a.engineering).map(([k,f])=>['Engineering · '+k,f]),...Object.entries(a.display).map(([k,f])=>['Display · '+k,f])]){
      const dd=node('dd',`${f.value??'—'} ${f.unit??''}`);dd.append(node('small',`${f.status} · ${f.source} · ${f.visibility} · ${f.limitations}`));dl.append(node('dt',k),dd);
    }
    details.append(dl);
    for(const c of connections){const [from,to,medium]=c.relation.value;if(from!==id&&to!==id)continue;
      const b=button(`${from} → ${to} · ${medium}`,()=>choose(from===id?to:from));details.append(b,node('small',`${c.relation.status} · ${c.relation.source} · ${c.relation.visibility} · ${c.relation.limitations}`));
    }
    if(!placed.some(a=>a.id===id))details.append(node('p',t('Keine räumliche Zuordnung.','No spatial placement.')));
    if(!sheets.some(s=>s.anchors.some(x=>x.id===id)))details.append(node('p',t('Kein Zeichnungsanker.','No drawing anchor.')));
    if(mode==='pid')drawSheet();else gl?.select(id);
  }
  function projection(next){
    mode=next;const drawing=mode==='pid';
    three.setAttribute('aria-pressed',String(!drawing));pid.setAttribute('aria-pressed',String(drawing));
    stage.hidden=drawing;paper.hidden=controls.hidden=mapping.hidden=!drawing;
    if(!drawing&&!gl&&placed.length)try{gl=reviewScene(canvas,placed,choose)}catch{stage.replaceChildren(node('p',t('WebGL nicht verfügbar. Register und Zeichnung bleiben nutzbar.','WebGL unavailable. Use the register or drawing.')))}
    choose(id);
  }
  notice.textContent=t('Lokale Planungsdaten · 3D-Hüllen sind keine Aufmaße.','Local planning evidence · 3D envelopes are not surveyed dimensions.');
  projection('3d');
}
window.addEventListener('pagehide',e=>{if(!e.persisted){renderToken++;gl?.dispose()}});
