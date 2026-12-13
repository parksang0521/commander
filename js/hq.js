/* ---------- 작전본부 · 합참의장실 (게임 시작 위치) — 합참의장 대장 ★★★★ ---------- */
const HQ={x:-146,z:6};   // 비행단 본부: 제102전투비행대대 본부 바로 서쪽, 나란히 (둘 다 남쪽 활주로를 봄)
let hqBoard=null;
const taegukTex=()=>canvasTex(300,200,(q,w,h)=>{q.fillStyle='#fff';q.fillRect(0,0,w,h);q.save();q.translate(w/2,h/2);q.rotate(Math.atan2(2,3));q.fillStyle='#c60c30';q.beginPath();q.arc(0,0,h/4,PI,0);q.fill();q.fillStyle='#003478';q.beginPath();q.arc(0,0,h/4,0,PI);q.fill();
  q.fillStyle='#c60c30';q.beginPath();q.arc(-h/8,0,h/8,0,PI*2);q.fill();q.fillStyle='#003478';q.beginPath();q.arc(h/8,0,h/8,0,PI*2);q.fill();q.restore();
  q.fillStyle='#000';const tri=(cx,cy,ang,pat)=>{q.save();q.translate(cx,cy);q.rotate(ang);pat.forEach((b,i)=>{const y=(i-1)*13;if(b)q.fillRect(-22,y-4,44,8);else{q.fillRect(-22,y-4,19,8);q.fillRect(3,y-4,19,8);}});q.restore();};
  tri(w/2-95,h/2-62,-Math.atan2(2,3)+PI/2,[1,1,1]);tri(w/2+95,h/2+62,-Math.atan2(2,3)+PI/2,[0,0,0]);tri(w/2+95,h/2-62,Math.atan2(2,3)+PI/2,[0,1,0]);tri(w/2-95,h/2+62,Math.atan2(2,3)+PI/2,[1,0,1]);});
const starP=(q,cx,cy,r)=>{q.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,rr=i%2?r*.42:r;q.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);}q.closePath();q.fill();};
// 장성기: 빨간 바탕에 흰 별 넷 (대장 · 합참의장)
const twoStarTex=()=>canvasTex(300,200,(q,w,h)=>{q.fillStyle='#b5161e';q.fillRect(0,0,w,h);q.fillStyle='#e7c24a';q.fillRect(0,0,w,8);q.fillRect(0,h-8,w,8);q.fillStyle='#fff';for(const dx of[-99,-33,33,99])starP(q,w/2+dx,h/2,28);});
{const X=HQ.x,Z=HQ.z,W2=14,D2=6,H=4.2,T=.3;
  const wallM=M(0xd9d2c4,.85,0),inM=M(0xd8cfbd,.92,0),woodM=M(0x6b4528,.5,.05),darkW=M(0x3a2514,.45,.05),floorM=M(0x7d5d3e,.55,0,{map:canvasTex(256,256,(g,w,h)=>{for(let i=0;i<16;i++){const v=110+(Math.random()*30|0);g.fillStyle=`rgb(${v+20},${v-10},${v-40})`;g.fillRect(0,i*16,w,15);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(Math.random()*w,i*16,2,16);}},[4,4])}),
    carpetM=M(0x1d3152,.95,0),tileM=M(0xcfcac0,.4,.05),glassM=new THREE.MeshStandardMaterial({color:0xa9cde0,roughness:.05,metalness:.5,transparent:true,opacity:.25,side:THREE.DoubleSide}),
    leatherM=M(0x1c1b1d,.45,.1),goldM=M(0xd0a53c,.3,.85),stl=M(0x9aa1a7,.4,.7),blk=M(0x15181c,.4,.3);
  const wall=(x0,x1,z0,z1,y0=0,y1=H,m=wallM,col=true)=>{const b=box(x1-x0,y1-y0,z1-z0,m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);b.castShadow=b.receiveShadow=true;if(col)extBoxes.push([x0,x1,z0,z1]);return b;};
  const solid=(w,h,d,m,x,y,z,col)=>{const b=box(w,h,d,m,x,y,z);b.castShadow=b.receiveShadow=true;if(col)extBoxes.push([x-w/2,x+w/2,z-d/2,z+d/2]);return b;};
  const plane=(w,h,mat,x,y,z,ry)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);p.position.set(x,y,z);p.rotation.y=ry;scene.add(p);return p;};
  const zb=Z-D2,zf=Z+D2,xw=X-W2,xe=X+W2,xp=X+2;   // 북쪽 벽 · 남쪽(활주로 쪽) 벽 · 서 · 동 · 칸막이
  // 바깥 벽 · 지붕
  wall(xw-T,xe+T,zb-T,zb);wall(xw-T,xw,zb,zf);wall(xe,xe+T,zb,zf);
  wall(xw-T,xp,zf,zf+T,0,1,wallM);wall(xw-T,xp,zf,zf+T,3,H,wallM,false);box(xp-xw,2,.06,glassM,(xw+xp)/2,2,zf+.15);   // 비행단장실 통창 (활주로 쪽)
  for(let x=xw+2;x<xp;x+=2.3)solid(.12,2,.2,blk,x,2,zf+.15,false);
  wall(xp,X+7,zf,zf+T);wall(X+9.4,xe+T,zf,zf+T);wall(X+7,X+9.4,zf,zf+T,2.7,H,wallM,false);box(2.4,2.7,.05,glassM,X+8.2,1.35,zf+.5).visible=false;
  wall(xp,xp+.2,zb,Z-1.2,0,H,inM);wall(xp,xp+.2,Z+1.2,zf,0,H,inM);wall(xp,xp+.2,Z-1.2,Z+1.2,2.6,H,inM,false);
  solid(xe-xw+2*T,.25,zf-zb+2*T,M(0x8b8781,.9,0),X,H+.12,Z,false);solid(xe-xw+2*T+.4,.6,.3,wallM,X,H+.5,zf+T+.05,false);solid(xe-xw+2*T+.4,.6,.3,wallM,X,H+.5,zb-T-.05,false);
  solid(xe-xw-.2,.04,zf-zb-.2,inM,X,H-.03,Z,false);
  // 바닥
  solid(xp-xw,.04,zf-zb,floorM,(xw+xp)/2,.02,Z,false);solid(xe-xp,.04,zf-zb,tileM,(xp+xe)/2,.02,Z,false);solid(7.5,.02,6,carpetM,X-9.2,.05,Z,false);
  PAVES.push([xw,xe,zb,zf]);
  // 천장 조명
  const lampE=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xfff4e0,emissiveIntensity:.9});
  for(const [x,z] of[[X-10,Z-2.5],[X-10,Z+2.5],[X-5,Z-2.5],[X-5,Z+2.5],[X-1,Z],[X+6,Z-2.5],[X+6,Z+2.5],[X+11,Z]])box(1.4,.05,.6,lampE,x,H-.07,z);
  const pl=new THREE.PointLight(0xfff0d8,1.6,32,1.4);pl.position.set(X-6,H-.6,Z);scene.add(pl);
  // 비행단장 책상 (집무 책상: 의자에 앉으면 방 안쪽 · 출입문을 봄)
  const dx=X-9.5;solid(1.2,.06,2.8,darkW,dx,.76,Z,true);solid(1.05,.72,.5,woodM,dx,.37,Z-1.1);solid(1.05,.72,.5,woodM,dx,.37,Z+1.1);solid(.05,.6,1.7,woodM,dx+.5,.42,Z);
  solid(.03,.05,2.8,goldM,dx+.6,.73,Z,false);
  const ch=new THREE.Group();ch.position.set(X-10.9,0,Z);scene.add(ch);box(.62,.12,.62,leatherM,0,.5,0,ch);box(.14,.95,.66,leatherM,-.32,1.02,0,ch);box(.06,.45,.06,stl,0,.25,0,ch);box(.6,.04,.06,stl,0,.03,0,ch);box(.06,.04,.6,stl,0,.03,0,ch);
  // 모니터 · 키보드(지휘 통제 단말기) · 빨간 비상 전화 · 명패
  const scr=canvasTex(256,160,(g,w,h)=>{g.fillStyle='#0b1f33';g.fillRect(0,0,w,h);g.fillStyle='#3fa9ff';g.font='bold 18px sans-serif';g.fillText('C4I 지휘통제체계',12,26);g.fillStyle='#8fd3ff';g.font='14px sans-serif';['합참 작전 현황','편대 편성 · 출격 · 귀환','알러트 대기: 4개 편대'].forEach((s,i)=>g.fillText(s,14,58+i*26));g.strokeStyle='#3fa9ff';g.strokeRect(6,6,w-12,h-12);});
  const mz=Z+.95;box(.05,.5,.8,blk,dx-.1,1.1,mz);const mon=plane(.74,.44,new THREE.MeshBasicMaterial({map:scr,toneMapped:false}),dx-.13,1.1,mz,-PI/2);box(.05,.3,.05,blk,dx-.06,.88,mz);
  box(.22,.02,.5,blk,dx-.05,.8,Z+.3);
  box(.24,.08,.18,M(0xb3121b,.35,.2),dx-.1,.83,Z-.95);box(.06,.05,.2,M(0x8e0d14,.35,.2),dx-.1,.9,Z-.95);
  const npT=canvasTex(512,128,(g,w,h)=>{g.fillStyle='#14233a';g.fillRect(0,0,w,h);g.fillStyle='#e9c75a';for(const sx of[28,60,92,124])starP(g,sx,64,16);g.font='bold 40px sans-serif';g.fillText('합참의장 · 대장',156,60);g.font='24px sans-serif';g.fillStyle='#cfd8e0';g.fillText('합동참모본부',158,100);});
  const np=plane(.7,.18,new THREE.MeshBasicMaterial({map:npT}),dx+.42,.88,Z-.5,PI/2);np.rotation.x=0;box(.06,.16,.7,goldM,dx+.38,.86,Z-.5);
  for(let i=0;i<3;i++)box(.22,.03,.3,M([0xf3f0e7,0xdcd6c6,0x9bb5d0][i],.9,0),dx-.25,.8+i*.03,Z-.35-i*.04);
  HQ.desk={kind:'hqdesk',pos:new THREE.Vector3(dx-.1,1,Z+.6)};HQ.phone={kind:'hqphone',pos:new THREE.Vector3(dx-.1,.95,Z-.95)};
  // 뒤쪽 벽: 태극기 · 장성기(★★★★) · 비행단 문장
  for(const [z,tx] of[[Z+1.9,taegukTex()],[Z-1.9,twoStarTex()]]){const p=cyl(.03,.03,2.7,goldM,8);p.position.set(xw+.7,1.35,z);scene.add(p);const tp=new THREE.Mesh(new THREE.SphereGeometry(.06,8,6),goldM);tp.position.set(xw+.7,2.72,z);scene.add(tp);
    const f=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1,8,1),new THREE.MeshStandardMaterial({map:tx,side:THREE.DoubleSide,roughness:.85}));f.position.set(xw+.72,2.05,z+(z<Z?.78:-.78));f.rotation.y=PI/2;if(z<Z)f.scale.x=-1;scene.add(f);
    const ps=f.geometry.attributes.position;for(let i=0;i<ps.count;i++)ps.setZ(i,Math.sin(ps.getX(i)*5)*.05);ps.needsUpdate=true;solid(.4,.06,.4,goldM,xw+.7,.03,z,false);}
  const emT=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#0f2340';g.beginPath();g.arc(w/2,h/2,240,0,PI*2);g.fill();g.strokeStyle='#d6ad45';g.lineWidth=14;g.stroke();
    g.fillStyle='#d6ad45';g.beginPath();g.moveTo(w/2,120);g.lineTo(w/2+40,250);g.lineTo(w/2+190,300);g.lineTo(w/2+40,300);g.lineTo(w/2+70,390);g.lineTo(w/2,350);g.lineTo(w/2-70,390);g.lineTo(w/2-40,300);g.lineTo(w/2-190,300);g.lineTo(w/2-40,250);g.closePath();g.fill();
    g.fillStyle='#fff';g.font='bold 40px sans-serif';g.textAlign='center';g.fillText('제11전투비행단',w/2,450);g.font='bold 28px sans-serif';g.fillText('11th FIGHTER WING',w/2,96);});
  plane(1.6,1.6,new THREE.MeshStandardMaterial({map:emT,roughness:.5}),xw+.03,2.6,Z,PI/2);
  // 작전 상황판 (북쪽 벽, 실시간)
  const bc=document.createElement('canvas');bc.width=1024;bc.height=448;const bt=new THREE.CanvasTexture(bc);bt.encoding=THREE.sRGBEncoding;
  solid(6.6,2.9,.12,blk,X-5.6,2.15,zb+.07,false);const bp=plane(6.3,2.7,new THREE.MeshBasicMaterial({map:bt,toneMapped:false}),X-5.6,2.15,zb+.14,0);
  hqBoard={c:bc,tex:bt,t:-1e9};HQ.board={kind:'hqboard',pos:new THREE.Vector3(X-5.6,1.8,zb+.2)};
  // 회의 탁자 · 의자
  solid(4.4,.06,1.5,woodM,X-5.6,.75,Z-2.4,true);solid(4,.7,.08,darkW,X-5.6,.38,Z-2.4);
  for(const sz of[-1,1])for(let i=0;i<3;i++){const g=new THREE.Group();g.position.set(X-7+i*1.4,0,Z-2.4+sz*1.1);g.rotation.y=sz>0?0:PI;scene.add(g);box(.5,.1,.5,leatherM,0,.48,0,g);box(.5,.6,.08,leatherM,0,.82,.26,g);box(.05,.45,.05,stl,0,.24,0,g);}
  // 소파 · 탁자 (창가)
  solid(2.6,.45,.85,M(0x4a3428,.7,.05),X-5.6,.23,Z+3.4,true);solid(2.6,.6,.2,M(0x4a3428,.7,.05),X-5.6,.65,Z+3.0,false);for(const sx of[-1,1])solid(.2,.6,.85,M(0x4a3428,.7,.05),X-5.6+sx*1.3,.4,Z+3.4,false);
  solid(1.4,.06,.7,glassM,X-5.6,.45,Z+4.6,true);solid(1.2,.4,.06,stl,X-5.6,.22,Z+4.6,false);
  // 책장 (칸막이 벽)
  solid(.45,2.4,3.4,woodM,xp-.25,1.2,Z-3.9,true);for(let r=0;r<4;r++){for(let i=0;i<10;i++){const h=.3+Math.random()*.08;box(.3,h,.22,M([0x7a1d1d,0x23324a,0x2f4a2a,0x6e5b3a,0x1f1f24][(i+r)%5],.8,0),xp-.3,.25+r*.55+h/2,Z-5.4+i*.3);}}
  // 화분 · 벽시계
  for(const [x,z] of[[xw+.6,zf-.6],[xp-.6,zf-.6],[xw+.6,zb+.6]]){const p=cyl(.28,.22,.55,M(0x3d3d3d,.6,.2),12);p.position.set(x,.28,z);scene.add(p);const l=new THREE.Mesh(new THREE.SphereGeometry(.55,10,8),M(0x2f6b2f,.9,0));l.position.set(x,1.1,z);l.scale.set(1,1.5,1);scene.add(l);extBoxes.push([x-.35,x+.35,z-.35,z+.35]);}
  const clk=new THREE.Mesh(new THREE.CircleGeometry(.32,24),new THREE.MeshBasicMaterial({map:canvasTex(128,128,(g,w,h)=>{g.fillStyle='#fff';g.beginPath();g.arc(64,64,62,0,PI*2);g.fill();g.strokeStyle='#222';g.lineWidth=5;g.stroke();g.fillStyle='#222';for(let i=0;i<12;i++){const a=i*PI/6;g.fillRect(64+Math.cos(a)*50-2,64+Math.sin(a)*50-2,4,4);}g.lineWidth=4;g.beginPath();g.moveTo(64,64);g.lineTo(64,28);g.moveTo(64,64);g.lineTo(90,70);g.stroke();})}));
  clk.position.set(xp-.01,3.2,Z+3.4);clk.rotation.y=-PI/2;scene.add(clk);
  // 로비: 안내 데스크 · 비행단 표어
  solid(3,1.05,.7,woodM,X+8.2,.53,Z-3.2,true);solid(3.1,.05,.8,darkW,X+8.2,1.07,Z-3.2,false);
  plane(7,1.2,new THREE.MeshBasicMaterial({map:canvasTex(1024,176,(g,w,h)=>{g.fillStyle='#14233a';g.fillRect(0,0,w,h);g.fillStyle='#e9c75a';g.font='bold 74px sans-serif';g.textAlign='center';g.fillText('제11전투비행단 본부',w/2,82);g.fillStyle='#cfd8e0';g.font='bold 44px sans-serif';g.fillText('영공 수호 · 필승 공군',w/2,146);})}),X+8.2,2.8,zb+.04,0);
  plane(1.3,.5,new THREE.MeshBasicMaterial({map:canvasTex(256,96,(g,w,h)=>{g.fillStyle='#14233a';g.fillRect(0,0,w,h);g.fillStyle='#e9c75a';g.font='bold 40px sans-serif';g.textAlign='center';g.fillText('합참의장실 ★★★★',w/2,62);})}),xp+.22,2.9,Z,PI/2);
  // 바깥: 현판 · 국기 게양대
  {const t=textPlane('제11전투비행단 본부',10,1.3,'#14233a','#fff');t.position.set(X+8.2,3.45,zf+T+.02);scene.add(t);}
  for(const [fx,tx] of[[X-4,taegukTex()],[X,twoStarTex()]]){const pole=cyl(.07,.09,10,stl,8);pole.position.set(fx,5,zf+8);scene.add(pole);
    const fl=new THREE.Mesh(new THREE.PlaneGeometry(3,2,10,1),new THREE.MeshStandardMaterial({map:tx,side:THREE.DoubleSide,roughness:.8}));fl.position.set(fx+1.55,8.8,zf+8);scene.add(fl);FLAGS.push(fl);}
  pave(X+8.2,zf+7,3,14,M(0xbdb7aa,.85,0),.012);
  // 웅장한 외관: 본관 2·3층 + 중앙 탑(문장) + 좌우 날개동 + 정문 포치(흰 기둥) + 앞 광장 (제102전투비행대대 본부와 마주봄)
  {const wt=canvasTex(512,256,(g,W,Hh)=>{g.fillStyle='#ddd6c8';g.fillRect(0,0,W,Hh);for(let i=0;i<10;i++)for(let j=0;j<2;j++){const px=i*W/10+9,py=j*Hh/2+20,ww=W/10-18,hh=Hh/2-44;g.fillStyle='#2b3946';g.fillRect(px,py,ww,hh);g.fillStyle='rgba(170,200,225,.38)';g.fillRect(px+2,py+2,ww/2-3,hh-4);g.fillStyle='#b9b1a1';g.fillRect(px-4,py+hh,ww+8,7);}stain(g,W,Hh,8,'rgba(90,85,75,A)',.1);},[3,1]);
    const um=M(0xffffff,.85,.05,{map:wt}),rm=M(0x8d8a84,.9,0),cm=M(0xefe9dd,.55,.05),W0=2*W2+2*T,D0=2*D2+2*T,UH=7;
    solid(W0,UH,D0,[um,um,rm,rm,um,um],X,H+.25+UH/2,Z,false);solid(W0+1.6,.7,D0+1.6,rm,X,H+.25+UH+.2,Z,false);solid(W0+.8,.35,D0+.8,cm,X,H+.3,Z,false);
    const TW=11,TH=8;solid(TW,TH,D0+.4,[um,um,rm,rm,um,um],X+8.2,H+.25+UH+TH/2,Z,false);solid(TW+1.4,.8,D0+1.8,rm,X+8.2,H+UH+TH+.6,Z,false);
    for(const sz of[1,-1])plane(5.2,5.2,new THREE.MeshStandardMaterial({map:emT,roughness:.5}),X+8.2,H+UH+TH/2+.4,Z+sz*(D0/2+.22),sz>0?0:PI);
    {const fp=cyl(.08,.1,7,stl,8);fp.position.set(X+8.2,H+UH+TH+4.4,Z);scene.add(fp);const fl=new THREE.Mesh(new THREE.PlaneGeometry(3,2,10,1),new THREE.MeshStandardMaterial({map:taegukTex(),side:THREE.DoubleSide,roughness:.8}));fl.position.set(X+9.75,H+UH+TH+6.6,Z);scene.add(fl);FLAGS.push(fl);}
    bldg(X-26,Z+.5,22,15,3,0,'비행단 본부 · 작전처',0xddd6c8);bldg(X+26,Z+.5,22,15,3,0,'비행단 본부 · 정보통신처',0xddd6c8);
    // 정문 포치: 지붕 슬래브 + 흰 원기둥 4개 + 계단
    solid(11,.55,6.4,cm,X+8.2,5.4,zf+T+3.2,false);solid(11.6,.3,7,rm,X+8.2,5.8,zf+T+3.2,false);
    for(const cx of[-4.4,-1.6,1.6,4.4]){const c=cyl(.36,.4,5.1,cm,16);c.position.set(X+8.2+cx,2.6,zf+T+5.9);c.castShadow=true;scene.add(c);box(.95,.3,.95,cm,X+8.2+cx,.15,zf+T+5.9);extBoxes.push([X+8.2+cx-.45,X+8.2+cx+.45,zf+T+5.45,zf+T+6.35]);}
    for(let k=0;k<3;k++)solid(12-k*.6,.16,1.1,cm,X+8.2,.08+k*.16,zf+T+7.2-k*.9,false);
    // 광장 · 화단 · 가로등
    pave(X,zf+18,76,34,concMat(76,34),.004);
    for(const sx of[-1,1]){for(const [cx,w] of[[sx*21,12],[sx*32,7]]){solid(w,.5,2.4,M(0x8d8a84,.9,0),X+cx,.25,zf+12,false);const h=box(w-.4,.6,2,M(0x2f5a2c,.95,0),X+cx,.75,zf+12);h.castShadow=true;}
      for(const lz of[zf+6,zf+20,zf+32]){const p=cyl(.07,.09,4.5,stl,8);p.position.set(X+sx*9,2.25,lz);scene.add(p);box(.5,.25,.5,lampM,X+sx*9,4.5,lz);}}
  }
  interact.push(HQ.desk,HQ.phone,HQ.board);}
// 상황판: 편대 상태 · 돌발상황을 1초마다 다시 그림
function hqBoardTick(now){if(!hqBoard||now-hqBoard.t<1000)return;if(Math.hypot(camera.position.x-HQ.x,camera.position.z-HQ.z)>45)return;hqBoard.t=now;
  const g=hqBoard.c.getContext('2d'),w=1024,h=448;g.fillStyle='#061420';g.fillRect(0,0,w,h);g.strokeStyle='#2a6a9a';g.lineWidth=4;g.strokeRect(4,4,w-8,h-8);
  g.fillStyle='#e9c75a';g.font='bold 34px sans-serif';g.fillText('작전 상황판 · 제11전투비행단',24,48);const d=new Date();g.fillStyle='#8fd3ff';g.font='bold 26px monospace';g.textAlign='right';g.fillText(`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}`,w-24,46);g.textAlign='left';
  let y=96;const E=EV.cur;
  if(E){g.fillStyle=Math.floor(now/500)%2?'#ff4a3a':'#7a1a14';g.fillRect(16,y-30,w-32,42);g.fillStyle='#fff';g.font='bold 26px sans-serif';g.fillText(`🚨 ${E.t} — ${E.st==='wait'?`비상출격 명령 대기 (${Math.max(0,Math.ceil(E.left))}초)`:'알러트 편대 대응 중'}`,28,y);y+=48;}
  else{g.fillStyle='#4fd18b';g.font='bold 24px sans-serif';g.fillText(`● 영공 이상 없음 · 돌발상황 대응 ${EV.ok}건 성공 / ${EV.miss}건 실패`,28,y);y+=44;}
  g.font='22px sans-serif';
  for(const F of FLIGHTS){if(y>h-20)break;const act=F.st!=='park';if(!act&&!F.alert)continue;const fu=fuel(F);g.fillStyle=F.st==='dep'&&F.holdGo&&!F.goCmd&&F.order[0].waitG==='go'?'#f2c230':act?'#cfe8ff':'#6f8799';
    g.fillText(`${F.alert?'ALERT':'✈'} ${F.cs} ${F.type}×${F.jets.length} · ${F.alert&&!act?'5분 대기':MIS[F.mis].s} — ${fstate(F)}${fu!=null?` · 연료 ${fu}%`:''}`.slice(0,64),28,y);y+=34;}
  if(FLIGHTS.every(F=>F.alert||F.st==='park')){g.fillStyle='#6f8799';g.fillText('작전 중인 편대 없음 — 책상의 지휘 단말기(E / K)에서 편대를 편성하세요',28,y);}
  hqBoard.tex.needsUpdate=true;}
function maybeReady(){if(!jetOK||!(fleetOK||fleetFail)||ready)return;
  // 템플릿: 종류별로 대표 무장을 원점 중심으로 복제
  for(const t in W){
    if(!STORE[W[t].tpl])continue;
    const src=STORE[W[t].tpl], c=centerOf(src), g=new THREE.Group(), k=src.clone(true);
    k.visible=true; k.position.sub(c); g.add(k);
    const bb=new THREE.Box3().setFromObject(g); W[t].h=(bb.max.y-bb.min.y)/2; W[t].len=bb.max.z-bb.min.z; W[t].w=bb.max.x-bb.min.x;
    TPL[t]=g;
  }
  // 고스트
  for(const t in TPL){const g=TPL[t].clone(true);g.traverse(m=>{if(m.isMesh){m.material=ghostM;m.castShadow=false;}});g.visible=false;scene.add(g);GHOSTT[t]=g;}
  for(const n in STORE){ if(n[0]==='@')continue; const g=STORE[n].clone(true); g.traverse(m=>{ if(m.isMesh){ m.material=ghostM; m.castShadow=false; m.receiveShadow=false; } }); g.visible=false; scene.add(g); GHOST[n]=g; }
  // 스테이션
  STA=STA_DEF.map(([id,name,kind,map])=>{ const first=STORE[Object.values(map)[0]], pos=centerOf(first);
    const s={id,name,kind,map,allow:Object.keys(map).filter(t=>STORE[map[t]]),pos,isSta:true,ac:'F15E',key:'F15E:'+id};
    s.dot=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),dotM); s.dot.position.copy(pos); s.dot.visible=false; scene.add(s.dot); return s; });
  if(fleetRoot)for(const k in BOMBERS){if(k==='F22'||k==='F35')continue;const B=BOMBERS[k];B.slots.forEach(q=>{const rc=Math.cos(B.ry||0),rs=Math.sin(B.ry||0),pos=new THREE.Vector3(B.x+q.x*rc+q.z*rs,q.cy!==undefined?q.cy:q.top-.2,B.z-q.x*rs+q.z*rc);
    const s={id:q.id,name:q.name,kind:'bay',allow:q.allow,pos,cy:q.cy,top:q.top,isSta:true,ac:k,key:k+':'+q.id};
    s.dot=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),dotM);s.dot.position.copy(pos);s.dot.visible=false;scene.add(s.dot);STA.push(s);});}
  interact.push(...STA);
  // 카트 (엄체호 왼쪽 벽을 따라 + 뒤쪽 Mk 폭탄)
  cart('AIM9',-10.6,-10);cart('AIM120',-10.6,-5.4);cart('GBU12',-10.6,-.9);cart('GBU24',-10.6,3.9);cart('TANK',-10.6,9.6);
  if(TPL.MK82)cart('MK82',-5.5,-15.5);if(TPL.MK84)cart('MK84',5.5,-15.5);
  // 모든 F-15K = 07호 엄체호 기체(고정밀)와 똑같은 외형. 멀리 있을 때만 가벼운 모델로 바꿔 그려서 속도 유지
  {const af=(jetRoot.getObjectByName('F-15E')||jetRoot).getObjectByName('airframe');if(af){const L=new THREE.LOD(),hi=af.clone(true),lo=lodTpl.clone(true);hi.visible=lo.visible=true;L.addLevel(hi,0);L.addLevel(lo,LOWDEV?140:260);L.visible=false;F15T=L;}}
  placeFleet(F15T||lodTpl,fleetRoot);try{nvJets();}catch(e){console.warn(e);}   // 2026-12-12: 항모 함재기
  regAir('f15e',jetRoot);
  rot07();setTimeout(captureEnv,200);
  try{renderer.compile(scene,camera);}catch(e){}   // 2026-12-12: 모든 셰이더를 로딩 중에 미리 만듦 (각 군 기지로 처음 이동할 때 멈춤 방지)
  ready=true; $('go').textContent='작전지휘실 입실'; autoStart();
}
function rot07(){const G=new THREE.Group();G.rotation.y=R07;G.position.z=DZ07;const skip=new Set([camera]);UNITS.forEach(U=>skip.add(U.J.g));FLIGHTS.forEach(F=>F.jets.forEach(J=>skip.add(J.g)));VEH.forEach(v=>skip.add(v.g));Object.values(GHOSTT).forEach(g=>skip.add(g));
  const bb=new THREE.Box3(),sz=new THREE.Vector3(),m4=new THREE.Matrix4(),p=new THREE.Vector3();
  for(const o of scene.children.slice()){if(skip.has(o)||o.isDirectionalLight||o.isHemisphereLight||o.isAmbientLight||o.isCamera)continue;if(!in07L(o.position.x,o.position.z))continue;
    if(o.isInstancedMesh){if(!o.count||!o.frustumCulled)continue;   // 연기 · 불꽃 입자 묶음(처음엔 0개)은 07 엄체호와 상관없음 — 예전엔 여기 딸려 들어가 입자가 엉뚱한 곳(회전 · 이동된 자리)에 그려졌음
      let ok=true;for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);p.setFromMatrixPosition(m4);if(!in07L(p.x,p.z)){ok=false;break;}}if(!ok)continue;}
    else{bb.setFromObject(o);if(!bb.isEmpty()){bb.getSize(sz);if(sz.x>130||sz.z>130)continue;}}
    G.add(o);}
  scene.add(G);G.updateMatrixWorld(true);
  for(const it of interact)if(it.pos&&!it.J&&in07L(it.pos.x,it.pos.z))it.f07=true;
  ROT07=true;}
function cart(type,x,z){
  const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
  const len=Math.max(4.1,W[type].len+.4),cm=M(0xd8a31c,.5,.25),dk=M(0x262626,.85,.1);
  box(1.3,.1,len,cm,0,.5,0,g);box(.08,.08,len,cm,-.6,.6,0,g);box(.08,.08,len,cm,.6,.6,0,g);
  for(const sx of[-.55,.55])for(const sz of[-len/2+.3,len/2-.3]){const w=cyl(.17,.17,.12,dk,14);w.rotation.z=PI/2;w.position.set(sx,.17,sz);g.add(w);box(.06,.28,.06,cm,sx,.36,sz,g);}
  // 받침대(크래들)
  for(const sz of[-len/4,len/4])box(1.1,.12,.18,M(0x3a3d42,.7,.3),0,.6,sz,g);
  const slots=type==='AIM9'?[-.36,0,.36]:(type==='AIM120'||type==='GBU12')?[-.33,.33]:[0];
  slots.forEach(ix=>{const m=buildWeapon(type);m.position.set(ix,.66+W[type].h,0);g.add(m);});
  box(.06,2.2,.06,dk,.68,1.1,0,g);
  const s=sign(W[type].short,W[type].ko);s.position.set(.72,2.35,0);s.rotation.y=PI/2;g.add(s);
  shadows(g);blob(x,z,1.9,len+.8,.45);
  interact.push({kind:'cart',type,pos:new THREE.Vector3(x+.8,.9,z)});
  boxes.push([x-.75,x+.75,z-len/2,z+len/2]);
}
