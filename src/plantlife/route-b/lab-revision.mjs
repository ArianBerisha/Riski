// Supplement only the bundled, positively selected public dataset. Never modify an imported project.
export function labRevision(raw){
  const byId=new Map(raw.assets.map(a=>[a.id,a]));
  const field=(value,source,status,unit,limitations)=>({value,source,status,unit,limitations,visibility:'public'});
  function rating(id,key,v,u,ref){byId.get(id).fields[key]=field(v,ref,'documented',u,'Selected planning specification; not an operating measurement.')}
  rating('ES0001','Maximale Lade-/Entladeleistung','15','kW','T:37');
  rating('BE0202','Anzahl Flaschenbündel','2','Bündel','T:38');rating('BE0202','Flaschen je Bündel','20','Flaschen','T:38');rating('BE0202','Volumen je Flasche','50','L','T:38');rating('BE0202','Gesamtvolumen','2,0','m³','T:38');rating('BE0202','Auslegungsdruck','300','bar','T:52');
  rating('BE0201','Pufferdruckbereich','20 – 40','bar','T:38');
  for(const [id,v] of [['BE0301','20 – 35'],['BE0302','60 – 75']])rating(id,'Planungstemperaturbereich',v,'°C','T:31 Tab. 3');
  // User-reported leads are not document evidence and must never enter a numerical graph.
  for(const [id,note] of [['ES0001','90 kWh: frühere Projektangabe, Primärbeleg offen / earlier project reference, primary evidence pending.'],['BE0301','1.500 L: Übersichtsangabe, Bestätigung offen / 1,500 L: overview reference, primary volume confirmation pending.'],['BE0302','1.500 L: Übersichtsangabe, Bestätigung offen / 1,500 L: overview reference, primary volume confirmation pending.'],['BE0202','Typ IV: Bauart unbestätigt / Type IV: overview reference, primary construction-class confirmation pending.']]){
    const a=byId.get(id);a.fields['Quellenabgleich / Source reconciliation']=field(null,a.fields.Bezeichnung.source,'missing',null,note)
  }
  // Layout within each process group is a design choice for display only, not as-built CAD.
  const rows=[['BE0201',[6.59,.12,-3.92],[.32,.99,.43],'tank',[.28,.54,.78],'T:38; D:2,6'],['ES0002',[3.65,0,-2.51],[1.33,.79,.64],'hydride',[.24,.57,.53],'T:31,39; D:6'],['RX0102',[7.56,0,.80],[.69,.92,.6],'filters',[.38,.67,.67],'T:36; D:2,5'],['DX0101',[6.15,0,-1.55],[.31,.83,.31],'dryer',[.49,.62,.68],'D:2,5'],['DX0102',[6.70,0,-1.55],[.31,.83,.31],'dryer',[.49,.62,.68],'D:2,5'],['WT0301',[4.0,0,3.54],[.85,.70,.41],'plates',[.59,.66,.68],'T:42; D:3'],['EX0001',[-2.90,0,-.02],[.50,.84,.40],'cabinet',[.58,.61,.62],'T:37; D:2']];
  for(const [id,p,d,k,c,ref] of rows){const a=byId.get(id);if(Object.keys(a.display).length)continue;const g=(v,u=null)=>field(v,ref,'assumed',u,'Conceptual display placement and silhouette only, not a source coordinate or physical dimension.');a.display={position:g(p,'scene'),dimensions:g(d,'scene'),rotation:g([0,0,0],'deg'),primitive:g(k),color:g(c),geometryStatus:g('conceptual')}}
  return raw
}
