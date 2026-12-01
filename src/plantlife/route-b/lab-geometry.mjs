import {envelopeMesh} from './evidence.mjs';
// Return the same interleaved vertices and GPU pick IDs as Route B. No physical units.
export function labMesh(placed,{walls=true,allowed=null}={}){
  const vertices=[],bounds=new Map();
  for(const [i,a] of placed.entries()){
    if(allowed&&!allowed.has(a.id))continue;
    const g=a.display,kind=g.primitive?.value,color=g.color?.value??[.53,.61,.60];
    let b={min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]};
    const emit=(p,n)=>{vertices.push(...p,...n,...color,.27,i+1,-1);p.forEach((v,j)=>{b.min[j]=Math.min(b.min[j],v);b.max[j]=Math.max(b.max[j],v)})};
    function box(pos,size,rotation=g.rotation){
      const {vertices:v}=envelopeMesh([{id:a.id,display:{position:{value:pos},dimensions:{value:size},rotation}}]);
      for(let j=0;j<v.length;j+=12)emit([...v.slice(j,j+3)],[...v.slice(j+3,j+6)]);
    }
    const [x,y,z]=g.position.value,[w,h,d]=g.dimensions.value;
    if(kind==='room'){for(const v of (walls?g.parts.value:g.parts.value.slice(0,1)))box(v.slice(0,3),v.slice(3))}
    else if(kind==='partition'){box([x,y,z],[w,.08,d]);if(walls){box([x+w/2,y,z],[.065,1.15,d]);box([x,y,z-d/2],[w,1.15,.065])}}
    else if(kind==='tank'){
      const pt=(j,k)=>[x+w/2*Math.cos(j*Math.PI/12),y+k*h,z+d/2*Math.sin(j*Math.PI/12)];
      const n=j=>[Math.cos(j*Math.PI/12),0,Math.sin(j*Math.PI/12)];
      for(let j=0;j<24;j++){
        for(const [s,k] of [[j,0],[j,1],[j+1,0],[j+1,0],[j,1],[j+1,1]])emit(pt(s,k),n(s));
        for(const p of [[x,y+h,z],pt(j,1),pt(j+1,1)])emit(p,[0,1,0]);
      }
    }else box([x,y,z],[w,h,d]);
    bounds.set(a.id,b);
  }
  return {vertices:new Float32Array(vertices),bounds};
}
