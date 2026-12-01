export const vertexShader=`attribute vec3 aPos,aNormal;attribute vec4 aMaterial;attribute vec2 aTagArc;
uniform vec3 eye,right,up,forward;uniform vec2 lens,scale,shift;
varying vec3 N,P;varying vec4 M;varying vec2 tagArc;
void main(){P=aPos;N=aNormal;M=aMaterial;tagArc=aTagArc;vec3 d=P-eye;float w=dot(d,forward);
vec2 p=vec2(dot(d,right),dot(d,up))*lens;
gl_Position=vec4((p-shift*w)*scale,1.002*w-0.2002,w);}`;
export const fragmentShader=`precision highp float;varying vec3 N,P;varying vec4 M;varying vec2 tagArc;
uniform vec3 eye;uniform sampler2D states;uniform float picking,hovered,hasSelection,time,flowMode;
void main(){float id=floor(tagArc.x+0.5);if(picking>0.5){gl_FragColor=vec4(id/255.0,0.,0.,1.);return;}
vec4 st=texture2D(states,vec2((id+0.5)/128.0,0.5));vec3 n=normalize(N),v=normalize(eye-P),l=normalize(vec3(-0.49,0.84,0.37));
vec3 base=M.rgb;float metal=M.a;float level=floor(st.g*255.+0.5);
if(st.a>.9)base=mix(base,vec3(.39,.66,.57),.22);
if(level==1.)base=mix(base,vec3(.70,.40,.13),.50);if(level==2.)base=mix(base,vec3(.64,.19,.12),.66);if(level==3.)base=mix(base,vec3(.40,.32,.50),.45);if(level==4.)base=mix(base,vec3(.47),.38);
float facing=clamp(dot(n,v),0.,1.),rim=pow(1.-facing,3.),diff=max(dot(n,l),0.);
vec3 ambient=mix(vec3(.39,.41,.42),vec3(.70,.73,.75),n.y*.5+.5);
vec3 col=base*(ambient+vec3(.45,.43,.40)*diff);
// Analytic sky/ground and strip-light response; no material textures or shadow-map allocations.
vec3 refl=reflect(-v,n);float strip=smoothstep(.22,.42,refl.y)*(1.-smoothstep(.72,.89,refl.y));
float gloss=pow(max(0.,dot(n,normalize(l+v))),mix(14.,74.,metal));
col+=metal*(vec3(.10,.12,.13)*strip+vec3(.43,.41,.38)*gloss+.07*rim);
col*=mix(.85,1.,smoothstep(.05,.70,P.y));
if(id<.5&&P.y<0.){vec2 r=(P.xz-vec2(-8.45,-2.1))/vec2(1.35,1.1),h=(P.xz-vec2(6.18,-.55))/vec2(2.,.95),a=(P.xz-vec2(-2.,-2.73))/vec2(1.3,.8),b=(P.xz-vec2(-2.,.91))/vec2(1.3,.8);float sh=exp(-dot(r,r))+exp(-dot(h,h))+exp(-dot(a,a))+exp(-dot(b,b));gl_FragColor=vec4(.18,.22,.20,.21*min(1.,sh));return;}
if(tagArc.y>=0.&&st.b>0.&&flowMode>.5){float phase=fract(tagArc.y/1.30-time*st.b*2.35);float pulse=smoothstep(.58,.84,phase)*(1.-smoothstep(.88,.99,phase));col=mix(col,vec3(.82,.88,.87),.38*pulse);}
if(id>.5&&hasSelection>.5&&st.r<.1)col=mix(col,vec3(.64,.66,.65),.14);
// Selection uses the identity accent mostly at grazing angles; material remains legible.
if(st.r>.75)col=mix(col,vec3(.776,.235,.145),.26+.54*rim);else if(st.r>.25)col=mix(col,vec3(.68,.53,.42),.17+.12*rim);
if(id>.5&&abs(hovered-id)<.1)col=mix(col,vec3(.86,.61,.45),.23+.28*rim);
gl_FragColor=vec4(clamp(col,0.,1.),1.);}`;
