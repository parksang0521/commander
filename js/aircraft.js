// ---- 근접 · 침범 경고와 충돌 판정
function checkConflicts(){const W=[];
  for(let i=0;i<ACT.length;i++)for(let j=i+1;j<ACT.length;j++){const a=ACT[i],b=ACT[j],same=a.F&&a.F===b.F;if(a.J.tow||b.J.tow)continue;
    const dx=a.x-b.x,dz=a.z-b.z,dy=a.alt-b.alt,dh=Math.hypot(dx,dz),d=Math.hypot(dh,dy);
    if(a.alt<3&&b.alt<3){if(!same&&d<45&&(a.v>10||b.v>10)){W.push(`지상 근접: ${a.cs} ↔ ${b.cs} ${d|0}m`);a.w=b.w=1;}}
    else{if(!same&&a.alt>30&&b.alt>30&&dh<800&&Math.abs(dy)<150){W.push(`공중 근접: ${a.cs} ↔ ${b.cs} ${dh|0}m`);a.w=b.w=1;}}}
  for(const a of ACT){const J=a.J;if(!J.R||J.landed||J.kin||!J.m||J.s<J.m.path.ws[J.R.iF]-60)continue;
    const z=J.rwz||RWZ2;for(const b of ACT){if(b===a||!onRwy(b,z)||(b.F===a.F&&b.J.landed))continue;W.push(`활주로 ${RWN(z)} 침범! ${b.cs} — ${a.cs} 최종접근`);a.w=b.w=1;}}
  for(const a of ACT){if(!a.F||!a.F.alert||a.alt>3||a.v<20)continue;for(const b of ACT){if(b===a||b.F===a.F||!onRwy(b,RWZ))continue;W.push(`활주로 13L: 스크램블 ${a.cs} 이륙 중 — ${b.cs} 활주로 위`);a.w=b.w=1;}}
  CTRL.warn=[...new Set(W)];}
function fireFX(x,y,z){const g=new THREE.Group();g.position.set(x,y,z);scene.add(g);const L=new THREE.PointLight(0xff7a2a,4,90,1.6);L.position.y=3;g.add(L);
  const fm=new THREE.MeshBasicMaterial({color:0xff8a2a,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false});fm.color.multiplyScalar(2.5);
  for(let i=0;i<6;i++){const f=new THREE.Mesh(new THREE.ConeGeometry(1.2+Math.random(),4+Math.random()*3,10,1,true),fm);f.position.set((Math.random()-.5)*8,2,(Math.random()-.5)*8);g.add(f);}
  const sm=new THREE.MeshStandardMaterial({color:0x2a2a2a,transparent:true,opacity:.5,depthWrite:false,roughness:1});g.userData.smoke=[];
  for(let i=0;i<18;i++){const q=new THREE.Mesh(new THREE.SphereGeometry(2.5,8,6),sm);q.userData.t=Math.random();g.add(q);g.userData.smoke.push(q);}return g;}
function fxTick(){const C=CTRL.crash;if(!C||!C.fx)return;const g=C.fx;g.children.forEach(c=>{if(c.isMesh&&c.geometry.type==='ConeGeometry')c.scale.set(1,.7+Math.random()*.6,1);});g.children[0].intensity=3+Math.random()*2;
  for(const q of g.userData.smoke){q.userData.t=(q.userData.t+dtG*.08)%1;const t=q.userData.t;q.position.set(Math.sin(t*9+q.id)*3+t*20,4+t*55,Math.cos(t*7+q.id)*3);q.scale.setScalar(1+t*5);}}
function crash(a,b){if(CTRL.crash)return;const x=(a.x+b.x)/2,z=(a.z+b.z)/2;CTRL.acc++;
  CTRL.crash={a:a.cs,b:b.cs,fx:fireFX(x,0,z)};
  for(const q of[a,b]){const g=q.J.g;q.J.crashed=true;if(q.alt>3){g.position.y=0;g.position.x+=(Math.random()-.5)*60;g.position.z+=(Math.random()-.5)*60;CTRL.crash.fx.position.set(g.position.x,0,g.position.z);}g.rotation.z+=.45;g.rotation.x+=.1;q.J.m.ab.forEach(c=>c.visible=false);}
  radio('관제탑',`사고 발생! ${a.cs} · ${b.cs}. 전 기 정지, 소방·구조대 출동!`);for(let k=0;k<4;k++)setTimeout(()=>tone(380,300,.8,'sawtooth',.15),k*900);
  $('crashTxt').textContent=`${a.cs} ↔ ${b.cs} · ${a.alt<3&&b.alt<3?'지상 충돌':'공중 충돌'}`;$('crashBox').hidden=false;}
function resolveCrash(){const C=CTRL.crash;if(!C)return;scene.remove(C.fx);
  for(const F of FLIGHTS.slice())if(F.jets.some(J=>J.crashed)){if(F.engStop){F.engStop();F.engStop=null;}F.jets.forEach(J=>{J.crashed=false;J.done=true;J.kin=false;parkPose(J,J.home);spClose(J.home);});
    (F.tmpP||[]).forEach(rmPerson);F.tmpP=[];if(F.alert){F.st='park';F.t=20;F.closed=1;F.reposed=1;F.req=null;if(F.onPark)F.onPark(F);}else dissolve(F);}
  CTRL.crash=null;CTRL.warn=[];$('crashBox').hidden=true;radio('관제탑','사고 수습 완료. 활주로 점검 끝, 운항 재개.');}
const bomRet=x=>(k,p0,zl)=>straightIn(p0,zl||RWZ2,'S',1388,bomTail(x));
const BOMBER_DEF=[['B52','b52',-820,'B-52H',-150,78],[null,'b52',-920,'B-52H',-150,78],[null,'b52',-1010,'B-52H',-150,78],[null,'b52',-1100,'B-52H',-150,78],[null,'b52',-725,'B-52H',-150,78],[null,'b52',-637,'B-52H',-150,78],["B1B","b1b",-555,"B-1B",-380,86],[null,"b1b",-480,"B-1B",-380,86],[null,"b1b",-405,"B-1B",-380,86],[null,"b1b",-330,"B-1B",-380,86],['B2','b2',B2X[0],'B-2A',-320,80],...B2X.slice(1).map(x=>[null,'b2',x,'B-2A',-320,80])];
const BGS={};
function initBombers(){const n={};
  for(const [k,node,x,nm,lo,vlo] of BOMBER_DEF){const g=BGS[x];if(!g)continue;equip(g,node);const J={g,m:{g,o:{},ab:addAB(g,[]),v:0,path:null},type:node};n[node]=(n[node]||0)+1;
    const inH=node==='b2',bh=inH?B2H.find(h=>h.x===x):null,no=`${nm} ${n[node]}호기`;
    addBay(J);J.home=inH?{dep:bomDep(x,lo,vlo,inH),ret:(k,p0,zl)=>straightIn(p0,zl||RWZ2,'S',1388,bomTail2(x)),arr:{side:'S',tail:bomTail2(x)},bk:k,bh,big:true,tow:{c:[x,B2Z],hd:PI}}:{dep:bomDep(x,lo,vlo,inH),ret:bomRet(x),arr:{side:'S',tail:bomTail(x)},bk:k,bh,big:true,tow:{c:[x,BZ],hd:PI}};const U={no,type:node,side:'B',grp:'B',J,F:null,label:inH?`${no} (B-2 격납고)`:`${no} (폭격기 주기장)`};J.U=U;J.cs=no;UNITS.push(U);parkPose(J,J.home);
    const it=AIRS.find(q=>q.g===g);if(it){it.J=J;it.off=()=>J.act||!g.visible;}}}
/* ---------- F/A-18E 슈퍼호넷 (분견대) — 모델 파일에 없어 코드로 만든 기체 (기수 +z, 바닥 y=0, 길이 18.3m · 날개폭 13.6m) ----------
   단면을 이어 붙인 동체 · 사각 공기흡입구 · LEX · 사다리꼴 주날개 · 수평꼬리 · 바깥으로 기운 쌍수직꼬리 · 쌍발 노즐 · 날개 끝 AIM-9 · 날개 밑 연료탱크 · 접히는 랜딩기어
   도장: 해군 저시인성 회색 2톤 · 미 해군 성조 휘장(작게) · NAVY 글씨 · 꼬리 부호 */
function loftGeo(S,seg=20){const pos=[],idx=[],ring=seg;
  for(const [z,hw,hh,yc,n,hb] of S)for(let i=0;i<ring;i++){const t=i/ring*PI*2,c=Math.cos(t),s=Math.sin(t),e=2/(n||2);pos.push(hw*Math.sign(c)*Math.pow(Math.abs(c),e),yc+(s<0&&hb?hb:hh)*Math.sign(s)*Math.pow(Math.abs(s),e),z);}   // hb: 아래쪽 높이(없으면 위와 같음)
  for(let k=0;k<S.length-1;k++)for(let i=0;i<ring;i++){const a=k*ring+i,b=k*ring+(i+1)%ring,c=a+ring,d=b+ring;idx.push(a,c,b,b,c,d);}
  for(const [k,fl] of[[0,1],[S.length-1,0]]){const cI=pos.length/3;pos.push(0,S[k][3],S[k][0]);for(let i=0;i<ring;i++){const a=k*ring+i,b=k*ring+(i+1)%ring;if(fl)idx.push(cI,a,b);else idx.push(cI,b,a);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;}
// 평면도 다각형(x,z) → 두께 t짜리 판 (y = y0 중심)
function plateGeo(P,t){const sh=new THREE.Shape();P.forEach(([x,z],i)=>i?sh.lineTo(x,-z):sh.moveTo(x,-z));const g=new THREE.ExtrudeGeometry(sh,{depth:t,bevelEnabled:false});g.rotateX(-PI/2);g.translate(0,-t/2,0);g.computeVertexNormals();return g;}
let F18T=null;
function buildF18(){if(F18T)return F18T;const root=new THREE.Group();root.name='f18';
  const top=M(0x3a4147,.55,.24),bot=M(0x4a5156,.55,.22),dk=M(0x1e2124,.55,.5),noz=M(0x3a3632,.42,.8),gl=new THREE.MeshStandardMaterial({color:0x5a4a26,roughness:.04,metalness:.85,transparent:true,opacity:.82}),   // 2026-12-12: 미 해군 전술 회색(위 진하게 · 아래 밝게) · 금빛 코팅 캐노피
    tire=M(0x111111,.9,0),strut=M(0x8c9094,.35,.6),wht=M(0xa4a6a4,.5,.1),rad=M(0x454c52,.55,.15),edge=M(0x40474c,.6,.3),gold=M(0x8a6a28,.2,.9),seat=M(0x1c1f22,.8,.1),well=M(0x8a8d90,.6,.2);
  paintMat(top,[1.15,1,.9]);paintMat(bot,[1.15,1,.8]);
  const add=(geo,mat,x=0,y=0,z=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);root.add(m);return m;};
  const plate=(P,t,mat,y,flip)=>{const Q=flip?P.map(([x,z])=>[-x,z]).reverse():P;return add(plateGeo(Q,t),mat,0,y,0);};
  // 동체: 아래로 살짝 처진 레이돔 → 각진 차인(옆 모서리)이 있는 앞동체 → 조종석 → 넓은 중앙동체 → 쌍발 엔진 뒷동체
  add(loftGeo([[9.32,.03,.03,1.98,2,.03],[9.05,.16,.15,1.98,2,.16],[8.5,.31,.28,2.0,2.1,.31],[7.7,.46,.42,2.05,2.2,.47],[6.7,.6,.55,2.12,2.4,.62],[5.7,.71,.65,2.18,2.6,.73],[4.7,.79,.72,2.22,2.8,.8],
    [3.6,.88,.75,2.22,3.0,.84],[2.6,1.02,.75,2.2,3.4,.86],[1.4,1.22,.74,2.14,3.8,.86],[0,1.38,.72,2.08,4,.84],[-2,1.43,.7,2.05,4,.8],[-4.2,1.37,.62,2.0,3.8,.72],[-6.2,1.25,.55,1.98,3.4,.62],[-7.8,1.12,.5,1.96,3,.55],[-8.45,1.06,.48,1.95,2.8,.52]],32),top);   // 2026-12-12: 조종석 밑 앞동체를 사진처럼 깊고 통통하게
  add(loftGeo([[9.36,.04,.04,1.96,2],[9.05,.15,.14,1.965,2]]),rad);
  // 차인(앞동체 옆 날카로운 모서리) — 기수에서 LEX로 이어짐
  for(const s of[1,-1])plate([[.05,8.6],[.66,6.4],[.84,4.6],[1.0,3.2],[.9,3.2],[.72,4.6],[.55,6.4],[.0,8.6]],.05,top,2.0,s<0);
  // 캐노피(물방울형) · 앞유리 틀 · 뒤 틀 · 사출좌석 머리받이 · 계기판 덮개 · 등줄기
  {const c=new THREE.Mesh(new THREE.SphereGeometry(1,28,14,0,PI*2,0,PI/2),gl);c.scale.set(.58,.56,2.65);c.position.set(0,2.8,3.45);root.add(c);   // F형 복좌기: 앞 · 뒤 조종석을 덮는 긴 캐노피
   const fr=(z,w,h)=>{const t=new THREE.Mesh(new THREE.TorusGeometry(1,.05,6,20,PI),edge);t.scale.set(w,h,1);t.position.set(0,2.8,z);root.add(t);};fr(5.35,.42,.33);fr(3.3,.57,.55);fr(1.3,.5,.45);
   box(.08,.07,4.4,edge,0,3.35,3.3,root);for(const sz of[4.15,2.35])box(.5,.62,.4,seat,0,3.0,sz,root);box(.5,.2,.35,dk,0,2.95,3.0,root);   // 앞 · 뒤 사출좌석 + 뒷좌석 계기판
  box(.62,.16,.5,dk,0,2.98,5.1,root);box(.05,.2,.35,gold,0,3.12,5.32,root);   // HUD 유리판
   add(loftGeo([[1.1,.5,.42,2.76,2.2],[-.6,.44,.3,2.7,2.2],[-3.8,.3,.2,2.58,2]]),top);}
  // LEX: 조종석 옆부터 주날개 앞전까지 크게 굽은 판 + 위 펜스(작은 세로판)
  for(const s of[1,-1]){plate([[.72,6.4],[.92,5.6],[1.18,4.6],[1.48,3.5],[1.8,2.4],[2.05,1.4],[2.2,.6],[2.25,-.2],[1.0,-.2],[.75,3.0]],.14,top,2.2,s<0);box(.04,.3,1.0,top,s*1.55,2.4,1.2,root);}   // LEX: 조종석 옆에서 날개 뿌리까지 크게 휘어 넓어지는 판 + 위 펜스
  // 공기흡입구(사다리꼴 캐럿형): 동체 옆으로 붙은 각진 덕트 + 앞쪽으로 기운 입구 · 안쪽 검은 덕트 · 경계층 분리판
  for(const s of[1,-1]){add(loftGeo([[2.78,.37,.5,1.6,8],[2.3,.41,.52,1.58,8],[1.0,.45,.53,1.6,6],[-.6,.43,.49,1.66,5],[-2.4,.32,.4,1.76,4]],24),top,s*1.3,0,0);
    const F=new THREE.Group();F.position.set(s*1.3,1.6,2.8);F.rotation.set(-.28,s*.1,0);root.add(F);   // 사다리꼴 입구 테두리(위가 앞으로 나옴) + 안쪽 검은 덕트
    box(.8,.07,.09,edge,0,.5,0,F);box(.66,.07,.09,edge,0,-.5,0,F);box(.07,1.04,.09,edge,s*.38,0,0,F).rotation.z=s*.08;box(.07,1.04,.09,edge,-s*.36,0,0,F);
    const ip=new THREE.Mesh(new THREE.PlaneGeometry(.7,.96),dk);ip.position.z=-.06;F.add(ip);
    box(.04,.9,.75,edge,s*.9,1.7,2.35,root);}
  // 주날개: 앞전 개(dog)이빨(바깥 앞전 플랩이 살짝 앞으로 튀어나옴) · 날개 접힘선 · 앞전 플랩 · 뒷전 플랩 · 에일러론
  for(const s of[1,-1]){plate([[1.6,1.2],[4.3,-.55],[4.3,-.4],[6.45,-1.82],[6.45,-3.32],[4.3,-3.58],[1.6,-3.75]],.17,top,2.02,s<0);
    plate([[1.9,.98],[4.25,-.55],[4.25,-.78],[1.9,.72]],.18,edge,2.03,s<0);plate([[4.36,-.42],[6.4,-1.8],[6.4,-2.0],[4.36,-.64]],.18,edge,2.03,s<0);   // 앞전 플랩
    plate([[1.7,-3.2],[4.25,-3.08],[4.25,-3.6],[1.7,-3.73]],.18,edge,2.03,s<0);plate([[4.35,-3.05],[6.4,-2.92],[6.4,-3.3],[4.35,-3.56]],.18,edge,2.03,s<0);   // 플랩 · 에일러론
    plate([[4.55,-.6],[4.62,-.6],[4.62,-3.55],[4.55,-3.55]],.19,dk,2.03,s<0);   // 날개 접힘선
    // 날개 끝 AIM-9X 레일 + 미사일
    box(.08,.12,2.0,edge,s*6.5,2.02,-2.4,root);const m=cyl(.065,.065,2.9,wht,10);m.rotation.x=PI/2;m.position.set(s*6.62,1.98,-2.2);root.add(m);const sk=cyl(.0,.065,.32,M(0x9aa6b0,.2,.6),10);sk.rotation.x=PI/2;sk.position.set(s*6.62,1.98,-.6);root.add(sk);
    for(const a of[0,PI/2]){const fn=box(.34,.02,.22,wht,s*6.62,1.98,-3.5,root);fn.rotation.z=a;}
    // 파일런 3개: 안쪽 480갤런 탱크 · 가운데 · 바깥 AIM-120
    for(const [px,kind] of[[2.6,'tank'],[3.85,'amr'],[5.1,'amr']]){box(.12,.34,1.7,bot,s*px,1.8,-1.5,root);
      if(kind==='tank'){const tk=new THREE.Mesh(new THREE.SphereGeometry(1,18,10),bot);tk.scale.set(.37,.37,2.5);tk.position.set(s*px,1.36,-1.4);root.add(tk);for(const a of[0,PI/2])box(.02,.6,.4,bot,s*px,1.36,-3.6,root).rotation.z=a+PI/4;}
      else{const a=cyl(.09,.09,3.65,wht,10);a.rotation.x=PI/2;a.position.set(s*px,1.5,-1.4);root.add(a);const n=new THREE.Mesh(new THREE.ConeGeometry(.09,.35,10),wht);n.rotation.x=PI/2;n.position.set(s*px,1.5,.5);root.add(n);
        for(const r of[0,PI/2]){box(.4,.015,.28,wht,s*px,1.5,-.2,root).rotation.z=r+PI/4;box(.5,.015,.3,wht,s*px,1.5,-3.1,root).rotation.z=r+PI/4;}}}
    // 수평꼬리(전동식 스태빌레이터)
    plate([[1.25,-5.8],[3.65,-7.35],[3.65,-8.25],[2.4,-8.5],[1.25,-8.9]],.12,top,1.98,s<0);
    // 수직꼬리: 바깥으로 20° 기운 판 + 방향타 · 끝 항법등 자리 · 뿌리 페어링
    const V=new THREE.Group();V.position.set(s*1.02,2.5,0);V.rotation.z=-s*.35;root.add(V);
    const vg=plateGeo([[0,-3.7],[0,-7.7],[3.05,-8.45],[3.05,-7.0]],.13);vg.rotateZ(PI/2);V.add(new THREE.Mesh(vg,top));
    const rg=plateGeo([[.25,-7.1],[.25,-7.7],[1.9,-8.1],[1.9,-7.55]],.14);rg.rotateZ(PI/2);V.add(new THREE.Mesh(rg,edge));
    const cap=box(.15,.12,.9,dk,0,3.07,-7.85,V);
    // 엔진 노즐: 바깥 링 + 꽃잎(페탈) 12장 + 안쪽 애프터버너 링
    const nz=cyl(.52,.47,1.15,noz,20);nz.rotation.x=PI/2;nz.position.set(s*.62,1.94,-8.85);root.add(nz);
    for(let i=0;i<12;i++){const a=i/12*PI*2,p=box(.2,.03,.5,noz,s*.62+Math.cos(a)*.47,1.94+Math.sin(a)*.47,-9.55,root);p.rotation.z=a+PI/2;p.rotation.x=0;}
    const ni=new THREE.Mesh(new THREE.CircleGeometry(.42,18),dk);ni.position.set(s*.62,1.94,-9.42);ni.rotation.y=PI;root.add(ni);const ring=new THREE.Mesh(new THREE.TorusGeometry(.3,.04,6,18),M(0x6b5a48,.4,.8));ring.position.set(s*.62,1.94,-9.38);root.add(ring);}
  // 표적 포드(ATFLIR, 왼쪽 흡입구 밑) · 공중급유 프로브(오른쪽 기수 위, 접힘 문) · 테일후크 · 안테나 · 등 조명
  {const p=cyl(.17,.17,2.1,bot,14);p.rotation.x=PI/2;p.position.set(1.32,.98,.2);root.add(p);const d=new THREE.Mesh(new THREE.SphereGeometry(.17,14,10),gold);d.position.set(1.32,.98,1.25);root.add(d);box(.1,.2,.8,bot,1.32,1.15,.2,root);
   const pr=cyl(.05,.05,1.5,strut,8);pr.rotation.x=PI/2;pr.position.set(-.58,2.62,6.55);root.add(pr);box(.1,.1,1.6,top,-.58,2.55,6.4,root);
   const hk=box(.08,.08,1.9,dk,0,1.42,-7.4,root);hk.rotation.x=.12;box(.14,.1,.25,M(0xd8b11e,.5,.3),0,1.32,-8.3,root);
   box(.05,.3,.25,dk,0,2.98,-1.5,root);box(.05,.22,.2,dk,0,1.3,1.0,root);for(const z of[-4.5,-6])box(.3,.02,.06,M(0xa8d8a0,.4,.1),0,2.53,z,root);}
  // 랜딩기어(이륙하면 숨김): 앞바퀴 쌍 + 사출 런치바 · 바퀴 문 / 주바퀴(트레일링 암) + 사선 지지대 + 바퀴 문 · 기어 수납부
  const gear=[];const gm=m=>{gear.push(m);return m;};
  gm(box(.13,1.2,.13,strut,0,.85,6.2,root));gm(box(.2,.2,.3,strut,0,.45,6.22,root));for(const x of[-.18,.18]){const w=cyl(.3,.3,.17,tire,14);w.rotation.z=PI/2;w.position.set(x,.3,6.25);root.add(gm(w));}
  {const lb=box(.06,.06,.9,strut,0,.55,6.7,root);lb.rotation.x=.5;gm(lb);for(const s of[1,-1])gm(box(.03,.55,1.1,bot,s*.3,1.2,6.2,root));gm(box(.55,.05,1.2,well,0,1.35,6.2,root));}
  for(const s of[1,-1]){gm(box(.15,1.1,.15,strut,s*1.58,.95,-.75,root));const br=box(.08,.08,1.2,strut,s*1.58,1.05,-.3,root);br.rotation.x=-.6;gm(br);
    gm(box(.04,.9,1.5,bot,s*1.98,1.1,-.6,root));gm(box(.7,.05,1.4,well,s*1.45,1.28,-.7,root));
    const w=cyl(.43,.43,.32,tire,18);w.rotation.z=PI/2;w.position.set(s*1.62,.43,-1.0);root.add(gm(w));const hb=cyl(.2,.2,.34,strut,12);hb.rotation.z=PI/2;hb.position.set(s*1.62,.43,-1.0);root.add(gm(hb));}
  // 휘장 · 글씨: 저시인성 가상 휘장(작게) — 동체 옆 · 왼쪽 날개 위 · 오른쪽 날개 밑
  const ins=insTex('uslow'),txt=(w,h,f)=>new THREE.MeshStandardMaterial({map:canvasTex(w,h,f),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,roughness:.6});
  const navy=txt(512,128,(q,w,h)=>{q.clearRect(0,0,w,h);q.fillStyle='rgba(58,62,66,.9)';q.font='bold 96px sans-serif';q.textAlign='center';q.fillText('7TH WING',w/2,100);});
  const tail=txt(256,256,(q,w,h)=>{q.clearRect(0,0,w,h);q.fillStyle='rgba(58,62,66,.9)';q.textAlign='center';q.font='bold 110px sans-serif';q.fillText('GR',w/2,118);q.font='bold 64px sans-serif';q.fillText('TFS-154',w/2,206);});
  const bno=txt(256,96,(q,w,h)=>{q.clearRect(0,0,w,h);q.fillStyle='rgba(58,62,66,.9)';q.font='bold 70px sans-serif';q.textAlign='center';q.fillText('201',w/2,76);});
  const dec=(mat,w,h,x,y,z,ry,rx=0)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.set(rx,ry,0,'YXZ');m.userData.ins=1;root.add(m);return m;};
  for(const s of[1,-1]){dec(ins,1.2,.52,s*1.46,2.05,-3.4,s*PI/2);dec(navy,1.5,.38,s*1.31,2.1,-6.0,s*PI/2);dec(bno,.7,.26,s*.83,2.25,6.4,s*PI/2);}
  dec(ins,1.5,.65,4.0,2.115,-2.2,0,-PI/2).rotation.z=PI;dec(ins,1.5,.65,-4.0,1.925,-2.2,0,PI/2);
  for(const s of[1,-1]){const V=root.children.find(c=>c.isGroup&&Math.sign(c.position.x)===s);const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.5),tail);m.position.set(.075*s,1.6,-6.9);m.rotation.y=s*PI/2;m.userData.ins=1;V.add(m);}
  {root.updateMatrixWorld(true);const gs=new Set(gear),G=new Map();   // 2026-12-13: 움직이지 않는 부품(바퀴 · 다리 · 표식 제외)을 재질별로 합침 — 한 대 170개 → 약 20개 그리기
    root.traverse(o=>{if(!o.isMesh||gs.has(o)||o.userData.ins||Array.isArray(o.material)||o.material.transparent)return;const sig=mrgSig(o.geometry);if(!sig)return;const k=o.material.uuid+sig;(G.get(k)||G.set(k,[]).get(k)).push(o);});
    for(const L of G.values()){if(L.length<2)continue;const {geo}=mrgGeo(L.map(o=>o.geometry),L.map(o=>o.matrixWorld)),me=new THREE.Mesh(geo,L[0].material);L.forEach(o=>o.parent.remove(o));root.add(me);}}
  root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});root.userData.gearIdx=gear.map(m=>root.children.indexOf(m));
  return F18T=root;}
// 복제한 기체에서 바퀴 · 다리를 찾아 이륙 뒤 숨김(eqTick의 gearM)
function f18Gear(g){const a=g.children[0];g.userData.gearM=F18T.userData.gearIdx.map(i=>a.children[i]).filter(Boolean);}
// 출격 자원: 엄체호(F-15K만) · 서쪽 주기장(F-16) · 동쪽 차양(F-35) · 중앙 차양(F-22) · 폭격기 대대
function initUnits(lod,F){const fab=[[.62,1.9,-9.4],[-.62,1.9,-9.4]],f22ab=[[.55,1.55,-8.6],[-.55,1.55,-8.6]],f35ab=[[0,1.5,-7.3]],f16ab=[[0,1.92,-6.0]];
  const f18ab=[[.62,1.94,-9.45],[-.62,1.94,-9.45]];
  const mk=ty=>ty==='f18'?(J=>{f18Gear(J.g);return J;})(mkJet(buildF18(),null,[],f18ab,'f18')):ty==='f15e'?mkJet(lod,null,[],fab,'f15e'):ty==='f22'?mkJet(F('f22'),F('f22_dc'),[],f22ab,'f22'):ty==='f35'?mkJet(F('f35'),F('f35_dc'),[],f35ab,'f35'):mkJet(F('f16'),null,[],f16ab,'f16');
  const add=(no,ty,side,grp,home,label)=>{const J=mk(ty);J.home=home;J.type=ty;if(ty!=='f18')setLoadout(J.g,ty,ty==='f15e'||ty==='f16'?'TR':'NONE');if(ty==='f35')insPut(J.g.children[0],'f35',grp==='AE'?'uslow':'roklow');regFlightJet(J,ty);const U={no,type:ty,side,grp,J,F:null,label};J.U=U;J.cs=no;UNITS.push(U);parkPose(J,home);};
  for(const S of HAS)add(S.no+'호','f15e','H',S.loop==='W'?'H1':'H2',{sh:S,dep:hasDep(S),arr:{ex:400,tail:hasTail(S)},tow:{c:[S.x,S.z],hd:S.hd}},`${S.no}호 엄체호`);
  for(const S of WHAS)add(S.no+'호','f15e','H','H3',{sh:S,dep:whDep(S),arr:{ex:400,tail:whTail(S)},tow:{c:[S.x,S.z],hd:0}},`${S.no}호 엄체호 (서쪽)`);
  const ap=(L,grp,nm)=>L.forEach(([x,ty],i)=>{if(ty!=='f15e'&&ty!=='f18'&&!F(ty))return;add(`${{AW:'서',AE:'동',AC:'랩'}[grp]}${i+1}`,ty,'A',grp,{x,dep:grp==="AW"?apDep(x,108):grp==="AC"?apDep(x,92):apDep(x,100),arr:{ex:1388,tail:grp==="AW"?apTail(x,20):grp==="AC"?hgTail(x,92,90,58):aeTail(x)}},`${nm} ${i+1}번`);});
  ap(APRON_E,'AE','동쪽 F-35 차양');ap(APRON_C,'AC','F-22 랩터 격납고');
  if(F('f16'))TWINS.forEach(T=>T.bays.forEach(b=>add(b.no,'f16','A','HS',{bh:b.H,dep:b.dep,arr:{side:'S',lcS:true,tail:b.tail},tow:{c:[b.wx,b.wz],hd:T.th}},`쌍둥이 격납고 ${b.no} (단지 ${+b.no.slice(1)>14?2:1})`)));
  if(F('f35'))FDOME.forEach(S=>add('F'+S.no.padStart(2,'0'),'f35','H','HF',{sh:S,dep:S.dep,arr:{side:'S',lcS:true,tail:S.tail},tow:{c:[S.x,S.z],hd:S.hd}},`F-35 엄체호 ${S.no}호 (단지 ${+S.no>8?2:1})`));MKJ=mk;}
let MKJ=null;
// 2026-12-22 캐노피: 엔진 꺼진 채 주기 중이면 열려 있고, 시동을 걸면 닫힘. 유리 부분만 경첩(F-35는 앞 · 나머지는 뒤)을 중심으로 돌림. F-15K는 앞유리(z>6.0)는 고정
const CAN_DEF={f15e:{re:/^(airframe|lod)_[45]$/,cut:6.0,a:-.95},f16:{re:/^f16_2[45]$/,a:-.72,hy:.08},f22:{re:/^f22_26$/,a:-.8},f35:{re:/^f35_4$/,a:.62,front:1}},CANJ=[],CANSPL={};
function canSplit(geo,rel,cut){const k=geo.uuid;if(CANSPL[k])return CANSPL[k];const g=geo.index?geo.toNonIndexed():geo,p=g.attributes.position,n=p.count/3|0,keep=[],mov=[],v=new THREE.Vector3();
  for(let i=0;i<n;i++){let z=0;for(let j=0;j<3;j++){v.fromBufferAttribute(p,i*3+j).applyMatrix4(rel);z+=v.z/3;}(z<cut?mov:keep).push(i);}
  const sub=L=>{const o=new THREE.BufferGeometry();for(const nm in g.attributes){const a=g.attributes[nm],s=a.itemSize,arr=new Float32Array(L.length*3*s),get=[a.getX,a.getY,a.getZ,a.getW];
    L.forEach((t,j)=>{for(let q=0;q<3;q++)for(let c=0;c<s;c++)arr[(j*3+q)*s+c]=get[c].call(a,t*3+q);});o.setAttribute(nm,new THREE.BufferAttribute(arr,s,a.normalized));}return o;};
  return CANSPL[k]=mov.length?[sub(keep),sub(mov)]:null;}
function canInit(J,type){const D=CAN_DEF[type];if(!D||J.can)return;const g=J.g,P=g.children[0];if(!P)return;g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),ms=[],parts=[];
  P.traverse(o=>{if(o.isMesh&&D.re.test(o.name))ms.push(o);});if(!ms.length)return;
  for(const m of ms){if(D.cut==null){parts.push(m);continue;}const rel=new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld),sp=canSplit(m.geometry,rel,D.cut);if(!sp)continue;
    m.geometry=sp[0];const c=new THREE.Mesh(sp[1],m.material);c.name=m.name+'_can';c.castShadow=false;c.renderOrder=m.renderOrder;m.add(c);c.updateMatrixWorld(true);parts.push(c);}
  if(!parts.length)return;const box=new THREE.Box3();parts.forEach(p=>{const b=new THREE.Box3().setFromObject(p);b.applyMatrix4(inv);box.union(b);});
  const toP=new THREE.Matrix4().copy(P.matrixWorld).invert().multiply(g.matrixWorld),h=new THREE.Vector3(0,box.min.y+(box.max.y-box.min.y)*(D.hy==null?.3:D.hy),D.front?box.max.z:box.min.z).applyMatrix4(toP);
  const ax=new THREE.Vector3(1,0,0).transformDirection(toP);const pv=new THREE.Group();pv.position.copy(h);P.add(pv);pv.updateMatrixWorld(true);parts.forEach(p=>pv.attach(p));
  J.can={pv,ax,a:D.a,s:1,snd:0};canSet(J.can);CANJ.push(J);}
function canSet(C){const e=C.s*C.s*(3-2*C.s);C.pv.quaternion.setFromAxisAngle(C.ax,C.a*e);}
function canTick(dt){for(const J of CANJ){const C=J.can,run=J.act||J.engT!=null||J.crashed||(boarded&&boarded.it&&boarded.it.J===J&&engineOn),w=run?0:1;if(C.s===w){C.snd=0;continue;}
    if(!J.g.visible){C.s=w;canSet(C);continue;}
    if(!C.snd){C.snd=1;const p=J.g.position,d=Math.hypot(p.x-camera.position.x,p.z-camera.position.z);if(ac&&d<60){const v=.05*Math.min(1,12/(d+4));tone(320,300,3.6,'triangle',v*.5);tone(95,92,3.8,'sawtooth',v);setTimeout(()=>tone(140,60,.16,'sine',v*3),3700);}}
    C.s=Math.max(0,Math.min(1,C.s+Math.sign(w-C.s)*dt/4));canSet(C);}}
// 렉 줄이기: 문 닫힌 엄체호 · 격납고 안에 서 있는 기체는 밖(45m 넘게 떨어진 곳)에서 안 보이므로 그리지 않음
// 렉 줄이기 2: 멀리 있는 작은 물체(가로등 · 표지판 · 작은 장비 등)는 화면에 몇 점밖에 안 되므로 그리지 않음 (지도 볼 때는 모두 그림) — 연기 · 불꽃 입자 묶음(InstancedMesh)처럼 여러 곳에 흩어져 그려지는 물체는 빼야 함(예전엔 이것까지 숨겨 미사일 연기 · 폭발이 안 보였음)
let DC=null,dcT0=0;
function distCull(){const cp=camera.position;
  if(!DC){if(!dcT0){dcT0=performance.now();return;}if(performance.now()-dcT0<6000)return;
    const ex=new Set([sky,stars]);UNITS.forEach(U=>U.J&&ex.add(U.J.g));PPL.forEach(P=>ex.add(P.g));VEH.forEach(v=>{ex.add(v.g);(v.trailers||[]).forEach(t=>ex.add(t.g));});
    DC=[];const s=new THREE.Sphere();for(const top of scene.children){if(ex.has(top)||!top.visible)continue;top.updateMatrixWorld(true);const ms=[];
      top.traverse(m=>{if(!m.isMesh||m.userData._m||m.isInstancedMesh||!m.frustumCulled||!m.visible||!m.geometry)return;{const mt=Array.isArray(m.material)?m.material[0]:m.material;if(mt&&(mt.blending===THREE.AdditiveBlending||(mt.emissive&&mt.emissive.getHex()&&mt.emissiveIntensity>0)||(mt.isMeshBasicMaterial&&mt.color&&mt.color.getHSL({}).l>.45)))return;}/* 2026-12-10: 불빛(빛나는 재질)은 멀어도 숨기지 않음 */if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();s.copy(m.geometry.boundingSphere).applyMatrix4(m.matrixWorld);if(s.radius<25)ms.push({m,x:s.center.x,y:s.center.y,z:s.center.z,r:Math.max(.05,s.radius),h:0});});
      if(ms.length)DC.push({top,p:top.position.clone(),ms});}}
  for(let i=DC.length-1;i>=0;i--){const e=DC[i];if(e.top.parent!==scene||e.top.position.distanceToSquared(e.p)>.25){e.ms.forEach(q=>{if(q.h){q.m.visible=true;q.h=0;}});DC.splice(i,1);continue;}
    for(const q of e.ms){const d=Math.hypot(q.x-cp.x,q.y-cp.y,q.z-cp.z),hide=!mapOpen&&d>220&&d>q.r*600;if(hide&&!q.h){if(!q.m.visible)continue;q.m.visible=false;q.h=1;}else if(!hide&&q.h){q.m.visible=true;q.h=0;}}}}
let pcT=0,pcMap=false;function parkCull(now){if(mapOpen!==pcMap){pcMap=mapOpen;pcT=0;}if(now-pcT<400)return;pcT=now;const cp=camera.position;distCull();
  for(const U of UNITS){const J=U.J,h=J.home;if(!J||!h)continue;const D=h.sh&&!h.sh.own?h.sh:h.bh;let hide=false;
    if(D&&!J.act&&!J.tow&&!J.svc&&D.d===0&&D.dT===0){const p=J.g.position;hide=Math.hypot(p.x-D.x,p.z-D.z)<10&&Math.hypot(cp.x-D.x,cp.z-D.z)>45;}
    if(hide&&J.g.visible){J.g.visible=false;J._pc=1;}else if(!hide&&J._pc){J.g.visible=true;J._pc=0;}}}
