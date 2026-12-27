/* THE HOUSE ON ITS PLINTH — the approved villa, piece by piece, in a quiet studio. One number, tau, runs from the first column (-.95) to the 85% (1.0).
   Sky and bounced light were path-traced; the sun and its shadows are live. */
import * as T from 'three';
export const V=(x,y,z)=>new T.Vector3(x,y,z);
export const lin=h=>new T.Color(h), v1=v=>({value:v});
export const ORANGE=lin('#EF6420');
const SUN=V(-.516,.545,.661).normalize();
export const U={sunC:v1(V(1.92,1.76,1.54)),skyC:v1(V(.74,.735,.745)),artC:v1(V(0,0,0)),zen:v1(lin('#6f9fce')),hor:v1(lin('#dfe6e8')),glo:v1(lin('#ffe2b8')),fogC:v1(lin('#dfe3e2')),fogD:v1(.006),stars:v1(0),
  sunD:v1(SUN),rt:v1(0),shT:v1(null),shM:v1(new T.Matrix4()),shR:v1(.0007),tau:v1(-1.4),rooms:v1([0,0,0,0,0]),yard:v1(0),fin:v1(0),
  paper:v1(0),paperC:v1(lin('#F3ECE1')),build:v1(-1),reveal:v1(1),mater:v1(0),cityV:v1(1),cut:v1(new T.Vector4(0,0,1,999)),cutOn:v1(0),inn:v1(0),shB:v1(.035),scan:v1(-9),scanA:v1(0),sw:v1(new T.Vector4(0,0,0,0)),cutY:v1(99),wipe:v1(-99),openK:v1(0),envK:v1(1),poolK:v1(0),wave:v1(new T.Vector4(0,0,0,0)),ghost:v1(0),pulse:v1(new T.Vector4(0,0,0,-1)),pulseA:v1(0),
  gl:v1(Array.from({length:12},()=>new T.Vector4(0,-99,0,0))),glN:v1(0),time:v1(0),oc:v1(new T.Vector3(ORANGE.r,ORANGE.g,ORANGE.b)),pSun:v1(null),pSky:v1(null),pArt:v1(null),pMask:v1(null),px:v1(new T.Vector2(1,1))};

export const COMMON=/*glsl*/`
precision highp float; precision highp int; precision highp sampler2DShadow;
uniform vec3 sunC,skyC,artC,zen,hor,glo,fogC,sunD,paperC,oc; uniform float fogD,stars,rt,paper,build,reveal,mater,cityV,time,cutOn,scan,ghost,pulseA; uniform vec4 cut,pulse; uniform float scanA,envK,openK; uniform vec4 wave,sw; uniform float inn,shB; uniform vec4 gl[12]; uniform int glN;
uniform sampler2D pSun,pSky,pArt,pMask; uniform sampler2DShadow shT; uniform mat4 shM; uniform float shR,tau;
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
vec3 skyCol(vec3 d){ float y=max(d.y,0.); vec3 c=mix(hor,zen,1.-exp(-y*3.2)); float s=max(dot(d,sunD),0.); c+=glo*(pow(s,6.)*.35+pow(s,60.)*.6); 
  vec2 sd=normalize(sunD.xz); float a=max(dot(normalize(d.xz+1e-5),sd),0.); c+=glo*exp(-abs(d.y)*7.)*pow(a,3.)*.55; return c; }
vec3 world(vec3 d,float lod){ vec3 h=vec3(.52,.44,.34)*(skyC*.55+sunC*.10)+vec3(.60,.36,.17)*artC*.10; return mix(h*(.75+.25*d.y),skyCol(d),smoothstep(.45,.85,d.y)); }
vec3 fogged(vec3 c,vec3 P,vec3 cam){ float D=distance(P,cam); float f=1.-exp(-pow(D*fogD*1.5,2.4)); vec3 d=normalize(P-cam); vec3 k=fogC+glo*.4*pow(max(dot(normalize(vec3(d.x,.02,d.z)),normalize(vec3(sunD.x,.02,sunD.z))),0.),4.); return mix(mix(c,k,f),c,paper); }
/* the light they give to what is near them */
vec3 folk(vec3 P,vec3 n){ float o=0.; for(int i=0;i<12;i++){ if(i>=glN) break; vec3 q=P-gl[i].xyz; q.y-=clamp(q.y,.12,1.62); float d2=dot(q,q); if(d2>40.) continue; o+=gl[i].w*max(dot(n,-q)/sqrt(d2+1e-4)*.55+.45,0.)/(d2*3.2+.22)*smoothstep(40.,16.,d2); } return vec3(1.,.24,.035)*o*.32; }
float eye(vec3 P){ vec3 q=P-vec3(-8.,20.,-14.); return 1.-smoothstep(46.,47.6,length(q-sunD*dot(q,sunD))); }
float shadow(vec3 P,vec3 N){ float ey=eye(P); if(ey<=0.) return 0.; vec4 q=shM*vec4(P+N*shB,1.); vec3 s=q.xyz*.5+.5; if(s.x<.002||s.x>.998||s.y<.002||s.y>.998||s.z>1.) return ey; float r=h21(gl_FragCoord.xy)*6.28,o=0.; s.z-=.00035;
  for(int i=0;i<8;i++){ float a=r+float(i)*2.39996; o+=texture(shT,vec3(s.xy+vec2(cos(a),sin(a))*sqrt((float(i)+.5)/8.)*shR,s.z)); } return o*.125*ey; }
`;

/* the knife: a level cut, a sliding cut (finish one side, frame the other), and the edge of the sheet for what grows on it */
const CLIP=/*glsl*/`uniform float cutY,wipe,who; void knife(vec3 P){ if(who<1.5&&P.y>cutY) discard; if(who<.5&&P.x<wipe) discard; if(who>.5&&who<1.5&&P.x>wipe) discard; if(who>2.5&&(who<3.5&&(P.x<-13.35||P.x>14.55||P.z<-10.35||P.z>11.55))) discard; }`;
/* a piece arrives and leaves */
const ANIM=/*glsl*/`
in vec3 aT; in vec4 aC; uniform float tauV; uniform mat4 mm; out float G;
vec3 place(vec3 p,out float on){ on=1.; G=1.; float k=aC.w; if(k<.5) return p; float g=clamp((tauV-aT.x)/aT.z,0.,1.), h=clamp((tauV-aT.y)/aT.z,0.,1.); G=g; if(g<=0.||h>=1.){ on=0.; return p; }
  float e=1.-pow(1.-g,3.), o=1.+2.4*pow(g-1.,3.)+1.4*pow(g-1.,2.), x=1.-h*h*(3.-2.*h); vec3 c=aC.xyz;
  if(k<1.5){ float s=smoothstep(0.,.45,g)*x; p=c+(p-c)*s; float H=2.6; p.y+=pow(1.-g,2.)*H*(1.-.0*o)+h*h*1.6; }
  else if(k<2.5) p.y=c.y+(p.y-c.y)*e*x;
  else if(k<3.5) p=c+(p-c)*o*x;
  else p.xz=c.xz+(p.xz-c.xz)*e*x;
  return p; }`;
export const VS=ANIM+/*glsl*/`
in vec2 uvL; out vec3 P,N; out vec2 vL; uniform float time,sway; uniform vec3 wo;
void main(){ float on;
#ifdef STILL
 vec3 p=position; on=1.; G=1.;
#else
 vec3 p=place(position,on);
#endif
 p=(mm*vec4(p,1.)).xyz+wo; vec3 nn=mat3(mm)*normal;
#ifdef USE_INSTANCING
 p=(instanceMatrix*vec4(p,1.)).xyz; nn=normalize(mat3(instanceMatrix)*normal);
#endif
 P=p; N=nn; vL=uvL; if(sway>0.){ float k=smoothstep(1.,7.,p.y)*.05+smoothstep(.05,.8,p.y)*.012; P.x+=sin(time*1.1+p.x*.6+p.z*.4)*k; P.z+=cos(time*.9+p.z*.7+p.y)*k; }
  gl_Position=on>.5?projectionMatrix*viewMatrix*vec4(P,1.):vec4(2.,2.,2.,1.); }`;
export const VSD=ANIM+/*glsl*/`uniform mat4 shM; out vec3 Q; void main(){ float on;
#ifdef STILL
 vec3 p=position; on=1.; G=1.;
#else
 vec3 p=place(position,on);
#endif
 Q=(mm*vec4(p,1.)).xyz;
#ifdef USE_INSTANCING
 Q=(instanceMatrix*vec4(Q,1.)).xyz;
#endif
 gl_Position=on>.5?shM*vec4(Q,1.):vec4(2.,2.,2.,1.); }`;
const FSV='precision highp float; in vec3 Q; out vec4 O; '+CLIP+'void main(){ knife(Q); O=vec4(1.); }';
export const FSD='precision highp float; out vec4 O; void main(){ O=vec4(1.); }';
export const LIGHT=/*glsl*/`
/* after sunset the square is lit by the house; further out only by the small lamps along the walk */
float lampF(vec3 P){ return mix(.12,1.,1.-smoothstep(19.,32.,length(P.xz))); }
vec3 free0(vec3 P,vec3 n){ if(inn>.5){ float w0=max(dot(n,sunD),0.); w0=w0>0.?w0*shadow(P,n):0.; return sunC*(w0*.88+.085+.03*n.y)+skyC*(.27+.10*n.y+.26*max(n.z,0.))+artC*vec3(.50,.40,.29)*(.42+.34*n.y); } vec3 k=mix(vec3(.46,.41,.34),vec3(1.),n.y*.5+.5); float w=max(dot(n,sunD),0.); w=w>0.?w*shadow(P,n):0.; return sunC*(w*.9+.07*(1.-n.y*.5))+skyC*k*.62+artC*vec3(.5,.36,.22)*(exp(-P.y*.5)*.35+.03)*lampF(P); }
vec3 free(vec3 P,vec3 n){ return free0(P,n)+folk(P,n); }`;
const FS=COMMON+LIGHT+CLIP+/*glsl*/`
in vec3 P,N; in vec2 vL; in float G; out vec4 O; uniform float tauV; uniform sampler2D lSky,lSky2,lB,lB2,lArt,d1,d2; uniform vec3 alb; uniform float rough,spec,metal,dS,dK,kind,hasL,emis,rooms[5],fin,yard; uniform vec4 dC1,dC2;
#ifdef OFFICE
#define ART 1.
#else
#define ART (room(P)*smoothstep(4.,4.9,tau))
#endif
float room(vec3 p){ int r=p.x<-1.27?(p.z>-3.2?0:1):p.x<3.25?2:p.y<3.82?3:4; return rooms[r]; }
void main(){
  knife(P); vec3 V0=cameraPosition-P; vec3 E=normalize(V0); vec3 n=normalize(N); bool bk=!gl_FrontFacing; if(bk) n=-n;
  vec3 aN=abs(n); vec2 bU=aN.x>aN.y&&aN.x>aN.z?P.zy:aN.y>aN.z?P.xz:P.xy; bU=mod(bU+720.,72.);
  vec2 u=bU*dS; float d=dot(texture(d1,u).rgb,dC1.rgb)+dot(texture(d2,u).rgb,dC2.rgb); float dl=(dot(texture(d1,u*.23+.37).rgb,dC1.rgb)+dot(texture(d2,u*.23+.37).rgb,dC2.rgb)); d=mix(d,dl,.35);
  float far=smoothstep(170.,40.,length(V0)); vec3 A=alb*(1.+(d-.5)*dK*mix(.35,1.,far));
  if(kind>.5&&kind<1.5){ vec2 g=vec2(bU.x/1.2,bU.y/.6); g.x+=.5*mod(floor(g.y),2.); vec2 f=abs(fract(g)-.5); vec2 fw=fwidth(g)*.8; float j=max(smoothstep(.5-.004-fw.x,.5-.002,f.x),smoothstep(.5-.008-fw.y,.5-.004,f.y)); A*=1.+(h21(floor(g))-.5)*.11; A*=1.-j*.30*far; }
  if(kind>1.5&&kind<2.5){ vec2 g=bU/vec2(1.2); vec2 f=abs(fract(g)-.5); vec2 fw=fwidth(g); float j=max(smoothstep(.5-.003-fw.x,.5,f.x),smoothstep(.5-.003-fw.y,.5,f.y)); A*=1.-j*.22*far; }
  if(kind>2.5&&kind<3.5){ vec2 g=bU*vec2(12.,12.); vec2 f=abs(fract(g)-.5); vec2 fw=fwidth(g); float j=max(smoothstep(.46-fw.x,.5,f.x),smoothstep(.46-fw.y,.5,f.y)); A*=1.-j*.35*far; A*=.9+.2*h21(floor(g)); }
  if(kind>3.5&&kind<4.5){ A*=.9+.22*vn(bU*vec2(.7,.35))-.10*smoothstep(.6,.9,vn(bU*vec2(2.6,.5))); float y=fract(bU.y/1.2); A*=1.-.16*smoothstep(.985,1.,y)*step(aN.y,.5); }
#ifdef RAW
  /* the walls go up in bare render; the finish is brushed on, from the left */
  float br=smoothstep(-.5,.5,(tau-1.02)*26.-(P.x+9.)-vn(P.xy*1.6+P.z)*2.5); vec3 raw=vec3(.40,.375,.335)*(1.+(d-.5)*.35)*(.9+.2*vn(bU*vec2(.8,.4))); A=mix(raw,A,br);
#endif
  float ro2=rough, shn=0.;

  vec3 L; float ao=.6;
#ifdef TOWN
  { vec3 s=texture(lB,vL).rgb*1.25, k=texture(lSky,vL).rgb*1.05, a=texture(lArt,vL).rgb*3.; float r0=length(P.xz), ct=1.-(.50*exp(-max(r0-21.2,0.)*.55)+.14*exp(-max(r0-21.2,0.)*.10))*step(P.y,-.5)*step(n.y*-1.,-.5); L=s*sunC*shadow(P,n)*ct+k*skyC*ct+a*artC; ao=clamp(k.g*2.,0.,1.); }
#else
  if(hasL>.5){ vec3 k=mix(texture(lSky,vL).rgb,texture(lSky2,vL).rgb,fin)*1.05, b=mix(texture(lB,vL).rgb,texture(lB2,vL).rgb,fin)*.6*step(1.5,hasL); if(hasL<1.5) b=k*.08; { float op=1.-smoothstep(.10,.95,tauV); k=mix(k,vec3(.60,.57,.53)*(n.y*.28+.72),op*.8); k=max(k,vec3(.13,.115,.10)); if(hasL>1.5) k=mix(k,vec3(.56,.53,.50)*(n.y*.25+.75),openK*.62); } float w=max(dot(n,sunD),0.); w=w>0.?w*shadow(P,n):0.; vec3 a=texture(lArt,vL).rgb*3.*(hasL<1.5?yard:ART); L=sunC*(w*.88+b)+skyC*k+artC*a; ao=clamp(dot(k,vec3(.7))+dot(a,vec3(.5)),0.,1.); }
  else if(kind>8.5){
#ifdef BLOOM
 n=normalize(vec3(n.x*.45,abs(n.y)+.55,n.z*.45)); A*=1.12;
#endif
 float w=dot(n,sunD), sh=shadow(P,vec3(0.)); vec3 k=mix(vec3(.42,.38,.33),vec3(1.),n.y*.5+.5); float tr=pow(max(dot(-E,sunD),0.),3.)*.9; L=sunC*(max(w*.6+.35,0.)*.62*sh+tr*.45*sh)+skyC*k*.62; float up=exp(-P.y*.42)*max(.3-n.y,.0); L+=artC*vec3(.55,.40,.25)*(up*.9+.012)*yard; A*=mix(.62,1.1,smoothstep(-.6,.8,n.y)); }
  else { L=free(P,n);
#ifdef INDOOR
    { vec3 q=P; if(q.x>-8.&&q.x<3.&&q.z<4.&&q.y<7.&&q.z>-7.) L=sunC*(max(dot(n,sunD),0.)*shadow(P,n)*.88+.06)+skyC*(.30+.12*n.y)+artC*(.30+.22*n.y)*rooms[0]; }
#endif
  }
#endif
  #ifdef OFFICE
  if(kind>17.5&&kind<18.5) L+=sunC*.30*max(dot(-n,sunD),0.)+skyC*.35;
#endif
  if(kind<8.5||kind>9.5) L+=folk(P,n);
  vec3 c=A*L*(1.-metal*.6);
  vec3 r=reflect(-E,n); float fr=pow(1.-max(dot(n,E),0.),5.); c+=(A*.6+.3)*shn*pow(1.-max(dot(n,E),0.),3.)*(skyC*.4+artC*.25)*ao;
  if(spec>0.){ vec3 F0=mix(vec3(.04),alb,metal); vec3 F=F0+(max(vec3(1.-rough),F0)-F0)*fr; 

    c+=world(r,1.+rough*6.)*F*spec*ao;

  }
  c+=alb*emis*artC*(2.2+1.2*max(dot(n,E),0.));
  c+=oc*(1.-G)*(1.-G)*.22;
  if(who<1.5&&cutY<11.){ if(bk) c=vec3(.115,.085,.066)*(sunC*.5+skyC*.8)*.9; c+=oc*exp(-max(cutY-P.y,0.)*16.)*(bk?.25:.7); }
  if(who<1.5&&wipe>-20.&&wipe<20.){ if(bk&&who<.5) c=vec3(.115,.085,.066)*(sunC*.5+skyC*.8)*.9; c+=oc*exp(-abs(P.x-wipe)*9.)*1.1; }
  if(sw.w>.001&&who<2.5) c+=oc*(exp(-abs(P.x-sw.x)*5.)*1.2+exp(-max(sw.x-P.x,0.)*.9)*step(P.x,sw.x)*.16)*sw.w;
  if(who<3.5&&scanA>.001){ float q=P.y-scan; c+=oc*(exp(-abs(q)*9.)*1.5+exp(-max(-q,0.)*1.1)*step(q,0.)*.16)*scanA; }
  if(who<3.5&&pulseA>.001){ float q=length(P-pulse.xyz)-pulse.w; c+=oc*(exp(-abs(q)*3.)*.9+exp(-max(-q,0.)*.5)*step(q,0.)*.12)*pulseA; }
  O=vec4(fogged(c,P,cameraPosition),1.);

}`;
const GLASS=COMMON+CLIP+/*glsl*/`in vec3 P,N; in vec2 vL; in float G; out vec4 O; void main(){ knife(P); vec3 E=normalize(cameraPosition-P), n=normalize(N); if(dot(n,E)<0.) n=-n; float fr=.045+.955*pow(1.-max(dot(n,E),0.),5.); vec3 r=reflect(-E,n); r.y=abs(r.y)*.98+.02*r.y; vec3 c=world(normalize(r),0.); c+=oc*(1.-G)*2.; O=vec4(fogged(c,P,cameraPosition),clamp(fr*1.25+.035+(1.-G)*.4,0.,1.)); }`;
const WATER=COMMON+/*glsl*/`in vec3 P; out vec4 O; uniform float amt;
float hgt(vec2 p){ return vn(p*1.3+time*.35)+vn(p*2.9-time*.5)*.5+vn(p*6.1+vec2(time*.8,-time*.3))*.2; }
void main(){ vec3 E=normalize(cameraPosition-P); float e=.05; float h=hgt(P.xz); vec3 n=normalize(vec3((h-hgt(P.xz+vec2(e,0.)))*.055/e*.5,1.,(h-hgt(P.xz+vec2(0.,e)))*.055/e*.5)); float fr=.03+.97*pow(1.-max(dot(n,E),0.),5.); vec3 r=reflect(-E,n); r.y=abs(r.y);
  vec3 body=vec3(.05,.27,.30)*(skyC*.75+sunC*.28)+vec3(.05,.42,.48)*artC*.85; float ca=pow(1.-abs(vn(P.xz*3.+n.xz*9.+time*.4)*2.-1.),6.); body+=ca*(sunC*.05+artC*vec3(.05,.22,.24)); vec3 c=world(r,0.)*fr+body*.8; float sp=pow(max(dot(r,sunD),0.),420.); c+=sunC*sp*4.; O=vec4(c,mix(.72,1.,fr)*amt); }`;

const DOME=COMMON+/*glsl*/`
in vec3 P; out vec4 O; void main(){ vec3 d=normalize(P); vec3 c=skyCol(d); if(d.y<0.) c=mix(fogC+glo*.25*pow(max(dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(sunD.x,0.,sunD.z))),0.),4.),c,smoothstep(-.06,0.,d.y));
  if(stars>0.&&d.y>.02){ vec3 a=d*190.; vec3 i=floor(a); float r=h21(i.xy+i.z*7.13); vec3 f=fract(a)-.5; float s=step(.9965,r)*smoothstep(.35,.0,length(f)); c+=vec3(.9,.95,1.)*s*stars*(.5+.5*sin(time*1.5+r*900.))*smoothstep(.02,.3,d.y)*1.3; }
  O=vec4(mix(c,paperC,paper),1.); }`;
export const M={ /* albedo, rough, spec, metal, detail channel (d1: trav wood lawn · d2: gravel weave plaster), repeats per metre, strength, pattern */
  trav:['#D0C6B5',.7,.35,0,[1,0,0,0,0,0],.42,.16,1],plaster:['#ECE1CF',.9,.12,0,[0,0,0,0,0,1],.35,.16,0],wood:['#83603F',.55,.6,0,[0,1,0,0,0,0],.5,.85,0],bronze:['#3F332A',.42,1.2,.75,[0,0,0,0,0,1],1,.2,0],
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



export async function load(R,scene,tick){ let k=0; const one=x=>{ tick(++k/14); return x; }, an=Math.min(8,R.capabilities.getMaxAnisotropy()), small=Math.min(innerWidth,innerHeight)<600;
  const img=async(n,o={})=>{ const r=await fetch('data/'+n+'.webp'); if(!r.ok) throw new Error(n); const bm=await createImageBitmap(await r.blob(),{imageOrientation:o.flip?'flipY':'none',premultiplyAlpha:'none',colorSpaceConversion:'none'}); const t=new T.Texture(bm); t.flipY=false; t.colorSpace=o.raw?T.NoColorSpace:T.SRGBColorSpace; t.wrapS=t.wrapT=o.rep?T.RepeatWrapping:T.ClampToEdgeWrapping; t.anisotropy=o.an?an:1; t.minFilter=T.LinearMipmapLinearFilter; t.needsUpdate=true; R.initTexture(t); return one(t); };
  const [vil,d1,d2,plan,a,b,s,a2,b2,art,ss,sa]=await Promise.all([fetch('data/villa.json').then(r=>r.json()).then(one),img('d1',{raw:1,rep:1,an:1}),img('d2',{raw:1,rep:1,an:1}),img('plan',{raw:1,an:1}),...['shell_sky','shell_bounce','skel_sky','house_sky','house_bounce','house_art','site_sky','site_art'].map(n=>img(n))]);
  const bin=atob(vil.gz), u8=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u8[i]=bin.charCodeAt(i); const buf=await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); one();
  const black=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1); black.needsUpdate=true; const SS=new T.Scene(), sz=small?2048:4096, srt=new T.WebGLRenderTarget(sz,sz,{depthBuffer:true}); srt.depthTexture=new T.DepthTexture(sz,sz,T.UnsignedIntType); srt.depthTexture.compareFunction=T.LessEqualCompare; srt.depthTexture.minFilter=srt.depthTexture.magFilter=T.LinearFilter; U.shT.value=srt.depthTexture; U.shR.value=2.6/sz;
  const sc=new T.OrthographicCamera(-62,62,56,-56,1,260); sc.position.copy(SUN).multiplyScalar(130); sc.lookAt(0,0,0); sc.updateMatrixWorld(); const wide=z=>{ if(sc.zoom===z) return; sc.zoom=z; sc.updateProjectionMatrix(); U.shM.value.multiplyMatrices(sc.projectionMatrix,sc.matrixWorldInverse); }; sc.zoom=0; wide(1);
  const tauV=v1(-1.4), tauS=v1(-1.4), id=v1(new T.Matrix4()), door=v1(new T.Matrix4()), root=new T.Group(), G={}; scene.add(root); const deps=new Map(), dep=(t,mm,who)=>{ const key=[t===tauS,mm===door,who].join(); if(!deps.has(key)) deps.set(key,new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:VSD,fragmentShader:FSV,uniforms:{...U,tauV:t,mm,who:v1(who)},side:T.DoubleSide})); return deps.get(key); };
  vil.parts.forEach(e=>{ const g=new T.BufferGeometry(), F=(o,n)=>new T.BufferAttribute(new Float32Array(buf,o,e.n*n),n); g.setAttribute('position',F(e.p,3)); g.setAttribute('normal',new T.BufferAttribute(new Int8Array(buf,e.nr,e.n*4),4,true)); g.setAttribute('uvL',new T.BufferAttribute(new Uint16Array(buf,e.lm,e.n*2),2,true)); g.setAttribute('aT',F(e.t,3)); g.setAttribute('aC',F(e.c,4)); g.setIndex(new T.BufferAttribute(new Uint32Array(buf,e.ix,e.i),1));
    const m=M[e.m], glass=e.g==='glass', hs=e.g==='house', sk=e.g==='skel', st=e.g==='site', leaf=e.m==='leaf'||e.m==='palm', who=hs||glass||e.g==='door'?0:sk?1:st?3:2, tv=sk?tauS:tauV, mm=e.g==='door'?door:id, L=hs?[a,a2,b,b2,art,2]:sk?[s,s,black,black,black,1]:st?[ss,ss,black,black,sa,1]:[black,black,black,black,black,0];
    const u={...U,tauV:tv,mm,wo:v1(V(0,0,0)),sway:v1(leaf?1:0),who:v1(who)}; if(!glass) Object.assign(u,{alb:v1(lin(m[0])),rough:v1(m[1]),spec:v1(m[2]),metal:v1(m[3]),dC1:v1(new T.Vector4(...m[4].slice(0,3),0)),dC2:v1(new T.Vector4(...m[4].slice(3),0)),dS:v1(m[5]),dK:v1(m[6]),kind:v1(m[7]),d1:v1(d1),d2:v1(d2),hasL:v1(L[5]),emis:v1(e.m==='lamp'?1:0),lSky:v1(L[0]),lSky2:v1(L[1]),lB:v1(L[2]),lB2:v1(L[3]),lArt:v1(L[4])});
    const D={}; if(hs&&(e.m==='plaster'||e.m==='trav')) D.RAW=1; if(e.g==='door') D.INDOOR=1; const o=new T.Mesh(g,new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:VS,fragmentShader:glass?GLASS:FS,uniforms:u,defines:D,side:T.DoubleSide,transparent:glass,depthWrite:!glass})); o.frustumCulled=false; o.renderOrder=glass?6:0; root.add(o); let q=null; if(!glass&&e.m!=='lamp'&&e.m!=='tile'){ q=new T.Mesh(g,dep(tv,mm,who)); q.frustumCulled=false; SS.add(q); } const key=e.g==='site'&&e.m==='tile'?'pool':sk&&e.m==='block'?'block':e.g; (G[key]=G[key]||[]).push(o,...(q?[q]:[])); });
  const wg=new T.PlaneGeometry(3.6,11).rotateX(-Math.PI/2).translate(-11.2,-.16,-.5), amt=v1(0), water=new T.Mesh(wg,new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:'out vec3 P; void main(){ P=position; gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }',fragmentShader:WATER,uniforms:{...U,amt},transparent:true})); water.renderOrder=3; scene.add(water);
  /* one maker for everything that stands around: the same materials, the same sun */
  const zero=v1(-1), stillD={}, make=(g,name,o={})=>{ const m=M[name], leaf=['leaf','palm','stem','fw','fl','fy'].includes(name), D={STILL:1}; if(o.town) D.TOWN=1; if(/^f[wly]$/.test(name)) D.BLOOM=1; const mat=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:VS,fragmentShader:FS,defines:D,side:leaf?T.DoubleSide:T.FrontSide,uniforms:{...U,tauV:zero,mm:o.mm||id,wo:v1(o.wo||V(0,0,0)),sway:v1(leaf?1:0),who:v1(4),alb:v1(lin(o.c||m[0])),rough:v1(m[1]),spec:v1(m[2]),metal:v1(m[3]),dC1:v1(new T.Vector4(...m[4].slice(0,3),0)),dC2:v1(new T.Vector4(...m[4].slice(3),0)),dS:v1(m[5]),dK:v1(m[6]),kind:v1(o.kind===undefined?m[7]:o.kind),d1:v1(d1),d2:v1(d2),hasL:v1(o.town?1:0),emis:v1(name==='lamp'?1:0),lSky:v1(o.L?o.L[0]:black),lSky2:v1(black),lB:v1(o.L?o.L[1]:black),lB2:v1(black),lArt:v1(o.L?o.L[2]:black)}}); const im=o.at; const x=im?new T.InstancedMesh(g,mat,im.length):new T.Mesh(g,mat); if(im) im.forEach((q,i)=>x.setMatrixAt(i,q)); x.frustumCulled=false; scene.add(x); if(o.cast){ const dm=stillD.m||(stillD.m=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:VSD,fragmentShader:FSV,defines:{STILL:1},uniforms:{...U,tauV:zero,mm:id,who:v1(4)},side:T.DoubleSide})); const near=im&&im.filter(q=>Math.hypot(q.elements[12],q.elements[14])<50); if(im&&!near.length) return x; const y=im?new T.InstancedMesh(g,dm,near.length):new T.Mesh(g,dm); if(im) near.forEach((q,i)=>y.setMatrixAt(i,q)); y.frustumCulled=false; SS.add(y); } return x; };
  const dome=new T.Mesh(new T.IcosahedronGeometry(1,4),new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:'out vec3 P; void main(){ P=position; vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position=q.xyww; }',fragmentShader:DOME,uniforms:U,side:T.BackSide,depthWrite:false})); dome.frustumCulled=false; dome.renderOrder=-10; scene.add(dome);
  return {R,make,img,one,tauV,tauS,door,SS,plan,d1,d2,root,water,amt,wide,show(k,v){ G[k].forEach(o=>o.visible=v); },shadow(){ R.setRenderTarget(srt); R.clear(); R.render(SS,sc); }}; }

/* ---------- the picture: half-float, glow, a frosted margin for the words, neutral tone curve ---------- */
export function Picture(renderer){
  const cam=new T.OrthographicCamera(-1,1,1,-1,0,1), sc=new T.Scene(), q=new T.Mesh(new T.PlaneGeometry(2,2)); q.frustumCulled=false; sc.add(q);
  const vs='out vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', mk=(fs,un)=>new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:vs,fragmentShader:'precision highp float; in vec2 u; out vec4 O;'+fs,uniforms:un,depthTest:false,depthWrite:false});
  const dn=mk('uniform sampler2D t; uniform vec2 px; uniform float th; void main(){ vec3 c=min(texture(t,u).rgb,vec3(12.))*4.; c+=min(texture(t,u+px).rgb,vec3(12.))+min(texture(t,u-px).rgb,vec3(12.))+min(texture(t,u+vec2(px.x,-px.y)).rgb,vec3(12.))+min(texture(t,u+vec2(-px.x,px.y)).rgb,vec3(12.)); c/=8.; if(th>0.){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(th,th*2.2,l); } O=vec4(c,1.); }',{t:v1(null),px:v1(new T.Vector2()),th:v1(0)});
  const up=mk('uniform sampler2D t,b; uniform vec2 px; uniform float k; void main(){ vec3 c=vec3(0.); for(int i=0;i<8;i++){ float a=float(i)*.7854; c+=texture(t,u+vec2(cos(a),sin(a))*px*1.5).rgb; } O=vec4(texture(b,u).rgb*(1.-k)+c/8.*(k>0.?k:1.),1.); }',{t:v1(null),b:v1(null),px:v1(new T.Vector2()),k:v1(0)});
  const fin=mk(/*glsl*/`uniform sampler2D t,g,f; uniform float expo,glow,black,wash,blur,time,side,sideK,port,vig,asp,flash; uniform vec3 tint,washC; uniform float tilt; uniform sampler2D pv; uniform float pk,lin,day,sx;
    vec3 neutral(vec3 c){ float s=.84,d=.15; c=max(c-.016*exp(-c*9.),0.); float p=max(c.r,max(c.g,c.b)); if(p<s) return c; float dd=1.-s; float n=1.-dd*dd/(p+dd-s); c*=n/p; float gg=1.-1./(d*(p-n)+1.); return mix(c,vec3(n),gg); }
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec2 c0=u-.5; float r2=dot(c0,c0); vec3 c=texture(t,u).rgb; vec3 F=texture(f,u).rgb;
      float m=port>.5?(1.-smoothstep(.50,.63,u.y)):smoothstep(.53,.72,u.x+(u.y-.5)*.04+sx); m*=side; float b=max(blur,m*.94); b=max(b,tilt*smoothstep(.24,.56,abs(u.y-.46))); c=mix(c,F,smoothstep(0.,1.,b)); c+=texture(g,u).rgb*glow; c=mix(c,mix(F,tint,mix(.55,.80,day)),m*sideK);
      c*=expo; c*=1.-smoothstep(.12,.75,r2)*vig; c+=flash; c=neutral(max(c,0.)); c=mix(c,washC,wash); if(pk>.001) c=mix(c,texture(pv,u).rgb,pk);
      if(lin>.5){ O=vec4(c,1.); return; } c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c)); { vec3 q=clamp(c,0.,1.); q=mix(q,q*q*(3.-2.*q),.34*day); float l=dot(q,vec3(.2126,.7152,.0722)); q=mix(vec3(l),q,1.+.14*day); c=mix(q,c,m*.9); } c+=(h(gl_FragCoord.xy+fract(time)*61.)-.5)*.013; O=vec4(c*(1.-black),1.); }`,
    {t:v1(null),g:v1(null),f:v1(null),expo:v1(1),glow:v1(.2),black:v1(0),wash:v1(0),blur:v1(0),time:v1(0),side:v1(0),tilt:v1(0),sideK:v1(.5),port:v1(0),vig:v1(.3),asp:v1(1),flash:v1(0),pv:v1(null),pk:v1(0),lin:v1(0),day:v1(0),sx:v1(0),tint:v1(lin('#F3ECE1')),washC:v1(lin('#F3ECE1'))});
  const HF=T.HalfFloatType; let W=0,H=0,rt,B=[],BU=[],FD=[],FU=[],samples=4; const R=(w,h)=>new T.WebGLRenderTarget(Math.max(2,w|0),Math.max(2,h|0),{type:HF,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  function size(){ const s=renderer.getDrawingBufferSize(new T.Vector2()); if(rt&&s.x===W&&s.y===H) return; [rt,...B,...BU,...FD,...FU].forEach(x=>x&&x.dispose()); W=s.x;H=s.y; rt=new T.WebGLRenderTarget(W,H,{type:HF,samples,minFilter:T.LinearFilter,magFilter:T.LinearFilter}); B=[];BU=[];FD=[];FU=[]; for(let k=1;k<=6;k++){ B.push(R(W>>k,H>>k)); if(k<6) BU.push(R(W>>k,H>>k)); } for(let k=1;k<=5;k++){ FD.push(R(W>>k,H>>k)); if(k<5) FU.push(R(W>>k,H>>k)); } }
  const pass=(m,to)=>{ q.material=m; renderer.setRenderTarget(to); renderer.render(sc,cam); };
  const down=(src,dst,th)=>{ dn.uniforms.t.value=src.texture; dn.uniforms.px.value.set(1/src.width,1/src.height); dn.uniforms.th.value=th||0; pass(dn,dst); }, upp=(src,base,dst,k)=>{ up.uniforms.t.value=src.texture; up.uniforms.b.value=base.texture; up.uniforms.px.value.set(1/src.width,1/src.height); up.uniforms.k.value=k; pass(up,dst); };
  let keep=null; const tn=v1(null);
  const o={u:fin.uniforms,th:1.6,snap(){ if(!W) return; if(!keep||keep.width!==W||keep.height!==H){ keep&&keep.dispose(); keep=new T.WebGLRenderTarget(W,H,{type:HF,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter}); } const f=fin.uniforms, k=[f.pk.value,f.pv.value]; f.lin.value=1; f.pk.value=0; f.pv.value=null; pass(fin,keep); f.lin.value=0; f.pv.value=keep.texture; f.pk.value=1; },draw(scene,camera){ size(); renderer.setRenderTarget(rt); renderer.render(scene,camera);
      down(rt,B[0],o.th/fin.uniforms.expo.value); for(let k=1;k<6;k++) down(B[k-1],B[k]); let x=B[5]; for(let k=4;k>=0;k--){ upp(x,B[k],BU[k],0); x=BU[k]; }
      let y=rt; if(fin.uniforms.side.value>.004||fin.uniforms.blur.value>.004||fin.uniforms.tilt.value>.004){ for(let k=0;k<5;k++) down(k?FD[k-1]:rt,FD[k]); y=FD[4]; for(let k=3;k>=1;k--){ upp(y,FD[k],FU[k],.86); y=FU[k]; } }
      const f=fin.uniforms; f.t.value=rt.texture; f.g.value=BU[0].texture; f.f.value=y.texture; f.time.value=performance.now()/1000; f.asp.value=W/H; pass(fin,null); },
    msaa(n){ if(samples!==n){ samples=n; W=0; } }, get samples(){return samples} };
  return o; }
