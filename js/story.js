/* WHAT HAPPENS — eight chapters, one house. The orange line draws whatever the building itself cannot say. */
import * as T from 'three';
import {U,V} from './world.js';
import {ribbon,beads,rounded,arch,circle,along} from './line.js';
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), ease=x=>{x=clamp(x);return x*x*(3-2*x);}, seg=(p,a,b)=>ease((p-a)/(b-a)), mix=(a,b,t)=>a+(b-a)*t;
const c=h=>{ const k=new T.Color(h); return [k.r,k.g,k.b]; }, m=(h,k)=>c(h).map(v=>v*k);
export const HOURS={
  morning:{sunC:[1.72,1.50,1.22],skyC:[.40,.50,.66],artC:[.4,.38,.35],zen:c('#4a80b8'),hor:c('#cfd9dc'),glo:m('#ffd9a4',.7),fogC:c('#cfd3d0'),fogD:.0030,stars:0,expo:1,glow:.10,dark:0},
  day:    {sunC:[1.74,1.58,1.37],skyC:[.40,.50,.67],artC:[.4,.38,.35],zen:c('#427cba'),hor:c('#c4d6e0'),glo:m('#fff0d2',.45),fogC:c('#c9d3d6'),fogD:.0028,stars:0,expo:1,glow:.10,dark:0},
  after:  {sunC:[1.84,1.50,1.10],skyC:[.38,.46,.62],artC:[.5,.48,.45],zen:c('#4d80b4'),hor:c('#e0d3bd'),glo:m('#ffd394',.8),fogC:c('#d8ccb9'),fogD:.0030,stars:0,expo:1,glow:.12,dark:0},
  gold:   {sunC:[2.05,1.20,.62],skyC:[.32,.35,.47],artC:[.9,.86,.8],zen:c('#4a6d9c'),hor:c('#e8b985'),glo:m('#ffa857',.9),fogC:c('#d9ac80'),fogD:.0033,stars:0,expo:1,glow:.15,dark:0},
  sunset: {sunC:[.86,.42,.21],skyC:[.17,.20,.29],artC:[1.25,1.2,1.12],zen:c('#1c2f58'),hor:c('#c26a48'),glo:m('#ff6d2c',.55),fogC:c('#6b4a4c'),fogD:.0038,stars:.05,expo:1.15,glow:.20,dark:1},
  blue:   {sunC:[.05,.045,.05],skyC:[.085,.12,.21],artC:[1.35,1.3,1.22],zen:c('#0f1f42'),hor:c('#4a5b84'),glo:m('#b8654a',.35),fogC:c('#2c3a5c'),fogD:.0040,stars:.35,expo:1.25,glow:.22,dark:1},
  night:  {sunC:[.030,.036,.055],skyC:[.046,.060,.10],artC:[1.6,1.54,1.46],zen:c('#070d1c'),hor:c('#1b2740'),glo:m('#2b3a5e',.2),fogC:c('#141d31'),fogD:.0045,stars:1,expo:1.3,glow:.24,dark:1},
  inside: {sunC:[1.75,1.56,1.32],skyC:[.80,.88,1.0],artC:[.42,.42,.42],zen:c('#4a80b8'),hor:c('#d6dfe2'),glo:m('#ffd9a4',.6),fogC:c('#cfd3d0'),fogD:.0030,stars:0,expo:1.12,glow:.12,dark:0}};
/* s: 0 the frame · 1–8 the chapters · 9 inside the home · 10 close */
export const N=8, IN=9, END=10;
const HOURK={'3/5':'gold','3/6':'gold','3/7':'sunset','3/8':'after','3/9':'after','7/4':'after','7/5':'gold'};
const HR=['morning','day','morning','day','after','sunset','blue','morning','gold','inside','morning'];
export const hourOf=(s,k)=>HOURK[s+'/'+k]||HR[Math.max(0,s)];
/* how far the house has come: it never waits for the last chapter to be a house, and is only finished there */
const TK=[3,3.55,4.2,5,6,7,7.25,7.5,7.75,8], T0=[0,1,2,3,8.2,8.4,8.6,9,10,10,10];
export const tauOf=(s,k)=>s===3?TK[k]:T0[Math.max(0,s)];

const P=(p,t,f)=>({p:V(...p),t:V(...t),f});
const PO=[P([-15.5,5.2,23.5],[1.6,4.6,0],40),P([-13.6,4.2,22.5],[1.4,4.3,1],41),P([-9.0,7.4,29.5],[1.4,2.2,5.5],40),P([-17.0,10.0,25.5],[2.6,2.4,2],42),P([-17.2,6.8,28.5],[2.8,4.8,0],44),P([-20.0,20.0,33],[3.2,-.6,2.6],42),P([-10.0,13.5,34],[3.0,1.5,5.4],42),P([-14.5,8.5,28.5],[1.6,3.0,1.5],40),P([-7.6,7.8,27.5],[3.4,2.0,6.2],43),P([-6.75,1.85,-1.45],[-3.3,1.05,2.6],62),P([-22,13,36],[2,2,0],38)];
const PK={'2/1':P([-5.2,6.2,26.5],[3.0,2.2,12],42),'2/2':P([-5.4,5.8,24.0],[3.0,2.2,10],42),'2/3':P([-5.6,5.0,22.5],[3.0,2.3,8],43),'2/4':P([-5.4,4.2,20.8],[3.0,2.5,6],44),'2/5':P([-5.0,2.8,19.0],[2.9,2.7,4.5],45),'2/6':P([-8.6,3.6,25.5],[.6,1.9,8],42),
 '3/1':P([-7.4,3.0,21.5],[.4,3.0,5],44),'3/2':P([-5.0,3.0,20.6],[1.7,2.3,6],43),'3/3':P([-13.4,3.6,18.6],[.2,3.0,2.5],46),'3/4':P([-9.6,2.8,22.6],[1.7,4.0,1.5],46),'3/5':P([-3.6,1.9,15.8],[2.2,2.8,3.2],46),'3/6':P([-15.5,6.0,29],[2.2,5.4,0],43),'3/7':P([-7.8,3.2,25.0],[1.0,2.3,6],43),'3/8':P([-7.6,3.2,23.5],[1.6,3.4,5],43),'3/9':P([-9.6,3.6,23.6],[1.4,4.2,4],44),
 '4/3':P([-9.6,3.6,23.6],[1.4,4.2,4],44),'8/1':P([-5.0,3.4,24.5],[2.2,2.0,12],42),'8/2':P([-5.0,3.3,23.0],[2.0,2.0,11],42),'8/3':P([-4.8,3.2,21.4],[2.0,2.1,9.6],42),'8/4':P([-4.6,3.1,19.8],[2.0,2.2,8.2],43),'8/5':P([-4.4,3.0,18.2],[2.0,2.3,6.8],44),'8/6':P([-4.2,2.9,16.8],[2.0,2.4,5.6],45),'8/7':P([-9.4,4.4,24.5],[.6,2.0,8.0],44),'4/4':P([-20,18,32],[3.2,.2,2.6],42),'5/1':P([-11.5,3.6,22.0],[-3.6,2.0,11.5],42),'5/2':P([-4.6,2.6,17.0],[1.4,1.9,8.4],42),'5/3':P([-4.2,2.6,14.6],[1.4,2.1,5.8],44),'5/4':P([-15.5,5.4,25.5],[1.6,4.2,0],43),'7/1':P([-14,9.0,31.5],[2.0,2.2,5.5],44),'7/2':P([-14,9.0,31.5],[2.0,2.2,5.5],44),'7/3':P([.2,3.6,29.5],[3.4,2.6,8],47),'7/4':P([-17,9.5,28],[1.2,4.2,0],42),'7/5':P([-15.5,6.0,27.5],[1.4,4.6,0],42)};
export const poseOf=(s,k)=>PK[s+'/'+k]?{own:1,...PK[s+'/'+k]}:PO[s];

/* the six areas, each where that work is really being done */
export const HOMEPTS=[V(-8.0,2.0,4.9),V(-7.3,7.4,5.7),V(1.1,4.7,5.3),V(6.2,6.2,4.0),V(5.0,1.9,8.8),V(-2.8,1.95,9.8)];
export const MARKS=[V(-7.9,6.0,4.78),V(2.95,6.7,5.18),V(8.3,5.2,3.78),V(6.4,3.3,1.32)];
export const GATES=[14.6,12.5,10.4,8.3,6.2].map(z=>V(1.1,3.3,z));
export const NODES=[V(-7.6,.05,9.2),V(-4.6,.05,13.8),V(6.4,.05,13.8),V(8.8,.05,9.0)], HUB=V(1.1,.1,10.3);
export const PCT=[.893,.958,.939,.898,.775];
/* the outline of the plot is the one measure in the whole story */
const RIM=[V(1.1,.05,17.6),V(-14.5,.05,17.6),V(-14.5,.05,-15.5),V(14.5,.05,-15.5),V(14.5,.05,17.6),V(1.1,.05,17.6)], RIMP=rounded(RIM,.7), RIML={pts:RIMP,L:RIMP.reduce((a,p,i)=>i?a+p.distanceTo(RIMP[i-1]):0,0)}, rim=f=>along(RIML,f);
/* the frame drawn about the house: front, then back */
const X0=-9.6,X1=9.6,Z0=6.0,Z1=-8.4,H1=10.6;
export const POSTS=[V(X1,H1,Z0),V(X0,H1,Z0),V(X0,H1,Z1),V(X1,H1,Z1)];

export function Story(scene,W){
  const add=(p,o)=>{ const r=ribbon(p,o); scene.add(r); return r; }, blue=new T.Color('#4FB3E8');
  const plot=add(RIMP,{w:.17,min:2.6}), base=add(RIMP,{w:.07,min:1.3});
  const route=add(rounded([V(1.1,.05,30),V(1.1,.05,17.2),V(1.1,.13,16.6),V(1.1,.13,5.7),V(1.1,.20,4.9),V(1.1,.20,3.5)],.3),{w:.11,min:2.4});
  const gates=GATES.map(g=>add(arch(1.1,3.0,3.3,g.z,.1,60),{w:.09,min:2.6}));
  const hop=(a,b,h)=>Array.from({length:61},(_,k)=>{ const t=k/60, p=a.clone().lerp(b,t); p.y+=4*h*t*(1-t); return p; }), PH=V(.35,1.35,12.8), a1=add(hop(PH,V(1.1,8.4,4.8),2.0),{w:.06,min:2.2}), a2=add(hop(PH,V(-4.8,4.6,4.8),2.4),{w:.06,min:2.2}), a3=add(hop(PH,V(6.5,3.0,2.2),2.8),{w:.06,min:2.2}), AA=[a1,a2,a3];
  const arches=[0,1,2].map(k=>add(arch(1.1,2.9+k*.55,5.35+k*.42,5.14+k*.5,.1,60),{w:.07,min:2.4}));
  const shield=[[6.6,22.4,14.0],[-1.2,22.4,14.0],[-9.0,22.4,14.0]].map(([z,w,h])=>add(Array.from({length:81},(_,k)=>{ const a=Math.PI*k/80; return V(.2-Math.cos(a)*w/2,.05+Math.pow(Math.sin(a),.72)*h,z); }),{w:.10,min:2.6}));
  const el=add(rounded([V(4.6,.03,26),V(4.6,.03,17.35),V(4.6,.62,17.18)],.15).concat(rounded([V(4.6,1.36,17.0),V(4.6,1.36,16.6),V(4.6,.12,16.6),V(4.6,.12,5.3),V(3.7,.12,5.3),V(3.7,3.6,5.12),V(3.7,7.4,5.12)],.2)),{w:.08,min:2.4}), wa=add(rounded([V(5.6,.03,26),V(5.6,.03,17.35),V(5.6,.62,17.18)],.15).concat(rounded([V(5.6,1.36,17.0),V(5.6,1.36,16.4),V(5.6,.10,16.4),V(-8.5,.10,16.4),V(-8.5,.10,6.6),V(-10.8,.10,6.6),V(-11.2,.10,5.2),V(-11.2,-.6,4.8)],.4)),{w:.08,min:2.4,col:blue});
  /* the framework */
  const post=POSTS.map(p=>add([V(p.x,.05,p.z),V(p.x,H1/2,p.z),p.clone()],{w:.16,min:3})), top4=add(rounded([POSTS[0],POSTS[1],POSTS[2],POSTS[3]],.05,true),{w:.13,min:2.6}), KN=V(0,14.2,-1.2), pull=[...POSTS.map(p=>[p,KN])].map(([a,b])=>add(hop(a.clone(),b,.0),{w:.06,min:2}));
  /* the deed, written in the air in front of the door */
  const DX=1.1,DY=1.5,DZ=8.6,DW=2.7,DH=3.8, deed=add(rounded([V(DX-DW/2,DY,DZ),V(DX+DW/2,DY,DZ),V(DX+DW/2,DY+DH-.7,DZ),V(DX+DW/2-.7,DY+DH,DZ),V(DX-DW/2,DY+DH,DZ)],.06,true),{w:.085,min:2.8}), fold=add([V(DX+DW/2,DY+DH-.7,DZ),V(DX+DW/2-.7,DY+DH-.7,DZ),V(DX+DW/2-.7,DY+DH,DZ)],{w:.06,min:2.2}), lines=[.95,1.35,1.75,2.15].map((y,j)=>add([V(DX+DW/2-.38,DY+DH-y,DZ),V(DX,DY+DH-y,DZ),V(DX-DW/2+(j===3?1.2:.38),DY+DH-y,DZ)],{w:.055,min:2})), seal=add(Array.from({length:49},(_,k)=>V(DX-.62+Math.cos(k/48*6.2832)*.36,DY+.72+Math.sin(k/48*6.2832)*.36,DZ+.01)),{w:.07,min:2.4}), tick=add([V(DX-.80,DY+.73,DZ+.02),V(DX-.67,DY+.59,DZ+.02),V(DX-.44,DY+.90,DZ+.02)],{w:.07,min:2.6});
  /* the department at the centre, four groups around it */
  const hub=[1.7,2.05].map((r,j)=>add(circle(HUB.x,.12,HUB.z,r,0,6.2832,90),{w:j?.05:.12,min:2.2})), spokes=NODES.map(n=>{ const d=n.clone().sub(HUB).setY(0).normalize(); return add(hop(HUB.clone().addScaledVector(d,2.05).setY(.12),n.clone().addScaledVector(d,-1.6).setY(.12),0),{w:.09,min:2.4,dash:.8}); }), solid=NODES.map(n=>{ const d=n.clone().sub(HUB).setY(0).normalize(); return add(hop(HUB.clone().addScaledVector(d,2.05).setY(.13),n.clone().addScaledVector(d,-1.6).setY(.13),0),{w:.13,min:3}); }), pads=NODES.map(n=>add(circle(n.x,.10,n.z,1.6,0,6.2832,80),{w:.09,min:2.2}));
  /* ninety days */
  const DAYS=Array.from({length:90},(_,i)=>{ const a=-Math.PI*2*(i+.5)/90, r=12.4, h=(i+1)%30===0?2.0:(i+1)%10===0?1.35:.8; return [V(1+Math.sin(a)*r,11.6,-1+Math.cos(a)*r),h,i/90]; }), OR=[1.15,.30,.075]; let dayA=0, tenA=0; const TEN=Array.from({length:10},(_,i)=>V(-7.4+i*1.78,11.5,5.2));
  /* seven steps to the open door: four to approve, three to develop */
  const bar=(j,w,m)=>add([V(.15,.24,15.4-j*1.62),V(1.1,.24,15.4-j*1.62),V(2.05,.24,15.4-j*1.62)],{w,min:m}), steps7=Array.from({length:7},(_,j)=>bar(j,j>3?.09:.20,j>3?1.8:3)), step7b=steps7.map((_,j)=>bar(j,.55,7));
  /* signs drawn with the same line: what is being given, booked, checked or joined */
  const YAW=-.45, RX=Math.cos(YAW), RZ=-Math.sin(YAW), arcp=(x,y,r,a,b,n=20)=>Array.from({length:n+1},(_,i)=>{ const t=a+(b-a)*i/n; return [x+Math.cos(t)*r,y+Math.sin(t)*r]; }), box=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1],[x0,y0]], TAU=Math.PI*2;
  const page=[[-.36,-.5],[.36,-.5],[.36,.5],[-.36,.5],[-.36,-.5]], ck=(x,y,k)=>[[x-.10*k,y],[x-.03*k,y-.08*k],[x+.12*k,y+.10*k]];
  const ART={list:[page,box(-.13,.44,.13,.58),ck(-.17,.17,1),[[0,.17],[.23,.17]],ck(-.17,-.07,1),[[0,-.07],[.23,-.07]],ck(-.17,-.31,1),[[0,-.31],[.23,-.31]]],
    cal:[box(-.46,-.42,.46,.40),[[-.46,.16],[.46,.16]],[[-.24,.30],[-.24,.52]],[[.24,.30],[.24,.52]],ck(0,-.14,2)],
    week:[box(-.62,-.32,.62,.38),[[-.62,.18],[.62,.18]],[[-.34,.28],[-.34,.50]],[[.34,.28],[.34,.50]],...[-.44,-.22,0,.22,.44].map(x=>box(x-.055,-.12,x+.055,0))],
    marks:[page,arcp(-.18,.22,.055,0,TAU,14),[[-.03,.22],[.22,.22]],arcp(-.18,0,.055,0,TAU,14),[[-.03,0],[.22,0]],arcp(-.18,-.22,.055,0,TAU,14),[[-.03,-.22],[.22,-.22]]],
    bag:[box(-.38,-.48,.38,.22),arcp(0,.22,.18,Math.PI,0),arcp(-.05,-.10,.09,0,TAU),[[.04,-.10],[.23,-.10],[.23,-.20]],[[.14,-.10],[.14,-.17]]],
    deed:[page,[[-.20,.26],[.20,.26]],[[-.20,.10],[.20,.10]],[[-.20,-.06],[.04,-.06]],arcp(.13,-.27,.11,0,TAU),[[.07,-.36],[.04,-.60],[.13,-.52],[.22,-.60],[.19,-.36]]],
    sign:[page,[[-.20,.26],[.20,.26]],[[-.20,.10],[.20,.10]],Array.from({length:25},(_,i)=>[-.22+i*.0165,-.24+Math.sin(i*.9)*.055*(1-i/40)]),[[.10,-.20],[.46,.24],[.52,.18],[.16,-.26],[.08,-.29],[.10,-.20]]],
    heart:[Array.from({length:49},(_,i)=>{ const t=i/48*TAU; return [.030*16*Math.pow(Math.sin(t),3),.030*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))]; })],
    cloud:[[...arcp(-.30,-.10,.20,Math.PI*1.5,Math.PI*.62),...arcp(-.06,.10,.27,Math.PI*.92,Math.PI*.18),...arcp(.30,-.06,.24,Math.PI*.42,-Math.PI*.5),[-.30,-.30]],[[0,-.62],[0,-.14]],[[-.12,-.27],[0,-.14],[.12,-.27]]],
    gauge:[arcp(0,-.15,.5,Math.PI,0,36),[[-.5,-.15],[.5,-.15]],[[0,-.15],[.27,.17]],[[-.36,-.03],[-.42,.0]],[[0,.23],[0,.31]]],
    link:[box(-.56,-.34,-.18,.38),[[-.43,-.24],[-.31,-.24]],[[-.10,.10],[.16,.10]],[[-.10,-.06],[.16,-.06]],[...arcp(.30,-.02,.11,Math.PI*1.5,Math.PI*.6),...arcp(.42,.08,.14,Math.PI*.9,Math.PI*.15),...arcp(.60,.0,.13,Math.PI*.4,-Math.PI*.5),[.30,-.13]]],
    web:[box(-.66,-.46,.66,.46),[[-.66,.26],[.66,.26]],arcp(-.55,.36,.025,0,TAU,10),arcp(-.45,.36,.025,0,TAU,10),[[-.30,.36],[.52,.36]],box(-.48,-.02,.48,.14),[[-.48,-.14],[.10,-.14]],box(.16,-.36,.48,-.20),[[-.48,-.27],[-.06,-.27]]],
    plan:[box(-.5,-.42,.5,.42),[[-.5,.05],[-.05,.05]],[[-.05,.42],[-.05,-.12]],[[-.05,-.28],[-.05,-.42]],[[-.05,-.12],[.22,-.12]],[[.38,-.12],[.5,-.12]],arcp(-.05,-.28,.16,Math.PI/2,0,10)],
    shieldp:[[[0,.55],[.42,.40],[.42,.02],[.34,-.24],[0,-.52],[-.34,-.24],[-.42,.02],[-.42,.40],[0,.55]],ck(0,.0,2.1)],
    chart:[[[-.46,.46],[-.46,-.42],[.50,-.42]],box(-.32,-.42,-.16,-.12),box(-.04,-.42,.12,.08),box(.24,-.42,.40,.34),[[-.24,.06],[.04,.28],[.32,.52]]],
    net:[arcp(0,0,.15,0,TAU),...[0,1,2,3,4].map(i=>{ const a=Math.PI/2+i*TAU/5; return arcp(Math.cos(a)*.48,Math.sin(a)*.48,.09,0,TAU,16); }),...[0,1,2,3,4].map(i=>{ const a=Math.PI/2+i*TAU/5; return [[Math.cos(a)*.15,Math.sin(a)*.15],[Math.cos(a)*.39,Math.sin(a)*.39]]; })]};
  const GL=[], sign=(name,size,x,y,z)=>{ const L=ART[name].map(p=>add(p.map(([a,b])=>V(x+a*size*RX,y+b*size,z+a*size*RZ)),{w:.052*Math.max(1,size*.8),min:2.3})), o={L,when:null}; GL.push(o); o.on=w=>(o.when=w,o); return o; };
  const GY=5.15; [['list',14.6],['cal',12.5],['marks',10.4],['bag',8.3],['deed',6.2]].forEach(([n,z],j)=>sign(n,1.25,1.1,GY,z).on((s,k)=>s===2&&k===j+1));
  sign('heart',1.3,-2.6,4.1,11.4).on((s,k)=>s===2&&k===6||s===3&&k===7);
  sign('sign',1.0,1.0,3.1,10.6).on((s,k)=>s===3&&k===1); sign('cal',1.0,1.25,3.2,10.1).on((s,k)=>s===3&&k===2); sign('marks',1.0,-3.6,3.2,8.8).on((s,k)=>s===3&&k===3);
  sign('web',1.5,-2.5,3.0,11.8).on((s,k)=>s===3&&k===9); sign('week',1.35,-2.9,3.2,12.2).on((s,k)=>s===4&&k===3); sign('cloud',1.7,0,15.3,-1.2).on((s,k)=>s===4&&k===2);
  ['list','cal','marks','bag','deed'].forEach((n,j)=>sign(n,1.5,-5.6+j*2.8,11.9,6.0).on((s,k)=>s===4&&k===1));
  sign('plan',1.5,-3.9,3.0,11.9).on((s,k)=>s===7&&k===1&&o.doc>0); sign('shieldp',1.5,-1.9,3.0,12.8).on((s,k)=>s===7&&k===1&&o.doc>1); sign('list',1.5,.1,3.0,13.7).on((s,k)=>s===7&&k===1&&o.doc>2); sign('deed',1.2,-.9,3.0,11.6).on((s,k)=>s===7&&k===5);
  ['list','net','cloud','gauge','link','chart','net'].forEach((n,j)=>sign(n,1.15,1.1,j===2||j===4?3.5:3.4,15.4-j*1.62).on((s,k)=>s===8&&k===j+1));
  const X9=[V(X0,0,Z0),V(X1,0,Z0),V(X1,0,Z1),V(X0,0,Z1)], level=[0,1,2].map(j=>add(rounded(X9,.3,true),{w:j?.05:.14,min:j?1.4:3})); const TEAM=V(-6.4,1.6,12.6), word=add(hop(V(0,14.2,-1.2),TEAM,1.2),{w:.10,min:2.6}), TP=add(circle(-6.4,.10,12.6,1.7,0,6.2832,80),{w:.09,min:2.2});
  const bd=beads(24,{}), top=beads(16,{top:true}); scene.add(bd,top);
  const checks=MARKS.map(p=>add([p.clone().add(V(-.22,.02,.05)),p.clone().add(V(-.06,-.16,.05)),p.clone().add(V(.26,.22,.05))],{w:.075,min:3.4,top:true}));
  const M=new T.Matrix4(), Q=new T.Quaternion(), Eu=new T.Euler(), rooms=[0,0,0,0,0], fade=new Map(); let door=0, wide=0, yard=0, pool=-1.34, pf=0, wins=0, give=0;
  /* lines let go gently: every one remembers how visible it was */
  const at=(L,f)=>along(L,f), F=(L,f,on,dt)=>{ let v=fade.get(L)||{a:0,f:0}; v.a+=((on>0?on:0)-v.a)*(1-Math.exp(-(on>0?6:4)*dt)); if(on>0) v.f=f; else if(v.a<.01) v.f=0; fade.set(L,v); L.set(v.f,v.a<.01?0:v.a); };
  var o={give:0,doc:0,scan:0,word:0,tip:V(0,0,0),pf:0,s:0,k:0,step(dt,t,tau,s,lt,k,kt){ const ap=(v,g,r)=>v+(g-v)*(1-Math.exp(-r*dt)), is=(a,b)=>s===a&&k===b, home=s>=IN; dt=Math.max(dt,1e-3);
    /* crane: swings while the frame goes up */
    { const y=2.62+.62*Math.sin(t*.23), x=7.6+2.2*Math.sin(t*.17), l=2.2+1.1*Math.sin(t*.31); W.dyn.jib.value.compose(V(12.0,12.6,-10.6),Q.setFromEuler(Eu.set(0,y,0)),V(1,1,1)); const g=clamp((tau+.68)/.08)*(1-clamp((tau-.24)/.06)); if(g>0){ const h=V(x+4,.35,0).applyMatrix4(W.dyn.jib.value), b=h.clone().add(V(0,-l,0)), P=[.28,.26,.25], K=[.16,.14,.13]; W.limbs.add(h,b,.022,.022,K); const ca=Math.cos(y),sa=-Math.sin(y); for(const q of[-1,1]){ const e=b.clone().add(V(q*1.2*ca,-1.1*g,q*1.2*sa)); W.limbs.add(b,e,.014,.014,K); } for(let j=0;j<4;j++){ const oz=(j-1.5)*.14; W.limbs.add(b.clone().add(V(-1.7*ca-oz*sa,-1.2,-1.7*sa+oz*ca)),b.clone().add(V(1.7*ca-oz*sa,-1.2,1.7*sa+oz*ca)),.06,.06,[.44,.27,.12]); } } }
    /* the measure round the plot: journey, results, schedule, approval */
    { const g=s===3?(k?k/9:0):s===5?PCT[k]*(k?1:seg(lt,.8,3.4)):s===7?(k===1?.85:k===2?.92:k?1:mix(.85,1,seg(lt,3,7))*seg(lt,.6,2.6)):s===8?1:is(4,4)?.88:0; pf=ap(pf,g,s===5||s===7&&!k?6:2.2); if(Math.abs(pf-g)<.002) pf=g; plot.set(pf,home?0:1); if(pf>=1) plot.u.hot.value=Math.max(0,1-lt*.3); base.set(1,(s===3||s===5||s===7||s===8||is(4,4)?.55:.22)*clamp(tau+1.2)*(home?0:1)); base.u.hot.value=0; }
    F(route,seg(tau,1.05,1.95),(s===2||is(3,1)||is(3,2)||is(3,5))&&tau>1?1:s>2&&!home&&s!==6?.25:0,dt);
    /* scope: five gates on the way to the door */
    gates.forEach((L,j)=>{ const c=k===0?1:k===6?.5:j===k-1?1:j<k-1?.7:.16; F(L,k?1:seg(lt,1.0+j*.55,2.1+j*.55),s===2?c:0,dt); if(s===2&&k===j+1) L.u.hot.value=0; });
    { const v=s===2&&k&&k<6; const u=(kt*.32)%1, G=v?gates[k-1]:null; bd.put(0,G?at(G,u):V(0,-50,0),.26,G?Math.sin(u*Math.PI):0,0); }
    GL.forEach(g=>{ const v=g.when(s,k)?1:0, n=g.L.length; g.t=v?(g.t||0)+dt:0; g.L.forEach((L,j)=>F(L,seg(g.t+.4,.7+j*1.1/n,1.5+j*1.1/n),v,dt)); });
    o.tip.copy(rim(Math.max(.002,pf))); o.pf=pf;
    { const v=o.scan>0&&o.scan<1?1:0; level.forEach((L,j)=>{ L.u.off.value.set(0,.1+Math.max(0,o.scan*11.2-j*.35),0); F(L,1,v*(1-j*.34),dt); L.u.hot.value=0; }); const w=o.word||0; F(word,seg(w,0,1.3),w>0?1:0,dt); F(TP,seg(w,1.1,2.1),w>0?1:0,dt); const u=(w*.42)%1; top.put(14,at(word,u),.34,w>1.4?Math.sin(u*Math.PI):0,0); }
    /* phone, channels, requests */
    { const v=is(3,9)||is(4,3)||is(7,2); AA.forEach((L,j)=>{ F(L,seg(kt,.6+j*.4,2.0+j*.4),v&&(j===0||s!==3)?1:0,dt); for(let q=0;q<2;q++){ const u=((kt*.32)+q/2+j*.21)%1, w=is(3,9)?(q?1-u:u):is(7,2)?1-u:u; bd.put(1+j*2+q,at(L,w),.13,v&&(j===0||s!==3)&&kt>2.4+j*.4?Math.sin(u*Math.PI):0,0); } }); }
    /* the remarks appear, and are closed one by one */
    MARKS.forEach((p,j)=>{ let a=0,sz=.42; if(is(3,3)){ a=seg(kt,2.0+j*.8,2.5+j*.8); sz=.42+1.2*(1-seg(kt,2.0+j*.8,2.6+j*.8)); } else if(is(3,4)){ const T1=2.6+j*1.5; a=1-seg(kt,T1,T1+.5); sz=.42+.05*Math.sin(t*4+j); checks[j].set(seg(kt,T1+.2,T1+.8),1); } if(!is(3,4)) checks[j].set(0,0); top.put(j,p,sz,a,1); });
    /* the key comes down, finds the lock, turns, and the door opens */
    const on7=is(3,5), k7=on7?Math.max(0,kt-1.7):-1; { const lock=V(1.80,1.42,3.32), hov=V(1.15,3.35,8.2); let p=hov.clone(), r=0, tilt=0, sc=0; if(k7>=0){ const a=seg(k7,.2,1.4), f=seg(k7,3.2,4.7), tu=seg(k7,4.8,5.6), out=seg(k7,6.0,6.5); p.y+=(1-a)*2.5+.10*Math.sin(t*1.7)*(1-f); p.lerp(lock,f); p.y+=Math.sin(f*Math.PI)*.5; sc=mix(a,.30,f)*(1-out); r=mix(-.25+.55*Math.sin(t*.9),0,f); tilt=f*Math.PI/2; Eu.set(-tilt,f<1?r*(1-f):0,tu*Math.PI/2,'YXZ'); } W.dyn.key.value.compose(p,Q.setFromEuler(Eu),V(1,1,1).multiplyScalar(Math.max(sc,1e-4))); Eu.order='XYZ';
      const dg=on7?seg(k7,5.5,7.4):is(3,7)||s===8&&tau>9.7||home?1:0; door=ap(door,dg,on7?6:1.6); wide=ap(wide,s>=8?.6:0,1.2); W.dyn.door.value.compose(V(.25,.16,3.06),Q.setFromEuler(Eu.set(0,door*1.45+wide,0)),V(1,1,1).multiplyScalar(Math.max(1e-4,seg(tau,2.94,3.12)))); give=ap(give,on7&&k7>.8&&k7<3.4?1:0,2.2); o.give=give; arches.forEach((L,j)=>F(L,seg(k7,5.2+j*.35,6.8+j*.35),on7?1-j*.28:0,dt)); }
    /* the warranty closes over the house */
    { const v=is(3,6)||is(7,5); shield.forEach((L,j)=>F(L,seg(kt,.7+j*.5,2.8+j*.5),v?1-j*.16:0,dt)); }
    /* the deed is written, line by line, and sealed */
    { const v=is(3,8)?1:0; F(deed,seg(kt,.6,2.6),v,dt); F(fold,seg(kt,2.2,2.8),v,dt); lines.forEach((L,j)=>F(L,seg(kt,2.6+j*.45,3.3+j*.45),v*.9,dt)); F(seal,seg(kt,4.7,5.5),v,dt); F(tick,seg(kt,5.5,6.0),v,dt); }
    /* governance: a frame that holds the house together */
    { const v=s===4?1:0, c=j=>k===0?1:k===j+1?1:.35; post.forEach((L,j)=>F(L,k?1:seg(lt,.5+j*.45,1.7+j*.45),v*c(j),dt)); F(top4,k?1:seg(lt,2.2,4.4),v*(k===0||k===1?1:.4),dt); pull.forEach((L,j)=>F(L,seg(kt,.5+j*.25,1.9+j*.25),is(4,2)?1:0,dt)); top.put(13,KN,is(4,2)?1.0+.07*Math.sin(t*3):.1,is(4,2)?seg(kt,1.6,2.2):0,1); for(let j=0;j<4;j++){ const u=(kt*.4+j*.25)%1; bd.put(7+j,at(pull[j],u),.16,is(4,2)&&kt>2?Math.sin(u*Math.PI):0,0); } }
    /* structure */
    { const v=s===6; hub.forEach((L,j)=>F(L,seg(lt,.5+j*.3,1.8+j*.3),v?1:0,dt)); NODES.forEach((n,j)=>{ const c=!k?1:k===j+1?1:.3; F(pads[j],seg(lt,1.8+j*.4,2.8+j*.4),v?c:0,dt); F(spokes[j],seg(lt,1.4+j*.4,2.4+j*.4),v&&k!==j+1?c:0,dt); F(solid[j],seg(kt,.1,.9),v&&k===j+1?1:0,dt); const u=(t*.35+j*.25)%1; bd.put(11+j,at(spokes[j],u),.18,v&&lt>3.4&&(!k||k===j+1)?Math.sin(u*Math.PI):0,0); }); }
    /* power reaches the house, water the pool */
    { const v=is(7,3)||is(3,5)&&kt>8.4||s===7&&!k&&lt>3?1:0, q=is(3,5)?kt-8.4:k?kt:lt-3, e=seg(q,.6,3.6); F(el,e,v,dt); F(wa,seg(q,2.0,5.6),v,dt); for(let j=0;j<4;j++){ const u=((lt*.16)+j/4)%1; bd.put(15+j,at(el,u*e),.11,v&&q>3.4?1:0,0); } }
    { const v=is(7,4), q=seg(kt,.6,6.4); dayA=ap(dayA,v?1:0,5); if(dayA>.02) DAYS.forEach(([p,h,o])=>{ const g=ease((q*1.05-o)/.05)*dayA; if(g>.01) W.limbs.add(p,V(p.x,p.y+h*g,p.z),.075,.075,OR); }); }
    { const v=is(7,3); tenA=ap(tenA,v?1:0,5); if(tenA>.02) TEN.forEach((p,j)=>{ const g=ease((kt-1-j*.32)/.4)*tenA; if(g>.01) W.limbs.add(p,V(p.x,p.y+1.35*g,p.z),.10,.10,OR); }); }
    steps7.forEach((L,j)=>{ const v=s===8?1:0, f=k?1:seg(lt,.8+j*.4,1.6+j*.4); F(L,f,v*(!k||k===j+1?1:.45),dt); F(step7b[j],f,v*(k===j+1?1:0),dt); });
    /* the rooms: dark, then one system, then a home that is lived in */
    { const lit=is(3,5)?j=>j===2?mix(.25,1.3,seg(k7,5.4,7)):.55 : is(3,3)||is(3,4)?j=>[.75,.6,.5,.6,.5][j] : is(4,2)?j=>kt>1.6+j*.35?1.15:.1 : s>=5||is(3,7)||is(3,6)?()=>1 : s===4?()=>.5 : s===3&&k>7?()=>.7 : ()=>0; for(let j=0;j<5;j++) rooms[j]=ap(rooms[j],lit(j),2.4); U.rooms.value=rooms.slice(); yard=ap(yard,s===5||s===6||s===8||is(3,7)||is(7,5)?1:s===7?(lt>4?.8:.2):on7||is(3,6)?.55:0,1.6); U.yard.value=yard; pool=ap(pool,s>=7||s===6||s===5?-.12:-1.34,1.0); if(tau<8.1) pool=Math.min(pool,-1.33); W.wy.value=pool; W.water.visible=pool>-1.32; }
    /* a ring runs out from whatever has just been finished */
    { let c=null,r=-1,a=0; const ring=(p,q,lim,R,b)=>{ if(q>0&&q<lim){ c=p; r=q/lim*R; a=(1-q/lim)*b; } }; if(s===2&&k===6) ring(V(1,0,6),(kt-1)%4,3.2,20,.6); else if(is(3,1)) ring(V(1,3,4),kt%3.2-.4,2.2,12,.45); else if(is(3,4)&&kt>2.7&&kt<8.7) ring(MARKS[Math.min(3,Math.floor((kt-2.7)/1.5))],(kt-2.7)%1.5,1.2,3.2,.8); else if(is(3,7)) ring(V(-1,0,11),(kt-1)%4.2,3.2,18,.5); else if(is(4,2)) ring(V(1,3,0),kt-1.8,3,20,.8); else if(is(7,3)) ring(V(4,3,2),kt-3.6,3,22,.8); else if(s===8&&!k) ring(V(1,0,1),lt-3.6,3,26,.8); else if(is(3,6)||is(7,5)) ring(V(1,2,0),kt-3.0,3,20,.6); if(c) U.pulse.value.set(c.x,c.y,c.z,r); U.pulseA.value=a; }
    wins=ap(wins,s===6?.95:s===5||is(3,7)?.8:s===8||on7?.3:0,1.2); W.wa.value=wins; },
    sparks(l,t){ for(let j=0;j<5;j++){ const p=l[0]; const on=p&&Math.sin(t*3.1)>-.35; if(!on){ bd.put(19+j,V(0,-50,0),.1,0); continue; } const u=(t*2.7+j/5)%1, a=j*2.4+Math.floor(t*2.7+j/5)*1.7; bd.put(19+j,j?V(p.x+Math.cos(a)*u*.7,p.y+.5*u-1.2*u*u,p.z+Math.sin(a)*u*.7):p,j?.045:.22+.08*Math.sin(t*47),j?1-u:.7+.3*Math.sin(t*61),0); } } };
  return o; }
