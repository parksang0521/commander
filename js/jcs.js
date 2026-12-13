/* ---------- 2026-12-12: 합동참모본부 지하 전투작전지휘실 + 육·해·공 지휘 전환 ----------
   후방(북위 35.85°) 산 밑 지하 벙커. 게임은 여기서 시작한다. 정면 대형 상황판(한반도 지도 · 3군 현황) · 양옆 실시간 영상(공군기지 · 항모 · 포병) · 콘솔 4줄 · 의장 지휘대 · 태극기.
   위쪽 가운데 버튼(🏛 합참 · 🪖 육군 · ⚓ 해군 · ✈ 공군, 키 0~3)으로 각 군 기지로 이동하면 왼쪽 위 버튼과 지휘 창이 그 군에 맞게 바뀐다.
   지금 있는 곳(위치)으로 모드를 정함(brZone) → 지도 · 바로 가기로 이동해도 화면이 알맞게 바뀜. K = 지금 모드의 지휘 창. */
const JC={x:KR_JCS[0],z:KR_JCS[1],desks:[],feeds:[],ft:0,fi:0,st:0,tv:[],lbl:[]};
const BRX={m:''};
const jcIn=p=>Math.abs(p.x-JC.x)<24&&Math.abs(p.z-JC.z)<16&&p.y<8;
function jcWalk(x,z){const lx=x-JC.x,lz=z-JC.z;if(Math.abs(lx)>22.4||lz<-14.3||lz>14.5)return false;for(const [a,b,c,d] of JC.desks)if(lx>a-.3&&lx<b+.3&&lz>c-.3&&lz<d+.3)return false;return true;}
function gFloor(x,z){const f=nvFloor(x,z);return f!=null?f:c17Floor(x,z);}
{const g=new THREE.Group();g.position.set(JC.x,0,JC.z);scene.add(g);
  const T=(w,h,f)=>canvasTex(w,h,f);
  const carpet=T(256,256,(c,w,h)=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++){const v=22+Math.random()*8|0;c.fillStyle=`rgb(${v},${v+3},${v+9})`;c.fillRect(x*64,y*64,64,64);}for(let i=0;i<6000;i++){c.fillStyle=`rgba(${Math.random()<.5?0:60},${Math.random()<.5?10:70},${Math.random()<.5?30:90},.25)`;c.fillRect(Math.random()*w,Math.random()*h,1,1);}c.strokeStyle='rgba(0,0,0,.35)';for(let i=0;i<=4;i++){c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64,h);c.moveTo(0,i*64);c.lineTo(w,i*64);c.stroke();}});
  carpet.wrapS=carpet.wrapT=THREE.RepeatWrapping;carpet.repeat.set(11.5,7.5);
  const slat=T(128,256,(c,w,h)=>{c.fillStyle='#15191e';c.fillRect(0,0,w,h);for(let x=0;x<w;x+=16){c.fillStyle='#1d232a';c.fillRect(x,0,11,h);c.fillStyle='#0b0d10';c.fillRect(x+11,0,2,h);}c.fillStyle='#0e1114';c.fillRect(0,h*.86,w,h*.14);});
  slat.wrapS=slat.wrapT=THREE.RepeatWrapping;slat.repeat.set(16,1);
  const fM=M(0xffffff,.92,0,{map:carpet}),wM=M(0xffffff,.85,.1,{map:slat}),cM=M(0x0e1013,.9,.1),dkM=M(0x0a0c0e,.5,.35),deskM=M(0x111417,.45,.4),woodM=M(0x2a160c,.45,.1),chM=M(0x08090a,.7,.15),
    litM=new THREE.MeshBasicMaterial({color:0xcfdcea}),bez=M(0x050607,.4,.4),metal=M(0x3a3f45,.35,.7);
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(46,30),fM);pl.rotation.x=-PI/2;pl.position.y=.012;g.add(pl);
  box(47,.4,31,cM,0,7.2,0,g);box(47,7.4,.4,wM,0,3.7,-15.2,g);box(47,7.4,.4,wM,0,3.7,15.2,g);box(.4,7.4,31,wM,-23.2,3.7,0,g);box(.4,7.4,31,wM,23.2,3.7,0,g);
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)box(3.4,.05,1.1,litM,-15+i*10,6.97,-8+j*8,g);
  for(const z of[-11.5,-3.5,4.5,12])box(44,.25,.5,metal,0,6.65,z,g);
  // 정면 대형 상황판 + 양옆 실시간 영상
  box(20.8,5.4,.25,bez,0,3.75,-14.88,g);box(9.6,5.6,.25,bez,-16.4,3.6,-14.88,g);box(9.6,5.6,.25,bez,16.4,3.6,-14.88,g);
  JC.mainC=document.createElement('canvas');JC.mainC.width=2048;JC.mainC.height=512;JC.mainT=new THREE.CanvasTexture(JC.mainC);JC.mainT.encoding=THREE.sRGBEncoding;JC.mainT.anisotropy=8;
  const scr=(w,h,mat,x,y,z,ry=0)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.y=ry;g.add(m);return m;};
  scr(20.4,5.1,new THREE.MeshBasicMaterial({map:JC.mainT}),0,3.75,-14.74);
  for(const sd of[-1,1]){const rt=new THREE.WebGLRenderTarget(512,288);rt.texture.encoding=THREE.sRGBEncoding;const lc=document.createElement('canvas');lc.width=512;lc.height=40;const lt=new THREE.CanvasTexture(lc);lt.encoding=THREE.sRGBEncoding;
    scr(9.2,5.18,new THREE.MeshBasicMaterial({map:rt.texture,color:0xdddddd}),sd*16.4,3.45,-14.74);scr(9.2,.72,new THREE.MeshBasicMaterial({map:lt}),sd*16.4,6.42,-14.74);
    JC.feeds.push({rt,lc,lt,k:-1,views:sd<0?[()=>({p:[-760,42,-170],t:[150,0,330],n:'공군기지 — 활주로 · 엄체호 단지'}),()=>({p:[320,26,-80],t:[-40,3,0],n:'공군기지 — 제1 엄체호 단지'}),()=>({p:[ARTY.x+420,85,ARTY.z+560],t:[ARTY.x,0,ARTY.z],n:'육군 — 전방 포병대대 (K9 · 천무)'})]
      :[()=>({p:[NV.x+290,62,NV.z+330],t:[NV.x,16,NV.z-10],n:'해군 — 항모 대한민국함'}),()=>({p:[NV.x+40,30,NV.z-260],t:[NV.x,19,NV.z-90],n:'해군 — 항모 비행갑판 (캐터펄트)'}),()=>({p:[NV.x-650,45,NV.z-2700],t:[NV.x,8,NV.z-2300],n:'해군 — 세종대왕함 (이지스)'})]});}
  JC.cam=new THREE.PerspectiveCamera(52,16/9,1,9000);
  // 양쪽 벽 현황판
  JC.sideC=[0,1].map(()=>{const c=document.createElement('canvas');c.width=1024;c.height=384;const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return {c,t};});
  box(.2,4,10.6,bez,-22.95,3.6,1,g);box(.2,4,10.6,bez,22.95,3.6,1,g);
  scr(10.2,3.8,new THREE.MeshBasicMaterial({map:JC.sideC[0].t}),-22.82,3.6,1,PI/2);scr(10.2,3.8,new THREE.MeshBasicMaterial({map:JC.sideC[1].t}),22.82,3.6,1,-PI/2);
  const sign=(s,w,h,fs,col,bg)=>new THREE.MeshBasicMaterial({map:T(1024,Math.round(1024*h/w),(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=col;c.font=`700 ${H*fs}px "Noto Sans KR",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(s,W/2,H*.54);})});
  scr(3.2,1.1,sign('DEFCON 2',3.2,1.1,.6,'#ffd9d0','#7a0f0a'),-22.82,5.2,-10,PI/2);
  scr(14,1.0,sign('합동참모본부 전투작전지휘실 · JOINT CHIEFS OF STAFF',14,1,.5,'#d6c48a','#0b0e12'),0,5.9,14.98,PI);
  // 콘솔 4줄 (줄마다 좌우 3대씩, 가운데 통로) — 조작원은 상황판(북쪽)을 봄
  const monT=[0,1,2,3].map(k=>T(256,160,(c,w,h)=>{c.fillStyle='#03080d';c.fillRect(0,0,w,h);
    if(k===0){c.strokeStyle='#1f9a4a';c.lineWidth=1;for(let r=20;r<80;r+=20){c.beginPath();c.arc(w/2,h/2,r,0,7);c.stroke();}c.fillStyle='rgba(60,255,120,.5)';c.beginPath();c.moveTo(w/2,h/2);c.arc(w/2,h/2,78,-.6,0);c.fill();for(let i=0;i<9;i++){c.fillStyle=i%3?'#7dff9a':'#ff5040';c.fillRect(w/2+(Math.random()-.5)*140,h/2+(Math.random()-.5)*130,4,4);}}
    else if(k===1){c.fillStyle='#0c2238';c.fillRect(0,0,w,h);c.fillStyle='#1c4a2c';c.beginPath();c.moveTo(90,10);c.lineTo(150,20);c.lineTo(170,90);c.lineTo(140,150);c.lineTo(100,140);c.lineTo(110,80);c.lineTo(80,50);c.fill();for(let i=0;i<7;i++){c.fillStyle=i<3?'#ff4a3a':'#3ab0ff';c.fillRect(80+Math.random()*100,15+Math.random()*120,5,5);}}
    else if(k===2){c.fillStyle='#0b1622';c.fillRect(0,0,w,18);c.fillStyle='#9fc6e8';c.font='12px monospace';for(let i=0;i<9;i++){c.fillStyle=i===3?'#ffcf4a':'#9fc6e8';c.fillText(['FLT','UNIT','TGT','ETA','ALT','STS'][i%6]+' '+(Math.random()*9999|0)+'  '+(['OK','RDY','AIR','HOLD'][i%4]),8,32+i*14);}}
    else{c.fillStyle='#202a30';c.fillRect(0,0,w,h);for(let i=0;i<10;i++){c.fillStyle=`rgba(255,255,255,${Math.random()*.12})`;c.fillRect(0,Math.random()*h,w,2);}c.fillStyle='#d03030';c.fillRect(8,8,8,8);c.fillStyle='#ddd';c.font='11px monospace';c.fillText('CAM 0'+(Math.random()*9|0),22,16);}}));
  const monM=monT.map(t=>new THREE.MeshBasicMaterial({map:t,color:0xbfbfbf}));
  const ROWN=['합동 정보 · 감시','공군 작전','육군 화력','해군 작전'];
  [-8.5,-4.6,-.7,3.2].forEach((zr,r)=>{for(const x of[-15,-10,-5,5,10,15]){box(4.4,.07,1.15,deskM,x,.77,zr,g);box(4.4,.72,.08,dkM,x,.38,zr-.5,g);box(.08,.72,1.1,dkM,x-2.15,.38,zr,g);box(.08,.72,1.1,dkM,x+2.15,.38,zr,g);
      for(const o of[-1.05,1.05]){box(1.3,.82,.06,bez,x+o,1.27,zr-.33,g);scr(1.22,.73,monM[(r+Math.round(x)+(o>0?1:0)+8)%4],x+o,1.27,zr-.295);box(.08,.4,.08,bez,x+o,.98,zr-.38,g);}
      for(const o of[-1.05,1.05]){box(.56,.08,.56,chM,x+o,.5,zr+.95,g);box(.56,.62,.07,chM,x+o,.9,zr+1.23,g);const p=cyl(.04,.04,.42,metal,8);p.position.set(x+o,.24,zr+.95);g.add(p);}
      JC.desks.push([x-2.2,x+2.2,zr-.6,zr+.6]);}
    scr(6,.5,sign(ROWN[r],6,.5,.62,'#cfe0f0','#0d1a26'),-10,2.45,zr-.62);scr(6,.5,sign(ROWN[r],6,.5,.62,'#cfe0f0','#0d1a26'),10,2.45,zr-.62);});
  // 의장 지휘대 (의장은 지휘대 뒤에서 상황판을 봄) · 태극기 · 합참기
  box(6.4,.09,1.9,woodM,0,.8,9.6,g);box(6.2,.76,1.7,M(0x170c06,.5,.1),0,.38,9.6,g);
  for(const [o,k] of[[-1.7,1],[0,0],[1.7,2]]){box(1.25,.72,.05,bez,o,1.12,9.0,g);const s=scr(1.18,.66,monM[k],o,1.12,9.03);}
  scr(2.6,.4,sign('합동참모의장',2.6,.4,.62,'#e8d9a8','#2a1a0e'),0,.55,8.73,PI);
  box(.9,.1,.9,chM,0,.55,12.7,g);box(.9,1.1,.12,chM,0,1.15,13.1,g);
  JC.desks.push([-3.2,3.2,8.6,10.6]);
  const flagM=new THREE.MeshStandardMaterial({map:KR_FLAG,side:THREE.DoubleSide,roughness:.9});
  const jcsFlag=T(300,200,(c,w,h)=>{c.fillStyle='#14306a';c.fillRect(0,0,w,h);c.fillStyle='#d8c07a';c.beginPath();for(let i=0;i<5;i++){const a=-PI/2+i*PI*4/5;c.lineTo(w/2+Math.cos(a)*34,h*.42+Math.sin(a)*34);}c.fill();c.font='700 24px "Noto Sans KR",sans-serif';c.textAlign='center';c.fillText('합동참모본부',w/2,h*.85);});
  for(const [x,m] of[[-4.5,flagM],[4.5,new THREE.MeshStandardMaterial({map:jcsFlag,side:THREE.DoubleSide,roughness:.9})]]){const p=cyl(.035,.035,2.9,metal,8);p.position.set(x,1.45,14.4);g.add(p);const b=cyl(.3,.34,.08,metal,16);b.position.set(x,.04,14.4);g.add(b);
    const f=new THREE.Mesh(new THREE.PlaneGeometry(1.65,1.1,6,1),m);f.position.set(x+.85*(x<0?1:-1),2.25,14.4);f.rotation.y=PI;g.add(f);}
  JC.desks.push([-5,-4,13.9,14.9],[4,5,13.9,14.9]);
  // 조명 (천장 등 + 상황판 빛)
  for(const [x,z] of[[-12,-6],[12,-6],[-12,6],[12,6],[0,0],[0,10]]){const l=new THREE.PointLight(0xdce8ff,.9,26,2);l.position.set(JC.x+x,6.2,JC.z+z);scene.add(l);}
  // 근무자 (공군 비행복 · 육군 전투복 · 해군 근무복)
  for(const [x,z,ry,u] of[[-12.5,-3.3,PI,pM.flight],[-7.5,-3.4,PI,pM.flight],[7.5,.5,PI,pM.olive],[12.5,.4,PI,pM.olive],[-12.5,4.4,PI,pM.navy],[7.5,4.4,PI,pM.navy],[-19.5,-12,PI*.8,pM.olive],[19.5,-12,-PI*.8,pM.navy],[-2.8,12.6,PI,pM.flight],[2.8,12.6,PI,pM.olive]])mkPerson(JC.x+x,JC.z+z,ry,{uni:u});
  // 바깥: 벙커를 덮은 산 · 갱도 입구 · 진입로 (지도 · 실시간 영상에서 보임)
  const hill=new THREE.Mesh(new THREE.ConeGeometry(140,48,26,3,true),new THREE.MeshLambertMaterial({color:0x3f4b2c}));hill.position.set(0,23.6,0);g.add(hill);
  const con=M(0x6f6d66,.9,0);box(34,11,2,con,0,5.5,104,g);box(10,7,.3,M(0x050505,1,0),0,3.5,105.05,g);box(5,7,.4,M(0x3a3e40,.6,.5),-2.6,3.5,105.3,g);
  scr(16,1.6,sign('합동참모본부',16,1.6,.72,'#e6e1d0','#2a2c2a'),0,9.2,105.05,0);box(10,.2,260,M(0x2c2d2f,.95,0),0,.03,236,g);
  for(const sd of[-1,1])mkPerson(JC.x+sd*7,JC.z+108,0,{uni:pM.olive,rifle:true});
  g.updateMatrixWorld(true);const L=[];g.traverse(o=>{if(o.isMesh)L.push(o);});for(const o of L){o.matrixWorld.decompose(o.position,o.quaternion,o.scale);o.receiveShadow=true;o.castShadow=o.material!==litM;scene.add(o);}scene.remove(g);
  JC.tv=[['🏛 합동참모본부 — 지하 전투작전지휘실',JC.x,JC.z+11.3,0]];JC.lbl=[['합동참모본부 (지하 벙커)',JC.x,JC.z-30]];}
/* ---- 상황판 그리기 (1초마다) ---- */
function jcDraw(){const c=JC.mainC.getContext('2d'),W=2048,H=512,now=new Date();
  c.fillStyle='#04101a';c.fillRect(0,0,W,H);c.strokeStyle='rgba(60,120,170,.12)';c.lineWidth=1;for(let x=0;x<W;x+=32){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke();}for(let y=0;y<H;y+=32){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();}
  c.fillStyle='#0b2236';c.fillRect(0,0,W,46);c.fillStyle='#d6e6f4';c.font='700 28px "Noto Sans KR",sans-serif';c.textAlign='left';c.fillText('합동참모본부 · 전군 작전 상황판',20,33);
  c.textAlign='right';c.fillText(`📅 작전 ${CAMP.day}일차   KST ${now.toTimeString().slice(0,8)}   ZULU ${now.toISOString().slice(11,19)}`,W-200,33);
  c.fillStyle=Math.floor(Date.now()/600)%2?'#c0201a':'#7a0f0a';c.fillRect(W-185,7,170,32);c.fillStyle='#fff';c.textAlign='center';c.fillText('DEFCON 2',W-100,33);
  // 가운데: 한반도 지도
  const mx0=744,my0=52,mw=560,mh=452,s=Math.min(mw/86000,mh/140000),cx=mx0+mw/2,cz=my0+mh/2,P=(x,z)=>[cx+(x-2500)*s,cz+(z+20000)*s];
  c.save();c.beginPath();c.rect(mx0,my0,mw,mh);c.clip();c.fillStyle='#071c2e';c.fillRect(mx0,my0,mw,mh);
  for(const poly of[KR_MAIN,KR_JAPAN,KR_JEJU,KR_ULL,KR_TSUSHIMA,KR_SHANDONG]){c.beginPath();poly.forEach(([lo,la],i)=>{const [x,y]=P(...krXZ(lo,la));i?c.lineTo(x,y):c.moveTo(x,y);});c.closePath();c.fillStyle='#173523';c.fill();c.strokeStyle='#4fbf7e';c.lineWidth=1.5;c.stroke();}
  c.strokeStyle='#ff5a40';c.lineWidth=2.5;c.setLineDash([8,5]);c.beginPath();KR_DMZ.forEach((p,i)=>{const [x,y]=P(...krXZ(...p));i?c.lineTo(x,y):c.moveTo(x,y);});c.stroke();c.setLineDash([]);
  for(const e of ENEMY){const [x,y]=P(e.x,e.z);if(e.hp<=0){c.strokeStyle='#8a8a8a';c.lineWidth=2;c.beginPath();c.moveTo(x-4,y-4);c.lineTo(x+4,y+4);c.moveTo(x+4,y-4);c.lineTo(x-4,y+4);c.stroke();}else{c.fillStyle='#ff4a3a';c.beginPath();c.moveTo(x,y-6);c.lineTo(x+5,y+4);c.lineTo(x-5,y+4);c.fill();}}
  const blink=Math.floor(Date.now()/500)%2;
  try{for(const F of FLIGHTS)if(F.st!=='park'&&F.jets[0]){const p=F.jets[0].g.position;const [x,y]=P(p.x,p.z);c.fillStyle=blink?'#ffd84a':'#c09020';c.fillRect(x-3,y-3,6,6);}}catch(e){}
  for(const m of NV.ms){const [x,y]=P(m.x,m.z);c.fillStyle='#fff3a0';c.fillRect(x-2,y-2,4,4);}
  try{for(const p of ARTY.P){const g=p.g||p.m;if(g&&g.position){const [x,y]=P(g.position.x,g.position.z);c.fillStyle='#ffb040';c.fillRect(x-2,y-2,4,4);}}}catch(e){}
  const mk=(x,z,col,t)=>{const [a,b]=P(x,z);c.fillStyle=col;c.beginPath();c.arc(a,b,7,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.stroke();c.fillStyle='#e8f2fa';c.font='600 17px "Noto Sans KR",sans-serif';c.textAlign='left';c.fillText(t,a+10,b+6);};
  mk(0,0,'#3a9bff','✈ 공군기지');mk(ARTY.x,ARTY.z,'#5bbf4a','🪖 포병대대');mk(NV.x,NV.z,'#2a6aff','⚓ 항모전단');mk(JC.x,JC.z,'#e0b040','🏛 합참');c.restore();
  c.strokeStyle='#2f5f86';c.lineWidth=2;c.strokeRect(mx0,my0,mw,mh);
  // 왼쪽: 공군 · 육군 / 오른쪽: 해군 · 작전 기록
  const sec=(x,y,t,L)=>{c.textAlign='left';c.fillStyle='#ffcf4a';c.font='700 26px "Noto Sans KR",sans-serif';c.fillText(t,x,y);c.fillStyle='#cfe0ee';c.font='500 21px "Noto Sans KR",sans-serif';L.forEach((s,i)=>c.fillText(s,x+6,y+34+i*30));};
  const fl=FLIGHTS.filter(F=>F.st!=='park');let pk=0;try{pk=UNITS.filter(U=>!U.F).length;}catch(e){}
  sec(30,94,'✈ 공군 — 제11전투비행단',[`작전 중 편대 ${fl.length}개 · 출격 가능 ${pk}기`,...fl.slice(0,3).map(F=>`  ${F.cs||'편대'} · ${F.st}`),`격추 ${WAR.kill} · 요격 ${WAR.icp} · 작전 ${WAR.opOk}성공`]);
  let fire=0;try{fire=ARTY.P.length;}catch(e){}
  sec(30,330,'🪖 육군 — 전방 포병대대',[`K9 자주포 20문 · 천무 다련장 8대`,`날아가는 포탄 · 로켓 ${fire}발`,`휴전선까지 약 23km (연천)`]);
  const J=NV.jets,cnt=s=>J.filter(N=>s.includes(N.st)).length;
  sec(1340,94,'⚓ 해군 — 제1항모전단',[`항모 대한민국함 + 호위함 ${NV.ships.length-1}척`,`함재기 갑판 ${cnt(['park','hook','cat','taxi'])} · 비행 ${cnt(['fly','air','wait','appr','trap'])}`,`순항미사일 ${NV.stock}발 · 비행 중 ${NV.ms.length}발`]);
  sec(1340,300,'📜 작전 기록',(CAMP.log.length?CAMP.log.slice(0,5).map(l=>`${l.d}일차 · ${l.t}`.slice(0,30)):['아직 기록 없음']));
  JC.mainT.needsUpdate=true;
  // 서쪽 벽: 적 기지 현황 · 동쪽 벽: 3군 전력
  {const {c:cv,t}=JC.sideC[0],g=cv.getContext('2d');g.fillStyle='#05121d';g.fillRect(0,0,1024,384);g.fillStyle='#ffcf4a';g.font='700 24px "Noto Sans KR",sans-serif';g.textAlign='left';g.fillText(`🎯 적 기지 현황 — 파괴 ${enDead().length}/${ENEMY.length}`,16,30);
    g.font='500 15px "Noto Sans KR",sans-serif';ENEMY.forEach((e,i)=>{const x=16+(i>=14?505:0),y=58+(i%14)*23.5,r=e.hp/e.max;g.fillStyle=r<=0?'#777':'#d8e4ee';g.fillText(`${ENTYPE[e.ty].ic} ${e.nm}`.slice(0,20),x,y);g.fillStyle='#1d2a35';g.fillRect(x+300,y-12,170,12);g.fillStyle=r<=0?'#555':r<.5?'#ff7a3a':'#5bd17a';g.fillRect(x+300,y-12,170*r,12);});t.needsUpdate=true;}
  {const {c:cv,t}=JC.sideC[1],g=cv.getContext('2d');g.fillStyle='#05121d';g.fillRect(0,0,1024,384);g.fillStyle='#ffcf4a';g.font='700 24px "Noto Sans KR",sans-serif';g.textAlign='left';g.fillText('🇰🇷 3군 전력 · 지휘 바로 가기',16,30);
    g.font='600 20px "Noto Sans KR",sans-serif';[['🪖 육군 (1)','전방 포병대대 · K9 20문 · 천무 8대 · 포병 사격 지휘(B)'],['⚓ 해군 (2)','제1항모전단 · 함정 9척 · 함재기 14기 · 순항미사일'],['✈ 공군 (3)','제11전투비행단 · F-15K · F-35 · F-16 · 폭격기 · 헬기'],['🏛 합참 (0)','이 작전지휘실 · K = 전군 현황 창']].forEach(([a,b],i)=>{g.fillStyle='#8fd0ff';g.fillText(a,16,84+i*72);g.fillStyle='#cfdde8';g.font='500 18px "Noto Sans KR",sans-serif';g.fillText(b,40,112+i*72);g.font='600 20px "Noto Sans KR",sans-serif';});t.needsUpdate=true;}}
// 실시간 영상: 양쪽 화면 중 하나를 번갈아, 정해 둔 카메라로 장면을 한 번 그림 (가벼움 · 아이패드는 덜 자주)
function jcFeed(){const now=performance.now();if(now-JC.ft<(LOWDEV||!FX?3500:1400))return;JC.ft=now;const F=JC.feeds[JC.fi=(JC.fi+1)%JC.feeds.length];if(!F)return;
  if(F.k<0||now-(F.sw||0)>9000){F.k=(F.k+1)%F.views.length;F.sw=now;const v=F.views[F.k]();F.v=v;const g=F.lc.getContext('2d');g.fillStyle='#0b0e12';g.fillRect(0,0,512,40);g.fillStyle='#e03a2a';g.beginPath();g.arc(16,20,7,0,7);g.fill();g.fillStyle='#e6eef4';g.font='600 20px "Noto Sans KR",sans-serif';g.textBaseline='middle';g.fillText('LIVE · '+v.n,30,21);F.lt.needsUpdate=true;}
  const v=F.v;JC.cam.position.set(...v.p);JC.cam.lookAt(...v.t);JC.cam.updateMatrixWorld();
  const sp=sky.position.clone(),tp=stars.position.clone(),hi=hemi.intensity;JC.cam.layers.mask=camera.layers.mask;
  try{sky.position.copy(JC.cam.position);stars.position.copy(JC.cam.position);hemi.intensity=.25+.35*dayF;
    renderer.setRenderTarget(F.rt);renderer.render(scene,JC.cam);}catch(e){console.warn(e);}
  renderer.setRenderTarget(null);sky.position.copy(sp);stars.position.copy(tp);hemi.intensity=hi;}   // 색 보정(toneMapping)·환경맵은 바꾸지 않음 — 바꾸면 모든 셰이더를 다시 만들어 1~2초 멈춤
/* ---- 모드 (지금 있는 곳 기준) ---- */
function brZone(x,z){if(Math.abs(x-JC.x)<400&&Math.abs(z-JC.z)<400)return 'jcs';if(Math.hypot(x-NV.x,z-NV.z)<8000)return 'navy';if(Math.hypot(x-ARTY.x,z-ARTY.z)<4000)return 'army';return 'air';}
const BR_INFO={jcs:['🏛 합동참모본부 · 지하 전투작전지휘실','위쪽 버튼(또는 1 · 2 · 3)으로 육군 · 해군 · 공군 기지로 이동 · K 전군 현황'],army:['🪖 육군 · 전방 포병대대 (연천)','K 또는 B: 포병 사격 지휘 · M 지도 · 0 합참 복귀'],
  navy:['⚓ 해군 · 제1항모전단 (동해)','K 또는 N: 함대 지휘 (함재기 출격 · 순항미사일) · 0 합참 복귀'],air:['✈ 공군 · 제11전투비행단 (K-2)','K 지휘 · J 상황실 · T 레이더 · M 지도 · 0 합참 복귀']};
function brApply(m){if(BRX.m===m)return;BRX.m=m;while(RADIO.length)RADIO.shift().remove();const B=document.body.classList;['jcs','army','navy','air'].forEach(k=>B.toggle('br-'+k,k===m));
  for(const b of $('brbar').children)b.classList.toggle('on',b.dataset.b===m);$('brinfo').innerHTML=`<b>${BR_INFO[m][0]}</b><span>${BR_INFO[m][1]}</span>`;
  if(m!=='air'){if(!$('cmd').hidden)toggleCmd();if(!$('sit').hidden)toggleSit();if(radarOpen())toggleRadar(false);if(towerMode)setTower(false);$('acp').hidden=true;}
  if(m!=='army'&&!$('arty').hidden)artyShow(false);if(m!=='navy'&&nvOpen())nvShow(false);if(m!=='jcs'&&jcOpen())jcShow(false);}
function jcEnter(){if(boarded)unboard();if(towerMode)setTower(false);if(mapOpen)openMap(false);pos.set(JC.x,1.7,JC.z+11.3);yaw=0;pitch=-.05;crouch=false;floorY=0;}
const BR_NM={jcs:'🏛 합동참모본부',army:'🪖 육군 — 전방 포병대대',navy:'⚓ 해군 — 제1항모전단',air:'✈ 공군 — 제11전투비행단'};
function brGo(m,open=true){if(!st.started)return;if(boarded)unboard();const fd=$('brfade');fd.innerHTML=`<div>${BR_NM[m]}</div>`;fd.classList.add('on');NV.cam=null;try{if(ARTY.cam)ARTY.cam=null;}catch(e){}delete window.__camov;
  setTimeout(()=>{if(m==='jcs')jcEnter();else if(m==='air')goOffice();else travelTo(m==='army'?ARTY.tv[2]:NV.tv[0]);floorY=gFloor(pos.x,pos.z);brApply(m);
    if(open&&TOUCH!==null){if(m==='jcs')jcShow(true);else if(m==='army')artyShow(true);else if(m==='navy')nvShow(true);}
    setTimeout(()=>fd.classList.remove('on'),250);tone(700,900,.08,'triangle',.05);},380);}
function brKey(){const m=BRX.m;if(m==='air')toggleCmd();else if(m==='army')artyToggle();else if(m==='navy')nvToggle();else jcToggle();}
$('brbar').addEventListener('click',e=>{const b=e.target.closest('button');if(b){e.stopPropagation();brGo(b.dataset.b);}});
$('brbar').addEventListener('touchstart',e=>{const b=e.target.closest('button');if(b){e.preventDefault();e.stopPropagation();brGo(b.dataset.b);}},{passive:false});
addEventListener('keydown',e=>{if(!st.playing||mapOpen||e.repeat)return;const k={Digit0:'jcs',Digit1:'army',Digit2:'navy',Digit3:'air',Numpad0:'jcs',Numpad1:'army',Numpad2:'navy',Numpad3:'air'}[e.code];if(k)brGo(k,false);});
$('mapLabels').addEventListener('click',e=>{const b=e.target.closest('.lb.br');if(b){openMap(false);brGo(b.dataset.br,false);}});
function jcBrLabels(pj){let h='';for(const [m,x,z,n] of[['air',0,0,'✈ 공군 — 제11전투비행단'],['army',ARTY.x,ARTY.z,'🪖 육군 — 전방 포병대대'],['navy',NV.x,NV.z,'⚓ 해군 — 제1항모전단'],['jcs',JC.x,JC.z,'🏛 합동참모본부']]){const p=pj(x,z);if(p)h+=`<div class="lb home br" data-br="${m}" style="left:${p[0]}px;top:${p[1]}px;cursor:pointer;pointer-events:auto">${n}</div>`;}return h;}
/* ---- 전군 현황 창 (🏛 합참 · K) ---- */
const jcOpen=()=>!$('jcsp').hidden;
function jcShow(on){$('jcsp').hidden=!on;$('bJcs').classList.toggle('on',on);if(on)$('jcspBody').innerHTML=jcHTML();uiMode(panOpen());}
function jcToggle(){const on=$('jcsp').hidden;if(on){if(radarOpen())toggleRadar(false);toggleSet(false);}jcShow(on);}
function jcHTML(){const fl=FLIGHTS.filter(F=>F.st!=='park').length;let pk=0;try{pk=UNITS.filter(U=>!U.F).length;}catch(e){}const J=NV.jets,air=J.filter(N=>N.st!=='park').length;
  const card=(m,ic,t,L,k)=>`<div class="brc"><div class="brh">${ic} <b>${t}</b></div><div class="small">${L.join('<br>')}</div><button class="b" data-b="${m}">${ic} 이동 · 지휘 (${k})</button></div>`;
  return `<div class="cur">📅 작전 <b>${CAMP.day}일차</b> · <b style="color:#ff8a76">DEFCON 2</b> · 적 기지 <b style="color:#ff8a76">${enDead().length}/${ENEMY.length}</b> 파괴</div>`+
    card('air','✈','공군 — 제11전투비행단 (K-2)',[`작전 중 편대 ${fl} · 출격 가능 기체 ${pk}`,`격추 ${WAR.kill} · 요격 ${WAR.icp} · 작전 ${WAR.opOk}성공 ${WAR.opFail}실패`],3)+
    card('army','🪖','육군 — 전방 포병대대 (연천)',['K9 자주포 20문 · 천무 다련장 8대','휴전선 북쪽 적 진지를 포격'],1)+
    card('navy','⚓','해군 — 제1항모전단 (동해)',[`항모 대한민국함 + 호위함 ${NV.ships.length-1}척`,`함재기 ${J.length}기 (출격 ${air}) · 순항미사일 ${NV.stock}발`],2)+campSummary();}
$('jcsp').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.a==='close'){jcShow(false);return;}if(b.dataset.b){jcShow(false);brGo(b.dataset.b);}});
$('bJcs').addEventListener('click',jcToggle);
/* ---------- 2026-12-12: 부대별 상황(돌발 사건) ----------
   공군기지 = 기존 공습 · 적기 침투 · 알러트(hud.js warTick · orders.js evTick, 공군에 있을 때만). 여기서는 해군 · 육군 · 합참에 있을 때 그 부대 일만 생김 */
const BREV={t:{navy:35,army:30,jcs:50},last:{}};
const brLater=(ms,f)=>setTimeout(f,ms);
const brPick=L=>L[Math.random()*L.length|0];
const BREV_L={
  navy:[()=>{radioN('세종대왕함','함대 사령부, 여기는 세종대왕함. 소나 접촉 — 방위 0-3-5, 거리 12km. 잠수함으로 추정!');tone(700,700,.25,'square',.05);
      brLater(4000,()=>radioN('함대 작전관','의장님, 대잠 경계를 강화합니다. 대구함 · 충남함이 대잠 탐색에 나섭니다.'));
      brLater(35000,()=>radioN('대구함','접촉 소실 — 적 잠수함 북쪽으로 이탈 추정. 계속 경계합니다.'));},
    ()=>{radioN('이지스 전투체계','미확인 항공기 2기, 북서쪽 180km에서 항모전단 쪽으로 고속 접근!');toast('⚓ 적기 접근 — 알러트 함재기 2기 긴급 발진');for(let i=0;i<3;i++)setTimeout(()=>tone(990,990,.18,'square',.05),i*400);
      brLater(3500,()=>{radioN('비행갑판 통제','캐터펄트 1 · 2번, 알러트 함재기 긴급 발진!');try{nvLaunch(2);}catch(e){}});
      brLater(70000,()=>radioN('CAP 편대','적기 북쪽으로 회피 — 상황 종료. 초계 계속합니다.'));},
    ()=>{const L=enAlive().filter(e=>e.ty==='nav').sort((a,b)=>b.x-a.x),e=L[0];if(!e){radioN('해군작전사령부','동해 북방한계선 이북 특이 동향 없음.');return;}
      NV.ui.tgt=e.id;radioN('해군작전사령부',`${e.nm}에서 적 고속정 여러 척이 출항했습니다! 순항미사일 타격을 검토하십시오.`);toast(`⚓ ${e.nm} — 함대 지휘(K) 창에 표적으로 지정됨`);},
    ()=>{radioN('세종대왕함','탄도미사일 발사 탐지! 함흥 부근 — SPY-1D 레이더로 추적 중.');tone(880,880,.3,'square',.05);
      brLater(18000,()=>radioN('세종대왕함','탄착 확인 — 동해 공해상. 아군 피해 없음. 궤적 자료를 합참에 보고합니다.'));},
    ()=>{radioN('소양함 (군수지원함)','항모 우현 쪽 해상 보급 준비 완료. 유류 · 탄약 이송을 시작합니다.');brLater(9000,()=>radioN('함장','보급 중에도 함재기 운용에는 지장 없습니다.'));}],
  army:[()=>{const L=enAlive().filter(e=>e.ty==='art'||e.ty==='mlrs').sort((a,b)=>Math.hypot(a.x-ARTY.x,a.z-ARTY.z)-Math.hypot(b.x-ARTY.x,b.z-ARTY.z)),e=L[0];
      if(!e){radioA('관측소','전방 적 포병 진지 조용함 — 특이 동향 없음.');return;}ARTY.tgtSet(e.id);
      radioA('대포병 레이더',`${e.nm}에서 적 포병 사격 징후! 갱도 문이 열렸습니다 — 대포병 사격 준비!`);toast(`💥 ${e.nm} — 포병 사격(K) 창에 표적으로 지정됨`);for(let i=0;i<3;i++)setTimeout(()=>tone(820,820,.2,'square',.05),i*380);},
    ()=>{radioA('전방 GP','휴전선 북쪽에서 총격 발생! 경고 방송 후 대응 사격 실시.');brLater(5000,()=>radioA('기갑대대장','K2 전차 3중대 방벽 진지 전투 배치 완료. 포탑 북쪽 지향.'));
      brLater(30000,()=>radioA('전방 GP','적 총격 멈춤 — 아군 피해 없음.'));},
    ()=>{const L=enAlive().filter(e=>e.ty==='army'),e=brPick(L);if(!e){radioA('정찰 드론','적 기계화 부대 움직임 없음.');return;}ARTY.tgtSet(e.id);
      radioA('정찰 드론',`${e.nm} — 전차 · 장갑차 행렬이 남쪽으로 이동 중! 천무 유도탄 사거리 안입니다.`);toast(`💥 ${e.nm} — 포병 사격(K) 창에 표적으로 지정됨`);},
    ()=>{radioA('기갑대대장','K2 전차 4중대, 동쪽 훈련장에서 쐐기 대형 기동 훈련 중. 이상 없음.');},
    ()=>{radioA('포대 정비반','K9 포신 점검 끝 — 전 포대 사격 가능. 탄약 차량 대기 중.');}],
  jcs:[()=>{const n=enAlive().length;radioJ('합참 정보본부',`휴전선 이북 적 군사기지 ${n}곳 활동 중. 각 군 기지로 가서 대응하십시오.`);},
    ()=>{const a=NV.jets?NV.jets.filter(N=>N.st==='air').length:0;radioJ('작전본부장',`해군 항모전단 동해 작전 중 — 함재기 ${a}기 비행 중. 순항미사일 ${NV.stock}발 남음.`);},
    ()=>{radioJ('작전본부장',`육군 전방 포병대대 · 기갑대대(K2 40대) 전투 준비 끝. 공군 제11전투비행단(대구) 알러트 대기 중.`);}]};
function brEvTick(dt){const m=BRX.m;if(!BREV_L[m]||!st.started||!st.playing)return;BREV.t[m]-=dt;if(BREV.t[m]>0)return;
  BREV.t[m]=m==='jcs'?150+Math.random()*150:110+Math.random()*190;const L=BREV_L[m];let i;do{i=Math.random()*L.length|0;}while(L.length>1&&i===BREV.last[m]);BREV.last[m]=i;try{L[i]();}catch(e){console.warn(e);}}
function jcTick(dt){{const fr=jcIn(camera.position)&&!mapOpen?80:9000;if(camera.far!==fr){camera.far=fr;camera.updateProjectionMatrix();}}   // 2026-12-13: 지하 지휘실 안에선 바깥 세상을 그리지 않음 (렉 줄이기)
  if(!st.started)return;const z=brZone(pos.x,pos.z);if(z!==BRX.m)brApply(z);brEvTick(dt);
  if(jcIn(camera.position)&&!mapOpen){if((JC.st+=dt)>1){JC.st=0;jcDraw();if(jcOpen())$('jcspBody').innerHTML=jcHTML();}jcFeed();}}
