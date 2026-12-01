// Only the checked-in, positively selected public facts use this adapter.
// Never pass an imported private engineering package through it.
const visibility='public';
const F=(value,source,status='documented',unit=null,limitations='Planning evidence; not an operating measurement.')=>({value,source,status,unit,limitations,visibility});
const doc=(filename,sha256)=>({filename,sha256,visibility,artwork:'not_distributed'});
export function publicProject(d){
  if(Object.keys(d).sort().join()!=='assets,edges,geometry,parameters,sheets')throw Error('Unexpected public dataset');
  const documents={
    T:doc('Bachelorarbeit_Online_Abgabe.pdf','0512ced1b8ef7378bd33a2cc71da3799601f4ae25306f571754ebee03f4d7517'),
    D:doc('2026_0215 Labor_Fließbilder_Druck_resize.pdf','d565e52328eb212ab5148f2e38f72c5194c1b75f664a6e3599123b5ad9aeb896'),
    I:doc('Floor plan and 3D reference','4329d543a60fc132bca15454b513415947c8f94a584a35a7408833c7d15a4ac8')
  };
  const assets=d.assets.map(([id,de,en,sub,ref])=>({id,visibility,fields:{Bezeichnung:F(de,ref),nameEn:F(en,ref,'derived'),Subsystem:F(sub,ref,'derived')},display:{},engineering:Object.fromEntries(['position','dimensions','rotation'].map(k=>[k,F(null,'I: layout; T:35,47','missing',k==='rotation'?'deg':'m','No surveyed value in the reviewed register.')]))}));
  const byId=new Map(assets.map(a=>[a.id,a]));
  for(const [id,k,v,u,status,ref] of d.parameters)byId.get(id).fields[k]=F(v,ref,status,u);
  for(const [id,pos,dim,kind,gs,color,parts] of d.geometry){
    const derived=gs!=='conceptual'&&kind!=='room',ref=gs==='conceptual'?'T:38,47; I: Gaslager':'I: plan; T:35 Fig. 9';
    const g=(v,u=null,s='assumed')=>F(v,ref,s,u,'Display approximation only; not a physical coordinate or dimension.');
    byId.get(id).display={position:g(pos,'scene',derived?'derived':'assumed'),dimensions:g(dim,'scene'),rotation:g([0,0,0],'deg'),primitive:g(kind),geometryStatus:g(gs,null,derived?'derived':'assumed'),...(color?{color:g(color)}:{}),...(parts?{parts:g(parts,'scene')}:{})};
  }
  for(const [id,property,candidates] of [
    ['PC0201','Zwischenkühlung',[['NT-Kreis','T:31 Tab. 3'],['Lüfter; kein Anschluss an das geplante Wärmenetz','T:44 §4.3']]],
    ['EN0501','Kondensationsteil: Anschluss',[['NT-Kreis oder gebäudeseitiges Kaltwasser; offen','T:40 §4.1.2'],['Brenner als NT-Quelle aufgeführt, ohne Teilkreiszuordnung','T:43 Tab. 4']]],
    ['EN0601','Kühlkreis VL/RL',[['VL ca. 60; RL bis ca. 80','T:40 §4.1.2','°C'],['VL ≤ 83 / RL ≤ 70','T:43 Tab. 4','°C']]]
  ])byId.get(id).conflicts=[{property,visibility,resolution:null,candidates:candidates.map(([v,r,u])=>F(v,r,'documented',u??null,'Unresolved source comparison.'))}];
  const connections=d.edges.map(([id,x,y,m,r])=>({id,visibility,relation:F([x,y,m],r,'documented',null,'Functional relationship, not a physical pipe trace or current flow.')}));
  const sheets=d.sheets.map(([page,title,code,revision,date,rows])=>({page,title,code,revision,date,visibility,unmapped:[],artwork:'not_distributed',anchors:rows.map(([id,x,y],i)=>{
    const source=`D:${page} ${code} occurrence ${i+1}`;
    const role=id==='PC0201'?'repeated system tag; stage identity not assigned':id==='SS15'||(page===5&&id==='ES0001')?'interface reference':id.startsWith('LT ')||id.startsWith('LIC ')?'instrument bubble':'printed equipment or assembly label';
    return {id,point:F([x,y],source,'derived','fraction','Normalized point on oriented original sheet, not equipment bounds.'),review:{status:'verified_label',source,basis:'visual_original',role,visibility}};
  })}));
  return {format:'plantlife-review/1',visibility,documents,plant:{id:'lab',visibility,name:F('Wasserstoff-Reallabor','T:1,8')},assets,connections,sheets,scenarios:[]};
}
