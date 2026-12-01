import {readProject} from './evidence.mjs';
// Preserve the raw audit trail; never present unreviewed engineering points as verified.
export function reviewedSheet(sheet){
  const anchors=[],unmapped=[...sheet.unmapped];
  for(const a of sheet.anchors){
    const r=a.review;
    if(r?.status==='verified_label'&&r.basis==='visual_original'&&r.source?.trim()&&r.role?.trim())anchors.push(a);
    else if(!r&&a.point.status==='synthetic')anchors.push(a);
    else unmapped.push(`${a.id} · ${r?.status==='failed'?'failed':'unresolved'}`);
  }
  return {...sheet,anchors,unmapped};
}
const ok=(v,m)=>{if(!v)throw Error(m)};
const visible=v=>['public','restricted','uncertain'].includes(v);
const status=new Set(['documented','derived','assumed','simulated','synthetic','missing','not_applicable']);
export const isLoopback=h=>['localhost','127.0.0.1','[::1]'].includes(h);
export function projectState(raw){
  const m=readProject(raw);
  m.sheets=m.sheets.map(reviewedSheet);
  const fld=f=>{
    ok(f&&status.has(f.status)&&visible(f.visibility)&&Object.hasOwn(raw.documents,f.source?.split(':')[0])&&f.limitations&&Object.hasOwn(f,'unit')&&Object.hasOwn(f,'value'),'invalid evidence');
    ok((f.value===null)===['missing','not_applicable'].includes(f.status),'invalid missing value');
  };
  if(raw.plant){ok(visible(raw.plant.visibility),'plant visibility');fld(raw.plant.name)}
  const subs=new Map(),media=new Map(),links=new Map(),scenarios=raw.scenarios??[];
  for(const a of m.objects.values()){
    const sub=a.fields.Subsystem?.value;
    if(sub){if(!subs.has(sub))subs.set(sub,new Set());subs.get(sub).add(a.id)}
    for(const f of Object.values(a.display))fld(f);
    if(a.display.parts)ok(a.display.parts.value.length<=128&&a.display.parts.value.every(v=>v.length===6&&v.every(Number.isFinite)&&v.slice(3).every(n=>n>0)),'display parts');
    if(a.display.color)ok(a.display.color.value.length===3&&a.display.color.value.every(n=>n>=0&&n<=1),'color');
    for(const c of a.conflicts??[]){ok(c.resolution===null&&visible(c.visibility)&&c.candidates.length>=2,'unresolved conflict');c.candidates.forEach(fld)}
    links.set(a.id,[]);
  }
  for(const e of m.connections){const [from,to,medium]=e.relation.value;
    if(!media.has(medium))media.set(medium,new Set());
    media.get(medium).add(from).add(to);links.get(from).push(e);links.get(to).push(e);
  }
  const seen=new Set();
  for(const s of scenarios){ok(!seen.has(s.id)&&s.id&&visible(s.visibility),'scenario identity');seen.add(s.id);
    for(const k of ['title','assets','inputs','validation'])fld(s[k]);ok(s.assets.value.every(id=>m.objects.has(id)),'scenario asset')}
  return {...m,subs,media,links,scenarios,
    matches(q='',sub='',medium=''){q=q.trim().toLowerCase();return [...m.objects.values()].filter(a=>(!sub||subs.get(sub)?.has(a.id))&&(!medium||media.get(medium)?.has(a.id))&&[a.id,a.fields.Bezeichnung?.value,a.fields.nameEn?.value].some(s=>s?.toLowerCase().includes(q)))},
    sheetFor(id,current){return [current,...m.sheets].find(s=>s?.anchors.some(a=>a.id===id))??null}
  };
}
