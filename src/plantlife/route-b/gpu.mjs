import {stride} from './render-math.mjs';
import {vertexShader,fragmentShader} from './shading.mjs';
export function renderer(canvas){
 const g=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:false});if(!g)throw Error('WebGL unavailable');
 const owned=[],keep=(x,del)=>{if(!x)throw Error('GPU allocation failed');owned.push(()=>g[del](x));return x},dispose=()=>{while(owned.length)owned.pop()()};
 try{const shader=(type,code)=>{const s=keep(g.createShader(type),'deleteShader');g.shaderSource(s,code);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));return s};
 const p=keep(g.createProgram(),'deleteProgram');g.attachShader(p,shader(g.VERTEX_SHADER,vertexShader));g.attachShader(p,shader(g.FRAGMENT_SHADER,fragmentShader));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));g.useProgram(p);
 const buffer=keep(g.createBuffer(),'deleteBuffer');g.bindBuffer(g.ARRAY_BUFFER,buffer);for(const [name,n,offset] of [['aPos',3,0],['aNormal',3,3],['aMaterial',4,6],['aTagArc',2,10]]){const i=g.getAttribLocation(p,name);g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,stride*4,offset*4)}
 const u=Object.fromEntries('eye right up forward lens scale shift picking hovered hasSelection time flowMode states'.split(' ').map(k=>[k,g.getUniformLocation(p,k)]));
 const texture=(w)=>{const tex=keep(g.createTexture(),'deleteTexture');g.bindTexture(g.TEXTURE_2D,tex);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,1,0,g.RGBA,g.UNSIGNED_BYTE,null);for(const k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.NEAREST);for(const k of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE);return tex};
 const ids=texture(1),map=texture(128),fb=keep(g.createFramebuffer(),'deleteFramebuffer'),depth=keep(g.createRenderbuffer(),'deleteRenderbuffer');
 g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,ids,0);g.bindRenderbuffer(g.RENDERBUFFER,depth);g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT16,1,1);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,depth);if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('Picking framebuffer unavailable');g.bindFramebuffer(g.FRAMEBUFFER,null);
 g.enable(g.DEPTH_TEST);g.disable(g.DITHER);g.uniform1i(u.states,0);let count=0;const px=new Uint8Array(4);
 return {dispose,geometry(data){count=data.length/stride;g.bufferData(g.ARRAY_BUFFER,data,g.STATIC_DRAW)},state(data){g.bindTexture(g.TEXTURE_2D,map);g.texSubImage2D(g.TEXTURE_2D,0,0,0,128,1,g.RGBA,g.UNSIGNED_BYTE,data)},
 draw(f,{hover=0,selection=false,time=0,flow=true}={},point=null){g.bindFramebuffer(g.FRAMEBUFFER,point?fb:null);g.viewport(0,0,point?1:canvas.width,point?1:canvas.height);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);for(const k of ['eye','right','up','forward'])g.uniform3fv(u[k],f[k]);g.uniform2f(u.lens,f.fx,f.fy);g.uniform2f(u.shift,...(point??[0,0]));g.uniform2f(u.scale,point?canvas.width:1,point?canvas.height:1);
 for(const [k,v] of [['picking',+!!point],['hovered',hover],['hasSelection',+selection],['time',time],['flowMode',+flow]])g.uniform1f(u[k],v);
 g.drawArrays(g.TRIANGLES,0,count);if(point){g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px);g.bindFramebuffer(g.FRAMEBUFFER,null);return px[0]}}};
 }catch(e){dispose();throw e}
}
