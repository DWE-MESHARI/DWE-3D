/* THE HOUSE THAT GROWS — one plot. Every piece of it (some four thousand) knows when it arrives, when it leaves and how it moves;
   one number, tau, runs from -1 (bare ground) to 10 (the finished home) and the whole building follows.
   Sky light and bounced light were path-traced for each state of the house; the sun and its shadows are live, so everything that moves casts one. */
import * as T from 'three';
export const V=(x,y,z)=>new T.Vector3(x,y,z);
const lin=h=>new T.Color(h), v1=v=>({value:v});
export const ORANGE=lin('#F47E41');
const SUN=V(-.516,.545,.661).normalize();
export const U={sunC:v1(V(3,2.6,2.1)),skyC:v1(V(.8,.95,1.2)),artC:v1(V(0,0,0)),zen:v1(lin('#6f9fce')),hor:v1(lin('#dfe6e8')),glo:v1(lin('#ffe2b8')),fogC:v1(lin('#dfe3e2')),fogD:v1(.006),stars:v1(0),
  sunD:v1(SUN),rt:v1(0),shT:v1(null),shM:v1(new T.Matrix4()),shR:v1(.0007),tau:v1(-1.4),rooms:v1([0,0,0,0,0]),yard:v1(0),fin:v1(0),
  paper:v1(1),paperC:v1(lin('#F3ECE1')),build:v1(-1),reveal:v1(1),mater:v1(0),cityV:v1(1),cut:v1(new T.Vector4(0,0,1,999)),cutOn:v1(0),scan:v1(0),ghost:v1(0),pulse:v1(new T.Vector4(0,0,0,-1)),pulseA:v1(0),
  time:v1(0),oc:v1(new T.Vector3(ORANGE.r,ORANGE.g,ORANGE.b)),pSun:v1(null),pSky:v1(null),pArt:v1(null),pMask:v1(null),px:v1(new T.Vector2(1,1))};

export const COMMON=/*glsl*/`
precision highp float; precision highp int; precision highp sampler2DShadow;
uniform vec3 sunC,skyC,artC,zen,hor,glo,fogC,sunD,paperC,oc; uniform float fogD,stars,rt,paper,build,reveal,mater,cityV,time,cutOn,scan,ghost,pulseA; uniform vec4 cut,pulse;
uniform sampler2D pSun,pSky,pArt,pMask; uniform sampler2DShadow shT; uniform mat4 shM; uniform float shR,tau;
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
vec3 skyCol(vec3 d){ float y=max(d.y,0.); vec3 c=mix(hor,zen,1.-exp(-y*3.2)); float s=max(dot(d,sunD),0.); c+=glo*(pow(s,6.)*.35+pow(s,60.)*.6); 
  vec2 sd=normalize(sunD.xz); float a=max(dot(normalize(d.xz+1e-5),sd),0.); c+=glo*exp(-abs(d.y)*7.)*pow(a,3.)*.55; return c; }
vec3 world(vec3 d,float lod){ vec2 u=vec2(atan(d.x,-d.z)/6.2831853+.5,asin(clamp(d.y,-1.,1.))/3.1415927+.5);
  float m=textureLod(pMask,u,lod).r; vec3 c=textureLod(pSun,u,lod).rgb*1.25*sunC*(1.-rt*.6)+textureLod(pSky,u,lod).rgb*1.05*skyC+textureLod(pArt,u,lod).rgb*3.*artC;
  return c+skyCol(d)*(1.-m); }
vec3 fogged(vec3 c,vec3 P,vec3 cam){ float D=distance(P,cam); float f=1.-exp(-pow(D*fogD*1.5,2.4)); vec3 d=normalize(P-cam); vec3 k=fogC+glo*.4*pow(max(dot(normalize(vec3(d.x,.02,d.z)),normalize(vec3(sunD.x,.02,sunD.z))),0.),4.); return mix(mix(c,k,f),c,paper); }
float shadow(vec3 P,vec3 N){ vec4 q=shM*vec4(P+N*.035,1.); vec3 s=q.xyz*.5+.5; if(s.x<.002||s.x>.998||s.y<.002||s.y>.998||s.z>1.) return 1.; float r=h21(gl_FragCoord.xy)*6.28,o=0.; s.z-=.00035;
  for(int i=0;i<8;i++){ float a=r+float(i)*2.39996; o+=texture(shT,vec3(s.xy+vec2(cos(a),sin(a))*sqrt((float(i)+.5)/8.)*shR,s.z)); } return o*.125; }
`;

/* a piece arrives and leaves */
const ANIM=/*glsl*/`
in vec3 aT; in vec4 aC; uniform float tauV; uniform mat4 mm; out float G;
vec3 place(vec3 p,out float on){ on=1.; G=1.; float k=aC.w; if(k<.5) return p; float g=clamp((tauV-aT.x)/aT.z,0.,1.), h=clamp((tauV-aT.y)/aT.z,0.,1.); G=g; if(g<=0.||h>=1.){ on=0.; return p; }
  float e=1.-pow(1.-g,3.), o=1.+2.4*pow(g-1.,3.)+1.4*pow(g-1.,2.), x=1.-h*h*(3.-2.*h); vec3 c=aC.xyz;
  if(k<1.5){ float s=smoothstep(0.,.45,g)*x; p=c+(p-c)*s; float H=aT.x>4.05&&aT.x<5.?.8:2.4; p.y+=pow(1.-g,2.)*H*(1.-.0*o)+h*h*1.6; }
  else if(k<2.5) p.y=c.y+(p.y-c.y)*e*x;
  else if(k<3.5) p=c+(p-c)*o*x;
  else p.xz=c.xz+(p.xz-c.xz)*e*x;
  return p; }`;
const VS=ANIM+/*glsl*/`
in vec2 uvL; out vec3 P,N; out vec2 vL; uniform float time,sway; uniform vec3 wo;
void main(){ float on; vec3 p=place(position,on); p=(mm*vec4(p,1.)).xyz+wo; P=p; N=mat3(mm)*normal; vL=uvL; if(sway>0.){ float k=smoothstep(1.,7.,p.y)*.05+smoothstep(.05,.8,p.y)*.012; P.x+=sin(time*1.1+p.x*.6+p.z*.4)*k; P.z+=cos(time*.9+p.z*.7+p.y)*k; }
  gl_Position=on>.5?projectionMatrix*viewMatrix*vec4(P,1.):vec4(2.,2.,2.,1.); }`;
const VSD=ANIM+/*glsl*/`uniform mat4 shM; void main(){ float on; vec3 p=place(position,on); gl_Position=on>.5?shM*vec4((mm*vec4(p,1.)).xyz,1.):vec4(2.,2.,2.,1.); }`;
export const FSD='precision highp float; out vec4 O; void main(){ O=vec4(1.); }';
/* what lies on every surface: the live sun, the traced sky, the bounce, the lamps */
export const LIGHT=/*glsl*/`
vec3 free(vec3 P,vec3 n){ vec3 k=mix(vec3(.46,.41,.34),vec3(1.),n.y*.5+.5); float w=max(dot(n,sunD),0.); w=w>0.?w*shadow(P,n):0.; return sunC*(w*.9+.07*(1.-n.y*.5))+skyC*k*.62+artC*vec3(.5,.36,.22)*(exp(-P.y*.5)*.35+.03); }`;
const FS=COMMON+LIGHT+/*glsl*/`
in vec3 P,N; in vec2 vL; in float G; out vec4 O; uniform sampler2D lSky,lSky2,lB,lB2,lArt,d1,d2; uniform vec3 alb; uniform float rough,spec,metal,dS,dK,kind,hasL,emis,rooms[5],fin,yard; uniform vec4 dC1,dC2;
float room(vec3 p){ int r=p.x<-1.27?(p.z>-3.2?0:1):p.x<3.25?2:p.y<3.82?3:4; return rooms[r]; }
void main(){
  vec3 V0=cameraPosition-P; vec3 E=normalize(V0); vec3 n=normalize(N); if(!gl_FrontFacing) n=-n;
  vec3 aN=abs(n); vec2 bU=aN.x>aN.y&&aN.x>aN.z?P.zy:aN.y>aN.z?P.xz:P.xy; bU=mod(bU+720.,72.);
  vec2 u=bU*dS; float d=dot(texture(d1,u).rgb,dC1.rgb)+dot(texture(d2,u).rgb,dC2.rgb); float dl=(dot(texture(d1,u*.23+.37).rgb,dC1.rgb)+dot(texture(d2,u*.23+.37).rgb,dC2.rgb)); d=mix(d,dl,.35);
  float far=smoothstep(70.,18.,length(V0)); vec3 A=alb*(1.+(d-.5)*dK*mix(.35,1.,far));
  if(kind>.5&&kind<1.5){ vec2 g=vec2(bU.x/1.2,bU.y/.6); g.x+=.5*mod(floor(g.y),2.); vec2 f=abs(fract(g)-.5); vec2 fw=fwidth(g)*.8; float j=max(smoothstep(.5-.004-fw.x,.5-.002,f.x),smoothstep(.5-.008-fw.y,.5-.004,f.y)); A*=1.+(h21(floor(g))-.5)*.11; A*=1.-j*.30*far; }
  if(kind>1.5&&kind<2.5){ vec2 g=bU/vec2(1.2); vec2 f=abs(fract(g)-.5); vec2 fw=fwidth(g); float j=max(smoothstep(.5-.003-fw.x,.5,f.x),smoothstep(.5-.003-fw.y,.5,f.y)); A*=1.-j*.22*far; }
  if(kind>2.5&&kind<3.5){ vec2 g=bU*vec2(12.,12.); vec2 f=abs(fract(g)-.5); vec2 fw=fwidth(g); float j=max(smoothstep(.46-fw.x,.5,f.x),smoothstep(.46-fw.y,.5,f.y)); A*=1.-j*.35*far; A*=.9+.2*h21(floor(g)); }
  if(kind>3.5&&kind<4.5){ A*=.9+.22*vn(bU*vec2(.7,.35))-.10*smoothstep(.6,.9,vn(bU*vec2(2.6,.5))); float y=fract(bU.y/1.2); A*=1.-.16*smoothstep(.985,1.,y)*step(aN.y,.5); }
#ifdef RAW
  /* the walls go up in bare render; the finish is brushed on, from the left */
  float br=smoothstep(-.5,.5,(tau-1.02)*26.-(P.x+9.)-vn(P.xy*1.6+P.z)*2.5); vec3 raw=vec3(.40,.375,.335)*(1.+(d-.5)*.35)*(.9+.2*vn(bU*vec2(.8,.4))); A=mix(raw,A,br);
#endif
  vec3 L; float ao=.6;
#ifdef TOWN
  { vec3 s=texture(lB,vL).rgb*1.25, k=texture(lSky,vL).rgb*1.05, a=texture(lArt,vL).rgb*3.; L=s*sunC+k*skyC+a*artC; ao=clamp(k.g*2.,0.,1.); }
#else
  if(hasL>.5){ vec3 k=mix(texture(lSky,vL).rgb,texture(lSky2,vL).rgb,fin)*1.05, b=mix(texture(lB,vL).rgb,texture(lB2,vL).rgb,fin)*.6*step(1.5,hasL); if(hasL<1.5) b=k*.08; float w=max(dot(n,sunD),0.); w=w>0.?w*shadow(P,n):0.; vec3 a=texture(lArt,vL).rgb*3.*(hasL<1.5?yard:room(P)*smoothstep(4.,4.9,tau)); L=sunC*(w*.88+b)+skyC*k+artC*a; ao=clamp(dot(k,vec3(.7))+dot(a,vec3(.5)),0.,1.); }
  else if(kind>8.5){ float w=dot(n,sunD), sh=shadow(P,vec3(0.)); vec3 k=mix(vec3(.42,.38,.33),vec3(1.),n.y*.5+.5); float tr=pow(max(dot(-E,sunD),0.),3.)*.9; L=sunC*(max(w*.6+.35,0.)*.62*sh+tr*.45*sh)+skyC*k*.62; float up=exp(-P.y*.42)*max(.3-n.y,.0); L+=artC*vec3(.55,.40,.25)*(up*.9+.012)*yard; A*=mix(.62,1.1,smoothstep(-.6,.8,n.y)); }
  else { L=free(P,n);
#ifdef INDOOR
    { vec3 q=P; if(q.x>-8.&&q.x<3.&&q.z<4.&&q.y<7.&&q.z>-7.) L=sunC*(max(dot(n,sunD),0.)*shadow(P,n)*.88+.06)+skyC*(.30+.12*n.y)+artC*(.30+.22*n.y)*rooms[0]; }
#endif
  }
#endif
  vec3 c=A*L*(1.-metal*.6);
  vec3 r=reflect(-E,n); float fr=pow(1.-max(dot(n,E),0.),5.);
  if(spec>0.){ vec3 F0=mix(vec3(.04),alb,metal); vec3 F=F0+(max(vec3(1.-rough),F0)-F0)*fr; c+=world(r,1.+rough*6.)*F*spec*ao; }
  c+=alb*emis*artC*(2.2+1.2*max(dot(n,E),0.));
  c+=oc*(1.-G)*(1.-G)*.42;
  if(pulseA>.001){ float q=length(P-pulse.xyz)-pulse.w; c+=oc*(exp(-abs(q)*3.)*.9+exp(-max(-q,0.)*.5)*step(q,0.)*.12)*pulseA; }
  O=vec4(fogged(c,P,cameraPosition),1.); }`;
const GLASS=COMMON+/*glsl*/`in vec3 P,N; in vec2 vL; in float G; out vec4 O; void main(){ vec3 E=normalize(cameraPosition-P), n=normalize(N); if(dot(n,E)<0.) n=-n; float fr=.045+.955*pow(1.-max(dot(n,E),0.),5.); vec3 r=reflect(-E,n); r.y=abs(r.y)*.98+.02*r.y; vec3 c=world(normalize(r),0.); c+=oc*(1.-G)*2.; O=vec4(fogged(c,P,cameraPosition),clamp(fr*1.25+.035+(1.-G)*.4,0.,1.)); }`;
const WATER=COMMON+/*glsl*/`in vec3 P; out vec4 O; uniform float amt;
float hgt(vec2 p){ return vn(p*1.3+time*.35)+vn(p*2.9-time*.5)*.5+vn(p*6.1+vec2(time*.8,-time*.3))*.2; }
void main(){ vec3 E=normalize(cameraPosition-P); float e=.05; float h=hgt(P.xz); vec3 n=normalize(vec3((h-hgt(P.xz+vec2(e,0.)))*.055/e*.5,1.,(h-hgt(P.xz+vec2(0.,e)))*.055/e*.5)); float fr=.03+.97*pow(1.-max(dot(n,E),0.),5.); vec3 r=reflect(-E,n); r.y=abs(r.y);
  vec3 body=vec3(.05,.27,.30)*(skyC*.75+sunC*.28)+vec3(.05,.42,.48)*artC*.85; float ca=pow(1.-abs(vn(P.xz*3.+n.xz*9.+time*.4)*2.-1.),6.); body+=ca*(sunC*.05+artC*vec3(.05,.22,.24)); vec3 c=world(r,0.)*fr+body*.8; float sp=pow(max(dot(r,sunD),0.),420.); c+=sunC*sp*4.; O=vec4(fogged(c,P,cameraPosition),mix(.72,1.,fr)*amt); }`;

const DOME=COMMON+/*glsl*/`
in vec3 P; out vec4 O; void main(){ vec3 d=normalize(P); vec3 c=skyCol(d); if(d.y<0.) c=mix(fogC+glo*.25*pow(max(dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(sunD.x,0.,sunD.z))),0.),4.),c,smoothstep(-.06,0.,d.y));
  if(stars>0.&&d.y>.02){ vec3 a=d*190.; vec3 i=floor(a); float r=h21(i.xy+i.z*7.13); vec3 f=fract(a)-.5; float s=step(.9965,r)*smoothstep(.35,.0,length(f)); c+=vec3(.9,.95,1.)*s*stars*(.5+.5*sin(time*1.5+r*900.))*smoothstep(.02,.3,d.y)*1.3; }
  O=vec4(mix(c,paperC,paper),1.); }`;

const M={ /* albedo, rough, spec, metal, detail channel (d1: trav wood lawn · d2: gravel weave plaster), repeats per metre, strength, pattern */
  trav:['#D8C9B0',.7,.35,0,[1,0,0,0,0,0],.42,.16,1],plaster:['#ECE1CF',.9,.12,0,[0,0,0,0,0,1],.35,.16,0],wood:['#83603F',.55,.6,0,[0,1,0,0,0,0],.5,.85,0],bronze:['#3F332A',.42,1.2,.75,[0,0,0,0,0,1],1,.2,0],
  stone:['#BCB09E',.55,.5,0,[0,0,0,0,0,1],.5,.4,0],gravel:['#A09483',.95,.1,0,[0,0,0,1,0,0],.7,1.0,0],lawn:['#737B50',1,.0,0,[0,0,1,0,0,0],.55,1.15,0],deck:['#A27A54',.6,.4,0,[0,1,0,0,0,0],.5,.8,0],
  tile:['#7FB3B4',.3,.5,0,[0,0,0,0,0,1],.5,.2,3],floor:['#D4C9B6',.22,1.0,0,[0,0,0,0,0,1],.25,.28,2],oak:['#B58957',.4,.6,0,[0,1,0,0,0,0],.45,.7,0],fabric:['#DAD2C6',1,.0,0,[0,0,0,0,1,0],2.2,.7,0],fabric2:['#595D5C',1,.0,0,[0,0,0,0,1,0],2.2,.7,0],
  rug:['#C6B8A4',1,.0,0,[0,0,0,0,1,0],1.6,1,0],orange:['#E27337',.85,.2,0,[0,0,0,0,1,0],2,.4,0],dark:['#26292B',.35,.9,0,[0,0,0,0,0,1],1,.2,0],white:['#F3F0EA',.35,.6,0,[0,0,0,0,0,1],.6,.12,0],
  clay:['#C6BFB3',.95,.1,0,[0,0,0,0,0,1],.2,.08,0],sand:['#ADA18F',1,.0,0,[0,0,0,1,0,0],.35,.35,0],bark:['#7A6552',.95,.1,0,[0,1,0,0,0,0],.8,.6,0],leaf:['#6F7F4C',.8,.12,0,[0,0,0,0,0,1],1,0,9],palm:['#6B7E45',.7,.16,0,[0,0,0,0,0,1],1,0,9],
  soil:['#54463A',1,0,0,[0,0,0,1,0,0],1,1,0],stone2:['#A89780',.5,.6,0,[0,0,0,0,0,1],1,.3,0],stem:['#6F8A4C',.8,.1,0,[0,0,0,0,0,1],1,0,9],fw:['#F6F1EA',.8,.1,0,[0,0,0,0,0,1],1,0,9],fl:['#A596C6',.8,.1,0,[0,0,0,0,0,1],1,0,9],fy:['#D9B65A',.8,.1,0,[0,0,0,0,0,1],1,0,9],
  logoK:['#101F29',.5,.4,0,[0,0,0,0,0,1],1,0,0],logoO:['#F36F2B',.55,.3,0,[0,0,0,0,0,1],1,0,0],
  c1:['#CFC5B3',.95,.1,0,[0,0,0,0,0,1],.2,.1,0],c2:['#BDAC90',.95,.1,0,[0,0,0,0,0,1],.2,.1,1],c3:['#AE9778',.95,.1,0,[0,0,0,0,0,1],.2,.1,0],c4:['#998A75',.95,.1,0,[0,0,0,0,0,1],.2,.1,1],c5:['#B29D88',.95,.1,0,[0,0,0,0,0,1],.2,.1,0],cd:['#4E4338',.5,.5,0,[0,0,0,0,0,1],.2,.1,0],
  cr:['#8F877C',.95,.05,0,[0,0,0,1,0,0],.5,.25,0],
  conc:['#A9A49B',.9,.15,0,[0,0,0,0,0,1],.3,.5,4],block:['#A79C8C',.95,.05,0,[0,0,0,1,0,0],1.4,.7,0],form:['#B08A5E',.8,.2,0,[0,1,0,0,0,0],.6,.8,0],pole:['#8E8A85',.4,.9,.6,[0,0,0,0,0,1],1,.2,0],steel:['#7A5542',.7,.3,.3,[0,0,0,0,0,1],1,.3,0],plank:['#B39A70',.85,.1,0,[0,1,0,0,0,0],.7,.9,0],earth:['#A98F6C',1,0,0,[0,0,0,1,0,0],.5,1.1,0],ink:['#22303A',.8,.1,0,[0,0,0,0,0,1],1,0,0],
  lamp:['#FFF1DD',.5,.2,0,[0,0,0,0,0,1],1,0,0],
  brass:['#E3B269',.25,1.4,.35,[0,0,0,0,0,1],1,.1,0]};


/* rounded limbs, thousands of them if need be: the crew, their tools, cables and panes */
export function Limbs(max){ const g=new T.InstancedBufferGeometry(); const pos=[],end=[],idx=[]; const W=14,H=10;
  for(let j=0;j<=H+1;j++){ const top=j<=H/2, jj=top?j:j-1, th=jj/H*Math.PI; for(let i=0;i<=W;i++){ const a=i/W*Math.PI*2; pos.push(Math.sin(th)*Math.cos(a),Math.cos(th),Math.sin(th)*Math.sin(a)); end.push(top?1:0); } } for(let j=0;j<=H;j++) for(let i=0;i<W;i++){ const a=j*(W+1)+i,b=a+W+1; idx.push(a,a+1,b,b,a+1,b+1); }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3)); g.setAttribute('en',new T.Float32BufferAttribute(end,1)); g.setIndex(idx); const mk=k=>{ const b=new T.InstancedBufferAttribute(new Float32Array(max*4),4); b.setUsage(T.DynamicDrawUsage); return b; }; const a=mk(),b=mk(),c=mk(); g.setAttribute('iA',a); g.setAttribute('iB',b); g.setAttribute('iC',c); g.instanceCount=0;
  const CAP=/*glsl*/`in float en; in vec4 iA,iB,iC; vec3 cap(out vec3 nn){ vec3 d=iB.xyz-iA.xyz; float l=length(d); vec3 y=l>1e-5?d/l:vec3(0.,1.,0.); vec3 x=normalize(cross(abs(y.y)>.95?vec3(1.,0.,0.):vec3(0.,1.,0.),y)), z=cross(x,y); float r=mix(iA.w,iB.w,en); nn=normalize(x*position.x+z*position.z+y*position.y/max(iC.w,.05)); return mix(iA.xyz,iB.xyz,en)+(x*position.x+z*position.z)*r+y*position.y*r*iC.w; }`;
  const m=new T.Mesh(g,new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:U,vertexShader:CAP+'out vec3 P,N,K; void main(){ P=cap(N); K=iC.rgb; gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }',fragmentShader:COMMON+LIGHT+'in vec3 P,N,K; out vec4 O; void main(){ vec3 n=normalize(N),E=normalize(cameraPosition-P); vec3 c=K*free(P,n); float fr=pow(1.-max(dot(n,E),0.),4.); c+=skyCol(reflect(-E,n))*(.02+.10*fr); O=vec4(fogged(c,P,cameraPosition),1.); }'})); m.frustumCulled=false;
  const s=new T.Mesh(g,new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:U,vertexShader:CAP+'uniform mat4 shM; void main(){ vec3 q; gl_Position=shM*vec4(cap(q),1.); }',fragmentShader:FSD,side:T.DoubleSide})); s.frustumCulled=false; let k=0;
  return {mesh:m,shade:s,begin(){k=0;},add(A,B,r1,r2,col,f=1){ if(k>=max) return; a.setXYZW(k,A.x,A.y,A.z,r1); b.setXYZW(k,B.x,B.y,B.z,r2); c.setXYZW(k,col[0],col[1],col[2],f); k++; },end(){ g.instanceCount=k; a.needsUpdate=b.needsUpdate=c.needsUpdate=true; },get n(){return k}}; }

export async function load(renderer,scene,tick){
  const base='data/'; let done=0; const total=23; const one=x=>{ done++; tick&&tick(Math.min(1,done/total)); return x; };
  const js=n=>fetch(base+n).then(r=>{ if(!r.ok) throw new Error(n+' '+r.status); return r.json(); }).then(one);
  const mesh=n=>js(n).then(o=>{ const t=atob(o.gz), u=new Uint8Array(t.length); for(let i=0;i<t.length;i++) u[i]=t.charCodeAt(i); return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); });
  const an=Math.min(8,renderer.capabilities.getMaxAnisotropy()), small=Math.min(innerWidth,innerHeight)<600||renderer.capabilities.maxTextureSize<4096;
  const img=async(n,o={})=>{ const r=await fetch(base+n+'.webp'); if(!r.ok) throw new Error(n+' '+r.status); const b=await r.blob(); let bm=await createImageBitmap(b,{imageOrientation:o.flip?'flipY':'none',premultiplyAlpha:'none',colorSpaceConversion:'none'}); const mx=small?1024:4096; if(bm.width>mx) bm=await createImageBitmap(bm,{resizeWidth:mx,resizeHeight:mx*bm.height/bm.width});
    const t=new T.Texture(bm); t.flipY=false; t.colorSpace=o.srgb===false?T.NoColorSpace:T.SRGBColorSpace; t.wrapS=t.wrapT=o.rep?T.RepeatWrapping:T.ClampToEdgeWrapping; t.anisotropy=o.an?an:1; t.generateMipmaps=true; t.minFilter=T.LinearMipmapLinearFilter; t.needsUpdate=true; renderer.initTexture(t); if(bm.close) bm.close(); return one(t); };
  const [ppl,plot,raw,town,rawT,d1,d2,a,b,c,m]=await Promise.all([js('people.json'),js('plot.json'),mesh('plot-mesh.json'),js('town.json'),mesh('town-mesh.json'),img('d1',{srgb:false,rep:1,an:1}),img('d2',{srgb:false,rep:1,an:1}),img('pano_sun',{flip:1}),img('pano_sky',{flip:1}),img('pano_art',{flip:1}),img('pano_mask',{srgb:false,flip:1})]);
  [a,b,c,m].forEach(t=>t.wrapS=T.RepeatWrapping); U.pSun.value=a; U.pSky.value=b; U.pArt.value=c; U.pMask.value=m;
  const X={}; for(const n of ['shell_sky','house_sky','shell_bounce','house_bounce','house_art','site_sky','site_art','skel_sky','earth_sky','town_sun','town_sky','town_art']) X[n]=await img(n);
  const black=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1); black.needsUpdate=true;
  const LM={house:['shell_sky','house_sky','shell_bounce','house_bounce','house_art',2],site:['site_sky','site_sky','','','site_art',1],skel:['skel_sky','skel_sky','','','',1],earth:['earth_sky','earth_sky','','','',1],town:['town_sky','','town_sun','','town_art',1]};
  /* one more scene, seen from the sun */
  const SS=new T.Scene(), sz=(small?2048:4096), srt=new T.WebGLRenderTarget(sz,sz,{depthBuffer:true}); srt.depthTexture=new T.DepthTexture(sz,sz,T.UnsignedIntType); srt.depthTexture.compareFunction=T.LessEqualCompare; srt.depthTexture.minFilter=srt.depthTexture.magFilter=T.LinearFilter; U.shT.value=srt.depthTexture; U.shR.value=2.1/sz;
  const sc=new T.OrthographicCamera(-23,23,20,-17,1,95); sc.position.copy(SUN).multiplyScalar(48).add(V(0,1,1)); sc.lookAt(0,1,1); sc.updateMatrixWorld(); sc.updateProjectionMatrix(); U.shM.value.multiplyMatrices(sc.projectionMatrix,sc.matrixWorldInverse);
  const root=new T.Group(); scene.add(root); const tauV=v1(-1.4), dyn={}; for(const k of ['jib','door','key','new']) dyn[k]=v1(new T.Matrix4());
  const dep=new Map(), depth=(mm)=>{ if(!dep.has(mm)) dep.set(mm,new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:VSD,fragmentShader:FSD,uniforms:{...U,tauV,mm},side:T.DoubleSide})); return dep.get(mm); }, id=v1(new T.Matrix4());
  const leafy=['leaf','palm'];
  function put(e,buf,isTown){ const g=new T.BufferGeometry(), n=e.n, F=(o,k)=>new T.BufferAttribute(new Float32Array(buf,o,n*k),k); g.setAttribute('position',F(isTown?e.pf:e.p,3)); g.setAttribute('normal',new T.BufferAttribute(new Int8Array(buf,e.nr,n*4),4,true)); g.setAttribute('uvL',new T.BufferAttribute(new Uint16Array(buf,e.lm,n*2),2,true));
    if(!isTown){ g.setAttribute('aT',F(e.t,3)); g.setAttribute('aC',F(e.c,4)); } else { const z=new T.InstancedBufferAttribute(new Float32Array(4),4); g.setAttribute('aT',new T.BufferAttribute(new Float32Array(n*3),3)); g.setAttribute('aC',new T.BufferAttribute(new Float32Array(n*4),4)); }
    g.setIndex(new T.BufferAttribute(isTown&&!e.i32?new Uint16Array(buf,e.ix,e.i):new Uint32Array(buf,e.ix,e.i),1)); const k=M[e.m], glass=e.g==='glass', L=isTown?LM.town:LM[e.g], leaf=leafy.includes(e.m), T6=q=>v1(L&&L[q]&&X[L[q]]||black), mm=dyn[e.g]||id, D={};
    const u={...U,tauV,mm,wo:v1(isTown?V(1,-.02,88):V(0,0,0)),sway:v1(leaf?1:0)}; if(!glass) Object.assign(u,{alb:v1(lin(k[0])),rough:v1(k[1]),spec:v1(k[2]),metal:v1(k[3]),dC1:v1(new T.Vector4(...k[4].slice(0,3),0)),dC2:v1(new T.Vector4(...k[4].slice(3),0)),dS:v1(k[5]),dK:v1(k[6]),kind:v1(k[7]),d1:v1(d1),d2:v1(d2),hasL:v1(L?L[5]:0),emis:v1(e.m==='lamp'?1:0),lSky:T6(0),lSky2:T6(1),lB:T6(2),lB2:T6(3),lArt:T6(4)});
    if(isTown) D.TOWN=1; if(e.g==='house'&&(e.m==='plaster'||e.m==='trav')) D.RAW=1; if(['new','door','key'].includes(e.g)) D.INDOOR=1; const dbl=glass||leaf||e.m==='plaster'||e.m==='trav'||e.m==='steel';
    const o=new T.Mesh(g,new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:VS,fragmentShader:glass?GLASS:FS,uniforms:u,defines:D,side:dbl?T.DoubleSide:T.FrontSide,transparent:glass,depthWrite:!glass})); o.frustumCulled=false; o.renderOrder=glass?5:0; o.userData=e; root.add(o);
    if(!isTown&&!glass&&e.m!=='lamp'&&e.g!=='earth'&&e.m!=='sand'&&e.m!=='cr'){ const s=new T.Mesh(g,depth(mm)); s.frustumCulled=false; s.userData=e; SS.add(s); } return o; }
  plot.parts.forEach(e=>put(e,raw,false)); town.parts.forEach(e=>put(e,rawT,true));
  const dome=new T.Mesh(new T.IcosahedronGeometry(1,4),new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:'out vec3 P; void main(){ P=position; vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position=q.xyww; }',fragmentShader:DOME,uniforms:U,side:T.BackSide,depthWrite:false})); dome.frustumCulled=false; dome.renderOrder=-10; scene.add(dome);
  const wg=new T.PlaneGeometry(3.6,11); wg.rotateX(-Math.PI/2); wg.translate(-11.2,0,-.5); const wy=v1(-1.34), water=new T.Mesh(wg,new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:'uniform float wy; out vec3 P; void main(){ P=position; P.y=wy; gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }',fragmentShader:WATER,uniforms:{...U,amt:v1(1),wy},transparent:true})); water.renderOrder=3; scene.add(water);
  /* windows of the town, lit at night */
  const wa=v1(0); { const gm=new T.ShaderMaterial({glslVersion:T.GLSL3,side:T.DoubleSide,transparent:true,uniforms:{a:wa},vertexShader:'out float y; void main(){ y=position.y; gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }',fragmentShader:'precision highp float; in float y; out vec4 O; uniform float a; void main(){ if(a<=.004) discard; O=vec4(vec3(1.,.52,.21)*mix(.85,.45,y),a); }'}); const rect=new T.PlaneGeometry(1,1); rect.translate(0,.5,0); const l=town.lights.filter(q=>q[3]<2.6&&!q[5]), im=new T.InstancedMesh(rect,gm,l.length); im.frustumCulled=false; l.forEach(([x,y,z,w,h,ar,q],k)=>{ const o=new T.Matrix4().makeRotationY(q>0?-Math.PI/2:Math.PI/2).multiply(new T.Matrix4().makeScale(w,h,1)); o.setPosition(x+1-q*.03,z,-y+88); im.setMatrixAt(k,o); }); scene.add(im); }
  const limbs=Limbs(1100); scene.add(limbs.mesh); SS.add(limbs.shade);
  const gun=async o=>{ const t=atob(o.gz), u=new Uint8Array(t.length); for(let i=0;i<t.length;i++) u[i]=t.charCodeAt(i); return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }; const folk=[ppl,await gun(ppl)];
  return {folk,root,dyn,water,wy,wa,limbs,tauV,shadow(){ renderer.setRenderTarget(srt); renderer.clear(); renderer.render(SS,sc); },SS};
}

/* ---------- the picture: half-float, glow, a frosted margin for the words, neutral tone curve ---------- */
export function Picture(renderer){
  const cam=new T.OrthographicCamera(-1,1,1,-1,0,1), sc=new T.Scene(), q=new T.Mesh(new T.PlaneGeometry(2,2)); q.frustumCulled=false; sc.add(q);
  const vs='out vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', mk=(fs,un)=>new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:vs,fragmentShader:'precision highp float; in vec2 u; out vec4 O;'+fs,uniforms:un,depthTest:false,depthWrite:false});
  const dn=mk('uniform sampler2D t; uniform vec2 px; uniform float th; void main(){ vec3 c=min(texture(t,u).rgb,vec3(12.))*4.; c+=min(texture(t,u+px).rgb,vec3(12.))+min(texture(t,u-px).rgb,vec3(12.))+min(texture(t,u+vec2(px.x,-px.y)).rgb,vec3(12.))+min(texture(t,u+vec2(-px.x,px.y)).rgb,vec3(12.)); c/=8.; if(th>0.){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(th,th*2.2,l); } O=vec4(c,1.); }',{t:v1(null),px:v1(new T.Vector2()),th:v1(0)});
  const up=mk('uniform sampler2D t,b; uniform vec2 px; uniform float k; void main(){ vec3 c=vec3(0.); for(int i=0;i<8;i++){ float a=float(i)*.7854; c+=texture(t,u+vec2(cos(a),sin(a))*px*1.5).rgb; } O=vec4(texture(b,u).rgb*(1.-k)+c/8.*(k>0.?k:1.),1.); }',{t:v1(null),b:v1(null),px:v1(new T.Vector2()),k:v1(0)});
  const fin=mk(/*glsl*/`uniform sampler2D t,g,f; uniform float expo,glow,black,wash,blur,time,side,sideK,port,vig,asp,flash; uniform vec3 tint,washC;
    vec3 neutral(vec3 c){ float s=.84,d=.15; c=max(c-.016*exp(-c*9.),0.); float p=max(c.r,max(c.g,c.b)); if(p<s) return c; float dd=1.-s; float n=1.-dd*dd/(p+dd-s); c*=n/p; float gg=1.-1./(d*(p-n)+1.); return mix(c,vec3(n),gg); }
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec2 c0=u-.5; float r2=dot(c0,c0); vec3 c=texture(t,u).rgb; vec3 F=texture(f,u).rgb;
      float m=port>.5?smoothstep(.56,.30,u.y):smoothstep(.45,.68,u.x+(u.y-.5)*.04); m*=side; float b=max(blur,m*.94); c=mix(c,F,smoothstep(0.,1.,b)); c+=texture(g,u).rgb*glow; c=mix(c,mix(F,tint,.55),m*sideK);
      c*=expo; c*=1.-smoothstep(.12,.75,r2)*vig; c+=flash; c=neutral(max(c,0.)); c=mix(c,washC,wash);
      c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c)); c+=(h(gl_FragCoord.xy+fract(time)*61.)-.5)*.013; O=vec4(c*(1.-black),1.); }`,
    {t:v1(null),g:v1(null),f:v1(null),expo:v1(1),glow:v1(.2),black:v1(0),wash:v1(0),blur:v1(0),time:v1(0),side:v1(0),sideK:v1(.5),port:v1(0),vig:v1(.3),asp:v1(1),flash:v1(0),tint:v1(lin('#F3ECE1')),washC:v1(lin('#F3ECE1'))});
  const HF=T.HalfFloatType; let W=0,H=0,rt,B=[],BU=[],FD=[],FU=[],samples=4; const R=(w,h)=>new T.WebGLRenderTarget(Math.max(2,w|0),Math.max(2,h|0),{type:HF,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  function size(){ const s=renderer.getDrawingBufferSize(new T.Vector2()); if(rt&&s.x===W&&s.y===H) return; [rt,...B,...BU,...FD,...FU].forEach(x=>x&&x.dispose()); W=s.x;H=s.y; rt=new T.WebGLRenderTarget(W,H,{type:HF,samples,minFilter:T.LinearFilter,magFilter:T.LinearFilter}); B=[];BU=[];FD=[];FU=[]; for(let k=1;k<=6;k++){ B.push(R(W>>k,H>>k)); if(k<6) BU.push(R(W>>k,H>>k)); } for(let k=1;k<=5;k++){ FD.push(R(W>>k,H>>k)); if(k<5) FU.push(R(W>>k,H>>k)); } }
  const pass=(m,to)=>{ q.material=m; renderer.setRenderTarget(to); renderer.render(sc,cam); };
  const down=(src,dst,th)=>{ dn.uniforms.t.value=src.texture; dn.uniforms.px.value.set(1/src.width,1/src.height); dn.uniforms.th.value=th||0; pass(dn,dst); }, upp=(src,base,dst,k)=>{ up.uniforms.t.value=src.texture; up.uniforms.b.value=base.texture; up.uniforms.px.value.set(1/src.width,1/src.height); up.uniforms.k.value=k; pass(up,dst); };
  const o={u:fin.uniforms,th:1.6,draw(scene,camera){ size(); renderer.setRenderTarget(rt); renderer.render(scene,camera);
      down(rt,B[0],o.th/fin.uniforms.expo.value); for(let k=1;k<6;k++) down(B[k-1],B[k]); let x=B[5]; for(let k=4;k>=0;k--){ upp(x,B[k],BU[k],0); x=BU[k]; }
      let y=rt; if(fin.uniforms.side.value>.004||fin.uniforms.blur.value>.004){ for(let k=0;k<5;k++) down(k?FD[k-1]:rt,FD[k]); y=FD[4]; for(let k=3;k>=1;k--){ upp(y,FD[k],FU[k],.86); y=FU[k]; } }
      const f=fin.uniforms; f.t.value=rt.texture; f.g.value=BU[0].texture; f.f.value=y.texture; f.time.value=performance.now()/1000; f.asp.value=W/H; pass(fin,null); },
    msaa(n){ if(samples!==n){ samples=n; W=0; } }, get samples(){return samples} };
  return o; }
