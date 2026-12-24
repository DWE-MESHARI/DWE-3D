/* THE FILM — stage 01 in six scenes. One clock runs it; every shot is a pair of places and a look. */
import * as T from 'three';
import {U,V,OFF,OM,loc,MO,MS,load,Picture} from './world.js';
import {Crew} from './crew.js';
import {LOOK,People,Boxes} from './people.js';
import {Room} from './desk.js';
import {HOURS,Story,clamp,ease,mix} from './story.js';
import {JOURNEY,STAGE,SCENES,UNIT,LOGO} from './script.js';
import {Sound} from './sound.js';
const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)], esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])), RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
qa('.logo').forEach(e=>e.innerHTML=LOGO);
const N=SCENES.length;
/* -1 the title · 0–5 the scenes · 6 the outcome */
let sc=-1, st=0, play=false, t=0, W=null, B=null, crew=null, boxes=null, bx2=null, room=null, tau=-1.4, black=0, clean=false, light='auto';

/* ---------- shots: from second a, camera p looking at t, field f, easing to p2,t2,f2 by second b ---------- */
const L=(x,y,z)=>loc(x,y,z), S=(a,p,t,f,b,p2,t2,f2,o)=>({a,p:L(...p),t:L(...t),f,b,p2:p2?L(...p2):null,t2:t2?L(...t2):null,f2,...o}), H=(a,p,t,f,b,p2,t2,f2,o)=>({a,p:V(...p),t:V(...t),f,b,p2:p2?V(...p2):null,t2:t2?V(...t2):null,f2,...o});
/* the same view of the model as of the house */
const A0={p:V(-15.5,5.2,23.5),t:V(1.6,4.2,0),f:40}, mini=v=>MO.clone().addScaledVector(v,MS);
const SHOTS=[
 [S(0,[4.55,2.25,3.75],[-2.2,1.0,.1],50,5.2,[3.7,1.95,3.55],[-2.7,1.1,.7],46),S(5.2,[-1.25,1.62,3.95],[-3.45,1.34,1.55],36,9.4,[-1.55,1.60,3.72],[-3.30,1.36,1.60],33),S(9.4,[-1.75,1.92,-1.55],[1.0,1.0,.55],50,16.5,[-.75,1.62,-1.12],[1.75,1.12,-.22],42)],
 [S(0,[1.15,1.66,1.62],[-1.0,.92,-1.02],38,6.4,[.72,1.52,1.18],[-1.08,.90,-.98],36),S(6.4,[-1.62,1.62,-1.50],[-1.02,.80,-.66],32,11.7,[-1.52,1.44,-1.36],[-1.02,.79,-.65],29),S(11.7,[2.35,1.50,.62],[-1.25,1.08,-1.15],34,17.5,[1.75,1.50,.30],[-1.2,1.12,-1.15],33)],
 [S(0,[.9,1.62,1.75],[5.2,1.42,.25],46,6.0,[1.62,1.66,.42],[5.26,1.35,.35],43),S(6.0,[1.62,1.66,.42],[5.26,1.35,.35],43,11,[1.78,1.66,.39],[5.26,1.36,.35],42.5,{on:1})],
 [{a:0,...(()=>{ const p=mini(V(-30,17,46)), tt=mini(V(-4,3,4)); return {p,t:tt,f:42}; })(),b:4.6,p2:mini(A0.p),t2:mini(A0.t),f2:40},{a:4.8,p:A0.p.clone(),t:A0.t.clone(),f:40,b:8.4,p2:V(-15.0,5.6,21.5),t2:V(.4,4.0,0),f2:40},H(8.4,[-5.2,4.0,15.2],[.6,3.1,5.9],40,12.6,[-3.0,3.4,14.2],[1.3,2.9,5.9],38),H(12.6,[-15.5,5.4,23.0],[1.4,3.8,0],41,17,[-17.5,6.2,24.0],[1.2,3.6,0],42)],
 [H(0,[-17.5,6.2,24.0],[1.2,3.6,0],42,5.6,[-11.0,3.0,21.6],[-.4,2.6,6.5],42),H(5.6,[-11.0,3.0,21.6],[-.4,2.6,6.5],42,10.2,[-9.4,2.7,20.0],[-1.2,2.3,9.0],40,{on:1}),H(10.2,[-19.5,11.5,26.5],[.6,3.6,0],42,18,[-17.6,9.8,27.5],[.6,3.8,0],42)],
 [H(0,[-18.6,8.4,27.5],[.2,6.4,0],46,6.2,[-17.2,7.4,27.5],[-.2,6.2,0],46),H(6.2,[-17.2,7.4,27.5],[-.2,6.2,0],46,14,[-14.6,4.6,26.0],[-2.0,3.6,6.0],44,{on:1})]];
const TITLE=S(0,[4.55,2.25,3.75],[-2.2,1.05,.1],50,1);
const E=x=>ease(ease(x)*.35+clamp(x)*.65);
const cam={p:V(0,0,0),t:V(0,0,0),f:40}; let shotKey='';
function aim(){ const l=sc<0?[TITLE]:SHOTS[Math.min(sc,N-1)], x=sc<0?0:sc>=N?SCENES[N-1].d+Math.min(6,st*.3):st; let s=l[0], k=0; l.forEach((q,i)=>{ if(x>=q.a){ s=q; k=i; } }); const e=s.p2?E((x-s.a)/((s.b-s.a)||1)):0, key=Math.min(sc,N-1)+'/'+k, cut=key!==shotKey&&!s.on; shotKey=key;
  if(s.p2){ cam.p.lerpVectors(s.p,s.p2,e); cam.t.lerpVectors(s.t,s.t2,e); cam.f=mix(s.f,s.f2,e); if(sc===3&&k===0){ /* approach the model in even steps of distance */ const d0=s.p.distanceTo(MO), d1=s.p2.distanceTo(MO), c=cam.p.clone().sub(MO); cam.p.copy(MO).add(c.multiplyScalar(d0*Math.pow(d1/d0,e)/c.length())); if(e>=1) cam.p.copy(s.p2); } } else { cam.p.copy(s.p); cam.t.copy(s.t); cam.f=s.f; if(sc<0){ cam.p.x+=Math.sin(t*.11)*.12; cam.p.y+=Math.sin(t*.17)*.03; } } return cut; }
const inRoom=()=>sc<0||sc<3||sc===3&&st<4.8;

/* ---------- words ---------- */
const cap=q('#cap'), keep=s=>esc(s).replace(/\d+%/g,m=>`<bdi dir="ltr">${m}</bdi>`), words=s=>keep(s).split(' ').map((w,k)=>`<span class="w"><i style="--d:${k*.045}s">${w}</i></span>`).join(' ');
const I={prev:'<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',next:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>'}; q('#bPrev').innerHTML=I.prev; q('#bNext').innerHTML=I.next;
q('#bars').innerHTML=SCENES.map((s,i)=>`<button type="button" data-i="${i}" title="${esc(s.t)}" aria-label="المشهد ${i+1}: ${esc(s.t)}"><i></i></button>`).join(''); q('#bars').onclick=e=>{ const b=e.target.closest('button'); if(b) go(+b.dataset.i); };
let lastCap=-9, capT=0; function paint(){ document.body.dataset.s=sc; document.body.classList.toggle('title',sc<0); document.body.classList.toggle('end',sc>=N); if(lastCap===sc) return; lastCap=sc; const o=cap.firstElementChild; clearTimeout(capT); if(o) o.classList.add('out'); if(sc>=0&&sc<N){ const s=SCENES[sc]; capT=setTimeout(()=>{ cap.innerHTML=`<div class="cp"><p class="no">المشهد ${sc+1} من ${N}</p><h2>${words(s.t)}</h2><p class="tx">${keep(s.x)}</p></div>`; void cap.offsetWidth; cap.firstElementChild.classList.add('in'); },o&&!RM?300:0); } else capT=setTimeout(()=>cap.innerHTML='',300); qa('#bars button').forEach((b,i)=>{ b.setAttribute('aria-current',i===sc?'step':'false'); b.classList.toggle('d',i<sc); }); }
/* the unit's own page in the system */
const tab=q('#tab'); tab.innerHTML=`<header><span class="logo">${LOGO}</span><b>دار وإعمار</b><em id="tst"></em></header><h3>${UNIT.t}</h3><ul>${[...UNIT.rows,...UNIT.rows2].map((r,i)=>`<li class="${i<4?'a':'b'}"><span>${esc(r[0])}</span><b>${esc(r[1])}</b><i><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.500L19 7.500"/></svg></i></li>`).join('')}</ul>`;
const TICK=[2.6,4.4,13.4,15.2], TK2=[2.6,8.6]; let tabS='';
function system(){ const on=sc===4&&st>1.0||sc===5&&st>.3&&st<13.6, k=sc===4?TICK.map(x=>st>x?1:0):[1,1,1,1], k2=sc===5?TK2.map(x=>st>x?1:0):[0,0], all=[...k,...k2], key=on+'|'+sc+all.join(''); if(key===tabS) return; tabS=key; tab.classList.toggle('on',on); tab.dataset.p=sc===5?2:1; [...tab.querySelectorAll('li')].forEach((l,i)=>l.classList.toggle('k',!!all[i])); const ready=sc>4||k[3]; q('#tst').textContent=UNIT.st[ready?1:0]; q('#tst').classList.toggle('ok',!!ready); }

/* ---------- picture ---------- */
const cv=q('#gl'); let renderer; const fail=m=>{ q('#load').classList.add('done'); q('#fail').hidden=false; q('#fail p').textContent=m; };
try{ renderer=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',stencil:false}); }catch(e){ fail('المتصفح لا يدعم الرسوم ثلاثية الأبعاد. جرّب متصفح Chrome أو Edge محدّثاً.'); throw e; }
renderer.outputColorSpace=T.LinearSRGBColorSpace; renderer.toneMapping=T.NoToneMapping; renderer.setClearColor(0xF3ECE1,1);
let pr=Math.min(devicePixelRatio||1,innerWidth*(devicePixelRatio||1)>2700?1.25:1.75); const scene=new T.Scene(), camera=new T.PerspectiveCamera(40,1,.06,900), pic=Picture(renderer), port=()=>innerWidth/innerHeight<.95;
function resize(){ renderer.setPixelRatio(pr); renderer.setSize(innerWidth,innerHeight,false); U.px.value.set(innerWidth*pr,innerHeight*pr); camera.aspect=innerWidth/innerHeight; } addEventListener('resize',resize); resize();

/* ---------- running it ---------- */
function go(i,at=0){ if(!W) return; if(sc!==i||at===0){ pic.snap(); fadeT=0; fadeD=.7; } sc=clamp(i,-1,N); st=at; jumped=true; paint(); if(sc>=0&&sc<N) setPlay(true); Sound.cue({t:sc===N?'finale':'go'}); }
let fadeT=9, fadeD=.7, jumped=true;
function setPlay(v){ play=v; q('#bPlay').setAttribute('aria-pressed',v); q('#bPlay').title=v?'إيقاف مؤقت':'تشغيل'; document.body.classList.toggle('paused',!v&&sc>=0&&sc<N); }
const next=()=>sc>=N?go(-1):go(sc+1), prev=()=>{ if(sc>=0&&sc<N&&st>2.5) go(sc); else go(Math.max(-1,sc-1)); };
q('#bNext').onclick=next; q('#bPrev').onclick=prev; q('#bPlay').onclick=()=>{ if(sc<0) go(0); else if(sc>=N) go(0); else setPlay(!play); }; q('#bGo').onclick=()=>go(0); q('#bAgain').onclick=()=>go(0); q('#bSnd').onclick=()=>{ Sound.toggle(); const b=q('#bSnd'); b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true'); }; const full=()=>{ try{ document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{}); }catch(_){} }; q('#bFull').onclick=full;
addEventListener('keydown',e=>{ if(!W||e.ctrlKey||e.metaKey||e.altKey) return; const k=e.key,c=e.code, bt=e.target.closest&&e.target.closest('button'); if(bt&&(k==='Enter'||k===' ')) return; const eat=()=>{ e.preventDefault(); return !e.repeat; }; if(k==='PageDown'||k==='ArrowLeft'||k==='ArrowDown'){ if(eat()) next(); } else if(k==='PageUp'||k==='ArrowRight'||k==='ArrowUp'){ if(eat()) prev(); } else if(k===' '||k==='Enter'){ if(eat()) q('#bPlay').click(); } else if(k==='Home'){ eat(); go(-1); } else if(k==='End'){ eat(); go(N); } else if(/^(Digit|Numpad)[1-6]$/.test(c)) go(+c.slice(-1)-1); else if(c==='KeyF') full(); else if(c==='KeyM') q('#bSnd').click(); else if(c==='KeyH'){ clean=!clean; document.body.classList.toggle('clean',clean); } else if(c==='KeyB'||k==='.') black=black?0:1; });
/* the controls step back while the film runs */
let calm=0; const wake=()=>{ document.body.classList.remove('calm'); clearTimeout(calm); calm=setTimeout(()=>{ if(play) document.body.classList.add('calm'); },3200); }; ['pointermove','pointerdown','keydown'].forEach(n=>addEventListener(n,wake)); wake();

/* ---------- each frame ---------- */
const NIGHT={...HOURS.blue,sunC:[.10,.10,.13],skyC:[.20,.26,.38],artC:[.50,.50,.50],zen:HOURS.blue.zen,hor:HOURS.blue.hor,glow:.26,expo:1.12}, DESK={...NIGHT,sunC:[0,0,0],skyC:[.25,.32,.46],artC:[.56,.55,.55],fogD:.0024,expo:1.24};
const EVE={...NIGHT,sunC:[.17,.19,.26],skyC:[.34,.43,.62],artC:[1.05,1.0,.95],hor:HOURS.sunset.hor.map?HOURS.blue.hor:HOURS.blue.hor}, HRS=[DESK,DESK,DESK,EVE,EVE,EVE]; let Hn=JSON.parse(JSON.stringify(DESK)); const lerpA=(a,b,e)=>{ for(let i=0;i<3;i++) a[i]+=(b[i]-a[i])*e; };
/* the house: bare ground → frame → walls → garden → glass, by the second */
const tauAt=()=>sc<3?-1.3:sc===3?(st<4.8?-1.3:st<7?mix(-.75,.02,ease((st-4.8)/2.2)):st<9.2?mix(.02,1.0,ease((st-7)/2.2)):mix(1.0,2.95,ease((st-9.2)/6.8))):sc===4?mix(2.95,4.95,ease(st/7.5)):4.98;
let lt=0, key='', wasRoom=null, folkL=()=>{};
function step(dt){ t+=dt; U.time.value=t; if(play&&sc>=0&&sc<N){ st+=dt; if(st>=SCENES[sc].d){ if(sc<N-1){ if(SHOTS[sc+1][0].on===undefined&&sc!==3){ pic.snap(); fadeT=0; fadeD=.8; } sc++; st=0; jumped=true; paint(); Sound.cue({t:'go'}); } else { sc=N; st=0; paint(); setPlay(false); Sound.cue({t:'finale'}); } } } else if(sc<0||sc>=N) st+=dt; 
  const R=inRoom(); if(wasRoom!==null&&R!==wasRoom){ if(!jumped){ pic.snap(); fadeT=0; fadeD=1.9; } jumped=true; } 
  const cut=aim(); if(one.over){ const o=one.over; cam.p.copy(L(...o[0])); cam.t.copy(L(...o[1])); cam.f=o[2]; } if(cut&&!jumped){ pic.snap(); fadeT=0; fadeD=.55; } const hard=cut||jumped; if(R!==wasRoom){ wasRoom=R; W.goTo(R?1:0); W.office.visible=R; } jumped=false;
  { const h=R?DESK:light==='auto'?HRS[Math.min(sc,N-1)]:HOURS.day, e=hard?1:1-Math.exp(-.9*dt); for(const n in h){ if(Array.isArray(h[n])) lerpA(Hn[n],h[n],e); else Hn[n]+=(h[n]-Hn[n])*e; } }
  const set=(n,a)=>U[n].value.set(a[0],a[1],a[2]), col=(n,a)=>U[n].value.setRGB(a[0],a[1],a[2]); set('sunC',Hn.sunC); set('skyC',Hn.skyC); U.artC.value.set(Hn.artC[0],Hn.artC[1]*.96,Hn.artC[2]*.88); col('zen',Hn.zen); col('hor',Hn.hor); col('glo',Hn.glo); col('fogC',Hn.fogC); U.fogD.value=Hn.fogD*.9; U.stars.value=0; U.paper.value=0;
  tau=tauAt(); U.tau.value=tau; W.tauV.value=tau; U.fin.value=clamp((tau-4.15)/.7);
  const i=Math.min(sc,N-1), s=R||i===3?0:i===4?7:4, k=R||i===3?0:i===4?(st>5.2?1:0):2, id=s+'/'+k; if(id!==key){ key=id; lt=0; } lt+=dt; B.scan=i===4&&!R?clamp((st-10.3)/3.2):0; B.doc=i===4?(st>2.4?1:0)+(st>4.2?1:0)+(st>14.6?1:0):0; B.word=i===5?Math.max(0,st-6.4):0;
  W.limbs.begin(); boxes.begin(); bx2.begin(); B.s=s; B.k=k; crew.draw(t,R?-9:tau,R?{s:-9,k:0}:B); B.step(dt,t,tau,s,lt,k,lt); B.sparks(crew.sparks,t); if(R) room.draw(Math.max(0,sc),sc<0?0:st,t,dt,hard); else room.hide(); W.limbs.end(); boxes.end(); bx2.end(); folkL();
  camera.position.copy(cam.p); if(!RM&&!R&&sc<N){ camera.position.x+=Math.sin(t*.23)*.05; camera.position.y+=Math.sin(t*.31)*.03; } camera.lookAt(cam.t); const pm=port(); camera.fov=pm?2*Math.atan(Math.tan(cam.f*Math.PI/360)*(sc===2?2.75:sc===0&&st>5.2&&st<9.4?1.95:1.38))*180/Math.PI:cam.f*(camera.aspect<1.5?1+(1.5-camera.aspect)*.5:1); const sys=(sc===4||sc===5||sc>=N)&&!pm?1:0; side+=(sys-side)*(hard?1:1-Math.exp(-1.6*dt)); camera.setViewOffset(innerWidth,innerHeight,innerWidth*.155*side,innerHeight*(pm?.12:R?.03:.05),innerWidth,innerHeight); camera.updateProjectionMatrix();
  const u=pic.u; fadeT+=dt; u.pk.value=RM?0:1-ease(fadeT/fadeD); u.expo.value=Hn.expo; u.glow.value=Hn.glow; u.side.value=0; u.sideK.value=0; const w=sc>=N?ease((st-.2)/1.4):0; u.wash.value=0; u.blur.value=sc<0?.0:w*.9; u.vig.value=.30; u.black.value+=((black?1:0)-u.black.value)*(1-Math.exp(-7*dt));
  if(sc>=0&&sc<N) qa('#bars i').forEach((e,j)=>e.style.transform=`scaleX(${j<sc?1:j===sc?clamp(st/SCENES[sc].d):0})`);
  const p=q('#pct'), s3=SCENES[3], on=sc===3&&st>5.4; if(p._on!==on){ p._on=on; p.classList.toggle('on',on); } if(on){ const v=Math.round(s3.pct*ease((st-5.6)/9.6)); if(p._v!==v){ p._v=v; p.querySelector('b').textContent=v+'%'; } } system(); Sound.tick(); }
let side=0;
let gn=0,gs=0; function govern(ms){ if(ms>300||document.hidden||one.lock) return; gs+=ms; if(++gn<45) return; const a=gs/gn; gn=gs=0; if(a<27) return; if(pr>1.25) pr=1.25; else if(pic.samples>2){ pic.msaa(2); return; } else if(pr>1) pr=1; else if(pr>.8) pr=.8; else if(pr>.62) pr=.62; else return; resize(); }
let last=0; function frame(now){ requestAnimationFrame(frame); const ms=now-last; last=now; if(!W) return; step(clamp(ms/1000,0,.05)); if(one.draw){ W.shadow(); pic.draw(scene,camera); } govern(ms); }
cv.addEventListener('webglcontextlost',e=>{ e.preventDefault(); setTimeout(()=>location.reload(),600); });
const one=window.__one={LOOK,draw:true,lock:false,go,setPlay,camera,scene,renderer,cam,get at(){return {s:sc,st}},get W(){return W},get tau(){return tau},get play(){return play}};
q('#pct span').textContent=SCENES[3].pl;
load(renderer,scene,f=>q('#load i').style.transform=`scaleX(${f})`).then(async w=>{ W=w; B=Story(scene,W); boxes=Boxes(80,scene,W.SS); bx2=Boxes(60,scene,W.SO); { const a=People(...W.folk,scene,W.SS), b=People(...W.folk,scene,W.SO,true); folkL=()=>{ let k=0; k=(wasRoom?b:a).lights(U.gl.value,0); U.glN.value=k; }; crew=Crew(W.limbs,a,boxes); room=Room(W,scene,b,bx2); } try{ await document.fonts.load('700 40px "Sans Arab"'); await document.fonts.load('400 40px "Sans Arab"'); await document.fonts.ready; }catch(_){} room.warm(); const vis=[]; scene.traverse(o=>{ if(!o.visible){ vis.push(o); o.visible=true; } }); try{ await renderer.compileAsync(scene,camera); }catch(_){} vis.forEach(o=>o.visible=false);
  paint(); last=performance.now(); requestAnimationFrame(frame); setTimeout(()=>{ q('#load').classList.add('done'); document.body.classList.add('ready'); },250); one.ready=true; }).catch(e=>{ console.error(e); fail('تعذّر تحميل المشهد. حدّث الصفحة وحاول مرة أخرى.'); });
