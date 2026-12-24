/* THE CREW — who is on the plot, where, when, and what they are doing.
   A figure's own space: y up, z forward, x to its left. */
import * as T from 'three';
import {V} from './world.js';
export const lin=h=>{ const c=new T.Color(h); return [c.r,c.g,c.b]; }, sin=Math.sin, cos=Math.cos, PI=Math.PI, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), ease=x=>{x=clamp(x);return x*x*(3-2*x);};
export const C={ink:lin('#22303A'),shirt:lin('#DDD6CA'),vest:lin('#E0702F'),white:lin('#F4F1EA'),skin:lin('#B98A68'),boot:lin('#4B3B30'),wood:lin('#A98A64'),pole:lin('#8F8A84'),dark:lin('#26292B'),robe:lin('#F1EEE8'),green:lin('#6B7E45'),sand:lin('#A98F6C'),bronze:lin('#4A3A2E'),glass:lin('#B9CBD6'),orange:lin('#F36F2B'),brass:lin('#D9A24E'),block:lin('#A79C8C'),blue:lin('#6FA9BE')};
/* what they do: each returns hands, feet, hips, chest, gaze and a tool, from the clock */
const st=(o={})=>({hl:V(.212,.862,.045),hr:V(-.212,.862,.045),fl:V(.11,0,.02),fr:V(-.11,0,-.02),...o});
const wob=(t,a,b=0)=>sin(t*a+b)*.6+sin(t*a*1.73+b*2.1)*.4;
/* weight goes from one leg to the other, the chest breathes, the eyes wander */
const live=(p,t,k=1)=>{ const w=wob(t,.42), b=sin(t*1.45); p.sx=(p.sx||0)+.022*w*k; p.roll=(p.roll||0)+.020*w*k; p.hip=(p.hip||.915)-.004*Math.abs(w); p.lean=(p.lean||0)+.010*b*k; p.cyaw=(p.cyaw||0)+.05*wob(t,.31,2)*k; p.look=(p.look||0)+.22*wob(t,.27,1)*k; p.nod=(p.nod||0)+.03*wob(t,.6,3)*k; if(k){ p.hl.y+=.004*b; p.hr.y+=.004*b; } return p; };
/* where a hand points (a) and what its palm faces (n), by the figure's own axes; m turns it to the other hand */
const HANG={}, ho=(l,r)=>({wl:l?1:0,wr:r?1:0,al:l&&V(-l[0],l[1],l[2]),nl:l&&V(-l[3],l[4],l[5]),gl:l?l[6]:.3,ar:r&&V(r[0],r[1],r[2]),nr:r&&V(r[3],r[4],r[5]),gr:r?r[6]:.3});
/* both written for the right hand: +x is inward */
const IN=[.86,-.40,.10,0,.05,-1,.34], IN2=[.88,-.34,.05,0,.05,-1,.30], BACK=[.80,-.58,-.05,0,-.1,-1,.40], DOWN=[.42,-.04,.90,0,-1,0,.16], OPEN=[.10,.02,1,.40,.90,0,.16], TALK=[.16,.10,1,.62,.72,-.1,.26];
const clasp=()=>({hl:V(.092,1.012,.176),hr:V(-.086,1.022,.206),...ho(IN,IN2)}), behind=()=>({hl:V(.088,.955,-.158),hr:V(-.080,.950,-.182),lean:-.015,...ho(BACK,BACK)});
const SIT=o=>st({hip:.505,sz:-.03,lean:.03,fl:V(.105,0,.44),fr:V(-.10,0,.40),...o});
export const ACT={
  idle:(t,p={})=>live(st(p.v===1?clasp():p.v===2?behind():{hl:V(.225,.862,.040),hr:V(-.232,.866,.050)}),t),
  walk:(t,p)=>{ const C=(p.step||1.24), f=((p.d===undefined?t*1.1:p.d)/C)%1, a=C*.31, foot=(f,q)=>{ f=((f%1)+1)%1; let z,y=0,k=0; if(f<.62){ z=a*(1-2*f/.62); k=f<.09?-.30*(1-f/.09):f>.40?.72*Math.pow((f-.40)/.22,1.4):0; } else { const u=(f-.62)/.38, e=ease(u); z=-a+2*a*e; y=.075*sin(u*PI)*(1-.25*u); k=u<.45?.72*(1-u/.45):-.30*ease((u-.45)/.55); } return [V(q*.085,y,z),k]; }; const [fl,pl]=foot(f,1),[fr,pr]=foot(f+.5,-1), w=2*PI*f, s=cos(w), am=p.arms===undefined?1:p.arms;
    return {hip:.892+.016*cos(2*w+PI*.75),sx:.020*sin(w),roll:.030*sin(w),yaw:-.10*s,cyaw:.11*s*am,lean:.045,nod:-.02+.012*cos(2*w),fl,fr,pl,pr,hl:V(.245,.895+.035*Math.max(0,-s),.05-.225*s*am),hr:V(-.245,.895+.035*Math.max(0,s),.05+.225*s*am)}; },
  tablet:(t)=>live(st({gl:.62,gr:.35,hl:V(.12,1.095,.29),hr:V(-.055+.045*sin(t*2.1),1.125+.028*sin(t*3.3),.305+.012*sin(t*6.6)),lean:.03,look:.0,nod:.24*(1-ease((sin(t*.45)-.35)*3)),tool:a=>{ a.box(V(.015,1.150,.375),[.265,.185,.012],-1.05,0,C.dark); a.box(V(.015,1.154,.3695),[.243,.163,.006],-1.05,0,C.glass); }}),t,.7),
  /* an open palm over something on the table */
  show:(t)=>{ const e=.5+.5*sin(t*.7), k=.5+.5*sin(t*.43+1); return live(st({hr:V(-.21+.15*e,1.075+.035*k,.36+.06*k),lean:.09,nod:.10-.06*k,cyaw:.08*e,...ho(IN,[.10+.30*e,.02+.10*k,1,.45,.88,0,.12+.10*k]),hl:V(.095,1.005,.172)}),t,.6); },
  point:(t)=>{ const e=ease(.5+.9*sin(t*.8)); return live(st({hr:V(-.24-.20*e,.88+.60*e,.07+.40*e),look:-.32*e,cyaw:-.18*e,lean:-.02*e}),t,.6); },
  talk:(t)=>{ const e=ease(.55+.8*sin(t*.55)), q=sin(t*1.9)*e, r2=sin(t*1.45+1)*e; return live(st({...ho(TALK,TALK),wl:.35+.65*e,wr:.35+.65*e,hl:V(.215-.04*e,.90+.18*e+.025*r2,.08+.17*e),hr:V(-.215+.03*e,.90+.23*e+.035*q,.08+.20*e+.02*r2),nod:.05*sin(t*1.9)*e,lean:.02*e}),t); },
  listen:(t)=>live(st({...clasp(),nod:.09*Math.max(0,sin(t*1.25))*ease(sin(t*.5)+.4),tilt:.05}),t,.7),
  /* a welcome in the manner of the place: hand to the heart, then an open palm to the door */
  greet:(t)=>{ const c=(t*.21)%1, h=ease(c/.14)*(1-ease((c-.34)/.14)), g=ease((c-.44)/.14)*(1-ease((c-.84)/.14)), m=h+g>.01?g/(h+g):0; return live(st({hr:V(-.235+.150*h-.20*g,.875+.330*h+.24*g,.05+.140*h+.27*g),wr:clamp((h+g)*1.2),ar:V(.80-1.5*m,.50-.42*m,-.02+.72*m),nr:V(.05+.25*m,.0+.9*m,-1+1.1*m),gr:.22-.08*m,lean:.13*h+.03*g,nod:.12*h,look:-.22*g,cyaw:-.20*g}),t,.5); },
  sign:(t)=>{ const c=(t*.33)%1, w=c<.62?1:1-ease((c-.62)/.1)*(1-ease((c-.9)/.1)); return live(st({hl:V(.17,1.03,.27),hr:V(-.05+.05*sin(t*7)*w,1.085+.012*sin(t*11)*w,.39+.018*sin(t*9)*w),lean:.16,nod:.26,tool:f=>f(V(-.05+.05*sin(t*7)*w,1.075,.415),V(-.075+.05*sin(t*7)*w,1.20,.40),.007,.007,C.dark)}),t,.4); },
  offer:(t)=>live(st({hl:V(.150,1.050,.33),hr:V(-.150,1.050,.33),...ho([.12,.02,1,.25,.95,0,.30],[.12,.02,1,.25,.95,0,.30]),lean:.05,nod:.10,tool:a=>{ a.box(V(0,1.085,.455),[.235,.020,.315],.0,0,C.white); a.box(V(0,1.098,.44),[.15,.004,.03],.0,0,C.orange); }}),t,.6),
  coffee:(t)=>{ const c=(t*.24)%1, p=ease((c-.1)/.15)*(1-ease((c-.6)/.15)); return live(st({hl:V(.16,1.08,.34),hr:V(-.15,1.12+.14*p,.30),lean:.07,nod:.12,tool:a=>{ const y=1.15+.14*p; a(V(-.15,y,.37),V(-.15,y+.13,.36),.062,.030,C.brass); a(V(-.15,y+.13,.36),V(-.15,y+.20,.355),.034,.008,C.brass); a(V(-.12,y+.08,.40),V(-.02,y+.13-.10*p,.46),.013,.008,C.brass); a(V(.16,1.115,.38),V(.16,1.155,.38),.022,.030,C.white); if(p>.7) a(V(-.02,y+.03,.46),V(.14,1.16,.39),.005,.005,C.boot); }}),t,.5); },
  paint:(t)=>{ const y=1.32+.36*sin(t*1.7), x=.16*sin(t*.5); return st({hl:V(.12+x,y-.18,.34),hr:V(-.10+x,y-.40,.27),lean:.02-.05*sin(t*1.7),sx:x*.3,nod:-.22*sin(t*1.7),tool:a=>{ a(V(-.10+x,y-.45,.25),V(.02+x,y+.18,.55),.012,.012,C.wood); a(V(-.12+x,y+.22,.60),V(.16+x,y+.22,.60),.05,.05,C.white,.3); }}); },
  trowel:(t)=>{ const a=t*1.5, x=.26*sin(a), y=1.32+.15*cos(a); return st({hl:V(.22,1.06,.29),hr:V(-.12+x,y,.43),sx:.03*sin(a),cyaw:.16*sin(a),look:-.12*sin(a),tool:f=>{ f(V(-.12+x-.07,y,.50),V(-.12+x+.07,y,.50),.04,.04,C.pole,.4); f(V(.15,1.09,.37),V(.29,1.09,.37),.10,.10,C.wood,.2); }}); },
  lay:(t)=>{ const c=(t*.36)%1, up=c<.5?ease(c*2.4):1-ease((c-.5)*2.4), y=.52+.66*up; return st({hip:.905-.16*(1-up),sz:-.10*(1-up),lean:.62*(1-up)+.06,nod:.18*(1-up),hl:V(.15,y,.40),hr:V(-.15,y,.40),fl:V(.14,0,.10),fr:V(-.14,0,-.10),tool:f=>{ if(c<.72){ f(V(.10,y,.44),V(-.10,y,.44),.085,.085,C.block,.9); f(V(.10,y+.07,.44),V(-.10,y+.07,.44),.075,.075,C.block,.9); } }}); },
  shovel:(t)=>{ const c=(t*.48)%1, dig=c<.45?ease(c/.45):0, th=c>=.45?ease((c-.45)/.3)*(1-ease((c-.8)/.2)):0; const h=V(.12,.98-.22*dig+.10*th,.22), e=V(-.16-.22*th,.66-.24*dig+.42*th,.44), tip=e.clone().sub(h).normalize().multiplyScalar(.62).add(e); return st({lean:.26+.24*dig-.14*th,hip:.86-.05*dig,cyaw:-.35*th,hl:h,hr:e,fl:V(.15,0,.18),fr:V(-.14,0,-.20),nod:.12,tool:f=>{ f(h.clone().add(h.clone().sub(e).normalize().multiplyScalar(.12)),tip,.016,.016,C.wood); f(tip,tip.clone().add(tip.clone().sub(e).normalize().multiplyScalar(.16)),.10,.07,C.pole,.4); if(th>.05&&c<.8) f(tip.clone().add(V(0,.07,0)),tip.clone().add(V(0,.08,.04)),.09,.08,C.sand,.7); }}); },
  barrow:(t,p)=>{ const w=ACT.walk(t,{...p,arms:0}); w.lean=.17; w.hl=V(.25,.86,.17); w.hr=V(-.25,.86,.17); w.tool=f=>{ for(const s of[1,-1]){ f(V(s*.25,.84,.10),V(s*.20,.38,.80),.018,.018,C.pole); f(V(s*.20,.36,.80),V(s*.05,.20,1.36),.018,.018,C.pole); f(V(s*.22,.42,.62),V(s*.24,.10,.52),.016,.016,C.pole); } f(V(0,.46,.66),V(0,.50,1.06),.27,.30,C.vest,.75); f(V(0,.66,.72),V(0,.68,1.0),.22,.23,C.sand,.8); f(V(.035,.19,1.40),V(-.035,.19,1.40),.19,.19,C.dark,.2); }; return w; },
  kneel:(t)=>{ const k=Math.abs(sin(t*3.6)), on=(t%5)<3.2?1:0, y=.34+.15*k*on; return st({hip:.50,sz:-.06,lean:.58,nod:.16,hl:V(.20,.17,.50),hr:V(-.14,y,.46),fl:V(.15,0,.26),fr:V(-.15,.0,-.34),pr:.95,look:-.08,tool:f=>{ f(V(-.14,y,.48),V(-.10,y+.02,.70),.014,.014,C.wood); f(V(-.10,y-.06,.70),V(-.10,y+.08,.70),.035,.035,C.dark,.6); }}); },
  weld:(t)=>st({hip:.52,sz:-.05,lean:.52,nod:.2,hl:V(.18,.62,.40),hr:V(-.06,.36,.56),fl:V(.16,0,.26),fr:V(-.16,0,-.32),pr:.95,tool:f=>{ f(V(-.06,.38,.58),V(-.02,.14,.72),.014,.010,C.dark); }}),
  hammer:(t)=>{ const c=(t*1.25)%1, k=c<.6?ease(c/.6):1-ease((c-.6)/.18), y=1.16+.32*k; return st({lean:.05-.04*k,hl:V(.16,1.20,.40),hr:V(-.16,y,.35-.12*k),croll:.03*k,tool:f=>{ const h=V(-.16,y,.38-.12*k), e=h.clone().add(V(.0,.14*k+.04,.24-.16*k)); f(h,e,.014,.014,C.wood); f(e.clone().add(V(0,-.05,.0)),e.clone().add(V(0,.06,.0)),.03,.03,C.dark,.6); }}); },
  up:(t)=>{ const y=1.72+.03*sin(t*1.3); return st({hl:V(.26,y,.18),hr:V(-.26,y+.03*sin(t*2.2),.20),lean:-.04,nod:-.35,look:.2*sin(t)}); },
  signal:(t)=>{ const e=.5+.5*sin(t*2.2); return live(st({hl:V(.34,1.42+.25*e,.22),hr:V(-.30,1.60-.25*e,.24),nod:-.18}),t,.5); },
  guide:(t)=>live(st({lean:.12,hl:V(.24,1.34+.05*sin(t*1.1),.36),hr:V(-.24,1.34+.05*sin(t*1.1+.5),.36),nod:-.12}),t,.4),
  glass:(t)=>{ const y=1.33+.05*sin(t*.9); return live(st({hl:V(.26,y,.40),hr:V(-.26,y+.10,.40),lean:.05,tool:f=>{ for(const s of[1,-1]) f(V(s*.26,y+(s<0?.10:0),.45),V(s*.26,y+(s<0?.10:0),.47),.07,.07,C.dark,.3); }}),t,.4); },
  water:(t)=>live(st({hl:V(.235,.89,.08),hr:V(-.16,.98,.38),lean:.10,nod:.22,tool:f=>{ f(V(-.16,.90,.44),V(-.16,.72,.44),.10,.11,C.vest,.4); f(V(-.16,.78,.52),V(-.16,.96,.80),.018,.018,C.vest); for(let k=0;k<7;k++){ const q=(t*1.6+k/7)%1; f(V(-.16+.05*sin(k*9),.95-1.0*q*q,.84+.20*q),V(-.16+.05*sin(k*9),.93-1.0*q*q,.845+.20*q),.011,.008,C.blue); } }}),t,.5),
  give:(t,p)=>{ const e=ease(p.k||0), q=p.tip||V(-.085,1.02,.46); return live(st({hr:V(-.232+(q.x+.232)*e,.866+(q.y-.866)*e,.050+(q.z-.050)*e),wr:e,ar:p.dir||V(.05,.05,1),nr:V(1,-.10,-.05),gr:.30+.16*e,tr:.42+.1*e,hl:V(.225,.862,.040),lean:.085*e,cyaw:.16*e,nod:.05*e}),t,.6*(1-e*.7)); },
  phone:(t)=>live(st({hl:V(.235,.88,.05),hr:V(-.055,1.16,.285),look:-.02,nod:.26*(1-ease((sin(t*.4)-.5)*3)),lean:.03,tool:f=>{ f.box(V(-.030,1.235,.330),[.078,.155,.010],-.42,0,C.dark); f.box(V(-.030,1.237,.3235),[.070,.142,.004],-.42,0,C.glass); }}),t,.6),
  meter:(t)=>live(st({lean:.12,nod:.12,hl:V(.18,.98,.42),hr:V(-.16+.04*sin(t*3),1.0+.04*cos(t*2.4),.44)}),t,.4),
  rung:(t)=>{ const y=1.55+.10*sin(t*2.6); return st({hl:V(.20,1.35,.38),hr:V(-.16+.10*sin(t*2.6),y,.46),fl:V(.10,.0,.10),fr:V(-.10,.28,.18),nod:-.16,sx:.02*sin(t*2.6),tool:f=>f(V(-.22+.10*sin(t*2.6),y,.52),V(-.10+.10*sin(t*2.6),y,.52),.035,.035,C.white,.5)}); },
  bag:(t)=>live(st({hr:V(-.24,.875,.12),hl:V(.16,1.02,.24),tool:a=>{ a.box(V(-.235,.50,.10),[.125,.34,.27],0,0,C.white); a.box(V(-.235,.53,.10),[.128,.075,.075],0,0,C.orange); for(const z of[.03,.17]){ a(V(-.235,.67,z),V(-.235,.79,.10+(z-.10)*.35),.007,.007,C.orange); } }}),t,.7),
  box:(t,p)=>{ const w=ACT.walk(t,{...p,arms:.4}); w.hr=V(-.27,.875,.06); w.tool=a=>{ a.box(V(-.265,.62,.06),[.19,.20,.36],0,0,C.vest); a.box(V(-.265,.725,.06),[.195,.03,.365],0,0,C.dark); a(V(-.265,.80,.0),V(-.265,.80,.12),.012,.012,C.dark); }; return w; },
  /* at the table */
  sit:(t,p={})=>live(SIT({hl:V(.145,.818,.345),hr:V(-.135,.818,.360),...ho(DOWN,DOWN),look:p.look||0,nod:p.nod||0}),t,.45),
  sitTalk:(t,p={})=>{ const e=ease(.55+.8*sin(t*.8)), q=sin(t*2.1)*e; return live(SIT({hl:V(.150,.818,.350),hr:V(-.170+.03*q,.825+.16*e+.03*q,.375+.04*e),...ho(DOWN,DOWN),ar:V(.42-.25*e,-.04+.14*e,.9),nr:V(.62*e,-1+1.72*e,0),nod:.05*sin(t*2)*e,look:p.look||0,lean:.05+.03*e}),t,.45); },
  sitSlide:(t,p={})=>{ const e=ease(p.k||0); return live(SIT({hl:V(.150,.818,.340),hr:V(-.13-.16*e,.815,.33+.13*e),...ho(DOWN,[-.10,-.05,1,0,-1,0,.10]),lean:.08+.16*e,nod:.12,look:-.35*e}),t,.3); },
  sitSign:(t,p={})=>{ const q=p.tip||V(-.05,.782,.42), w=p.w===undefined?1:p.w, u=.07*(1-w), fix=p.fix||V(-.075,.055,-.115); return live(SIT({hl:V(.165,.812,.375),hr:V(q.x+fix.x,q.y+fix.y+u,q.z+fix.z),wl:1,al:V(-.55,-.06,.85),nl:V(0,-1,0),gl:.10,wr:1,ar:V(.52,-.20,.83),nr:V(.72,-.66,-.30),gr:.60,ir:.40,tr:.78,lean:.20,nod:.10,pen:V(q.x,q.y+u,q.z),tool:f=>{ const a=V(q.x,q.y+u,q.z), d=(p.pin?p.pin.clone().sub(a):V(-.055,.131,-.045)).normalize(), b=a.clone().addScaledVector(d,.142); f(a,a.clone().addScaledVector(d,.014),.0009,.0034,C.brass); f(a.clone().addScaledVector(d,.014),a.clone().addScaledVector(d,.082),.0044,.0050,C.dark); f(a.clone().addScaledVector(d,.082),a.clone().addScaledVector(d,.086),.0054,.0054,C.brass); f(a.clone().addScaledVector(d,.086),b,.0050,.0042,C.dark); }}),t,.12); },
  wave:(t)=>{ const e=sin(t*5); return live(st({hr:V(-.33-.06*e,1.50,.16),wr:1,ar:V(-.12-.25*e,1,.05),nr:V(0,0,1),gr:.08,croll:.04,look:.1,nod:-.08}),t,.6); }};
/* the feet and the rest, half way between two things to do */
const NUMS=['hip','sx','sz','roll','yaw','lean','cyaw','croll','look','nod','tilt','pl','pr','wl','wr','gl','gr','il','ir','tl','tr','ew','lid'], DEF={hip:.915,gl:.30,gr:.30,il:.25,ir:.25,tl:.41,tr:.41}, VECS=['hl','hr','fl','fr'];
export const blend=(a,b,e)=>{ const o={tool:e>.5?b.tool:a.tool}; for(const n of NUMS){ const x=a[n]===undefined?(DEF[n]||0):a[n], y=b[n]===undefined?(DEF[n]||0):b[n]; o[n]=x+(y-x)*e; } for(const n of VECS) o[n]=a[n].clone().lerp(b[n],e); for(const n of ['al','nl','ar','nr','eye']){ const x=a[n]||b[n], y=b[n]||a[n]; if(x) o[n]=x.clone().lerp(y,e); } return o; };

/* paths: there and back, or one way with an end */
const loop0=(P,v)=>t=>{ const S=[0]; for(let i=1;i<P.length;i++) S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])); const L=S[S.length-1], q=(t*v)%(2*L), bk=q>L, s=bk?2*L-q:q; let i=1; while(i<S.length-1&&s>S[i]) i++; const k=(s-S[i-1])/(S[i]-S[i-1]), a=P[i-1],b=P[i], dx=(b[0]-a[0])*(bk?-1:1), dz=(b[1]-a[1])*(bk?-1:1); return {x:a[0]+(b[0]-a[0])*k,z:a[1]+(b[1]-a[1])*k,r:Math.atan2(dx,dz),d:t*v}; };
const loop=(P,v,W=2.6)=>{ let L=0; for(let i=1;i<P.length;i++) L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]); const f=loop0(P,1), D=L/v+W; return t=>{ const n=Math.floor(t/D), q=t-n*D, u=Math.min(L,q*v), s=n*L+u, o=f(Math.min(s,n*L+L*.9999)); return {...o,d:s,stop:q*v>=L}; }; };
const once=(P,v)=>{ const S=[0]; for(let i=1;i<P.length;i++) S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])); const L=S[S.length-1]; return t=>{ const s=Math.min(L,Math.max(0,t)*v); let i=1; while(i<S.length-1&&s>S[i]) i++; const k=(s-S[i-1])/(S[i]-S[i-1]), a=P[i-1],b=P[i]; return {x:a[0]+(b[0]-a[0])*k,z:a[1]+(b[1]-a[1])*k,r:Math.atan2(b[0]-a[0],b[1]-a[1]),d:s,stop:s>=L}; }; };
ACT.bagt=(t)=>{ const o=ACT.idle(t,{v:0}); o.hr=V(-.265,.862,.045); o.tool=a=>{ a.box(V(-.265,.60,.05),[.19,.20,.36],0,0,C.vest); a.box(V(-.265,.705,.05),[.195,.03,.365],0,0,C.dark); a(V(-.265,.78,-.01),V(-.265,.78,.11),.012,.012,C.dark); }; return o; };
ACT.carry=(t,p)=>{ const w=ACT.walk(t,p); w.hl=V(.24,1.0,.33); w.hr=V(-.24,1.0,.33); return w; };
/* from, to: the stretch of tau in which they are on site · x y z r · act · hat/kind · path */
export const CREW=[
  /* the frame */
  {a:-.70,b:.12,x:4.4,y:1.92,z:2.15,r:PI,act:'lay'},{a:-.66,b:.10,x:7.7,y:1.92,z:2.15,r:PI,act:'lay',hat:'o'},{a:-.97,b:.22,act:'barrow',path:loop([[-3.0,11.4],[1.2,9.6],[4.2,8.0]],.95)},{a:-.99,b:.30,x:-7.9,y:0,z:7.0,r:.55,act:'shovel',hat:'o'},
  {a:-.95,b:.30,x:4.6,y:0,z:10.6,r:2.5,act:'tablet',eng:1},{a:-.93,b:.28,x:5.7,y:0,z:10.4,r:-2.5,act:'point',hat:'o'},{a:-.28,b:.20,x:-3.0,y:7.75,z:2.6,r:.2,act:'guide'},{a:-.26,b:.22,x:-6.4,y:7.75,z:1.2,r:1.2,act:'signal',hat:'o'},{a:-.45,b:.12,x:1.6,y:3.95,z:1.6,r:.4,act:'weld',weld:1},
  /* the finish */
  {a:.36,b:1.90,x:-7.7,y:6.17,z:5.62,r:PI,act:'paint'},{a:.40,b:1.12,x:.3,y:4.12,z:5.98,r:PI,act:'trowel'},{a:.42,b:1.10,x:2.6,y:2.07,z:5.98,r:PI,act:'trowel',hat:'o'},{a:.50,b:1.05,x:5.2,y:7.80,z:-2.2,r:.3,act:'up'},{a:.52,b:1.55,x:8.9,y:7.80,z:-1.0,r:-.6,act:'hammer',hat:'o'},{a:.46,b:1.5,x:5.0,y:0,z:8.8,r:-.4,act:'tablet',eng:1},{a:.44,b:1.10,pane:1,path:loop([[-9.8,8.6],[-2.6,8.2]],.55)},{a:.62,b:1.34,x:1.1,y:0,z:14.1,r:PI,act:'kneel'},
  /* the way in */
  {a:1.16,b:1.98,x:1.1,y:.08,z:7.6,r:0,act:'kneel',hat:'o'},{a:1.25,b:2.05,x:4.6,y:0,z:4.9,r:-1.3,act:'kneel'},
  /* scope: whoever belongs at each gate */
  {ev:1,w:(s,k)=>s===2&&k===1,x:.45,y:.09,z:14.3,r:1.35,act:'tablet'},{ev:1,w:(s,k)=>s===2&&k===3,x:-.1,y:.09,z:9.3,r:2.6,act:'tablet'},
  /* the garden */
  {a:2.05,b:3.2,w:s=>s===3,x:5.9,y:.05,z:9.9,r:1.9,act:'shovel',hat:'o'},{a:2.10,b:3.6,w:s=>s===3,x:-6.6,y:.05,z:8.0,r:2.7,act:'water'},{a:2.12,b:3.15,w:s=>s===3,x:10.7,y:.05,z:12.2,r:.7,act:'shovel'},
  /* from the day the contract is signed: glass and timber */
  {a:3.02,b:4.12,x:-5.7,y:.15,z:4.62,r:PI,act:'glass'},{a:3.04,b:4.10,x:-3.4,y:.15,z:4.62,r:PI,act:'glass',hat:'o'},{a:3.06,b:4.1,x:6.0,y:.06,z:1.95,r:PI,act:'hammer'},
  /* the inspection, and the remarks dealt with */
  {ev:1,w:(s,k)=>s===3&&k===3,y:.05,x:-5.1,z:8.1,r:2.75,act:'point'},
  {a:5.14,b:6.18,x:-7.8,y:4.12,z:5.72,r:PI,act:'paint',hat:'o'},{a:5.16,b:6.16,x:6.4,y:1.45,z:2.36,r:PI,act:'rung',hat:'o'},{a:5.18,b:6.16,x:8.3,y:2.32,z:4.78,r:PI,act:'rung',hat:'o'},{a:5.2,b:6.3,w:(s,k)=>s===3&&k===4,x:4.2,y:.06,z:8.4,r:2.5,act:'tablet'},
  /* meters: at the handover, and when the services arrive */
  {ev:1,w:(s,k)=>s===7&&(k===3||k===5||k===0),x:4.65,y:.02,z:17.75,r:PI,act:'meter',hat:'o'},{ev:1,w:(s,k)=>s===7&&(k===3||k===0),x:6.3,y:.02,z:18.5,r:-2.5,act:'tablet'},
  /* the family */
  {ev:1,w:(s,k)=>s===3&&(k===6),kind:'woman',x:-.55,y:.05,z:11.0,r:2.75,act:'idle'},{ev:1,w:(s,k)=>s===3&&k===6,kind:'boy',x:-.05,y:.09,z:10.5,r:2.9,act:'wave'},
  {ev:1,w:s=>s===9,kind:'woman',x:-1.9,y:.05,z:8.3,r:-1.2,act:'talk'},{ev:1,w:s=>s===9,kind:'client',x:-3.0,y:.05,z:8.6,r:1.3,act:'listen'},{ev:1,w:s=>s===9,kind:'boy',path:loop([[-5.6,9.2],[-3.9,10.6],[-1.4,10.2]],1.5,1.2)},
  /* the neighbourhood meets in the garden */
  ...[['woman',-3.35,10.5,-1.25,'talk'],['staff',-4.1,9.05,.35,'coffee'],['client',-1.75,12.7,-.95,'talk'],['client',-2.95,13.45,1.6,'listen'],['client',-2.0,14.3,-2.75,'idle'],['woman',4.35,11.5,1.35,'listen'],['woman',5.45,11.9,-1.75,'talk'],['client',4.7,12.9,2.7,'idle']].map(([kind,x,z,r,act])=>({ev:1,w:(s,k)=>(s===3&&k===7)||(s===2&&k===6)||(s===8&&k===7),kind,x,y:.06,z,r,act})),
  {ev:1,w:(s,k)=>(s===3&&k===7)||(s===8&&k===7),kind:'boy',path:loop([[-6.8,12.2],[-4.4,12.0],[-3.6,14.2],[-6.2,14.6]],1.9,.7)},{ev:1,w:(s,k)=>s===3&&k===7,kind:'boy',sc:.58,path:loop([[-5.9,13.0],[-3.9,12.6],[-4.6,14.8]],1.7,.9)},
  /* a request is followed to the door */
  {ev:1,w:(s,k)=>s===3&&k===9,hat:'o',act:'box',path:once([[1.1,21],[1.9,14.6],[1.95,6.2]],1.35),then:'idle',end:PI},
  /* the announcement reaches every phone */
  {ev:1,w:(s,k)=>s===7&&k===2,kind:'woman',x:-1.5,y:.05,z:13.3,r:.9,act:'phone'},{ev:1,w:(s,k)=>s===7&&k===2,kind:'client',x:2.6,y:.05,z:12.2,r:-.2,act:'phone'},
  {ev:1,w:(s,k)=>s===7&&k===1,x:-2.6,y:.05,z:11.2,r:2.5,act:'tablet'},{ev:1,w:(s,k)=>s===7&&k===1,kind:'staff',x:-1.5,y:.05,z:11.55,r:-2.5,act:'listen'},{ev:1,w:(s,k)=>s===7&&k===1,hat:'o',x:-3.8,y:.05,z:10.6,r:2.9,act:'point'},
  {ev:1,w:(s,k)=>s===4&&k===2,x:-6.7,y:.05,z:12.3,r:.35,act:'phone'},{ev:1,w:(s,k)=>s===4&&k===2,hat:'o',x:-5.6,y:.05,z:12.9,r:-.5,act:'bagt'},{ev:1,w:(s,k)=>s===4&&k===2,hat:'o',x:-7.1,y:.05,z:13.4,r:.9,act:'listen'},
  /* results: the team, the welcome, the handover crew */
  ...[['staff',-5.2,13.2,1.0,'talk'],['staff',-4.0,13.0,-1.1,'listen'],['woman',-4.7,12.0,.3,'idle']].map(([kind,x,z,r,act])=>({ev:1,w:(s,k)=>s===5&&k===1,kind,x,y:.05,z,r,act})),
  {ev:1,w:(s,k)=>s===5&&k===3,x:2.75,y:.09,z:7.3,r:-1.3,act:'tablet'},{ev:1,w:(s,k)=>s===5&&k===2,kind:'woman',x:-.35,y:.09,z:9.6,r:1.35,act:'listen'},
  /* two sides name their coordinators */
  {ev:1,w:(s,k)=>s===8&&k===2,x:-.55,y:.05,z:13.1,r:1.3,act:'talk'},{ev:1,w:(s,k)=>s===8&&k===2,kind:'staff',x:.35-.9+1.15,y:.05,z:12.75,r:-1.6,act:'listen'},
  /* governance: the rules are kept */
  {ev:1,w:(s,k)=>s===4&&k<2,x:-.2,y:.05,z:10.4,r:2.5,act:'tablet'},
  /* the department and the four groups around it */
  ...[[1.1,10.3,[['staff',.62,.25,-.9,'talk'],['woman',0,-.65,.1,'listen']]],[-7.6,9.2,[['eng',-.6,.2,1.3,'tablet'],['eng',.6,.3,-.9,'talk'],['o',0,-.7,.2,'idle']]],[-4.6,13.8,[['staff',-.6,.1,1.2,'talk'],['staff',.6,.2,-1.1,'listen'],['woman',0,-.7,.3,'idle']]],[6.4,13.8,[['staff',-.6,.2,1.1,'tablet'],['staff',.6,.1,-1.2,'talk'],['staff',0,-.7,.1,'listen']]],[8.8,9.0,[['client',-.6,.2,1.1,'talk'],['eng',.6,.2,-1.3,'listen'],['o',0,-.7,-.3,'idle']]]].flatMap(([X,Z,l])=>l.map(([q,x,z,r,act])=>({ev:1,w:s=>s===6,kind:['eng','o'].includes(q)?undefined:q,hat:q==='o'?'o':0,x:X+x,y:X===1.1?.09:.05,z:Z+z,r,act})))];

/* the owner, and the one who looks after him: they walk through the whole story */
const GZ=[14.6,12.5,10.4,8.3,6.2], TZ=j=>15.4-j*1.62, P2=(c,s)=>({c,s}), at=(x,z,r,act,o={})=>({x,z,r,act,...o});
const face=(x,z,X,Z)=>Math.atan2(X-x,Z-z);
const PLAN={'4/2':P2(null,at(2.0,9.4,-.4,'tablet'))};
const HEROES=[{id:'owner',kind:'client',plan:(s,k)=>(PLAN[s+'/'+k]||{}).c},{id:'host',kind:'staff',plan:(s,k)=>(PLAN[s+'/'+k]||{}).s}];

/* the two we follow all the way: the owner, and the one who looks after him */
const ground=(x,z)=>Math.abs(x-1.1)<1.35&&z<17?(z<5.2?.16:.09):z<17?.05:0;
export function Crew(L,people,boxes){ const M=new T.Matrix4(), Q=new T.Quaternion(), E=new T.Euler(), S=new Map(); let lastT=0; const w=(a,b,r1,r2,c,f)=>L.add(a,b,r1,r2===undefined?r1:r2,c,f);
  const angle=(a,b,e)=>{ let d=(b-a)%(2*PI); if(d>PI) d-=2*PI; if(d<-PI) d+=2*PI; return a+d*e; };
  function figure(key,kind,i){ let q=S.get(key); if(!q){ q={f:people.make(kind,i),g:0,name:'',mixT:1,from:null,last:null,r:null,d:0}; S.set(key,q); } return q; }
  function put(q,m,p,name,g,t,dt,i){ if(g<=.003){ if(q.g>0){ q.f.show(0); q.r=null; q.name=''; } q.g=0; return null; } const sc=(m.kind==='boy'?m.sc||.66:m.kind==='woman'?.95:.97+.05*sin(i*7.3)); q.g=g; q.f.show(g);
    if(q.r===null) q.r=p.r; q.r=angle(q.r,p.r,1-Math.exp(-6.5*dt)); if(q.name!==name){ if(q.name&&q.last){ q.from=q.last; q.mixT=0; } q.name=name; } q.mixT=Math.min(1,q.mixT+dt/.55);
    p.v=m.v===undefined?(m.kind==='client'?[0,2,1][i%3]:m.kind==='staff'||m.kind==='woman'?1:0):m.v; if(p.d!==undefined) p.d/=sc; if(m.kind==='client'||m.kind==='woman'||m.kind==='boy') p.step=1.10; let o=ACT[name](t+i*1.73,p); if(m.path&&(m.act==='tablet')&&name==='walk'){ const a=ACT.tablet(t); o.hl=a.hl; o.hr=a.hr; o.tool=a.tool; }
    if(q.mixT<1&&q.from) o=blend(q.from,o,ease(q.mixT)); q.last=o; M.compose(V(p.x,p.y,p.z),Q.setFromEuler(E.set(0,q.r,0)),V(sc,sc,sc)); q.f.u.root.value.copy(M); q.f.pose(o); if(o.tool&&g>.5){ const a=(a,b,r1,r2,c,f)=>{ L.add(a.clone().applyMatrix4(M),b.clone().applyMatrix4(M),r1*sc,(r2===undefined?r1:r2)*sc,c,f); }; a.box=(...q)=>boxes.add(M,...q); o.tool(a); } return M; }
  return {sparks:[],hands:null,draw(t,tau,o={}){ this.sparks.length=0; const dt=Math.min(.1,Math.max(0,t-lastT)); lastT=t;
    CREW.forEach((m,i)=>{ let want=m.ev?1:tau>m.a&&tau<m.b?1:0; if(m.w&&!m.w(o.s,o.k)) want=0; const kind=m.kind||(m.hat==='o'?'worker':'eng'), ks=m.pane?[i+'a',i+'b']:[i+'']; if(!want&&!S.has(ks[0])) return; const z=S.get(ks[0]), g=clamp((z?z.v||0:0)+(want?dt*2.2:-dt*2.6)); if(want&&!(z&&z.v>0)) m.t0=t; const e=t-(m.t0||0), tt=t+i*1.73; let p={x:m.x,y:m.y||0,z:m.z,r:m.r}, name=m.act;
      if(m.path){ const q=m.path(m.then?e:tt); p={x:q.x,z:q.z,r:q.r,y:m.y||ground(q.x,q.z),d:q.d}; name=q.stop&&m.act!=='barrow'?(m.then||(m.act==='tablet'?'tablet':'idle')):m.act==='barrow'?'barrow':m.act==='box'?'box':'walk'; if(q.stop&&m.end!==undefined) p.r=m.end; }
      if(m.pane){ for(const s of[-1,1]){ const q=figure(ks[s>0?1:0],s>0?'worker':'eng',i+s); q.v=g; const pp={x:p.x+s*1.12,y:0,z:p.z,r:s>0?-PI/2:PI/2,d:p.d}; const sv=ACT.walk; put(q,{kind},pp,'carry',g,t,dt,i); } const y0=.62,y1=2.0,h=.72; if(g>.5) [[-h,y0,h,y0],[-h,y1,h,y1],[-h,y0,-h,y1],[h,y0,h,y1]].forEach(([a,b,c2,d])=>w(V(p.x+a,b,p.z),V(p.x+c2,d,p.z),.035,.035,C.bronze)); return; }
      const q=figure(ks[0],kind,i); q.v=g; if(m.give) p.k=clamp(o.give||0); const R=put(q,{...m,kind},p,name,g,t,dt,i); if(R&&m.weld&&g>=1) this.sparks.push(V(-.02,.14,.74).applyMatrix4(R)); });
    HEROES.forEach((h,i)=>{ const z=S.get(h.id), pl=h.plan(o.s,o.k,o), want=pl?1:0; if(!pl&&!z) return; const q=figure(h.id,h.kind,i); let A=q.A; const key=o.s+'/'+o.k; if(pl&&(!A||q.g<=0||(q.key!==key&&(pl.re||Math.hypot(A.x-pl.x,A.z-pl.z)>(pl.far||15))))){ if(A&&q.g>.02&&!q.gone){ q.gone=true; } if(!A||q.g<=0){ const f=pl.from||[pl.x,pl.z]; A=q.A={x:f[0],z:f[1],v:0,d:0,dir:null}; q.gone=false; q.r=null; } } if(!q.gone) q.key=key;
      const show=want&&!q.gone; q.g2=clamp((q.g2||0)+(show?dt*2.2:-dt*3)); if(!A) return; if(q.g2<=0&&q.gone){ q.g=0; q.A=null; q.f.show(0); q.r=null; q.name=''; return; }
      const T0=pl||q.T||A; q.T=T0; let tx=T0.x, tz=T0.z; if((A.z-16.9)*(tz-16.9)<0&&Math.abs(A.x-1.1)>.75){ tx=1.1; tz=A.z>16.9?17.6:16.2; } else if((A.z-16.9)*(tz-16.9)<0) { tx=1.1; } const dx=tx-A.x, dz=tz-A.z, D=Math.hypot(dx,dz), DD=Math.hypot(T0.x-A.x,T0.z-A.z), sp=(T0.sp||1.28)*(DD>7?1.35:1); const vt=DD<.04?0:Math.min(sp,DD*2.2+.12); A.v+=(vt-A.v)*(1-Math.exp(-5*dt)); const mvg=DD>.10; if(D>1e-4&&DD>.03){ const s=Math.min(D,A.v*dt); A.x+=dx/D*s; A.z+=dz/D*s; A.d+=s; }
      const p={x:A.x,z:A.z,y:ground(A.x,A.z),r:mvg&&D>.02?Math.atan2(dx,dz):T0.r,d:A.d,k:clamp(o.give||0)}; q.y=q.y===undefined?p.y:q.y+(p.y-q.y)*(1-Math.exp(-9*dt)); p.y=q.y; put(q,{kind:h.kind,v:T0.v},p,mvg?(T0.carry||'walk'):T0.act,q.g2,t,dt,i+2); });
  }}; }
