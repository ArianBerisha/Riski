// Local coordinates: footprint [-.5,.5], elevation [0,1]. All detail is illustrative.
// No part is an engineering dimension, a separate register entry or a physical pipe route.
const steel=[.58,.65,.67], dark=[.18,.23,.25], trim=[.78,.80,.77];
function rotate([x,y,z],[cx,sx,cy,sy,cz,sz]){
  [y,z]=[y*cx-z*sx,y*sx+z*cx];[x,z]=[x*cy+z*sy,-x*sy+z*cy];return [x*cz-y*sz,x*sz+y*cz,z];
}
function builder(out,id,origin,size,angles,bounds){
  const trig=angles.flatMap(a=>[Math.cos(a*Math.PI/180),Math.sin(a*Math.PI/180)]);
  function vertex(p,n,col){const q=rotate(p.map((v,k)=>(v-(k===1?.5:0))*size[k]),trig).map((v,k)=>v+origin[k]+(k===1?size[1]/2:0));
    n=rotate(n.map((v,k)=>v/size[k]),trig);const len=Math.hypot(...n)||1;
    out.push(...q,...n.map(v=>v/len),...col,col===steel?.72:.26,id,-1);
    q.forEach((v,k)=>{bounds.min[k]=Math.min(bounds.min[k],v);bounds.max[k]=Math.max(bounds.max[k],v)});
  }
  function box(x,y,z,w,h,d,col){const c=[x,y+h/2,z],s=[w,h,d];for(let a=0;a<3;a++)for(const sign of [-1,1]){
    const n=[0,0,0];n[a]=sign;for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){const v=[...n];v[(a+1)%3]=i;v[(a+2)%3]=j;vertex(v.map((k,b)=>c[b]+k*s[b]/2),n,col)}
  }}
  // Surface of revolution with flat annular end caps and normals from the profile slope.
  function lathe(x,y,z,rx,h,rz,profile,col,axis='y'){
    const orient=([a,b,c])=>axis==='x'?[b,a,c]:axis==='z'?[a,c,b]:[a,b,c];
    for(let i=1;i<profile.length;i++){const [l,r]=profile[i-1],[u,s]=profile[i];for(let j=0;j<20;j++)for(const [end,ang] of [[0,j],[1,j],[0,j+1],[0,j+1],[1,j],[1,j+1]]){
      const a=ang*Math.PI/10,cs=Math.cos(a),sn=Math.sin(a),rad=end?s:r;
      const p=orient([rx*rad*cs,(end?u:l)*h,rz*rad*sn]);vertex([x+p[0],y+p[1],z+p[2]],orient([(u-l)*cs/rx,(r-s)/h,(u-l)*sn/rz]),col);
    }}
  }
  return {box,lathe};
}
const cylinder=[[0,0],[0,1],[1,1],[1,0]],head=[[0,0],[.025,.58],[.09,.92],[.16,1],[.84,1],[.91,.92],[.975,.58],[1,0]];
function equipment(id,kind,{box,lathe},c){
  const base=()=>box(0,0,0,.98,.08,.96,dark);
  const drum=(x,y,z,r,h,d,col=c,axis='y')=>lathe(x,y,z,r,h,d,head,col,axis);
  const disc=(x,y,z,r,h,d,col=steel,axis='y')=>lathe(x,y,z,r,h,d,cylinder,col,axis);
  const ribs=(n,x,y,z,w,h,d)=>{for(let i=0;i<n;i++)box(x+(i+.5)*w/n,y,z,.48*w/n,h,d,i%2?steel:dark)};
  if(kind==='pump'){base();drum(-.46,.45,0,.26,.54,.32,steel,'x');for(const x of [-.38,-.27,-.16])disc(x,.45,0,.28,.03,.35,dark,'x');disc(.09,.45,0,.35,.28,.42,c,'x');disc(.37,.45,0,.13,.12,.17,steel,'x');disc(.24,.74,0,.12,.25,.13,steel);return}
  if(kind==='channel'){box(0,0,0,1,.22,.98,steel);for(const z of [-.47,.47])box(0,.22,z,1,.76,.045,steel);for(const x of [-.47,.47])box(x,.22,0,.045,.76,.98,steel);return}
  if(kind==='panel'){for(const x of [-.38,.38])box(x,0,0,.05,.67,.07,steel);box(0,.67,0,.98,.15,.98,c);for(let i=-2;i<=2;i++)box(i*.18,.82,0,.012,.02,.96,trim);for(const z of [-.29,0,.29])box(0,.82,z,.96,.02,.012,trim);return}
  if(kind==='grille'){base();box(0,.08,0,.94,.88,.84,c);for(let i=0;i<7;i++)box(0,.18+i*.105,.43,.78,.045,.045,dark);return}
  if(kind==='meter'){disc(0,0,0,.15,.50,.16);disc(0,.66,-.32,.42,.64,.31,c,'z');disc(0,.66,.32,.36,.025,.26,trim,'z');box(.08,.64,.35,.16,.03,.025,dark);return}
  if(kind==='terminal'){base();disc(0,.08,0,.23,.70,.23,c);disc(0,.77,0,.42,.12,.42,steel);disc(0,.89,0,.27,.11,.27,dark);return}
  if(kind==='tank'||id==='BE0201'){disc(0,0,0,.35,.09,.35,dark);drum(0,.065,0,.47,.86,.47);for(const y of [.24,.7])disc(0,y,0,.475,.025,.475,id==='BE0302'?[.67,.31,.23]:id==='BE0301'?[.20,.49,.59]:steel);disc(0,.918,0,.08,.082,.08);return}
  switch(id){
  case 'ES0001':base();for(let i=0;i<6;i++){const x=(i-2.5)*.16;box(x,.08,0,.15,.9,.9,c);for(const y of [.27,.48,.69,.9])box(x,y,.452,.13,.014,.008,dark)}break;
  case 'BE0202':base();for(const offset of [-.25,.25]){for(let i=0;i<5;i++)for(let j=0;j<4;j++){const x=offset+(i-2)*.088,z=(j-1.5)*.215;drum(x,.09,z,.041,.82,.097,steel);disc(x,.90,z,.019,.08,.04,dark)}for(const z of [-.45,.45])for(const y of [.27,.72])box(offset,y,z,.48,.035,.025,dark)}break;
  case 'ES0002':base();for(const z of [-.27,0,.27]){drum(-.44,.48,z,.19,.88,.12,c,'x');for(const x of [-.31,.31])box(x,.08,z,.07,.35,.21,steel)}break;
  case 'DX0101':case 'DX0102':base();drum(0,.14,0,.36,.78,.36,c);disc(0,.90,0,.20,.10,.20,steel);break;
  case 'RX0102':base();box(0,.08,-.32,.90,.86,.20,dark);for(const x of [-.25,.25]){drum(x,.15,0,.18,.65,.25,trim);disc(x,.79,0,.19,.11,.26,c)}break;
  case 'WT0301':base();ribs(11,-.38,.13,0,.76,.76,.78);for(const x of [-.4,.4])box(x,.1,0,.07,.84,.88,steel);break;
  case 'EX0001':base();box(0,.08,0,.95,.89,.87,c);box(0,.65,.445,.56,.14,.02,dark);for(const y of [.20,.26,.32])box(0,y,.443,.68,.02,.025,steel);break;
  case 'PC0201':base();drum(-.46,.40,0,.27,.55,.37,steel,'x');box(.23,.08,0,.43,.48,.8,c);for(const x of [.13,.34]){disc(x,.51,0,.095,.34,.24);for(const y of [.66,.77,.86])disc(x,y,0,.11,.035,.28,dark)}break;
  case 'RX0101':base();for(const x of [-.235,.235])for(const y of [.13,.55]){box(x,y,0,.43,.36,.83,c);ribs(7,x-.19,y+.03,.425,.38,.28,.035)}box(0,.94,0,.97,.06,.94,steel);break;
  case 'EN0401':base();box(-.34,.08,0,.27,.88,.92,c);ribs(10,-.18,.23,0,.65,.61,.8);for(const x of [-.19,.47])box(x,.18,0,.055,.73,.92,c);break;
  case 'EN0501':base();base;drum(-.25,.47,0,.37,.73,.45,c,'x');disc(-.47,.47,0,.24,.25,.3,steel,'x');disc(.32,.68,0,.085,.32,.11,dark);break;
  case 'EN0601':base();box(-.17,.08,0,.6,.75,.9,c);drum(.13,.41,0,.27,.35,.36,steel,'x');ribs(7,-.43,.83,0,.53,.10,.7);disc(-.26,.91,-.20,.045,.09,.07,dark);break;
  case 'EN0301':base();box(0,.08,-.06,.94,.9,.83,c);disc(0,.62,.35,.37,.10,.29,dark,'z');disc(0,.62,.45,.12,.04,.10,steel,'z');for(const y of [.19,.24,.29])box(0,y,.37,.75,.016,.03,dark);break;
  default:box(0,0,0,1,1,1,c);
  }
}
export function labMesh(placed,{walls=true,allowed=null}={}){
  const vertices=[],bounds=new Map();for(const [i,a] of placed.entries()){
    if(allowed&&!allowed.has(a.id))continue;const g=a.display,kind=g.primitive?.value,color=g.color?.value??steel;
    const b={min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]};bounds.set(a.id,b);
    const make=(pos,size)=>builder(vertices,i+1,pos,size,g.rotation.value,b);
    function slab(part,wall=false){const size=part.slice(3),p=make(part.slice(0,3),size);if(wall&&walls==='frame'){
      const long=size[0]>size[2]?0:2;p.box(0,.94,0,1,.06,1,trim);for(const k of [-.49,.49])p.box(long===0?k:0,0,long===2?k:0,long===0?.02:1,.94,long===2?.02:1,steel);
    }else p.box(0,0,0,1,1,1,wall?trim:color)}
    const [x,y,z]=g.position.value,[w,h,d]=g.dimensions.value;
    if(kind==='room'){g.parts.value.forEach((p,k)=>{if(!k||walls)slab(p,k>0)})}
    else if(kind==='partition'){slab([x,y,z,w,.08,d]);if(walls){slab([x+w/2,y,z,.065,1.15,d],true);slab([x,y,z-d/2,w,1.15,.065],true)}}
    else equipment(a.id,kind,make(g.position.value,g.dimensions.value),color);
  }return {vertices:new Float32Array(vertices),bounds};
}
