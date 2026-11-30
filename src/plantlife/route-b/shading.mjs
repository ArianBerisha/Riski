export const vertexShader=`attribute vec3 aPos,aNormal;attribute vec4 aMaterial;attribute vec2 aTagArc;
uniform vec3 eye,right,up,forward;uniform vec2 lens,scale,shift;
varying vec3 N,P;varying vec4 M;varying vec2 tagArc;
void main(){P=aPos;N=aNormal;M=aMaterial;tagArc=aTagArc;vec3 d=P-eye;float w=dot(d,forward);
vec2 p=vec2(dot(d,right),dot(d,up))*lens;
gl_Position=vec4((p-shift*w)*scale,1.002*w-0.2002,w);}`;
export const fragmentShader=`precision highp float;varying vec3 N,P;varying vec4 M;varying vec2 tagArc;
uniform vec3 eye;uniform sampler2D states;uniform float picking,hovered,hasSelection,time,flowMode;
void main(){float id=floor(tagArc.x+0.5);if(picking>0.5){gl_FragColor=vec4(id/255.0,0.,0.,1.);return;}
vec4 st=texture2D(states,vec2((id+0.5)/128.0,0.5));vec3 n=normalize(N),v=normalize(eye-P),l=normalize(vec3(-0.45,0.86,0.52));
vec3 base=M.rgb;float metal=M.a;float level=floor(st.g*255.+0.5);
if(st.a>.9)base=mix(base,vec3(.39,.66,.57),.22);
if(level==1.)base=mix(base,vec3(.70,.40,.13),.50);if(level==2.)base=mix(base,vec3(.64,.19,.12),.66);if(level==3.)base=mix(base,vec3(.40,.32,.50),.45);if(level==4.)base=mix(base,vec3(.47),.38);
float diffuse=max(dot(n,l),0.),hemi=.58+.16*n.y,spec=pow(max(0.,dot(n,normalize(l+v))),mix(13.,72.,metal));vec3 refl=reflect(-v,n);
float glint=smoothstep(.22,.62,refl.y)*(1.-smoothstep(.76,.97,refl.y));float rim=pow(1.-max(0.,dot(n,v)),3.);
vec3 col=base*(hemi+.43*diffuse)+metal*(.18*glint+.54*spec+.13*rim);
col*=mix(.82,1.,smoothstep(.1,.8,P.y));
if(id<.5&&P.y<0.){vec2 r=(P.xz-vec2(-8.45,-2.1))/vec2(1.35,1.1),h=(P.xz-vec2(6.18,-.55))/vec2(2.,.95),a=(P.xz-vec2(-2.,-2.73))/vec2(1.3,.8),b=(P.xz-vec2(-2.,.91))/vec2(1.3,.8);
float sh=exp(-dot(r,r))+exp(-dot(h,h))+exp(-dot(a,a))+exp(-dot(b,b));gl_FragColor=vec4(.18,.22,.20,.21*min(1.,sh));return;}
if(tagArc.y>=0.&&st.b>0.&&flowMode>.5){float phase=fract(tagArc.y/1.30-time*st.b*2.35);float pulse=smoothstep(.74,.82,phase)*(1.-smoothstep(.87,.98,phase));col=mix(col,vec3(.78,.93,.91),.65*pulse);}
if(id>.5&&hasSelection>.5&&st.r<.1)col=mix(col,vec3(.71,.71,.67),.29);
if(st.r>.75)col=mix(col,vec3(.83,.33,.15),.40+.40*rim);else if(st.r>.25)col=mix(col,vec3(.73,.58,.34),.27);
if(id>.5&&abs(hovered-id)<.1)col=mix(col,vec3(.99,.74,.38),.39+.32*rim);
gl_FragColor=vec4(clamp(col,0.,1.),1.);}`;
