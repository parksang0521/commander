/* ---------- 2026-12-11: 휴전선 아래 최전방 포병대대 ----------
   K9 자주포 20문(포대 4개 × 5문, 산을 파고 만든 콘크리트 진지 안) · 천무 다련장 8대(흙 방벽 안) · 대대 본부 · 생활관 · 철조망 울타리
   위치: 중부전선, 휴전선(z -20000)에서 남쪽으로 약 4km. 포는 모두 북쪽(적 방향)을 겨눔. 지도 바로 가기로 갈 수 있음 */
var ARTY={x:KR_ARMY[0],z:KR_ARMY[1],x0:-620,x1:680,z0:-260,z1:340,th:.75,ar:{x0:-560,x1:700,z0:-1000,z1:-440}};   // th: 부대 전체를 휴전선과 나란히 돌린 각도(북동쪽으로 43°) · ar: 앞쪽 기갑부대 터
function artL(x,z){const A=ARTY,dx=x-A.x,dz=z-A.z,c=Math.cos(A.th),s=Math.sin(A.th);return [dx*c-dz*s,dx*s+dz*c];}   // 월드 → 부대 기준 좌표
function artW(lx,lz){const A=ARTY,c=Math.cos(A.th),s=Math.sin(A.th);return [A.x+lx*c+lz*s,A.z-lx*s+lz*c];}   // 부대 기준 → 월드
function inArty(x,z){const A=ARTY;if(!A)return false;const [lx,lz]=artL(x,z),R=A.ar,b=1.5;return (lx>A.x0+b&&lx<A.x1-b&&lz>A.z0+b&&lz<A.z1-b)||(lx>R.x0+b&&lx<R.x1-b&&lz>R.z0+b&&lz<R.z1-b)||(Math.abs(lx-20)<7&&lz>R.z1-2&&lz<A.z0+2);}
{const AX=ARTY.x,AZ=ARTY.z,TH=ARTY.th,A=artW,rnd=Math.random;
// 한국군 위장 무늬: 바탕 + 둥근 얼룩 + 크림색 구불구불한 줄 (화면 밝기에 맞춰 조금 어둡게)
const blob=(g,x,y,R)=>{const n=9,P=[];for(let k=0;k<n;k++){const a=k/n*PI*2,r=R*(.55+rnd()*.6);P.push([x+Math.cos(a)*r*1.5,y+Math.sin(a)*r]);}
  g.beginPath();g.moveTo((P[0][0]+P[n-1][0])/2,(P[0][1]+P[n-1][1])/2);for(let k=0;k<n;k++){const a=P[k],b=P[(k+1)%n];g.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);}g.fill();};
const camoTex=(base,cols,sq,n,R)=>canvasTex(512,512,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);
  for(let i=0;i<n;i++){g.fillStyle=cols[i%cols.length];const x=rnd()*w,y=rnd()*h,r=R*(.6+rnd()*.8);for(const ox of[-w,0,w])for(const oy of[-h,0,h])blob(g,x+ox,y+oy,r);}
  g.strokeStyle=sq;g.lineCap='round';for(let i=0;i<10;i++){g.lineWidth=5+rnd()*5;const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+30,y-40,x+60,y+30,x+90+rnd()*40,y-10);g.stroke();}
  speck(g,w,h,5000,.12);},[1,1]);
const vehT=camoTex('#4d5a33',['#8a7148','#5a4228','#1d1e18','#3f4a2a'],'#cfc6a6',26,44);
const vehM=M(0x9a9a92,.82,.08,{map:vehT}),D=M(0x11130d,.85,.1),rubM=M(0x080808,.92,0),blkM=M(0x020202,1,0);
const trkT=canvasTex(64,256,(g,w,h)=>{g.fillStyle='#1b1b18';g.fillRect(0,0,w,h);g.fillStyle='#34342e';for(let y=0;y<h;y+=16){g.fillRect(0,y,w,9);g.fillStyle='#0c0c0a';g.fillRect(w/2-4,y+2,8,5);g.fillStyle='#34342e';}},[1,8]);
const trkM=M(0xffffff,.85,.3,{map:trkT});
const seg=(g,w,t,mat,x,y1,z1,y2,z2)=>{const L=Math.hypot(y2-y1,z2-z1),b=box(w,t,L,mat,x,(y1+y2)/2,(z1+z2)/2,g);b.rotation.x=-Math.atan2(y2-y1,z2-z1);return b;};
const cy=(g,a,b,h,mat,x,y,z,rx,rz,s=14)=>{const c=cyl(a,b,h,mat,s);c.position.set(x,y,z);if(rx)c.rotation.x=rx;if(rz)c.rotation.z=rz;g.add(c);return c;};

// ---- K9 천둥 155mm 자주포: 궤도(보기륜 6쌍 · 앞 기동륜 · 뒤 유동륜) · 경사진 앞 장갑 · 길고 각진 포탑 · 52구경장 포신(배연기 · 다공식 포구 제퇴기)
function k9Mesh(){let g=new THREE.Group();
  for(const sd of[-1,1]){const X=sd*1.42;
    for(let i=0;i<6;i++){const z=-2.5+i*1.0;cy(g,.34,.34,.5,vehM,X,.36,z,0,PI/2,16);cy(g,.15,.15,.52,D,X,.36,z,0,PI/2,10);cy(g,.345,.345,.12,rubM,X+sd*.2,.36,z,0,PI/2,16);}
    cy(g,.33,.33,.5,D,X,.8,3.05,0,PI/2,12);cy(g,.37,.37,.16,D,X,.8,3.05,0,PI/2,10);cy(g,.3,.3,.48,vehM,X,.62,-3.25,0,PI/2,14);
    for(const z of[-1.6,0,1.6])cy(g,.1,.1,.4,D,X,.98,z,0,PI/2,8);
    box(.58,.1,5.7,trkM,X,.05,-.05,g);box(.58,.08,6.3,trkM,X,1.17,-.1,g);seg(g,.58,.09,trkM,X,.05,2.8,.9,3.42);seg(g,.58,.09,trkM,X,.9,3.42,1.17,3.1);
    seg(g,.58,.09,trkM,X,.05,-2.85,.7,-3.56);seg(g,.58,.09,trkM,X,.7,-3.56,1.17,-3.2);
    box(.62,.06,7.3,vehM,X,1.33,-.1,g);box(.06,.25,7.3,vehM,X+sd*.31,1.22,-.1,g);
    for(let i=0;i<3;i++)box(.04,.4,.55,D,sd*1.73,1.6,-2.4+i*1.5,g);
    const hl=box(.42,.34,.32,D,sd*1.3,2.08,3.45,g);box(.16,.12,.03,vX.lens,sd*1.3,2.1,3.62,g);box(.1,.1,.03,vX.ind,sd*1.08,2.1,3.62,g);
    box(.04,.5,.04,D,sd*1.52,2.1,3.58,g);box(.04,.5,.04,D,sd*1.08,2.1,3.58,g);box(.48,.04,.04,D,sd*1.3,2.33,3.58,g);
    cy(g,.07,.07,.25,D,sd*.75,.85,3.95,PI/2);}
  box(2.25,.95,6.9,vehM,0,.95,-.15,g);box(3.42,.55,7.0,vehM,0,1.6,-.25,g);
  seg(g,2.6,.14,vehM,0,.5,3.25,1.25,3.95);seg(g,3.42,.14,vehM,0,1.25,3.95,1.9,2.9);box(3.42,.3,.4,vehM,0,1.4,3.3,g);
  cy(g,.38,.38,.08,vehM,-.85,1.98,2.55);for(let i=0;i<3;i++)box(.18,.12,.1,M(0x1a2632,.15,.7),-.85+(i-1)*.22,2.02,2.95,g);
  box(.08,.08,1.3,D,-.35,1.95,2.6,g).rotation.y=.35;box(.08,.08,1.3,D,.35,1.95,2.6,g).rotation.y=-.35;
  const body=packVeh(g);g=new THREE.Group();
  box(3.3,1.3,4.6,vehM,0,2.525,-1.35,g);seg(g,3.1,.3,vehM,0,2.35,1.05,3.05,.75);box(3.3,.6,.6,vehM,0,2.15,1.1,g);
  box(3.1,.12,4.3,vehM,0,3.22,-1.45,g);
  for(const sd of[-1,1]){box(.35,.75,2.6,vehM,sd*1.83,2.45,-1.3,g);box(.37,.04,2.62,D,sd*1.83,2.55,-1.3,g);
    for(let i=0;i<4;i++){const s=cy(g,.065,.065,.32,D,sd*1.62,2.95-i*.0,.55-i*.16,PI/2-.5);s.rotation.z=-sd*.35;}
    box(.05,.5,.05,D,sd*1.2,3.5,-3.5,g);}
  box(3.2,.08,.9,D,0,2.95,-4.05,g);for(const sd of[-1,0,1])box(.05,.55,.05,D,sd*1.55,3.2,-4.45,g);box(3.15,.05,.05,D,0,3.45,-4.45,g);box(3.1,.45,.8,M(0x1c1f12,.95,0),0,3.2,-4.05,g);
  cy(g,.5,.55,.35,vehM,-.9,3.42,-.6,0,0,16);cy(g,.46,.46,.06,vehM,-.9,3.63,-.6,0,0,16);for(let i=0;i<5;i++){const a=i/5*PI*2;box(.12,.1,.06,M(0x1a2632,.15,.7),-.9+Math.sin(a)*.5,3.45,-.6+Math.cos(a)*.5,g).rotation.y=a;}
  box(.18,.24,.85,D,-.9,3.85,-.35,g);cy(g,.035,.04,1.3,D,-.9,3.88,.6,PI/2,0,6);box(.22,.2,.3,M(0x3d4a2a,.8,.1),-.68,3.78,-.4,g);box(.5,.4,.04,D,-.9,3.9,.15,g);
  cy(g,.4,.4,.08,vehM,.85,3.3,-1.2);box(.35,.22,.35,D,.85,3.42,-.3,g);box(.25,.18,.2,M(0x1a2632,.15,.7),.85,3.42,-.13,g);
  for(const ax of[-1.3,1.3]){const an=cy(g,.012,.02,3.2,D,ax,4.85,-3.3,0,0,5);an.rotation.x=-.12;}
  const tur=packVeh(g),gun=new THREE.Group(),brl=new THREE.Group();
  box(1.45,1.1,.55,vehM,0,0,0,gun);box(.95,.85,.9,vehM,0,0,.5,gun);cy(gun,.28,.28,1.9,vehM,0,0,1.4,PI/2,0,18);cy(gun,.31,.31,.12,D,0,0,.5,PI/2,0,18);
  cy(brl,.14,.175,6.4,vehM,0,0,5.55,PI/2,0,18);cy(brl,.23,.23,1.0,vehM,0,0,4.3,PI/2,0,18);cy(brl,.165,.23,.3,vehM,0,0,4.95,PI/2,0,18);cy(brl,.23,.165,.3,vehM,0,0,3.65,PI/2,0,18);
  cy(brl,.19,.19,1.15,D,0,0,9.3,PI/2,0,16);for(let i=0;i<6;i++)cy(brl,.225,.225,.1,vehM,0,0,8.82+i*.19,PI/2,0,16);cy(brl,.24,.24,.12,vehM,0,0,8.72,PI/2,0,16);
  cy(brl,.13,.13,.02,blkM,0,0,9.89,PI/2,0,14);
  // 움직이는 부품은 따로 묶음: 포탑(tp, 링 중심 z -1 에서 회전) → 포(gun, 고각) → 포신(brl, 주퇴)
  packVeh(gun);packVeh(brl);gun.add(brl);gun.position.set(0,2.45,1.6);gun.rotation.x=-.015;tur.add(gun);
  const tp=new THREE.Group();tp.position.z=-1;tur.position.z=1;tp.add(tur);body.add(tp);tp.name='tp';gun.name='gun';brl.name='brl';
  return body;}

// ---- 천무 다련장(K239): 8×8 차륜 · 방탄 캡(경사진 앞유리 2장 · V자 그릴) · 장비실 · 회전 발사대 · 발사관 6개씩 든 포드 2개
function chunMesh(){const g=new THREE.Group();
  for(const z of[3.3,1.85,-1.55,-3.0]){vWheel(g,-1.08,z,.6,.45);vWheel(g,1.08,z,.6,.45);}
  for(const sd of[-1,1]){vFender(g,sd*1.08,2.58,.6,.5,vehM);vFender(g,sd*1.08,-2.28,.6,.5,vehM);
    box(.5,.55,1.1,vehM,sd*1.12,1.35,.15,g);box(.52,.04,1.12,D,sd*1.12,1.45,.15,g);
    cy(g,.09,.12,1.1,D,sd*1.25,.75,-4.25);box(.4,.05,.4,D,sd*1.25,.2,-4.25,g);cy(g,.09,.12,1.1,D,sd*1.3,.75,.62);
    for(let k=0;k<3;k++)box(.45,.04,.3,D,sd*1.2,.75+k*.42,2.35,g);
    const w=new THREE.Mesh(new THREE.PlaneGeometry(.9,.62),vM.glass);w.position.set(sd*1.281,2.95,3.45);w.rotation.y=sd*PI/2;g.add(w);
    box(.02,1.8,.04,D,sd*1.285,2.3,2.85,g);box(.02,1.8,.04,D,sd*1.285,2.3,4.05,g);box(.03,.06,.2,vX.chrome,sd*1.3,2.4,3.0,g);
    box(.55,.04,.04,D,sd*1.5,3.25,4.35,g);box(.08,.45,.25,D,sd*1.78,3.05,4.35,g);
    cy(g,.11,.11,.06,vX.chrome,sd*.85,1.25,4.88,PI/2);cy(g,.09,.09,.07,vX.lens,sd*.85,1.25,4.9,PI/2);cy(g,.08,.08,.06,vX.ind,sd*1.12,1.25,4.88,PI/2);
    const an=cy(g,.012,.022,3.6,D,sd*1.05,5.1,2.4,-.42,0,5);}
  box(1.0,.45,9.4,D,0,.95,-.1,g);box(2.55,1.4,2.6,vehM,0,1.7,3.45,g);box(2.55,1.1,1.95,vehM,0,2.95,3.12,g);
  seg(g,2.55,.12,vehM,0,2.4,4.75,3.5,4.1);box(2.5,.12,2.0,vehM,0,3.52,3.12,g);
  for(const sd of[-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(1.0,.8),vM.glass);p.position.set(sd*.58,2.98,4.47);p.rotation.x=-Math.atan2(.65,1.1);g.add(p);}
  box(.1,1.2,.06,D,0,2.95,4.45,g).rotation.x=-Math.atan2(.65,1.1);
  for(const sd of[-1,1]){box(.9,.06,.04,D,sd*.48,2.05,4.77,g).rotation.z=sd*.32;box(.9,.06,.04,D,sd*.48,1.85,4.77,g).rotation.z=sd*.32;}
  box(1.2,.5,.03,vX.grill,0,1.55,4.76,g);seg(g,2.4,.12,vehM,0,.95,4.95,1.05,4.75);box(2.6,.32,.3,D,0,1.0,4.9,g);
  for(const sd of[-1,1])cy(g,.05,.05,.2,vM.red,sd*.7,1.0,5.1,PI/2,0,8);
  box(2.45,2.0,1.5,vehM,0,2.2,1.35,g);for(let i=0;i<4;i++)box(2.47,.04,.04,D,0,1.6+i*.4,1.35,g);
  box(2.5,.35,5.2,vehM,0,1.5,-2.0,g);vRear(g,-4.62,2.5,1.15);
  cy(g,1.0,1.1,.5,D,0,1.93,-2.4,0,0,18);
  packVeh(g);const L=new THREE.Group();box(2.3,.35,3.6,D,0,.17,-.2,L);packVeh(L);L.position.set(0,2.18,-2.4);g.add(L);
  const P=new THREE.Group();
  box(2.6,1.55,4.3,vehM,0,.775,2.15,P);box(.06,1.57,4.32,D,0,.775,2.15,P);
  for(const z of[.4,2.15,3.9]){box(2.64,.06,.08,D,0,1.56,z,P);box(2.64,.06,.08,D,0,.0,z,P);for(const sd of[-1,1])box(.04,1.56,.08,D,sd*1.31,.775,z,P);}
  const capM=M(0xd2c7a0,.8,0,{map:vehT});box(2.56,1.5,.06,D,0,.775,4.3,P);
  for(const pd of[-1,1])for(let c=0;c<3;c++)for(let r=0;r<2;r++){const cx=pd*.65+(c-1)*.39,yy=.45+r*.62;
    cy(P,.17,.17,.06,capM,cx,yy,4.34,PI/2,0,14);box(.3,.035,.02,D,cx,yy,4.38,P);box(.035,.3,.02,D,cx,yy,4.38,P);}
  packVeh(P);P.position.set(0,.35,-2.1);L.add(P);L.name='L';P.name='P';
  return g;}

// ---- 자주포 진지 (사진처럼): 흙으로 덮은 콘크리트 굴 — 앞면은 사다리꼴 위장 도색 벽 · 위 차양 · 양옆 계단 · 철제 환기문 2개, 안은 콘크리트, 앞뒤로 뚫림
const conT=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#9d9a90';g.fillRect(0,0,w,h);speck(g,w,h,6000,.12);g.fillStyle='rgba(60,58,50,.15)';for(let i=0;i<12;i++)g.fillRect(rnd()*w,0,3+rnd()*6,h*rnd());},[1,1]);
const conM=M(0xa8a8a2,.92,0,{map:conT});
const facT=camoTex('#4f7a48',['#232a3e','#6b5c4c','#232a3e','#3e6a3a'],'#e8e0c8',16,38);facT.repeat.set(1/14,1/14);
const facM=M(0x80807a,.9,0,{map:facT});
const earthT=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#55603a';g.fillRect(0,0,w,h);const C=['#6d6142','#46522e','#7a6c4a','#3a4527'];for(let i=0;i<900;i++){g.fillStyle=C[i%4];g.fillRect(rnd()*w,rnd()*h,2+rnd()*9,2+rnd()*5);}speck(g,w,h,3000,.15);},[1,1]);
earthT.repeat.set(1/8,1/8);const earthM=M(0xb0b0a8,1,0,{map:earthT});
const ventT=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#2a2e2c';g.fillRect(0,0,w,h);for(let y=6;y<h-6;y+=9){g.fillStyle='#151816';g.fillRect(6,y,w-12,4);g.fillStyle='#3e4340';g.fillRect(6,y+4,w-12,2);}g.strokeStyle='#111';g.lineWidth=4;g.strokeRect(2,2,w-4,h-4);g.fillRect(w/2-2,0,4,h);});
const ventM=M(0xffffff,.6,.5,{map:ventT});
const shellM=M(0x1c2016,.6,.4),fuzeM=M(0x4a4020,.4,.6);
function bunkerMesh(){const g=new THREE.Group(),S=new THREE.Shape();
  [[-13,0],[-3.5,0],[-3.5,5.8],[3.5,5.8],[3.5,0],[13,0],[6.5,8.2],[-6.5,8.2]].forEach(([x,y],i)=>i?S.lineTo(x,y):S.moveTo(x,y));
  const eg=new THREE.ExtrudeGeometry(S,{depth:16,bevelEnabled:false});eg.translate(0,0,-8);const mo=new THREE.Mesh(eg,[facM,earthM]);g.add(mo);
  for(const sd of[-1,1])box(.3,5.8,16,conM,sd*3.35,2.9,0,g);box(7,.3,16,conM,0,5.65,0,g);box(7,.1,16.4,conM,0,.05,0,g);
  box(9.6,.4,1.8,conM,0,6.1,8.9,g);box(9.6,.12,.12,D,0,5.88,9.75,g);
  for(const sd of[-1,1]){box(3.8,2.6,.25,ventM,sd*6.1,1.3,8.12,g);box(4.0,.15,.35,conM,sd*6.1,2.68,8.12,g);
    for(let k=0;k<11;k++){const t=(k+.5)/11;box(.8,.45,1.3,conM,sd*(13-6.5*t-.2),8.2*t+.12,7.35,g);}
    }
  box(8.4,.12,7,conM,0,.06,11.5,g);
  const pole=cy(g,.07,.09,5.5,D,9.8,2.75,10.5,0,0,8);box(.9,.15,.35,D,9.4,5.5,10.5,g);box(.6,.06,.25,M(0xfff4d8,.3,0,{emissive:0x8a7a50}),9.3,5.42,10.5,g);
  for(let i=0;i<10;i++){const x=2.65+(i%2)*.24,z=-6.8+(i>>1)*.28;cy(g,.078,.078,.62,shellM,x,.41,z,0,0,10);cy(g,.078,.02,.24,fuzeM,x,.84,z,0,0,10);}
  box(1.2,.5,.6,M(0x161c0e,.85,0),-2.4,.35,-6.2,g);box(1.2,.5,.6,M(0x161c0e,.85,0),-2.4,.85,-6.2,g);
  return packVeh(g);}

// ---- 천무 방벽: ㄷ자 흙 둑(사다리꼴 단면) — 앞(북쪽, 차량 앞)과 양옆을 막고 뒤(남쪽)가 트임. 콘크리트 바닥 포함 한 덩어리
const bermGeo=len=>{const S=new THREE.Shape();[[-2.6,0],[2.6,0],[.7,3.3],[-.7,3.3]].forEach(([x,y],i)=>i?S.lineTo(x,y):S.moveTo(x,y));const e=new THREE.ExtrudeGeometry(S,{depth:len,bevelEnabled:false});e.translate(0,0,-len/2);return e;};
const bermT=(()=>{const g=new THREE.Group(),bs=bermGeo(17),bb=bermGeo(18.5);for(const sd of[-1,1]){const m=new THREE.Mesh(bs,earthM);m.position.x=sd*6.6;g.add(m);}
  const f=new THREE.Mesh(bb,earthM);f.rotation.y=PI/2;f.position.z=10.2;g.add(f);box(9,.1,18,conM,0,.05,-.5,g);g.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true;});return g;})();

const k9T=k9Mesh(),bkT=bunkerMesh(),chT=chunMesh();
const place=(tpl,x,z,ry)=>{const o=tpl.clone();o.position.set(x,0,z);o.rotation.y=ry;scene.add(o);return o;};
// 차량 기준(앞 = +z) 좌표 → 월드 좌표
const lw=(x,z,ry,lx,lz)=>[x+lx*Math.cos(ry)+lz*Math.sin(ry),z-lx*Math.sin(ry)+lz*Math.cos(ry)];
// 돌려 놓은 사각형 충돌: 3m 안팎 칸으로 나눠 작은 상자들로 막음
const blkR=(x,z,ry,lx0,lx1,lz0,lz1)=>{const nx=Math.max(1,Math.ceil((lx1-lx0)/3.2)),nz=Math.max(1,Math.ceil((lz1-lz0)/3.2)),hx=(lx1-lx0)/nx/2,hz=(lz1-lz0)/nz/2,h=Math.max(hx,hz)*.9+.15;
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const [wx,wz]=lw(x,z,ry,lx0+(i*2+1)*hx,lz0+(j*2+1)*hz);extBoxes.push([wx-h,wx+h,wz-h,wz+h]);}};
// 포대 4개 × 5문 — 실제 진지처럼 줄 맞추지 않고 지형 따라 흩어 놓음 (포대 중심 기준 [동서, 남북, 방향 틀어짐])
const BAT=[[-470,-140,[[-110,10,.18],[-58,-30,.05],[-5,5,-.1],[52,-25,.12],[104,15,-.2]]],
  [-170,-175,[[-100,-15,-.05],[-45,20,.15],[5,-20,0],[60,8,-.18],[110,-30,.1]]],
  [-440,55,[[-105,-20,.08],[-50,25,-.12],[0,-10,.22],[55,30,0],[100,-25,-.1]]],
  [-110,45,[[-95,30,-.15],[-40,-15,.1],[15,25,-.05],[65,-20,.2],[115,10,-.08]]]];
ARTY.k9=[];ARTY.V=[];ARTY.U=[];ARTY.lbl=[];const LANE=[];
BAT.forEach(([bx,bz,G],b)=>{const U={k:'k9',nm:`K9 ${b+1}포대`,v:[],st:'idle'};ARTY.U.push(U);let lz=-1e9,mn=1e9,mx=-1e9;
  for(const [dx,dz,dr] of G){const [x,z]=A(bx+dx,bz+dz),ry=PI+dr+TH;place(bkT,x,z,ry);
    const o=place(k9T,...lw(x,z,ry,0,.5),ry);ARTY.k9.push(o);
    const V={k:'k9',o,tp:o.getObjectByName('tp'),gun:o.getObjectByName('gun'),brl:o.getObjectByName('brl'),x,z,ry,out:0,outT:0,yaw:0,el:.015,yawT:0,elT:.015,rec:9,ammo:48,q:[],u:U,eb:[0,0,0,0],ex:0};
    U.v.push(V);ARTY.V.push(V);extBoxes.push(V.eb);
    blkR(x,z,ry,3.4,13,-8,8);blkR(x,z,ry,-13,-3.4,-8,8);
    for(const sd of[-1,1]){const tr=new THREE.Mesh(new THREE.ConeGeometry(1.2+rnd()*.5,3.4+rnd()*1.2,7),M(0x16240f,.95,0)),[tx,tz]=lw(x,z,ry,sd*(2+rnd()*3),(rnd()-.5)*8);tr.position.set(tx,10,tz);tr.castShadow=true;scene.add(tr);}
    const [rx,rz]=artL(...lw(x,z,ry,0,-9));LANE.push([b,rx,rz]);lz=Math.max(lz,rz);mn=Math.min(mn,rx);mx=Math.max(mx,rx);}
  U.lane=[lz+14,mn,mx];ARTY.lbl.push([U.nm,...A(bx,bz-48)]);});
// 천무 8대: 동쪽에 흩어진 ㄷ자 방벽 안, 차량과 발사대 모두 북쪽(적)을 향함. 2대씩 소대
const CHP=[[270,-150,.15],[340,-205,-.1],[395,-115,.05],[465,-185,.2],[505,-80,-.12],[580,-165,.1],[610,-30,-.2],[440,30,.08]];ARTY.ch=[];
CHP.forEach(([dx,dz,dr],i)=>{const [x,z]=A(dx,dz),ry=PI+dr+TH;if(i%2===0)ARTY.U.push({k:'ch',nm:`천무 ${i/2+1}소대`,v:[],st:'idle'});const U=ARTY.U[ARTY.U.length-1];
  place(bermT,x,z,ry);blkR(x,z,ry,4,9.2,-8.5,8.5);blkR(x,z,ry,-9.2,-4,-8.5,8.5);blkR(x,z,ry,-9.2,9.2,7.6,12.8);
  const o=place(chT,x,z,ry);ARTY.ch.push(o);const V={k:'ch',o,L:o.getObjectByName('L'),P:o.getObjectByName('P'),x,z,ry,yaw:0,el:0,yawT:0,elT:0,ammo:12,q:[],u:U,tube:0};
  U.v.push(V);ARTY.V.push(V);blkR(x,z,ry,-1.5,1.5,-5,5);const [rx,rz]=artL(...lw(x,z,ry,0,-10));LANE.push([9,rx,rz]);});
ARTY.lbl.push(['천무 포대',...A(440,-235)]);

// 바닥 · 길: 부대 터(흙 섞인 풀밭) · 자갈길(본 도로 · 정문 길 · 포대마다 굽은 연결로 · 진지마다 뒤로 난 길)
{const gT=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#5b6640';g.fillRect(0,0,w,h);const C=['#6b7148','#4d5934','#7d7652','#525f37'];for(let i=0;i<2500;i++){g.fillStyle=C[i%4];g.fillRect(rnd()*w,rnd()*h,3+rnd()*14,2+rnd()*8);}speck(g,w,h,8000,.12);},[40,20]);
  const W=ARTY.x1-ARTY.x0+80,H=ARTY.z1-ARTY.z0+80,gp=new THREE.Mesh(new THREE.PlaneGeometry(W,H),M(0xb4b4ac,1,0,{map:gT}));gp.rotation.set(-PI/2,0,TH);{const [gx,gz]=A((ARTY.x0+ARTY.x1)/2,(ARTY.z0+ARTY.z1)/2);gp.position.set(gx,.02,gz);}gp.receiveShadow=true;scene.add(gp);
  const rT=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#8c8574';g.fillRect(0,0,w,h);speck(g,w,h,9000,.25);g.fillStyle='rgba(70,62,48,.25)';g.fillRect(w*.22,0,w*.14,h);g.fillRect(w*.64,0,w*.14,h);},[1,1]);
  const road=(x0,z0,x1,z1,wd)=>{const L=Math.hypot(x1-x0,z1-z0)+wd*.6,t=rT.clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,L/wd/1.5);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(wd,L),M(0xc8c8c0,1,0,{map:t}));m.rotation.set(-PI/2,0,Math.atan2(x1-x0,z1-z0)+PI);m.position.set((x0+x1)/2,.06,(z0+z1)/2);m.receiveShadow=true;scene.add(m);};
  ARTY.road=road;
  road(...A(-600,190),...A(660,190),9);road(...A(20,190),...A(20,ARTY.z1+300),8);
  ARTY.U.filter(U=>U.k==='k9').forEach((U,b)=>{const [lz,mn,mx]=U.lane,lk=[-600,-270,-440,-110][b];road(...A(Math.min(mn,lk)-4,lz),...A(Math.max(mx,lk)+4,lz),6);road(...A(lk,lz),...A(lk,190),7);});
  const cz=120;road(...A(262,cz),...A(622,cz),7);road(...A(262,cz),...A(262,190),7);road(...A(622,cz),...A(622,190),7);
  for(const [b,rx,rz] of LANE)road(...A(rx,rz),...A(rx,b<9?ARTY.U[b].lane[0]:cz),5);road(...A(20,ARTY.z0),...A(20,ARTY.ar.z1),8);}

// 대대 본부 · 생활관 · 정비반 · 태극기 · 철조망 울타리 · 정문
bldg(...A(20,240),44,16,2,PI+TH,'제○○포병대대 본부',0xd2cbb8);bldg(...A(-90,250),50,14,3,PI+TH,'생활관 1동',0xcfc6b2);bldg(...A(135,250),50,14,3,PI+TH,'생활관 2동',0xcfc6b2);
bldg(...A(330,245),46,18,1,PI+TH,'포대 정비반 · 탄약 정비',0xbdb6a2);flagPole(...A(20,214),false,12);flagPole(...A(12,214),false,10);
for(let i=0;i<4;i++){const t=armyTruck(),[x,z]=A(300+i*7,222);t.position.set(x,0,z);t.rotation.y=PI+TH;blkR(x,z,PI+TH,-2,2,-4,4);}
{const fT=canvasTex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='rgba(150,155,150,.9)';g.lineWidth=2;for(let k=-w;k<w*2;k+=16){g.beginPath();g.moveTo(k,0);g.lineTo(k+h,h);g.stroke();g.beginPath();g.moveTo(k+h,0);g.lineTo(k,h);g.stroke();}});
  fT.wrapS=fT.wrapT=THREE.RepeatWrapping;const fM=M(0xffffff,.6,.5,{map:fT,transparent:true,alphaTest:.3,side:THREE.DoubleSide}),posts=[];
  const fence=(x0,z0,x1,z1)=>{const [mx,mz]=A((x0+x1)/2,(z0+z1)/2),L=Math.hypot(x1-x0,z1-z0),geo=new THREE.PlaneGeometry(L,2.6),uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*L/2.6,uv.getY(i));
    const m=new THREE.Mesh(geo,fM);m.position.set(mx,1.3,mz);m.rotation.y=-Math.atan2(z1-z0,x1-x0)+TH;scene.add(m);
    const w=box(L,.03,.03,D,mx,2.85,mz);w.rotation.y=m.rotation.y;const w2=box(L,.03,.03,D,mx,3.05,mz);w2.rotation.y=m.rotation.y;
    const n=Math.ceil(L/4);for(let i=0;i<=n;i++){const [px,pz]=A(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n);posts.push([px,1.6,pz]);}};ARTY.fence=fence;
  const {x0,x1,z0,z1}=ARTY;fence(x0,z0,8,z0);fence(32,z0,x1,z0);{const Q=ARTY.ar;fence(Q.x0,Q.z0,Q.x1,Q.z0);fence(Q.x1,Q.z0,Q.x1,Q.z1);fence(Q.x0,Q.z1,Q.x0,Q.z0);fence(Q.x0,Q.z1,8,Q.z1);fence(32,Q.z1,Q.x1,Q.z1);}fence(x1,z0,x1,z1);fence(x0,z1,x0,z0);fence(x0,z1,8,z1);fence(32,z1,x1,z1);
  inst(new THREE.CylinderGeometry(.05,.05,3.2,6),D,posts,false);
  for(const sd of[-1,1]){box(1,3.5,1,conM,...((p)=>[p[0],1.75,p[1]])(A(20+sd*13,z1))).rotation.y=TH;box(2.4,2.6,2.4,M(0xd8d2c0,.8,0),...((p)=>[p[0],1.3,p[1]])(A(20+sd*16,z1+4))).rotation.y=TH;}
  const [bx_,bz_]=A(14,z1),bar=box(11,.12,.12,M(0xc0221a,.5,.1),bx_,1.1,bz_);bar.rotation.set(0,TH,.9);
  mkPerson(...A(5,z1+3),PI+TH,{uni:armyM,helm:pM.helm,rifle:true,mode:'idle'});mkPerson(...A(35,z1+3),PI+TH,{uni:armyM,helm:pM.helm,rifle:true,mode:'idle'});}
ARTY.U.filter(U=>U.k==='k9').forEach(U=>{const [lz,mn,mx]=U.lane,cx=(mn+mx)/2;mkPerson(...A(cx-30,lz+5),TH,{uni:armyM,helm:pM.helm,mode:'talk'});mkPerson(...A(cx-29,lz+6.2),PI+TH,{uni:armyM,helm:pM.helm,mode:'talk'});
  mkPerson(...A(mx+8,lz-4),PI+TH,{uni:armyM,helm:pM.helm,rifle:true,mode:'idle'});});

// ---- 2026-12-12: 포병대대 앞(휴전선 쪽) 기갑대대 — K2 흑표 전차 40대 (4개 중대 × 10대) ----
// K2: 길이 7.5m(포 포함 10.8m) · 너비 3.6m · 높이 2.4m. 보기륜 6쌍(뒤 기동륜 · 앞 유동륜) · 두꺼운 앞쪽 측면 장갑 · 쐐기형 포탑 · 120mm 55구경장 포(열 덮개 · 배연기 · 포구 기준 센서)
// 똑같은 전차 40대라 재질별로 합친 뒤 InstancedMesh로 그림(그리기 명령 몇 개). 포탑은 따로라 대마다 방향이 다름
const k2T=camoTex('#4b5833',['#7f6a45','#1c1d17','#59452b','#3e4a2a'],'#c7bf9c',24,40),k2M=M(0x9a9a92,.8,.08,{map:k2T});
function k2Hull(){const g=new THREE.Group(),C=k2M;
  for(const sd of[-1,1]){const X=sd*1.38;
    for(let i=0;i<6;i++){const z=-2.62+i*1.02;for(const o of[-.15,.15]){cy(g,.37,.37,.2,C,X+o,.4,z,0,PI/2,16);cy(g,.385,.385,.12,rubM,X+o,.4,z,0,PI/2,16);}cy(g,.13,.13,.58,D,X,.4,z,0,PI/2,8);}
    cy(g,.37,.37,.52,D,X,.8,-3.3,0,PI/2,12);cy(g,.2,.2,.56,C,X,.8,-3.3,0,PI/2,8);cy(g,.33,.33,.5,C,X,.64,3.25,0,PI/2,14);
    box(.62,.1,5.9,trkM,X,.05,-.05,g);box(.62,.08,6.4,trkM,X,1.19,0,g);seg(g,.62,.09,trkM,X,.05,2.95,.64,3.6);seg(g,.62,.09,trkM,X,.64,3.6,1.0,3.3);
    seg(g,.62,.09,trkM,X,.05,-2.95,.8,-3.7);seg(g,.62,.09,trkM,X,.8,-3.7,1.19,-3.25);
    box(.1,.82,6.7,C,sd*1.76,1.12,-.2,g);box(.3,.9,2.3,C,sd*1.82,1.12,2.2,g);for(let k=0;k<4;k++)box(.32,.9,.025,D,sd*1.82,1.12,1.12+k*.72,g);
    for(let k=0;k<9;k++)box(.12,.2,.6,rubM,sd*1.77,.6,-3.2+k*.73,g);
    seg(g,.42,.05,rubM,sd*1.66,1.48,3.36,1.02,3.78);box(.42,.2,.2,C,sd*1.42,1.84,3.2,g);box(.12,.1,.02,vX.lens,sd*1.5,1.86,3.31,g);box(.08,.08,.02,vX.ind,sd*1.3,1.86,3.31,g);
    box(.06,.08,.12,vX.ind,sd*1.98,1.3,3.25,g);
    cy(g,.04,.04,3.6,D,sd*1.55,1.8,-1.0,PI/2);box(.55,.32,1.2,C,sd*1.38,1.9,-2.8,g);box(.05,.36,.85,D,sd*1.76,1.5,-3.0,g);
    box(.22,.12,.06,M(0x8a0d0d,.4,.1,{emissive:0x200000}),sd*1.4,1.55,-3.74,g);box(.12,.18,.3,D,sd*.9,.9,3.62,g);}
  box(2.25,1.0,6.8,C,0,1.0,-.05,g);box(3.5,.5,6.1,C,0,1.48,-.6,g);
  seg(g,3.5,.12,C,0,1.73,2.45,1.2,3.75);seg(g,2.4,.14,C,0,1.2,3.75,.55,3.45);box(3.5,.42,.85,C,0,1.17,2.9,g);
  cy(g,.3,.3,.06,C,-.45,1.76,1.9);for(let k=-1;k<=1;k++)box(.16,.07,.08,M(0x1a2632,.15,.7),-.45+k*.2,1.79,2.2,g);
  box(2.6,.03,1.4,D,0,1.745,-2.65,g);for(let k=0;k<7;k++)box(2.4,.04,.05,blkM,0,1.765,-3.2+k*.18,g);box(3.4,.95,.1,C,0,1.27,-3.68,g);box(1.0,.5,.06,D,0,1.25,-3.74,g);
  return packVeh(g);}
function k2Tur(){const g=new THREE.Group(),C=k2M,sh=new THREE.Shape();
  [[-.5,1.95],[.5,1.95],[1.62,1.42],[1.72,-1.4],[1.55,-3.0],[-1.55,-3.0],[-1.72,-1.4],[-1.62,1.42]].forEach(([x,z],i)=>i?sh.lineTo(x,-z):sh.moveTo(x,-z));
  const eg=new THREE.ExtrudeGeometry(sh,{depth:.56,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:1});eg.rotateX(-PI/2);eg.translate(0,.05,0);
  const uv=eg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/3.2,uv.getY(i)/3.2);g.add(new THREE.Mesh(eg,C));
  for(const sd of[-1,1]){    box(.32,.42,1.7,C,sd*1.86,.32,-1.9,g);box(.34,.03,1.72,D,sd*1.86,.53,-1.9,g);
    for(let k=0;k<4;k++){const t=cy(g,.055,.055,.34,D,sd*(1.5+(k%2)*.12),.42+(k>>1)*.14,1.25,PI/2-.55);t.rotation.z=-sd*.5;}
    cy(g,.05,.05,.06,M(0x1a2632,.15,.7),sd*1.45,.72,.9);cy(g,.012,.02,2.4,D,sd*1.2,1.85,-2.6,0,0,5);}
  const G=new THREE.Group();G.position.set(0,.36,1.95);G.rotation.x=-.025;g.add(G);
  box(1.0,.52,.32,C,0,0,.1,G);cy(G,.27,.3,.5,C,0,0,.48,PI/2,0,16);cy(G,.155,.15,4.7,C,0,0,3.05,PI/2,0,16);for(let k=0;k<4;k++)cy(G,.165,.165,.06,D,0,0,1.2+k*1.05,PI/2,0,16);
  cy(G,.155,.22,.18,C,0,0,2.1,PI/2,0,16);cy(G,.22,.22,.75,C,0,0,2.56,PI/2,0,16);cy(G,.22,.155,.18,C,0,0,3.02,PI/2,0,16);
  cy(G,.17,.17,.12,D,0,0,5.42,PI/2,0,16);cy(G,.135,.135,.55,D,0,0,5.75,PI/2,0,16);box(.1,.08,.14,D,0,.2,5.4,G);cy(G,.1,.1,.02,blkM,0,0,6.03,PI/2,0,12);
  cy(G,.03,.03,.4,D,.36,-.05,.4,PI/2,0,6);
  box(.42,.36,.45,C,-.82,.84,1.2,g);box(.32,.2,.02,vM.glass,-.82,.86,1.43,g);
  cy(g,.17,.2,.32,C,.78,.84,.55);box(.42,.4,.42,C,.78,1.18,.55,g);box(.3,.16,.02,vM.glass,.78,1.2,.77,g);box(.3,.16,.02,vM.glass,.78,1.2,.33,g);
  cy(g,.38,.38,.07,C,.72,.68,-.5);cy(g,.33,.33,.07,C,-.78,.68,-.8);
  box(.36,.3,.36,D,-.78,.86,-.8,g);box(.14,.16,.85,D,-.78,1.08,-.55,g);cy(g,.025,.025,.9,D,-.78,1.1,.3,PI/2,0,6);box(.18,.16,.22,M(0x3d4a2a,.8,.1),-.6,1.02,-.6,g);
  for(const x of[-1.5,-.5,.5,1.5])box(.04,.7,.04,D,x,.38,-3.55,g);for(const y of[.1,.72])box(3.1,.04,.04,D,0,y,-3.55,g);box(3.1,.04,.55,D,0,.08,-3.3,g);
  for(let k=0;k<5;k++)box(.5,.38,.42,k%2?C:M(0x3a4428,.9,0),-1.2+k*.6,.3,-3.3,g);
  cy(g,.02,.02,.7,D,0,1.0,-2.7,0,0,5);box(.12,.1,.12,D,0,1.38,-2.7,g);
  return packVeh(g);}
{const Q=ARTY.ar,KC=A((Q.x0+Q.x1)/2,(Q.z0+Q.z1)/2),hull=k2Hull(),tur=k2Tur(),HM=[],TM=[],m4=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),one=new THREE.Vector3(1,1,1);
  ARTY.k2=[];
  const tank=(lx,lz,dr,yaw)=>{const [x,z]=A(lx,lz),ry=PI+TH+dr;q.setFromAxisAngle(Y,ry);m4.compose(new THREE.Vector3(x-KC[0],0,z-KC[1]),q,one);HM.push(m4.clone());
    const t=m4.clone().multiply(new THREE.Matrix4().makeTranslation(0,1.73,-.4)).multiply(new THREE.Matrix4().makeRotationY(yaw));TM.push(t);blkR(x,z,ry,-1.85,1.85,-3.8,3.8);ARTY.k2.push([x,z,ry]);};
  // 1 · 2중대: 정비고(긴 차양 20칸) 안에 나란히 — 앞(북쪽)으로 나옴
  for(let i=0;i<20;i++)tank(-530+i*10.5,-516,0,0);
  // 3중대: 북쪽 가장자리 흙 방벽 진지 안(휴전선 감시)
  for(let i=0;i<10;i++){const lx=-430+i*100+(rnd()-.5)*20,lz=-925+(rnd()-.5)*30,dr=(rnd()-.5)*.25;tank(lx,lz,dr,(rnd()-.5)*.3);const [x,z]=A(lx,lz);place(bermT,x,z,PI+TH+dr).scale.y=.68;}
  // 4중대: 동쪽 기동 훈련장에서 쐐기 대형
  for(let i=0;i<10;i++){const r=Math.ceil(i/2),sd=i%2?1:-1,lx=470+sd*r*42+(rnd()-.5)*8,lz=-800+r*32+(rnd()-.5)*8;tank(lx,lz,(rnd()-.5)*.35,(rnd()-.5)*1.2);}
  const inst2=(g,L)=>{g.updateMatrixWorld(true);const B=new Map();g.traverse(m=>{if(!m.isMesh)return;const c=m.geometry.clone();c.applyMatrix4(m.matrixWorld);(B.get(m.material)||B.set(m.material,[]).get(m.material)).push(c);});
    for(const [mat,gs] of B){const geo=mergeGeos(gs);geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(),900);const im=new THREE.InstancedMesh(geo,mat,L.length);L.forEach((a,i)=>im.setMatrixAt(i,a));
      im.position.set(KC[0],0,KC[1]);im.castShadow=im.receiveShadow=true;scene.add(im);}};
  inst2(hull,HM);inst2(tur,TM);
  // 바닥: 자갈 섞인 흙 · 정비고 앞 콘크리트 · 훈련장 흙
  const dT=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#4f5236';g.fillRect(0,0,w,h);const C=['#5a5638','#646046','#44502e','#6b6448'];for(let i=0;i<2600;i++){g.fillStyle=C[i%4];g.fillRect(rnd()*w,rnd()*h,3+rnd()*14,2+rnd()*8);}speck(g,w,h,8000,.15);},[40,20]);
  const pl=(lx0,lx1,lz0,lz1,mat,y)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(lx1-lx0,lz1-lz0),mat),[x,z]=A((lx0+lx1)/2,(lz0+lz1)/2);p.rotation.set(-PI/2,0,TH);p.position.set(x,y,z);p.receiveShadow=true;scene.add(p);};
  pl(Q.x0-40,Q.x1+40,Q.z0-40,Q.z1+40,M(0xb4b4ac,1,0,{map:dT}),.02);pl(-545,-320,-545,-508,M(0x2a2926,.95,0),.05);pl(330,640,-860,-560,M(0x2c2418,1,0),.04);
  const rd=ARTY.road;rd(...A(20,Q.z1),...A(20,-880),8);rd(...A(-545,-560),...A(680,-560),8);rd(...A(-200,-560),...A(-200,-880),6);rd(...A(-430,-880),...A(480,-880),6);
  // 정비고 차양: 기둥 · 지붕 · 뒷벽
  {const L=20*10.5+6,cx=-530+9.5*10.5,stM=M(0x0e0f0d,.6,.5),rfM=M(0x1a1d18,.7,.3);const rf=box(L,.35,15,rfM,...((p)=>[p[0],5.4,p[1]])(A(cx,-515.5)));rf.rotation.y=TH;
    const bw=box(L,5.2,.3,M(0x1a1913,.9,0),...((p)=>[p[0],2.6,p[1]])(A(cx,-508.2)));bw.rotation.y=TH;blkR(...A(cx,-508.2),TH,-L/2,L/2,-.3,.3);
    for(let i=0;i<=20;i++){const lx=-535.25+i*10.5;for(const lz of[-522.8,-508.6]){const [x,z]=A(lx,lz);box(.3,5.2,.3,stM,x,2.6,z).rotation.y=TH;}}
    const sg=textPlane('제○○기갑대대 전차 정비고  K2 흑표',18,1.6,'#1d2a1a','#e6e0c8');const [sx,sz]=A(cx,-523.2);sg.position.set(sx,4.6,sz);sg.rotation.y=PI+TH;scene.add(sg);}
  bldg(...A(90,-470),44,16,2,PI+TH,'제○○기갑대대 본부',0xd2cbb8);bldg(...A(-200,-470),48,20,2,PI+TH,'전차 정비 · 부품고',0xbdb6a2);bldg(...A(230,-470),50,14,3,PI+TH,'기갑대대 생활관',0xcfc6b2);
  flagPole(...A(90,-492),false,12);flagPole(...A(82,-492),false,10);
  for(let i=0;i<4;i++){const [x,z]=A(-480+i*35,-530);mkPerson(x,z,PI+TH+(rnd()-.5),{uni:armyM,helm:pM.helm,mode:i%2?'talk':'idle'});}
  for(let i=0;i<3;i++){const [x,z]=A(-60+i*230,-905);mkPerson(x,z,PI+TH,{uni:armyM,helm:pM.helm,rifle:true,mode:'idle'});}
  ARTY.lbl.push(['K2 전차 1 · 2중대 (정비고)',...A(-430,-500)],['K2 전차 3중대 (방벽 진지)',...A(20,-960)],['K2 전차 4중대 (기동 훈련)',...A(470,-830)],['기갑대대 본부',...A(90,-455)]);
  const yw=(x,z,tx,tz)=>Math.atan2(-(tx-x),-(tz-z)),[ax,az]=A(-470,-548),[bx,bz]=A(-470,-516),[cx2,cz2]=A(470,-700),[dx,dz]=A(470,-790);
  ARTY.tvK=[['기갑대대 — K2 전차 정비고',ax,az,yw(ax,az,bx,bz)],['기갑대대 — K2 전차 기동 훈련',cx2,cz2,yw(cx2,cz2,dx,dz)]];}

// 주변 산 · 숲 (사진처럼 뒤로 산줄기, 부대 둘레는 소나무 숲)
{const hm=M(0x3c4a2c,1,0,{flatShading:true}),[cx,cz]=A(30,-300);
  for(let i=0;i<60;i++){const a=rnd()*PI*2,d=1100+rnd()*2600,x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d*.8;
    const r=260+rnd()*600,h=90+rnd()*230,[lx,lz]=artL(x,z),ddx=Math.max(0,ARTY.x0-lx,lx-ARTY.x1),ddz=Math.max(0,ARTY.ar.z0-lz,lz-ARTY.z1);if(Math.hypot(ddx,ddz)<r+250||lz<-1500)continue;const geo=new THREE.ConeGeometry(r,h,11,3),p=geo.attributes.position;
    for(let k=0;k<p.count;k++){const y=p.getY(k);if(y<h/2-1){const s=1+(rnd()-.5)*.25;p.setX(k,p.getX(k)*s);p.setZ(k,p.getZ(k)*s);p.setY(k,y+(rnd()-.5)*h*.06);}}geo.computeVertexNormals();
    const m=new THREE.Mesh(geo,hm);m.position.set(x,h/2-2,z);m.rotation.y=rnd()*3;scene.add(m);}
  const T=[],R=ARTY,Q=R.ar;for(let i=0;i<2200&&T.length<1300;i++){const lx=R.x0-500+rnd()*(R.x1-R.x0+1000),lz=Q.z0-300+rnd()*(R.z1-Q.z0+700);
    if(lx>R.x0-12&&lx<R.x1+12&&lz>Q.z0-12&&lz<R.z1+12)continue;if(Math.abs(lx-20)<10&&lz>R.z1)continue;const [x,z]=A(lx,lz);T.push([x,0,z,rnd()*3,.8+rnd()*.6]);}
  const pg=mergeGeos([[2.4,3.6,3.0],[1.9,3.2,4.6],[1.3,2.6,6.0]].map(([r,h,y])=>{const c=new THREE.ConeGeometry(r,h,8);c.translate(0,y,0);return c;}));
  const pm=inst(pg,M(0xffffff,.95,0),T,true),tc=new THREE.Color();T.forEach((_,i)=>{tc.setHSL(.27+rnd()*.06,.38+rnd()*.1,.1+rnd()*.06);pm.setColorAt(i,tc);});pm.instanceColor.needsUpdate=true;
  inst(new THREE.CylinderGeometry(.18,.28,2.4,6),M(0x3a2e20,.9,0),T.map(t=>[t[0],1.2*t[4],t[2],0,t[4]]),false);}

/* ---------- 포병 사격 지휘 (💥 포병 창 · B키) ----------
   부대(K9 포대 4개 · 천무 소대 4개)를 고르고 → 북쪽 적 진지(캠페인 적 기지)를 표적으로 → 사격 준비(방열) → 사격.
   K9: 진지에서 앞으로 나와 포탑을 돌리고 포신을 올린 뒤 쏨(포구 섬광 · 주퇴 · 연기). 천무: 발사대를 돌려 세우고 로켓을 연속 발사.
   탄은 포물선으로 날아가 표적에 떨어지고, 맞으면 적 기지 전력이 깎임(캠페인 저장에 반영) */
const AMMO={he:{n:'고폭탄',k:'k9',r:30000,d:1,sg:25},bb:{n:'사거리 연장탄',k:'k9',r:40000,d:1,sg:35},smk:{n:'연막탄',k:'k9',r:25000,d:0,sg:30},
  g239:{n:'239mm 유도탄',k:'ch',r:80000,d:3,sg:8},u230:{n:'230mm 무유도탄',k:'ch',r:36000,d:2,sg:65}};
const UI={sel:new Set([0]),tgt:null,ak:'he',ac:'g239',n:3,mode:'vol',more:false};ARTY.tgtSet=id=>{UI.tgt=id;};
const ST={idle:'진지 대기',prep:'방열 중',ready:'사격 준비 끝',fire:'사격 중',ret:'진지 복귀 중',sup:'탄약 재보급 중'};
ARTY.T=0;ARTY.P=[];ARTY.MS=[];ARTY.log=[];ARTY.cam=null;
const NORM=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a;};
const gauss=()=>(rnd()+rnd()+rnd()-1.5)*1.4;
const mil=r=>Math.round(((r%(2*PI))+2*PI)%(2*PI)/(2*PI)*6400);
const uAmmo=U=>U.v.reduce((s,V)=>s+V.ammo,0);
const uCen=U=>{let x=0,z=0;for(const V of U.v){x+=V.x;z+=V.z;}return [x/U.v.length,z/U.v.length];};
const akOf=U=>U.k==='k9'?UI.ak:UI.ac;
const tgtE=()=>UI.tgt&&ENBY[UI.tgt];
// 차량이 사격할 자리(K9은 진지 앞 25m)
const firePos=V=>V.k==='k9'?lw(V.x,V.z,V.ry,0,25):[V.x,V.z];
// 비행 시간(초) · 탄도 꼭대기 높이 — 게임용으로 실제보다 짧게
const flightT=(k,D)=>k==='k9'?8+D/1400:6+D/1700;
const apex=(k,D)=>D*(k==='k9'?.21:.16);
function aimV(V,e,ak){const [fx,fz]=firePos(V),a=rnd()*PI*2,r=rnd()*35;V.ax=e.x+Math.cos(a)*r;V.az=e.z+Math.sin(a)*r;V.ak=ak;
  const dx=V.ax-fx,dz=V.az-fz,D=Math.hypot(dx,dz);V.D=D;V.yawT=NORM(Math.atan2(dx,dz)-V.ry);V.elT=Math.atan(4*apex(V.k,D)/D);if(V.k==='k9')V.outT=1;}
function aimU(U,e){const ak=akOf(U);for(const V of U.v)aimV(V,e,ak);U.tgt=e;U.st='prep';}
function stowU(U){for(const V of U.v){V.q.length=0;V.yawT=0;V.elT=V.k==='k9'?.015:0;if(V.k==='k9')V.outT=0;}U.st='ret';U.tgt=null;U.M=null;}
const vReady=V=>(V.k!=='k9'||V.out>=1)&&Math.abs(V.yaw-V.yawT)<.004&&Math.abs(V.el-V.elT)<.004;
const vStow=V=>(V.k!=='k9'||V.out<=0)&&Math.abs(V.yaw)<.004&&Math.abs(V.el-(V.k==='k9'?.015:0))<.004;
const step=(a,b,r)=>a<b?Math.min(b,a+r):Math.max(b,a-r);
const ease=t=>t<.5?2*t*t:1-2*(1-t)*(1-t);

// 소리는 한꺼번에 너무 많이 나지 않게 (0.12초에 하나)
let sndT=0;const snd=(f)=>{if(ARTY.T-sndT<.12)return;sndT=ARTY.T;f();};
const shake=(x,z,k)=>{const d=Math.hypot(x-camera.position.x,z-camera.position.z);if(d<400)WAR.shake=Math.max(WAR.shake||0,(1-d/400)*k);};

// 차량 움직임: K9 진지 나오기/들어가기 → 포탑 회전 · 포신 고각 · 주퇴. 천무 발사대 회전 · 세우기
const _v=new THREE.Vector3(),_d=new THREE.Vector3();
function vTick(V,dt){const k9=V.k==='k9';
  if(k9){const armed=V.outT>0,wy=armed&&V.out>=1?V.yawT:0,we=armed&&V.out>=1?V.elT:.015;
    if(!armed&&(Math.abs(V.yaw)>.004||V.el>.02)){V.yaw=step(V.yaw,0,.45*dt);V.el=step(V.el,.015,.3*dt);}
    else if(V.out!==V.outT){V.out=step(V.out,V.outT,dt/(armed?9:10));const [x,z]=lw(V.x,V.z,V.ry,0,.5+24.5*ease(V.out));V.o.position.set(x,0,z);
      const e=V.eb;e[0]=x-2.4;e[1]=x+2.4;e[2]=z-4.2;e[3]=z+4.2;V.ex+=dt;if(V.ex>.22){V.ex=0;const [ex,ez]=lw(x,z,V.ry,1.2,-3.6);puff(SMK,ex,2.2,ez,.5,2.5,2.5,.16,.15,.14,0,1.5,0);}}
    else{V.yaw=step(V.yaw,wy,.45*dt);V.el=step(V.el,we,.3*dt);}
    V.tp.rotation.y=V.yaw;V.gun.rotation.x=-V.el;
    if(V.rec<2){V.rec+=dt;const r=V.rec<.06?V.rec/.06:Math.max(0,1-(V.rec-.06)/1.1);V.brl.position.z=-.95*ease(r);V.o.rotation.x=-.025*Math.max(0,1-V.rec/.5)*Math.sin(V.rec*30);}}
  else{const armed=V.u.st!=='ret'&&V.u.st!=='idle';
    if(armed){V.yaw=step(V.yaw,V.yawT,.35*dt);if(Math.abs(V.yaw-V.yawT)<.2)V.el=step(V.el,V.elT,.22*dt);}
    else{V.el=step(V.el,0,.22*dt);if(V.el<.15)V.yaw=step(V.yaw,0,.35*dt);}
    V.L.rotation.y=V.yaw;V.P.rotation.x=-V.el;}}

// 탄 · 로켓
const shellG=new THREE.CylinderGeometry(.078,.078,.7,8);shellG.rotateX(PI/2);
const shM=M(0x2a2d22,.6,.4),glM=new THREE.SpriteMaterial({map:glowT,color:0xffa050,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false});
let RKT=null;
function shoot(V,M){const e=M.e,k9=V.k==='k9';V.o.updateMatrixWorld(true);let s;
  if(k9){s=V.gun.localToWorld(_v.set(0,0,10.2));_d.set(0,0,1).transformDirection(V.gun.matrixWorld);V.rec=0;}
  else{const t=V.tube++%12,pd=t<6?-1:1,c=t%3,r=(t%6)/3|0;s=V.P.localToWorld(_v.set(pd*.65+(c-1)*.39,.45+r*.62,4.5));_d.set(0,0,1).transformDirection(V.P.matrixWorld);}
  const A=AMMO[V.ak],sg=A.sg+V.D*(V.ak==='g239'?0:.0025),tx=V.ax+gauss()*sg,tz=V.az+gauss()*sg,D=Math.hypot(tx-s.x,tz-s.z),T=flightT(V.k,D)*(.97+rnd()*.06);
  let g;if(k9){g=new THREE.Group();g.add(new THREE.Mesh(shellG,shM));const sp=new THREE.Sprite(glM);sp.scale.setScalar(3.5);g.add(sp);}
  else{if(!RKT)RKT=mkMsl(4.2,.12,0x3d4630,0x3d4630);g=RKT.clone();}
  g.position.copy(s);scene.add(g);
  ARTY.P.push({g,k9,ak:V.ak,sx:s.x,sy:s.y,sz:s.z,tx,tz,T,H:apex(V.k,D),t:0,M,fl:g.getObjectByName('fl'),e:0});
  V.ammo--;M.fired++;
  const x=s.x,y=s.y,z=s.z;
  if(k9){flashAt(x,y,z,7,.14,0xffd890,.004);for(let i=0;i<8;i++)puff(FIR,x+_d.x*i*.6,y+_d.y*i*.6,z+_d.z*i*.6,1,3.2-i*.25,.16+rnd()*.08,1,.65,.25,_d.x*18,_d.y*18,_d.z*18);
    for(let i=0;i<16;i++){const a=rnd()*PI*2,sp=3+rnd()*7;puff(SMK,x+_d.x*rnd()*4,y+_d.y*rnd()*4,z+_d.z*rnd()*4,1.4,6+rnd()*6,3+rnd()*3,.58,.56,.52,Math.cos(a)*sp+_d.x*6,1+rnd()*2+_d.y*6,Math.sin(a)*sp+_d.z*6);}
    const [px,pz]=[V.o.position.x,V.o.position.z];for(let i=0;i<9;i++){const a=rnd()*PI*2;puff(SMK,px+Math.cos(a)*5,.8,pz+Math.sin(a)*5,1.2,5,2.5,.7,.64,.52,Math.cos(a)*7,.8,Math.sin(a)*7);}
    snd(()=>boomSnd(x,z,true));shake(x,z,.5);}
  else{flashAt(x,y,z,9,.35,0xfff0c0,.004);for(let i=0;i<9;i++){const b=2+rnd()*10;puff(SMK,x-_d.x*b+(rnd()-.5)*3,Math.max(.8,y-_d.y*b),z-_d.z*b+(rnd()-.5)*3,1.5,4+rnd()*4,2.5+rnd()*2,.74,.72,.68,(rnd()-.5)*6-_d.x*5,1+rnd()*2,(rnd()-.5)*6-_d.z*5);}
    for(let i=0;i<6;i++)puff(FIR,x-_d.x*i,y-_d.y*i,z-_d.z*i,1.4,4,.3,1,.7,.3);snd(()=>rocketSnd(x,z,1.2));shake(x,z,.35);}}

// 탄착: 섬광 · 불덩이 · 흙기둥 · 검은 연기 · 그을음 (연막탄은 흰 연기 장막)
const scG=new THREE.CircleGeometry(1,16);scG.rotateX(-PI/2);const SC=[],SMOKES=[];
function impact(p){const x=p.tx,z=p.tz;
  if(p.ak==='smk'){flashAt(x,4,z,10,.3,0xfff4dc,.006);SMOKES.push({x,z,t:0,a:0});return;}
  const big=!p.k9;flashAt(x,6,z,big?34:24,.5,0xfff0d0,.014);flashAt(x,10,z,big?50:36,1.1,0xff9a40,.009);
  for(let i=0;i<(big?12:8);i++)puff(FIR,x+(rnd()-.5)*12,2+rnd()*8,z+(rnd()-.5)*12,4,(big?18:12)+rnd()*8,.5+rnd()*.5,1,.55+rnd()*.25,.18);
  for(let i=0;i<10;i++)puff(SMK,x+(rnd()-.5)*8,2,z+(rnd()-.5)*8,3,9+rnd()*6,2.5+rnd()*2,.36,.3,.22,(rnd()-.5)*10,14+rnd()*20,(rnd()-.5)*10);
  for(let i=0;i<12;i++)puff(SMK,x+(rnd()-.5)*16,4+rnd()*10,z+(rnd()-.5)*16,5,20+rnd()*16,9+rnd()*7,.18,.17,.16,1.5+(rnd()-.5)*3,3+rnd()*3,(rnd()-.5)*3);
  let m=SC.length<90?new THREE.Mesh(scG,scorchM):SC.shift();if(!m.parent)scene.add(m);const r=(big?9:6)*(.8+rnd()*.4);m.scale.set(r,1,r);m.position.set(x,.08,z);SC.push(m);
  snd(()=>boomSnd(x,z,big));shake(x,z,.9);
  const M=p.M,e=M.e;if(Math.hypot(x-e.x,z-e.z)<330){M.hits++;if(e.hp>0){const d=AMMO[p.ak].d*(.7+rnd()*.6);e.hp=Math.max(0,e.hp-d);M.dmg+=d;
    if(e.hp<=0){campCraters(e);campRuin(e);campTargets();campEffects();campLog(`💥 ${e.nm} 완전 파괴 (포병 사격)`);M.kill=true;
      setTimeout(()=>radioA('합동참모본부',`${e.nm} 완전 파괴 확인! 포병 화력으로 무력화. 남은 적 기지 ${enAlive().length}곳.`),2500);}}}}

function projTick(dt){const P=ARTY.P;for(let i=P.length-1;i>=0;i--){const p=P[i];p.t+=dt;const u=Math.min(1,p.t/p.T),g=p.g;
    const x=p.sx+(p.tx-p.sx)*u,z=p.sz+(p.tz-p.sz)*u,y=p.sy*(1-u)+p.H*4*u*(1-u);
    const u2=Math.min(1,u+.004),nx=p.sx+(p.tx-p.sx)*u2,nz=p.sz+(p.tz-p.sz)*u2,ny=p.sy*(1-u2)+p.H*4*u2*(1-u2);
    g.position.set(x,y,z);_v.set(nx+(nx-x)*5,ny+(ny-y)*5,nz+(nz-z)*5);if(u<1)g.lookAt(_v);
    if(!p.k9){const boost=u<.3;if(p.fl)p.fl.visible=boost;p.e+=dt;if(p.e>(boost?.06:.15)){p.e=0;puff(SMK,x,y,z,1,boost?3+rnd()*2.5:2.5,boost?3+rnd()*2:2,.8,.78,.74,(rnd()-.5)*2,rnd(),(rnd()-.5)*2);if(boost)puff(FIR,x,y,z,1,2.4,.2,1,.7,.3);}}
    if(u>=1){scene.remove(g);P.splice(i,1);p.M.landed++;if(!p.M.hit1){p.M.hit1=1;radioA('사격지휘소',`탄착! — ${p.M.e.nm}`);}impact(p);}}
  for(let i=SMOKES.length-1;i>=0;i--){const s=SMOKES[i];s.t+=dt;s.a+=dt;if(s.t>70){SMOKES.splice(i,1);continue;}
    while(s.a>.3){s.a-=.3;puff(SMK,s.x+(rnd()-.5)*30,3,s.z+(rnd()-.5)*30,6,30+rnd()*20,12+rnd()*6,.86,.86,.84,2+rnd()*2,2+rnd()*2,(rnd()-.5)*2);}}}

// 사격 임무: 고른 부대들이 모두 준비되면 탄을 시간표대로 배정 (일제 · 순차 · 동시 탄착)
function schedule(M){const now=ARTY.T,all=[];for(const U of M.units)for(const V of U.v)all.push(V);
  const ft=V=>flightT(V.k,V.D),mx=Math.max(...all.map(ft));
  all.forEach((V,i)=>{const iv=V.k==='k9'?6:1.1,n=Math.min(V.k==='k9'?M.n:M.n*2,V.ammo);let t0=now+.4;
    if(M.mode==='vol')t0+=rnd()*.6;else if(M.mode==='seq')t0+=i*(V.k==='k9'?1.6:2.6);else t0+=mx-ft(V)+rnd()*.3;
    for(let r=0;r<n;r++)V.q.push(t0+r*iv);});
  M.st='fire';M.exp=all.reduce((s,V)=>s+V.q.length,0);for(const U of M.units)U.st='fire';
  radioA('사격지휘소',`${M.units.map(U=>U.nm).join(' · ')} — ${M.mode==='tot'?'동시 탄착, ':''}${AMMO[M.units[0].k==='k9'?M.ak:M.ac].n} 효력사, 쏴!`);
  if(!M.exp){radioA('사격지휘소','탄약이 없습니다 — 재보급하십시오.');M.st='done';for(const U of M.units){U.M=null;U.st='ready';}}}

function missionTick(){for(let i=ARTY.MS.length-1;i>=0;i--){const M=ARTY.MS[i];
    if(M.st==='done'){ARTY.MS.splice(i,1);continue;}
    if(M.st==='wait'){M.units=M.units.filter(U=>U.M===M);if(!M.units.length){ARTY.MS.splice(i,1);continue;}if(M.units.every(U=>U.v.every(vReady)))schedule(M);continue;}
    const left=M.units.some(U=>U.M===M&&U.v.some(V=>V.q.length));
    if(M.st==='fire'){const fl=ARTY.P.filter(p=>p.M===M);if(!M.r5&&fl.length&&Math.min(...fl.map(p=>p.T-p.t))<5){M.r5=1;radioA('사격지휘소','탄착 5초 전!');}
      if(!left&&!fl.length){M.st='done';ARTY.MS.splice(i,1);endM(M);}}}}
function endM(M){const e=M.e,smk=M.units.every(U=>U.k==='k9')&&M.ak==='smk';
  for(const U of M.units)if(U.M===M){U.M=null;if(U.st==='fire')U.st='ready';}
  const pct=Math.round(e.hp/e.max*100);campCraters(e);campEffects();
  const t=smk?`🌫 ${M.units.map(U=>U.nm).join('·')} → ${e.nm} 연막 차장 ${M.fired}발`:`🎯 ${M.units.map(U=>U.nm).join('·')} → ${e.nm} ${M.fired}발, 명중 ${M.hits} · 남은 전력 ${pct}%`;
  ARTY.log.unshift(t);if(ARTY.log.length>8)ARTY.log.length=8;
  if(smk)radioA('사격지휘소',`${e.nm} 상공 연막 차장 완료.`);
  else{if(!M.kill)campLog(`🎯 ${e.nm} 포병 사격 ${M.fired}발 — 남은 전력 ${pct}%`);
    setTimeout(()=>radioA('사격지휘소',`사격 결과 — ${e.nm}: ${M.fired}발 중 ${M.hits}발 표적 지역 명중, 적 전력 ${pct}% 남음.${pct>0?' 추가 사격 바람.':''}`),2500);}}

function unitTick(U,dt){if(U.st==='sup'){U.supT-=dt;if(U.supT<=0){for(const V of U.v)V.ammo=V.k==='k9'?48:12;U.st=U.prevSt;radioA(U.nm,'탄약 재보급 끝!');}return;}
  if(U.st==='prep'&&U.v.every(vReady)){U.st='ready';radioA(U.nm,`사격 준비 끝! (${U.tgt?U.tgt.nm:''})`);}
  if(U.st==='ret'&&U.v.every(vStow)){U.st='idle';radioA(U.nm,'진지 복귀 끝.');}
  if(U.st==='fire')for(const V of U.v){if(V.q.length&&ARTY.T>=V.q[0]&&vReady(V)){V.q.shift();if(V.ammo>0)shoot(V,U.M);else{V.q.length=0;radioA(U.nm,'탄약 소진!');}}}
  if(U.st==='fire'&&!U.v.some(V=>V.q.length)&&!U.M)U.st='ready';}

// 관측 카메라: 표적 관측(드론 화면) · 포탄 따라가기 · 포대 보기
let camOwn=false;
function camTick(dt){const C=ARTY.cam;if(!C){if(camOwn){window.__camov=null;camOwn=false;}return;}camOwn=true;if(st.playing){scene.fog.near*=3;scene.fog.far*=2.2;}
  if(C.m==='shell'){const p=ARTY.P[ARTY.P.length-1];if(p){const g=p.g;_d.set(0,0,1).transformDirection(g.matrixWorld);const P=g.position;
      window.__camov={p:[P.x-_d.x*38,P.y-_d.y*38+7,P.z-_d.z*38],t:[P.x+_d.x*60,P.y+_d.y*60,P.z+_d.z*60]};C.e=p.M.e;return;}
    if(C.e){C.m='obs';C.a=null;}else return;}
  if(C.m==='obs'){const e=C.e;if(C.a==null){const [ux,uz]=uCen(ARTY.U[[...UI.sel][0]]||ARTY.U[0]);C.a=Math.atan2(e.x-ux,e.z-uz);}C.a+=dt*.015;
    window.__camov={p:[e.x-Math.sin(C.a)*480,330,e.z-Math.cos(C.a)*480],t:[e.x,0,e.z]};}
  if(C.m==='bat'){const U=C.u,[x,z]=uCen(U),V=U.v[0],[fx,fz]=lw(x,z,V.ry,0,U.k==='k9'?12:0),[px,pz]=lw(x,z,V.ry,-75,-55);window.__camov={p:[px,38,pz],t:[fx,4,fz]};}}

ARTY.tick=function(dt){ARTY.T+=dt;for(const U of ARTY.U){const busy=U.st!=='idle'||U.v.some(V=>V.rec<2);unitTick(U,dt);if(busy||U.st!=='idle')for(const V of U.v)vTick(V,dt);}
  missionTick();projTick(dt);camTick(dt);
  if(!$('arty').hidden){if(!$('cmd').hidden||!$('sit').hidden||!$('setp').hidden||mapOpen){artyShow(false);return;}const now=performance.now();if(now-artT>400){artT=now;const h=artyHTML();if(h!==artLast){artLast=h;$('artyBody').innerHTML=h;}}}};
let artT=0,artLast='';

// ---- 창 화면
function artyHTML(){const e=tgtE(),U8=ARTY.U,S=[...UI.sel].map(i=>U8[i]);const btn=(a,txt,cls='',x='')=>`<button class="b ${cls}" data-a="${a}" ${x}>${txt}</button>`;
  let h=`<h4>① 사격 부대 <small style="color:#9fb0bd;font-weight:400">— 여러 개 고를 수 있음</small></h4><div class="bt">`;
  U8.forEach((U,i)=>{h+=`<button class="b u ${UI.sel.has(i)?'on':''}" data-a="u" data-i="${i}">${U.nm.replace('K9 ','K9<br>').replace('천무 ','천무<br>')}<small>${ST[U.st]}${U.st==='sup'?` ${Math.ceil(U.supT)}s`:''}<br>${uAmmo(U)}발</small></button>`;});
  h+=`</div><div class="bt">${btn('uk','K9 전체')}${btn('uc','천무 전체')}${btn('ua','대대 전체')}</div>`;
  const cen=[ARTY.x,ARTY.z],L=enAlive().map(q=>({q,d:Math.hypot(q.x-cen[0],q.z-cen[1])})).sort((a,b)=>a.d-b.d),show=UI.more?L:L.slice(0,8);
  h+=`<h4>② 표적 — 북쪽 적 진지 (가까운 순)</h4><div class="bt">`;
  for(const {q,d} of show)h+=`<button class="b ${UI.tgt===q.id?'on':''}" data-a="t" data-id="${q.id}">${ENTYPE[q.ty].ic} ${q.nm}<small style="display:block;font-weight:400;color:#9fb0bd">${(d/1000).toFixed(1)}km · 전력 ${Math.round(q.hp/q.max*100)}%${d>AMMO[UI.ak].r?' · K9 사거리 밖':''}</small></button>`;
  if(L.length>8)h+=btn('more',UI.more?'▲ 접기':`▼ 표적 ${L.length-8}곳 더 보기`);if(!L.length)h+=`<div class="cur">남은 적 진지가 없습니다.</div>`;
  h+=`</div><h4>③ 탄약 · 사격 방법</h4><div class="cur">K9 탄</div><div class="bt">`;
  for(const k of['he','bb','smk'])h+=btn('ak',`${AMMO[k].n}<small style="display:block;font-weight:400;color:#9fb0bd">최대 ${AMMO[k].r/1000}km</small>`,UI.ak===k?'on':'',`data-k="${k}"`);
  h+=`</div><div class="cur">천무 탄</div><div class="bt">`;
  for(const k of['g239','u230'])h+=btn('ac',`${AMMO[k].n}<small style="display:block;font-weight:400;color:#9fb0bd">최대 ${AMMO[k].r/1000}km${k==='g239'?' · 정밀':' · 넓은 지역'}</small>`,UI.ac===k?'on':'',`data-k="${k}"`);
  h+=`</div><div class="cur">문(대)당 발수 — 천무는 2배</div><div class="bt">`;for(const n of[1,3,6])h+=btn('n',`${n}발`,UI.n===n?'on':'',`data-n="${n}"`);
  h+=`</div><div class="bt">${btn('m','일제 사격',UI.mode==='vol'?'on':'','data-m="vol"')}${btn('m','순차 사격',UI.mode==='seq'?'on':'','data-m="seq"')}${btn('m','동시 탄착 (TOT)',UI.mode==='tot'?'on':'','data-m="tot"')}</div>`;
  if(e&&S.length){const [ux,uz]=uCen(S[0]),D=Math.hypot(e.x-ux,e.z-uz),k=S[0].k;
    h+=`<div class="cur" style="color:#dfe6ec;margin-top:6px">📐 사격 제원 (${S[0].nm} 기준) — 방위각 <b>${mil(Math.atan2(e.x-ux,-(e.z-uz)))}</b>밀 · 거리 <b>${(D/1000).toFixed(1)}</b>km · 사각 <b>${mil(Math.atan(4*apex(k,D)/D))}</b>밀 · 비행 <b>${Math.round(flightT(k,D))}</b>초</div>`;}
  else h+=`<div class="cur" style="margin-top:6px">부대와 표적을 고르세요.</div>`;
  h+=`<h4>④ 명령</h4><div class="bt">${btn('prep','📐 사격 준비 (방열)')}${btn('fire','🔥 사격 — 쏴!','go')}${btn('stop','✋ 사격 중지','red')}${btn('ret','↩ 진지 복귀')}${btn('sup','📦 탄약 재보급')}</div>`;
  const C=ARTY.cam;h+=`<h4>⑤ 관측</h4><div class="bt">${btn('cam','🔭 표적 관측',C&&C.m==='obs'?'on':'','data-c="obs"')}${btn('cam','🎥 포탄 따라가기',C&&C.m==='shell'?'on':'','data-c="shell"')}${btn('cam','📍 포대 보기',C&&C.m==='bat'?'on':'','data-c="bat"')}${btn('cam','✖ 관측 끝','','data-c=""')}</div>`;
  if(ARTY.P.length)h+=`<div class="cur" style="color:#f2c230">🚀 날아가는 탄 ${ARTY.P.length}발</div>`;
  h+=`<h4>사격 기록</h4><div class="cur">${ARTY.log.length?ARTY.log.join('<br>'):'아직 사격 기록이 없습니다.'}</div>`;
  return h;}
function artyShow(on){$('arty').hidden=!on;$('bArt').classList.toggle('on',on);if(on){artLast='';artT=0;$('artyBody').innerHTML=artyHTML();}uiMode(panOpen());}
function artyToggle(){const on=$('arty').hidden;if(on){if(radarOpen())toggleRadar(false);toggleSet(false);if(!$('cmd').hidden)toggleCmd();if(!$('sit').hidden)toggleSit();}artyShow(on);}
$('bArt').addEventListener('click',artyToggle);
addEventListener('keydown',e=>{if(e.code==='KeyB'&&!e.repeat&&!mapOpen&&st.playing&&!boarded&&BRX.m==='army')artyToggle();});
$('arty').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const a=b.dataset.a,S=[...UI.sel].map(i=>ARTY.U[i]),e=tgtE();
  const names=L=>L.map(U=>U.nm).join(' · ');
  if(a==='close'){artyShow(false);return;}
  if(a==='u'){const i=+b.dataset.i;if(UI.sel.has(i))UI.sel.delete(i);else UI.sel.add(i);}
  if(a==='uk')UI.sel=new Set([0,1,2,3]);if(a==='uc')UI.sel=new Set([4,5,6,7]);if(a==='ua')UI.sel=new Set([0,1,2,3,4,5,6,7]);
  if(a==='t')UI.tgt=b.dataset.id;if(a==='more')UI.more=!UI.more;
  if(a==='ak')UI.ak=b.dataset.k;if(a==='ac')UI.ac=b.dataset.k;if(a==='n')UI.n=+b.dataset.n;if(a==='m')UI.mode=b.dataset.m;
  if(a==='prep'||a==='fire'){if(!S.length){toast('사격 부대를 고르세요');return;}if(!e||e.hp<=0){toast('표적을 고르세요');return;}
    const ok=[];for(const U of S){const [ux,uz]=uCen(U),D=Math.hypot(e.x-ux,e.z-uz),A=AMMO[akOf(U)];
      if(U.st==='sup'||U.st==='ret'){toast(`${U.nm}: ${ST[U.st]} — 잠시 뒤에`);continue;}
      if(D>A.r){toast(`${U.nm}: 사거리 밖 (${(D/1000).toFixed(1)}km > ${A.n} ${A.r/1000}km)`);continue;}
      if(U.st==='fire'){toast(`${U.nm}: 사격 중 — 먼저 사격 중지`);continue;}ok.push(U);}
    if(!ok.length){artLast='';return;}
    for(const U of ok)if(U.tgt!==e||U.st==='idle'||U.akU!==akOf(U)){aimU(U,e);U.akU=akOf(U);}
    if(a==='prep')radioA('사격지휘소',`${names(ok)}, 사격 준비! 표적 ${e.nm}.`);
    else{const M={units:ok,e,mode:ok.length>1?UI.mode:(UI.mode==='tot'?'vol':UI.mode),n:UI.n,ak:UI.ak,ac:UI.ac,st:'wait',fired:0,landed:0,hits:0,dmg:0};for(const U of ok)U.M=M;ARTY.MS.push(M);
      radioA('사격지휘소',`${names(ok)} — 표적 ${e.nm}, ${UI.n}발 ${UI.mode==='tot'?'동시 탄착':UI.mode==='seq'?'순차':'일제'} 사격 준비, 준비되는 대로 쏴!`);}}
  if(a==='stop'){const L=S.filter(U=>U.st==='fire'||U.M);for(const U of L){for(const V of U.v)V.q.length=0;U.M=null;U.st=U.v.every(vReady)?'ready':'prep';}if(L.length)radioA('사격지휘소',`${names(L)} 사격 중지! 사격 중지!`);}
  if(a==='ret'){const L=S.filter(U=>U.st!=='idle'&&U.st!=='sup');for(const U of L)stowU(U);if(L.length)radioA('사격지휘소',`${names(L)}, 방열 해제 — 진지로 복귀하라.`);}
  if(a==='sup'){for(const U of S){if(U.st==='fire'||U.M){toast(`${U.nm}: 사격 중에는 재보급 불가`);continue;}if(U.st==='sup')continue;U.prevSt=U.st==='ret'?'idle':U.st==='prep'?'prep':U.st;U.st='sup';U.supT=20;radioA(U.nm,'탄약 재보급 시작 — 탄약 운반차 도착.');}}
  if(a==='cam'){const c=b.dataset.c;if(!c)ARTY.cam=null;else if(c==='obs'){if(!e){toast('표적을 고르세요');return;}ARTY.cam={m:'obs',e};}
    else if(c==='shell'){if(!ARTY.P.length){toast('날아가는 탄이 없습니다 — 사격 뒤에 누르세요');return;}ARTY.cam={m:'shell',e:ARTY.P[ARTY.P.length-1].M.e};}
    else{const U=S[0];if(!U){toast('부대를 고르세요');return;}ARTY.cam={m:'bat',u:U};}}
  artLast='';$('artyBody').innerHTML=artyHTML();});
// 지도 바로 가기 (main.js TRAVEL에서 씀)
{const V=ARTY.U[0].v[2],[vx,vz]=lw(V.x,V.z,V.ry,-22,38),C=ARTY.U[6].v[0],[cx,cz]=lw(C.x,C.z,C.ry,-14,-26),yw=(x,z,tx,tz)=>Math.atan2(-(tx-x),-(tz-z));
  ARTY.tv=[['전방 포병대대 — K9 자주포 진지',vx,vz,yw(vx,vz,V.x,V.z)],['전방 포병대대 — 천무 다련장 포대',cx,cz,yw(cx,cz,C.x,C.z)],['전방 포병대대 — 본부 · 정문',...A(20,330),TH],...ARTY.tvK];}
GEO.push(['🎯 아군 포병대대 (K9 · 천무)',...A(0,900)]);}
