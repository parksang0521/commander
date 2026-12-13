// ---- 폭격기 대대 (활주로 남쪽): 야외 주기장(B-52 1 · B-1B 3) + B-2 전용 대형 격납고 2동 + 뒤쪽 출발 유도로
const BZ=662,BREAR=727;   // 2026-12-07: 폭격기 · B-2 격납고를 22m 뒤로 (뒤쪽 대대 건물 앞까지)
pave(-685,(NTWZ+12+BREAR-11)/2,430,BREAR-11-NTWZ-12,concMat(430,BREAR-11-NTWZ-12),-.015);
for(const x of[-1100,-1010,-920,-820,-725,-637,-555,-480,-405,-330])line(x,NTWZ+12,x,BREAR-11,.3,yLineM,-.01);
// 서쪽 확장: B-52 3대 추가 주기 + 뒤쪽 출발 유도로 연장 · 남쪽 알러트와 폭격기 주기장 사이 정비동

bldg(-1212,724,46,22,2,PI,'항공기 종합정비동',0xd2cbbb);
const BH=[];
const b2DoorT=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#7f8781';g.fillRect(0,0,w,h);for(let i=0;i<w;i+=16){g.fillStyle='rgba(0,0,0,.2)';g.fillRect(i,0,3,h);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(i+3,0,2,h);}stain(g,w,h,5,'rgba(70,64,55,A)',.12);},[12,1]);
const b2DoorM=M(0xffffff,.62,.38,{map:b2DoorT});   // 앞문: 벽보다 조금 짙은 골강판
// 2026-12-08: B-2 격납고 4동 — 폭 104 · 깊이 48 · 처마 15m 대형 아치 격납고. 샌드위치 패널 벽 + 위쪽 채광 유리띠 + 콘크리트 걸레받이 + 기둥,
// 앞문은 한 번 접히는 바이폴드 문: 위 판은 문 위 경첩에서 앞으로 들리고, 아래 판은 위 판에 매달려 바닥 끝이 문틀 레일을 따라 올라감 → 다 열리면 두 판이 포개진 채 앞으로 튀어나온 차양이 됨
function b2Hangar(x,z,no=1,lit=true){const W=104,D=48,Hh=15,Rf=0,G=new THREE.Group();G.position.set(x,0,z);scene.add(G);const H={x,z,W,D,d:0,dT:0,leaves:[]};
  const panT=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#c9cdcf';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=32){g.fillStyle='rgba(0,0,0,.12)';g.fillRect(0,y,w,2);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,y+2,w,1);}stain(g,w,h,5,'rgba(70,64,55,A)',.08);},[W/16,2]);
  const wM=M(0xffffff,.55,.3,{map:panT}),rM=M(0x5d646b,.6,.45),fM=M(0x2a3138,.45,.55),plM=M(0x7d7a72,.9,0),glM=M(0x28394a,.08,.9,{emissive:0x0d1620,emissiveIntensity:.4}),navy=M(0x1b2a3d,.5,.35);
  const roofT=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#8d9499';g.fillRect(0,0,w,h);for(let i=0;i<w;i+=16){g.fillStyle='rgba(0,0,0,.2)';g.fillRect(i,0,3,h);g.fillStyle='rgba(255,255,255,.1)';g.fillRect(i+3,0,2,h);}},[W/8,3]);
  for(const sx of[-1,1]){const w=box(1.2,Hh,D+1.6,wM,sx*(W/2),Hh/2,0,G);w.castShadow=w.receiveShadow=true;extBoxes.push([x+sx*W/2-.7,x+sx*W/2+.7,z-D/2,z+D/2]);
    box(1.5,1.6,D+2,plM,sx*(W/2),.8,0,G);box(.3,1.6,D-6,glM,sx*(W/2+.5),Hh-2.4,0,G);                                   // 걸레받이 · 채광 유리띠
    for(let k=0;k<=6;k++)box(.9,Hh+.4,.9,fM,sx*(W/2+.6),(Hh+.4)/2,-D/2+k*D/6,G);}                                     // 바깥 기둥
  const rp=[];for(let i=0;i<=24;i++){const a=PI-PI*i/24;rp.push([W/2*Math.cos(a)*1.01,Hh+Rf*Math.sin(a)]);}
  const roof=vault(rp,-D/2-1.2,D/2+1.2,M(0xffffff,.6,.45,{map:roofT,side:THREE.DoubleSide,vertexColors:true}),4);G.add(roof);
  {const sk=box(W*.55,.3,D-8,M(0xdfe8ee,.1,.6,{emissive:0x9fb4c4,emissiveIntensity:.15}),0,Hh+Rf+.05,0,G);}                // 지붕 꼭대기 채광창
  for(const sz of[-1,1])box(W+1.6,1.1,.5,fM,0,Hh+.55,sz*(D/2+1),G);for(const sx of[-1,1])box(.5,1.1,D+2.5,fM,sx*(W/2+.6),Hh+.55,0,G);for(const dx of[-30,-10,12,32]){box(4,1.8,3,M(0x8a9096,.6,.5),dx,Hh+.9,-D/2+9,G);}   // 2026-12-08: 지붕을 평평하게 — 가장자리 난간 · 옥상 공조기
  for(const sz of[-1,1]){const hd=new THREE.Mesh(new THREE.ShapeGeometry(shapeOf([[-W/2,Hh],...rp,[W/2,Hh]])),wM);hd.position.z=sz*D/2;G.add(hd);
    if(sz>0){box(W+1.2,Hh,1,wM,0,Hh/2,D/2+.3,G);box(W+1.4,1.6,1.3,plM,0,.8,D/2+.3,G);for(const dx of[-30,0,30]){box(1.4,2.4,.2,fM,dx,1.2,D/2+.9);}extBoxes.push([x-W/2,x+W/2,z+D/2-.4,z+D/2+1]);continue;}
    // 앞 문틀: 문 위 헤더(남색 띠 + 간판) · 양옆 문설주(레일)
    const Do=Hh-1.6,a=Do/2,dw=W-3.2,zf=-(D/2+.7);box(W+1.4,Hh-Do+.2,1.6,navy,0,(Hh+Do)/2,-(D/2+.2),G);
    for(const s of[-1,1]){box(1.4,Do,1.6,fM,s*(dw/2+.7),Do/2,-(D/2+.2),G);box(.3,Do,.3,M(0xe3b21f,.6,.2),s*(dw/2+.25),Do/2,zf+.1,G);}
    const ledL=new THREE.Mesh(new THREE.BoxGeometry(W-2,.18,.2),new THREE.MeshBasicMaterial({color:0x8fd4ff}));ledL.position.set(0,Do+.25,zf-.25);G.add(ledL);
    for(const s of[-1,1]){const wl=box(1.2,.35,.6,M(0xfff2d0,.4,0,{emissive:0xffe2a0,emissiveIntensity:1}),s*(W/2-8),Hh-.3,zf-.4,G);wl.userData.lamp=1;}
    // 두 판: 골강판 + 틀 + 위 판 창문띠. 각 판은 경첩 기준으로 아래로 매달린 모양 (y = -a/2)
    const mkLeaf=(win)=>{const p=new THREE.Group();const l=new THREE.Mesh(new THREE.BoxGeometry(dw,a,.34),b2DoorM);l.position.y=-a/2;l.castShadow=l.receiveShadow=true;p.add(l);
      for(const yy of[-.12,-a+.12]){const fr=new THREE.Mesh(new THREE.BoxGeometry(dw,.24,.42),fM);fr.position.y=yy;p.add(fr);}
      for(let i=1;i<8;i++){const st=new THREE.Mesh(new THREE.BoxGeometry(.2,a-.3,.4),fM);st.position.set(-dw/2+i*dw/8,-a/2,0);p.add(st);}
      if(win)for(let i=0;i<8;i++){const wn=new THREE.Mesh(new THREE.BoxGeometry(dw/8-2.4,1.1,.4),glM);wn.position.set(-dw/2+(i+.5)*dw/8,-a*.45,0);p.add(wn);}
      G.add(p);return p;};
    const P1=mkLeaf(true),P2=mkLeaf(false);H.leaves.push({P1,P2,a,Do,zf});}
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(W,D),M(0xffffff,.35,.1,{map:canvasTex(256,256,(g,w,h)=>{g.fillStyle='#b8bbbd';g.fillRect(0,0,w,h);speck(g,w,h,3000,.08);g.fillStyle='#e3b21f';g.fillRect(w/2-2,0,4,h);g.strokeStyle='#e3b21f';g.lineWidth=4;g.strokeRect(w*.18,h*.12,w*.64,h*.76);})}));
  fl.rotation.x=-PI/2;fl.position.y=-.012;G.add(fl);PAVES.push([x-W/2,x+W/2,z-D/2,z+D/2]);                              // 실내 바닥: 에폭시 + 노란 주기 테두리
  for(const lx of[-36,-18,0,18,36])for(const lz of[-14,0,14]){box(2.2,.14,.8,lampM,lx,Hh+1.2,lz,G);}
  if(lit){const pl=new THREE.PointLight(0xffeed6,1.0,95,1.5);pl.position.set(0,Hh-1,0);G.add(pl);}
  {const ap=new THREE.Mesh(new THREE.PlaneGeometry(W,36),concMat(W,36));ap.rotation.x=-PI/2;ap.position.set(0,-.013,-(D/2+18));G.add(ap);}
  shadows(G);
  H.setLeaves=()=>H.leaves.forEach(L=>{const th=Math.min(H.d,1)*PI/2;L.P1.position.set(0,L.Do,L.zf);L.P1.rotation.x=th;L.P2.position.set(0,L.Do-L.a*Math.cos(th),L.zf-L.a*Math.sin(th));L.P2.rotation.x=-th;});
  H.sp=12;H.setLeaves();BH.push(H);return H;}   // 열림: 위 판이 앞으로 들려 수평, 아래 판이 그 밑에 포개짐 → 앞으로 튀어나온 차양
const B2Z=BZ+22;   // B-2 격납고 중심 · B-2 주기 위치 (격납고 앞면 z = B2Z-24)
const B2X=[-234,-123,-12,99];   // 2026-12-08: B-2 격납고 4동 (폭 104 · 간격 111m), 사령관 배치도
const B2H=B2X.map((x,i)=>b2Hangar(x,B2Z,i+1,true));

{const W=3000,D=768-(NTWZ+24.5),sl=new THREE.Mesh(new THREE.PlaneGeometry(W,D),concMat(W,D));sl.rotation.x=-PI/2;sl.position.set(0,-.035,(768+NTWZ+24.5)/2);sl.receiveShadow=true;scene.add(sl);PAVES.push([-W/2,W/2,NTWZ+24.5,768]);}
// 폭격기 대대: 대대 본부 + 생활관 2동 (3층) · 주차장 · 국기 게양대
// 2026-12-09 건물 디테일: 옥상 공조기(팬 달린 실외기) · 환기 배관 · 통신 안테나와 작은 접시 · 모서리 빗물 홈통 — 실제 군 시설처럼
function kitM(){return kitM.c||(kitM.c={hv:M(0xb4b5ae,.6,.3),dk:M(0x2c2f31,.7,.3),pipe:M(0x8a8e92,.5,.35),dish:M(0xdedcd5,.5,.2,{side:THREE.DoubleSide})});}
function roofKit(G,w,d,top,down){const KIT=kitM();let s=Math.abs(Math.sin(w*12.9898+d*78.233))*43758.5;const r=()=>{s=(s*9301+49297)%233280;return s/233280;};
  const n=Math.max(1,Math.min(6,w*d/260|0));for(let i=0;i<n;i++){const x=(r()-.5)*(w-5),z=(r()-.5)*(d-4);box(2.2,1.1,1.6,KIT.hv,x,top+.55,z,G);box(2.24,.1,1.64,KIT.dk,x,top+.05,z,G);
    const f=cyl(.52,.52,.06,KIT.dk,14);f.position.set(x-.45,top+1.13,z);G.add(f);const f2=f.clone();f2.position.x=x+.45;G.add(f2);}
  for(let i=0;i<3;i++){const p=cyl(.12,.12,1.2,KIT.pipe,8);p.position.set((r()-.5)*(w-3),top+.6,(r()-.5)*(d-3));G.add(p);const c=cyl(.2,.2,.08,KIT.pipe,8);c.position.set(p.position.x,top+1.24,p.position.z);G.add(c);}
  if(w>14){const ax=w/2-1.5,az=-d/2+1.5,m=cyl(.06,.08,6,KIT.pipe,6);m.position.set(ax,top+3,az);G.add(m);for(const h of[2,4])box(.9,.04,.04,KIT.pipe,ax,top+h,az,G);
    const dsh=new THREE.Mesh(new THREE.SphereGeometry(.7,14,6,0,PI*2,0,PI*.35),KIT.dish);dsh.rotation.x=-PI/2-.5;dsh.position.set(ax-1.4,top+.9,az+.6);G.add(dsh);box(.12,.9,.12,KIT.pipe,ax-1.4,top+.45,az+.95,G);}
  if(down)for(const sx of[-1,1])for(const sz of[-1,1])box(.16,top,.16,KIT.pipe,sx*(w/2+.08),top/2,sz*(d/2+.08),G);}
function bldg(x,z,w,d,fl,ry,name,col=0xd9d2c3){const G=new THREE.Group();G.position.set(x,0,z);G.rotation.y=ry;scene.add(G);const H=fl*3.4+.6;
  const wt=canvasTex(512,256,(g,W,Hh)=>{g.fillStyle='#'+col.toString(16).padStart(6,'0');g.fillRect(0,0,W,Hh);const nx=8,ny=4;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const px=i*W/nx+10,py=j*Hh/ny+12,ww=W/nx-20,hh=Hh/ny-26;g.fillStyle='#3d4a55';g.fillRect(px,py,ww,hh);g.fillStyle='rgba(180,205,225,.35)';g.fillRect(px+2,py+2,ww/2-3,hh-4);g.fillStyle='#bdb5a5';g.fillRect(px-3,py+hh,ww+6,5);}stain(g,W,Hh,10,'rgba(90,85,75,A)',.12);},[w/26,fl/4]);
  const wm=M(0xffffff,.85,.05,{map:wt}),rm=M(0x8d8a84,.9,0),tm=M(0x6b6458,.8,.1);
  const b=new THREE.Mesh(new THREE.BoxGeometry(w,H,d),[wm,wm,rm,rm,wm,wm]);b.position.y=H/2;b.castShadow=b.receiveShadow=true;G.add(b);
  box(w+.6,.8,d+.6,tm,0,H+.2,0,G);box(w-1,1.4,d-1,rm,0,H+.5,0,G).visible=false;
  box(8,.35,4,tm,0,3.3,d/2+2,G);for(const sx of[-3.6,3.6])box(.35,3.3,.35,steelM,sx,1.65,d/2+3.8,G);box(4,2.6,.15,M(0x23303a,.2,.6),0,1.3,d/2+.08,G);
  const t=canvasTex(512,96,(g,W,Hh)=>{g.fillStyle='#16324f';g.fillRect(0,0,W,Hh);g.fillStyle='#fff';g.font='bold 46px sans-serif';g.textAlign='center';g.fillText(name,W/2,64);});
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w*.6,16),2.6),new THREE.MeshBasicMaterial({map:t}));sg.position.set(0,H-1.2,d/2+.05);G.add(sg);
  roofKit(G,w,d,H+.6,true);const c=Math.abs(Math.cos(ry))>.5;extBoxes.push(c?[x-w/2-.3,x+w/2+.3,z-d/2-.3,z+d/2+.3]:[x-d/2-.3,x+d/2+.3,z-w/2-.3,z+w/2+.3]);return G;}
const BNZ=750;bldg(-820,BNZ,46,16,3,PI,'제8폭격비행대대 본부',0xd6cfbf);bldg(-700,BNZ,54,14,4,PI,'대대 생활관 1동 (병사)',0xcfc6b2);bldg(-580,BNZ,54,14,4,PI,'대대 생활관 2동 (간부 숙소)',0xcfc6b2);
{for(let i=0;i<10;i++)line(-508+i*6,BNZ-6,-508+i*6,BNZ+6,.15,wLineM,-.01);const cars=[0x2b2f36,0xd8d8d8,0x7a1d1d,0x23324a,0x8a8a8a];for(let i=0;i<7;i++){const g=new THREE.Group();g.position.set(-505+i*6*(1+(i%3===1)),0,BNZ);scene.add(g);box(1.8,.9,4.4,M(cars[i%5],.35,.5),0,.75,0,g);box(1.6,.7,2.2,M(0x1b232b,.1,.8),0,1.45,-.2,g);shadows(g);}
  const fp=cyl(.12,.16,14,steelM,8);fp.position.set(-852,7,BNZ-11);scene.add(fp);const fl=new THREE.Mesh(new THREE.PlaneGeometry(3.6,2.4),new THREE.MeshStandardMaterial({map:canvasTex(256,170,(g,W,Hh)=>{g.fillStyle='#fff';g.fillRect(0,0,W,Hh);g.save();g.translate(W/2,Hh/2);g.fillStyle='#cd2e3a';g.beginPath();g.arc(0,0,42,PI,0);g.fill();g.fillStyle='#0047a0';g.beginPath();g.arc(0,0,42,0,PI);g.fill();g.restore();g.fillStyle='#111';for(const [ax,ay] of[[40,35],[W-40,35],[40,Hh-35],[W-40,Hh-35]])g.fillRect(ax-14,ay-12,28,24);}),side:THREE.DoubleSide}));fl.position.set(-850.1,12.6,BNZ-11);fl.rotation.y=PI/2;scene.add(fl);}
// B-2 격납고 문 제어반 (앞 · 뒤)
const BH_PANELS=B2H.flatMap(H=>[-1].map(sz=>{const px=H.x+H.W/2-2.2,pz=H.z+sz*(H.D/2+2.2);const pn=box(.8,1.3,.4,M(0xe3b21f,.6,.2),px,1.25,pz);box(.5,.3,.05,M(0x2a7a2a,.4,.3),px,1.5,pz+sz*.22);box(.2,1,.2,steelM,px,.5,pz);
  return {kind:'bhdoor',H,pos:new THREE.Vector3(px,1.45,pz)};}));


// 건물: 관제탑 · 작전동 · 정비고 · 소방대
const winTex=(cols,rows,lit)=>canvasTex(512,256,(g,w,h)=>{g.fillStyle='#b9b4a8';g.fillRect(0,0,w,h);speck(g,w,h,3000,.15);const cw=w/cols,rh=h/rows;for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){g.fillStyle=Math.random()<lit?'#ffd99a':'#24303c';g.fillRect(c*cw+cw*.18,r*rh+rh*.25,cw*.64,rh*.45);}});
const bldM=(cols,rows,lit,rx=1)=>M(0xffffff,.85,.05,{map:winTex(cols,rows,lit),emissive:0xffffff,emissiveMap:winTex(cols,rows,lit),emissiveIntensity:0});
const litMats=[];
function building(x,z,w,h,d,cols,rows,ry=0){const top=M(0x8f8a80,.9,0);const mA=bldM(cols,rows,.35),mB=bldM(Math.max(2,cols*d/w|0),rows,.3);litMats.push(mA,mB);
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),[mB,mB,top,top,mA,mA]);m.position.set(x,h/2,z);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;scene.add(m);{const G=new THREE.Group();G.position.set(x,0,z);G.rotation.y=ry;scene.add(G);roofKit(G,w,d,h,false);}
  extBoxes.push(ry?[x-d/2,x+d/2,z-w/2,z+w/2]:[x-w/2,x+w/2,z-d/2,z+d/2]);return m;}
// 관제탑
const TWR={x:-50,z:36};   // 관제탑: 제102전투비행대대 본부 바로 앞(남쪽) — 옛 자리(정비고 동쪽)엔 소방대 · 공병대대
{const x=TWR.x,z=TWR.z;building(x,z,22,7,16,10,2);
  box(6.5,24,6.5,M(0xa7a399,.85,0),x,19,z).castShadow=true;for(let y=10;y<30;y+=3.2)box(6.6,.25,6.6,M(0x8d8a82,.85,0),x,y,z);
  const cab=new THREE.Mesh(new THREE.CylinderGeometry(5.6,4.8,4.2,8,1,true),M(0x1d2a35,.08,.9,{emissive:0x9fc6e8,emissiveIntensity:0,transparent:true,opacity:.9,side:THREE.DoubleSide}));cab.position.set(x,33.1,z);scene.add(cab);litMats.push(cab.material);window.towerCab=cab;

  box(9,.5,9,M(0x3d4045,.8,0),x,30.8,z);const roof=cyl(6.2,6.2,.6,M(0x555a5f,.6,.4),8);roof.position.set(x,35.5,z);scene.add(roof);
  for(const a of[0,1,2])box(.12,4+a*1.5,.12,steelM,x-2+a*2,37.8+a*.7,z+1);
  const tl=canvasTex(512,96,(g,w,h)=>{g.fillStyle='#e9e5dc';g.fillRect(0,0,w,h);g.fillStyle='#22313f';g.font='bold 56px sans-serif';g.textAlign='center';g.fillText('관제탑 CONTROL TOWER',w/2,66);});
  const s=new THREE.Mesh(new THREE.PlaneGeometry(10,1.9),new THREE.MeshStandardMaterial({map:tl,roughness:.6}));s.position.set(x,5.2,z+8.02);scene.add(s);
  window.towerBeacon=new THREE.Group();towerBeacon.position.set(x,37,z);scene.add(towerBeacon);
  const bG=new THREE.Mesh(new THREE.SphereGeometry(.35,10,8),glow(0x37ff6a,6)),bW=new THREE.Mesh(new THREE.SphereGeometry(.35,10,8),glow(0xffffff,6));bG.position.x=.5;bW.position.x=-.5;towerBeacon.add(bG,bW);}
building(860,-30,60,10,20,20,3);   // 2026-12-10: 정비고 동쪽 가로 건물(640,20) 삭제
// 정비고 (제11정비대대 항공기 종합정비고): 철골 문형 프레임 + 골강판 벽 · 낮은 박공지붕(채광 띠) · 8짝 대형 미닫이 문(양쪽으로 겹쳐 열림) · 동쪽 2층 정비 지원동
// 안쪽: 에폭시 바닥 · 유도선 · 천장 크레인 · 고천장 조명 · 정비 작업대 · 공구함 · 엔진 거치대 / 앞마당은 큰 주기장 · 동쪽 순환 유도로 · 소방대 앞 콘크리트로 이어짐
{const x=514,z=-34,w=188,d=68,H=16,rid=3.6,zf=z+d/2,zb=z-d/2,x0=x-w/2,x1=x+w/2;
  const corr=(base,hl)=>canvasTex(256,256,(g,W,Hh)=>{g.fillStyle=base;g.fillRect(0,0,W,Hh);for(let i=0;i<W;i+=8){g.fillStyle='rgba(0,0,0,.2)';g.fillRect(i,0,2,Hh);g.fillStyle=hl;g.fillRect(i+2,0,2,Hh);}stain(g,W,Hh,8,'rgba(70,72,70,A)',.12);speck(g,W,Hh,1200,.06);},[w/6,H/6]);
  const wallM=M(0xffffff,.55,.45,{map:corr('#aeb6bc','rgba(255,255,255,.12)'),side:THREE.DoubleSide}),stl=M(0x5a6670,.45,.7),stlY=M(0xd9a81c,.5,.3),roofM=M(0x6d757c,.5,.55,{side:THREE.DoubleSide}),
    doorM=M(0xffffff,.5,.5,{map:canvasTex(256,256,(g,W,Hh)=>{g.fillStyle='#9aa5ad';g.fillRect(0,0,W,Hh);for(let i=0;i<W;i+=16){g.fillStyle='rgba(0,0,0,.22)';g.fillRect(i,0,3,Hh);g.fillStyle='rgba(255,255,255,.1)';g.fillRect(i+3,0,3,Hh);}
      g.fillStyle='#24323d';g.fillRect(0,Hh*.16,W,Hh*.1);g.fillStyle='rgba(150,190,215,.35)';for(let i=4;i<W;i+=32)g.fillRect(i,Hh*.17,24,Hh*.08);
      for(let i=-Hh;i<W;i+=28){g.fillStyle='#e0b020';g.beginPath();g.moveTo(i,Hh);g.lineTo(i+14,Hh);g.lineTo(i+34,Hh-20);g.lineTo(i+20,Hh-20);g.fill();}stain(g,W,Hh,6,'rgba(60,58,52,A)',.15);},[1,1])});
  // 벽 (뒤 · 양옆) + 기둥(바깥 H형강) + 박공 삼각벽
  box(w,H,.5,wallM,x,H/2,zb);for(const sx of[-1,1]){box(.5,H,d,wallM,x+sx*w/2,H/2,z);
    const tri=new THREE.Shape([new THREE.Vector2(zb,H),new THREE.Vector2(zf,H),new THREE.Vector2(z,H+rid)]);const tg=new THREE.ShapeGeometry(tri);const tm=new THREE.Mesh(tg,wallM);tm.rotation.y=-PI/2;tm.position.x=x+sx*w/2;scene.add(tm);}
  for(let i=0;i<=8;i++){const px=x0+w*i/8;box(.8,H+.4,.8,stl,px,(H+.4)/2,zb-.6);}for(let i=0;i<=6;i++){const pz=zb+d*i/6;for(const sx of[-1,1])box(.8,H+.4,.8,stl,x+sx*(w/2+.6),(H+.4)/2,pz);}
  // 고창(채광창) 띠 — 옆벽 위쪽
  const clr=M(0x22303a,.1,.85,{emissive:0xffe6b8,emissiveIntensity:0});litMats.push(clr);for(const sx of[-1,1])box(.2,1.6,d-6,clr,x+sx*(w/2+.28),H-2.2,z);box(w-6,1.6,.2,clr,x,H-2.2,zb-.28);
  // 박공지붕 (용마루가 앞뒤 가운데) + 채광 띠 + 처마 홈통 + 지붕 위 환기구
  for(const sz of[-1,1]){const L=Math.hypot(d/2,rid),r=box(w+1.6,.35,L+1.2,roofM,x,H+rid/2,z+sz*d/4);r.rotation.x=sz*Math.atan2(rid,d/2);r.castShadow=true;
    for(let i=1;i<8;i++){const s=box(2.2,.05,L-4,M(0xdfe8ee,.2,.1,{transparent:true,opacity:.75}),x0+w*i/8,H+rid/2+.2,z+sz*d/4);s.rotation.x=r.rotation.x;}
    box(w+1.8,.45,.45,stl,x,H-.1,z+sz*(d/2+.6));}
  box(w+1.8,.6,.6,stl,x,H+rid+.1,z);for(let i=0;i<7;i++){const vx=x0+14+i*(w-28)/6;box(3,1.6,3,M(0x8a9298,.5,.5),vx,H+rid+.6,z);box(3.4,.3,3.4,stl,vx,H+rid+1.5,z);}
  // 문틀 위 대형 문보(헤더) + 간판 + 투광등
  box(w+.6,3.2,1.6,stl,x,H-1.4,zf+.2);box(w+.6,.25,1.8,stlY,x,H-3.1,zf+.25);
  const tx=canvasTex(1024,128,(g,W,Hh)=>{g.fillStyle='#16324f';g.fillRect(0,0,W,Hh);g.fillStyle='#f2c230';g.fillRect(0,Hh-10,W,10);g.fillStyle='#fff';g.font='bold 64px sans-serif';g.textAlign='center';g.fillText('제11정비대대 · 항공기 종합정비고  HANGAR 1',W/2,82);});
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(40,5),new THREE.MeshBasicMaterial({map:tx}));sg.position.set(x,H-1.4,zf+1.02);scene.add(sg);
  for(let i=0;i<8;i++){const fx=x0+14+i*(w-28)/7;box(1.4,.5,.9,M(0x2a2f33,.5,.5),fx,H-3.6,zf+1.2);box(1.2,.1,.6,lampM,fx,H-3.88,zf+1.3);}
  // 8짝 미닫이 문: 양쪽에 4짝씩 두 줄 레일로 겹쳐 열려 가운데 54m 열림
  const lw=(w-4)/8,dh=H-3.2;for(const sx of[-1,1])for(let k=0;k<4;k++){const tr=k%2,cx=x+sx*(w/2-2-lw/2-(k>>1)*lw),cz=zf+.5+tr*1.1;const lf=box(lw-.1,dh,.5,doorM,cx,dh/2,cz);lf.castShadow=true;box(lw-.1,.3,.6,stlY,cx,.15,cz);}
  for(const sx of[-1,1])extBoxes.push(sx<0?[x0,x0+2+lw*2,zf-.2,zf+2.2]:[x1-2-lw*2,x1,zf-.2,zf+2.2]);
  box(w,.12,.25,stl,x,.06,zf+.5);box(w,.12,.25,stl,x,.06,zf+1.6);
  // 안: 에폭시 바닥 · 유도선 · 천장 크레인 · 조명 · 작업대 · 공구함 · 엔진 거치대
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(w-1,d-1),M(0x8d9499,.35,.1));fl.rotation.x=-PI/2;fl.position.set(x,.03,z);fl.receiveShadow=true;scene.add(fl);
  line(x,zb+6,x,zf,.3,yLineM,.04);line(x-18,z-6,x+18,z-6,.25,yLineM,.04);for(const sx of[-1,1])line(x+sx*30,zb+4,x+sx*30,zf-3,.2,wLineM,.04);
  for(const cz of[zb+10,zb+30,zb+50]){box(w-2,.9,.9,stlY,x,H-2.6,cz);}const hb=box(2,1.4,3.2,stlY,x-10,H-3.6,zb+30);box(.12,6,.12,steelM,x-10,H-7.2,zb+30);box(.9,.6,.9,M(0x2b2f33,.6,.4),x-10,H-10.4,zb+30);
  const LL=[];for(let i=0;i<9;i++)for(let j=0;j<4;j++)LL.push([x0+14+i*(w-28)/8,H-1.2,zb+8+j*15]);inst(new THREE.BoxGeometry(2.4,.25,.8),lampM,LL);
  const il=new THREE.PointLight(0xfff0d8,.9,70,1.4);il.position.set(x,H-3,z);scene.add(il);
  const red=M(0xb0281e,.45,.35),gry=M(0x6e767c,.5,.6);
  for(let i=0;i<6;i++){const tx2=x0+6+i*2.2;box(1.6,1.1,.8,red,tx2,.55,zb+1.2);box(1.6,.06,.8,M(0x333,.5,.5),tx2,1.12,zb+1.2);}
  for(const [sx2,sz2] of[[-1,-8],[1,-8],[-1,10],[1,10]]){const px=x+sx2*14,pz=z+sz2;for(const a of[-1,1])for(const b of[-1,1])box(.12,3.2,.12,stlY,px+a*1.4,1.6,pz+b*2.4);box(3,.12,5,stlY,px,3.2,pz);for(const a of[-1,1])box(.06,1.1,5,stlY,px+a*1.45,3.75,pz);}
  {const e=cyl(1.1,.9,4.6,gry,20);e.rotation.x=PI/2;e.position.set(x+34,1.7,zb+14);scene.add(e);const ef=new THREE.Mesh(new THREE.CircleGeometry(1.05,20),M(0x1b1e22,.5,.6));ef.position.set(x+34,1.7,zb+16.32);scene.add(ef);
    box(2.6,.3,4.4,stlY,x+34,.5,zb+14);for(const a of[-1,1])box(.2,.9,.2,stlY,x+34+a*1,.95,zb+14);for(const a of[-1,1])for(const b of[-1,1])box(.3,.3,.3,M(0x111,.8,0),x+34+a*1.1,.15,zb+14+b*1.9);}
  // 동쪽 2층 정비 지원동 (부품 창고 · 사무실)
  // 2026-12-10: 동쪽 세로 지원동 삭제
  extBoxes.push([x0-.4,x1+.4,zb-1,zb+.4],[x0-.4,x0+.4,zb,zf],[x1-.4,x1+.4,zb,zf]);
  // 앞마당 · 이어지는 길: 남쪽 주기장 · 서쪽 순환 유도로(엄체호 단지) · 동쪽 소방대 앞 콘크리트
  pave(x,26,w+4,52,concMat(w+4,52),-.0157);pave(x,58,w+4,12,concMat(w+4,12),-.0158);pave(337,24,64,16,concMat(64,16),-.0159);
  line(x,0,x,62,.3,yLineM,-.008);line(305,24,x-6,24,.3,yLineM,-.008);for(const sx of[-1,1])line(x+sx*40,4,x+sx*40,50,.2,wLineM,-.008);}
// 비행대기선 차양(선쉐이드) 3칸
// 차양 주기장(선쉐이드): 칸마다 독립된 캔틸레버 지붕 — 뒤쪽 H형강 기둥 + 테이퍼 보 + 경사 버팀대 + 골강판 지붕(뒤로 물매) + 앞 처마(칸 번호 · 파란 띠) + 빗물받이 + 천장 조명
function sunshade(x0,x1,n,tag,first,title){const bw=(x1-x0)/n,zb=85,zf=106,D=zf-zb+3,zc=(zb+zf)/2+1.5,H=9.2,sl=-.035;
  const ribT=canvasTex(256,64,(g,w,h)=>{for(let x=0;x<w;x+=16){const gr=g.createLinearGradient(x,0,x+16,0);gr.addColorStop(0,'#8f9496');gr.addColorStop(.45,'#dfe3e4');gr.addColorStop(1,'#8f9496');g.fillStyle=gr;g.fillRect(x,0,16,h);}stain(g,w,h,4,'rgba(80,70,50,A)',.12);},[bw/4,1]);
  const deckM=M(0xffffff,.42,.62,{map:ribT}),under=M(0xa4a9ad,.7,.4),stl=M(0x46505a,.42,.72),fas=M(0x262d33,.55,.45),strip=M(0x2456a8,.45,.3),hz=M(0xe3b21f,.6,.2);
  for(let i=0;i<=n;i++){const x=x0+bw*i;
    box(.32,H+.9,1.0,stl,x,(H+.9)/2,zb);for(const dz of[-.45,.45])box(.9,H+.9,.1,stl,x,(H+.9)/2,zb+dz);box(1.7,.45,1.7,hz,x,.22,zb);
    const bm=box(.55,1.5,D,stl,x,H+.2,zc);bm.rotation.x=sl;const st=box(.26,.26,15,stl,x,H-1.6,zb+7);st.rotation.x=-.34;const bk=box(.22,.22,9,stl,x,H-2,zb-3.4);bk.rotation.x=.62;
    extBoxes.push([x-.6,x+.6,zb-.6,zb+.6]);}
  const LL=[];
  for(let i=0;i<n;i++){const cx=x0+bw*(i+.5),w=bw-.25;
    const r=box(w,.16,D,deckM,cx,H+1.05,zc);r.rotation.x=sl;r.castShadow=r.receiveShadow=true;const u=box(w,.04,D-.4,under,cx,H+.95,zc);u.rotation.x=sl;
    box(w,1.35,.3,fas,cx,H+.62+(D/2)*.035,zf+3);box(w,.24,.32,strip,cx,H+.05+(D/2)*.035,zf+3);box(w,.45,.7,stl,cx,H+.55-(D/2)*.035,zb-1.6);
    const t=canvasTex(256,96,(g,W,Hh)=>{g.fillStyle='#262d33';g.fillRect(0,0,W,Hh);g.fillStyle='#ffd23a';g.font='bold 56px sans-serif';g.textAlign='center';g.fillText(`${tag} ${String(first+i).padStart(2,'0')}`,W/2,68);});
    const s=new THREE.Mesh(new THREE.PlaneGeometry(4.4,1.15),new THREE.MeshBasicMaterial({map:t}));s.position.set(cx,H+.66+(D/2)*.035,zf+3.17);scene.add(s);
    for(const dz of[-8,0,8])for(const dx of[-bw/4,bw/4])LL.push([cx+dx,H+.88+(zc+dz-zc)*.035,zc+dz]);
    line(cx-3.5,111,cx+3.5,111,.35,wLineM,-.006);}
  inst(new THREE.BoxGeometry(1.5,.1,.55),lampM,LL);
  const t=canvasTex(1024,112,(g,W,Hh)=>{g.fillStyle='#16283a';g.fillRect(0,0,W,Hh);g.fillStyle='#fff';g.font='bold 60px sans-serif';g.textAlign='center';g.fillText(title,W/2,78);});
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(x1-x0-6,26),2.85),new THREE.MeshBasicMaterial({map:t}));sg.position.set((x0+x1)/2,H+3.1+(D/2)*.035,zf+2.6);scene.add(sg);
  for(const sx of[-1,1])box(.3,2.4,.3,stl,(x0+x1)/2+sx*Math.min(x1-x0-6,26)/2.2,H+1.9+(D/2)*.035,zf+2.5);}
// (옛 F-35 차양 sunshade는 대각선 차양 diagShade로 바뀜)
// F-22 랩터 차양 주기장 (제1 엄체호 단지 아래 빈 주기장): 뒤쪽 기둥 캔틸레버 + 칸마다 둥근 볼트 지붕 + 앞 처마 LED 띠 + 칸 번호 · 대형 간판
function sunshadeR(x0,x1,n,first,title){const bw=(x1-x0)/n,zb=84,zf=107,D=zf-zb,H=10.5,zc=(zb+zf)/2,rise=1.9,stl=M(0x3a434c,.38,.78),fas=M(0x1b2229,.5,.5),gd=M(0xe3b21f,.6,.2);
  const deckT=canvasTex(256,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#98a0a6');gr.addColorStop(.5,'#eef1f3');gr.addColorStop(1,'#98a0a6');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='rgba(60,70,80,.22)';for(let y=0;y<h;y+=16)g.fillRect(0,y,w,2);},[1,4]);
  const deckM=M(0xffffff,.4,.55,{map:deckT,side:THREE.DoubleSide}),ledM=new THREE.MeshBasicMaterial({color:0x6cc8ff});
  for(let i=0;i<=n;i++){const x=x0+bw*i;
    box(.7,H,.7,stl,x,H/2,zb);box(1.1,.5,1.1,stl,x,.25,zb);box(2.2,.35,2.2,gd,x,.18,zb);                 // 기둥 · 베이스 · 노란 보호대
    box(.45,1.3,D+2,stl,x,H+.4,zc+1);                                                                    // 캔틸레버 주보
    const st=box(.3,.3,Math.hypot(12,5.5),stl,x,H-2.75,zb+6);st.rotation.x=-Math.atan2(5.5,12);             // 경사 버팀대 (기둥 → 보)
    const bk=box(.32,.32,Math.hypot(5.5,7.2),stl,x,(H-2.7)/2,zb-2.75);bk.rotation.x=-Math.atan2(7.2,5.5);    // 뒤 버팀대 (땅 → 기둥)
    box(.12,.12,D,ledM,x,H-.28,zc+1);                                                                      // 보 밑 LED 줄
    extBoxes.push([x-.6,x+.6,zb-.6,zb+.6],[x-.3,x+.3,zb-6,zb-.6]);}
  const LL=[];
  for(let i=0;i<n;i++){const cx=x0+bw*(i+.5),w=bw-.5;
    const pg=new THREE.PlaneGeometry(w,D,14,1);pg.rotateX(-PI/2);const pa=pg.attributes.position;for(let k=0;k<pa.count;k++){const u=pa.getX(k)/(w/2);pa.setY(k,rise*(1-u*u));}pg.computeVertexNormals();
    const r=new THREE.Mesh(pg,deckM);r.position.set(cx,H+1.05,zc+1);r.castShadow=r.receiveShadow=true;scene.add(r);
    box(w,1.1,.35,fas,cx,H+.75,zf+2);
    const t=canvasTex(256,96,(g,W,Hh)=>{g.fillStyle='#1b2229';g.fillRect(0,0,W,Hh);g.fillStyle='#7fd0ff';g.font='bold 54px sans-serif';g.textAlign='center';g.fillText(`F-22 ${String(first+i).padStart(2,'0')}`,W/2,68);});
    const s=new THREE.Mesh(new THREE.PlaneGeometry(4.4,1.0),new THREE.MeshBasicMaterial({map:t}));s.position.set(cx,H+.75,zf+2.19);scene.add(s);
    for(const dz of[-9,0,8])LL.push([cx,H+.85+rise,zc+dz]);
    line(cx-3.5,111,cx+3.5,111,.35,wLineM,-.006);line(cx,96,cx,138,.3,yLineM,-.01);}
  inst(new THREE.BoxGeometry(1.6,.1,.6),lampM,LL);
  box(x1-x0+.8,.12,.14,ledM,(x0+x1)/2,H+.14,zf+2.22);box(x1-x0+.8,.08,.12,ledM,(x0+x1)/2,H+1.36,zf+2.22);   // 앞 처마 LED 띠 (위 · 아래)
  const tt=canvasTex(1024,160,(g,W,Hh)=>{g.fillStyle='#0f161c';g.fillRect(0,0,W,Hh);g.fillStyle='#4fb8ff';g.fillRect(0,Hh-10,W,10);g.fillStyle='#fff';g.font='bold 64px sans-serif';g.textAlign='center';g.fillText(title,W/2,90);g.fillStyle='#9fb4c4';g.font='28px sans-serif';g.fillText('ROKAF 11TH FIGHTER WING · F-22 RAPTOR',W/2,136);});
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(30,4.7),new THREE.MeshBasicMaterial({map:tt}));sg.position.set((x0+x1)/2,H+5.2,zf+1.8);scene.add(sg);
  for(const sx of[-1,1])box(.35,3.6,.35,stl,(x0+x1)/2+sx*12,H+2.8,zf+1.6);}
// 2026-12-08: F-22 · F-35 차양 주기장을 대각선(기수 남서쪽) 직육면체 차양으로 — 앞뒤가 트인 드라이브스루: 출격은 앞(남서쪽)으로 바로 나가고, 귀환은 뒤쪽 통로에서 그대로 들어와 주기 (토잉카 후진 없음)
// 지붕: 각형 강관 기둥 6개 + 테두리 보 + 골강판 지붕 + 앞뒤 처마 띠(칸 번호) + 천장 조명. 바닥: 유도선 · 정지선 · 날개 끝 표시
const DG_D=new THREE.Vector2(-Math.SQRT1_2,Math.SQRT1_2),DG_RY=-PI/4;
function diagShade(cx,cz,W,L,tag,no,title){const H=9.6,G=new THREE.Group();G.position.set(cx,0,cz);G.rotation.y=DG_RY;scene.add(G);
  const stl=M(0x3c454e,.4,.75),fas=M(0x1e252c,.55,.45),hz=M(0xe3b21f,.6,.2),led=new THREE.MeshBasicMaterial({color:0x7fd0ff});
  const ribT=canvasTex(256,64,(g,w,h)=>{for(let x=0;x<w;x+=16){const gr=g.createLinearGradient(x,0,x+16,0);gr.addColorStop(0,'#8f9496');gr.addColorStop(.45,'#e2e6e7');gr.addColorStop(1,'#8f9496');g.fillStyle=gr;g.fillRect(x,0,16,h);}},[W/4,1]);
  const rf=box(W,.32,L,M(0xffffff,.42,.6,{map:ribT}),0,H+.55,0,G);rf.castShadow=rf.receiveShadow=true;box(W-.4,.05,L-.4,M(0xb3b8bc,.7,.4),0,H+.37,0,G);
  for(const sz of[-1,1]){box(W+.5,1.1,.35,fas,0,H+.45,sz*(L/2+.1),G);box(W+.5,.16,.38,led,0,H-.05,sz*(L/2+.1),G);}
  for(const sx of[-1,1]){box(.35,1.1,L+.5,fas,sx*(W/2+.1),H+.45,0,G);box(.5,.7,L,stl,sx*(W/2-.4),H-.25,0,G);}
  for(const sx of[-1,1])for(const pz of[-L/2+.6,0,L/2-.6]){box(.55,H,.55,stl,sx*(W/2-.4),H/2,pz,G);box(1.4,.5,1.4,hz,sx*(W/2-.4),.25,pz,G);
    const q=new THREE.Vector3(sx*(W/2-.4),0,pz).applyAxisAngle(new THREE.Vector3(0,1,0),DG_RY);extBoxes.push([cx+q.x-.5,cx+q.x+.5,cz+q.z-.5,cz+q.z+.5]);}
  for(const pz of[-L/3,0,L/3])box(W-1,.4,.3,stl,0,H-.2,pz,G);
  for(const pz of[-L/4,L/4])for(const sx of[-W/4,W/4])box(1.4,.08,.5,lampM,sx,H-.05,pz,G);
  const t=canvasTex(256,96,(g,w,h)=>{g.fillStyle='#1e252c';g.fillRect(0,0,w,h);g.fillStyle='#ffd23a';g.font='bold 58px sans-serif';g.textAlign='center';g.fillText(`${tag} ${String(no).padStart(2,'0')}`,w/2,70);});
  for(const sz of[-1,1]){const s=new THREE.Mesh(new THREE.PlaneGeometry(3.6,.95),new THREE.MeshBasicMaterial({map:t}));s.position.set(0,H+.45,sz*(L/2+.3));if(sz<0)s.rotation.y=PI;G.add(s);}
  if(title){const tt=canvasTex(1024,112,(g,w,h)=>{g.fillStyle='#16283a';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='bold 60px sans-serif';g.textAlign='center';g.fillText(title,w/2,78);});const sg=new THREE.Mesh(new THREE.PlaneGeometry(22,2.4),new THREE.MeshBasicMaterial({map:tt}));sg.position.set(cx,H+2.4,cz);scene.add(sg);for(const sx of[-8,8])box(.25,1.6,.25,stl,cx+sx,H+1.2,cz);}
  const gl=(a,b,c,d,w,m)=>{const p=new THREE.Vector3(a,0,b).applyAxisAngle(new THREE.Vector3(0,1,0),DG_RY),q=new THREE.Vector3(c,0,d).applyAxisAngle(new THREE.Vector3(0,1,0),DG_RY);line(cx+p.x,cz+p.z,cx+q.x,cz+q.z,w,m,-.006);};
  gl(0,-L/2-14,0,L/2+16,.3,yLineM);gl(-4,2.5,4,2.5,.45,wLineM);for(const sx of[-1,1])gl(sx*(W/2-1.6),-L/2+1,sx*(W/2-1.6),L/2-1,.2,wLineM);
  shadows(G);}
// 2026-12-09: F-22 반원형 격납고 — 폭 19m 반원 아치를 벽을 맞대고 한 줄로 이음(19동). 문 없이 앞뒤가 뚫려 있음(앞으로 출격, 뒤로 들어와 귀환). 두께 균일한 얇은 콘크리트 두 겹: 바깥 진한 적갈색 · 안쪽 콘크리트색. 표지판 없음
function f22Hangars(xs,cz,D){const N=xs.length,Pw=N>1?(xs[N-1]-xs[0])/(N-1):19,R=Pw/2,T1=.3,T2=.3,z0=cz-D/2,z1=cz+D/2;
  const outM=M(0x4a1d12,.88,.04,{side:THREE.DoubleSide}),inM=M(0x86837c,.92,0,{side:THREE.DoubleSide});
  const shell=r=>{const g=new THREE.CylinderGeometry(r,r,D,40,1,true,PI/2,PI);g.rotateX(PI/2);return g;};
  const gO=shell(R),gI=shell(R-T1-T2),rO=new THREE.RingGeometry(R-T1,R,40,1,0,PI),rI=new THREE.RingGeometry(R-T1-T2,R-T1,40,1,0,PI);
  xs.forEach(cx=>{const o=new THREE.Mesh(gO,outM);o.position.set(cx,0,cz);o.castShadow=o.receiveShadow=true;scene.add(o);
    const i=new THREE.Mesh(gI,inM);i.position.set(cx,0,cz);i.receiveShadow=true;scene.add(i);
    for(const z of[z0,z1]){const a=new THREE.Mesh(rO,outM);a.position.set(cx,0,z);scene.add(a);const b=new THREE.Mesh(rI,inM);b.position.set(cx,0,z);scene.add(b);}
    line(cx,z0-14,cx,TWZ-12,.3,yLineM,-.006);line(cx-4,cz+2.5,cx+4,cz+2.5,.45,wLineM,-.006);for(const sx of[-1,1])line(cx+sx*(R-1.6),z0+1,cx+sx*(R-1.6),z1-1,.2,wLineM,-.006);});
  for(let k=0;k<=N;k++){const x=xs[0]-R+k*Pw;extBoxes.push([x-.7,x+.7,z0,z1]);box(1.1,.22,D,M(0x6e6a62,.9,0),x,.11,cz);}}   // 아치 발(이웃 격납고와 맞닿는 곳) — 벽 충돌 · 바닥 띠
// 2026-12-08: F-35 차양 — 활주로를 정면으로 보는 일렬 주기 (원래 방향). 한 덩어리로 이어진 '날개 단면' 캔틸레버 지붕: 뒤쪽 Y자 나무 기둥만 받치고 앞은 기둥 없이 트여 있음(앞으로 바로 출격). 귀환은 뒤쪽 z82 통로에서 칸 사이로 들어옴
function wingShade(xs){const N=xs.length,bw=(xs[N-1]-xs[0])/(N-1),x0=xs[0]-bw/2,x1=xs[N-1]+bw/2,len=x1-x0,xm=(x0+x1)/2;
  const sh=new THREE.Shape();sh.moveTo(85.4,8.9);sh.bezierCurveTo(85.2,9.6,86,9.95,87,9.95);sh.bezierCurveTo(96,10.35,104.5,10.7,111.1,11.1);sh.lineTo(111.1,10.95);sh.bezierCurveTo(103.5,10.3,95,9.35,87,8.55);sh.bezierCurveTo(86,8.45,85.5,8.6,85.4,8.9);
  const g=new THREE.ExtrudeGeometry(sh,{depth:len,bevelEnabled:false,curveSegments:10});g.rotateY(-PI/2);g.translate(x1-xm,0,0);
  const skin=M(0xdfe3e6,.35,.55),stl=M(0x2e353c,.4,.75),hz=M(0xe3b21f,.6,.2),led=new THREE.MeshBasicMaterial({color:0x7fd0ff});
  const rf=new THREE.Mesh(g,skin);rf.position.set(xm,0,0);rf.castShadow=rf.receiveShadow=true;scene.add(rf);
  box(len,.08,.12,led,xm,10.93,111.12);box(len,.06,.5,M(0x9fd6ff,.2,.1,{transparent:true,opacity:.55}),xm,10.2,97.5);box(len,.06,.5,M(0x9fd6ff,.2,.1,{transparent:true,opacity:.55}),xm,9.75,92);   // 앞 끝 LED · 채광 띠
  for(const c of[x0,x1]){const e=new THREE.Mesh(new THREE.ShapeGeometry(sh),M(0x3a434b,.5,.6,{side:THREE.DoubleSide}));e.rotation.y=-PI/2;e.position.x=c+(c===x0?-.02:.02);scene.add(e);}   // 양 끝 마감판
  const strut=(a,b,r,m)=>{const v=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=v.length(),c=cyl(r,r*1.15,L,m,10);c.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());c.castShadow=true;scene.add(c);};
  for(let k=0;k<=N;k++){const x=x0+k*bw,z=89;strut([x,0,z],[x,6,z],.42,stl);strut([x,6,z],[x,8.75,86.6],.24,stl);strut([x,6,z],[x,9.5,97],.24,stl);strut([x,9.5,97],[x,10.55,107.5],.08,steelM);
    box(1.5,.5,1.5,hz,x,.25,z);extBoxes.push([x-.6,x+.6,z-.6,z+.6]);}
  xs.forEach((x,i)=>{
    for(const z of[93,101])box(1.6,.08,.5,lampM,x,(z<95?9.35:9.95)-.12,z);
    line(x,72,x,130,.3,yLineM,-.006);line(x-4,106,x+4,106,.45,wLineM,-.006);for(const sx of[-1,1])line(x+sx*(bw/2-1.4),88,x+sx*(bw/2-1.4),110.5,.2,wLineM,-.006);});}
{const E1=APRON_E.filter(a=>a[0]<300),E2=APRON_E.filter(a=>a[0]>300);
  f22Hangars(APRON_C.map(a=>a[0]),92,32);
  wingShade(E1.map(a=>a[0]));wingShade(E2.map(a=>a[0]));}
// 차양 뒤 귀환 통로 (북쪽으로 넓힌 콘크리트 주기장 위 노란 유도선)
line(90,TWZ-12,90,58,.3,yLineM,-.007);line(90,58,-545,58,.3,yLineM,-.007);

// 차량: 연료차 · 견인차 · 소방차
function truck(x,z,ry,body,len,kind){(window.TRKQ=window.TRKQ||[]).push([x,z,ry,len,kind]);   // 2026-12-10: 모양은 ground.js에서 새 디자인 차량(급유차 · 견인차 · 소방차)으로 만듦
  const c=Math.abs(Math.cos(ry))>.5;extBoxes.push(c?[x-1.4,x+1.4,z-len/2,z+len/2]:[x-len/2,x+len/2,z-1.4,z+1.4]);}
truck(25,48,-.4,0xd8a31c,5,'tug');
truck(-1090,100,0,0xd8a31c,5,'tug');
truck(788,118,PI/2,0xd8a31c,8,"tug");truck(860,118,PI/2,0xd8a31c,8,"tug");
// 유류 저장소 (원통형 탱크와 방류벽)
{const tm=M(0xc9ccc8,.5,.4);for(const [x,z] of[[1010,-40],[1040,-40],[1025,-66]]){const t=cyl(11,11,10,tm,28);t.position.set(x,5,z);t.castShadow=t.receiveShadow=true;scene.add(t);const r=cyl(11.2,11.2,.6,M(0x8f9396,.6,.4),28);r.position.set(x,10.3,z);scene.add(r);extBoxes.push([x-11,x+11,z-11,z+11]);}
  box(70,1.4,.6,concM,1025,.7,-12);box(70,1.4,.6,concM,1025,.7,-90);box(.6,1.4,78,concM,990,.7,-51);box(.6,1.4,78,concM,1060,.7,-51);
  const t=canvasTex(512,96,(g,W,H)=>{g.fillStyle='#b3261e';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='bold 54px sans-serif';g.textAlign='center';g.fillText('유류 저장소 · 화기 엄금',W/2,66);});
  const s=new THREE.Mesh(new THREE.PlaneGeometry(10,1.9),new THREE.MeshBasicMaterial({map:t}));s.position.set(1025,2.4,-11.6);scene.add(s);}
// 공항 감시 레이더 (회전)
{box(1.2,14,1.2,steelM,620,7,-25);window.radarHead=new THREE.Group();radarHead.position.set(620,14.6,-25);scene.add(radarHead);
  const dish=new THREE.Mesh(new THREE.CylinderGeometry(4.5,4.5,.3,24,1,true,-.9,1.8),M(0xdfe2e4,.4,.6,{side:THREE.DoubleSide}));dish.rotation.z=PI/2;dish.scale.set(1,1,.35);radarHead.add(dish);
  box(.5,1,.5,steelM,0,-.4,0,radarHead);}
// 비상대기(알러트) 단지: 활주로 서쪽 끝 대각선 방향, 활주로를 향해 45°
//   격납고 2동씩 붙은 두 쌍 + 가운데 조종사 대기실(양옆 격납고로 바로 통하는 문)
const ACX=-1455,ACZ=115,ACR=PI/4,ALERT_X=[-47.5,-22.5,22.5,47.5];
const alertG=new THREE.Group();alertG.position.set(ACX,0,ACZ);alertG.rotation.y=ACR;scene.add(alertG);
const ALC=[];   // 단지 기준 충돌 상자 [x0,x1,z0,z1,y]
const ALDOOR=[],ADOOR=[],ALERT_PANEL=[],aDoor=[0,0,0,0],aDoorT=[0,0,0,0];
const abeaconM=new THREE.MeshStandardMaterial({color:0x550000,emissive:0xff2a1a,emissiveIntensity:.6});
{const G=alertG,gb=(w,h,d,m,x,y,z,col=true)=>{const b=box(w,h,d,m,x,y,z,G);b.castShadow=b.receiveShadow=true;if(col)ALC.push([x-w/2,x+w/2,z-d/2,z+d/2,Math.max(0,y-h/2)]);return b;};
  const roofM=M(0x8b8a84,.8,.1,{map:concTex(.25),normalMap:concN4}),wallA=M(0x9a978f,.85,.05,{map:concTex(.25),normalMap:concN4}),doorA=M(0x8a9095,.5,.55),trimY=M(0xe3b21f,.6,.2),inLamp=new THREE.MeshStandardMaterial({color:0xfff6e0,emissive:0xfff2d6,emissiveIntensity:2.2});
  // 바닥 · 앞마당 · 활주로까지 대각선 유도로 (단지 좌표)
  const fl=(w,d,x,z,m,y=-.008)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m);q.rotation.x=-PI/2;q.position.set(x,y,z);q.receiveShadow=true;G.add(q);};
  fl(128,30,0,0,concMat(128,30),-.006);fl(130,32,0,30,asphMat(130,32),-.01);
  const yl=(x0,z0,x1,z1)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(.3,Math.hypot(x1-x0,z1-z0)),yLineM);q.rotation.x=-PI/2;q.rotation.z=Math.atan2(-(x1-x0),-(z1-z0));q.position.set((x0+x1)/2,.004,(z0+z1)/2);G.add(q);};
  yl(0,16,0,48);ALERT_X.forEach(x=>{yl(x,-6,x,26);yl(x,26,0,40);});
  // 벽: 바깥 ±60, 쌍 사이 ±35, 대기실과 맞닿은 ±10 (문 있음)
  const DZ0=-7.4,DZ1=-4.2;
  for(const x of[-60,-35,-10,10,35,60]){const hasDoor=Math.abs(x)<40;
    if(hasDoor){gb(.5,9,13.5+DZ0,wallA,x,4.5,(-13.5+DZ0)/2);gb(.5,9,13.5-DZ1,wallA,x,4.5,(DZ1+13.5)/2);gb(.5,6.6,DZ1-DZ0,wallA,x,5.7,(DZ0+DZ1)/2,false);
}
    else gb(.5,9,27,wallA,x,4.5,0);}
  const hazT2=canvasTex(256,64,(g,w,h)=>{g.fillStyle='#e3b21f';g.fillRect(0,0,w,h);g.fillStyle='#111';for(let i=-h;i<w+h;i+=40){g.beginPath();g.moveTo(i,h);g.lineTo(i+20,h);g.lineTo(i+20+h,0);g.lineTo(i+h,0);g.fill();}},[3,1]);
  const towerM=M(0x3d4246,.5,.6),hazM=M(0xffffff,.6,.3,{map:hazT2});
  ALERT_X.forEach((x,i)=>{const ro=Math.sign(x)*(Math.abs(x)>40?.25:-.25);gb(25.5,1.4,28,roofM,x+ro,9.7,-.2);gb(25,9,.9,wallA,x,4.5,-13.6);   // 지붕: 이웃 칸 지붕과 겹치지 않게 벽 중심선(±35)에서 만남
    // 뒷벽 배기 루버 (엔진 시동 시 후류 배출)
    box(16,3.2,.3,M(0x2a2e32,.6,.5),x,6.2,-13.1,G);for(let y=4.9;y<7.6;y+=.42)box(15.6,.08,.5,steelM,x,y,-13.0,G);
    // 수직 상승식 방폭문: 양쪽 가이드 타워 + 상단 빔
    for(const sx of[-1,1])gb(1,19,1.75,towerM,x+sx*12,9.5,14.37);   // 가이드 타워: 옆벽 끝(z 13.5)부터 붙고, 이웃 칸 타워와 벽 중심선에서 딱 맞닿음
    gb(25,1.4,1.75,towerM,x,19.2,14.37,false);gb(23,1.6,1,roofM,x,10.1,13.8,false);
    const dt=canvasTex(512,192,(g,w,h)=>{g.fillStyle='#5b6167';g.fillRect(0,0,w,h);g.fillStyle='rgba(0,0,0,.25)';for(let y=0;y<h;y+=24)g.fillRect(0,y,w,3);

});
    const dm=new THREE.Mesh(new THREE.BoxGeometry(23.6,9.6,.5),[doorA,doorA,doorA,doorA,M(0xffffff,.55,.4,{map:dt}),M(0xffffff,.55,.4,{map:dt})]);dm.position.set(x,4.8,14.5);dm.castShadow=dm.receiveShadow=true;G.add(dm);ADOOR.push(dm);
    for(const lz of[-8,-1,6])box(.5,.08,3,inLamp,x,8.85,lz,G);{const pl=new THREE.PointLight(0xfff0d8,1.2,22,1.5);pl.position.set(x,7.5,-5);G.add(pl);}   // 2026-12-10: 천장 조명이 실제로 안을 비춤
    // 바닥 빨간 출격선
    const rl2=new THREE.Mesh(new THREE.PlaneGeometry(.5,28),M(0xb3261e,.7,0));rl2.rotation.x=-PI/2;rl2.position.set(x,.006,0);G.add(rl2);
    // 문 제어반 (안쪽 오른벽 쪽)
    const pg=captureInto(()=>panel(x+10.6,10.8,-PI/2));G.add(pg);ALERT_PANEL.push({i,lx:x+10.1,lz:10.8});
    const pg2=captureInto(()=>panel(x+12.2,17.4,0));G.add(pg2);ALERT_PANEL.push({i,lx:x+12.2,lz:17.4});
    const bc=new THREE.Mesh(new THREE.SphereGeometry(.3,12,8),abeaconM);bc.position.set(x,10.6,-6);G.add(bc);const bc2=bc.clone();bc2.position.set(x-11,11.7,14.5);G.add(bc2);
    gb(1.3,1,2,M(0xd6a41e,.55,.3),x+8.5,.5,6);});
  // 조종사 대기실 (x -10..10, z -12..4): 뒤쪽 출입문, 앞쪽 큰 창, 양옆 격납고로 통하는 문
  const RZ0=-12,RZ1=4,RH=4.2,inM=M(0xa39f97,.85,0),winM=M(0x1a2633,.1,.85,{transparent:true,opacity:.75});
  gb(9,RH,.4,inM,-5.5,RH/2,RZ0);gb(9,RH,.4,inM,5.5,RH/2,RZ0);gb(2,RH-2.4,.4,inM,0,RH-.9,RZ0,false);
  const frM=M(0x40464c,.5,.5),glassM=M(0x9fc3d8,.05,.6,{transparent:true,opacity:.42});
  for(const sg of[-1,1]){gb(8.6,1,.4,inM,sg*5.7,.5,RZ1,false);box(8.4,2.6,.08,winM,sg*5.7,2.3,RZ1,G);ALC.push([sg<0?-10:1.45,sg<0?-1.45:10,RZ1-.2,RZ1+.2,0]);gb(.25,3.6,.35,frM,sg*1.5,1.8,RZ1,false);}
  gb(20,.6,.4,inM,0,RH-.3,RZ1,false);gb(3.2,.25,.4,frM,0,3.62,RZ1,false);
  for(const x of[-8,-4,4,8])gb(.12,2.6,.3,frM,x,2.3,RZ1,false);
  // 출입구: 유리 자동문(앞) + 뒤쪽 자동문, 차양 · 표지 · 발판
  for(const [dz,face] of[[RZ1,1],[RZ0,-1]])for(const sg of[-1,1]){const lf=new THREE.Group();lf.position.set(sg*.7,0,dz+face*.1);G.add(lf);
    box(1.36,3.4,.05,glassM,0,1.74,0,lf);box(.07,3.4,.09,frM,sg*.66,1.74,0,lf);box(.07,3.4,.09,frM,-sg*.66,1.74,0,lf);box(1.4,.08,.09,frM,0,3.42,0,lf);box(1.4,.08,.09,frM,0,.05,0,lf);box(.05,.8,.07,steelM,-sg*.52,1.2,face*.06,lf);
    ALDOOR.push({g:lf,sg,z:dz,o:0});}
  gb(5,.22,2.8,roofM,0,3.95,RZ1+1.4,false);for(const sg of[-1,1])gb(.15,3.9,.15,frM,sg*2.3,1.95,RZ1+2.6,false);
  {const et=canvasTex(512,96,(g,W,H)=>{g.fillStyle='#1f7a3a';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='bold 50px sans-serif';g.textAlign='center';g.fillText('출입구 ENTRANCE',W/2,66);});
    const es=new THREE.Mesh(new THREE.PlaneGeometry(3.4,.64),new THREE.MeshBasicMaterial({map:et}));es.position.set(0,4.12,RZ1+2.82);G.add(es);
    const mat=new THREE.Mesh(new THREE.PlaneGeometry(3,2),M(0x2b2d2f,.95,0));mat.rotation.x=-PI/2;mat.position.set(0,.012,RZ1+1.3);G.add(mat);}
  gb(20.6,.4,16.6,roofM,0,RH+.2,(RZ0+RZ1)/2,false);
  const rf=new THREE.Mesh(new THREE.PlaneGeometry(19.5,15.6),M(0x9a958c,.6,.05));rf.rotation.x=-PI/2;rf.position.set(0,.01,(RZ0+RZ1)/2);G.add(rf);
  for(const x of[-5,5])for(const z of[-8,0])box(1.2,.05,1.2,inLamp,x,RH-.05,z,G);
  const sofaM=M(0x2f4a6b,.8,0),woodM=M(0x7a5a3a,.7,0),lockM=M(0x5e6a74,.5,.5);
  gb(5,.45,1,sofaM,-5,.35,-10.8);gb(5,.8,.25,sofaM,-5,.8,-11.4,false);gb(5,.45,1,sofaM,5,.35,-10.8);gb(5,.8,.25,sofaM,5,.8,-11.4,false);
  gb(3,.08,1.4,woodM,0,.72,-5.5);for(const x of[-1.2,1.2])gb(.08,.7,.08,woodM,x,.36,-5.5,false);
  for(let i=0;i<6;i++){const sx=i<3?-1:1,zz=-11.2+(i%3)*1.0;gb(.6,2,.92,lockM,sx*9.35,1,zz);const h=new THREE.Mesh(new THREE.SphereGeometry(.17,12,8),M(0xd8d2c4,.4,.1));h.position.set(sx*9.35,2.15,zz);G.add(h);}
  // 대기실 양옆 통로 문틀 · 표지 (대기실 → ALERT 2 / ALERT 3)
  for(const [sx,no] of[[-1,2],[1,3]]){const x=sx*10;for(const zz of[DZ0,DZ1])gb(.62,2.45,.14,M(0x40464c,.5,.5),x,1.22,zz,false);
  }
  const bt=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#10161c';g.fillRect(0,0,w,h);g.fillStyle='#f2c230';g.font='bold 34px sans-serif';g.fillText('비상대기 현황 ALERT STATUS',20,44);
    [['ALERT 1','F-15K','공대공','대기'],['ALERT 2','F-15K','공대공','대기'],['ALERT 3','F-15K','공대지','대기'],['ALERT 4','F-15K','공대지','대기']].forEach((r,i)=>{g.fillStyle='#e8edf2';g.font='26px sans-serif';g.fillText(r.slice(0,3).join('   '),20,96+i*40);g.fillStyle='#5be37a';g.fillText(r[3],420,96+i*40);});});
  const sb=new THREE.Mesh(new THREE.PlaneGeometry(3.6,1.8),new THREE.MeshBasicMaterial({map:bt}));sb.position.set(5,2.1,RZ0+.22);G.add(sb);
  {const bx=box(1.1,1.3,.5,M(0x2b2f33,.5,.5),-5,1.1,RZ0+.45,G);const btn=cyl(.2,.2,.12,new THREE.MeshStandardMaterial({color:0x7a0e0a,emissive:0xff2a1a,emissiveIntensity:1.6}),24);btn.rotation.x=PI/2;btn.position.set(-5,1.25,RZ0+.75);G.add(btn);
    const st=canvasTex(256,64,(g,w,h)=>{g.fillStyle='#b3261e';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='bold 38px sans-serif';g.textAlign='center';g.fillText('SCRAMBLE',w/2,46);});const sp=new THREE.Mesh(new THREE.PlaneGeometry(1,.25),new THREE.MeshBasicMaterial({map:st}));sp.position.set(-5,1.9,RZ0+.71);G.add(sp);}
  const red=new THREE.Mesh(new THREE.SphereGeometry(.18,12,8),new THREE.MeshStandardMaterial({color:0x550000,emissive:0xff2a1a,emissiveIntensity:2.5}));red.position.set(0,RH-.3,-3);G.add(red);
  const aL=new THREE.PointLight(0xffeed6,.8,30,1.6);aL.position.set(0,3.6,-4);G.add(aL);}
addCells(ALC,ACX,ACZ,ACR);
alertG.updateMatrixWorld(true);
const ALERT_INTERACT=[...ALERT_PANEL.map(q=>({kind:'adoor',i:q.i,pos:alertG.localToWorld(new THREE.Vector3(q.lx,1.45,q.lz))})),{kind:'scramble',pos:alertG.localToWorld(new THREE.Vector3(-5,1.25,-11.3))}];
const toAL=(x,z)=>{const dx=x-ACX,dz=z-ACZ,c=Math.cos(ACR),sn=Math.sin(ACR);return [dx*c-dz*sn,dx*sn+dz*c];};
function alertBlocked(x,z){const [lx,lz]=toAL(x,z);if(lz<13.5||lz>15.4)return false;for(let i=0;i<4;i++)if(Math.abs(lx-ALERT_X[i])<12.4&&aDoor[i]<.8)return true;return false;}
function updateAlert(raw,now){let moving=false;
  for(let i=0;i<4;i++){if(aDoor[i]!==aDoorT[i]){moving=true;aDoor[i]+=Math.sign(aDoorT[i]-aDoor[i])*raw/6;aDoor[i]=Math.max(0,Math.min(1,aDoor[i]));if(Math.abs(aDoor[i]-aDoorT[i])<1e-3)aDoor[i]=aDoorT[i];}
    ADOOR[i].position.y=4.8+aDoor[i]*9.6;}
  {const [lx,lz]=toAL(pos.x,pos.z);for(const D of ALDOOR){const near=Math.abs(lx)<2.6&&Math.abs(lz-D.z)<3.4;const o0=D.o;D.o=Math.max(0,Math.min(1,D.o+(near?1:-1)*raw*2.2));if(o0===0&&D.o>0)tone(900,1100,.06,'sine',.03);D.g.position.x=D.sg*(.7+D.o*1.3);}}
  abeaconM.emissiveIntensity=(moving||scramble.on)?(Math.floor(now/220)%2?5:.3):.6;
  if(moving&&!scramble.on&&now-alertHorn>1200){alertHorn=now;tone(520,500,.4,'sawtooth',.03);}}
let alertHorn=0;
// 패트리어트 방공 포대 — 미 육군 편제 기준: 다기능 위상배열 레이더(AN/MPQ-65, M860 세미트레일러) · 교전통제소(ECS, M927 5톤 6×6)
// · 발전소(EPP III, HEMTT, 150kW 발전기 2대) · 안테나 마스트(AMG, 5톤) · 발사대 8기(M903, M983 HEMTT 견인 M860) — PAC-2 4발 / PAC-3 16발
{const PX=1240,PZ=-8;   // 활주로 31R 북쪽 · 수송기 계류장 동쪽 콘크리트 바로 위로 옮김
  const camoT=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#4d5534';g.fillRect(0,0,w,h);const C=['#5e4c32','#23271b','#3e4a2b','#5a6440'];
    for(let i=0;i<80;i++){g.fillStyle=C[i%4];g.beginPath();const x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);for(let k=0;k<8;k++)g.lineTo(x+(Math.random()-.5)*150,y+(Math.random()-.5)*100);g.closePath();g.fill();}
    speck(g,w,h,5000,.1);g.fillStyle='rgba(120,100,70,.2)';g.fillRect(0,h*.84,w,h*.16);},[1,1]);
  const od=M(0xffffff,.8,.12,{map:camoT}),odD=M(0x3f4630,.75,.2),dk=M(0x1b1e16,.85,.1),tire=M(0x0a0a0a,.9,0,{envMapIntensity:.3}),hubM=M(0x2f3524,.6,.3),glassD=M(0x141c24,.08,.85),
    capM=M(0xffffff,.75,0,{map:canvasTex(128,128,(q,w,h)=>{q.fillStyle="#d9d2bb";q.fillRect(0,0,w,h);q.strokeStyle="rgba(80,72,55,.55)";q.lineWidth=2;for(let i=0;i<8;i++){const a=i/8*Math.PI*2;q.beginPath();q.moveTo(w/2,h/2);q.lineTo(w/2+Math.cos(a)*w/2,h/2+Math.sin(a)*h/2);q.stroke();}q.beginPath();q.arc(w/2,h/2,w*.18,0,7);q.stroke();q.fillStyle="rgba(60,55,40,.18)";for(let i=0;i<300;i++)q.fillRect(Math.random()*w,Math.random()*h,2,2);})}),canM=M(0xffffff,.72,.15,{map:canvasTex(512,128,(q,w,h)=>{q.fillStyle="#4c5334";q.fillRect(0,0,w,h);for(let x=0;x<w;x+=64){q.fillStyle="rgba(0,0,0,.28)";q.fillRect(x,0,5,h);q.fillStyle="rgba(255,255,255,.07)";q.fillRect(x+5,0,3,h);}q.fillStyle="#c9a227";q.fillRect(w*.83,0,w*.04,h);q.fillStyle="#16170f";q.font="bold 17px sans-serif";q.textAlign="center";q.fillText("GUIDED MISSILE INTERCEPT-AERIAL",w*.42,h*.42);q.font="14px sans-serif";q.fillText("PATRIOT  M903 LCHR  PAC-3 MSE  LOT 0941-26",w*.42,h*.62);q.fillStyle="rgba(30,30,20,.12)";for(let i=0;i<900;i++)q.fillRect(Math.random()*w,Math.random()*h,3,1);})}),metal=M(0x5d6250,.55,.35),lightM=new THREE.MeshStandardMaterial({color:0xfff1c8,emissive:0x2a2210,roughness:.3});
  const all=g=>g.traverse(q=>{if(q.isMesh){q.castShadow=true;q.receiveShadow=true;}});
  const grp=(x,z,ry)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);return g;};
  const wheel=(g,x,z,r)=>wheelPair(g,x,r,z,r,.48,hubM.color.getHex());
  const axle=(g,z,hw=1.05,r=.62)=>{wheel(g,-hw,z,r);wheel(g,hw,z,r);box(hw*2-.4,.16,.16,dk,0,r,z,g);};
  // 대형 전술 트럭 캡 (앞 = +z): 앞유리 · 옆창 · 거울 · 라디에이터 그릴 · 범퍼 · 전조등 · 배기관 · 공기흡입구
  function cab(g,z,w=2.44){const y=1.05;box(w,1.75,2.2,od,0,y+1.15,z,g);box(w-.1,.12,2.1,odD,0,y+2.08,z,g);
    const ws=new THREE.Mesh(new THREE.PlaneGeometry(w-.3,.9),glassD);ws.position.set(0,y+1.55,z+1.11);ws.rotation.x=-.12;g.add(ws);
    for(const s of[-1,1]){const sw=new THREE.Mesh(new THREE.PlaneGeometry(1,.72),glassD);sw.position.set(s*(w/2+.01),y+1.55,z+.35);sw.rotation.y=s*PI/2;g.add(sw);
      box(.06,.45,.25,dk,s*(w/2+.35),y+1.55,z+.95,g);box(.4,.05,.05,dk,s*(w/2+.18),y+1.55,z+.95,g);box(.24,.16,.06,lightM,s*(w/2-.36),y+.35,z+1.42,g);box(.5,.12,.5,dk,s*(w/2-.3),y-.15,z+.9,g);}
    box(w,1.0,.5,odD,0,y+.3,z+1.25,g);for(let i=0;i<6;i++)box(w-.6,.05,.04,dk,0,y+.05+i*.13,z+1.51,g);
    box(w+.1,.28,.3,dk,0,y-.2,z+1.55,g);const ex=cyl(.09,.09,1.7,metal,8);ex.position.set(w/2-.15,y+2.45,z-1.2);g.add(ex);box(.5,1.1,.6,odD,-(w/2-.3),y+.9,z-1.3,g);}
  // M983 HEMTT 견인차 8×8
  function tractor(g,z){box(1.1,.45,8.2,dk,0,1.05,z-3.2,g);cab(g,z);axle(g,z-.1);axle(g,z-1.6);axle(g,z-5.4);axle(g,z-6.9);box(2.3,.25,2.6,metal,0,1.5,z-6.1,g);
    for(const s of[-1,1]){box(.6,.5,1.4,odD,s*1.05,1.35,z-3.2,g);const ft=cyl(.32,.32,1.3,metal,12);ft.rotation.x=PI/2;ft.position.set(s*1.0,1.3,z-4.4);g.add(ft);}}
  // M860 세미트레일러: 거위목(z0 쪽) · 화물대 · 뒤 2축 · 전개된 아웃리거 4개
  function semitrailer(g,z0,z1){const zc=(z0+z1)/2,L=Math.abs(z0-z1),d=Math.sign(z0-z1);box(2.44,.32,L,od,0,1.55,zc,g);box(2.44,.5,2.6,od,0,2.05,z0-d*.9,g);
    axle(g,z1+d*1.4,1.0,.55);axle(g,z1+d*2.6,1.0,.55);
    for(const [sx,zz] of[[-1,z1+d*.6],[1,z1+d*.6],[-1,z0-d*1.2],[1,z0-d*1.2]]){box(.9,.18,.18,metal,sx*1.6,1.45,zz,g);box(.14,1.4,.14,metal,sx*2.0,.75,zz,g);box(.55,.06,.55,dk,sx*2.0,.03,zz,g);}}
  // 토제 방호벽 (사다리꼴 단면 흙둑)
  const bermM=M(0xffffff,1,0,{map:canvasTex(256,256,(q,w,h)=>{q.fillStyle='#66683e';q.fillRect(0,0,w,h);const C=['#7a6a48','#59603a','#86774f','#4d5533'];for(let i=0;i<6000;i++){q.fillStyle=C[i%4];q.fillRect(Math.random()*w,Math.random()*h,2,3);}},[4,1])});
  const bermSh=new THREE.Shape([new THREE.Vector2(-3,0),new THREE.Vector2(3,0),new THREE.Vector2(.7,2.4),new THREE.Vector2(-.7,2.4)]);
  function berm(g,x,z,len,ry){const geo=new THREE.ExtrudeGeometry(bermSh,{depth:len,bevelEnabled:false,curveSegments:1});geo.translate(0,0,-len/2);const m=new THREE.Mesh(geo,bermM);m.position.set(x,0,z);m.rotation.y=ry;m.receiveShadow=m.castShadow=true;g.add(m);}
  // 발사대 M903 (+z = 사격 방향): 견인차 · 트레일러 앞 발전기 · 회전대 · 70° 가까이 세운 캐니스터 팩(거의 수직 발사) · 기립 실린더, 둘레에 U자 방호벽(뒤쪽 진입로)
  function launcher(x,z,ry,pac3){const g=grp(x,z,ry);tractor(g,9.2);semitrailer(g,4.2,-7.8);
    box(2.2,1.2,1.6,odD,0,2.85,4.2,g);for(let i=0;i<5;i++)box(.04,.7,1.3,dk,1.11,2.85,3.6+i*.3,g);box(1.2,1,1,od,-.5,2.2,2.2,g);
    const tt=cyl(1.1,1.2,.35,metal,20);tt.position.set(0,1.88,-5.6);g.add(tt);
    const L=new THREE.Group();L.position.set(0,2.2,-7.2);L.rotation.x=-1.2;g.add(L);const len=pac3?5.3:6.1;
    for(const cx of[-.5,.5])for(const cy of[.52,1.56]){box(.98,.98,len,canM,cx,cy,len/2,L);for(let r=.6;r<len;r+=1.3)box(1.03,1.03,.08,odD,cx,cy,r,L);
      if(pac3){for(const dx of[-.22,.22])for(const dy of[-.22,.22]){const f=new THREE.Mesh(new THREE.CircleGeometry(.17,16),capM);f.position.set(cx+dx,cy+dy,len+.01);L.add(f);}}
      else{const f=new THREE.Mesh(new THREE.CircleGeometry(.42,24),capM);f.position.set(cx,cy,len+.01);L.add(f);}}
    box(2.3,.2,len+.4,metal,0,0,len/2,L);for(const s of[-1,1])box(.16,2.3,.2,metal,s*1.08,1.05,len-.3,L);
    for(const s of[-1,1]){const rm=cyl(.12,.12,4.05,metal,10);rm.position.set(s*.8,2.87,-5.15);rm.rotation.x=-.6;g.add(rm);}
    berm(g,-5.2,1,22,0);berm(g,5.2,1,22,0);berm(g,0,13.8,16,PI/2);all(g);
    addCells([[-1.3,1.3,-8.2,10.6,0],[-2.3,2.3,-7.6,-6.6,0],[-8.2,-2.2,-10,12,0],[2.2,8.2,-10,12,0],[-8.2,8.2,10.8,16.8,0]],x,z,ry);}
  // 레이더 AN/MPQ-65 (+z = 탐색 방향, 전방 120°): 셸터 + 8각 주 배열 · IFF · 부엽 상쇄 · TVM 안테나, 견인차는 떼어 옆에 세움
  function radar(x,z,ry){const g=grp(x,z,ry);semitrailer(g,-6.2,5.8);
    box(2.5,2.6,6.4,od,0,3.0,-.4,g);box(2.56,.12,6.46,odD,0,4.32,-.4,g);for(let i=0;i<4;i++)box(.05,1.8,.9,dk,1.26,3.0,-2.7+i*1.5,g);box(1.1,1.2,.9,odD,-.7,2.4,-4.1,g);
    const A=new THREE.Group();A.position.set(0,3.5,3.4);A.rotation.x=-.38;g.add(A);box(3.5,3.6,.5,odD,0,0,0,A);
    const arr=canvasTex(512,512,(q,w,h)=>{q.fillStyle='#3b4231';q.fillRect(0,0,w,h);q.fillStyle='#262b20';for(let y=4;y<h;y+=9)for(let xx=(y/9|0)%2?4:8;xx<w;xx+=9)q.fillRect(xx,y,4,4);});
    const face=new THREE.Mesh(new THREE.CircleGeometry(1.58,8),M(0xffffff,.7,.2,{map:arr}));face.position.z=.26;face.rotation.z=PI/8;A.add(face);
    const ring=new THREE.Mesh(new THREE.RingGeometry(1.58,1.7,8),dk);ring.position.z=.27;ring.rotation.z=PI/8;A.add(ring);
    box(1.4,.32,.12,M(0xffffff,.7,.2,{map:arr}),0,1.55,.3,A);for(const sx of[-1,1])box(.38,.38,.14,M(0xffffff,.7,.2,{map:arr}),sx*1.45,-1.45,.3,A);
    const tvm=new THREE.Mesh(new THREE.CircleGeometry(.26,16),M(0x262b20,.6,.2));tvm.position.set(1.35,1.35,.3);A.add(tvm);box(2.4,.5,1.0,metal,0,-1.95,-.35,A);
    for(const sx of[-1,1]){const st=box(.16,2.2,.16,metal,sx*1.2,2.2,2.6,g);st.rotation.x=.35;}
    berm(g,-5,0,18,0);berm(g,5,0,18,0);all(g);addCells([[-1.4,1.4,-7.6,6.4,0],[-1.9,1.9,2.6,4.6,0],[-8,-2,-9,9,0],[2,8,-9,9,0]],x,z,ry);
    const t=grp(x+12,z+16,ry+.25);tractor(t,4);all(t);addCells([[-1.4,1.4,-4.4,5.8,0]],x+12,z+16,ry+.25);}
  // M927 5톤 6×6
  function truck5(g,z){box(1.0,.4,7.4,dk,0,.95,z-3,g);cab(g,z,2.4);axle(g,z-.2,1.0,.55);axle(g,z-4.6,1.0,.55);axle(g,z-5.9,1.0,.55);}
  function ecs(x,z,ry){const g=grp(x,z,ry);truck5(g,2.8);box(2.2,2.1,3.7,od,0,2.55,-2.6,g);box(2.26,.1,3.76,odD,0,3.65,-2.6,g);box(.05,1.7,.85,dk,1.11,2.4,-2.2,g);box(.6,.5,.45,metal,-.6,3.9,-3.8,g);
    box(.9,.7,.4,odD,0,2.2,-4.65,g);for(const ax of[-.8,.8]){const w=cyl(.03,.03,3.2,metal,6);w.position.set(ax,5.2,-1.2);g.add(w);}box(.8,.2,.5,metal,1.4,.5,-2.2,g);
    all(g);addCells([[-1.3,1.3,-5,4.4,0]],x,z,ry);}
  function epp(x,z,ry){const g=grp(x,z,ry);box(1.1,.45,8,dk,0,1.05,-3.2,g);cab(g,1.2);axle(g,1.1);axle(g,-.4);axle(g,-4.6);axle(g,-6.1);
    for(const zz of[-2.3,-5.3]){box(2.3,1.7,2.6,od,0,2.4,zz,g);for(const sx of[-1,1])for(let i=0;i<8;i++)box(.04,1.2,.12,dk,sx*1.16,2.4,zz-1+i*.28,g);const st=cyl(.1,.1,.9,metal,8);st.position.set(.7,3.6,zz);g.add(st);}
    for(const sx of[-1,1]){const ft=cyl(.35,.35,1.4,metal,12);ft.rotation.x=PI/2;ft.position.set(sx*1.05,1.3,-.9);g.add(ft);}all(g);addCells([[-1.4,1.4,-7.2,2.8,0]],x,z,ry);}
  function amg(x,z,ry){const g=grp(x,z,ry);truck5(g,2.8);box(2.2,1.2,3.6,od,0,2,-2.6,g);
    for(const [mx,h] of[[-.6,26],[.6,22]]){const mz=-4;for(let y=1;y<h;y+=1.4)box(.32,.04,.32,metal,mx,2+y,mz,g);for(const dx of[-.16,.16])for(const dz of[-.16,.16])box(.04,h,.04,metal,mx+dx,2+h/2,mz+dz,g);
      const d=new THREE.Mesh(new THREE.CylinderGeometry(.9,.25,.5,18,1,true),M(0xc8c6b8,.6,.3,{side:THREE.DoubleSide}));d.rotation.x=PI/2;d.position.set(mx,2+h,mz-.6);g.add(d);}
    for(const [sx,zz] of[[-1,0],[1,0],[-1,-5],[1,-5]]){box(.14,1.2,.14,metal,sx*1.7,.6,zz,g);box(.5,.05,.5,dk,sx*1.7,.03,zz,g);}all(g);addCells([[-1.3,1.3,-5,4.4,0]],x,z,ry);}
  // 위장망 (장대에 걸쳐 드리운 그물)
  const netT=canvasTex(256,256,(q,w,h)=>{q.clearRect(0,0,w,h);const C=['rgba(70,82,48,.95)','rgba(92,78,52,.95)','rgba(40,46,30,.95)'];for(let i=0;i<900;i++){q.fillStyle=C[i%3];q.beginPath();q.ellipse(Math.random()*w,Math.random()*h,6+Math.random()*10,3+Math.random()*5,Math.random()*PI,0,PI*2);q.fill();}},[3,3]);
  const netM=new THREE.MeshStandardMaterial({map:netT,transparent:true,alphaTest:.3,side:THREE.DoubleSide,roughness:1});
  function camoNet(x,z,w,d,h,ry){const geo=new THREE.PlaneGeometry(w,d,20,20),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){const u=p.getX(i)/(w/2),v=p.getY(i)/(d/2),k=Math.min(1,(1-Math.max(Math.abs(u),Math.abs(v)))/.2);p.setZ(i,h*k+.25*Math.sin(u*9)*Math.cos(v*7)*k);}
    geo.computeVertexNormals();const m=new THREE.Mesh(geo,netM);m.rotation.x=-PI/2;const g=grp(x,z,ry);g.add(m);m.castShadow=true;
    for(const [px,pz] of[[-w*.3,-d*.3],[w*.3,-d*.3],[-w*.3,d*.3],[w*.3,d*.3]]){const pole=cyl(.05,.05,h,metal,6);pole.position.set(px,h/2,pz);g.add(pole);}}
  const cable=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),c=cyl(.035,.035,L,dk,6);c.rotation.z=PI/2;c.rotation.y=-Math.atan2(z1-z0,x1-x0);c.position.set((x0+x1)/2,.04,(z0+z1)/2);scene.add(c);};
  pave(PX,PZ,210,144,M(0xffffff,.95,0,{map:canvasTex(256,256,(q,w,h)=>{q.fillStyle='#8a8676';q.fillRect(0,0,w,h);speck(q,w,h,9000,.25);stain(q,w,h,14,'rgba(70,62,46,A)',.25);},[30,20])}),-.016);
  // 배치: 레이더 중앙(북쪽을 향함) · 발사대 8기 부채꼴 · 뒤쪽 ECS · EPP · AMG
  // 새 배치: 발사대 6기 — 서쪽 줄 3기는 북쪽을 향하고, 동쪽 줄 3기는 서쪽을 향함. 레이더(AN/MPQ-65)는 남서쪽 구석에서 북서쪽을 감시
  // 서쪽 절반 = 패트리어트 포대: 레이더 · 발사대 6기(모두 PAC-3 캐니스터) 2줄 · ECS · EPP · AMG
  radar(PX-62,PZ+26,-PI*.75);
  // 2026-12-08 사령관 배치: 발사대 8기 (모두 PAC-3) — 서쪽 2기는 북서쪽, 위쪽 4기는 북쪽, 그 아래 동쪽 2기는 북동쪽을 향함 (사드 포대 삭제)
  for(const [x,z] of[[PX-70.4,PZ-25.85],[PX-49.3,PZ-38.05]])launcher(x,z,PI*7/6,true);   // 앞 둑이 한 줄(북에서 서쪽으로 30도 기운 선)에 딱 맞게
  for(const x of[PX+2,PX+28,PX+54,PX+80])launcher(x,PZ-50,PI,true);
  for(const [x,z] of[[PX+57.04,PZ+9.56],[PX+80.09,PZ+32.61]])launcher(x,z,PI*.75,true);   // 앞 둑이 45도 선에 딱 맞게
  ecs(PX-24,PZ+40,PI*.97);epp(PX-46,PZ+52,PI);amg(PX-90,PZ+52,PI*1.05);
  camoNet(PX-24,PZ+39,7,13,3.9,0);camoNet(PX-46,PZ+50,7,13,4.1,0);
  cable(PX-24,PZ+34,PX-58,PZ+28);cable(PX-46,PZ+46,PX-58,PZ+32);cable(PX-28,PZ+40,PX-42,PZ+46);cable(PX-28,PZ+40,PX-88,PZ+48);
  // 울타리 · 출입 통제 표지 · 초소
  {const F=[];for(let x=PX-105;x<=PX+105;x+=4){F.push([x,1.25,PZ-72],[x,1.25,PZ+72]);}for(let z=PZ-72;z<=PZ+72;z+=4){F.push([PX-105,1.25,z],[PX+105,1.25,z]);}
    inst(new THREE.BoxGeometry(.08,2.5,.08),steelM,F);
    for(const [cx,cz,w,ry] of[[PX,PZ-72,210,0],[PX-105,PZ,144,PI/2],[PX+105,PZ,144,PI/2],[PX-57.5,PZ+72,95,0],[PX+57.5,PZ+72,95,0]]){const n=new THREE.Mesh(new THREE.PlaneGeometry(w,2.4),M(0x8a9096,.7,.5,{transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}));n.position.set(cx,1.25,cz);n.rotation.y=ry;scene.add(n);}
    addCells([[PX-105,PX+105,PZ-72.3,PZ-71.7,0],[PX-105.3,PX-104.7,PZ-72,PZ+72,0],[PX+104.7,PX+105.3,PZ-72,PZ+72,0],[PX-105,PX-10,PZ+71.7,PZ+72.3,0],[PX+10,PX+105,PZ+71.7,PZ+72.3,0]],0,0,0);
    const t=canvasTex(512,160,(q,w,h)=>{q.fillStyle='#22313f';q.fillRect(0,0,w,h);q.fillStyle='#fff';q.font='bold 50px sans-serif';q.textAlign='center';q.fillText('패트리어트 방공 포대',w/2,66);q.fillStyle='#f2c230';q.font='bold 34px sans-serif';q.fillText('방공구역 · 인가자 외 출입 통제',w/2,122);});
    const t2=canvasTex(512,160,(q,w,h)=>{q.fillStyle='#22313f';q.fillRect(0,0,w,h);q.fillStyle='#fff';q.font='bold 50px sans-serif';q.textAlign='center';q.fillText('사드(THAAD) 포대',w/2,66);q.fillStyle='#f2c230';q.font='bold 34px sans-serif';q.fillText('방공구역 · 인가자 외 출입 통제',w/2,122);});
    for(const [tx,sx] of[[t,PX-30],[t,PX+30]]){const sg=new THREE.Mesh(new THREE.PlaneGeometry(6,1.9),new THREE.MeshBasicMaterial({map:tx}));sg.position.set(sx,2.4,PZ+72.4);scene.add(sg);box(.12,1.6,.12,steelM,sx-2,.8,PZ+72.4);box(.12,1.6,.12,steelM,sx+2,.8,PZ+72.4);}
    const gh=grp(PX-16,PZ+64,0);box(2.4,2.6,2.4,M(0x8f8a76,.85,0),0,1.3,0,gh);box(2.8,.2,2.8,odD,0,2.7,0,gh);box(2.42,.8,1.6,glassD,0,1.8,.2,gh);all(gh);addCells([[-1.3,1.3,-1.3,1.3,0]],PX-16,PZ+64,0);
    const bar=box(8,.1,.1,M(0xd23a2a,.5,.2),PX-5,1,PZ+76);}
  }
