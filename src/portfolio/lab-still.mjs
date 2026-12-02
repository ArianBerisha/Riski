// Software still for WebGL-unavailable devices. Use the actual placed triangles,
// coating colours, flow routes and fit camera; no separate asset layout.
import {industrialMesh} from '../plantlife/route-b/industrial-mesh.mjs';
import {routeMesh,spatialRoutes} from '../plantlife/route-b/lab-routes.mjs';
import {initial,frame,fit,project} from '../plantlife/route-b/orbit.mjs';
import {stride} from '../plantlife/route-b/render-math.mjs';
export function paintStill(canvas,m){
 const g=canvas.getContext('2d');if(!g||!m.placed.length)throw Error('2D unavailable');
 const solid=industrialMesh(m.placed,{walls:'frame'}),routes=spatialRoutes(m.objects,m.connections).filter(r=>r.points.length>1&&solid.bounds.has(r.from)&&solid.bounds.has(r.to));const pipes=routeMesh(routes,new Set());if(pipes.bounds)solid.bounds.set(Symbol(),pipes.bounds);
 const aspect=Math.max(.5,Math.min(3,canvas.clientWidth/Math.max(1,canvas.clientHeight)));canvas.width=Math.min(1280,Math.max(400,Math.round(canvas.clientWidth*1.5)));canvas.height=Math.round(canvas.width/aspect);
 const f=frame(fit(solid.bounds,[],aspect,{...initial(),az:.46,el:.70}),aspect),faces=[];
 for(const a of [solid.vertices,pipes.vertices])for(let i=0;i<a.length;i+=3*stride){const pts=[];for(let j=0;j<3;j++){const k=i+j*stride;const v=project(a.subarray(k,k+3),f);if(v)pts.push(v)}if(pts.length!==3)continue;
 const shade=.64+.36*Math.max(0,.35*a[i+3]+.82*a[i+4]+.45*a[i+5]);const rgb=[6,7,8].map(k=>Math.round(255*Math.min(1,Math.max(0,a[i+k]*shade))));faces.push({pts,z:pts.reduce((s,v)=>s+v[2],0),fill:`rgb(${rgb.join(',')})`})}
 faces.sort((a,b)=>b.z-a.z);for(const face of faces){g.beginPath();for(const [i,[x,y]] of face.pts.entries())g[i?'lineTo':'moveTo']((1+x)*canvas.width/2,(1-y)*canvas.height/2);g.closePath();g.fillStyle=face.fill;g.fill()}
}
