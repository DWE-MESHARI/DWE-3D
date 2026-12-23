import * as T from 'three';
import {U,V,load,Picture} from './world.js';
import {Crew} from './crew.js';
import {People,Boxes} from './people.js';
import {HOURS,hourOf,tauOf,poseOf,N,IN,END as Z,HOMEPTS,GATES,NODES,HUB,POSTS,Story,clamp,ease,mix} from './story.js';
import {S,AREAS,TITLE,LEAD,END,LOGO} from './content.js';
import {Sound} from './sound.js';
const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)], esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])), ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]), en=s=>+String(s).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const NUM=/\d+(?:\.\d+)?%/g, keep=s=>esc(s).replace(NUM,m=>`<bdi dir="ltr">${m}</bdi>`), words=t=>keep(t).split(' ').map((w,k)=>`<span class="w"><i style="--d:${k*.05}s">${w}</i></span>`).join(' ');

/* s: 0 the frame · 1–8 the chapters · 9 inside the home · 10 close.  k: step within a stage, or the object looked at inside */
let at={s:-1,k:0}, tour=false, tourT=0, light='auto', hidden=false, black=false, t=0, t0=0, lt=0, kt=0, arrived=false, tau=-1.4, W=null, B=null, crew=null, boxes=null, intro=0;
const nOf=s=>s>=1&&s<=N?S[s-1].steps.length:s===IN?PINS.length:0;
/* at home, every approved output of the first chapter has become a thing one can point at */
const O=S[1].steps.slice(0,5), HOME={ord:'المحور 1',title:'المخرج المعتمد',steps:O.map(x=>({n:x.n,t:x.t,y:x.out}))}, PINS=[V(-1.40,3.75,2.0),V(-5.22,.60,1.02),V(-4.62,.62,1.52),V(-5.1,1.13,1.52),V(-1.46,1.95,1.6)].map((p,j)=>({p,h:O[j]}));

document.querySelectorAll('.logo').forEach(e=>e.innerHTML=LOGO);
const I={prev:'<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',next:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>'};
const arrows=`<button class="rb" data-a="prev" aria-label="السابق">${I.prev}</button><button class="rb" data-a="next" aria-label="التالي">${I.next}</button>`;
const txt=q('#txt'); let lastW='', swT=0, cntT=0;
function swap(h,then){ const o=txt.firstElementChild; clearTimeout(swT); if(o){ o.classList.remove('in'); o.classList.add('out'); } swT=setTimeout(()=>{ txt.innerHTML=h; const e=txt.firstElementChild; if(e){ then(); void e.offsetWidth; e.classList.add('in'); cntT=0; } },o&&!RM?300:0); }
/* one wall, one list: the row being told opens, the others stay in sight */
const more=x=>`${x.x?`<p>${keep(x.x)}</p>`:''}${x.x2?`<p>${keep(x.x2)}</p>`:''}${x.l?`<ul class="who">${x.l.map(y=>`<li>${keep(y)}</li>`).join('')}</ul>`:''}${x.out?`<p class="out"><small>المخرج المعتمد</small>${keep(x.out)}</p>`:''}${x.y?`<p class="out">${keep(x.y)}</p>`:''}${x.cap?`<p class="cap"><b>${keep(x.key)}</b><span>${keep(x.cap)}</span></p>`:''}${x.sub3?`<ul class="tri">${x.sub3.map(y=>`<li><b><bdi dir="ltr">${y[1]}</bdi></b><span>${y[0]}</span></li>`).join('')}</ul>`:''}`;
const row=(x,j,kf,hd)=>`${hd?`<li class="hd" style="--d:${.25+j*.05}s">${hd}</li>`:''}<li class="r" style="--d:${.25+j*.05}s"><button data-k="${j+1}" aria-expanded="false">${kf?`<b>${keep(x.key)}</b>`:x.n?`<b>${x.n}</b>`:''}<span>${keep(x.t)}</span>${x.sub?`<em>${esc(x.sub)}</em>`:x.key&&!kf?`<em>${keep(x.key)}</em>`:''}</button><div class="ex"><div>${more(x)}</div></div></li>`;
const bars=f=>`<ul class="bars">${f.steps.map((x,j)=>`<li><button data-k="${j+1}"><span>${keep(x.t)}</span><em>${keep(x.key)}</em><i><u style="--v:${parseFloat(x.key)/100};--d:${.5+j*.12}s"></u></i></button></li>`).join('')}</ul>`;
const head=f=>`<p class="ord">${f.ord.split(' | ').map((x,j)=>j?`<span>${esc(x)}</span>`:esc(x)).join('')}</p><h2>${words(f.title)}</h2>`;
const foot=g=>`<div class="act">${arrows}${g?`<button class="go" data-a="enter">${g}</button>`:''}<button class="lk" data-a="out">عرض الكل</button></div>`;
function page(s){ if(s===IN) return `<div class="pg pn home few">${head(HOME)}<ol class="rows">${HOME.steps.map((x,j)=>row(x,j)).join('')}</ol>${foot('')}</div>`; const f=S[s-1];
  if(s===1) return `<div class="pg pn intro">${head(f)}<p class="lead">${keep(f.lead)}</p><ol class="rows ph">${AREAS.map(a=>`<li class="r"><div><b>${a[0]}</b><span>${esc(a[1])}</span></div></li>`).join('')}</ol><div class="act">${arrows}</div></div>`;
  if(f.big) return `<div class="pg pn res few">${head(f)}<p class="big"><b data-n="${f.big}"><bdi dir="ltr">${f.big}</bdi></b><span></span></p><h4>${esc(f.head)}</h4>${bars(f)}${foot('')}</div>`;
  const dev=f.steps.findIndex(x=>x.dev); return `<div class="pg pn ${s===7?'kf':''} ${f.steps.length>6?'many':f.steps.length<6?'few':''}">${head(f)}<ol class="rows">${f.steps.map((x,j)=>row(x,j,s===7,j===dev?'للتطوير':'')).join('')}</ol>${foot(s===3?'ابدأ الرحلة':'التفاصيل')}</div>`; }
function mark(e,s,k){ if(!e||!e.classList.contains('pn')) return; e.classList.toggle('sel',!!k); e.querySelectorAll('.rows .r').forEach((l,j)=>{ const c=j===k-1; l.classList.toggle('c',c); l.classList.toggle('past',j<k-1); const b=l.querySelector('button'); if(b) b.setAttribute('aria-expanded',c); }); e.querySelectorAll('.bars li').forEach((l,j)=>l.classList.toggle('c',j===k-1));
  if(e.classList.contains('res')){ const f=S[s-1], v=k?f.steps[k-1].key:f.big, b=e.querySelector('.big b'); if(b.dataset.n!==v||!b._on){ b._on=1; b.dataset.n=v; cntT=0; }  }
  const n=e.querySelector('.r.c .cap b'); if(n&&/^\d+%$/.test(n.textContent)){ n.dataset.n=n.textContent; cntT=0; } }
let shown=-1;
function paint(){ const {s,k}=at, id=s+'/'+k; document.body.dataset.s=s; document.body.dataset.k=k?1:0; if(id===lastW) return; lastW=id; const wall=s>=1&&s<=N||s===IN&&k; document.body.classList.toggle('wall',!!wall);
  qa('#map button').forEach((b,j)=>{ b.setAttribute('aria-current',s===j+1?'step':'false'); b.classList.toggle('d',s>j+1); }); q('#wall').style.setProperty('--p',clamp((s-1+(nOf(s)?k/nOf(s):1))/N));
  if(!wall){ if(shown!==-10-s) swap(s===0?`<div class="pg open"><h2>${words(TITLE)}</h2></div>`:'',()=>{}); shown=-10-s; return; }
  if(shown===s){ mark(txt.querySelector('.pn'),s,k); return; } shown=s; swap(page(s),()=>mark(txt.querySelector('.pn'),at.s,at.k)); }
txt.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; stopTour(); if(b.dataset.k) go(at.s,at.k===+b.dataset.k?0:+b.dataset.k); else ({enter:()=>go(at.s,1),next:fwd,prev:back,out:()=>go(at.s)})[b.dataset.a](); });
q('#map').innerHTML=S.map(f=>`<button type="button" title="${esc(f.title)}">${esc(f.nav)}</button>`).join(''); q('#map').onclick=e=>{ const b=e.target.closest('button'); if(b){ stopTour(); go(qa('#map button').indexOf(b)+1); } };
q('#flat .in').innerHTML=S.map((f,i)=>`<article><p class="fo">${esc(f.ord)}</p><h2>${esc(f.title)}</h2>${f.lead?`<p class="lead">${keep(f.lead)}</p><ol>${AREAS.map(a=>`<li><h3>${a[0]} · ${esc(a[1])}</h3></li>`).join('')}</ol>`:''}${f.big?`<p class="lead"><b>${keep(f.big)}</b> · ${esc(f.head)}</p>`:''}${f.steps.length?`<ol>${f.steps.map(x=>`<li><h3>${x.n?x.n+' · ':''}${x.dev?'للتطوير: ':''}${x.key&&(f.big||i===6)?keep(x.key)+' · ':''}${keep(x.t)}</h3><p>${x.l?x.l.map(keep).join(' · '):keep(x.x||'')}</p>${x.out?`<p><b>المخرج المعتمد:</b> ${keep(x.out)}</p>`:''}${x.cap?`<p><b>${keep(x.key)}</b> ${keep(x.cap)}${x.sub3?' · '+x.sub3.map(y=>y[0]+' '+keep(y[1])).join(' · '):''}</p>`:''}</li>`).join('')}</ol>`:''}</article>`).join('');
const flat=v=>{ document.body.classList.toggle('flat',v); if(v){ stopTour(); q('#flat').scrollTop=0; q('#fBack').focus(); } }; q('#bFlat').onclick=()=>flat(true); q('#fBack').onclick=()=>flat(false);

/* labels held by things in the scene */
const UPV=(p,y)=>V(p.x,p.y+y,p.z), tab=(b,x)=>({b,x}), LB=[...AREAS.map((a,j)=>({s:1,p:HOMEPTS[j],b:a[0],x:a[1],when:1.2+j*.8,h:[34,30,40,36,34,40][j]})),
  ...S[1].steps.slice(0,5).map((x,j)=>({s:2,p:UPV(GATES[j],.12),b:x.n,when:1.6+j*.5,go:j+1,h:12,ks:k=>!k||k===j+1})),
  ...[['العزل المائي',V(4.4,8.0,5.2),30],['الهيكل الإنشائي',V(-3.2,7.7,5.3),46],['سباكة وكهرباء',V(3.7,3.4,5.3),34]].slice(0,0),
  {s:3,p:V(-3.4,7.75,5.3),b:'10',x:'سنوات للهيكل الإنشائي والعزل المائي',when:3.4,ks:k=>k===6,h:44,kt:1},{s:3,p:V(3.9,2.4,5.2),b:'',x:'سنة سباكة وكهرباء',when:4.4,ks:k=>k===6,h:40,kt:1},
  {s:3,p:V(-2.5,3.75,11.8),x:END.w,when:2.0,ks:k=>k===9,kt:1,h:16},
  ...POSTS.map((p,j)=>({s:4,p:UPV(p,.1),b:S[3].steps[j].n,x:S[3].steps[j].t,when:2.2+j*.5,go:j+1,h:[26,76,22,54][j],ks:k=>!k||k===1&&j===0&&0})),
  {s:4,dyn:1,when:1.6,ks:k=>k===4,kt:1,h:22},{s:5,dyn:1,when:1.0,ks:k=>!k,h:22},
  ...[V(-4.7,2.3,13.1),V(1.1,2.3,9.3),V(1.1,2.3,6.9),V(-1.2,8.6,5.2)].map((p,j)=>({s:5,p,t:S[4].steps[j].key,x:S[4].steps[j].t.split(':')[0],when:1.2,ks:k=>k===j+1,kt:1,h:30})),
  ...NODES.map((p,j)=>({s:6,p:UPV(p,2.0),x:S[5].steps[j].t,when:2.4+j*.4,go:j+1,h:[34,22,22,40][j]})),{s:6,p:UPV(HUB,2.0),x:S[5].hub,when:1.0,hub:1,h:30},
  {s:7,dyn:1,when:.8,ks:k=>k===1||k===2,kt:1,h:22},{s:7,p:V(5.1,1.5,17.2),t:'10 أيام',x:'وصول الخدمات',when:3.6,ks:k=>k===3,kt:1,h:34},{s:7,p:V(1,13.6,11.4),t:'90 يوماً',x:'الحد الأقصى القانوني',when:6.0,ks:k=>k===4,kt:1,h:18},
  ...PINS.map((o,j)=>({s:IN,p:o.p,b:o.h.n,x:o.h.t,when:4.6+j*.25,k:j+1,h:[24,28,64,30,30][j]}))].map(l=>l.dyn?{...l,p:V(0,0,0)}:l);
q('#labels').innerHTML=LB.map(l=>{ const h=`<i></i><span>${l.b?`<b>${l.b}</b>`:''}${l.t?`<b class="t">${keep(l.t)}</b>`:''}${l.dyn?'<b class="t dyn"></b>':''}${l.x?`<u>${esc(l.x)}</u>`:''}</span>`, c=`lb ${l.k?'pin':''} ${l.hub?'hub':''}`, y=`style="--h:${l.h||30}px"`; return l.k||l.go?`<button type="button" class="${c}" ${y} ${l.k?`data-k="${l.k}"`:`data-g="${l.go}"`} aria-label="${esc(l.x||l.b)}">${h}</button>`:`<div class="${c}" ${y}>${h}</div>`; }).join(''); const lbs=qa('.lb'); q('#labels').onclick=e=>{ const b=e.target.closest('button'); if(b){ stopTour(); const s=b.dataset.g?at.s:IN, k=+(b.dataset.g||b.dataset.k); go(s,at.k===k?0:k); } };

/* ---------- picture ---------- */
const cv=q('#gl'); let renderer; const fail=m=>{ q('#load').classList.add('done'); q('#fNote').textContent=m; q('#fBack').hidden=true; flat(true); };
try{ renderer=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',stencil:false}); }catch(e){ fail('المتصفح لا يدعم الرسوم ثلاثية الأبعاد، وهذه الرحلة كاملة في عرض مبسّط.'); throw e; }
renderer.outputColorSpace=T.LinearSRGBColorSpace; renderer.toneMapping=T.NoToneMapping; renderer.setClearColor(0xF3ECE1,1); renderer.autoClear=true;
let pr=Math.min(devicePixelRatio||1,innerWidth*(devicePixelRatio||1)>2700?1.25:1.75); const scene=new T.Scene(), camera=new T.PerspectiveCamera(40,1,.08,900), pic=Picture(renderer), port=()=>innerWidth/innerHeight<.95;
function resize(){ renderer.setPixelRatio(pr); renderer.setSize(innerWidth,innerHeight,false); U.px.value.set(innerWidth*pr,innerHeight*pr); camera.aspect=innerWidth/innerHeight; } addEventListener('resize',resize); resize();

/* ---------- camera ---------- */
const UP=V(0,1,0), cs={p:V(-24,2.2,21),t:V(1.5,3,0),f:44}, drag={x:0,y:0,gx:0,gy:0,z:1,gz:1}; let mv=null, dip=0, dipTo=null;
function pose(s,k){ const g=poseOf(s,k), o={p:g.p.clone(),t:g.t.clone(),f:g.f}; if(k&&s>=1&&s<=N&&!g.own&&s!==5&&s!==8){ const n=nOf(s), a=((k-1)/Math.max(1,n-1)-.5)*(s===6?-.34:.5); const d=o.p.clone().sub(o.t).applyAxisAngle(UP,a).multiplyScalar(.90); o.p.copy(o.t).add(d); } else if(s===IN&&k){ const x=PINS[k-1].p; o.t.lerp(x,.72); o.p.lerp(x,k===4||k===5?.22:.34); o.p.y=Math.max(o.p.y,1.55); o.f=50; }
  if(port()&&s!==IN){ const d=o.p.clone().sub(o.t).multiplyScalar(1.12); o.p.copy(o.t).add(d); } return o; }
const E=x=>{ x=clamp(x); return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2; };
const WALK=[V(-2.5,6.5,24),V(1.45,2.35,14.5),V(1.25,1.85,6.2),V(1.2,1.8,2.4),V(1.08,1.8,.7),V(.1,1.8,-1.1),V(-2.6,1.85,-2.0)], DOOR=V(1.1,2.1,2.6);
function aim(from,d){ const g=pose(at.s,at.k), a={p:cs.p.clone(),t:cs.t.clone(),f:cs.f}; let kind='go'; const far=a.p.distanceTo(g.p);
  if(at.s===IN&&from.s!==IN){ if(from.s===N||from.s===Z) kind='in'; else kind='cut'; } else if(from.s===IN&&at.s!==IN) kind='cut';
  if(kind==='cut'&&!RM){ dipTo=g; dip=1; mv=null; return; } mv={a,g,kind,t0:t,d:RM?.01:d||(kind==='in'?9.5:at.s===from.s?2.2:clamp(2.6+far*.07,3,4.6)),c:kind==='in'?new T.CatmullRomCurve3([a.p,...WALK,g.p],false,'centripetal'):null}; }
function camStep(dt){ if(dip>0){ dip-=dt*2.4; if(dipTo&&dip<.5){ cs.p.copy(dipTo.p); cs.t.copy(dipTo.t); cs.f=dipTo.f; dipTo=null; tau=target(); } if(dip<0) dip=0; }
  if(!mv) return; const x=(t-mv.t0)/mv.d, e=mv.kind==='in'?ease(ease(x)*.35+x*.65):E(x), {a,g}=mv;
  if(mv.c){ mv.c.getPointAt(clamp(e),cs.p); const ah=mv.c.getPointAt(clamp(e+.10)); ah.y-=.05; const k=ease((e-.72)/.28); cs.t.lerpVectors(a.t,DOOR,ease(e/.25)).lerp(ah,ease((e-.50)/.12)).lerp(g.t,k); cs.f=mix(mix(a.f,56,ease(e*2)),g.f,k); }
  else { cs.p.lerpVectors(a.p,g.p,e); /* go round the house, never through it */ const c=V(1,0,0), ra=a.p.clone().sub(c).setY(0).length(), rb=g.p.clone().sub(c).setY(0).length(), h=cs.p.clone().sub(c).setY(0), r=h.length()||1, want=mix(ra,rb,e); if(at.s!==IN) { h.multiplyScalar(want/r); cs.p.x=c.x+h.x; cs.p.z=c.z+h.z; } cs.t.lerpVectors(a.t,g.t,e); cs.f=mix(a.f,g.f,e); }
  if(x>=1) mv=null; }

/* ---------- going places ---------- */
const target=()=>tauOf(at.s,at.k);
function go(s,k=0){ if(!W) return; s=clamp(s,0,Z); k=clamp(k,0,nOf(s)); const from=at; if(from.s===s&&from.k===k) return; document.body.classList.add('ready'); at={s,k}; if(from.s!==s){ lt=0; } kt=0; if(tauOf(s,k)!==tau) arrived=false; t0=t; tourT=0; drag.gx=drag.gy=0; drag.gz=1; intro=0; aim(from); paint(); Sound.cue({t:k?'step':s===Z?'finale':'go'}); q('#hint').classList.add('off'); }
function fwd(){ const {s,k}=at; if(k&&k<nOf(s)) go(s,k+1); else if(!k&&(s===IN||s===3)) go(s,1); else if(s>=Z) go(0); else go(s+1); }
function back(){ const {s,k}=at; if(k>1) go(s,k-1); else if(k===1) go(s); else if(s>0) go(s-1); }
qa('#light button').forEach(b=>b.onclick=()=>{ light=b.dataset.l; qa('#light button').forEach(x=>x.setAttribute('aria-pressed',x===b)); });
const stopTour=()=>{ if(tour) setTour(false); }; function setTour(v){ tour=v; tourT=0; q('#bTour').setAttribute('aria-pressed',v); q('#bTour span').textContent=v?'إيقاف العرض':'عرض تلقائي'; if(v&&at.s>=Z) go(0); }
q('#bTour').onclick=()=>setTour(!tour); q('#bOver').onclick=()=>{ stopTour(); go(0); replay(); }; const replay=()=>{ tau=-1.4; lt=kt=0; arrived=false; }; q('#bSnd').onclick=()=>{ Sound.toggle(); const b=q('#bSnd'); b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true'); };
const hide=v=>{ hidden=v; document.body.classList.toggle('clean',v); }; q('#bHide').onclick=()=>hide(true); const full=()=>{ try{ document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{}); }catch(_){} }; q('#bFull').onclick=full;
addEventListener('keydown',e=>{ if(e.ctrlKey||e.metaKey||e.altKey) return; const k=e.key, c=e.code; if(document.body.classList.contains('flat')){ if(k==='Escape'&&!q('#fBack').hidden) flat(false); return; } if(!W||at.s<0) return; const bt=e.target.closest&&e.target.closest('button'); if(bt&&(k==='Enter'||k===' ')) return; const eat=()=>e.preventDefault();
  if(k==='PageDown'||k==='ArrowLeft'||k==='ArrowDown'){ eat(); if(!e.repeat){ stopTour(); fwd(); } } else if(k==='PageUp'||k==='ArrowRight'||k==='ArrowUp'){ eat(); if(!e.repeat){ stopTour(); back(); } }
  else if(k==='Enter'){ eat(); stopTour(); !at.k&&nOf(at.s)?go(at.s,1):fwd(); } else if(k==='Escape'){ if(hidden) hide(false); else if(at.k) go(at.s); }
  else if(k===' '){ eat(); setTour(!tour); } else if(/^(Digit|Numpad)\d$/.test(c)){ stopTour(); const d=+c.slice(-1); if(d) go(d); }  else if(k==='End'){ eat(); go(IN); } else if(k==='Home'){ eat(); go(0); }  else if(c==='KeyH') hide(!hidden); else if(c==='KeyB'||k==='.') black=!black; else if(c==='KeyF') full(); else if(c==='KeyM') q('#bSnd').click(); });
const pts=new Map(); let dn=null, pinch=0; cv.addEventListener('pointerdown',e=>{ if(at.s<0) return; pts.set(e.pointerId,e); dn={x:e.clientX,y:e.clientY,gx:drag.gx,gy:drag.gy,m:0}; try{ cv.setPointerCapture(e.pointerId); }catch(_){} if(document.activeElement&&document.activeElement!==document.body) document.activeElement.blur(); });
cv.addEventListener('pointermove',e=>{ if(pts.has(e.pointerId)) pts.set(e.pointerId,e); if(pts.size===2){ const [a,b]=[...pts.values()], d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY); if(pinch) drag.gz=clamp(drag.gz*pinch/d,.6,1.35); pinch=d; if(dn) dn.m=99; return; }
  if(dn){ const dx=e.clientX-dn.x, dy=e.clientY-dn.y; dn.m=Math.max(dn.m,Math.hypot(dx,dy)); if(dn.m>8){ const l=at.s===IN?.5:1.5; drag.gx=clamp(dn.gx-dx*.0045,-l,l); drag.gy=clamp(dn.gy+dy*.003,-.2,.7); q('#hint').classList.add('off'); } } });
const upP=e=>{ pts.delete(e.pointerId); pinch=0; dn=null; }; cv.addEventListener('pointerup',upP); cv.addEventListener('pointercancel',upP); cv.addEventListener('wheel',e=>{ e.preventDefault(); drag.gz=clamp(drag.gz*Math.exp(e.deltaY*.0008),.6,1.35); },{passive:false});

/* ---------- each frame ---------- */
let H=JSON.parse(JSON.stringify(HOURS.morning)), wash=0, sw=0, isDark=null, lp=V(0,0,0), sd=0; const tmp=V(0,0,0), lerpA=(a,b,e)=>{ for(let i=0;i<3;i++) a[i]+=(b[i]-a[i])*e; };
function step(dt){ t+=dt; U.time.value=t; const {s,k}=at;
  /* the house follows the story: one stage takes about six seconds, a jump never more than seven */
  if(s>=0){ const g=target(), d=g-tau; kt+=dt; if(Math.abs(d)>1e-4){ if(s===0&&tau<0) tau=Math.min(0,tau+dt*(RM?9:.118)); else { const sp=RM?99:Math.max(.22,Math.abs(d)/1.5)*clamp(.35+(t-t0)*.6); tau+=Math.sign(d)*Math.min(Math.abs(d),sp*dt); } } if(!arrived&&Math.abs(g-tau)<.35&&s!==0) arrived=true; if(arrived||s===0) lt+=dt; }
  U.tau.value=tau; W.tauV.value=tau; U.fin.value=clamp((tau-4.15)/.7);
  { const h=HOURS[light==='day'?(s===IN?'inside':'day'):light==='night'?'night':hourOf(s,k)], e=RM||dip>.4?1:1-Math.exp(-.9*dt); for(const n in h){ if(Array.isArray(h[n])) lerpA(H[n],h[n],e); else H[n]+=(h[n]-H[n])*e; } }
  const set=(n,a)=>U[n].value.set(a[0],a[1],a[2]), col=(n,a)=>U[n].value.setRGB(a[0],a[1],a[2]); set('sunC',H.sunC); set('skyC',H.skyC); U.artC.value.set(H.artC[0],H.artC[1]*.96,H.artC[2]*.88); col('zen',H.zen); col('hor',H.hor); col('glo',H.glo); col('fogC',H.fogC); U.fogD.value=H.fogD*.9; U.stars.value=H.stars; U.paper.value=0;
  W.limbs.begin(); boxes.begin(); B.s=s; B.k=k; crew.draw(t,tau,B); B.step(dt,t,tau,s,lt,k,kt); B.sparks(crew.sparks,t); W.limbs.end(); boxes.end();
  /* camera */
  if(s===0&&intro>0&&!mv){ intro=Math.max(0,intro-dt/12.5); const e=ease(1-intro), g=pose(0,0), a=mix(-.95,0,e), d=g.p.clone().sub(g.t).applyAxisAngle(UP,a).multiplyScalar(mix(.70,1,e)); cs.p.copy(g.t).add(d); cs.p.y=mix(1.7,g.p.y,ease((e-.15)/.85)); cs.t.copy(g.t); cs.t.y=mix(2.4,g.t.y,e); cs.f=mix(50,g.f,e); }
  camStep(dt); for(const [a,b] of [['x','gx'],['y','gy'],['z','gz']]) drag[a]+=(drag[b]-drag[a])*(1-Math.exp(-6*dt)); const off=tmp.copy(cs.p).sub(cs.t), ln=off.length(), sway=RM||mv||intro>0?0:Math.min(1,(t-t0-2)/6); const yaw=drag.x+(sway>0?Math.sin((t-t0)*.13)*(s===IN?.05:.10)*sway:0); let el=Math.asin(clamp(off.y/ln,-1,1))+drag.y, hx=Math.atan2(off.x,off.z)+yaw; el=clamp(el,-.10,1.4);
  if(mv&&mv.kind==='in'){ camera.position.copy(cs.p); camera.lookAt(cs.t); } else if(s===IN){ const d=off.clone().negate().applyAxisAngle(UP,-yaw); d.y-=drag.y*ln*.6; camera.position.copy(cs.p).addScaledVector(d,(1-drag.z)*.4); camera.lookAt(cs.p.clone().add(d)); } else { off.set(Math.sin(hx)*Math.cos(el),Math.sin(el),Math.cos(hx)*Math.cos(el)).multiplyScalar(ln*drag.z); camera.position.copy(cs.t).add(off); if(camera.position.y<.6) camera.position.y=.6; camera.lookAt(cs.t); }
  const pm=port(); camera.fov=pm?2*Math.atan(Math.tan(cs.f*Math.PI/360)*(s===IN?1.25:1.7))*180/Math.PI:cs.f*(camera.aspect<1.5?1+(1.5-camera.aspect)*.55:1); const inside=s===IN; const want=hidden||s===Z||s<0||(inside&&!k)?0:1, wl=s>=1&&s<=N||inside&&k; sd+=(want-sd)*(1-Math.exp(-1.7*dt)); sw+=((wl?1:0)-sw)*(1-Math.exp(-1.9*dt)); if(!pm) camera.fov*=1+.10*sw*sd; camera.setViewOffset(innerWidth,innerHeight,pm?0:innerWidth*mix(.07,.185,sw)*sd,pm?innerHeight*mix(-.04,.215,sw)*sd:-innerHeight*(inside?0:.02)*sd,innerWidth,innerHeight); camera.updateProjectionMatrix();
  const u=pic.u; wash+=((s===Z?1:0)-wash)*(1-Math.exp(-1.5*dt)); u.expo.value=H.expo; u.glow.value=H.glow; u.side.value=0; u.sideK.value=0; u.wash.value=ease(wash); u.blur.value=ease(wash); u.vig.value=mix(.22,.42,H.dark); const bk=Math.max(black?1:0,dip>0?1-Math.abs(dip-.5)*2:0); u.black.value=dip>0?bk:u.black.value+(bk-u.black.value)*(1-Math.exp(-7*dt));
  const dk=H.dark>.5&&wash<.5; if(dk!==isDark){ isDark=dk; document.body.classList.toggle('dark',dk); }
  labels(); count(dt); if(tour){ const wait=s===0?14:s===IN?(k?6:9):s===3?(k?[0,7,8,8,10,10.5,8,8,9,8][k]:7):s===1||s===8?12:s===7?13:11; if(s===0?1:arrived&&!mv) tourT+=dt; q('#bTour').style.setProperty('--p',clamp(tourT/wait)); if(tourT>wait){ if(s===Z) setTour(false); else fwd(); } } else q('#bTour').style.setProperty('--p',0); Sound.tick(); }
/* a percentage climbs to its value as the outline of the plot does */
function count(dt){ const b=txt.querySelector('.big [data-n],.r.c .cap [data-n]'); if(!b||cntT<0) return; const m=b.dataset.n.match(/^(\d+(?:\.(\d))?)%$/); if(!m){ cntT=-1; return; } cntT+=dt; const v=+m[1], x=clamp((cntT-.4)/1.9); b.innerHTML=`<bdi dir="ltr">${(v*(1-Math.pow(1-x,3))).toFixed(m[2]?1:0)}%</bdi>`; if(x>=1) cntT=-1; }
function labels(){ camera.updateMatrixWorld(); const pm=port(), wx=document.body.classList.contains('wall')&&!pm?innerWidth-q('#wall').offsetWidth:innerWidth; LB.forEach((l,j)=>{ const e=lbs[j]; let on=!hidden&&at.s===l.s&&(l.kt&&at.k?kt:lt)>l.when&&!(mv&&(mv.kind==='in'||(t-mv.t0)/mv.d<.55))&&(l.ks?l.ks(at.k):true)&&!(l.s===1&&pm); if(on){ if(l.dyn){ l.p.copy(B.tip); const v=at.s===5?S[4].big:at.s===4?'88%':S[6].steps[at.k-1].key, d=e.querySelector('.dyn'), n=Math.min(parseFloat(v),B.pf*100); const x=`${n.toFixed(/\./.test(v)?1:0)}%`; if(d._x!==x){ d._x=x; d.innerHTML=`<bdi dir="ltr">${x}</bdi>`; } }
    lp.copy(l.p).project(camera); const x=(lp.x+1)/2*innerWidth, y=(1-lp.y)/2*innerHeight; on=lp.z<1&&x>14&&x<wx-14&&y>70&&y<innerHeight-50; const w=(e._w||(e._w=e.querySelector('span').offsetWidth))/2+12; if(l.dyn) e._w=0; e.style.setProperty('--dx',(x<w?w-x:x>wx-w?wx-w-x:0).toFixed(0)+'px'); const c=!!at.k&&(l.k||l.go)===at.k; e.classList.toggle('c',c); e.classList.toggle('dm',!!at.k&&!l.hub&&!!(l.k||l.go)&&!c); e.classList.toggle('mini',pm&&(!!l.k||l.s===4||l.s===6&&!!at.k&&!c)); e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; } if(e._on!==on){ e._on=on; e.classList.toggle('on',on); } }); }
let gn=0,gs=0; function govern(ms){ if(ms>300||document.hidden||one.lock) return; gs+=ms; if(++gn<45) return; const a=gs/gn; gn=gs=0; if(a<27) return; if(pr>1.25) pr=1.25; else if(pic.samples>2){ pic.msaa(2); return; } else if(pr>1) pr=1; else if(pr>.8) pr=.8; else if(pr>.62) pr=.62; else return; resize(); }
let last=0; function frame(now){ requestAnimationFrame(frame); const ms=now-last; last=now; if(!W||document.body.classList.contains('flat')) return; step(clamp(ms/1000,0,.05)); if(one.draw){ W.shadow(); pic.draw(scene,camera); } govern(ms); }
cv.addEventListener('webglcontextlost',e=>{ e.preventDefault(); setTimeout(()=>location.reload(),600); });
const one=window.__one={draw:true,lock:false,go,fwd,back,get at(){return at},camera,cs,renderer,scene,get W(){return W},get tau(){return tau},set tau(v){tau=v},get lt(){return lt},get mv(){return mv},setTour,get tour(){return tour}};
load(renderer,scene,f=>q('#load i').style.transform=`scaleX(${f})`).then(async w=>{ W=w; B=Story(scene,W); boxes=Boxes(80,scene,W.SS); crew=Crew(W.limbs,People(...W.folk,scene,W.SS),boxes); try{ await document.fonts.ready; }catch(_){} const vis=[]; scene.traverse(o=>{ if(!o.visible){ vis.push(o); o.visible=true; } }); try{ await renderer.compileAsync(scene,camera); }catch(_){} vis.forEach(o=>o.visible=false);
  at={s:0,k:0}; intro=1; last=performance.now(); requestAnimationFrame(frame); setTimeout(()=>{ q('#load').classList.add('done'); document.body.classList.add('ready'); },200); setTimeout(paint,RM?0:2600); one.ready=true; }).catch(e=>{ console.error(e); fail('تعذّر تحميل المشهد ثلاثي الأبعاد، وهذه الرحلة كاملة في عرض مبسّط.'); });
