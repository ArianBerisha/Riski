import {add,sub,mul,norm,cross,dot,mix} from './render-math.mjs';
export const initial=()=>({target:[0,1.05,0],az:.42,el:.55,dist:26});
export function frame(c,aspect){
 const forward=norm([-Math.sin(c.az)*Math.cos(c.el),-Math.sin(c.el),-Math.cos(c.az)*Math.cos(c.el)]),right=norm(cross(forward,[0,1,0])),up=cross(right,forward);
 const eye=sub(c.target,mul(forward,c.dist)),fy=1/Math.tan(Math.PI/8);
 return {eye,forward,right,up,fx:fy/aspect,fy};
}
export function project(p,f){const d=sub(p,f.eye),w=dot(d,f.forward);return w<=.1?null:[dot(d,f.right)*f.fx/w,dot(d,f.up)*f.fy/w,w]}
export function zoom(c,factor){c.dist=Math.min(65,Math.max(1.7,c.dist*factor))}
export function orbit(c,dx,dy){c.az-=dx*.007;c.el=Math.min(1.54,Math.max(.09,c.el+dy*.007))}
export function pan(c,dx,dy,height){const f=frame(c,1),k=2*c.dist/(height*f.fy);c.target=add(c.target,add(mul(f.right,-k*dx),mul(f.up,k*dy))).map((v,i)=>Math.max(i===1?-1:-17,Math.min(i===1?8:17,v)))}
export function fit(bounds,ids,aspect,c){let bs=[...ids].map(id=>bounds.get(id)).filter(Boolean);if(!bs.length)bs=[...bounds.values()];
 const lo=[0,1,2].map(i=>Math.min(...bs.map(b=>b.min[i]))),hi=[0,1,2].map(i=>Math.max(...bs.map(b=>b.max[i]))),target=mix(lo,hi,.5),f=frame(c,aspect);let dist=2;
 for(const b of bs)for(const x of [b.min[0],b.max[0]])for(const y of [b.min[1],b.max[1]])for(const z of [b.min[2],b.max[2]]){const v=sub([x,y,z],target);dist=Math.max(dist,1.08*Math.max(Math.abs(dot(v,f.right))*f.fx,Math.abs(dot(v,f.up))*f.fy)-dot(v,f.forward))}
 return {...c,target,dist:Math.min(85,dist)}}
export function blend(a,b,t){const da=Math.atan2(Math.sin(b.az-a.az),Math.cos(b.az-a.az));return {target:mix(a.target,b.target,t),dist:a.dist+(b.dist-a.dist)*t,el:a.el+(b.el-a.el)*t,az:a.az+da*t}}
