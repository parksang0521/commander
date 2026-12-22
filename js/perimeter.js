/* ---------- 2026-12-08: 기지 경계 · 정문 검문소 · 경계초소 · 폭격작전사령부 · 깃발 · 작전 정비조 ----------
   경계: 엄체호 단지를 감싸는 북쪽 곡선 + 동 · 서 · 남쪽 직선 담장. 콘크리트 턱 + 철망 + 위로 꺾인 받침대 + 가시철선 3줄 + 윤형 철조망(코일)
   정문: 남동쪽 (사령관 배치도의 '입구'). 지그재그 콘크리트 방벽 · 타이어 펑크 장치 · 차단기 · 검문 부스 · 캐노피 · 방문객 안내소 */
function flagTex(us){return canvasTex(380,200,(q,w,h)=>{if(us){q.fillStyle='#2f6fa8';q.fillRect(0,0,w,h);q.fillStyle='#e0b545';   // 비행단기: 하늘색 바탕 · 금빛 날개 · 7
    for(const s of[-1,1]){q.beginPath();q.moveTo(w/2+s*18,h*.5);q.lineTo(w/2+s*150,h*.26);q.lineTo(w/2+s*120,h*.4);q.lineTo(w/2+s*140,h*.42);q.lineTo(w/2+s*104,h*.54);q.lineTo(w/2+s*120,h*.57);q.lineTo(w/2+s*20,h*.66);q.closePath();q.fill();}
    q.beginPath();q.arc(w/2,h*.55,30,0,PI*2);q.fill();q.fillStyle='#2f6fa8';q.font='bold 44px sans-serif';q.textAlign='center';q.fillText('7',w/2,h*.55+15);}
  else natFlagDraw(q,w,h);});}
const FLAGT={};
function flagPole(x,z,us=true,h=12,ry=0){const p=cyl(.07,.1,h,steelM,8);p.position.set(x,h/2,z);scene.add(p);const b=new THREE.Mesh(new THREE.SphereGeometry(.14,10,8),M(0xd8b23a,.3,.8));b.position.set(x,h+.1,z);scene.add(b);
  const k=us?'us':'kr';FLAGT[k]=FLAGT[k]||flagTex(us);const geo=new THREE.PlaneGeometry(3.4,1.8,12,1),pa=geo.attributes.position;for(let i=0;i<pa.count;i++){const u=(pa.getX(i)+1.7)/3.4;pa.setZ(i,Math.sin(u*5)*.18*u);}geo.computeVertexNormals();
  const f=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:FLAGT[k],side:THREE.DoubleSide,roughness:.85}));f.position.set(x+Math.cos(ry)*1.75,h-1.05,z-Math.sin(ry)*1.75);f.rotation.y=ry;f.castShadow=true;scene.add(f);
  const bs=box(.6,.3,.6,M(0xa8a59c,.9,0),x,.15,z);return f;}
// 부대 건물 앞 비행단기
flagPole(-892,74,true);flagPole(-886,74,false,11);            // 제154전투공격비행대 분견대 본부
flagPole(58,734,true);flagPole(52,734,false,11);              // 제394폭격비행대대 본부 (B-2)
flagPole(-620,36,true);                                       // F-22 · F-35 차양 주기장 서쪽 끝 (미 공군)
flagPole(-292,654,true);                                      // B-2 격납고 1호 옆
{const old=scene.children.find(o=>o.isMesh&&Math.abs(o.position.x+850.1)<.05&&Math.abs(o.position.z-(BNZ-11))<.05);if(old){FLAGT.us=FLAGT.us||flagTex(true);old.material.map=FLAGT.us;old.material.needsUpdate=true;}}   // 제8폭격비행대대 게양대 → 비행단기

// ---- 전략폭격작전사령부 (폭격기 대대 뒤, 3층) ----
{const X=-955,Z=752;bldg(X,Z,80,22,3,PI,'전략폭격작전사령부 · STRATEGIC BOMBER OPERATIONS COMMAND',0xd8d2c4);
  box(30,1.2,6,M(0x2a3138,.5,.4),X,10.9,Z);const rd=new THREE.Mesh(new THREE.SphereGeometry(3.2,18,12,0,PI*2,0,PI/2),M(0xeeeeea,.6,.1));rd.position.set(X+24,11.3,Z);scene.add(rd);   // 옥상 장비 · 레이돔
  {const m=cyl(.25,.4,30,steelM,8);m.position.set(X-34,15,Z+4);scene.add(m);for(const y of[12,20,27]){box(3,.1,.1,steelM,X-34,y,Z+4);}const d=new THREE.Mesh(new THREE.SphereGeometry(1.8,16,10,0,PI*2,0,PI/2),M(0xe6e6e0,.5,.2));d.rotation.x=-PI/2;d.position.set(X-34,24,Z+3);scene.add(d);}
  const sg=textPlane('STRATEGIC BOMBER OPERATIONS COMMAND · 전략폭격작전사령부',30,1.6,'#14233a','#fff');sg.position.set(X,8.6,Z-11.1);sg.rotation.y=PI;scene.add(sg);
  for(const [dx,us] of[[-6,true],[0,true],[6,false]])flagPole(X+dx,Z-19,us,13,PI);
  for(let i=0;i<6;i++){const b=box(3.6,.9,.6,M(0xb9b5aa,.9,0),X-30+i*12,.45,Z-26);extBoxes.push([X-31.8+i*12,X-28.2+i*12,Z-26.3,Z-25.7]);}   // 차량 방호 블록
  for(let i=0;i<4;i++){const t=armyTruck();t.position.set(X+44+i*5,0,Z+2);t.rotation.y=PI;extBoxes.push([X+42+i*5,X+46+i*5,Z-2,Z+6]);}
  const gb=box(2.4,2.6,2.4,M(0x8f8a76,.85,0),X+44,1.3,Z-16);extBoxes.push([X+42.8,X+45.2,Z-17.2,Z-14.8]);
  mkPerson(X+42,Z-16,PI,{uni:armyM,helm:pM.helm,rifle:true,mode:'idle'});mkPerson(X-3,Z-14,PI,{uni:pM.olive,mode:'talk'});mkPerson(X-2,Z-15.3,0,{uni:pM.flight,mode:'talk'});}

// ---- 기지 경계 담장 ----
const PERIM=[[-1600,860],[-1600,-60],[-1300,-90],[-1000,-200],[-860,-330],[-650,-400],[-300,-420],[100,-420],[420,-380],[700,-250],[950,-160],[1250,-130],[1560,-110],[1560,860]],GATE={x:1380,z:860,w:28};
{const chainT=canvasTex(128,128,(q,w,h)=>{q.clearRect(0,0,w,h);q.strokeStyle='rgba(170,176,180,.95)';q.lineWidth=2;for(let i=-w;i<w*2;i+=16){q.beginPath();q.moveTo(i,0);q.lineTo(i+h,h);q.stroke();q.beginPath();q.moveTo(i+h,0);q.lineTo(i,h);q.stroke();}q.fillStyle='rgba(150,156,160,.95)';q.fillRect(0,0,w,3);q.fillRect(0,h-3,w,3);});
  const chainM=new THREE.MeshStandardMaterial({map:chainT,transparent:true,alphaTest:.35,side:THREE.DoubleSide,roughness:.6,metalness:.5});
  const coilT=canvasTex(256,64,(q,w,h)=>{q.clearRect(0,0,w,h);q.strokeStyle='rgba(185,190,194,1)';q.lineWidth=2.4;for(let x=-24;x<w+24;x+=11){q.beginPath();q.ellipse(x,h/2,14,h/2-3,.5,0,PI*2);q.stroke();}});
  const coilM=new THREE.MeshStandardMaterial({map:coilT,transparent:true,alphaTest:.4,side:THREE.DoubleSide,roughness:.5,metalness:.6}),wireM=M(0x9aa0a4,.5,.6),curbM=M(0xa8a59c,.9,0);
  const posts=[],arms=[],cx=0,cz=250,TW=[],WH=4.6,wallM=M(0xcdc8bc,.92,0),capM=M(0x9e998e,.85,0);
  const edge=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,ang=Math.atan2(dz,dx),mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;let nx=-uz,nz=ux;if(nx*(mx-cx)+nz*(mz-cz)<0){nx=-nx;nz=-nz;}   // n: 바깥쪽
    for(let s=0;s<=L;s+=6){const x=a[0]+ux*s,z=a[1]+uz*s;posts.push([x,WH/2,z,-ang]);arms.push([x+nx*.3,WH+.32,z+nz*.3,Math.atan2(nx,nz)]);}
    const G=new THREE.Group();G.position.set(mx,0,mz);G.rotation.y=-ang;scene.add(G);
    const wl=box(L,WH,.36,wallM,0,WH/2,0,G);wl.castShadow=true;wl.receiveShadow=true;box(L,.18,.5,capM,0,WH+.09,0,G);   // 콘크리트 담벼락 + 위 덮개
    const cb=box(L,.35,.6,curbM,0,.17,0,G);cb.receiveShadow=true;
    const so=-Math.sign(nx*Math.sin(ang)*-1+nz*Math.cos(ang))||1;   // 그룹 기준 바깥쪽(z) 부호
    for(const [y,o] of[[WH+.3,.12],[WH+.5,.3],[WH+.7,.48]])box(L,.025,.025,wireM,0,y,o*so,G);
    const co=new THREE.Mesh(new THREE.CylinderGeometry(.36,.36,L,10,1,true),coilM);co.rotation.z=PI/2;co.position.set(0,WH+.62,.05*so);G.add(co);
    for(let s=180;s<L-120;s+=440)TW.push([a[0]+ux*s-nx*6,a[1]+uz*s-nz*6,Math.atan2(nx,nz)]);};
  chainT.wrapS=THREE.RepeatWrapping;
  for(let i=0;i<PERIM.length-1;i++)edge(PERIM[i],PERIM[i+1]);
  const L0=PERIM[PERIM.length-1],L1=PERIM[0];edge(L0,[GATE.x+GATE.w/2,GATE.z]);edge([GATE.x-GATE.w/2,GATE.z],L1);
  chainM.map.repeat.set(1,1);
  inst(new THREE.BoxGeometry(.6,WH+.12,.6),wallM,posts,true);inst(new THREE.BoxGeometry(.06,.06,.7),steelM,arms);
  // 철망 무늬가 길이에 맞게 반복되도록 각 철망 판의 UV를 늘림
  scene.traverse(o=>{if(o.material===chainM&&o.geometry.parameters){const g=o.geometry,u=g.attributes.uv,k=g.parameters.width/2.6;for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*k);u.needsUpdate=true;}if(o.material===coilM&&o.geometry.parameters){const g=o.geometry,u=g.attributes.uv,k=g.parameters.height/1.6;for(let i=0;i<u.count;i++)u.setY(i,u.getY(i)*k);u.needsUpdate=true;}});
  chainT.wrapS=chainT.wrapT=THREE.RepeatWrapping;coilT.wrapS=coilT.wrapT=THREE.RepeatWrapping;
  // 경계초소: 꼭짓점마다 + 긴 담장은 440m마다 (담장 안쪽 6m)
  PERIM.forEach(([x,z],i)=>{if(i===0||i===PERIM.length-1)return;const ox=x-cx,oz=z-cz,l=Math.hypot(ox,oz);TW.push([x-ox/l*8,z-oz/l*8,Math.atan2(ox,oz)]);});
  TW.push([-1592,852,PI*.75],[1552,852,-PI*.75],[GATE.x+30,GATE.z-8,0]);
  const legM=M(0x5b6268,.5,.55),cabM=M(0x6d7458,.85,0),gl=M(0x1d2a33,.1,.8),roofM=M(0x3a3f36,.8,.1),srch=M(0xfff6dd,.3,0,{emissive:0xfff0cc,emissiveIntensity:.6});
  TW.forEach(([x,z,ry],i)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);
    for(const sx of[-1,1])for(const sz of[-1,1]){const l=box(.22,8,.22,legM,sx*1.3,4,sz*1.3,g);}for(const y of[2.5,5.2])for(const s of[-1,1]){box(2.8,.12,.12,legM,0,y,s*1.3,g);box(.12,.12,2.8,legM,s*1.3,y,0,g);}
    box(3.6,.3,3.6,legM,0,8.15,0,g);box(3.0,1.0,3.0,cabM,0,8.8,0,g);box(3.04,1.0,3.04,gl,0,9.8,0,g);for(const sx of[-1.5,1.5])for(const sz of[-1.5,1.5])box(.14,1.2,.14,cabM,sx,9.8,sz,g);
    const rf=box(3.8,.25,3.8,roofM,0,10.45,0,g);rf.castShadow=true;box(.5,.35,.5,srch,1.2,10.75,1.2,g);
    for(let y=.5;y<8;y+=.5)box(.7,.06,.06,legM,0,y,-1.45,g);for(const sx of[-.35,.35])box(.06,8,.06,legM,sx,4,-1.45,g);
    const t=textPlane(`경계초소 ${String(i+1).padStart(2,'0')}`,2.4,.5,'#2a3020','#f2c230');t.position.set(0,8.85,1.52);g.add(t);
    extBoxes.push([x-1.6,x+1.6,z-1.6,z+1.6]);});
  // 옛 남쪽 울타리(z 770)는 담장 안쪽이 되어 없앰
  scene.children.filter(o=>(o.isInstancedMesh&&o.count>700&&o.count<760&&o.geometry.parameters&&o.geometry.parameters.height===2.5)||(o.isMesh&&o.geometry.parameters&&o.geometry.parameters.width===3000&&Math.abs(o.position.z-770)<.1)).forEach(o=>scene.remove(o));}

// ---- 정문 검문소 (남동쪽) ----
{const X=GATE.x,Z=GATE.z,con=M(0xb9b5aa,.9,0),red=M(0xc23a2a,.5,.2),wht=M(0xeeeeea,.5,.1),dk=M(0x26292d,.7,.3),yel=M(0xe3b21f,.6,.2);
  pave(X,(770+1040)/2,16,270,asphMat(16,270),-.02);for(let z=780;z<1040;z+=10)line(X,z,X,z+5,.2,wLineM,-.012);line(X-7.6,775,X-7.6,1040,.2,wLineM,-.012);line(X+7.6,775,X+7.6,1040,.2,wLineM,-.012);
  // 2026-12-10: 정문 안쪽 검문 대기 공간(바닥) 삭제
  // 캐노피 + 간판
  for(const sx of[-9,9])for(const sz of[-6,6]){const c=box(.6,6.4,.6,M(0x7d848a,.5,.5),X+sx,3.2,Z+sz);c.castShadow=true;extBoxes.push([X+sx-.4,X+sx+.4,Z+sz-.4,Z+sz+.4]);}
  const cn=box(22,.9,16,M(0xdedbd2,.7,.1),X,6.8,Z);cn.castShadow=true;box(22.4,.4,16.4,M(0x14233a,.5,.3),X,6.2,Z);
  for(const [sz,ry] of[[8.25,0],[-8.25,PI]]){const s=textPlane('제7전술비행단 · 그레이록 기지 · 정문  MAIN GATE',20,1.1,'#14233a','#fff');s.position.set(X,6.8,Z+sz);s.rotation.y=ry;scene.add(s);}
  for(const sx of[-6,0,6])for(const sz of[-4,4]){const l=box(1.4,.1,.6,lampM,X+sx,6.32,Z+sz);}
  // 가운데 검문 부스 (섬) · 차단기 · 정지 표지
  box(2.4,.25,12,con,X,.12,Z);const bo=box(2.2,2.8,3.2,M(0xd8d4ca,.8,0),X,1.65,Z+1);box(2.24,.9,3.24,M(0x1d2a33,.1,.8),X,2.3,Z+1);box(2.6,.2,3.6,dk,X,3.15,Z+1);extBoxes.push([X-1.2,X+1.2,Z-6,Z+6]);
  const armT=canvasTex(256,16,(q,w,h)=>{for(let i=0;i<8;i++){q.fillStyle=i%2?'#ffffff':'#c23a2a';q.fillRect(i*w/8,0,w/8,h);}});
  for(const s of[-1,1]){const px=X+s*1.5,z=Z-5;box(.5,1.1,.5,M(0xd8d4ca,.7,0),px,.55,z);const a=new THREE.Mesh(new THREE.BoxGeometry(6,.14,.14),M(0xffffff,.5,.1,{map:armT}));a.position.set(px+s*3.2,1.05,z);scene.add(a);}
  {const st=textPlane('정지 · STOP',1.4,1.4,'#c23a2a','#fff');st.position.set(X,1.9,Z+7.1);scene.add(st);const p=cyl(.04,.04,1.9,steelM,6);p.position.set(X,.95,Z+7);scene.add(p);}
  // 타이어 펑크 장치 · 과속방지턱
  for(const z of[Z+12,Z-14]){box(15,.12,.6,yel,X,.06,z);for(let i=0;i<20;i++)box(.35,.12,.62,dk,X-7.2+i*.75,.07,z);}
  box(15,.14,.5,dk,X,.07,Z+9);for(let i=0;i<30;i++){const s=new THREE.Mesh(new THREE.ConeGeometry(.05,.18,4),steelM);s.position.set(X-7.2+i*.5,.2,Z+9);scene.add(s);}
  // 밖: 지그재그 콘크리트 방벽 (속도를 줄이게)
  const jb=(x,z,n)=>{for(let i=0;i<n;i++){const b=box(3.2,.95,.7,con,x+i*3.25,.48,z);b.castShadow=true;box(3.2,.2,.35,con,x+i*3.25,1.05,z);}extBoxes.push([x-1.6,x+n*3.25-1.6,z-.35,z+.35]);};
  jb(X-7.6,Z+26,3);jb(X-2.4,Z+40,3);jb(X-7.6,Z+54,3);jb(X-2.4,Z+68,3);
  // 정문 양옆 볼라드 · 열려 있는 미닫이 문
  for(const s of[-1,1])for(let i=0;i<5;i++){const b=cyl(.18,.18,1.1,M(0x3a3d40,.6,.4),10);b.position.set(X+s*(9+i*1.2),.55,Z+2);scene.add(b);}
  for(const s of[-1,1]){box(12,4.2,.16,M(0x3d4448,.55,.5),X+s*(GATE.w/2+6.5),2.3,Z-.7);box(12,.12,.3,steelM,X+s*(GATE.w/2+6.5),.08,Z-.7);const pl=box(1.4,6.2,1.4,M(0xb3ad9f,.9,0),X+s*(GATE.w/2+.7),3.1,Z);pl.castShadow=true;box(1.7,.4,1.7,M(0x8a857a,.8,0),X+s*(GATE.w/2+.7),6.4,Z);extBoxes.push([X+s*(GATE.w/2+.7)-.7,X+s*(GATE.w/2+.7)+.7,Z-.7,Z+.7]);}   // 정문 기둥 + 담 안쪽으로 밀려 열린 철문
  // 방문객 안내소 · 기지 표지석 · 국기
  bldg(X+28,Z+34,22,12,1,0,'방문객 안내소 · 출입증 발급',0xcfc8b8);
  {const s=textPlane('제7전술비행단 · 그레이록 공군기지',12,1.5,'#14233a','#fff');s.position.set(X-22,2.2,Z+30);scene.add(s);box(12.6,2.8,.8,con,X-22,1.3,Z+29.55);}
  flagPole(X-14,Z+22,false,12,0);flagPole(X-10,Z+22,true,12,0);flagPole(X-18,Z+22,false,10,0);
  // 경계 근무자: 부스 양옆 · 차단기 · 방벽 앞
  mkPerson(X-3.4,Z+1,PI/2,{uni:armyM,helm:pM.helm,rifle:true,mode:'idle'});mkPerson(X+3.4,Z-1,-PI/2,{uni:armyM,helm:pM.helm,rifle:true,mode:'idle'});mkPerson(X+5,Z-7,0,{uni:armyM,helm:pM.helm,rifle:true,mode:'idle'});
  mkPerson(X+9,Z+30,PI,{uni:armyM,helm:pM.helm,rifle:true,mode:'idle'});mkPerson(X-9.5,Z+16,PI/2,{uni:armyM,helm:pM.helm,mode:'talk'});
  walker(mkPerson(X-14,Z-3,0,{uni:armyM,helm:pM.helm,rifle:true}),[[X-14,Z-3,0,1],[X-160,Z-3,0,1],[X-14,Z-3,0,1]],1.2,[[1,15]]);
  walker(mkPerson(X+14,Z-3,0,{uni:armyM,helm:pM.helm,rifle:true}),[[X+14,Z-3,0,1],[X+170,Z-3,0,1],[X+174,Z-200,0,1],[X+14,Z-3,0,1]],1.2,[[1,10],[2,10]]);}

// ---- 작전 정비조: 출격 준비 때 기체 둘레에 모여 일하고, 귀환하면 붙어서 점검 (예전처럼 아무 데나 서 있는 장병은 없앰) ----
const CREWSPOT={big:[[0,15,'idle'],[6.5,5,'work'],[-6.5,5,'work'],[3,-9,'kneel'],[-3,-9,'kneel'],[0,-18,'work'],[11,0,'idle'],[-11,0,'talk']],b2:[[0,10,'idle'],[7,-1,'work'],[-7,-1,'work'],[3,-6,'kneel'],[-3,-6,'kneel'],[12,2,'idle']],
  sm:[[0,7,'idle'],[2.2,-4.8,'kneel'],[-2.2,-4.8,'work'],[1.8,2.6,'work'],[-4.6,-1.5,'talk']],tr:[[0,-30,'work'],[4,-27,'work'],[-4,-27,'idle'],[8,6,'talk']]};
function crewAt(J,list){const ty=J.type,K=TRANS_T.has(ty)?'tr':ty==='b2'?'b2':BOMBER_T.has(ty)?'big':'sm',out=[],c=J.g.position,U=[pM.cover,pM.olive,pM.navy,pM.cover];
  CREWSPOT[K].forEach(([x,z,m],i)=>{const q=loc(J,x,z),ry=Math.atan2(c.x-q[0],c.z-q[1]);const P=mkPerson(q[0],q[1],ry,{uni:U[i%4],vest:i%2?pM.vest:null,ear:i%3===0});P.mode=m;out.push(P);list.push(P);});return out;}
function prepExtra(F,J){crewAt(J,F.tmpP);}
function postCrew(J,S){S.M=[];crewAt(J,S.M);}
function gFloor(x,z){return c17Floor(x,z);}
// 걸어 다닐 수 있는 곳: 담장 안 (담장에서 1.5m 떨어진 곳까지) + 정문 밖 진입로
function inBase(x,z){if(Math.abs(x-GATE.x)<8&&z>GATE.z-2&&z<1035)return true;if(z>GATE.z-1.5)return false;let c=false;const P=PERIM;
  for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,zi]=P[i],[xj,zj]=P[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c;}
  if(!c)return false;for(let i=0;i<P.length-1;i++){const [ax,az]=P[i],[bx,bz]=P[i+1],dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));if(Math.hypot(x-ax-dx*t,z-az-dz*t)<1.5)return false;}return true;}
// 2026-12-10: 지도 손질 (사령관 표시) — 엄체호07 둘레 콘크리트 띠를 잔디로 · 남북 연결 유도로가 본부 앞 콘크리트 띠(z 38~50)에서 끊기던 곳을 아스팔트로 (07 회전(rot07) 뒤에 만들어 월드 좌표 그대로)
{const G7=new THREE.Group();G7.position.set(1000,0,0);scene.add(G7);const off=m=>{scene.remove(m);m.position.x-=1000;G7.add(m);};   // 그룹 위치를 07에서 멀리 둬서 rot07이 끌고 가지 않게
  const grassPatch=(x0,x1,z0,z1)=>{const w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2,g=new THREE.PlaneGeometry(w,d),uv=g.attributes.uv,p=g.attributes.position;
    for(let i=0;i<p.count;i++)uv.setXY(i,(cx+p.getX(i))/7000+.5,(-cz+p.getY(i))/7000+.5);const m=new THREE.Mesh(g,ground.material);m.rotation.x=-PI/2;m.position.set(cx,-.009,cz);m.receiveShadow=true;scene.add(m);off(m);};
  grassPatch(-33,-21.8,12,37.2);grassPatch(-33,22,37.2,46);grassPatch(69.5,97,38,50);
  for(const x of[-585,-200,60])off(pave(x,44,18,12.4,asphMat(18,12.4),-.0125));}
