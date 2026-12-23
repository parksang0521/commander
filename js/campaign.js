/* ---------- 캠페인: 전선 북쪽 적 기지들 + 진행 저장 ----------
   적 기지는 우리 기지(원점) 북쪽(-z) 30~68km, 동서 70km에 흩어져 있다. 자리는 theater.js TH_SITE.
   타격 작전이 성공하면 표적의 남은 전력(HP)이 깎이고, 0이 되면 파괴(검게 그을리고 무너진 모습 + 연기)된다.
   진행 상황은 localStorage 'f15camp'에 저장 → 게임을 다시 켜도 파괴된 기지 · 전과 · 작전 기록이 남는다. */
const CAMPKEY='f15camp';
const ENTYPE={air:{n:'비행장',hp:200,ic:'✈'},art:{n:'포병 진지',hp:100,ic:'💥'},mlrs:{n:'로켓포병 진지',hp:90,ic:'🚀'},msl:{n:'탄도미사일 기지',hp:150,ic:'☢'},sam:{n:'방공미사일 기지',hp:90,ic:'📡'},
  nav:{n:'해군 기지',hp:150,ic:'⚓'},cmd:{n:'지휘소',hp:130,ic:'🏛'},army:{n:'기갑부대 집결지',hp:120,ic:'🛡'},dep:{n:'보급 기지',hp:100,ic:'📦'},rad:{n:'레이더 기지',hp:70,ic:'📡'}};
// [id, 이름, 종류, 효과(msl: 미사일 공습 줄어듦 · air: 적기 침투 줄어듦), 바다 방향(해군: -1 서쪽 · 1 동쪽)] — 자리 · 땅 모양은 theater.js TH_SITE (2026-12-23: 전선을 따라 동서 70km로 넓게)
const ENEMY=[
  ['ab1','서부 전방 비행장','air','air'],['ab2','중부 전술 비행장','air','air'],['ab3','동부 전술 비행장','air','air'],['ab4','후방 주력 비행장','air','air'],
  ['ar1','서부 산악 갱도 포병 진지','art'],['ar2','중부 야전 포병 진지','art'],['ar3','동부 산악 갱도 포병 진지','art'],['ar4','서해안 해안포 진지','art'],
  ['ml1','서부 로켓포병 진지','mlrs'],['ml2','중부 로켓포병 진지','mlrs'],['ml3','동부 장거리 로켓포병 진지','mlrs','msl'],
  ['ms1','서부 산악 탄도미사일 기지','msl','msl'],['ms2','중부 지하 탄도미사일 기지','msl','msl'],['ms3','동부 이동식 미사일 은폐 진지','msl','msl'],
  ['sa1','전방 방공미사일 기지','sam'],['sa2','장거리 방공미사일 기지','sam'],['sa3','동부 방공미사일 기지','sam'],
  ['nv1','동북 해안 잠수함 기지','nav',null,1],['nv2','서해안 함대 기지','nav',null,-1],['nv3','카론 만 고속정 기지','nav',null,1],
  ['cm1','지하 지휘 벙커','cmd'],['cm2','전방 군단 지휘소','cmd'],['ay1','기갑사단 집결지','army'],['ay2','기계화보병 집결지','army'],
  ['dp1','산악 탄약 저장소','dep'],['dp2','유류 저장 기지','dep'],['rd1','서부 산정 조기경보 레이더','rad'],['rd2','동부 산정 감시 레이더','rad']
].map(([id,nm,ty,eff,sea])=>{const [x,z,lf]=TH_SITE[id];return {id,nm,ty,x,z,lf,gy:lf==='peak'?TH_PEAK:0,eff:eff||null,sea:sea||0,max:ENTYPE[ty].hp,hp:ENTYPE[ty].hp,g:null,fx:null};});
const ENBY={};ENEMY.forEach(e=>ENBY[e.id]=e);
/* 저장 · 불러오기 */
let CAMP={v:1,day:1,hp:{},log:[],st:{}},STOCK=null;   // STOCK: 탄약고 재고 (arms.js가 채움 · CAMP.ammo로 저장)
try{const q=JSON.parse(localStorage.getItem(CAMPKEY)||'null');if(q&&q.v===1)CAMP=Object.assign(CAMP,q);}catch(e){}
for(const e of ENEMY)if(CAMP.hp[e.id]!=null)e.hp=Math.max(0,Math.min(e.max,+CAMP.hp[e.id]||0));
for(const k of['kill','icp','icpN','hit','opOk','opFail'])if(CAMP.st[k]!=null)WAR[k]=CAMP.st[k];
function campSave(){if(campSave.off)return;CAMP.hp={};for(const e of ENEMY)if(e.hp<e.max)CAMP.hp[e.id]=e.hp;CAMP.st={};for(const k of['kill','icp','icpN','hit','opOk','opFail'])CAMP.st[k]=WAR[k]||0;if(STOCK)CAMP.ammo=Object.assign({},STOCK);CAMP.t=Date.now();
  try{localStorage.setItem(CAMPKEY,JSON.stringify(CAMP));}catch(e){}}
function campLog(t){CAMP.log.unshift({d:CAMP.day,t});if(CAMP.log.length>40)CAMP.log.length=40;campSave();}
function campReset(){campSave.off=1;try{localStorage.removeItem(CAMPKEY);}catch(e){}toast('캠페인 기록을 지웠습니다 — 처음부터 다시 시작합니다');setTimeout(()=>location.reload(),900);}
addEventListener('pagehide',campSave);document.addEventListener('visibilitychange',()=>{if(document.hidden)campSave();});
const enAlive=()=>ENEMY.filter(e=>e.hp>0),enDead=()=>ENEMY.filter(e=>e.hp<=0);
// 작전 표적 목록(지휘 화면의 '표적' 버튼들) = 아직 파괴되지 않은 적 기지
function campTargets(){TARGETS.length=0;for(const e of enAlive())TARGETS.push(e);if(CMD.op)CMD.op.tgt=null;}
// 적 전력이 줄면 미사일 공습 · 적기 침투 빈도가 줄어듦
function campEffects(){const fr=k=>{const L=ENEMY.filter(e=>e.eff===k);return L.reduce((s,e)=>s+e.hp,0)/Math.max(1,L.reduce((s,e)=>s+e.max,0));};WAR.mMul=.3+.7*fr('msl');WAR.aMul=.3+.7*fr('air');}
/* 타격 결과: 폭탄을 떨군 기체 수 · 기종(폭격기는 셈) 만큼 피해 */
function campHit(O,mf){const e=O.tgt;if(!e||!e.id||e.hp<=0)return;let dmg=0;
  for(const F of mf)for(const J of F.order)if(J.passes>0)dmg+=J.home&&J.home.big?110:42;
  dmg=Math.round(Math.max(30,dmg)*(.85+Math.random()*.3));if(e.sof){dmg=Math.round(dmg*1.5);e.sof=0;}const was=e.hp;e.hp=Math.max(0,e.hp-dmg);campCraters(e);
  if(e.hp<=0){campRuin(e);campTargets();campLog(`💥 ${e.nm} 완전 파괴 (작전 '${O.code}')`);
    setTimeout(()=>radioAll('작전사령부',`${e.nm} 완전 파괴 확인! 적 ${ENTYPE[e.ty].n} 무력화. 남은 적 기지 ${enAlive().length}곳.`),6500);}
  else{campLog(`🎯 ${e.nm} 타격 — 남은 전력 ${Math.round(e.hp/e.max*100)}% (작전 '${O.code}')`);
    setTimeout(()=>radioAll('작전사령부',`전과 분석 — ${e.nm} 피해 ${Math.round((was-e.hp)/e.max*100)}%, 남은 전력 ${Math.round(e.hp/e.max*100)}%. 재타격이 필요하다.`),6500);}
  campEffects();
  if(e.eff==='msl')setTimeout(()=>radioAll('작전사령부','적 미사일 전력 감소 — 미사일 공습 빈도가 줄어들 것이다.'),11000);
  if(e.eff==='air')setTimeout(()=>radioAll('작전사령부','적 항공 전력 감소 — 적기 침투 빈도가 줄어들 것이다.'),11000);
  if(!enAlive().length)setTimeout(()=>radioAll('작전사령부','🎖 단장님, 전선 이북 적 군사기지 전부 무력화! 캠페인 승리입니다!'),15000);}
function campOpFail(O){campLog(`❌ 작전 '${O.code}' 실패${O.tgt?` — ${O.tgt.nm}`:''}`);}
/* 날짜: 새벽 6시를 지날 때마다 작전 하루가 지남 */
let campPrevTOD=TOD,campSaveT=0;
function campTick(dt){if(!st.playing)return;if(campPrevTOD<6&&TOD>=6&&TOD<7){CAMP.day++;radioAll('작전사령부',`작전 ${CAMP.day}일차 아침입니다. 남은 적 기지 ${enAlive().length}곳.`);campSave();}campPrevTOD=TOD;
  campSaveT+=dt;if(campSaveT>15){campSaveT=0;campSave();}}
/* 화면에 쓰는 글 */
function campBar(){return ` │ 🎯 적 기지 파괴 ${enDead().length}/${ENEMY.length} │ 📅 ${CAMP.day}일차`;}
function campSummary(){const d=enDead().length;let h=`<div class="cur" style="color:#dfe6ec">📅 작전 <b>${CAMP.day}일차</b> · 적 기지 <b style="color:#ff8a76">${d}/${ENEMY.length}</b> 파괴 · 작전 ${WAR.opOk}성공 ${WAR.opFail}실패 · 격추 ${WAR.kill} · 요격 ${WAR.icp}</div>`;
  if(CAMP.log.length)h+=`<div class="cur" style="max-height:120px;overflow:auto">${CAMP.log.slice(0,8).map(l=>`${l.d}일차 · ${l.t}`).join('<br>')}</div>`;
  else h+=`<div class="cur">아직 기록이 없습니다. 지휘(K) → 적 표적 타격으로 북쪽 적 기지를 공격하세요. 진행 상황은 자동 저장됩니다.</div>`;return h;}
/* ---------- 3D: 북쪽 땅 · 바다 · 전선 + 적 기지 모형 ---------- */
const EM={con:M(0x86837a,.95,0),dk:M(0x0b0c0d,.95,0),olive:M(0x4b5434,.85,.1),hill:M(0x56603f,1,0),earth:M(0x7a6a4c,1,0),steel:M(0x6a7074,.6,.4),
  grey:M(0x6f767c,.7,.3),white:M(0xd8d8d2,.8,0),rw:M(0x37393b,.95,0),char:M(0x1a1817,1,0),crater:M(0x24201c,1,0),pad:M(0x756a4e,1,0),road:M(0x8a7d60,1,0),rock:M(0x6f6758,1,0),
  net:M(0xffffff,1,0,{side:THREE.DoubleSide,map:canvasTex(128,128,(g,w)=>{g.fillStyle='#4c5636';g.fillRect(0,0,w,w);for(let i=0;i<150;i++){g.fillStyle=['#39432a','#5f6942','#6d6646','#2f3823'][i%4];g.beginPath();g.ellipse(Math.random()*w,Math.random()*w,4+Math.random()*9,3+Math.random()*6,Math.random()*3,0,7);g.fill();}},[2,2])})};
krMountains();   // 2026-12-23: 산맥 · 들판 · 적 기지 주변 지형 (theater.js)
const eb=(g,w,h,d,m,x,y,z,ry)=>{const b=box(w,h,d,m,x,y,z,g);if(ry)b.rotation.y=ry;return b;};
const ecyl=(g,a,b,h,m,x,y,z,rx,rz,s=12)=>{const c=cyl(a,b,h,m,s);c.position.set(x,y,z);if(rx)c.rotation.x=rx;if(rz)c.rotation.z=rz;g.add(c);return c;};
const eGrp=(g,x,z,ry,y=0)=>{const t=new THREE.Group();t.position.set(x,y,z);t.rotation.y=ry||0;g.add(t);return t;};
const eJet=(g,x,z,ry)=>{const j=eGrp(g,x,z,ry);eb(j,1.6,1.6,15,EM.grey,0,1.5,0);eb(j,9,.25,4,EM.grey,0,1.5,-1.5);eb(j,4,.2,2,EM.grey,0,1.6,-6.5);eb(j,.3,3,2.4,EM.grey,0,3,-6.5);};
const eTruck=(g,x,z,ry,top)=>{const t=eGrp(g,x,z,ry);eb(t,2.6,.5,9,EM.olive,0,1.1,0);eb(t,2.6,2.1,2.3,EM.olive,0,2.1,3.3);eb(t,2.3,.8,.1,EM.dk,0,2.7,4.46);for(const wz of[-3.2,-1.7,2.8])for(const s of[-1,1])ecyl(t,.55,.55,.4,EM.dk,s*1.2,.55,wz,0,PI/2,10);if(top)top(t);else eb(t,2.5,1.7,5.6,EM.olive,0,2.2,-1.5);return t;};
const eTank=(g,x,z,ry)=>{const t=eGrp(g,x,z,ry);eb(t,3.6,1,7,EM.olive,0,1.1,0);for(const s of[-1,1])eb(t,.6,.9,7.2,EM.dk,s*1.5,.55,0);ecyl(t,1.25,1.5,.9,EM.olive,0,2,-.3,0,0,10);ecyl(t,.11,.13,5,EM.dk,0,2.1,3.4,PI/2);};
// 자주포: 궤도 차체 + 포탑 + 긴 포신(고각)
const eGun=(g,x,z,ry,el=.5)=>{const t=eGrp(g,x,z,ry);eb(t,3.4,1.2,8,EM.olive,0,1.2,0);for(const s of[-1,1])eb(t,.55,.95,8.1,EM.dk,s*1.5,.55,0);eb(t,3,1.6,3.8,EM.olive,0,2.6,-1.6);const b=eGrp(t,0,0,0,2.8);b.rotation.x=-el;ecyl(b,.14,.18,8,EM.steel,0,0,4.2,PI/2);ecyl(b,.24,.24,.7,EM.steel,0,0,8.2,PI/2);};
const eNet=(g,x,z,w=15,h=5,ry=0)=>{const q=new THREE.CylinderGeometry(w*.3,w*.62,h,7,1),n=new THREE.Mesh(q,EM.net);n.position.set(x,h/2,z);n.rotation.y=ry+x*.1;g.add(n);return n;};   // 위장망
const eBerm=(g,x,z,ry,w=12,d=15,h=3)=>{const t=eGrp(g,x,z,ry),L=(len,px,pz,r)=>{const c=new THREE.CylinderGeometry(.9,3.4,h,4,1);c.rotateY(PI/4);c.scale(len/4.2,1,1);const m=new THREE.Mesh(c,EM.earth);m.position.set(px,h/2,pz);m.rotation.y=r;t.add(m);};L(d,-w/2-1,0,PI/2);L(d,w/2+1,0,PI/2);L(w+6,0,-d/2-1,0);return t;};   // 흙 방벽(ㄷ자)
const eHut=(g,x,z,w,d,ry)=>{const t=eGrp(g,x,z,ry);eb(t,w,5,d,EM.con,0,2.5,0);eb(t,w+1,.5,d+1,EM.steel,0,5.2,0);for(let i=-2;i<=2;i++)eb(t,w/9,1.4,.1,EM.dk,i*w/5.4,3,d/2+.05);eb(t,2,2.8,.12,EM.dk,w*.42,1.4,d/2+.06);return t;};
const eBunker=(g,x,z,ry,w=16)=>{const t=eGrp(g,x,z,ry),c=new THREE.CylinderGeometry(w*.42,w*.75,5,8,1),m=new THREE.Mesh(c,EM.hill);m.position.y=2.5;t.add(m);eb(t,w*.4,3.6,3,EM.con,0,1.8,w*.6);eb(t,w*.24,2.7,.2,EM.dk,0,1.35,w*.6+1.55);return t;};   // 반지하 벙커(흙 덮음)
// 갱도 입구: 산비탈 절벽에 콘크리트 옹벽 + 강철문/어두운 굴 + 앞마당
const eTunnel=(g,x,z,w=11,h=9,open=true)=>{const t=eGrp(g,x,z,0);eb(t,w+13,h+5,7,EM.con,0,(h+5)/2,-2.5);eb(t,w+15,1.4,9,EM.con,0,h+5.4,-2);for(const s of[-1,1]){const q=eb(t,2,h*.8,16,EM.con,s*(w/2+9),h*.4,7);q.rotation.y=s*.42;}
  eb(t,w,h,.4,open?EM.dk:EM.steel,0,h/2,1.1);if(open){eb(t,w*.46,h-.4,1,EM.steel,-w*.76,h/2,1.6);eb(t,w*.46,h-.4,1,EM.steel,w*.76,h/2,1.6);}else for(const q of[-.25,.25])eb(t,.3,h,.6,EM.dk,w*q,h/2,1.3);
  for(let i=0;i<7;i++){const r=new THREE.Mesh(new THREE.IcosahedronGeometry(3+((i*37)%5),0),EM.rock);r.position.set(-w-10+i*(w+10)/3,h+4+((i*13)%4),-6);r.scale.y=.7;t.add(r);}eb(t,w+8,.2,46,EM.con,0,.12,24);return t;};
const eTrench=(g,x,z,n,ry)=>{const t=eGrp(g,x,z,ry);for(let i=0;i<n;i++){const s=i%2?1:-1;eb(t,15,.25,2,EM.dk,i*13-n*6.5,.12,0,s*.42);eb(t,15,1.1,1.6,EM.earth,i*13-n*6.5,.5,2.2,s*.42);}};
const eFence=(g,w,d)=>{for(const [a,b,x,z] of[[w,.5,0,-d/2],[w,.5,0,d/2],[.5,d,-w/2,0],[.5,d,w/2,0]])eb(g,a,2.6,b,EM.steel,x,1.3,z);for(const sx of[-1,1])for(const sz of[-1,1]){eb(g,2.6,7,2.6,EM.con,sx*w/2,3.5,sz*d/2);eb(g,4,2.4,4,EM.dk,sx*w/2,8,sz*d/2);}};   // 울타리 + 망루
const eAAA=(g,x,z)=>{const t=eGrp(g,x,z,x);ecyl(t,5.5,7,1.6,EM.earth,0,.8,0,0,0,12);ecyl(t,1.2,1.5,1.2,EM.olive,0,2,0);for(const s of[-.4,.4]){const c=ecyl(t,.12,.14,5,EM.dk,s,3.4,1.6,PI/2-.7);}};   // 대공포
const eTel=(g,x,z,ry,up,long=16)=>{const t=eGrp(g,x,z,ry);eb(t,3.1,1.1,long,EM.olive,0,1.6,0);eb(t,3.1,2,2.8,EM.olive,0,2.6,long/2-1);eb(t,2.8,.8,.1,EM.dk,0,3.1,long/2+.42);for(let i=0;i<5;i++)for(const s of[-1,1])ecyl(t,.75,.75,.6,EM.dk,s*1.35,.75,-long/2+1.8+i*(long-4)/4,0,PI/2,10);
  const m=eGrp(t,0,0,0,3);if(up){m.position.set(0,1.4,-long/2-.6);m.rotation.x=-PI/2;}const L=long*.86;ecyl(m,.62,.62,L*.78,EM.white,0,0,up?L*.42:-1,PI/2);const c=new THREE.Mesh(new THREE.ConeGeometry(.62,L*.22,12),EM.olive);c.rotation.x=PI/2;c.position.z=(up?L*.42:-1)+L*.5;m.add(c);if(up)for(const a of[0,1,2,3]){const f=eb(m,.1,1.3,1.4,EM.olive,0,0,.8);f.position.set(Math.cos(a*PI/2)*.9,Math.sin(a*PI/2)*.9,.8);f.rotation.z=a*PI/2-PI/2;}return t;};
const EBLD={
  air(g){eb(g,46,.4,2600,EM.rw,0,.2,0);for(let i=0;i<40;i++)eb(g,1,.1,30,EM.white,0,.45,-1250+i*64);for(const s of[-1,1])for(let k=0;k<6;k++)eb(g,2.4,.1,40,EM.white,(k-2.5)*6,.45,s*1260);eb(g,22,.3,2000,EM.con,95,.15,0);for(const z of[-900,0,900])eb(g,95,.3,20,EM.con,47,.15,z);
    for(let i=0;i<10;i++){const x=175+(i%2)*85,z=-760+i*165,t=eGrp(g,x,z,-PI/2);ecyl(t,13,13,30,EM.hill,0,0,0,PI/2,0,16);eb(t,20,11,.6,EM.con,0,5.5,15.2);eb(t,14,8,.7,EM.dk,0,4,15.4);eb(g,60,.25,16,EM.con,x-45,.14,z);}   // 흙 덮은 엄체호
    eb(g,70,.3,330,EM.con,-75,.16,-100);for(let i=0;i<8;i++)eJet(g,-75,-240+i*38,PI/2);eb(g,9,22,9,EM.con,-150,11,-200);eb(g,13,4,13,EM.dk,-150,24,-200);eb(g,15,1,15,EM.con,-150,26.5,-200);
    for(let i=0;i<4;i++)eHut(g,-190,60+i*45,44,18,PI/2);eb(g,70,14,50,EM.grey,-190,7,-430);eb(g,70,14,50,EM.grey,-190,7,-350);for(let i=0;i<4;i++)ecyl(g,9,9,8,EM.white,-230-(i%2)*26,4,300+(i>>1)*26);for(const [x,z] of[[-130,-900],[150,1050],[-120,900],[330,0]])eAAA(g,x,z);},
  art(g,e){if(e.lf==='gal'){for(let i=0;i<6;i++){const x=-250+i*100;eTunnel(g,x,-92,10,8);if(i%3!==1)eGun(g,x,-52,(i-2.5)*.04,.6);eb(g,12,1.6,1.6,EM.earth,x,.8,-28);}   // 갱도 포병: 굴에서 나와 쏘고 다시 들어감
      for(let i=0;i<5;i++)eTruck(g,-170+i*85,60,1.4);eBunker(g,-260,120,.4);eBunker(g,240,130,-.4);eHut(g,60,150,34,14,0);eHut(g,-60,150,34,14,0);for(const x of[-300,300])eAAA(g,x,40);eTrench(g,0,230,16,0);}
    else{for(let i=0;i<8;i++){const a=-1.15+i*.33,x=Math.sin(a)*210,z=110-Math.cos(a)*230,t=eGrp(g,x,z,PI-a*.25);ecyl(t,11,13.5,2.2,EM.earth,0,1.1,0,0,0,16);ecyl(t,9.6,9.6,.2,EM.pad,0,2.25,0,0,0,16);const u=eGrp(t,0,0,0,1.6);eGun(u,0,0,0,.75);if(i%2)eNet(t,0,-1,17,6);eBunker(g,x*1.22,z-24,-a,9);}
      eBunker(g,0,40,0,18);for(let i=0;i<5;i++){eTruck(g,-90+i*44,150,.5);if(i%2)eNet(g,-90+i*44,150,14,5.4);}for(const x of[-240,240])eAAA(g,x,170);eTrench(g,0,250,18,0);}},
  mlrs(g,e){const big=e.id==='ml3';for(let i=0;i<9;i++){const x=-240+(i%5)*120+(i>4?60:0),z=i<5?-90+Math.abs(i-2)*34:60,ry=PI+(i-4)*.05;eBerm(g,x,z,ry+PI,13,17);eTruck(g,x,z,ry,t=>{const p=eGrp(t,0,-1,0,3.1);p.rotation.x=-.75;if(big)for(const s of[-.75,.75])ecyl(p,.66,.66,7,EM.olive,s,.2,0,PI/2);else{eb(p,2.6,1.5,4.6,EM.steel,0,.2,0);for(let k=0;k<12;k++)ecyl(p,.15,.15,.1,EM.dk,-1+(k%4)*.66,-.25+(k/4|0)*.45,2.33,PI/2,0,8);}});if(i%3===1)eNet(g,x,z,17,6.2);}
    for(let i=0;i<4;i++){eTruck(g,-120+i*80,170,PI/2);eNet(g,-120+i*80,170,14,5.2);}eBunker(g,-230,190,.6,18);eBunker(g,230,190,-.6,18);eHut(g,0,240,36,14,0);for(const x of[-310,310])eAAA(g,x,60);},
  msl(g,e){if(e.lf==='gal'){for(const x of[-190,0,190])eTunnel(g,x,-92,14,12,x!==190);for(const x of[-190,0,190]){eb(g,9,.18,170,EM.road,x,.1,10);ecyl(g,19,19,.4,EM.con,x,.2,110,0,0,24);ecyl(g,5,5,.5,EM.dk,x,.22,110,0,0,20);}   // 갱도 3곳 → 발사대 자리
      eTel(g,-190,96,0,false);eTel(g,0,100,0,true);eTel(g,196,-40,.1,false);for(let i=0;i<4;i++)eTruck(g,-95+i*60,150,PI/2);eb(g,430,.18,9,EM.road,0,.1,185);eHut(g,-230,235,40,16,0);eHut(g,-170,235,40,16,0);eBunker(g,250,220,-.5,20);eFence(g,640,560);for(const [x,z] of[[-290,60],[290,60],[0,240]])eAAA(g,x,z);}
    else{for(let i=0;i<5;i++){const x=-230+i*115,z=-60+Math.abs(i-2)*55,ry=(i-2)*-.25;eBerm(g,x,z,ry,16,24,4);eTel(g,x,z,ry,i===2);if(i!==2)for(const q of[-6,6])eNet(g,x+Math.sin(ry)*q,z+Math.cos(ry)*q,16,6.4);ecyl(g,12,12,.3,EM.con,x+Math.sin(ry)*34,.16,z+Math.cos(ry)*34,0,0,20);}   // 숲 · 골짜기 속 이동식 발사대
      for(let i=0;i<5;i++){eTruck(g,-120+i*60,150,PI/2);if(i%2===0)eNet(g,-120+i*60,150,14,5.4);}eBunker(g,-240,170,.5,18);eBunker(g,240,170,-.5,18);for(const x of[-310,310])eAAA(g,x,20);}},
  sam(g,e){const R=e.id==='sa2'?185:150;for(let i=0;i<36;i++){const a=i/36*PI*2;eb(g,R*.18,.18,7,EM.road,Math.cos(a)*R*.62,.1,Math.sin(a)*R*.62,-a+PI/2);}   // 별 모양 진지: 가운데 레이더 · 둘레 발사대 6개
    ecyl(g,18,30,7,EM.earth,0,3.5,0,0,0,18);const c=eGrp(g,0,0,.6,7);eb(c,3.2,2.6,8,EM.olive,0,1.8,0);const p=eb(c,8,6.4,.6,EM.steel,0,6.6,1);p.rotation.x=-.3;for(let i=0;i<4;i++){const q=eb(c,7.6,.1,.1,EM.dk,0,4.4+i*1.4,1.9-i*.42);}
    ecyl(g,.7,1,20,EM.steel,44,10,-20);const s=eb(g,12,3.4,.5,EM.steel,44,21,-20);s.rotation.set(-.2,.7,0);
    for(let i=0;i<6;i++){const a=i/6*PI*2+.26,x=Math.cos(a)*R,z=Math.sin(a)*R,ry=PI/2-a;eb(g,7,.18,R*.42,EM.road,Math.cos(a)*R*.8,.1,Math.sin(a)*R*.8,ry);eBerm(g,x,z,ry+PI,14,17,3.4);const l=eGrp(g,x,z,ry);eb(l,3,1.4,9,EM.olive,0,1.2,0);const t=eGrp(l,0,-2.6,0,2.2);t.rotation.x=-(e.id==='sa2'?1.35:.6);for(const o of e.id==='sa2'?[[-.7,0],[.7,0],[-.7,1.3],[.7,1.3]]:[[-.9,.3],[.9,.3]])ecyl(t,.5,.5,8,e.id==='sa2'?EM.olive:EM.white,o[0],o[1],3.4,PI/2);}
    for(let i=0;i<3;i++){eTruck(g,-40+i*22,46,.3);}eNet(g,-18,46,16,5.4);eBunker(g,-70,-60,2.3,16);for(let i=0;i<3;i++)eHut(g,-70+i*60,250,34,14,0);for(const x of[-240,240])eAAA(g,x,120);},
  nav(g,e){const s=e.sea||1,sub=e.id==='nv1',fast=e.id==='nv3';for(let i=0;i<3;i++)eb(g,260,3,16,EM.con,s*150,1.5,-160+i*160);eb(g,16,3,520,EM.con,s*24,1.5,0);
    const ship=(x,z,L)=>{const t=eGrp(g,x,z,0,0);eb(t,L*.8,L*.07,L*.13,EM.grey,-L*.05*s,L*.03,0);const b=new THREE.Mesh(new THREE.CylinderGeometry(L*.092,L*.092,L*.07,3,1),EM.grey);b.scale.set(1,1,1.6);b.rotation.y=s*PI/2;b.position.set(s*L*.38,L*.03,0);t.add(b);eb(t,L*.26,L*.07,L*.1,EM.grey,0,L*.1,0);eb(t,L*.12,L*.05,L*.08,EM.grey,s*L*.03,L*.16,0);ecyl(t,L*.004,L*.008,L*.16,EM.steel,0,L*.25,0);eb(t,L*.07,L*.03,L*.04,EM.grey,s*L*.24,L*.09,0);ecyl(t,L*.006,L*.006,L*.09,EM.dk,s*L*.31,L*.1,0,0,PI/2);};
    if(sub){for(let i=0;i<4;i++){const z=-190+i*110;ecyl(g,4.4,4.4,64,EM.dk,s*165,1,z,0,PI/2,14);eb(g,11,5,3.4,EM.dk,s*172,6,z);}eb(g,90,20,170,EM.con,-s*60,10,-120);for(let i=0;i<3;i++)eb(g,1,13,34,EM.dk,-s*60+s*45.4,6.5,-172+i*52);}   // 잠수함 + 방호 격납고(펜)
    else for(let i=0;i<(fast?8:4);i++)ship(s*(fast?110+(i>>2)*70:170),fast?-190+(i%4)*110:-195+i*110,fast?42:105);
    eb(g,90,20,110,EM.con,-s*90,10,250);for(let i=0;i<5;i++)eHut(g,-s*170,-260+i*70,24,40,0);for(let i=0;i<3;i++)ecyl(g,10,10,12,EM.white,-s*230,6,-120+i*30);for(const z of[-60,100]){const c=eGrp(g,s*28,z,0);ecyl(c,1,1.4,30,EM.steel,0,17,0);eb(c,44,1.6,1.6,EM.steel,s*14,32,0);}for(const z of[-330,330])eAAA(g,-s*60,z);},
  cmd(g,e){if(e.lf==='gal'){eTunnel(g,-70,-92,12,9,false);eTunnel(g,70,-92,12,9,true);for(const [x,h] of[[-200,46],[190,38],[230,52]]){ecyl(g,.3,.6,h,EM.steel,x,h/2,-40,0,0,6);for(let k=1;k<4;k++)eb(g,5,.2,.2,EM.steel,x,h*k/4+6,-40);}for(let i=0;i<4;i++)eHut(g,-150+i*100,150,38,16,0);for(let i=0;i<5;i++)eTruck(g,-80+i*36,60,PI/2);eFence(g,560,480);eBunker(g,-220,60,.8);eBunker(g,220,60,-.8);for(const x of[-180,180])eAAA(g,x,210);eb(g,8,.18,250,EM.road,70,.1,60);}
    else{for(let i=0;i<5;i++)eBunker(g,-170+i*85,-60+Math.abs(i-2)*30,0,20);for(let i=0;i<4;i++){eTruck(g,-90+i*60,60,PI/2,t=>eb(t,2.6,2.4,5.8,EM.olive,0,2.5,-1.4));eNet(g,-90+i*60,60,15,5.8);}for(const x of[-140,0,140]){ecyl(g,.25,.4,32,EM.steel,x,16,-100,0,0,6);}for(let i=0;i<8;i++){const t=eGrp(g,-140+(i%4)*90,130+(i>>2)*30,0);ecyl(t,3.4,3.4,12,EM.olive,0,.6,0,0,PI/2,3);}eTrench(g,0,215,20,0);eTrench(g,0,-140,14,0);for(const x of[-240,240])eAAA(g,x,40);}},   // 야전 지휘소: 벙커 · 통신 차량 · 천막 · 참호
  army(g,e){const V=e.id==='ay1'?eTank:(q,x,z,r)=>{const t=eGrp(q,x,z,r);eb(t,3,1.5,6.6,EM.olive,0,1.4,0);for(const s of[-1,1])eb(t,.5,.9,6.4,EM.dk,s*1.35,.55,0);ecyl(t,.8,.9,.7,EM.olive,0,2.5,.6);ecyl(t,.07,.07,2.6,EM.dk,0,2.6,2,PI/2);};
    for(let p=0;p<6;p++){const cx=-230+(p%3)*230,cz=p<3?-140:20;for(let i=0;i<7;i++){const x=cx+(i-3)*19,z=cz+Math.abs(i-3)*13;V(g,x,z,PI+(p%2?.08:-.08));if((i+p)%4===0)eNet(g,x,z,13,5);}}   // 쐐기 대형으로 분산
    for(let i=0;i<8;i++)eTruck(g,-180+i*50,140,PI/2);for(let i=0;i<4;i++)eTruck(g,-100+i*60,180,PI/2,t=>ecyl(t,1.2,1.2,5.6,EM.white,0,2.6,-1.4,PI/2));for(let i=0;i<3;i++)eHut(g,-120+i*110,250,50,15,0);eTrench(g,-160,-235,12,.05);eTrench(g,160,-235,12,-.05);eBunker(g,-310,120,.6);eBunker(g,310,120,-.6);for(const x of[-330,330])eAAA(g,x,-60);},
  dep(g,e){if(e.id==='dp1'){for(let i=0;i<10;i++){const x=-240+(i%5)*120,z=i<5?-110:30,t=eGrp(g,x,z,0);ecyl(t,11,11,34,EM.hill,0,-.5,0,PI/2,0,16);eb(t,24,12,1.4,EM.con,0,6,17.4);eb(t,8,7,.4,EM.steel,0,3.5,18.3);eb(g,8,.18,60,EM.road,x,.1,z+45);}eb(g,560,.18,9,EM.road,0,.1,-38);eb(g,560,.18,9,EM.road,0,.1,102);for(let i=0;i<5;i++)eTruck(g,-160+i*80,102,PI/2);}   // 흙 덮은 탄약고
    else{for(let i=0;i<9;i++){const x=-150+(i%3)*110,z=-150+(i/3|0)*110;ecyl(g,24,24,17,EM.white,x,8.5,z,0,0,28);ecyl(g,24.4,24.4,.6,EM.steel,x,17.2,z,0,0,28);for(const [w,d,dx,dz] of[[80,3,0,-39],[80,3,0,39],[3,80,-39,0],[3,80,39,0]])eb(g,w,3,d,EM.earth,x+dx,1.5,z+dz);}for(let i=0;i<4;i++)ecyl(g,.6,.6,330,EM.steel,170+i*2.4,1.6,-40,PI/2);eb(g,60,8,26,EM.con,220,4,130);for(let i=0;i<6;i++)eTruck(g,-130+i*44,190,PI/2,t=>ecyl(t,1.2,1.2,5.6,EM.white,0,2.6,-1.4,PI/2));}
    eHut(g,-90,245,44,16,0);eHut(g,90,245,44,16,0);eFence(g,640,580);for(const x of[-290,290])eAAA(g,x,180);},
  rad(g,e){const sp=(x,z,r)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,20,14),EM.white);m.position.set(x,r+7,z);g.add(m);ecyl(g,r*.75,r*.85,9,EM.con,x,4.5,z,0,0,16);};   // 산꼭대기: 레이돔 · 회전 안테나 · 통신탑
    sp(-46,-18,15);if(e.id==='rd2')sp(-12,-62,9);eb(g,9,12,9,EM.con,34,6,-10);const d=eb(g,26,9,1.2,EM.steel,34,18,-10,.7);d.rotation.x=-.2;ecyl(g,.8,1.1,6,EM.steel,34,14,-10);eb(g,26,1,1,EM.dk,34,18,-9.2,.7);ecyl(g,.4,1.2,44,EM.steel,8,22,-52,0,0,6);for(let i=0;i<3;i++)eb(g,7,.3,.3,EM.steel,8,24+i*7,-52);
    eHut(g,-20,40,40,14,0);eHut(g,44,52,26,12,.4);eBunker(g,-72,40,1,14);eAAA(g,78,20);eAAA(g,-86,-10);eTruck(g,14,66,PI/2);}};
// 고르지 않은 둥근 흙바닥(예전 네모 판 대신) — 가장자리가 들쭉날쭉
const E_PADM=(()=>{const t=canvasTex(512,512,(g,W)=>{g.clearRect(0,0,W,W);const c=W/2;for(let i=0;i<1500;i++){const a=Math.random()*PI*2,k=.62+.3*thN(Math.cos(a)*2.2+5,Math.sin(a)*2.2+5),d=Math.sqrt(Math.random())*c*k,r=8+Math.random()*26,x=c+Math.cos(a)*d,y=c+Math.sin(a)*d,v=(Math.random()*26)|0,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${128+v},${114+v},${84+v},.42)`);q.addColorStop(1,`rgba(${122+v},${108+v},${78+v},0)`);g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);}
  g.lineWidth=2.4;for(let i=0;i<26;i++){g.strokeStyle='rgba(92,80,56,.3)';g.beginPath();let x=c+(Math.random()-.5)*W*.5,y=c+(Math.random()-.5)*W*.5,a=Math.random()*6;g.moveTo(x,y);for(let k=0;k<9;k++){a+=(Math.random()-.5)*.8;x+=Math.cos(a)*22;y+=Math.sin(a)*22;g.lineTo(x,y);}g.stroke();}});   // 바퀴 자국
  return new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:1,metalness:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});})();
function ePad(g,r,e){const q=new THREE.PlaneGeometry(r*2.3,r*2.3);q.rotateX(-PI/2);const m=new THREE.Mesh(q,E_PADM);m.position.y=.04;m.userData.mrg=1;g.add(m);return m;}
const E_TREE=(()=>{const L=[[4.2,7,6],[3.2,6,10],[2,5,14]].map(([r,h,y])=>{const c=new THREE.ConeGeometry(r,h,6,1,true);c.translate(0,y,0);return c.toNonIndexed();});return mergeGeos(L);})(),E_TREEM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0});
function eTrees(e){const N=e.ty==='air'?60:e.lf==='plain'?90:460,q=E_TREE.clone(),im=new THREE.InstancedMesh(q,E_TREEM,N),m=new THREE.Matrix4(),v=new THREE.Vector3(),c=new THREE.Color();let n=0;   // 진지를 가리는 나무
  for(let k=0;k<N*6&&n<N;k++){const a=Math.random()*PI*2,d=(e.ty==='air'?420:e.lf==='peak'?125:300)+Math.random()*650,x=e.x+Math.cos(a)*d,z=e.z+Math.sin(a)*d;if(e.ty==='nav'&&(x-e.x)*e.sea>-280||!krLand(x,z))continue;const h=TH_H(x,z);if(e.lf==='gal'&&z<e.z&&h<140&&Math.abs(x-e.x)<330)continue;if(Math.abs(x-e.x)<20&&z>e.z)continue;
    const s=.9+Math.random()*.9;m.makeRotationY(Math.random()*6);m.scale(v.set(s,s*(.9+Math.random()*.4),s));m.setPosition(x-e.x,Math.max(0,h-3),z-e.z);im.setMatrixAt(n,m);im.setColorAt(n,c.setHSL(.24+Math.random()*.06,.3,.1+Math.random()*.07));n++;}
  im.count=n;q.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,150,0),1150);im.position.set(e.x,0,e.z);im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;scene.add(im);}
function campBuild(e){const g=new THREE.Group();g.position.set(e.x,e.gy,e.z);g.rotation.y=e.ty==='air'?((e.x*7+e.z*3)%628)/100:0;scene.add(g);e.g=g;
  if(e.ty==='nav')eb(g,300,.2,700,EM.pad,-(e.sea||1)*130,.05,0);else if(e.ty==='air')eb(g,560,.2,2800,EM.pad,20,-.02,0);else ePad(g,e.lf==='peak'?112:e.lf==='gal'?345:350,e);
  try{EBLD[e.ty](g,e);}catch(err){console.warn(err);}eTrees(e);
  if(e.lf==='gal'||e.lf==='bowl'){const L=eb(g,9,.14,900,EM.road,0,.07,720);L.rotation.y=.02;}
  g.traverse(o=>{if(o.isMesh)o.matrixAutoUpdate=true;});campCraters(e);if(e.hp<=0)campRuin(e,true);}
// 피해: 폭탄 구덩이(남은 전력이 적을수록 많이) · 파괴: 그을리고 무너진 모습 + 연기 기둥
const crGeo=new THREE.CircleGeometry(1,14);crGeo.rotateX(-PI/2);
function campCraters(e){if(!e.g)return;const want=Math.round(14*(1-e.hp/e.max));e.cr=e.cr||[];const s=e.ty==='air'?1:.45;
  while(e.cr.length<want){const c=new THREE.Mesh(crGeo,EM.crater),r=8+Math.random()*10;c.scale.set(r,1,r);c.position.set((Math.random()-.5)*(e.lf==="peak"?200:300)*s+(e.ty==='air'?0:0),.35,(Math.random()-.5)*(e.ty==='air'?2200:300));e.g.add(c);e.cr.push(c);}}
/* 연기 */const smokeM=new THREE.SpriteMaterial({map:glowT,color:0x2c2a28,transparent:true,opacity:.75,depthWrite:false});
function campRuin(e,quiet){if(!e.g||e.ruined)return;e.ruined=true;
  e.g.traverse(o=>{if(o.isMesh&&o.material!==EM.crater&&o.material!==EM.pad&&o.material!==E_PADM)o.material=EM.char;});
  for(const o of e.g.children)if(o.material!==EM.crater&&o!==e.g.children[0])o.scale.y=Math.max(.15,o.scale.y*.25);
  for(let i=0;i<4;i++){const sp=new THREE.Sprite(smokeM);sp.position.set((Math.random()-.5)*160,60+i*55,(Math.random()-.5)*160);sp.scale.setScalar(120+i*40);e.g.add(sp);}
  if(!quiet)for(let i=0;i<6;i++)setTimeout(()=>airBoom(e.x+(Math.random()-.5)*300,(e.gy||0)+30+Math.random()*60,e.z+(Math.random()-.5)*300,2.5),800+i*600);}
ENEMY.forEach(campBuild);campTargets();campEffects();
/* ---------- 지도: 전역 보기 · 적 기지 이름표 ---------- */
const MAPMAX=110000;
function mapView(th){if(th){MV.tl=0;MV.cx=-3000;MV.cz=-38000;MV.h=56000;}else{MV.tl=0;MV.cx=pos.x;MV.cz=pos.z;MV.h=560;}}
function campFocus(i){const e=ENEMY[i];if(!e)return;MV.cx=e.x;MV.cz=e.z;MV.h=e.ty==='air'?1300:330;MV.tl=.72;}
const GEO=KR_GEO;   // 가상 전구 지명 (theater.js)
let campLast='';
function campLabels(v,W,H,far){const pj=(x,z)=>{v.set(x,0,z).project(mapCam);return Math.abs(v.x)>1.05||Math.abs(v.y)>1.05?null:[(v.x+1)/2*W,(1-v.y)/2*H];};let h='';
  if(far){for(const [n,x,z] of GEO){const p=pj(x,z);if(p)h+=`<div class="lb geo" style="left:${p[0]}px;top:${p[1]}px">${n}</div>`;}}
  ENEMY.forEach((e,i)=>{const p=pj(e.x,e.z);if(!p)return;const dead=e.hp<=0;
    h+=`<div class="lb en${dead?' dead':''}" data-e="${i}" style="left:${p[0]}px;top:${p[1]-(far?0:40)}px">${ENTYPE[e.ty].ic} ${e.nm}${dead?' · 파괴됨':e.hp<e.max?` · ${Math.round(e.hp/e.max*100)}%`:''}</div>`;});
  const s=`📅 <b>${CAMP.day}일차</b> · 적 기지 <b>${enDead().length}/${ENEMY.length}</b> 파괴 · 작전 ${WAR.opOk}성공 ${WAR.opFail}실패<br><span style="color:#9fb0bd">빨간 이름표를 누르면 그 적 기지를 가까이 봅니다. 공격은 지휘(K) → 적 표적 타격.</span>`;
  if(s!==campLast){campLast=s;$('mapCamp').innerHTML=s;}
  $('mapTh').classList.toggle('on',far);return h;}
/* 레이더: 적 기지 위치 (빨간 세모 · 파괴되면 회색 ✕) */
function campRadar(c,P,W,R){c.save();for(const e of ENEMY){const [x,y]=P(e.x,e.z);if(Math.hypot(x-W/2,y-W/2)>R-4)continue;
    if(e.hp<=0){c.strokeStyle='rgba(150,150,150,.7)';c.lineWidth=1.2;c.beginPath();c.moveTo(x-3,y-3);c.lineTo(x+3,y+3);c.moveTo(x+3,y-3);c.lineTo(x-3,y+3);c.stroke();}
    else{c.fillStyle='rgba(255,80,64,.85)';c.beginPath();c.moveTo(x,y-4);c.lineTo(x+3.5,y+3);c.lineTo(x-3.5,y+3);c.closePath();c.fill();}}c.restore();}
