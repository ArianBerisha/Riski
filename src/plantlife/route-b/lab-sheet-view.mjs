import {node,t,button,field,select} from '../../platform/ui.mjs';
import {publishedSheets} from './lab-sheet-assets.mjs';
export function sheetViewer(model,raw,onPick){
  const element=node('section'),pages=select(model.sheets.map(s=>[s.page,`${s.page} · ${s.title}`])),info=node('p'),scroll=node('div'),layer=node('div'),note=node('p');let sheet=model.sheets[0],scale=1,id='',group=new Set();
  scroll.style.cssText='max-height:65vh;max-width:100%;overflow:auto';scroll.tabIndex=0;layer.style.position='relative';scroll.append(layer);
  function zoom(v){scale=Math.max(1,Math.min(8,v));layer.style.width=`${100*scale}%`}
  function fit(){zoom(1);scroll.scrollTop=scroll.scrollLeft=0}
  pages.onchange=()=>{sheet=model.sheets.find(s=>s.page===Number(pages.value));fit();draw()};element.append(field(t('Zeichnung','Drawing'),pages),button('+',()=>zoom(scale*1.5)),button('−',()=>zoom(scale/1.5)),button(t('Blatt einpassen','Fit sheet'),fit),note,scroll,info);
  let drag=null;scroll.onpointerdown=e=>{if(e.pointerType==='touch'||e.button||e.target.closest('button'))return;drag=[e.clientX,e.clientY,scroll.scrollLeft,scroll.scrollTop];scroll.setPointerCapture(e.pointerId)};scroll.onpointermove=e=>{if(drag){scroll.scrollLeft=drag[2]+drag[0]-e.clientX;scroll.scrollTop=drag[3]+drag[1]-e.clientY}};scroll.onpointerup=scroll.onpointercancel=()=>{drag=null};
  function draw(){layer.replaceChildren();if(!sheet)return;info.textContent=`${sheet.code} · ${sheet.revision} · ${sheet.date} | ${t('Nicht zugeordnet','Unmapped')}: ${sheet.unmapped.join(', ')||'—'}`;
    const local=raw.pageImages?.[sheet.page],image=typeof local==='string'&&/^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/=\s]+$/.test(local)?local:raw.visibility==='public'?publishedSheets[sheet.page]:null;
    note.textContent=image?t('Originalblatt · geprüfte Kennzeichen','Original sheet · reviewed identifiers'):t('Blattindex · Originaldatei für dieses Blatt nicht eingebunden.','Sheet index · no original artwork is bundled for this sheet.');
    if(image){const img=node('img');img.src=image;img.alt=sheet.title;img.draggable=false;img.style.cssText='width:100%;display:block';layer.append(img)}
    for(const [i,a] of sheet.anchors.entries()){const b=button(image?a.id:`${i+1} · ${a.id}`,()=>onPick(a.id));b.dataset.id=a.id;b.title=a.review?.role??a.id;b.setAttribute('aria-pressed',String(id===a.id));if(image)b.style.cssText=`position:absolute;left:${100*a.point.value[0]}%;top:${100*a.point.value[1]}%;transform:translate(-50%,-50%);padding:1px 3px;min-height:0;font-size:.7rem`;if(id===a.id||group.has(a.id))b.style.outline=id===a.id?'3px solid var(--a)':'2px dashed var(--m)';layer.append(b)}
  }
  return {element,selectSheet(s){if(s&&s!==sheet){sheet=s;pages.value=String(s.page);fit()}},forId(v){this.selectSheet(model.sheetFor(v,sheet))},update(v,g){id=v;group=g;draw()}};
}
