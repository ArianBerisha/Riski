const statuses = new Set(['documented','derived','assumed','simulated','synthetic','missing','not_applicable']);
const vis = new Set(['public','uncertain','restricted']);
const check = (v, msg) => { if (!v) throw Error(msg); };
const text = v => typeof v === 'string' && v.trim().length > 0;
const vec = (v,n) => Array.isArray(v) && v.length === n && v.every(Number.isFinite);
export function readProject(p) {
  check(p?.format === 'plantlife-review/1' && vis.has(p.visibility), 'project format');
  check(p.documents && Object.keys(p.documents).length, 'documents');
  for (const d of Object.values(p.documents)) check(text(d.filename) && vis.has(d.visibility) && /^[a-f0-9]{64}$/.test(d.sha256), 'document');
  function field(f) {
    check(f && Object.hasOwn(f,'value') && (f.unit === null || text(f.unit)) && statuses.has(f.status) && vis.has(f.visibility) && text(f.source) && text(f.limitations), 'field provenance');
    check(Object.hasOwn(p.documents,f.source.split(':')[0]), 'unknown source');
    check((f.value === null) === ['missing','not_applicable'].includes(f.status), 'null/status mismatch');
  }
  check(Array.isArray(p.assets) && p.assets.length > 0, 'asset register');
  const objects = new Map(), placed = [];
  for (const a of p.assets) {
    check(text(a.id) && !objects.has(a.id) && vis.has(a.visibility), 'asset identity');
    for (const f of Object.values(a.fields)) field(f);
    for (const k of ['position','rotation','dimensions']) {
      field(a.engineering[k]);
      check(a.engineering[k].value === null || vec(a.engineering[k].value,3), 'engineering vector');
    }
    if (Object.keys(a.display).length) {
      for (const k of ['position','rotation','dimensions','geometryStatus']) field(a.display[k]);
      for (const k of ['position','rotation','dimensions']) check(vec(a.display[k].value,3), 'display vector');
      check(a.display.position.unit==='scene' && a.display.dimensions.unit==='scene' && a.display.rotation.unit==='deg' && a.display.dimensions.value.every(x=>x>0), 'display units');
      check(['exact','dimension_based','reference_based','conceptual'].includes(a.display.geometryStatus.value), 'geometry status');
      placed.push(a);
    }
    objects.set(a.id,a);
  }
  check(placed.length < 128, 'GPU picking capacity');
  const ids = new Set(objects.keys());
  for (const c of p.connections) {
    check(!ids.has(c.id) && text(c.id) && vis.has(c.visibility),'connection identity');
    ids.add(c.id); field(c.relation);
    const r=c.relation.value;
    check(Array.isArray(r) && r.length===3 && objects.has(r[0]) && objects.has(r[1]) && text(r[2]),'connection endpoints');
  }
  const pages=new Set();
  for (const s of p.sheets) {
    check(Number.isInteger(s.page) && s.page>0 && !pages.has(s.page) && vis.has(s.visibility) && text(s.title) && Array.isArray(s.unmapped),'sheet');
    pages.add(s.page);
    for (const a of s.anchors) {
      field(a.point);
      check(objects.has(a.id) && vec(a.point.value,2) && a.point.value.every(x=>x>=0 && x<=1),'sheet anchor');
    }
  }
  return {objects,placed,connections:p.connections,sheets:p.sheets};
}

// Renderer coordinates only. Never read or fill engineering geometry here.
export function envelopeMesh(placed) {
  const vertices=[], bounds=new Map();
  placed.forEach((a,i)=>{
    const {position,rotation,dimensions}=a.display, [x,y,z]=position.value;
    const [w,h,d]=dimensions.value, [rx,ry,rz]=rotation.value.map(v=>v*Math.PI/180);
    function rotate([a,b,c]) {
      [b,c]=[b*Math.cos(rx)-c*Math.sin(rx),b*Math.sin(rx)+c*Math.cos(rx)];
      [a,c]=[a*Math.cos(ry)+c*Math.sin(ry),-a*Math.sin(ry)+c*Math.cos(ry)];
      return [a*Math.cos(rz)-b*Math.sin(rz),a*Math.sin(rz)+b*Math.cos(rz),c];
    }
    const lo=[Infinity,Infinity,Infinity], hi=lo.map(v=>-v);
    for (let axis=0;axis<3;axis++) for (const sign of [-1,1]) {
      const normal=[0,0,0];normal[axis]=sign;
      for (const [j,k] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]) {
        const q=[...normal];q[(axis+1)%3]=j;q[(axis+2)%3]=k;
        const v=rotate(q.map((n,l)=>n*[w,h,d][l]/2)).map((n,l)=>n+[x,y+h/2,z][l]);
        v.forEach((n,l)=>{lo[l]=Math.min(lo[l],n);hi[l]=Math.max(hi[l],n)});
        vertices.push(...v,...rotate(normal),.42,.58,.61,.32,i+1,-1);
      }
    }
    bounds.set(a.id,{min:lo,max:hi});
  });
  return {vertices:new Float32Array(vertices),bounds};
}
