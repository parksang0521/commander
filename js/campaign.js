/* ---------- 캠페인: 휴전선 북쪽 적 기지들 + 진행 저장 ----------
   적 기지는 우리 기지(K-2, 원점) 북쪽(-z) 20~60km에 흩어져 있다. 단순한 모양(상자 · 원기둥)으로만 만든다.
   타격 작전이 성공하면 표적의 남은 전력(HP)이 깎이고, 0이 되면 파괴(검게 그을리고 무너진 모습 + 연기)된다.
   진행 상황은 localStorage 'f15camp'에 저장 → 게임을 다시 켜도 파괴된 기지 · 전과 · 작전 기록이 남는다. */
const CAMPKEY='f15camp';
const ENTYPE={air:{n:'비행장',hp:200,ic:'✈'},art:{n:'장사정포',hp:100,ic:'💥'},mlrs:{n:'방사포',hp:90,ic:'🚀'},msl:{n:'미사일 기지',hp:150,ic:'☢'},sam:{n:'방공 기지',hp:90,ic:'📡'},
  nav:{n:'해군 기지',hp:150,ic:'⚓'},cmd:{n:'지휘부',hp:130,ic:'🏛'},army:{n:'기갑 부대',hp:120,ic:'🛡'},dep:{n:'보급 창고',hp:100,ic:'📦'},rad:{n:'레이더 기지',hp:70,ic:'📡'}};
// [id, 이름, 종류, x, z, 효과(msl: 미사일 공습 줄어듦 · air: 적기 침투 줄어듦), 바다 방향(해군: -1 서쪽 · 1 동쪽)]
const ENEMY=[
  ['ab1','적 전방 비행장 (태탄)','air',...krXZ(125.25,38.13),'air'],['ab2','북창 비행장','air',...krXZ(125.96,39.5),'air'],['ab3','원산 갈마 비행장','air',...krXZ(127.38,39.1),'air'],['ab4','순천 비행장','air',...krXZ(125.89,39.41),'air'],
  ['ar1','휴전선 북방 장사정포 갱도 진지','art',...krXZ(126.85,38.25)],['ar2','개성 장사정포 진지','art',...krXZ(126.55,38.0)],['ar3','철원 북방 포병 진지','art',...krXZ(127.3,38.42)],['ar4','서해 해안포 진지 (옹진)','art',...krXZ(125.6,37.86)],
  ['ml1','240mm 방사포 진지','mlrs',...krXZ(126.4,38.3)],['ml2','300mm 대구경 방사포 진지','mlrs',...krXZ(127.8,38.52)],['ml3','600mm 초대형 방사포 진지','mlrs',...krXZ(126.9,39.0),'msl'],
  ['ms1','평안북도 산악 미사일 기지','msl',...krXZ(125.2,40.4),'msl'],['ms2','탄도미사일 지하 기지','msl',...krXZ(126.5,40.85),'msl'],['ms3','이동식 발사대(TEL) 집결지','msl',...krXZ(127.2,39.9),'msl'],
  ['sa1','적 지대공 미사일 기지','sam',...krXZ(126.3,38.7)],['sa2','SA-5 장거리 방공 진지','sam',...krXZ(125.4,39.3)],['sa3','동부 방공 진지','sam',...krXZ(127.9,38.95)],
  ['nv1','신포 잠수함 기지','nav',...krXZ(128.19,39.98),null,1],['nv2','서해 함대 사령부 (비파곶)','nav',...krXZ(125.0,37.92),null,-1],['nv3','동해 고속정 기지 (장전항)','nav',...krXZ(128.17,38.82),null,1],
  ['cm1','적 전방 지휘부 지하 벙커','cmd',...krXZ(126.0,39.1)],['cm2','적 전방 지휘소','cmd',...krXZ(126.7,38.5)],
  ['ay1','기갑사단 주둔지','army',...krXZ(127.6,38.65)],['ay2','기계화 군단 집결지 (사리원)','army',...krXZ(125.75,38.5)],
  ['dp1','후방 탄약 · 보급 창고','dep',...krXZ(126.5,39.6)],['dp2','유류 저장소','dep',...krXZ(127.55,39.95)],
  ['rd1','조기경보 레이더 기지','rad',...krXZ(127.5,38.45)],['rd2','산정 레이더 기지','rad',...krXZ(126.3,38.9)]
].map(([id,nm,ty,x,z,eff,sea])=>({id,nm,ty,x,z,eff:eff||null,sea:sea||0,max:ENTYPE[ty].hp,hp:ENTYPE[ty].hp,g:null,fx:null}));
const ENBY={};ENEMY.forEach(e=>ENBY[e.id]=e);
/* 저장 · 불러오기 */
let CAMP={v:1,day:1,hp:{},log:[],st:{}},STOCK=null;   // STOCK: 탄약고 재고 (arms.js가 채움 · CAMP.ammo로 저장)
try{const q=JSON.parse(localStorage.getItem(CAMPKEY)||'null');if(q&&q.v===1)CAMP=Object.assign(CAMP,q);}catch(e){}
for(const e of ENEMY)if(CAMP.hp[e.id]!=null)e.hp=Math.max(0,Math.min(e.max,+CAMP.hp[e.id]||0));
for(const k of['kill','icp','icpN','hit','opOk','opFail'])if(CAMP.st[k]!=null)WAR[k]=CAMP.st[k];
function campSave(){CAMP.hp={};for(const e of ENEMY)if(e.hp<e.max)CAMP.hp[e.id]=e.hp;CAMP.st={};for(const k of['kill','icp','icpN','hit','opOk','opFail'])CAMP.st[k]=WAR[k]||0;if(STOCK)CAMP.ammo=Object.assign({},STOCK);CAMP.t=Date.now();
  try{localStorage.setItem(CAMPKEY,JSON.stringify(CAMP));}catch(e){}}
function campLog(t){CAMP.log.unshift({d:CAMP.day,t});if(CAMP.log.length>40)CAMP.log.length=40;campSave();}
function campReset(){try{localStorage.removeItem(CAMPKEY);}catch(e){}toast('캠페인 기록을 지웠습니다 — 처음부터 다시 시작합니다');setTimeout(()=>location.reload(),900);}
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
    setTimeout(()=>radioAll('합동참모본부',`${e.nm} 완전 파괴 확인! 적 ${ENTYPE[e.ty].n} 무력화. 남은 적 기지 ${enAlive().length}곳.`),6500);}
  else{campLog(`🎯 ${e.nm} 타격 — 남은 전력 ${Math.round(e.hp/e.max*100)}% (작전 '${O.code}')`);
    setTimeout(()=>radioAll('합동참모본부',`전과 분석 — ${e.nm} 피해 ${Math.round((was-e.hp)/e.max*100)}%, 남은 전력 ${Math.round(e.hp/e.max*100)}%. 재타격이 필요하다.`),6500);}
  campEffects();
  if(e.eff==='msl')setTimeout(()=>radioAll('합동참모본부','적 미사일 전력 감소 — 미사일 공습 빈도가 줄어들 것이다.'),11000);
  if(e.eff==='air')setTimeout(()=>radioAll('합동참모본부','적 항공 전력 감소 — 적기 침투 빈도가 줄어들 것이다.'),11000);
  if(!enAlive().length)setTimeout(()=>radioAll('합동참모본부','🎖 의장님, 휴전선 이북 적 군사기지 전부 무력화! 캠페인 승리입니다!'),15000);}
function campOpFail(O){campLog(`❌ 작전 '${O.code}' 실패${O.tgt?` — ${O.tgt.nm}`:''}`);}
/* 날짜: 새벽 6시를 지날 때마다 작전 하루가 지남 */
let campPrevTOD=TOD,campSaveT=0;
function campTick(dt){if(!st.playing)return;if(campPrevTOD<6&&TOD>=6&&TOD<7){CAMP.day++;radioAll('합동참모본부',`작전 ${CAMP.day}일차 아침입니다. 남은 적 기지 ${enAlive().length}곳.`);campSave();}campPrevTOD=TOD;
  campSaveT+=dt;if(campSaveT>15){campSaveT=0;campSave();}}
/* 화면에 쓰는 글 */
function campBar(){return ` │ 🎯 적 기지 파괴 ${enDead().length}/${ENEMY.length} │ 📅 ${CAMP.day}일차`;}
function campSummary(){const d=enDead().length;let h=`<div class="cur" style="color:#dfe6ec">📅 작전 <b>${CAMP.day}일차</b> · 적 기지 <b style="color:#ff8a76">${d}/${ENEMY.length}</b> 파괴 · 작전 ${WAR.opOk}성공 ${WAR.opFail}실패 · 격추 ${WAR.kill} · 요격 ${WAR.icp}</div>`;
  if(CAMP.log.length)h+=`<div class="cur" style="max-height:120px;overflow:auto">${CAMP.log.slice(0,8).map(l=>`${l.d}일차 · ${l.t}`).join('<br>')}</div>`;
  else h+=`<div class="cur">아직 기록이 없습니다. 지휘(K) → 적 표적 타격으로 북쪽 적 기지를 공격하세요. 진행 상황은 자동 저장됩니다.</div>`;return h;}
/* ---------- 3D: 북쪽 땅 · 바다 · 휴전선 + 적 기지 모형 ---------- */
const EM={con:M(0x86837a,.95,0),dk:M(0x1e2022,.95,0),olive:M(0x4b5434,.85,.1),hill:M(0x56603f,1,0),earth:M(0x6d6048,1,0),steel:M(0x6a7074,.6,.4),
  grey:M(0x6f767c,.7,.3),white:M(0xd8d8d2,.8,0),rw:M(0x37393b,.95,0),char:M(0x1a1817,1,0),crater:M(0x24201c,1,0),pad:M(0x4a4536,1,0)};
krMountains([[0,0,9500],[KR_ARMY[0],KR_ARMY[1],2600],[KR_JCS[0],KR_JCS[1],1500],...ENEMY.map(e=>[e.x,e.z,2300])]);   // 2026-12-12: 땅 · 바다 · 휴전선은 theater.js(한반도 지도), 여기서는 산만
const eb=(g,w,h,d,m,x,y,z,ry)=>{const b=box(w,h,d,m,x,y,z,g);if(ry)b.rotation.y=ry;return b;};
const ecyl=(g,a,b,h,m,x,y,z,rx,rz,s=12)=>{const c=cyl(a,b,h,m,s);c.position.set(x,y,z);if(rx)c.rotation.x=rx;if(rz)c.rotation.z=rz;g.add(c);return c;};
const eJet=(g,x,z,ry)=>{const j=new THREE.Group();j.position.set(x,0,z);j.rotation.y=ry||0;g.add(j);eb(j,1.6,1.6,15,EM.grey,0,1.5,0);eb(j,9,.25,4,EM.grey,0,1.5,-1.5);eb(j,4,.2,2,EM.grey,0,1.6,-6.5);eb(j,.3,3,2.4,EM.grey,0,3,-6.5);};
const eTruck=(g,x,z,ry,top)=>{const t=new THREE.Group();t.position.set(x,0,z);t.rotation.y=ry||0;g.add(t);eb(t,2.6,2.2,9,EM.olive,0,1.5,0);eb(t,2.6,1.2,2.4,EM.olive,0,2.9,3.2);if(top)top(t);return t;};
const eHill=(g,r,h,x,z)=>{const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,9),EM.hill);m.position.set(x,h/2,z);g.add(m);return m;};
const eTank=(g,x,z,ry)=>{const t=new THREE.Group();t.position.set(x,0,z);t.rotation.y=ry||0;g.add(t);eb(t,3.6,1.5,7,EM.olive,0,1,0);eb(t,2.6,1,3,EM.olive,0,2.2,-.3);ecyl(t,.15,.15,5,EM.dk,0,2.2,3.5,PI/2);};
const EBLD={
  air(g){eb(g,46,.4,2600,EM.rw,0,.2,0);eb(g,22,.3,2000,EM.con,95,.15,0);for(const z of[-900,0,900])eb(g,95,.3,20,EM.con,47,.15,z);
    for(let i=0;i<8;i++){const s=ecyl(g,14,14,32,EM.con,190+(i%2)*60,0,-700+i*200,PI/2,0,14);}
    for(let i=0;i<5;i++)eJet(g,120,-300+i*40,PI);eb(g,9,22,9,EM.con,-120,11,-200);eb(g,13,4,13,EM.dk,-120,24,-200);
    for(let i=0;i<4;i++)eb(g,40,8,20,EM.con,-160,4,200+i*40);eb(g,70,14,50,EM.grey,-170,7,-500);},
  art(g){eHill(g,480,210,0,-170);for(let i=0;i<7;i++){const x=-240+i*80;eb(g,12,9,16,EM.dk,x,4.5,290);ecyl(g,.35,.35,16,EM.steel,x,5,302,PI/2);}
    for(let i=0;i<4;i++)eTruck(g,-150+i*90,360,.2);eb(g,30,6,18,EM.con,260,3,330);},
  mlrs(g){for(let i=0;i<10;i++){const x=-180+(i%5)*90,z=i<5?-40:60;eTruck(g,x,z,0,t=>{const p=eb(t,2.5,1.4,4.4,EM.steel,0,3.3,-1.4);p.rotation.x=-.35;});eb(g,14,2.5,2,EM.earth,x,1.2,z-12);}
    eb(g,40,7,20,EM.con,0,3.5,180);eb(g,20,5,12,EM.olive,90,2.5,180);},
  msl(g){eHill(g,420,190,0,-260);for(const x of[-120,0,120])eb(g,18,14,18,EM.dk,x,7,140);
    for(let i=0;i<4;i++){const x=-180+i*120;eb(g,34,.3,34,EM.con,x,.15,300);eTruck(g,x,300,0,t=>{eb(t,2.8,1,14,EM.olive,0,2.8,-2);if(i===1){ecyl(t,.8,.8,15,EM.white,0,9.5,-6);}else ecyl(t,.8,.8,14,EM.white,0,3.8,-2,PI/2);});}
    eb(g,50,8,24,EM.con,250,4,330);},
  sam(g){eTruck(g,0,0,0,t=>{const p=eb(t,7,5,.4,EM.steel,0,6,0);p.rotation.x=-.3;});ecyl(g,1,1,18,EM.steel,30,9,0);eb(g,6,.6,6,EM.steel,30,18,0);
    for(let i=0;i<6;i++){const a=i/6*PI*2,x=Math.cos(a)*130,z=Math.sin(a)*130;const l=new THREE.Group();l.position.set(x,0,z);l.rotation.y=-a+PI/2;g.add(l);eb(l,3,2,7,EM.olive,0,1,0);
      for(const o of[-.6,.6]){const c=ecyl(l,.45,.45,7,EM.white,o,3,0,PI/2-.6);}eb(g,16,3,3,EM.earth,Math.cos(a)*150,1.5,Math.sin(a)*150,-a+PI/2);}},
  nav(g,e){const s=e.sea||1;for(let i=0;i<3;i++)eb(g,260,3,16,EM.con,s*150,1.5,-160+i*160);
    for(let i=0;i<3;i++){eb(g,95,7,13,EM.grey,s*170,2,-130+i*160);eb(g,22,9,9,EM.grey,s*160,9,-130+i*160);ecyl(g,.6,.6,10,EM.steel,s*160,18,-130+i*160);}
    for(let i=0;i<2;i++)ecyl(g,4,4,70,EM.dk,s*170,1,-190+i*160+60,0,PI/2);eb(g,90,20,130,EM.con,-s*80,10,250);
    for(let i=0;i<5;i++)eb(g,40,10,24,EM.con,-s*120,5,-260+i*70);for(let i=0;i<3;i++)ecyl(g,10,10,12,EM.white,-s*220,6,-120+i*30);},
  cmd(g){const m=new THREE.Mesh(new THREE.CylinderGeometry(70,110,18,16),EM.earth);m.position.y=9;g.add(m);for(const x of[-40,40])eb(g,10,8,14,EM.dk,x,4,98);
    for(let i=0;i<3;i++)ecyl(g,.4,.6,46,EM.steel,-60+i*60,23,-40,0,0,6);for(let i=0;i<4;i++)eb(g,36,9,18,EM.con,-160+i*100,4.5,200);
    for(const [w,d,x,z] of[[360,1,0,-260],[360,1,0,260],[1,520,-180,0],[1,520,180,0]])eb(g,w,2,d,EM.steel,x,1,z);},
  army(g){for(let i=0;i<6;i++)eb(g,60,7,15,EM.con,-180+(i%3)*180,3.5,i<3?-160:-110);for(let i=0;i<20;i++)eTank(g,-160+(i%10)*34,40+(i/10|0)*30,0);
    for(let i=0;i<6;i++)eTruck(g,-120+i*40,160,0);eb(g,120,.2,90,EM.pad,0,.1,60);},
  dep(g){for(let i=0;i<8;i++)ecyl(g,10,10,44,EM.olive,-180+(i%4)*120,0,i<4?-80:40,PI/2,0,12);for(let i=0;i<4;i++)ecyl(g,13,13,11,EM.white,-120+i*80,5.5,200);
    for(let i=0;i<6;i++)eb(g,30,2.5,3,EM.earth,-150+i*60,1.2,-160);},
  rad(g){eHill(g,260,90,0,0);const sp=new THREE.Mesh(new THREE.SphereGeometry(14,16,10),EM.white);sp.position.set(-30,96,10);g.add(sp);eb(g,3,40,3,EM.steel,30,110,0);
    const d=ecyl(g,9,9,1,EM.white,30,132,0,1.1);eb(g,24,7,12,EM.con,0,93,-30);}};
function campBuild(e){const g=new THREE.Group();g.position.set(e.x,0,e.z);g.rotation.y=e.ty==='nav'?0:((e.x*7+e.z*3)%628)/100;scene.add(g);e.g=g;
  const pad=e.ty==='nav'?eb(g,420,.2,700,EM.pad,-(e.sea||1)*120,.05,0):eb(g,e.ty==='air'?560:640,.2,e.ty==='air'?2800:640,EM.pad,0,.05,0);
  try{EBLD[e.ty](g,e);}catch(err){console.warn(err);}
  g.traverse(o=>{if(o.isMesh)o.matrixAutoUpdate=true;});campCraters(e);if(e.hp<=0)campRuin(e,true);}
// 피해: 폭탄 구덩이(남은 전력이 적을수록 많이) · 파괴: 그을리고 무너진 모습 + 연기 기둥
const crGeo=new THREE.CircleGeometry(1,14);crGeo.rotateX(-PI/2);
function campCraters(e){if(!e.g)return;const want=Math.round(14*(1-e.hp/e.max));e.cr=e.cr||[];const s=e.ty==='air'?1:.45;
  while(e.cr.length<want){const c=new THREE.Mesh(crGeo,EM.crater),r=8+Math.random()*10;c.scale.set(r,1,r);c.position.set((Math.random()-.5)*300*s+(e.ty==='air'?0:0),.35,(Math.random()-.5)*(e.ty==='air'?2200:300));e.g.add(c);e.cr.push(c);}}
const smokeM=new THREE.SpriteMaterial({map:glowT,color:0x2c2a28,transparent:true,opacity:.75,depthWrite:false});
function campRuin(e,quiet){if(!e.g||e.ruined)return;e.ruined=true;
  e.g.traverse(o=>{if(o.isMesh&&o.material!==EM.crater&&o.material!==EM.pad)o.material=EM.char;});
  for(const o of e.g.children)if(o.material!==EM.crater&&o!==e.g.children[0])o.scale.y=Math.max(.15,o.scale.y*.25);
  for(let i=0;i<4;i++){const sp=new THREE.Sprite(smokeM);sp.position.set((Math.random()-.5)*160,60+i*55,(Math.random()-.5)*160);sp.scale.setScalar(120+i*40);e.g.add(sp);}
  if(!quiet)for(let i=0;i<6;i++)setTimeout(()=>airBoom(e.x+(Math.random()-.5)*300,30+Math.random()*60,e.z+(Math.random()-.5)*300,2.5),800+i*600);}
ENEMY.forEach(campBuild);campTargets();campEffects();
/* ---------- 지도: 전역 보기 · 적 기지 이름표 ---------- */
const MAPMAX=110000;
function mapView(th){if(th){[MV.cx,MV.cz]=krXZ(127.75,37.75);MV.h=64000;}else{MV.cx=pos.x;MV.cz=pos.z;MV.h=560;}}
function campFocus(i){const e=ENEMY[i];if(!e)return;MV.cx=e.x;MV.cz=e.z;MV.h=e.ty==='air'?1700:700;}
const GEO=KR_GEO;   // 2026-12-12: 한반도 지명 (theater.js)
let campLast='';
function campLabels(v,W,H,far){const pj=(x,z)=>{v.set(x,0,z).project(mapCam);return Math.abs(v.x)>1.05||Math.abs(v.y)>1.05?null:[(v.x+1)/2*W,(1-v.y)/2*H];};let h='';
  if(far){for(const [n,x,z] of GEO){const p=pj(x,z);if(p)h+=`<div class="lb geo" style="left:${p[0]}px;top:${p[1]}px">${n}</div>`;}h+=jcBrLabels(pj);}
  ENEMY.forEach((e,i)=>{const p=pj(e.x,e.z);if(!p)return;const dead=e.hp<=0;
    h+=`<div class="lb en${dead?' dead':''}" data-e="${i}" style="left:${p[0]}px;top:${p[1]-(far?0:40)}px">${ENTYPE[e.ty].ic} ${e.nm}${dead?' · 파괴됨':e.hp<e.max?` · ${Math.round(e.hp/e.max*100)}%`:''}</div>`;});
  const s=`📅 <b>${CAMP.day}일차</b> · 적 기지 <b>${enDead().length}/${ENEMY.length}</b> 파괴 · 작전 ${WAR.opOk}성공 ${WAR.opFail}실패<br><span style="color:#9fb0bd">빨간 이름표를 누르면 그 적 기지를 가까이 봅니다. 공격은 지휘(K) → 적 표적 타격.</span>`;
  if(s!==campLast){campLast=s;$('mapCamp').innerHTML=s;}
  $('mapTh').classList.toggle('on',far);return h;}
/* 레이더: 적 기지 위치 (빨간 세모 · 파괴되면 회색 ✕) */
function campRadar(c,P,W,R){c.save();for(const e of ENEMY){const [x,y]=P(e.x,e.z);if(Math.hypot(x-W/2,y-W/2)>R-4)continue;
    if(e.hp<=0){c.strokeStyle='rgba(150,150,150,.7)';c.lineWidth=1.2;c.beginPath();c.moveTo(x-3,y-3);c.lineTo(x+3,y+3);c.moveTo(x+3,y-3);c.lineTo(x-3,y+3);c.stroke();}
    else{c.fillStyle='rgba(255,80,64,.85)';c.beginPath();c.moveTo(x,y-4);c.lineTo(x+3.5,y+3);c.lineTo(x-3.5,y+3);c.closePath();c.fill();}}c.restore();}
