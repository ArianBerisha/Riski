import {stride} from './spatial.mjs';
const vs=`attribute vec3 aPos,aNormal;attribute vec4 aMaterial;attribute vec2 aTagArc;
uniform vec3 eye,right,up,forward;uniform vec2 lens,scale,shift;
varying vec3 N,P;varying vec4 M;varying vec2 tagArc;
void main(){P=aPos;N=aNormal;M=aMaterial;tagArc=aTagArc;vec3 d=P-eye;float w=dot(d,forward);
vec2 p=vec2(dot(d,right),dot(d,up))*lens;
gl_Position=vec4((p-shift*w)*scale,1.002*w-0.2002,w);}`;
const fs=`precision highp float;varying vec3 N,P;varying vec4 M;varying vec2 tagArc;
uniform vec3 eye;uniform sampler2D states;uniform float picking,hovered,hasSelection,time,flowMode;
void main(){float id=floor(tagArc.x+0.5);if(picking>0.5){gl_FragColor=vec4(id/255.0,0.,0.,1.);return;}
vec4 st=texture2D(states,vec2((id+0.5)/128.0,0.5));vec3 n=normalize(N),v=normalize(eye-P),l=normalize(vec3(-0.45,0.86,0.52));
vec3 base=M.rgb;float metal=M.a;float level=floor(st.g*255.+0.5);
if(level==1.)base=mix(base,vec3(.70,.40,.13),.50);if(level==2.)base=mix(base,vec3(.64,.19,.12),.66);if(level==3.)base=mix(base,vec3(.40,.32,.50),.45);if(level==4.)base=mix(base,vec3(.47),.38);
float diffuse=max(dot(n,l),0.),hemi=.58+.16*n.y,spec=pow(max(0.,dot(n,normalize(l+v))),mix(13.,72.,metal));vec3 refl=reflect(-v,n);
float glint=smoothstep(.22,.62,refl.y)*(1.-smoothstep(.76,.97,refl.y));float rim=pow(1.-max(0.,dot(n,v)),3.);
vec3 col=base*(hemi+.43*diffuse)+metal*(.18*glint+.54*spec+.13*rim);
// Local contact darkening on elevated solids; foundation has analytic soft contact shadows.
col*=mix(.82,1.,smoothstep(.1,.8,P.y));
if(id<.5&&P.y<0.){float sh=0.;sh+=exp(-dot((P.xz-vec2(-8.45,-2.1))/vec2(1.35,1.1),(P.xz-vec2(-8.45,-2.1))/vec2(1.35,1.1)));
vec2 h=(P.xz-vec2(6.18,-.55))/vec2(2.,.95);sh+=exp(-dot(h,h));vec2 a=(P.xz-vec2(-2.,-2.73))/vec2(1.3,.8),b=(P.xz-vec2(-2.,.91))/vec2(1.3,.8);sh+=exp(-dot(a,a))+exp(-dot(b,b));col*=1.-.24*min(1.,sh);}
if(tagArc.y>=0.&&st.b>0.&&flowMode>.5){float phase=fract(tagArc.y/1.30-time*st.b*2.35);float pulse=smoothstep(.74,.82,phase)*(1.-smoothstep(.87,.98,phase));col=mix(col,vec3(.78,.93,.91),.65*pulse);}
if(id>.5&&hasSelection>.5&&st.r<.1)col=mix(col,vec3(.71,.71,.67),.29);
if(st.r>.75)col=mix(col,vec3(.83,.33,.15),.40+.40*rim);else if(st.r>.25)col=mix(col,vec3(.73,.58,.34),.27);
if(id>.5&&abs(hovered-id)<.1)col=mix(col,vec3(.99,.74,.38),.39+.32*rim);
gl_FragColor=vec4(clamp(col,0.,1.),1.);}`;
export function renderer(canvas){
 const g=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:false});if(!g)throw Error('WebGL unavailable');
 const owned=[],keep=(x,del)=>{if(!x)throw Error('GPU allocation failed');owned.push(()=>g[del](x));return x},dispose=()=>{while(owned.length)owned.pop()()};
 try{const shader=(type,code)=>{const s=keep(g.createShader(type),'deleteShader');g.shaderSource(s,code);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));return s};
 const p=keep(g.createProgram(),'deleteProgram');g.attachShader(p,shader(g.VERTEX_SHADER,vs));g.attachShader(p,shader(g.FRAGMENT_SHADER,fs));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));g.useProgram(p);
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
