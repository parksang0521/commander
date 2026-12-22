// ================= 기지 차량 · 사람 · 육군 기갑부대 =================
const VEH=[],PPL=[],FLAGS=[],_pv=new THREE.Vector3();
const vM={olive:M(0x4a5233,.75,.2),oliveD:M(0x30351f,.8,.15),tire:M(0x0b0b0b,.9,0,{envMapIntensity:.3}),hub:M(0x2c2f28,.6,.3),glass:M(0x16202a,.08,.85),yel:M(0xd9a81c,.55,.2),
  white:M(0xdfe2e2,.45,.2),blue:M(0x1f4f8f,.5,.2),steel:M(0x7d8287,.4,.7),red:M(0xb3261e,.5,.2),canvas:M(0x5d5f3e,.95,0),bomb:M(0x56603f,.6,.3),
  light:new THREE.MeshStandardMaterial({color:0xfff2c8,emissive:0x443818,roughness:.3}),amber:new THREE.MeshStandardMaterial({color:0x553300,emissive:0xffa21a,emissiveIntensity:1.6})};
const armyCamoT=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#55603d';g.fillRect(0,0,w,h);const C=['#3b4428','#6b6a45','#2a2d20','#7a7454'];for(let i=0;i<1400;i++){g.fillStyle=C[i%4];const x=(Math.random()*w/8|0)*8,y=(Math.random()*h/8|0)*8;g.fillRect(x,y,8*(1+(Math.random()*3|0)),8*(1+(Math.random()*2|0)));}},[1,1]);
const tankCamoT=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#4f5a35';g.fillRect(0,0,w,h);const C=['#2b2e21','#6e5a3a','#3e4a2a'];for(let i=0;i<60;i++){g.fillStyle=C[i%3];g.beginPath();const x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);for(let k=0;k<7;k++)g.lineTo(x+(Math.random()-.5)*190,y+(Math.random()-.5)*120);g.closePath();g.fill();}speck(g,w,h,4000,.1);},[1,1]);
const tankM=M(0xffffff,.78,.2,{map:tankCamoT}),armyM=M(0xffffff,.85,0,{map:armyCamoT});
const G=(x,z,ry)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry||0;scene.add(g);return g;};
const shade=g=>g.traverse(q=>{if(q.isMesh){q.castShadow=true;q.receiveShadow=true;}});
function vWheel(g,x,z,r=.5,w=.35){wheelPair(g,x,r,z,r,w,vM.hub.color.getHex());}
/* ---------- 차량 디테일 (2026-12-09) ---------- */
const vX={chrome:M(0xc4c8cb,.22,.9),rub:M(0x050505,.9,0),seam:M(0x040504,.9,0),dkS:M(0x0b0c0d,.7,.2),fen:M(0x14170f,.85,.05),
  tail:new THREE.MeshStandardMaterial({color:0x3a0000,emissive:0xff1a10,emissiveIntensity:.55,roughness:.3}),ind:new THREE.MeshStandardMaterial({color:0x4a2a00,emissive:0xff9a1a,emissiveIntensity:.45,roughness:.3}),
  lens:new THREE.MeshStandardMaterial({color:0xfff6dc,emissive:0x6a5a30,roughness:.15,metalness:.2}),refl:M(0xd02818,.3,.2),
  grill:M(0xffffff,.6,.5,{map:canvasTex(128,64,(q,w,h)=>{q.fillStyle='#1a1c1a';q.fillRect(0,0,w,h);q.fillStyle='#3d413b';for(let x=2;x<w;x+=8)q.fillRect(x,2,4,h-4);q.fillStyle='rgba(0,0,0,.5)';for(let y=0;y<h;y+=10)q.fillRect(0,y,w,2);})}),
  plate:new THREE.MeshStandardMaterial({roughness:.5,map:canvasTex(256,64,(q,w,h)=>{q.fillStyle='#f2f2ee';q.fillRect(0,0,w,h);q.strokeStyle='#222';q.lineWidth=4;q.strokeRect(3,3,w-6,h-6);q.fillStyle='#111';q.font='bold 34px sans-serif';q.textAlign='center';q.fillText('군 12-3456',w/2,45);})})};
// 캡오버형 전술 트럭 캡: 몸체 + 모서리 깎은 지붕 · 둘로 나뉜 앞유리(틀 · 와이퍼) · 그릴 · 둥근 전조등(크롬 테) · 방향지시등 · 범퍼와 견인 고리 · 번호판
//   옆: 문 틈 · 손잡이 · 발판 2단 · 팔 달린 거울 · 연료탱크 · 지붕 안테나 · 표시등 · 배기관(방열판)
function vCab(g,z,w,h,mat,len=2,y=.75){const f=z+len/2,hw=w/2;box(w,h*.9,len,mat,0,y+h*.45,z,g);box(w-.14,h*.1,len-.14,mat,0,y+h*.95,z,g);
  for(const sd of[-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(hw-.2,h*.4),vM.glass);p.position.set(sd*(hw/2),y+h*.66,f+.012);p.rotation.x=-.06;g.add(p);
    box(.05,.42,.02,vX.dkS,sd*.18,y+h*.5,f+.03,g).rotation.z=sd*.5;}
  box(w-.12,.06,.04,vX.seam,0,y+h*.87,f+.01,g);box(w-.12,.06,.04,vX.seam,0,y+h*.45,f+.01,g);box(.08,h*.42,.04,vX.seam,0,y+h*.66,f+.01,g);
  const gr=new THREE.Mesh(new THREE.PlaneGeometry(w*.5,h*.26),vX.grill);gr.position.set(0,y+h*.22,f+.012);g.add(gr);
  for(const sd of[-1,1]){const hl=cyl(.12,.12,.06,vX.chrome,14);hl.rotation.x=PI/2;hl.position.set(sd*(hw-.38),y+h*.24,f+.03);g.add(hl);const ln=cyl(.095,.095,.07,vX.lens,14);ln.rotation.x=PI/2;ln.position.set(sd*(hw-.38),y+h*.24,f+.04);g.add(ln);
    box(.16,.09,.04,vX.ind,sd*(hw-.12),y+h*.24,f+.025,g);
    box(.02,h*.42,len*.62,vX.seam,sd*(hw+.005),y+h*.5,z+len*.08,g);box(.012,h*.4,len*.59,mat,sd*(hw+.016),y+h*.5,z+len*.08,g);box(.03,.05,.16,vX.chrome,sd*(hw+.03),y+h*.48,z-len*.12,g);
    const sw=new THREE.Mesh(new THREE.PlaneGeometry(len*.45,h*.36),vM.glass);sw.position.set(sd*(hw+.025),y+h*.7,z+len*.16);sw.rotation.y=sd*PI/2;g.add(sw);
    for(const k of[0,1])box(.32,.04,.34,vX.dkS,sd*(hw-.05),y-.2+k*.32,z+len*.12,g);
    box(.5,.03,.03,vX.dkS,sd*(hw+.25),y+h*.8,f-.12,g);box(.06,.42,.2,vX.dkS,sd*(hw+.5),y+h*.72,f-.12,g);box(.04,.38,.16,vM.glass,sd*(hw+.5),y+h*.72,f-.2,g);
    const ft=cyl(.26,.26,.9,vM.oliveD,14);ft.rotation.x=PI/2;ft.position.set(sd*(hw-.2),y-.15,z-len*.75);g.add(ft);box(.04,.56,.06,vX.dkS,sd*(hw-.2),y-.15,z-len*.75+.3,g);
    box(.1,.06,.06,vX.ind,sd*(hw-.25),y+h+.02,f-.08,g);}
  box(.1,.06,.06,vX.ind,0,y+h+.02,f-.08,g);
  box(w+.12,.3,.26,vX.rub,0,y-.02,f+.12,g);for(const sd of[-1,1]){const hk=cyl(.05,.05,.18,vM.red,8);hk.rotation.x=PI/2;hk.position.set(sd*(hw-.5),y-.02,f+.32);g.add(hk);}
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(.52,.13),vX.plate);pl.position.set(0,y-.02,f+.26);g.add(pl);
  const an=cyl(.012,.02,2.2,vX.dkS,5);an.position.set(-(hw-.2),y+h+1.1,z-len*.3);g.add(an);
  const ex=cyl(.08,.08,1.6,vX.chrome,10);ex.position.set(hw-.12,y+h*.7,z-len/2-.12);g.add(ex);box(.2,.9,.04,vX.dkS,hw-.12,y+h*.65,z-len/2-.02,g);}
// 뒤쪽: 범퍼 · 미등 · 방향지시등 · 반사판 · 흙받이
function vRear(g,zb,w,y=.75){box(w-.2,.18,.18,vX.dkS,0,y,zb-.08,g);for(const sd of[-1,1]){box(.22,.1,.05,vX.tail,sd*(w/2-.3),y+.02,zb-.19,g);box(.12,.1,.05,vX.ind,sd*(w/2-.55),y+.02,zb-.19,g);box(.1,.1,.03,vX.refl,sd*(w/2-.15),y+.2,zb-.17,g);
  box(.5,.5,.03,vX.rub,sd*(w/2-.35),y-.35,zb+.15,g);}}
// 바퀴 위 펜더(흙받이 덮개)
function vFender(g,x,z,r,w=.45,mat=vX.fen){const sd=Math.sign(x)||1;box(w+.06,.05,r*1.5,mat,x,r*2+.07,z,g);for(const s of[-1,1]){const b=box(w+.06,.05,r*.6,mat,x,r*1.82,z+s*r*.98,g);b.rotation.x=s*.75;}}
// 차량 부품을 재질별로 합쳐 그리기 횟수를 줄임 (바퀴 · 글자판 포함, 움직이는 부품이 없는 차량만)
function packVeh(g){g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),B=new Map(),rel=new THREE.Matrix4();
  g.traverse(m=>{if(!m.isMesh||m.isInstancedMesh)return;(B.get(m.material)||B.set(m.material,[]).get(m.material)).push(m);});
  for(const [mat,L] of B){if(L.length<2){L[0].castShadow=L[0].receiveShadow=true;continue;}const gs=L.map(m=>{rel.multiplyMatrices(inv,m.matrixWorld);const q=m.geometry.clone();q.applyMatrix4(rel);return q;});
    const me=new THREE.Mesh(mergeGeos(gs),mat);me.geometry.computeBoundingSphere();gs.forEach(q=>q.dispose());me.castShadow=me.receiveShadow=true;L.forEach(m=>m.parent.remove(m));g.add(me);}
  return g;}
const textPlane=(txt,w,h,bg,fg,font)=>{const t=canvasTex(512,Math.round(512*h/w),(q,W,H)=>{q.fillStyle=bg;q.fillRect(0,0,W,H);q.fillStyle=fg;q.font=font||`bold ${H*.55|0}px sans-serif`;q.textAlign='center';q.textBaseline='middle';q.fillText(txt,W/2,H/2+2);});return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));};
// 항공유 급유차 (6×6 탱크로리)
function fuelTruck(){const g=G(0,0);box(1.0,.35,8,vM.oliveD,0,.85,-.6,g);vCab(g,2.4,2.4,1.7,vM.olive,1.9);
  const tk=new THREE.Mesh(new THREE.CylinderGeometry(1,1,5.2,24),vM.olive);tk.rotation.x=PI/2;tk.scale.set(1.15,1,1);tk.position.set(0,2.0,-1.75);g.add(tk);
  for(const z of[-4.35,.85]){const e=new THREE.Mesh(new THREE.SphereGeometry(1,20,10,0,PI*2,0,PI/2),vM.olive);e.scale.set(1.15,.25,1);e.rotation.x=z<0?-PI/2:PI/2;e.position.set(0,2.0,z);g.add(e);}
  for(const sd of[-1,1]){const tp=textPlane('항공유 JP-8 · 화기엄금',4,.45,'#d9a81c','#111');tp.position.set(sd*1.17,2.1,-1.75);tp.rotation.y=sd*PI/2;g.add(tp);}
  box(2.2,1.1,.9,vM.oliveD,0,1.45,-4.9,g);const reel=cyl(.45,.45,1.6,vM.steel,16);reel.rotation.z=PI/2;reel.position.set(0,1.55,-4.9);g.add(reel);
  const bc=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),vM.amber);bc.position.set(0,2.75,2.4);g.add(bc);
  vWheel(g,-1.05,2.6,.55);vWheel(g,1.05,2.6,.55);for(const z of[-2.6,-3.8]){vWheel(g,-1.05,z,.55);vWheel(g,1.05,z,.55);}
  for(const sd of[-1,1]){vFender(g,sd*1.05,2.6,.55);vFender(g,sd*1.05,-3.2,.55);const lad=[0,1,2,3].map(k=>box(.36,.03,.05,vX.chrome,sd*.55,1.0+k*.42,-4.45,g));box(.03,1.7,.05,vX.chrome,sd*.37,1.75,-4.45,g);box(.03,1.7,.05,vX.chrome,sd*.73,1.75,-4.45,g);
    for(const z of[-3.9,-1.75,.4])box(.06,.06,.06,vX.dkS,sd*1.08,1.05,z,g);box(.04,.14,5,vX.dkS,sd*1.12,1.05,-1.75,g);}
  for(const z of[-3,-.5]){const mh=cyl(.32,.32,.12,vX.chrome,14);mh.position.set(0,3.0,z);g.add(mh);}for(const sd of[-1,1])box(.04,.04,4.6,vX.chrome,sd*.6,3.35,-1.75,g);for(const z of[-3.9,-1.75,.4])for(const sd of[-1,1])box(.04,.4,.04,vX.chrome,sd*.6,3.15,z,g);
  const hz=textPlane('1863',.42,.3,'#f07a1a','#111');hz.position.set(0,1.75,-5.36);hz.rotation.y=PI;g.add(hz);vRear(g,-5.35,2.4,.95);return packVeh(g);}
// 무장 적재차량(MJ-1 '재머') + 폭탄 트레일러
// 2026-12-10: AIM-120 암람 (흰 탄체 · 회색 레이돔 · 노랑/갈색 실탄 띠 · 가운데 날개 4장 · 꼬리 조종날개 4장, X자) — 무장 차량 적재용
function aim120Mesh(){const G=new THREE.Group(),r=.089,wM=M(0xc2c2bc,.45,.15),nM=M(0x8e8f8a,.5,.1),fM=M(0xa8a9a4,.5,.2),yM=M(0xd9b21c,.55,.1),bM=M(0x6a4a2a,.6,.1);
  const lt=new THREE.LatheGeometry([[0,1.83],[.025,1.8],[.05,1.72],[.072,1.6],[.085,1.47],[r,1.36],[r,-1.82],[.07,-1.85],[0,-1.86]].map(([a,b])=>new THREE.Vector2(a,b)),18);lt.rotateX(PI/2);G.add(new THREE.Mesh(lt,wM));
  const nl=new THREE.LatheGeometry([[0,1.83],[.025,1.8],[.05,1.72],[.072,1.6],[.085,1.47],[r+.002,1.36]].map(([a,b])=>new THREE.Vector2(a,b)),18);nl.rotateX(PI/2);nl.scale(1.01,1.01,1);G.add(new THREE.Mesh(nl,nM));
  for(const [z,m] of[[1.2,yM],[1.08,bM],[-.6,yM]]){const c=new THREE.Mesh(new THREE.CylinderGeometry(r+.003,r+.003,.05,18,1,true),m);c.rotation.x=PI/2;c.position.z=z;G.add(c);}
  const fin=(r0,span,zr,cr,ct,sw)=>{const s=new THREE.Shape([new THREE.Vector2(r0,zr),new THREE.Vector2(r0+span,zr-sw),new THREE.Vector2(r0+span,zr-sw-ct),new THREE.Vector2(r0,zr-cr)]);const g=new THREE.ExtrudeGeometry(s,{depth:.008,bevelEnabled:false});g.translate(0,0,-.004);g.rotateX(PI/2);return g;};
  const wg=fin(r,.16,.25,.42,.1,.3),tg=fin(r,.13,-1.55,.28,.12,.14);for(let i=0;i<4;i++){const h=new THREE.Group();h.rotation.z=PI/4+i*PI/2;h.add(new THREE.Mesh(wg,fM));h.add(new THREE.Mesh(tg,fM));G.add(h);}
  for(const z of[.55,-.35])box(.03,.03,.12,M(0x3a3c3a,.5,.6),0,r+.015,z,G);return G;}
function loaderVeh(k){const g=G(0,0);if(k==='msl'){const m=aim120Mesh();m.position.set(0,1.12,3.5);g.add(m);}else{const b=mk84Mesh(true);b.position.set(0,1.29,3.9);g.add(b);}   // 2026-12-10: 장착 차량 팔에 실제 무장 1발box(1.5,.7,3.2,vM.yel,0,.75,0,g);box(1.3,.5,1.1,vM.oliveD,0,1.25,-.9,g);box(.5,.08,.5,vM.oliveD,0,1.55,-.9,g);
  const arm=box(.3,.3,2.4,vM.yel,0,1.0,2.4,g);arm.rotation.x=.1;box(1.1,.12,.7,vM.steel,0,.95,3.5,g);for(const sd of[-1,1])box(.08,.25,.7,vM.steel,sd*.5,1.05,3.5,g);
  vWheel(g,-.7,1.0,.35,.3);vWheel(g,.7,1.0,.35,.3);vWheel(g,-.7,-1.1,.35,.3);vWheel(g,.7,-1.1,.35,.3);box(.08,.08,1,vM.steel,0,.5,-2.1,g);
  for(const sd of[-1,1]){const hc=cyl(.06,.06,1.6,vX.chrome,8);hc.rotation.x=PI/2+.18;hc.position.set(sd*.22,.85,2.0);g.add(hc);box(.04,1.1,.04,vX.dkS,sd*.6,1.95,-.4,g);box(.04,1.1,.04,vX.dkS,sd*.6,1.95,-1.4,g);
    for(let i=0;i<5;i++)box(.02,.2,.3,i%2?vM.yel:vX.seam,sd*.76,.75,1.2-i*.6,g);box(.1,.08,.04,vX.tail,sd*.6,.75,-1.62,g);}
  box(1.24,.05,1.06,vX.dkS,0,2.5,-.9,g);box(.5,.5,.08,vX.seam,0,1.85,-1.4,g);const sw=new THREE.Mesh(new THREE.TorusGeometry(.17,.025,6,16),vX.seam);sw.position.set(0,1.75,-.55);sw.rotation.x=-.9;g.add(sw);return packVeh(g);}
function bombTrailer(k){const g=G(0,0);box(1.5,.12,3.6,vM.oliveD,0,.55,0,g);box(.08,.08,.9,vM.steel,0,.5,2.3,g);for(const z of[-1.1,1.1])for(const sd of[-1,1])vWheel(g,sd*.68,z,.25,.2);
  for(const sd of[-1,1])box(.06,.14,3.5,vM.steel,sd*.72,.68,0,g);
  if(k==='msl'){for(const z of[-1.1,1.1]){box(1.2,.08,.12,vM.steel,0,.66,z,g);for(const sd of[-1,1])box(.06,.75,.08,vM.steel,sd*.56,1.0,z,g);box(1.2,.06,.1,vM.steel,0,1.06,z,g);}   // 미사일 거치대 2단 × 2발 = AIM-120 4발
    for(const y of[.81,1.2])for(const sd of[-.27,.27]){const m=aim120Mesh();m.position.set(sd,y,0);g.add(m);}}
  else{for(const z of[-1.2,.9])for(const sd of[-.42,.42]){box(.36,.14,.16,vM.steel,sd,.66,z,g);}   // 폭탄 받침 + GBU-31 JDAM 2발
    for(const sd of[-.42,.42]){const b=mk84Mesh(true);b.position.set(sd,.9,.3);g.add(b);}}
  for(const sd of[-1,1])box(.1,.08,.04,vX.tail,sd*.6,.55,-1.82,g);return packVeh(g);}
// 조종사 수송 승합차
function crewVan(){const g=G(0,0);box(2.0,1.75,5.0,vM.white,0,1.35,0,g);box(1.96,.6,1.2,vM.white,0,.75,2.9,g);
  const ws=new THREE.Mesh(new THREE.PlaneGeometry(1.75,.75),vM.glass);ws.position.set(0,1.85,2.51);ws.rotation.x=-.35;g.add(ws);
  for(const sd of[-1,1]){const w=new THREE.Mesh(new THREE.PlaneGeometry(4.2,.6),vM.glass);w.position.set(sd*1.01,1.75,-.1);w.rotation.y=sd*PI/2;g.add(w);
    box(.02,.16,4.9,vM.blue,sd*1.01,1.15,0,g);const t=textPlane('제7전술비행단',1.8,.32,'#dfe2e2','#1f4f8f');t.position.set(sd*1.015,1.42,.6);t.rotation.y=sd*PI/2;g.add(t);box(.2,.12,.05,vM.light,sd*.7,.85,3.51,g);}
  for(const z of[1.7,-1.6]){vWheel(g,-.9,z,.38,.25);vWheel(g,.9,z,.38,.25);}
  box(2.06,.24,.22,vX.rub,0,.5,3.55,g);box(2.06,.24,.2,vX.rub,0,.6,-2.55,g);for(const sd of[-1,1])box(.34,.16,.04,vX.lens,sd*.68,.95,3.515,g);const gr=new THREE.Mesh(new THREE.PlaneGeometry(1.0,.28),vX.grill);gr.position.set(0,.9,3.511);g.add(gr);
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(.52,.13),vX.plate);pl.position.set(0,.5,3.67);g.add(pl);const pl2=pl.clone();pl2.position.set(0,.95,-2.52);pl2.rotation.y=PI;g.add(pl2);
  box(.04,.4,.02,vX.dkS,.3,1.6,2.66,g).rotation.z=.6;box(.04,.4,.02,vX.dkS,-.4,1.6,2.66,g).rotation.z=.6;
  for(const sd of[-1,1]){box(.26,.5,.05,vX.tail,sd*.82,1.25,-2.52,g);box(.12,.1,.05,vX.ind,sd*.8,.85,3.51,g);
    box(.05,.42,.2,vX.dkS,sd*1.2,1.65,2.25,g);box(.2,.03,.03,vX.dkS,sd*1.1,1.65,2.35,g);
    for(const z of[2.35,.55,-1.6])box(.02,1.5,.03,vX.seam,sd*1.005,1.3,z,g);box(.02,.03,2.1,vX.chrome,sd*1.01,2.05,-.55,g);box(.03,.05,.16,vX.chrome,sd*1.02,1.3,1.9,g);
    box(.04,.05,4.6,vX.dkS,sd*.7,2.25,0,g);}
  box(1.45,.03,.05,vX.dkS,0,2.27,1.8,g);box(1.45,.03,.05,vX.dkS,0,2.27,-1.8,g);return packVeh(g);}
// 유도 차량 (FOLLOW ME)
function followMe(){const g=G(0,0);box(1.9,.8,4.8,vM.yel,0,.95,0,g);box(1.85,.8,1.8,vM.yel,0,1.75,.6,g);const ws=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.6),vM.glass);ws.position.set(0,1.8,1.51);g.add(ws);
  const sg=textPlane('FOLLOW ME',1.7,.45,'#111','#f2c230');sg.position.set(0,2.6,.3);g.add(sg);const sg2=sg.clone();sg2.rotation.y=PI;g.add(sg2);box(1.4,.12,.25,vM.amber,0,2.25,.6,g);
  for(const z of[1.5,-1.5]){vWheel(g,-.85,z,.38,.25);vWheel(g,.85,z,.38,.25);}
  box(2.0,.22,.2,vX.rub,0,.6,2.45,g);box(2.0,.22,.2,vX.rub,0,.6,-2.45,g);const gr=new THREE.Mesh(new THREE.PlaneGeometry(.9,.22),vX.grill);gr.position.set(0,1.0,2.41);g.add(gr);
  for(const sd of[-1,1]){box(.3,.14,.04,vX.lens,sd*.65,1.05,2.415,g);box(.12,.08,.04,vX.ind,sd*.85,.82,2.415,g);box(.22,.2,.04,vX.tail,sd*.78,1.1,-2.415,g);
    box(.05,.32,.18,vX.dkS,sd*1.03,1.95,1.35,g);for(const z of[1.45,-.25])box(.02,.75,.03,vX.seam,sd*.955,1.75,z,g);box(.03,.04,.14,vX.chrome,sd*.965,1.65,-.05,g);
    const s=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.5),vM.glass);s.position.set(sd*.93,1.85,.6);s.rotation.y=sd*PI/2;g.add(s);}
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(.52,.13),vX.plate);pl.position.set(0,.6,2.56);g.add(pl);
  for(let i=0;i<4;i++){const c=new THREE.Mesh(new THREE.PlaneGeometry(.3,.18),i%2?vM.yel:vX.seam);c.position.set(-.45+i*.3,.95,-2.405);c.rotation.y=PI;g.add(c);}return packVeh(g);}
// 육군 카고 트럭 (덮개 씌운 적재함)
function armyTruck(){const g=G(0,0);box(1.0,.4,7,vM.oliveD,0,.9,-.5,g);vCab(g,2.5,2.4,1.6,armyM,1.9,.85);
  box(2.4,.5,4.6,armyM,0,1.45,-1.6,g);const cv=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,4.6,16,1,false,0,PI),vM.canvas);cv.rotation.set(PI/2,0,PI/2);cv.scale.set(1,1,.85);cv.position.set(0,1.7,-1.6);g.add(cv);
  box(2.4,1.0,4.6,vM.canvas,0,2.1,-1.6,g);vWheel(g,-1.05,2.5,.55);vWheel(g,1.05,2.5,.55);for(const z of[-1.9,-3.1]){vWheel(g,-1.05,z,.55);vWheel(g,1.05,z,.55);}
  for(const sd of[-1,1]){vFender(g,sd*1.05,2.5,.55);vFender(g,sd*1.05,-2.5,.55);for(let i=0;i<6;i++)box(.03,1.15,.04,vX.seam,sd*1.215,2.25,-3.7+i*.84,g);box(.03,.06,4.6,vX.seam,sd*1.215,1.62,-1.6,g);
    for(let i=0;i<4;i++)box(.025,.5,.1,vX.dkS,sd*1.215,1.45,-3.5+i*1.25,g);}
  const rb=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.6),vM.canvas);rb.position.set(0,2.2,-3.91);rb.rotation.y=PI;g.add(rb);vRear(g,-4.0,2.4,.95);return packVeh(g);}
// K2 전차: 궤도 · 6쌍 보기륜 · 사이드 스커트 · 경사 장갑 · 각진 포탑 · 120mm 55구경장 주포
function k2Tank(x,z,ry,turret=0){const g=G(x,z,ry),D=M(0x1f221a,.85,.1);
  for(const sd of[-1,1]){box(.66,.9,7.4,D,sd*1.6,.47,0,g);for(let i=0;i<6;i++){const w=cyl(.36,.36,.5,M(0x2c2f24,.7,.2),14);w.rotation.z=PI/2;w.position.set(sd*1.6,.4,-2.8+i*1.12);g.add(w);}
    const sp=cyl(.42,.42,.55,D,12);sp.rotation.z=PI/2;sp.position.set(sd*1.6,.75,-3.45);g.add(sp);box(.1,.75,6.6,tankM,sd*1.95,1.05,.3,g);}
  box(3.3,.72,6.6,tankM,0,1.28,0,g);const gl=box(3.3,.12,1.8,tankM,0,1.35,3.75,g);gl.rotation.x=-.32;const lp=box(3.2,.12,.9,tankM,0,.95,4.45,g);lp.rotation.x=.9;
  box(3.1,.3,2.2,tankM,0,1.75,-2.3,g);for(let i=0;i<6;i++)box(2.6,.04,.12,D,0,1.91,-3.2+i*.32,g);
  for(const sd of[-1,1])box(.2,.12,.06,vM.light,sd*1.3,1.5,3.3,g);
  const T=new THREE.Group();T.position.set(0,1.62,.3);T.rotation.y=turret;g.add(T);
  box(2.9,.82,3.1,tankM,0,.42,0,T);for(const sd of[-1,1]){const ch=box(.9,.8,1.5,tankM,sd*1.0,.42,1.85,T);ch.rotation.y=-sd*.42;}
  box(2.5,.7,1.7,tankM,0,.4,-2.25,T);box(2.6,.45,.12,D,0,.45,-3.12,T);
  box(.9,.62,.7,tankM,0,.45,1.75,T);const br=cyl(.09,.12,6.6,M(0x3b4128,.6,.35),14);br.rotation.x=PI/2;br.position.set(0,.45,5.3);T.add(br);
  for(let i=0;i<3;i++){const sl=cyl(.14,.14,.9,tankM,14);sl.rotation.x=PI/2;sl.position.set(0,.45,3.0+i*1.25);T.add(sl);}const mz=box(.16,.16,.2,D,0,.62,8.4,T);
  const cs=cyl(.2,.2,.55,D,12);cs.position.set(.75,1.05,.45);T.add(cs);box(.42,.38,.5,D,.75,1.45,.45,T);box(.5,.32,.55,D,-.95,.95,1.0,T);
  for(const hx of[.75,-.6]){const h=cyl(.36,.36,.08,tankM,16);h.position.set(hx,.86,-.5);T.add(h);}
  for(const sd of[-1,1])for(let i=0;i<4;i++){const sm=cyl(.07,.07,.3,D,8);sm.rotation.z=PI/2+sd*.4;sm.position.set(sd*1.35,.75,1.0-i*.22);T.add(sm);}
  for(const ax of[-.9,-1.1]){const an=cyl(.012,.012,2.6,D,4);an.position.set(ax,2.0,-2.6);T.add(an);}
  const mg=cyl(.04,.04,1.1,D,6);mg.rotation.x=PI/2;mg.position.set(.75,1.0,1.2);T.add(mg);shade(g);addCells([[-1.95,1.95,-3.8,4.8,0]],x,z,ry);return g;}
// ---- 소방대 · 공병대대 (정비고 동쪽, 옛 관제탑 자리): 기지가 피탄되면 소방차가 먼저 불을 끄고 공병대대가 패인 곳을 메워 복구
function fireTruck(){const g=G(0,0),R=M(0xc0221a,.45,.25),W=vM.white;
  box(2.5,2.0,6.4,R,0,1.8,-1.3,g);vCab(g,2.9,2.5,1.7,R,1.6,.85);box(2.52,.2,6.4,W,0,1.3,-1.3,g);
  for(const sd of[-1,1])for(let i=0;i<3;i++)box(.04,1.2,1.7,M(0x8a8f94,.4,.6),sd*1.27,1.9,-3.6+i*2.0,g);
  const tur=cyl(.2,.2,.5,vM.steel,10);tur.position.set(0,3.05,1.0);g.add(tur);const nz=cyl(.09,.13,1.7,vM.steel,10);nz.rotation.x=PI/2-.35;nz.position.set(0,3.35,1.7);g.add(nz);
  for(const sd of[-1,1]){box(.5,.14,.2,M(0x330000,.3,0,{emissive:0xff2a1a,emissiveIntensity:1.4}),sd*.75,2.67,2.9,g);const t=textPlane('119 소방대',2.6,.5,'#c0221a','#fff');t.position.set(sd*1.27,2.45,-1.4);t.rotation.y=sd*PI/2;g.add(t);}
  for(const z of[2.3,-2.0,-3.6]){vWheel(g,-1.15,z,.58,.4);vWheel(g,1.15,z,.58,.4);}
  for(const sd of[-1,1]){box(.06,.06,6.2,vX.chrome,sd*.55,3.05,-1.4,g);for(let i=0;i<14;i++)box(1.1,.04,.05,vX.chrome,0,3.05,-4.3+i*.45,g).scale.x=1;box(.05,.25,6.4,vX.chrome,sd*1.27,1.3,-1.3,g);
    for(let i=0;i<3;i++)box(.05,.05,.3,vX.chrome,sd*1.3,1.75,-3.6+i*2,g);vFender(g,sd*1.15,2.3,.58,.5,vX.chrome);vFender(g,sd*1.15,-2.8,.58,.5,vX.chrome);
    const st=cyl(.22,.22,.5,vX.chrome,12);st.position.set(sd*.8,3.0,-4.2);g.add(st);}
  vRear(g,-4.5,2.5,1.0);return packVeh(g);}
function dumpTruck(){const g=G(0,0),Y=M(0xd9a81c,.5,.2);box(1.0,.4,6.4,vM.oliveD,0,.9,-.6,g);vCab(g,2.3,2.4,1.6,vM.olive,1.8,.85);
  box(2.4,1.2,3.8,Y,0,1.85,-1.7,g);box(2.2,.5,3.4,M(0x7a6a52,1,0),0,2.4,-1.8,g);
  for(const sd of[-1,1]){const t=textPlane('공병대대',2.4,.42,'#d9a81c','#111');t.position.set(sd*1.21,1.85,-1.7);t.rotation.y=sd*PI/2;g.add(t);}
  const bc=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),vM.amber);bc.position.set(0,2.6,2.3);g.add(bc);
  vWheel(g,-1.05,2.4,.55);vWheel(g,1.05,2.4,.55);for(const z of[-2.0,-3.2]){vWheel(g,-1.05,z,.55);vWheel(g,1.05,z,.55);}
  for(const sd of[-1,1]){vFender(g,sd*1.05,2.4,.55);vFender(g,sd*1.05,-2.6,.55);for(let i=0;i<5;i++)box(.08,1.1,.1,Y,sd*1.23,1.85,-3.5+i*.9,g);box(.08,.12,3.9,Y,sd*1.23,2.45,-1.7,g);}
  box(2.5,.12,.8,Y,0,2.55,.5,g);const hc=cyl(.12,.12,1.2,vX.chrome,10);hc.position.set(0,1.7,.2);hc.rotation.x=.3;g.add(hc);box(2.4,.1,.1,vX.dkS,0,1.3,-3.62,g);vRear(g,-3.85,2.4,.95);return packVeh(g);}
function wheelLoader(){const g=G(0,0),Y=M(0xd9a81c,.5,.2);box(2.0,1.0,4.2,Y,0,1.25,-.4,g);box(1.5,1.4,1.5,Y,0,2.45,-.7,g);
  const ws=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.9),vM.glass);ws.position.set(0,2.6,.06);g.add(ws);
  for(const sd of[-1,1]){const a=box(.18,.18,2.4,Y,sd*.8,1.3,2.0,g);a.rotation.x=.25;}box(2.5,.9,.9,vM.steel,0,.65,3.3,g);
  const bc=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),vM.amber);bc.position.set(0,3.25,-.7);g.add(bc);
  for(const z of[1.2,-1.5]){vWheel(g,-1.1,z,.75,.5);vWheel(g,1.1,z,.75,.5);}
  for(const sd of[-1,1]){vFender(g,sd*1.1,1.2,.75,.55,Y);vFender(g,sd*1.1,-1.5,.75,.55,Y);for(const z of[.06,-1.42])box(.08,1.4,.08,vX.seam,sd*.74,2.45,z,g);
    const hc=cyl(.08,.08,1.5,vX.chrome,8);hc.rotation.x=PI/2-.1;hc.position.set(sd*.45,1.55,1.8);g.add(hc);box(.1,.08,.04,vX.tail,sd*.8,1.4,-2.52,g);
    const s=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.8),vM.glass);s.position.set(sd*.755,2.6,-.7);s.rotation.y=sd*PI/2;g.add(s);}
  const gr=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.7),vX.grill);gr.position.set(0,1.3,-2.51);gr.rotation.y=PI;g.add(gr);box(1.6,.06,1.6,vX.seam,0,3.17,-.7,g);for(const k of[0,1,2,3])box(2.5,.04,.03,vX.seam,0,.4+k*.08,3.76,g);return packVeh(g);}
// 항공기 견인차(토잉 트랙터, 2026-12-10): 낮은 차체 · 비스듬한 보닛 · 기둥 4개 유리 캡 · 바퀴 덮개 · 앞뒤 견인 고리 · 경고 줄무늬 · 전조등 · 미등 (앞 = +z)
const tugStripeT=canvasTex(256,32,(q,w,h)=>{q.fillStyle='#d9a81c';q.fillRect(0,0,w,h);q.fillStyle='#111';for(let x=-h;x<w;x+=32){q.beginPath();q.moveTo(x,h);q.lineTo(x+16,h);q.lineTo(x+16+h,0);q.lineTo(x+h,0);q.closePath();q.fill();}});
function tugVeh(Y){Y=Y||M(0xb8860c,.55,.25);const g=G(0,0),dk=vX.dkS,st=M(0xffffff,.6,.2,{map:tugStripeT});
  box(2.0,.3,4.2,dk,0,.42,0,g);box(2.3,.62,4.4,Y,0,.88,0,g);box(2.24,.08,4.3,Y,0,1.22,0,g);
  const hd=box(2.1,.34,1.7,Y,0,1.38,1.25,g);hd.rotation.x=.1;box(1.9,.04,.9,vX.seam,0,1.56,1.45,g);
  for(const sd of[-1,1]){box(.02,.14,4.2,vX.seam,sd*1.155,1.05,0,g);const s=new THREE.Mesh(new THREE.PlaneGeometry(4.0,.16),st);s.position.set(sd*1.152,.66,0);s.rotation.y=sd*PI/2;g.add(s);
    box(.12,.5,1.0,M(0x22262a,.6,.5),sd*1.17,.95,.3,g);
    const hl=cyl(.13,.13,.06,vX.chrome,14);hl.rotation.x=PI/2;hl.position.set(sd*.78,1.02,2.22);g.add(hl);const ln=cyl(.1,.1,.07,vX.lens,14);ln.rotation.x=PI/2;ln.position.set(sd*.78,1.02,2.23);g.add(ln);
    box(.14,.08,.04,vX.ind,sd*1.0,1.02,2.215,g);}
  const fs=new THREE.Mesh(new THREE.PlaneGeometry(2.2,.2),st);fs.position.set(0,.66,2.205);g.add(fs);const gr=new THREE.Mesh(new THREE.PlaneGeometry(.9,.3),vX.grill);gr.position.set(0,1.02,2.205);g.add(gr);
  box(2.4,.28,.28,vX.rub,0,.55,2.3,g);box(2.4,.28,.28,vX.rub,0,.55,-2.3,g);for(const z of[2.55,-2.55]){box(.36,.1,.34,vX.chrome,0,.5,z,g);const pin=cyl(.05,.05,.3,vX.chrome,8);pin.position.set(0,.55,z);g.add(pin);}
  for(const sd of[-1,1]){box(.22,.1,.05,vX.tail,sd*.85,.9,-2.215,g);box(.12,.1,.05,vX.ind,sd*.6,.9,-2.215,g);box(.1,.1,.03,vX.refl,sd*1.0,.72,-2.215,g);}
  const cz=-1.1,cy=1.26,ch=1.2,cw=2.0,cd=1.5;
  for(const sx of[-1,1])for(const sz of[-1,1])box(.07,ch,.07,dk,sx*(cw/2-.04),cy+ch/2,cz+sz*(cd/2-.04),g);
  box(cw+.1,.1,cd+.14,Y,0,cy+ch+.05,cz,g);box(cw-.3,.04,cd-.3,vX.seam,0,cy+ch+.11,cz,g);
  {const p=new THREE.Mesh(new THREE.PlaneGeometry(cw-.12,ch-.2),vM.glass);p.position.set(0,cy+ch/2+.05,cz+cd/2);g.add(p);const b=p.clone();b.position.z=cz-cd/2;b.rotation.y=PI;g.add(b);
    for(const sd of[-1,1]){const s=new THREE.Mesh(new THREE.PlaneGeometry(cd-.12,ch-.2),vM.glass);s.position.set(sd*cw/2,cy+ch/2+.05,cz);s.rotation.y=sd*PI/2;g.add(s);}}
  box(.04,.36,.02,dk,.3,cy+ch*.5,cz+cd/2+.02,g).rotation.z=.5;box(.7,.5,.6,dk,0,cy+.3,cz-.2,g);box(.6,.6,.12,dk,0,cy+.7,cz-.5,g);
  const sw=new THREE.Mesh(new THREE.TorusGeometry(.17,.025,6,16),dk);sw.position.set(-.35,cy+.62,cz+.45);sw.rotation.x=-1.0;g.add(sw);
  for(const sd of[-1,1]){box(.5,.03,.03,dk,sd*(cw/2+.22),cy+ch*.75,cz+cd/2-.05,g);box(.05,.3,.18,dk,sd*(cw/2+.45),cy+ch*.7,cz+cd/2-.05,g);}
  const ex=cyl(.06,.06,1.3,vX.chrome,10);ex.position.set(.95,1.9,-2.05);g.add(ex);
  for(const sx of[-1,1])for(const z of[1.45,-1.45]){vWheel(g,sx*1.0,z,.48,.4);vFender(g,sx*1.0,z,.48,.42,Y);}
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(.52,.13),vX.plate);pl.position.set(0,.88,-2.212);pl.rotation.y=PI;g.add(pl);
  return packVeh(g);}
// 예전 상자 모양으로 세워 둔 차량(buildings.js truck)을 새 디자인 차량으로 바꿔 세움
(window.TRKQ||[]).forEach(([x,z,ry,len,kind])=>{const g=kind==='fuel'?fuelTruck():kind==='fire'?fireTruck():tugVeh();g.position.set(x,0,z);g.rotation.y=ry;});
// 2026-12-10: 소방대 — 한국 소방서처럼 1층은 차고 5칸(칸마다 소방차 1대, 출동하면 셔터가 올라가고 바로 나감) · 위 2개 층 사무실 · 동쪽 사무동 · 뒤쪽 훈련탑
const FSD={o:0,t:0,doors:[],bays:[],GH:5.4};
shiftBlk(683,55,()=>{building(558.5,20,19,12,18,6,3);building(611,20,80,9,18,26,2);
  {const X0=492,X1=549,Z0=11,Z1=29,GH=FSD.GH,H=12,W=X1-X0,cx=(X0+X1)/2,cz=(Z0+Z1)/2,D=Z1-Z0,BW=W/5;
    const mA=bldM(20,2,.35),mB=bldM(5,2,.3),top=M(0x8f8a80,.9,0);litMats.push(mA,mB);
    const up=new THREE.Mesh(new THREE.BoxGeometry(W,H-GH,D),[mB,mB,top,M(0xd8d8d2,.9,0),mA,mA]);up.position.set(cx,GH+(H-GH)/2,cz);up.castShadow=up.receiveShadow=true;scene.add(up);
    {const G=new THREE.Group();G.position.set(cx,0,cz);scene.add(G);roofKit(G,W,D,H,false);}
    const wallM=M(0xd9d4c8,.85,0),inM=M(0xc9c9c2,.9,0),flM=M(0x8e9598,.45,.1),redM=M(0xb52a20,.5,.2),yM=M(0xe3b21f,.6,.1);
    box(W,GH,.4,inM,cx,GH/2,Z0+.2);box(.6,GH,D,wallM,X0+.3,GH/2,cz);box(W,.05,D,flM,cx,.025,cz);box(W,.9,.7,wallM,cx,GH-.45,Z1-.35);box(W,.22,.75,redM,cx,GH-.95,Z1-.3);
    const shutT=canvasTex(64,256,(g,w,h)=>{g.fillStyle='#b8b9b6';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=8){g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,y,w,2);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(0,y+2,w,1);}});
    const shM=M(0xffffff,.55,.45,{map:shutT});
    for(let i=0;i<5;i++){const bx=X0+BW*(i+.5);
      if(i)box(.8,GH,.8,wallM,X0+BW*i,GH/2,Z1-.4);
      box(.15,.02,D-4,yM,bx-2.6,.06,cz+1);box(.15,.02,D-4,yM,bx+2.6,.06,cz+1);box(BW-1.6,.02,.3,yM,bx,.06,Z0+3);   // 주차 칸 선 · 정지선
      box(1.6,.1,.6,lampM,bx,GH-.1,cz-3);box(1.6,.1,.6,lampM,bx,GH-.1,cz+4);
      for(let k=0;k<3;k++){const r=cyl(.55,.55,.25,redM,14);r.rotation.z=PI/2;r.position.set(bx+(k-1)*1.4,2.4,Z0+.55);scene.add(r);}   // 뒷벽 호스 릴
      const dh=GH-1.1,dr=box(BW-1.1,dh,.16,shM,bx,dh/2,Z1-.12);dr.userData.dh=dh;FSD.doors.push(dr);
      const n=textPlane(String(i+1),.9,.9,'#b52a20','#fff');n.position.set(bx,GH-.95,Z1+.06);scene.add(n);
      FSD.bays.push([bx+683,cz+55]);}
    extBoxes.push([X0,X1,Z0,Z1]);
    box(6,22,6,wallM,X0+4,11,Z0-4);box(6.4,.5,6.4,redM,X0+4,22.2,Z0-4);for(let k=1;k<6;k++)box(1.2,1.4,.1,M(0x2a3a4a,.2,.6),X0+4,k*3.6,Z0-7.05);   // 훈련탑
    const s0=textPlane('119',3,1.6,'#b52a20','#fff');s0.position.set(X0+4,19,Z0-1+.03);scene.add(s0);}
  const s1=textPlane('제7전술비행단 소방대 · FIRE RESCUE',24,1.6,'#b52a20','#fff');s1.position.set(520.5,8.6,29.06);scene.add(s1);
  const s2=textPlane('공병대대 · CIVIL ENGINEER',20,1.5,'#3a4a2a','#f2c230');s2.position.set(611,7.6,29.06);scene.add(s2);
  for(const [x,z,r] of[[608,48,3.5],[616,56,2.6]]){const m=new THREE.Mesh(new THREE.ConeGeometry(r,r*.8,14),M(0x9a8a68,1,0));m.position.set(x,r*.4,z);m.receiveShadow=m.castShadow=true;scene.add(m);}
  for(let i=0;i<4;i++)box(3,.12,1.6,vM.steel,600,.06+i*.13,62);
  line(505,32,505,70,.3,yLineM,-.01);line(610,32,610,70,.3,yLineM,-.01);});
const TEAM=(n,L)=>({n,job:null,out:false,veh:L.map(([g,x,z])=>{g.position.set(x,0,z);return {g,home:[x,z],moving:false};})});
const FTEAM=TEAM('소방대',FSD.bays.map(([x,z])=>[fireTruck(),x,z]));FTEAM.garage=true;const ETEAM=TEAM('공병대대',[[dumpTruck(),1261,97],[wheelLoader(),1275,97]]);
// 소방대 · 공병대대 앞 잔디 → 콘크리트 주기장 (소방차 · 공병 장비 대기선)
pave(1268,101,180,36,concMat(180,36),-.0156);
// 공병대대 앞 중장비: 덤프트럭 · 굴착기(포크레인) · 기중기(크레인 차)
function excavator(){const g=G(0,0),Y=M(0xe0a81c,.5,.25),K=M(0x22252a,.8,.2);
  for(const sd of[-1,1]){box(.7,.9,4.6,K,sd*1.25,.45,0,g);for(let i=0;i<5;i++){const w=cyl(.32,.32,.72,M(0x3a3d40,.7,.3),12);w.rotation.z=PI/2;w.position.set(sd*1.25,.42,-1.7+i*.85);g.add(w);}}
  const up=new THREE.Group();up.position.y=1.0;up.rotation.y=.5;g.add(up);box(2.6,1.1,3.4,Y,0,.65,-.5,up);box(2.4,.8,1.2,K,0,.6,-2.0,up);
  box(1.0,1.6,1.3,Y,-.75,1.95,.6,up);const ws=new THREE.Mesh(new THREE.PlaneGeometry(.85,1.1),vM.glass);ws.position.set(-.75,2.05,1.26);up.add(ws);
  const b1=box(.45,.6,4.4,Y,.45,2.6,2.4,up);b1.rotation.x=-.55;const b2=box(.38,.5,3.2,Y,.45,3.0,5.0,up);b2.rotation.x=.75;const bk=box(1.2,.9,.9,K,.45,1.35,5.9,up);bk.rotation.x=.4;
  const cy=cyl(.12,.12,2.6,vM.steel,8);cy.rotation.x=PI/2-.6;cy.position.set(.45,2.0,1.6);up.add(cy);
  const bc=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),vM.amber);bc.position.set(-.75,2.85,.6);up.add(bc);shade(g);return g;}
function mobileCrane(){const g=G(0,0),Y=M(0xe0a81c,.5,.25),K=M(0x26292d,.7,.3),W=M(0xd8d8d0,.5,.3);
  box(2.5,1.0,11,Y,0,1.25,0,g);box(2.5,1.9,1.9,Y,-.1,2.1,4.7,g);const ws=new THREE.Mesh(new THREE.PlaneGeometry(1.0,1.0),vM.glass);ws.position.set(-.6,2.4,5.66);g.add(ws);
  for(const z of[-4,-2.5,-1,2.5,4])for(const sd of[-1,1])vWheel(g,sd*1.15,z,.62,.5);
  for(const z of[-4.6,3.4])for(const sd of[-1,1]){box(1.6,.25,.3,K,sd*1.9,.75,z,g);box(.6,.1,.6,K,sd*2.6,.05,z,g);box(.18,.8,.18,K,sd*2.6,.4,z,g);}
  const tt=new THREE.Group();tt.position.set(0,1.75,-2.6);tt.rotation.y=.15;g.add(tt);box(2.3,1.3,3.4,Y,0,.65,0,tt);box(2.2,.9,1.1,K,0,.45,-1.8,tt);box(.9,1.4,1.3,Y,1.0,1.4,1.1,tt);
  const bm=new THREE.Group();bm.position.set(0,1.4,.4);bm.rotation.x=-.42;tt.add(bm);box(1.0,.9,9,W,0,0,4.5,bm);box(.8,.7,7,W,0,0,11.5,bm);box(.6,.55,5,W,0,0,17,bm);
  const hk=box(.5,.7,.5,K,0,-.6,19.4,bm);const rope=cyl(.03,.03,6,vM.steel,6);rope.position.set(0,-3,19.4);bm.add(rope);
  const bc=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),vM.amber);bc.position.set(-.1,3.15,4.7);g.add(bc);shade(g);return g;}
shiftBlk(683,55,()=>{const add=(m,x,z,ry=0)=>{m.position.set(x,0,z);m.rotation.y=ry;extBoxes.push([x-1.8,x+1.8,z-3.6,z+3.6]);return m;};
  add(dumpTruck(),606,45);add(dumpTruck(),615,45);add(excavator(),629,47,-.2);const cr=add(mobileCrane(),648,46,.06);extBoxes.push([645,651,40,52]);
  for(const [cx,cz,r] of[[662,56,3.4],[669,49,2.6]]){const m=new THREE.Mesh(new THREE.ConeGeometry(r,r*.8,14),M(0x9a8a68,1,0));m.position.set(cx,r*.4,cz);m.receiveShadow=m.castShadow=true;scene.add(m);}
  const s=textPlane('공병대대 중장비 주기장',9,1.1,'#3a4a2a','#f2c230');s.position.set(640,2.6,33.2);scene.add(s);for(const sx of[-4,4])box(.12,2.6,.12,steelM,640+sx,1.3,33.1);});
// 수송대대 본부 (유류 저장소 서쪽) + 주차장
bldg(922,-28,54,18,3,0,'제251수송비행대대 본부',0xd4ccbc);
{const cars=[0x2b2f36,0xd8d8d8,0x23324a,0x8a8a8a,0x4a5233];for(let i=0;i<6;i++){const g=new THREE.Group();g.position.set(902+i*6.5,0,-8);scene.add(g);box(1.8,.9,4.4,M(cars[i%5],.35,.5),0,.75,0,g);box(1.6,.7,2.2,M(0x1b232b,.1,.8),0,1.45,-.2,g);shadows(g);}
  for(let i=0;i<7;i++)line(899+i*6.5,-11,899+i*6.5,-5,.15,wLineM,-.01);}
// C-17 뒤쪽 진입 유도로 (계류장 북쪽): 귀환한 C-17이 뒤로 돌아 들어와 기수를 유도로 쪽으로 두고 주기
pave(800,47,224,26,concMat(224,26),-.0157);line(700,TWZ-28,700,58,.3,yLineM,-.009);line(716,42,866,42,.3,yLineM,-.009);
// 방공포병대대 본부 (패트리어트 포대 앞, 동쪽 콘크리트)
bldg(1121,26,60,22,3,-PI/2,'방공포병대대 본부 · 작전통제소',0xcfc8b6);
{box(.5,22,.5,steelM,1126,11,-12);for(const y of[14,18,21])box(2.6,.12,.12,steelM,1126,y,-12);const dsh=new THREE.Mesh(new THREE.SphereGeometry(1.4,16,10,0,PI*2,0,PI/2),M(0xe8e8e2,.5,.2));dsh.rotation.x=-PI/2;dsh.position.set(1121,11.8,40);scene.add(dsh);
  for(let i=0;i<3;i++){const t=armyTruck();t.position.set(1100,0,72+i*6);t.rotation.y=PI/2;extBoxes.push([1096,1104,70+i*6,74+i*6]);}
  const fp=cyl(.12,.16,12,steelM,8);fp.position.set(1112,6,-12);scene.add(fp);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(3.2,2.1),new THREE.MeshStandardMaterial({map:canvasTex(256,170,(g,W,Hh)=>{g.fillStyle='#fff';g.fillRect(0,0,W,Hh);g.save();g.translate(W/2,Hh/2);g.fillStyle='#cd2e3a';g.beginPath();g.arc(0,0,42,PI,0);g.fill();g.fillStyle='#0047a0';g.beginPath();g.arc(0,0,42,0,PI);g.fill();g.restore();g.fillStyle='#111';for(const [ax,ay] of[[40,35],[W-40,35],[40,Hh-35],[W-40,Hh-35]])g.fillRect(ax-14,ay-12,28,24);}),side:THREE.DoubleSide}));fl.position.set(1113.7,10.9,-12);scene.add(fl);}
// ---- C-5M 수퍼 갤럭시 (직접 만든 모델): 길이 75.3m · 날개폭 67.9m · 높이 19.8m — 고익 · 후퇴익(하반각) · T꼬리 · CF6 엔진 4발 · 바퀴 28개 · 미 공군 AMC 회색
// 기수는 +z. 동체는 단면(위 · 아래 높이 · 폭)을 앞뒤로 이어 붙인 매끈한 곡면, 날개 · 꼬리날개는 NACA 익형을 이어 붙여 만듦
const AF=(()=>{const n=14,t=u=>5*(.2969*Math.sqrt(u)-.126*u-.3516*u*u+.2843*u**3-.1036*u**4),P=[];for(let i=n;i>=0;i--){const u=(1-Math.cos(PI*i/n))/2;P.push([u,t(u)]);}for(let i=1;i<n;i++){const u=(1-Math.cos(PI*i/n))/2;P.push([u,-t(u)]);}return P;})();
function loftMesh(S,map,mat,uvf){const R=AF.length,pos=[],uv=[],idx=[];
  for(const s of S)for(const [u,v] of AF){const p=map(s,u,v);pos.push(...p);uv.push(...uvf(p));}
  for(let k=0;k<S.length-1;k++)for(let i=0;i<R;i++){const a=k*R+i,b=k*R+(i+1)%R,c=(k+1)*R+i,d=(k+1)*R+(i+1)%R;idx.push(a,c,b,b,c,d);}
  for(const k of[0,S.length-1]){const base=pos.length/3;let cx=0,cy=0,cz=0;for(let i=0;i<R;i++){cx+=pos[(k*R+i)*3];cy+=pos[(k*R+i)*3+1];cz+=pos[(k*R+i)*3+2];}pos.push(cx/R,cy/R,cz/R);uv.push(0,0);for(let i=0;i<R;i++)idx.push(base,k*R+i,k*R+(i+1)%R);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;return m;}
let C5MAT=null;const C5S=[];
function c5Galaxy(x,z,ry){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);
  if(!C5MAT){const pan=canvasTex(1024,512,(q,w,h)=>{q.fillStyle="#8a9096";q.fillRect(0,0,w,h);q.strokeStyle="rgba(38,42,46,.38)";q.lineWidth=1.3;
      for(let i=0;i<=w;i+=w/40){q.beginPath();q.moveTo(i,0);q.lineTo(i,h);q.stroke();}for(let j=0;j<=h;j+=h/8){q.beginPath();q.moveTo(0,j);q.lineTo(w,j);q.stroke();}
      q.fillStyle='rgba(34,38,42,.22)';for(let i=0;i<w;i+=w/40)for(let j=0;j<h;j+=6)q.fillRect(i+3,j,1.4,1.4);
      for(let i=0;i<14;i++){q.fillStyle=`rgba(${100+Math.random()*30|0},${106+Math.random()*30|0},${112+Math.random()*30|0},.25)`;q.fillRect(Math.random()*w,Math.random()*h,w/40*(1+Math.random()*3),h/8);}
      stain(q,w,h,22,'rgba(58,60,58,A)',.12);speck(q,w,h,5000,.05);});
    C5MAT={skin:M(0xffffff,.55,.32,{map:pan,side:THREE.DoubleSide}),dark:M(0x34383c,.6,.35),glass:M(0x0f1820,.06,.9,{envMapIntensity:1.4}),tire:M(0x0d0d0d,.92,0),hub:M(0x9aa0a4,.4,.6),
      inlet:M(0x15181b,.5,.6),lip:M(0xc8ccd0,.3,.8),hot:M(0x5a524a,.45,.75),strut:M(0xb9bec2,.35,.7),walk:M(0x4a4f54,.7,.2)};}
  const C=C5MAT,ZT=-37.6,ZN=37.7;
  // 동체 단면: [반폭, 바닥 높이, 지붕 높이] — 무릎 꿇는 착륙장치라 바닥이 낮음 · 뒤는 위로 솟는 꼬리 원뿔 · 앞은 둥근 기수(바이저)
  // 기수(z 27~): 평평한 지붕 → 조종석 앞유리에서 가파르게 꺾임(u .4~.58) → 그 아래 완만하고 길게 뾰족해짐. 바닥은 평평하다 앞에서 올라감. 평면도는 일찍부터 좁아져 끝이 뾰족
  const sec=zz=>{if(zz>=27){const u=Math.min(1,(zz-27)/(ZN-27)),cl=v=>Math.max(0,Math.min(1,v)),sm=v=>v*v*(3-2*v);
      const yc=5.6,el=v=>Math.sqrt(Math.max(0,1-v*v)),yt=u<.45?10.25-.2*sm(cl(u/.45)):u<.6?10.05-1.15*((u-.45)/.15):yc+(8.9-yc)*el((u-.6)/.4);   // 사진 기준: 평평한 지붕 → 가파른 조종석 앞유리 → 둥글게 내려오는 뭉툭한 바이저 기수
      return [3.55*Math.pow(Math.max(0,1-Math.pow(cl((u-.15)/.85),2.4)),.5),yc-(yc-2.05)*Math.pow(Math.max(0,1-Math.pow(cl((u-.25)/.75),2.2)),.5),yt];}   // 실제 C-5 기수: 바닥은 거의 평평하다가 끝에서 둥글게 올라가고, 윗선은 조종석 창 뒤에서 완만히 → 창 앞에서 둥글게 내려와 뭉툭한 기수 끝이 동체 가운데보다 약간 낮음
    if(zz>=-14)return [3.55,2.05,10.25];const t=(-14-zz)/(-14-ZT);return [3.55*(1-.82*Math.pow(t,1.15)),2.05+6.6*Math.pow(t,1.25),10.25-.9*t];};
  const E=2/2.4,NS=110,NR=40,pos=[],uv=[],idx=[];
  for(let i=0;i<=NS;i++){const s=i/NS,zz=ZT+(ZN-ZT)*(.5-.5*Math.cos(PI*s)),[a,yb,yt]=sec(zz),yc=(yb+yt)/2,hh=(yt-yb)/2,E1=zz<27?E:2/(2.4-.5*Math.min(1,(zz-27)/(ZN-27)));   // 기수 끝으로 갈수록 둥근 단면
    for(let j=0;j<=NR;j++){const th=j/NR*PI*2,c=Math.cos(th),sn=Math.sin(th);pos.push(a*Math.sign(c)*Math.pow(Math.abs(c),E1),yc+hh*Math.sign(sn)*Math.pow(Math.abs(sn),E1),zz);uv.push((zz-ZT)/9,j/NR*3);}}
  for(let i=0;i<NS;i++)for(let j=0;j<NR;j++){const p=i*(NR+1)+j,q=p+NR+1;idx.push(p,p+1,q,q,p+1,q+1);}
  const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));fg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));fg.setIndex(idx);fg.computeVertexNormals();
  const fus=new THREE.Mesh(fg,C.skin);fus.castShadow=fus.receiveShadow=true;g.add(fus);
  const tc=new THREE.Mesh(new THREE.SphereGeometry(.68,12,8),C.skin);tc.scale.set(1,.55,1.4);tc.position.set(0,9,ZT);g.add(tc);
  const surf=(zz,y,sd)=>{const [a,yb,yt]=sec(zz),yc=(yb+yt)/2,hh=(yt-yb)/2,sv=Math.min(.999,Math.pow(Math.abs(y-yc)/hh,1/E)),cv=Math.sqrt(1-sv*sv);return sd*a*Math.pow(cv,E);};
  const decalM=(tex)=>new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  // 조종석 창 (기수 위 경사면) · 옆창 · 바이저 이음선
  {const z0=33.0,[a,yb,yt]=sec(z0),yc=(yb+yt)/2,hh=(yt-yb)/2,dt=(sec(z0+.2)[2]-sec(z0-.2)[2])/.4,da=(sec(z0+.2)[0]-sec(z0-.2)[0])/.4;
    for(const deg of[58,69,80,91,102,113,124]){const th=deg*PI/180,c=Math.cos(th),sn=Math.sin(th),px=a*Math.sign(c)*Math.pow(Math.abs(c),E),py=yc+hh*Math.pow(sn,E),n=new THREE.Vector3(px/(a*a+.01),(py-yc)/(hh*hh+.01),-dt*sn/(hh+.01)-da*Math.abs(c)/(a+.01)).normalize();
      const wp=new THREE.Mesh(new THREE.PlaneGeometry(.78,.62),C.glass);wp.position.set(px+n.x*.04,py+n.y*.04,z0+n.z*.04);wp.lookAt(wp.position.x+n.x,wp.position.y+n.y,wp.position.z+n.z);g.add(wp);}
    for(const sd of[-1,1])for(const zz of[31.4,30.3]){const y=8.6,px=surf(zz,y,sd);const wp=new THREE.Mesh(new THREE.PlaneGeometry(.7,.5),C.glass);wp.position.set(px+sd*.05,y,zz);wp.rotation.y=sd*PI/2;g.add(wp);}
    const ring=[];for(let j=0;j<=48;j++){const th=j/48*PI*2,[a2,yb2,yt2]=sec(27.4),c=Math.cos(th),sn=Math.sin(th);ring.push(new THREE.Vector3(a2*1.003*Math.sign(c)*Math.pow(Math.abs(c),E),(yb2+yt2)/2+(yt2-yb2)/2*1.003*Math.sign(sn)*Math.pow(Math.abs(sn),E),27.4));}
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(ring),new THREE.LineBasicMaterial({color:0x2a2e32})));
    // 조종석 위 공중급유 리셉터클(UARRSI) + 흰 유도선 · 기수 아래 앞바퀴실 문 · 기수 끝 피토관
    {const zz=29.2,yt=sec(zz)[2];box(1.1,.07,1.5,C.dark,0,yt+.02,zz,g);for(const sx of[-.35,.35])box(.07,.05,3.4,M(0xe8e8e8,.6,0),sx,yt+.03,zz-2.6,g);
      for(const sd of[-1,1]){const d=box(.06,.9,3.6,C.dark,sd*1.05,sec(27.6)[1]+.2,27.6,g);}
      for(const sd of[-1,1]){const pt=cyl(.04,.04,1.1,C.strut,6);pt.rotation.x=PI/2;pt.position.set(sd*.9,sec(36)[1]+.9,36.2);g.add(pt);}}}
  // 위층(병력 수송칸) 작은 창 · 앞 출입문 · 글씨 · 국적 표지
  for(const sd of[-1,1]){for(let i=0;i<7;i++){const zz=-4-i*2.1,y=8.4,px=surf(zz,y,sd);const wp=new THREE.Mesh(new THREE.CircleGeometry(.2,12),C.glass);wp.position.set(px+sd*.03,y,zz);wp.rotation.y=sd*PI/2;g.add(wp);}
    {const zz=22.5,px=surf(zz,4.3,sd);const dr=box(.06,2.1,1.1,C.dark,px,4.1,zz,g);}
    const tx=canvasTex(1024,128,(q,w,h)=>{q.clearRect(0,0,w,h);q.fillStyle='rgba(50,54,58,.9)';q.font='bold 92px sans-serif';q.textAlign='center';q.fillText('AIR MOBILITY WING',w/2,96);});
    const tp=new THREE.Mesh(new THREE.PlaneGeometry(12,1.5),decalM(tx));tp.position.set(sd*(surf(15,7.6,1)+.05),7.6,15);tp.rotation.y=sd*PI/2;g.add(tp);
    const st=new THREE.Mesh(new THREE.PlaneGeometry(3.0,1.3),insTex('uslow'));st.position.set(sd*(surf(-19,7.2,1)+.06),7.2,-19);st.rotation.y=sd*PI/2;g.add(st);}
  // 날개 (고익 · 후퇴각 28° · 하반각 5.5°) + 플랩 트랙 페어링 + 날개 끝 항법등
  const wS=[{x:2.6,y:9.95,z:6.8,c:13.2,t:1.5},{x:12,y:9.05,z:1.8,c:9.8,t:1.05},{x:33.95,y:6.93,z:-9.9,c:4.5,t:.45}];
  for(const sd of[-1,1]){g.add(loftMesh(wS,(s,u,v)=>[sd*s.x,s.y+v*s.t,s.z-u*s.c],C.skin,p=>[p[0]/9,p[2]/9]));
    for(const fx of[7,13,18,24,29]){const zL=6.8-.532*(fx-2.6),yw=9.95-(fx-2.6)*.0963,ch=fx<12?13.2-(fx-2.6)*.36:9.8-(fx-12)*.24;const f=new THREE.Mesh(new THREE.SphereGeometry(.28,8,6),C.skin);f.scale.set(1,1,7);f.position.set(sd*fx,yw-.45,zL-ch*.82);g.add(f);}
    const nl=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),glow(sd<0?0x37ff6a:0xff3030,3));nl.position.set(sd*33.95,6.95,-10.6);g.add(nl);
    // 엔진 (CF6-80C2 · 파일런)
    for(const ex of[11.6,21.6]){const zL=6.8-.532*(ex-2.6),yw=9.95-(ex-2.6)*.0963,ny=yw-2.75,nz=zL+1.0;
      const prof=[[.6,-4.4],[1.0,-3.9],[1.1,-3.5],[1.22,-2.4],[1.42,0],[1.5,2.0],[1.47,3.4],[1.36,3.75],[1.22,3.6],[1.2,3.2]].map(([r,y])=>new THREE.Vector2(r,y));
      const lg=new THREE.LatheGeometry(prof,28);lg.rotateX(PI/2);const nac=new THREE.Mesh(lg,C.skin);nac.position.set(sd*ex,ny,nz);nac.castShadow=true;g.add(nac);
      const lip=new THREE.Mesh(new THREE.TorusGeometry(1.36,.09,8,28),C.lip);lip.position.set(sd*ex,ny,nz+3.72);g.add(lip);
      const fan=new THREE.Mesh(new THREE.CircleGeometry(1.2,28),C.inlet);fan.position.set(sd*ex,ny,nz+3.1);g.add(fan);
      const sp=new THREE.Mesh(new THREE.ConeGeometry(.36,.8,16),C.lip);sp.rotation.x=PI/2;sp.position.set(sd*ex,ny,nz+3.45);g.add(sp);
      const cc=new THREE.Mesh(new THREE.ConeGeometry(.55,1.8,16),C.hot);cc.rotation.x=-PI/2;cc.position.set(sd*ex,ny,nz-5.0);g.add(cc);
      const py=box(.36,yw-.45-(ny+1.4),7,C.skin,sd*ex,(yw-.45+ny+1.4)/2,nz-.6,g);py.castShadow=true;}}
  // 꼬리날개 (T꼬리): 수직 꼬리날개 + 꼭대기 수평 꼬리날개 + 총알형 페어링
  g.add(loftMesh([{y:9.4,z:-21,c:13.5,t:1.25},{y:19.25,z:-29.6,c:7.6,t:.75}],(s,u,v)=>[v*s.t,s.y,s.z-u*s.c],C.skin,p=>[p[2]/9,p[1]/9]));
  for(const sd of[-1,1])g.add(loftMesh([{x:0,y:19.3,z:-29.2,c:7.4,t:.7},{x:10.5,y:19.05,z:-33.9,c:3.0,t:.3}],(s,u,v)=>[sd*s.x,s.y+v*s.t,s.z-u*s.c],C.skin,p=>[p[0]/9,p[2]/9]));
  {const bf=new THREE.Mesh(new THREE.SphereGeometry(1,16,10),C.skin);bf.scale.set(.7,.7,4.6);bf.position.set(0,19.35,-31.6);g.add(bf);
    const tt=canvasTex(512,256,(q,w,h)=>{q.clearRect(0,0,w,h);q.fillStyle='rgba(48,52,56,.9)';q.font='bold 120px sans-serif';q.textAlign='center';q.fillText('AMC',w/2,120);q.font='bold 64px sans-serif';q.fillText('AF 86-0021',w/2,214);});
    for(const sd of[-1,1]){const tp=new THREE.Mesh(new THREE.PlaneGeometry(4.6,2.3),decalM(tt));tp.position.set(sd*.62,14.2,-27.8);tp.rotation.y=sd*PI/2;tp.rotation.z=0;g.add(tp);}
    const bcn=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),glow(0xff2a1a,4));bcn.position.set(0,10.45,6);g.add(bcn);const bc2=bcn.clone();bc2.position.set(0,1.95,-4);g.add(bc2);}
  // 착륙장치: 동체 옆 주바퀴 페어링(스폰슨) 2개 · 6륜 보기 4조(24륜) + 앞바퀴 4륜 = 28륜
  for(const sd of[-1,1]){const sp=new THREE.Mesh(new THREE.SphereGeometry(1,20,12),C.skin);sp.scale.set(1.25,1.35,10.5);sp.position.set(sd*3.1,2.95,-.4);sp.castShadow=true;g.add(sp);
    for(const bz of[-4.6,3.6]){box(.5,1.6,.5,C.strut,sd*2.7,1.55,bz,g);box(.35,.35,3.4,C.strut,sd*2.7,.66,bz,g);
      for(const dz of[-1.3,0,1.3])for(const wx of[2.15,3.25]){const t=cyl(.62,.62,.46,C.tire,18);t.rotation.z=PI/2;t.position.set(sd*wx,.62,bz+dz);t.castShadow=true;g.add(t);const hb=cyl(.3,.3,.48,C.hub,12);hb.rotation.z=PI/2;hb.position.copy(t.position);g.add(hb);}}}
  box(.32,1.9,.32,C.strut,0,1.45,27.6,g);box(2.6,.3,.3,C.strut,0,.56,27.6,g);for(const wx of[-1.05,-.35,.35,1.05]){const t=cyl(.55,.55,.4,C.tire,16);t.rotation.z=PI/2;t.position.set(wx,.55,27.6);t.castShadow=true;g.add(t);}
  {const cm=M(0xe3b21f,.7,0);for(const [cx,cz] of[[0,28.4],[0,26.8],[2.7,-1.1],[-2.7,-1.1],[2.7,8.6],[-2.7,8.6]])box(cx?1.4:2.8,.3,.35,cm,cx,.15,cz,g);}
  // 땅바닥 그림자 · 충돌 영역 (동체 · 주바퀴)
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(10,76),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.22,depthWrite:false}));sh.rotation.x=-PI/2;sh.position.y=.03;g.add(sh);
  g.userData.gearM=g.children.filter(q=>q.material===C.tire||q.material===C.hub||q.material===C.strut);   // 이륙 후 바퀴 · 다리 숨김
  const c=Math.abs(Math.cos(ry))>.5;extBoxes.push(c?[x-4.4,x+4.4,z-36,z+36]:[x-36,x+36,z-4.4,z+4.4]);C5S.push(g);return g;}
// ---- 이동: 순환 경로 · 정차 · 항공기와 사람에게 양보
function addVeh(g,W,o={}){const P=mkPath(W);const v={g,P,s:0,v:0,o:{},stops:(o.stops||[]).map(([i,d])=>({s:P.ws[i],d,done:false})),wait:o.wait||0,len:o.len||6,w:o.w||2.4,trailers:o.trailers||[],hdg:0};
  if(o.s0)v.s=P.ws[o.s0];VEH.push(v);return v;}
function updVehicles(dt){for(const v of VEH){const P=v.P,L=P[P.length-1][4],p=v.g.position;
    if(v.wait>0){v.wait-=dt;v.v=Math.max(0,v.v-4*dt);}
    else{let vt=pathAt(P,v.s,v.o)[3];
      for(const st of v.stops){let ds=st.s-v.s;if(ds<-1)ds+=L;if(ds<20&&!st.done)vt=Math.min(vt,Math.max(.5,Math.sqrt(2*1.4*Math.max(0,ds))));if(ds<.4&&!st.done){st.done=true;v.wait=st.d;}if(ds>25)st.done=false;}
      const hx=Math.sin(v.hdg),hz=Math.cos(v.hdg);
      for(const a of ACT){if(a.alt>6)continue;const dx=a.x-p.x,dz=a.z-p.z,d=Math.hypot(dx,dz);if(d<40||(d<110&&dx*hx+dz*hz>0&&Math.abs(dx*hz-dz*hx)<25))vt=0;}
      for(const u of VEH){if(u===v)continue;const q=u.g.position,dx=q.x-p.x,dz=q.z-p.z,al=dx*hx+dz*hz,cr=Math.abs(dx*hz-dz*hx);if(al>0&&al<v.len+12&&cr<3.6)vt=Math.min(vt,Math.max(0,(al-(v.len+u.len)/2-3)*.6));}
      if(!towerMode){const dx=camera.position.x-p.x,dz=camera.position.z-p.z,al=dx*hx+dz*hz;if(Math.hypot(dx,dz)<v.len/2+3||(al>0&&al<v.len/2+7&&Math.abs(dx*hz-dz*hx)<2.2))vt=0;}
      v.v+=Math.max(-3.5*dt,Math.min(1.6*dt,vt-v.v));if(v.v<0)v.v=0;v.s=(v.s+v.v*dt)%L;}
    const q=pathAt(P,v.s,v.o),a=pathAt(P,(v.s+2)%L,{}),b=pathAt(P,(v.s-2+L)%L,{});v.hdg=Math.atan2(a[0]-b[0],a[1]-b[1]);p.set(q[0],0,q[1]);v.g.rotation.y=v.hdg;
    for(const T of v.trailers){const s0=(v.s-T.off+L*4)%L,c=pathAt(P,s0,{}),ta=pathAt(P,(s0+1.5)%L,{}),tb=pathAt(P,(s0-1.5+L)%L,{});T.g.position.set(c[0],0,c[1]);T.g.rotation.y=Math.atan2(ta[0]-tb[0],ta[1]-tb[1]);}}}
// ---- 사람
const pM={skin:M(0xc99a7a,.7,0),boot:M(0x1b1b19,.8,0),olive:M(0x4c5236,.88,0),cover:M(0x2c3529,.9,0),flight:M(0x55543c,.88,0),navy:M(0x283241,.85,0),
  vest:new THREE.MeshStandardMaterial({color:0xc8e43a,emissive:0x273000,roughness:.6}),orange:new THREE.MeshStandardMaterial({color:0xff7a1a,emissive:0x3a1400,roughness:.6}),helm:M(0x3b4128,.6,.2),cap:M(0x2f3a2a,.85,0),whiteH:M(0xe8e8e4,.6,0),gsuit:M(0x8a8458,.85,0)};
const PG={thigh:new THREE.CylinderGeometry(.08,.066,.44,8),shin:new THREE.CylinderGeometry(.062,.048,.44,8),knee:new THREE.SphereGeometry(.066,8,6),boot:new THREE.BoxGeometry(.12,.11,.29),
  hips:new THREE.BoxGeometry(.34,.18,.22),waist:new THREE.BoxGeometry(.32,.2,.2),chest:new THREE.BoxGeometry(.42,.3,.25),shoulder:new THREE.SphereGeometry(.078,8,6),
  uarm:new THREE.CylinderGeometry(.056,.048,.3,8),farm:new THREE.CylinderGeometry(.047,.038,.27,8),elbow:new THREE.SphereGeometry(.05,8,6),hand:new THREE.BoxGeometry(.07,.11,.045),neck:new THREE.CylinderGeometry(.05,.056,.1,8),
  head:new THREE.SphereGeometry(.104,14,12),nose:new THREE.BoxGeometry(.026,.045,.035),earS:new THREE.SphereGeometry(.024,6,5),helm:new THREE.SphereGeometry(.13,14,8,0,PI*2,0,PI/2),
  cap:new THREE.CylinderGeometry(.108,.112,.07,14),brim:new THREE.BoxGeometry(.18,.016,.09),vest:new THREE.BoxGeometry(.445,.46,.27),belt:new THREE.BoxGeometry(.335,.05,.215),
  ear:new THREE.SphereGeometry(.05,8,6),band:new THREE.TorusGeometry(.12,.012,4,12,PI),gs:new THREE.BoxGeometry(.36,.26,.24),wand:new THREE.CylinderGeometry(.028,.028,.46,6),
  rStock:new THREE.BoxGeometry(.05,.1,.25),rBody:new THREE.BoxGeometry(.06,.09,.42),rBar:new THREE.CylinderGeometry(.012,.012,.36,6),rMag:new THREE.BoxGeometry(.035,.17,.07),hair:new THREE.SphereGeometry(.108,12,8,0,PI*2,0,PI/2.2)};
const hairM=M(0x1a1612,.9,0),rifleM=M(0x1f2022,.6,.4),beltM=M(0x2a2a24,.7,.2);
function limb(par,x,y,g1,g2,mat,l1,l2,endG,endM,endP,jG){const A=new THREE.Group();A.position.set(x,y,0);par.add(A);const u=new THREE.Mesh(g1,mat);u.position.y=-l1/2;A.add(u);
  const B=new THREE.Group();B.position.y=-l1;A.add(B);if(jG){const j=new THREE.Mesh(jG,mat);B.add(j);}const l=new THREE.Mesh(g2,mat);l.position.y=-l2/2;B.add(l);const e=new THREE.Mesh(endG,endM);e.position.set(endP[0],-l2+endP[1],endP[2]);B.add(e);return {a:A,b:B,end:e};}
function mkPerson(x,z,ry,o={}){const g=G(x,z,ry),U=o.uni||pM.olive;
  const legs=[-1,1].map(sd=>limb(g,sd*.095,.93,PG.thigh,PG.shin,U,.44,.44,PG.boot,pM.boot,[0,-.03,.05],PG.knee));
  const T=new THREE.Group();T.position.y=.93;g.add(T);const add=(geo,m,x,y,z)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);T.add(q);return q;};
  add(PG.hips,U,0,.05,0);add(PG.waist,U,0,.2,0);add(PG.chest,U,0,.4,0);add(PG.belt,beltM,0,.13,0);
  if(o.vest)add(PG.vest,o.vest,0,.32,0);if(o.gsuit){const q=new THREE.Mesh(PG.gs,pM.gsuit);q.position.y=.78;g.add(q);}
  for(const sd of[-1,1])add(PG.shoulder,U,sd*.22,.51,0);add(PG.neck,pM.skin,0,.6,0);
  const H=new THREE.Group();H.position.y=.72;T.add(H);H.add(new THREE.Mesh(PG.head,pM.skin));H.children[0].scale.set(.92,1.08,1);
  const ns=new THREE.Mesh(PG.nose,pM.skin);ns.position.set(0,-.01,.1);H.add(ns);for(const sd of[-1,1]){const e=new THREE.Mesh(PG.earS,pM.skin);e.position.set(sd*.098,0,0);H.add(e);}
  if(o.helm){const h=new THREE.Mesh(PG.helm,o.helm);h.position.y=.02;H.add(h);}
  else{const hr=new THREE.Mesh(PG.hair,hairM);hr.position.y=.012;H.add(hr);if(!o.bare){const c=new THREE.Mesh(PG.cap,o.capM||pM.cap);c.position.y=.075;H.add(c);const b=new THREE.Mesh(PG.brim,o.capM||pM.cap);b.position.set(0,.05,.1);H.add(b);}}
  if(o.ear){for(const sd of[-1,1]){const e=new THREE.Mesh(PG.ear,pM.orange);e.position.set(sd*.105,0,0);e.scale.set(.6,1,1);H.add(e);}const bd=new THREE.Mesh(PG.band,pM.orange);bd.position.y=.02;bd.rotation.y=PI/2;H.add(bd);}
  const arms=[-1,1].map(sd=>{const L=limb(T,sd*.235,.5,PG.uarm,PG.farm,U,.3,.27,PG.hand,pM.skin,[0,-.06,0],PG.elbow);if(o.wands){const w=new THREE.Mesh(PG.wand,pM.orange);w.position.set(0,-.24,.0);L.end.add(w);}return L;});
  if(o.rifle){const R=new THREE.Group();R.position.set(.06,.32,.2);R.rotation.set(-.15,0,.9);T.add(R);[[PG.rBody,0,0,0],[PG.rStock,0,-.02,-.3],[PG.rMag,0,-.1,.06]].forEach(([q,x,y,z])=>{const m=new THREE.Mesh(q,rifleM);m.position.set(x,y,z);R.add(m);});const br=new THREE.Mesh(PG.rBar,rifleM);br.rotation.x=PI/2;br.position.z=.38;R.add(br);}
  g.traverse(q=>{if(q.isMesh)q.castShadow=true;});const P={g,T,H,legs,arms,ph:Math.random()*10,mode:o.mode||'idle',s:0,v:0,o:{},...o.beh};if(o.rifle&&P.mode==='idle')P.mode='guard';PPL.push(P);return P;}
function walker(P,W,speed=1.35,stops=[]){P.path=mkPath(W);P.speed=speed;P.stops=stops.map(([i,d])=>({s:P.path.ws[i],d,done:false}));P.wait=0;P.mode='walk';return P;}
function pose(P,hl,kl,hr,kr,sl,el,sr,er,lean=0,slz=0,srz=0){const L=P.legs,A=P.arms;L[0].a.rotation.set(hl,0,0);L[0].b.rotation.set(kl,0,0);L[1].a.rotation.set(hr,0,0);L[1].b.rotation.set(kr,0,0);
  A[0].a.rotation.set(sl,0,slz);A[0].b.rotation.set(el,0,0);A[1].a.rotation.set(sr,0,srz);A[1].b.rotation.set(er,0,0);P.T.rotation.x=lean;}
function updPeople(dt){const cx=camera.position.x,cz=camera.position.z,far=towerMode?1e9:220;for(const P of PPL){const g=P.g;
    {const dx=Math.abs(g.position.x-cx),dz=Math.abs(g.position.z-cz),v=dx<far&&dz<far,sh=dx<90&&dz<90;if(P._cv!==v){P._cv=v;for(const c of g.children)c.visible=v;}if(P._sh!==sh){P._sh=sh;g.traverse(q=>{if(q.isMesh)q.castShadow=sh;});}if(!v&&!P.path&&!P.att&&!P.run)continue;}
    if(!P.path&&!P.att&&!P.run&&(Math.abs(g.position.x-cx)>220||Math.abs(g.position.z-cz)>220)){continue;}   // 멀리 있는 정지 인원은 애니메이션 생략
    P.ph+=dt;let walk=0,spd=1.35;
    if(P.path){const L=P.path[P.path.length-1][4],p=g.position;let vt=P.speed;spd=P.speed;
      if(P.wait>0){P.wait-=dt;vt=0;}else for(const st of P.stops||[]){let ds=st.s-P.s;if(ds<-1)ds+=L;if(ds<.3&&!st.done){st.done=true;P.wait=st.d;}if(ds>3)st.done=false;}
      if(!P.run){for(const a of ACT){if(a.alt<6&&Math.hypot(a.x-p.x,a.z-p.z)<45)vt=0;}for(const v of VEH){if(Math.hypot(v.g.position.x-p.x,v.g.position.z-p.z)<v.len/2+2.5)vt=0;}if(!towerMode&&Math.hypot(cx-p.x,cz-p.z)<1.3)vt=0;}
      P.v+=(vt-P.v)*Math.min(1,dt*4);if(P.once){P.s=Math.min(L,P.s+P.v*dt);if(P.s>=L-.05&&P.onEnd){const f=P.onEnd;P.onEnd=null;f(P);}}else P.s=(P.s+P.v*dt)%L;
      if(P.path){const L=P.path[P.path.length-1][4];const q=pathAt(P.path,P.once?Math.min(P.s,L-1e-3):P.s,P.o),a=pathAt(P.path,P.once?Math.min(P.s+.8,L-1e-3):(P.s+.8)%L,{}),b=pathAt(P.path,P.once?Math.max(0,P.s-.8):(P.s-.8+L)%L,{});
      p.set(q[0],q[2]||0,q[1]);if(Math.hypot(a[0]-b[0],a[1]-b[1])>.05)g.rotation.y=Math.atan2(a[0]-b[0],a[1]-b[1]);walk=P.v/1.35;}}
    if(P.att){const v=P.att.v,vg=v.g;g.position.copy(vg.localToWorld(_pv.set(P.att.x,P.att.y||0,P.att.z)));g.rotation.y=vg.rotation.y+(P.att.ry||0);walk=P.att.ride?0:Math.min(1.2,v.v/1.35);}
    let mode=P.mode;if(P.marshalIf)mode=P.marshalIf()?'marshal':'idle';if(P.path||P.att)mode=walk>.05?(spd>2.5?'run':'walk'):(P.att&&!P.att.ride?'work':P.att&&P.att.ride?'sit':(P.restMode||'idle'));
    g.position.y=(P.path?g.position.y:(P.lift||0));
    const t=P.ph,w=Math.min(1.2,walk);
    if(mode==='walk'||mode==='run'){const run=mode==='run',f=run?9.5:(P.march?6.8:6.2),s1=Math.sin(t*f),c1=Math.cos(t*f),A=run?.8:(P.march?.55:.45);
      const kn=x=>Math.max(0,x)*(run?1.5:.85)+.08;pose(P,-A*s1*w,kn(c1)*w,A*s1*w,kn(-c1)*w,(run?.9:P.march?.75:.42)*s1*w,-(run?1.3:.3)-.15*Math.max(0,s1),-(run?.9:P.march?.75:.42)*s1*w,-(run?1.3:.3)-.15*Math.max(0,-s1),run?.28:.04);
      g.position.y+=Math.abs(Math.sin(t*f))*(run?.07:.025)*w;}
    else if(mode==='work'){pose(P,-.05,.1,.05,.1,-1.0+.25*Math.sin(t*2.6),-.6+.3*Math.sin(t*3.1),-.75+.3*Math.sin(t*2.6+1.7),-.7,.18);}
    else if(mode==='kneel'){g.position.y=(P.lift||0)-.42;pose(P,-1.5,1.5,-.05,1.65,-.9+.25*Math.sin(t*2.2),-.8,-.7+.3*Math.sin(t*2.2+1.4),-.9,.25);}
    else if(mode==='marshal'){const k=.5+.5*Math.sin(t*3.2);pose(P,0,.05,0,.05,0,-(.3+k*.9),0,-(.3+k*.9),0,-2.7,2.7);}
    else if(mode==='sit'){g.position.y=(P.lift||0)-.42;pose(P,-1.5,1.5,-1.5,1.5,-.7,-.6,-.7,-.6,-.05);}
    else if(mode==='guard'){pose(P,0,.04,0,.04,-.35,-1.3,-.55,-1.1,0,.15,-.35);}
    else if(mode==='talk'){pose(P,0,.04,.08,.1,.05,-.2,-.35-.35*Math.max(0,Math.sin(t*2.1)),-.9-.3*Math.sin(t*3),0);P.H.rotation.y=.15*Math.sin(t*.7);}
    else if(mode==='climb'){const s1=Math.sin(t*5);pose(P,-.9-.4*s1,1.2,-.9+.4*s1,1.2,-2.4+.4*s1,-.4,-2.4-.4*s1,-.4,.2);}
    else{const b=Math.sin(t*1.3);pose(P,0,.03,0,.03,.04*b,-.12,-.04*b,-.12,.01*b);P.H.rotation.y=.25*Math.sin(t*.31+P.ph*.01);}}}
// 유류 저장소 앞 급유차 주차장 (사령관 배치도): 가로 주차 20칸 = 4줄 × 5대. 1 · 3번째 줄은 동쪽, 2 · 4번째 줄은 서쪽을 봄 → 1·2줄, 3·4줄이 마주 보고 그 사이가 출입 통로
// 차량 사이마다 콘크리트 칸막이. 비행 뒤 급유하러 가는 급유차는 모두 여기서 나가고, 일을 마치면 제 칸으로 돌아옴
const FLOT=[],lotFree=L=>{L.busy=false;L.g.visible=true;},lotTake=()=>{const f=FLOT.filter(l=>!l.busy);if(!f.length)return null;const L=f[(Math.random()*f.length)|0];L.busy=true;L.g.visible=false;return L;};
shiftBlk(0,0,()=>{const X0=956,X1=1094,Z0=-6,Z1=56;pave((X0+X1)/2,(Z0+Z1)/2,X1-X0,Z1-Z0,concMat(X1-X0,Z1-Z0),-.0158);
  const ROWS=[-.4,8,16.4,24.8,33.2],dvM=M(0xc9c4b6,.9,0);
  [[998,1],[1018.3,-1],[1033.9,1],[1053.7,-1]].forEach(([cx,dir],ci)=>{const lane=ci<2?1008.1:1043.8,mx=cx-dir*.6;
    for(const z of ROWS){const ft=fuelTruck();ft.position.set(cx,0,z);ft.rotation.y=dir*PI/2;FLOT.push({g:ft,x:cx,z,lane,busy:false});extBoxes.push([cx-4.6,cx+4.6,z-1.4,z+1.4]);}
    {const bw=[991.5,1026.2,1026.2,1060.9][ci],fx=cx+dir*4.2;for(let r=1;r<=ROWS.length;r++){const z=ROWS[0]-4.2+r*8.4;box(Math.abs(fx-bw),3.6,.3,dvM,(fx+bw)/2,1.8,z);extBoxes.push([Math.min(fx,bw),Math.max(fx,bw),z-.3,z+.3]);}}
    line(cx+dir*3.9,ROWS[0]-4.2,cx+dir*3.9,ROWS[4]+4.2,.2,wLineM,-.007);});
  for(const lx of[1008.1,1043.8])line(lx,-5,lx,56,.3,yLineM,-.007);
  {const W=M(0xc9c4b6,.9,0);box(69.4,3.6,.3,W,1026.2,1.8,-4.6);for(const x of[991.5,1026.2,1060.9]){box(.3,3.6,42,W,x,1.8,16.4);extBoxes.push([x-.3,x+.3,-4.6,37.4]);}}   // 트럭보다 높은 칸막이 담 (북쪽 · 뒤쪽 · 칸 사이)
  const t=canvasTex(512,96,(g,W,H)=>{g.fillStyle='#1f3a24';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='bold 46px sans-serif';g.textAlign='center';g.fillText('급유차 주차장 · 화기 엄금',W/2,64);});
  const s=new THREE.Mesh(new THREE.PlaneGeometry(7,1.3),new THREE.MeshBasicMaterial({map:t}));s.position.set(1025,2.3,57.5);scene.add(s);box(.12,1.6,.12,steelM,1021.8,.8,57.6);box(.12,1.6,.12,steelM,1028.2,.8,57.6);
  for(const x of[960,1090])box(.35,9,.35,steelM,x,4.5,58);});   // 2026-12-10: 급유차 주차장을 유류 저장소 가운데(x 1025)에 맞춤
// ---- 공군 기지: 차량 배치

{const lv=loaderVeh(),t1=bombTrailer(),t2=bombTrailer();
  const v=addVeh(lv,[[440,72,0,4],[312,72,0,4],[300,58,0,3],[300,-20,0,4],[262,-120,0,4],[150,-190,0,4],[66,-150,0,4],[60,40,0,4],[72,72,0,3],[440,72,0,4.5]],
    {stops:[[3,40],[5,40],[7,30],[0,20]],len:4,w:1.6,trailers:[{g:t1,off:4.3},{g:t2,off:7.8}]});
  mkPerson(0,0,0,{uni:pM.cover,vest:pM.vest,ear:true,beh:{att:{v,x:0,y:.55,z:-.9,ride:true}}});
  [[1.6,-1.2],[-1.6,-3.2],[1.7,-6.2]].forEach(([x,z])=>mkPerson(0,0,0,{uni:pM.cover,vest:pM.vest,ear:true,beh:{att:{v,x,z}}}));}
{const cv=crewVan();const v=addVeh(cv,[[640,45,0,8],[540,58,0,9],[440,95,0,6],[430,128,0,5],[330,131,0,3],[240,128,0,5],[225,100,0,5],[235,70,0,6],[400,63,0,9],[540,60,0,9],[640,45,0,5]],{stops:[[4,22],[0,25]],len:5.2,w:2.1,s0:2});
  mkPerson(0,0,0,{uni:pM.navy,beh:{att:{v,x:.5,y:.15,z:1.6,ride:true}}});}

{const fm=followMe();const v=addVeh(fm,[[-1200,146,0,11],[1200,146,0,11],[1212,152,0,5],[1200,156,0,6],[-1200,156,0,11],[-1212,150,0,5],[-1200,146,0,6]],{len:5,w:2});
  v.beacon=fm;mkPerson(0,0,0,{uni:pM.cover,beh:{att:{v,x:.45,y:.3,z:.5,ride:true}}});}
// ---- 공군 기지: 정비사 · 조종사 · 유도요원 · 경계병
[[-930,92],[-600,92],[-540,112]].forEach(([x,z],i)=>mkPerson(x,z,i*1.3,{uni:pM.cover,vest:pM.vest,ear:true,mode:i===1?'work':'idle'}));
mkPerson(431,113,-PI/2,{uni:pM.flight,gsuit:true,capM:pM.cap,mode:'talk'});mkPerson(433.2,113.3,PI/2,{uni:pM.flight,gsuit:true,mode:'talk'});
[[475,110],[475,110],[600,110],[600,110]].forEach(([x,z],i)=>mkPerson(x+(i%2?2.2:-2.4),z+2,i%2?-PI/2:PI/2,{uni:pM.cover,vest:i<2?pM.vest:null,mode:i%2?'kneel':'work'}));
walker(mkPerson(640,40,0,{uni:pM.olive}),[[640,40,0,1],[560,66,0,1],[470,70,0,1],[440,125,0,1],[380,128,0,1],[440,125,0,1],[470,70,0,1],[560,66,0,1],[640,40,0,1]],1.35,[[4,12],[0,15]]);
walker(mkPerson(-560,48,0,{uni:pM.olive}),[[-560,48,0,1],[-420,48,0,1],[-230,50,0,1],[-66,40,0,1],[-230,50,0,1],[-420,48,0,1],[-560,48,0,1]],1.3,[[3,18],[0,12]]);
walker(mkPerson(450,70,0,{uni:pM.flight,gsuit:true}),[[450,70,0,1],[0,62,0,1],[0,30,0,1],[0,62,0,1],[450,70,0,1]],1.4,[[2,25],[0,20]]);
walker(mkPerson(-850,738.5,0,{uni:pM.cover}),[[-850,738.5,0,1],[-700,738.5,0,1],[-560,738.5,0,1],[-700,738.5,0,1],[-850,738.5,0,1]],1.2,[[1,10],[2,14]]);
mkPerson(-813,737.6,PI,{uni:pM.cover,helm:pM.helm,rifle:true});mkPerson(-790,739,.4,{uni:pM.flight,mode:'talk'});mkPerson(-788.2,739.8,PI+.4,{uni:pM.flight,mode:'talk'});mkPerson(-700,738,PI+.3,{uni:pM.olive,mode:'talk'});mkPerson(-698.4,736.9,-.9,{uni:pM.olive,mode:'talk'});mkPerson(-596,737.5,PI,{uni:pM.cover,mode:'idle'});
walker(mkPerson(-880,690,0,{uni:pM.cover,vest:pM.vest}),[[-880,690,0,1],[-760,690,0,1],[-670,690,0,1],[-580,690,0,1],[-670,690,0,1],[-760,690,0,1],[-880,690,0,1]],1.2,[[1,15],[3,15]]);

/* ---------- 지상 장비 (인스턴싱): 엄체호 · 주기장 · 폭격기 · 수송기 주변 ---------- */
const PROPT={},PROPC=[];
{let rs=20261130;const rnd=()=>(rs=(rs*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)];
const pm={olv:M(0x4b5233,.8,.15),olvD:M(0x323823,.8,.15),yel:M(0xc99a1c,.6,.25),gry:M(0x6f7478,.6,.4),gryD:M(0x3e4246,.7,.3),red:M(0xa82a20,.55,.2),blu:M(0x2c4f7a,.6,.3),wht:M(0xd5d7d3,.6,.2),
  blk:M(0x1a1a1a,.8,.1),wood:M(0x8a6a42,.9,0),grn:M(0x3c5a3a,.7,.3),ora:M(0xe0661c,.6,.1),msl:M(0xb9bcbc,.45,.35),band:M(0xd9a81c,.5,.2),brn:M(0x6b4a2a,.6,.2),chr:M(0x9ea3a6,.3,.8)};
const B=(g,w,h,d,m,x,y,z,rx=0,ry=0,rz=0)=>{const q=box(w,h,d,m,x,y,z,g);q.rotation.set(rx,ry,rz);return q;};
const Cy=(g,r1,r2,h,m,x,y,z,rx=0,rz=0,sg=12)=>{const q=cyl(r1,r2,h,m,sg);q.position.set(x,y,z);q.rotation.set(rx,0,rz);g.add(q);return q;};
const Wh=(g,x,z,r=.22,w=.14)=>Cy(g,r,r,w,pm.blk,x,r,z,0,PI/2,10);
const T=(name,fx,fz,f)=>{const g=new THREE.Group();f(g);PROPT[name]={g,fx,fz,P:[]};};
// 미사일 트레일러 (AIM-9 3발)
T('msl',.8,2.3,g=>{B(g,1.3,.1,3.8,pm.olv,0,.5,0);for(const sx of[-.6,.6])B(g,.08,.14,3.8,pm.olv,sx,.6,0);B(g,.1,.1,1.1,pm.olv,0,.45,2.4);for(const sx of[-.55,.55])for(const sz of[-1.4,1.4])Wh(g,sx,sz);
  for(const sz of[-1,1])B(g,1.2,.22,.2,pm.olvD,0,.66,sz);for(const sx of[-.36,0,.36]){Cy(g,.064,.064,2.85,pm.msl,sx,.86,0,PI/2);Cy(g,0,.064,.28,pm.msl,sx,.86,1.56,PI/2);Cy(g,.066,.066,.06,pm.band,sx,.86,1.2,PI/2);Cy(g,.066,.066,.05,pm.brn,sx,.86,-.1,PI/2);
    for(const k of[0,1]){B(g,.01,.3,.22,pm.msl,sx,.86,1.05,0,0,k*PI/2);B(g,.01,.34,.3,pm.msl,sx,.86,-1.25,0,0,k*PI/2);}}});
// 드럼통 4개 (팔레트)
T('drums',.72,.72,g=>{B(g,1.3,.12,1.3,pm.wood,0,.06,0);[[-.31,-.31],[.31,-.31],[-.31,.31],[.31,.31]].forEach(([x,z],i)=>{Cy(g,.29,.29,.88,i===2?pm.olv:pm.blu,x,.56,z,0,0,14);for(const y of[.4,.72])Cy(g,.295,.295,.03,pm.blk,x,y,z,0,0,14);});});
// 지상 발전기 (AGE)
T('age',.95,1.85,g=>{B(g,1.5,1.1,2.6,pm.yel,0,1.0,-.1);B(g,1.54,.1,2.64,pm.blk,0,.42,-.1);for(let i=0;i<6;i++)for(const sd of[-1,1])B(g,.03,.5,.08,pm.blk,sd*.76,1.05,-.9+i*.3);
  Cy(g,.32,.32,.5,pm.blk,0,1.0,1.42,0,PI/2,14);B(g,.12,.12,1,pm.yel,0,.45,1.7);for(const sx of[-.62,.62])for(const sz of[-.9,.8])Wh(g,sx,sz,.26,.16);Cy(g,.06,.06,.5,pm.blk,.45,1.8,-.9);});
// 질소 카트
T('n2',.7,1.2,g=>{B(g,1.2,.1,2.2,pm.grn,0,.42,0);for(const sx of[-.3,.3])for(const sz of[-.55,.2])Cy(g,.17,.17,1.45,pm.grn,sx,1.2,sz,0,0,12);B(g,1.2,.06,.06,pm.gryD,0,1.6,-.55);B(g,1.2,.06,.06,pm.gryD,0,1.6,.2);
  B(g,.5,.4,.3,pm.gry,0,.75,.85);for(const sx of[-.5,.5])for(const sz of[-.8,.8])Wh(g,sx,sz,.18,.12);B(g,.08,.08,.8,pm.grn,0,.38,1.4);});
// 할론 소화기 카트
T('fire',.45,.5,g=>{Cy(g,.24,.24,1.0,pm.red,0,.82,0,0,0,14);Cy(g,.12,.24,.16,pm.red,0,1.38,0,0,0,14);B(g,.6,.06,.06,pm.gryD,0,.3,-.25);for(const sd of[-1,1])Wh(g,sd*.33,0,.2,.08);Cy(g,.035,.035,.9,pm.blk,.24,.9,.12,.2,0,6);B(g,.06,.9,.06,pm.gryD,0,.75,-.3,-.25);});
// 공구함 (롤 캐비닛)
T('tool',.42,.32,g=>{B(g,.8,.95,.5,pm.red,0,.58,0);for(let i=0;i<5;i++)B(g,.7,.02,.02,pm.chr,0,.25+i*.17,.26);B(g,.84,.04,.54,pm.blk,0,1.07,0);for(const sx of[-.32,.32])for(const sz of[-.18,.18])Cy(g,.05,.05,.04,pm.blk,sx,.05,sz,0,PI/2,8);});
// 정비 스탠드 (B-4)
T('stand',.8,1.3,g=>{B(g,1.2,.08,2.0,pm.yel,0,1.8,.2);for(const sx of[-.55,.55])for(const sz of[-.7,1.1])B(g,.07,1.8,.07,pm.yel,sx,.9,sz);for(const sx of[-.6,.6])B(g,.05,.05,2.0,pm.yel,sx,2.75,.2);for(const sx of[-.6,.6])for(const sz of[-.7,1.1])B(g,.05,.95,.05,pm.yel,sx,2.3,sz);
  for(let i=0;i<6;i++)B(g,.9,.04,.12,pm.yel,0,.25+i*.28,-.85-i*.07);for(const sx of[-.45,.45])B(g,.05,2.0,.05,pm.yel,sx,.95,-1.05,-.2);for(const sx of[-.55,.55])for(const sz of[-.7,1.1])Cy(g,.07,.07,.05,pm.blk,sx,.06,sz,0,PI/2,8);});
// 견인 트랙터 (MB-4)
T('tug',1.0,1.9,g=>{B(g,1.7,.7,3.0,pm.yel,0,.75,0);B(g,1.6,.4,1.2,pm.yel,0,1.3,.85);B(g,.6,.5,.5,pm.blk,0,1.35,-.4);B(g,.6,.1,.5,pm.blk,0,1.6,-.15);for(const sx of[-.7,.7])B(g,.07,1.3,.07,pm.blk,sx,1.9,-.75);B(g,1.47,.07,.07,pm.blk,0,2.55,-.75);
  Cy(g,.18,.18,.04,pm.blk,0,1.7,.25,-.9);for(const sx of[-.75,.75])for(const sz of[-1,1.05])Wh(g,sx,sz,.36,.3);B(g,.3,.2,.3,pm.blk,0,.5,-1.6);B(g,.2,.12,.05,pm.wht,.55,1.0,1.51);B(g,.2,.12,.05,pm.wht,-.55,1.0,1.51);});
// 탄약상자 (팔레트)
T('ammo',.62,.62,g=>{B(g,1.2,.12,1.2,pm.wood,0,.06,0);for(let a=0;a<3;a++)for(let b=0;b<2;b++)for(let c=0;c<3-a%2;c++)B(g,.36,.24,.52,pm.olv,-.38+a*.38,.25+c*.25,-.27+b*.54);for(let a=0;a<3;a++)B(g,.12,.03,.05,pm.yel,-.38+a*.38,.62,.27);});
// 유압 시험 카트
T('hyd',.8,1.4,g=>{B(g,1.3,1.0,2.2,pm.olv,0,.9,0);B(g,1.32,.08,2.22,pm.blk,0,.4,0);Cy(g,.3,.3,.3,pm.blk,.5,1.0,.6,0,PI/2,12);Cy(g,.3,.3,.3,pm.blk,.5,1.0,-.2,0,PI/2,12);B(g,.6,.4,.05,pm.gry,0,1.15,1.11);
  for(const sx of[-.55,.55])for(const sz of[-.8,.8])Wh(g,sx,sz,.22,.14);B(g,.1,.1,.9,pm.olv,0,.4,1.5);});
// 냉방 카트
T('acu',.8,1.35,g=>{B(g,1.3,1.2,2.2,pm.wht,0,1.0,0);for(let i=0;i<5;i++)for(const sd of[-1,1])B(g,.03,.7,.12,pm.gryD,sd*.66,1.1,-.8+i*.35);B(g,1.32,.08,2.22,pm.blk,0,.4,0);
  Cy(g,.2,.2,1.6,pm.yel,.35,.55,1.6,PI/2,0,12);for(const sx of[-.55,.55])for(const sz of[-.8,.8])Wh(g,sx,sz,.22,.14);});
// 사다리 (탑승용)
T('ladder',.4,.7,g=>{for(const sx of[-.25,.25]){B(g,.05,2.9,.05,pm.yel,sx,1.4,0,-.28);B(g,.05,2.2,.05,pm.yel,sx,1.05,-.6,.28);}for(let i=0;i<8;i++)B(g,.5,.03,.06,pm.chr,0,.3+i*.33,.4-i*.1);});
// 나무 상자
T('crate',.65,.65,g=>{B(g,1.2,.85,1.2,pm.wood,0,.43,0);B(g,.9,.6,.9,pm.wood,.1,1.15,-.05);B(g,1.22,.06,.06,pm.brn,0,.6,.61);B(g,.06,.06,1.22,pm.brn,.61,.6,0);});
// 라바콘
T('cone',.2,.2,g=>{Cy(g,.03,.17,.55,pm.ora,0,.3,0,0,0,10);B(g,.38,.04,.38,pm.ora,0,.02,0);Cy(g,.08,.11,.08,pm.wht,0,.38,0,0,0,10);});
// 바퀴 고임목 세트
T('chockS',.35,.3,g=>{for(const sz of[-.15,.15])B(g,.5,.18,.22,pm.yel,0,.09,sz);});

const add=(n,x,z,ry,solid=true)=>{const t=PROPT[n];t.P.push([x,z,ry]);if(!solid)return;const c=Math.abs(Math.cos(ry)),sn=Math.abs(Math.sin(ry)),hx=t.fx*c+t.fz*sn,hz=t.fx*sn+t.fz*c;extBoxes.push([x-hx,x+hx,z-hz,z+hz]);};
const heading=S=>{const a=shW(S,0,0),b=shW(S,0,1);return Math.atan2(b[0]-a[0],b[1]-a[1]);};
const IN=['tool','drums','n2','fire','ammo','stand','hyd','acu','crate','tool','msl','age'],OUT=['age','n2','fire','drums','ammo','tug','acu','hyd','msl','crate','tool'];
// 엄체호: 안쪽 벽 따라 · 바깥 파사드 양옆
for(const S of HAS){const hd=heading(S);
  for(const sd of[-1,1]){let lz=-HZ+2.2;while(lz<FZ-4){const n=pick(IN),t=PROPT[n];if(rnd()<.25){lz+=2;continue;}const lx=sd*(HX-1.2-t.fx),cz=lz+t.fz;if(cz+t.fz>FZ-2.5)break;const q=shW(S,lx,cz);add(n,q[0],q[1],hd+(rnd()<.5?0:PI));lz=cz+t.fz+.8+rnd()*2.2;}}
  {const q=shW(S,-9.2,-11);add('fire',q[0],q[1],hd);}
  for(const sd of[-1,1]){const k=1+(rnd()<.6);for(let i=0;i<k;i++){const n=pick(OUT),t=PROPT[n],lx=sd*(16.5+rnd()*5),lz=25.5+i*4.2+t.fz;const q=shW(S,lx,lz);add(n,q[0],q[1],hd+(rnd()-.5)*.6);}}
  if(S.open)for(const sd of[-1,1]){const c=shW(S,sd*8.5,FZ+FT+10);add('cone',c[0],c[1],0,false);}}
// 서쪽 주기장: 날개 끝 바깥 정비 구역(도착 통로는 비움)
for(const [x] of APRON_W)for(const sd of[-1,1]){const xs=x+sd*9.8;let z=104+rnd()*2;for(let i=0;i<2+(rnd()<.5);i++){const n=pick(OUT.filter(q=>q!=='msl'&&q!=='tug')),t=PROPT[n];const zc=z+t.fz;if(zc+t.fz>129)break;add(n,xs,zc,rnd()<.5?0:PI);z=zc+t.fz+1.2+rnd()*2;}
  add('cone',x+sd*6.6,117,0,false);}
// 동쪽 차양: 칸 사이(25m) 가운데
// (옛 F-35 차양 칸 사이 소품은 대각선 차양 출입로라 없앰)
for(const x of[475,600])add('chockS',x,113.6,0,false);
// 폭격기: 오른쪽 날개 아래 · B-2 격납고 벽 쪽
// 폭격기 사이(날개 끝 바깥) 정비 구역 — 출발·도착 경로 밖
for(const xm of[-872,-766,-675,-585,-478]){let z=BZ-13;for(let i=0;i<4;i++){const n=pick(['age','msl','n2','hyd','acu','drums','fire','tug','ammo','stand']),t=PROPT[n];const zc=z+t.fz;if(zc+t.fz>BZ+9)break;add(n,xm+(i%2?3.2:-3.2),zc,0);z=zc+t.fz+1.2+rnd()*1.5;}}
for(const [x,sp] of[[-1100,28.5],[-1010,28.5],[-920,28.5],[-820,28.5],[-725,28.5],[-637,28.5],[-555,21.3],[-480,21.3],[-405,21.3],[-330,21.3]])for(const sd of[-1,1])add('cone',x+sd*(sp+1.2),BZ+2,0,false);
for(const H of B2H)for(const sd of[-1,1]){let z=H.z-13;while(z<H.z+11){const n=pick(['tool','drums','n2','fire','ammo','stand','hyd','acu','crate','age','msl']),t=PROPT[n];const zc=z+t.fz;if(zc+t.fz>H.z+12)break;add(n,H.x+sd*(H.W/2-1.8-t.fx),zc,0);z=zc+t.fz+1+rnd()*2;}}
// C-17: 꼬리 양옆 화물 대기 · K-로더 대신 팔레트/상자
for(const x of[752,824])for(const sd of[-1,1]){add("crate",x+sd*19,64,0);add(pick(['ammo','drums']),x+sd*21.5,64,0);add('tug',x+sd*23.5,94,0);}
for(const x of[945,1040])add("age",x+15,114,0);
// 인스턴스 메시로 묶기: 장비 종류 × 재질마다 메시 하나 (그리기 호출 최소화)
const mergeG=L=>{let n=0;const G=L.map(g=>{const q=g.index?g.toNonIndexed():g;n+=q.attributes.position.count;return q;});const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;
  for(const q of G){P.set(q.attributes.position.array,o*3);N.set(q.attributes.normal.array,o*3);if(q.attributes.uv)U.set(q.attributes.uv.array,o*2);o+=q.attributes.position.count;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.computeBoundingSphere();return g;};
for(const n in PROPT){const t=PROPT[n];if(!t.P.length)continue;t.g.updateMatrixWorld(true);const byM=new Map();
  t.g.traverse(q=>{if(!q.isMesh)return;const g=q.geometry.clone();g.applyMatrix4(q.matrixWorld);if(!byM.has(q.material))byM.set(q.material,[]);byM.get(q.material).push(g);});
  const o=new THREE.Object3D();
  for(const [mat,L] of byM){const im=new THREE.InstancedMesh(mergeG(L),mat,t.P.length);t.P.forEach((p,i)=>{o.position.set(p[0],0,p[1]);o.rotation.set(0,p[2],0);o.updateMatrix();im.setMatrixAt(i,o.matrix);});
    im.castShadow=n!=='cone'&&n!=='chockS';im.receiveShadow=true;im.frustumCulled=false;scene.add(im);PROPC.push(im);}}
}
function updProps(){}

/* ---------- 장병: 엄체호 정비조 · 경계병 · 주기장 정비사 · 폭격기 정비조 · 이동 인원 ---------- */
{let rs=777;const rnd=()=>(rs=(rs*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)];
const UN=[pM.cover,pM.olive,pM.flight,pM.cover,pM.navy],MO=['work','kneel','idle','work','talk'];
const per=(x,z,ry,o)=>mkPerson(x,z,ry,o);
const face=(x,z,tx,tz)=>Math.atan2(tx-x,tz-z);
const heading=S=>{const a=shW(S,0,0),b=shW(S,0,1);return Math.atan2(b[0]-a[0],b[1]-a[1]);};
// 주기 기체 옆 (날개 끝 바깥 — 기체가 움직여도 비켜 있는 자리)
// (옛 F-35 차양 칸마다 서 있던 정비사는 작전 정비조로 바뀜)
// 이동 인원: 주기장 뒤 보행로 · 엄체호 단지 도로변 · 폭격기 주기장
walker(per(-1080,90,0,{uni:pM.cover}),[[-1080,90,0,1],[-660,90,0,1],[-1080,90,0,1]],1.25,[[1,12]]);
walker(per(-660,91.2,0,{uni:pM.olive}),[[-660,91.2,0,1],[-1080,91.2,0,1],[-660,91.2,0,1]],1.4,[[1,8]]);
walker(per(232,80,0,{uni:pM.flight,gsuit:true}),[[232,80,0,1],[640,80,0,1],[232,80,0,1]],1.3,[[1,14]]);
walker(per(-206,50,0,{uni:pM.cover,vest:pM.vest}),[...LOOPS.W.map(([x,z])=>[x-10.5,z,0,1])].concat([...LOOPS.W].reverse().map(([x,z])=>[x-10.5,z,0,1]).slice(1)),1.3,[[3,10]]);
walker(per(294,50,0,{uni:pM.olive}),[...LOOPS.E.map(([x,z])=>[x+10.5,z,0,1])].concat([...LOOPS.E].reverse().map(([x,z])=>[x+10.5,z,0,1]).slice(1)),1.3,[[2,10]]);
walker(per(-880,700,0,{uni:pM.olive,vest:pM.vest}),[[-880,690,0,1],[-500,690,0,1],[-880,690,0,1]],1.3,[[1,10]]);
// 행군 조 (4명) — 폭격기 대대 건물 ↔ 주기장
for(let i=0;i<4;i++){const P=walker(per(-860,742.5+(i%2)*1.1,0,{uni:pM.olive}),[[-860+0*i,742.5+(i%2)*1.1,0,1],[-540,742.5+(i%2)*1.1,0,1],[-860,742.5+(i%2)*1.1,0,1]],1.25);P.s=(i>>1)*1.6;}
}
for(const Z of Object.values(LCZONES))for(let j=0;j<4;j++){const x=LCX8[2*j],P=[];for(const dx of[12,17]){const h=Z.P(x+dx,166),c=Z.P(x+14,LCZ),ry=Math.atan2(c[0]-h[0],c[1]-h[1]);const q=mkPerson(h[0],h[1],ry,{uni:pM.cover,vest:pM.vest,ear:true,mode:'idle'});q.home=h;q.hry=ry;q.back=true;P.push(q);}Z.crew[j]={P,busy:null};}
