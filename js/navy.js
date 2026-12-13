/* ---------- 2026-12-12: 해군 — 동해 항모전단 ----------
   동해 한가운데(울릉도 남동쪽)에 항공모함 '대한민국함(CVN-01)'과 호위함 8척이 북쪽을 보고 진형을 이룬다.
   항모: 길이 333m · 비행갑판 폭 77m · 9° 경사 착함 갑판 · 우현 아일랜드 · 엘리베이터 4기 · 캐터펄트 4기 · 어레스팅 와이어 4줄 · 함재기 F/A-18E · F-35.
   ⚓ 함대(N) 창: 함재기 캐터펄트 출격 · 착함(어레스팅 와이어) 귀환 · 이지스 구축함 함대지 순항미사일 · 함정 보기.
   배는 움직이지 않음(perf.js가 합쳐 그림). 항모 갑판 위는 걸어 다닐 수 있음(nvWalk · nvFloor). 좌표: 항모 기준 x=우현(+) · z=함미(+), 함수는 -z(북쪽). */
const NV={x:KR_NAVY[0],z:KR_NAVY[1],deck:18.35,ships:[],jets:[],ms:[],stock:64,log:[],cam:null,ui:{tgt:null,n:2},rad:[],jbd:[],lit:[],t:0,tv:[],lbl:[]};
const nvM={hullV:M(0x3a4047,.74,.22,{vertexColors:true,side:THREE.DoubleSide}),hull:M(0x3a4047,.74,.22),steel:M(0x4b5158,.6,.35),dk:M(0x14171a,.8,.2),glass:M(0x061014,.1,.75),
  white:M(0x9da1a1,.5,.1),black:M(0x050607,.85,.1),red:M(0x4a0806,.6,.1),deckS:M(0x1d2023,.88,.12,{side:THREE.DoubleSide}),wire:M(0x2a2b2c,.4,.8),sub:M(0x0b0c0d,.7,.15),
  emR:new THREE.MeshBasicMaterial({color:0xff2a1a}),emG:new THREE.MeshBasicMaterial({color:0x2aff6a}),emW:new THREE.MeshBasicMaterial({color:0xfff4d8}),emO:new THREE.MeshBasicMaterial({color:0xffa020})};
// 태극기 (합참 벙커에서도 씀)
function krFlagTex(w=300,h=200){return canvasTex(w,h,(g)=>{g.fillStyle='#f4f4f0';g.fillRect(0,0,w,h);const r=h/4,cx=w/2,cy=h/2,an=Math.atan2(2,3);
  g.save();g.translate(cx,cy);g.rotate(an);g.fillStyle='#c60c30';g.beginPath();g.arc(0,0,r,PI,PI*2);g.fill();g.fillStyle='#003478';g.beginPath();g.arc(0,0,r,0,PI);g.fill();
  g.fillStyle='#c60c30';g.beginPath();g.arc(-r/2,0,r/2,0,PI*2);g.fill();g.fillStyle='#003478';g.beginPath();g.arc(r/2,0,r/2,0,PI*2);g.fill();g.restore();
  const tri=(ang,pat)=>{g.save();g.translate(cx+Math.cos(ang)*r*1.75,cy+Math.sin(ang)*r*1.75);g.rotate(ang+PI/2);g.fillStyle='#111';const L=r,T=h/24,S=h/48;
    pat.forEach((b,i)=>{const y=(i-1)*(T+S);if(b)g.fillRect(-L/2,y-T/2,L,T);else{g.fillRect(-L/2,y-T/2,L*.46,T);g.fillRect(L*.04,y-T/2,L*.46,T);}});g.restore();};
  tri(PI+an,[1,1,1]);tri(an,[0,0,0]);tri(-an,[0,1,0]);tri(PI-an,[1,0,1]);});}
// ---- 배 몸체: 함미(t=0)→함수(t=1) 단면을 이어 붙임. 흘수선 아래는 어둡게(꼭짓점 색). 갑판은 따로
function nvHull(L,B,H,o={}){const N=o.n||36,tr=o.tr??.84,sh=o.sh||0,pos=[],col=[],dp=[];
  const W=t=>t<.55?B/2*(tr+(1-tr)*Math.min(1,t/.34)):B/2*Math.pow(Math.max(0,1-((t-.55)/.45)**2),.62),Hd=t=>H+(t>.6?((t-.6)/.4)**2*sh:0);
  const ring=t=>{const w=W(t),h=Hd(t),z=L/2-t*L,P=[[-w*.72,-2.6,.25],[-w*.86,0,.25],[-w*.875,1.0,.25],[-w*.88,1.3,1],[-w,h,1]];return [...P,...P.slice().reverse().map(([x,y,c])=>[-x,y,c])].map(([x,y,c])=>[x,y,z,c]);};
  const tri=(a,b,c)=>{for(const p of[a,b,c]){pos.push(p[0],p[1],p[2]);col.push(p[3],p[3],p[3]*1.04);}};
  let R0=ring(0);{const c=[0,H*.4,L/2,1];for(let k=0;k<9;k++)tri(c,R0[k],R0[k+1]);}
  for(let i=1;i<=N;i++){const R1=ring(i/N);for(let k=0;k<9;k++){if(k===4){dp.push(R0[4],R0[5],R1[5],R0[4],R1[5],R1[4]);continue;}tri(R0[k],R0[k+1],R1[k+1]);tri(R0[k],R1[k+1],R1[k]);}R0=R1;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
  const d=new THREE.BufferGeometry();d.setAttribute('position',new THREE.Float32BufferAttribute(dp.flatMap(p=>[p[0],p[1],p[2]]),3));d.computeVertexNormals();return {g,d,W,Hd};}
const nvFrG=new Map();
function nvFr(p,a,b,h,tp,mat,x,y,z,ry){let g=nvFrG.get(tp);if(!g){g=new THREE.CylinderGeometry(Math.SQRT2*tp,Math.SQRT2,1,4,1);g.rotateY(PI/4);g.translate(0,.5,0);nvFrG.set(tp,g);}
  const m=new THREE.Mesh(g,mat);m.scale.set(a,h,b);m.position.set(x,y,z);if(ry)m.rotation.y=ry;p.add(m);return m;}
const nvBox=(p,w,h,d,mat,x,y,z)=>box(w,h,d,mat,x,y,z,p);
const nvCy=(p,a,b,h,mat,x,y,z,rx,rz,s=12)=>{const c=cyl(a,b,h,mat,s);c.position.set(x,y,z);if(rx)c.rotation.x=rx;if(rz)c.rotation.z=rz;p.add(c);return c;};
const nvSph=(p,r,mat,x,y,z)=>{const s=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),mat);s.position.set(x,y,z);p.add(s);return s;};
function nvTxtM(s,w,h,col){return new THREE.MeshStandardMaterial({map:canvasTex(w,h,(g)=>{g.fillStyle=col||'#b9bcb8';g.font=`900 ${h*.86}px "Barlow Condensed",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(s,w/2,h*.55);}),transparent:true,alphaTest:.4,roughness:.8,metalness:0,depthWrite:false});}
function nvLabel(p,s,w,h,x,y,z,ry){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),nvTxtM(s,256,128));m.position.set(x,y,z);m.rotation.y=ry;p.add(m);return m;}
// 근접방어무기(CIWS) · 램(RAM) · 레이더돔 · 항해등
function nvCiws(p,x,y,z,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);nvCy(g,1.1,1.25,1.1,nvM.steel,0,.55,0);nvCy(g,.75,.75,1.7,nvM.white,0,1.9,0);nvSph(g,.75,nvM.white,0,2.75,0);
  nvCy(g,.16,.16,2.4,nvM.dk,0,1.6,1.5,PI/2);nvBox(g,1.6,.9,1.2,nvM.white,0,1.5,.3);return g;}
function nvRam(p,x,y,z,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);nvCy(g,.9,1.1,1.2,nvM.steel,0,.6,0);const b=nvBox(g,1.7,1.5,3,nvM.white,0,2.1,0);b.rotation.x=-.25;nvBox(g,1.5,1.3,.05,nvM.dk,0,2.45,-1.5).rotation.x=-.25;return g;}
function nvNavL(p,x,y,z,m){const s=new THREE.Mesh(new THREE.SphereGeometry(.28,8,6),m);s.position.set(x,y,z);p.add(s);NV.lit.push(s);return s;}

/* ====================== 호위함 ====================== */
// sp: L 길이 · B 폭 · H 건현 · sh 함수 솟음 · blk 상부구조 [t0,t1,폭비,높이,기울기] · spy 이지스 레이더 [[t,높이,앞(1)/뒤(-1)]] · mast [t,높이] · gun t · vls [[t0,t1]] · stk 연돌 [[t,높이]] · helo 헬기갑판 끝 t · ciws [[t,높이]] · num 선체번호
function nvShip(sp){const g=new THREE.Group(),{L,B,H}=sp;const h=nvHull(L,B,H,sp);const hull=new THREE.Mesh(h.g,nvM.hullV),dk=new THREE.Mesh(h.d,nvM.deckS);g.add(hull,dk);
  const zO=t=>L/2-t*L,wO=h.W,hO=h.Hd;let top=H;
  for(const [t0,t1,wf,bh,tp,y0] of sp.blk||[]){const tm=(t0+t1)/2,base=hO(tm)+(y0||0);nvFr(g,wO(tm)*wf,(t1-t0)*L/2,bh,tp,nvM.hull,0,base,zO(tm));
    for(const sd of[-1,1])nvBox(g,.12,.9,(t1-t0)*L*.5,nvM.glass,sd*wO(tm)*wf*(1-(1-tp)*.85)+sd*.02,base+bh*.82,zO(tm));top=Math.max(top,base+bh);}
  for(const [t,y,f] of sp.spy||[]){const hw=wO(t)*.66,base=hO(t)+y;for(const sd of[-1,1]){const m=nvCy(g,2.1,2.1,.35,nvM.steel,sd*hw,base,zO(t)+f*2.4,0,0,8);m.rotation.order='YXZ';m.rotation.set(PI/2-.22,f>0?(sd>0?PI*.75:-PI*.75):(sd>0?PI*.25:-PI*.25),0);}}   // SPY-1D 위상배열 레이더 (앞 2면 · 뒤 2면, 살짝 하늘을 봄)
  if(sp.mast){const [t,mh]=sp.mast,b0=top-.2;nvFr(g,1.3,1.6,mh,.3,nvM.hull,0,b0,zO(t));for(let i=1;i<=3;i++)nvBox(g,6-i*1.3,.18,.25,nvM.dk,0,b0+mh*(.3+i*.18),zO(t));
    nvSph(g,.8,nvM.white,0,b0+mh+.6,zO(t));nvCy(g,.06,.06,6,nvM.dk,0,b0+mh+3.6,zO(t));nvCy(g,.7,.7,1.2,nvM.white,1.4,b0+mh*.55,zO(t)-.6);
    nvNavL(g,0,b0+mh+6.7,zO(t),nvM.emW);sp.mtop=b0+mh+6;
    const fl=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.6),new THREE.MeshStandardMaterial({map:KR_FLAG,side:THREE.DoubleSide,roughness:.9}));fl.position.set(1.3,b0+mh*.92,zO(t)+.2);fl.rotation.y=PI/2;g.add(fl);}
  if(sp.gun!=null){const t=sp.gun,z=zO(t),y=hO(t);nvFr(g,1.7,2.3,1.8,.55,nvM.hull,0,y,z);nvCy(g,.17,.22,7.5,nvM.steel,0,y+1.1,z-5.2,PI/2);}
  for(const [t0,t1] of sp.vls||[]){const tm=(t0+t1)/2;const v=nvBox(g,wO(tm)*.9,.3,(t1-t0)*L,VLSM,0,hO(tm)+.15,zO(tm));}
  for(const [t,sh2] of sp.stk||[]){nvFr(g,1.8,2.6,sh2,.7,nvM.hull,0,top-2,zO(t));nvBox(g,2.4,.25,3.6,nvM.black,0,top-2+sh2,zO(t));}
  if(sp.helo!=null){const t1=sp.helo,len=t1*L-2;const pl=new THREE.Mesh(new THREE.PlaneGeometry(B*.82,len),HELOM);pl.rotation.x=-PI/2;pl.position.set(0,hO(0)+.04,L/2-1-len/2);g.add(pl);}
  for(const [t,y] of sp.ciws||[])nvCiws(g,0,y,zO(t),t>.5?0:PI);
  for(const sd of[-1,1]){const t=.84,w=wO(t);nvLabel(g,sp.num,7,3.4,sd*(w*.95+.08),hO(t)*.62,zO(t),sd*PI/2);for(let i=0;i<4;i++)nvCy(g,.55,.55,1.6,nvM.white,sd*(wO(.5)-.9),hO(.5)+.9,zO(.42+i*.03),0,PI/2,10);}
  nvNavL(g,-wO(.55)*.95,top-1,zO(.55),nvM.emR);nvNavL(g,wO(.55)*.95,top-1,zO(.55),nvM.emG);nvNavL(g,0,hO(0)+2,L/2,nvM.emW);
  if(sp.king)for(const [t,kh] of sp.king){for(const sd of[-1,1])nvCy(g,.4,.5,kh,nvM.steel,sd*4,hO(t)+kh/2,zO(t));nvBox(g,9,.6,.6,nvM.steel,0,hO(t)+kh,zO(t));for(const sd of[-1,1]){const a=nvCy(g,.15,.15,14,nvM.steel,sd*9,hO(t)+kh*.6,zO(t),0,sd*1.15);}}
  return g;}
const VLSM=M(0xffffff,.8,.3,{map:canvasTex(64,128,(g,w,h)=>{g.fillStyle='#202326';g.fillRect(0,0,w,h);g.fillStyle='#121416';for(let y=2;y<h;y+=8)for(let x=2;x<w;x+=8)g.fillRect(x,y,6,6);g.strokeStyle='#3a3d40';g.strokeRect(1,1,w-2,h-2);})});
const HELOM=M(0xffffff,.88,.1,{map:canvasTex(256,256,(g,w,h)=>{g.fillStyle='#1d2023';g.fillRect(0,0,w,h);g.strokeStyle='#c8c8c0';g.lineWidth=5;g.beginPath();g.arc(w/2,h*.55,w*.3,0,7);g.stroke();
  g.lineWidth=4;g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.stroke();g.strokeStyle='#b89a20';g.lineWidth=3;g.strokeRect(6,6,w-12,h-12);})});
const KR_FLAG=krFlagTex();
// 잠수함 (도산안창호급 · 수상 항해)
function nvSub(){const g=new THREE.Group();const b=nvCy(g,4.8,4.8,70,nvM.sub,0,.6,0,PI/2,0,20);b.scale.set(1,1,.62);
  const n=new THREE.Mesh(new THREE.SphereGeometry(4.8,20,12,0,PI*2,0,PI/2),nvM.sub);n.rotation.x=-PI/2;n.position.set(0,.6,-35);n.scale.set(1,1.3,.62);g.add(n);
  const s=new THREE.Mesh(new THREE.ConeGeometry(4.8,13,20,1,true),nvM.sub);s.rotation.x=PI/2;s.position.set(0,.6,41.5);s.scale.set(1,1,.62);g.add(s);
  nvFr(g,1.3,4.6,7.5,.85,nvM.sub,0,3.4,-12);nvBox(g,9,.4,1.6,nvM.sub,0,8.2,-13);for(const sd of[-1,1])nvBox(g,.4,3.4,1,nvM.sub,sd*.4,1,41).rotation.z=sd*PI/4;
  nvCy(g,.15,.15,4,nvM.steel,.4,12.5,-12);nvCy(g,.25,.25,3,nvM.steel,-.4,12,-11.5);nvNavL(g,0,11.4,-12,nvM.emW);nvLabel(g,'083',4,2,0,9,-15.5,PI);return g;}

/* ====================== 항공모함 ====================== */
const NV_DECK=[[-13,-167],[13,-167],[19,-150],[23,-128],[26,-100],[28,-70],[29,-30],[29,40],[29,130],[27,160],[24,168],[-22,168],[-28,150],[-34,110],[-42,40],[-48,-25],[-47,-45],[-38,-60],[-24,-78],[-19,-100],[-17,-130],[-15,-155]];
const NV_ELV=[[27,43,-98,-80],[28.5,44.5,-66,-48],[29,45,22,40],[-53,-37,78,96]];   // 엘리베이터 4기 [x0,x1,z0,z1]
const NV_AX=[-2,165],NV_D=[-36/Math.hypot(36,220),-220/Math.hypot(36,220)],NV_N=[-NV_D[1],NV_D[0]];   // 착함 갑판 축 (함미 → 좌현 앞쪽, 9.3°)
const NV_TD=[NV_AX[0]+NV_D[0]*50,NV_AX[1]+NV_D[1]*50];   // 착함 지점 (3번 와이어)
const NV_CAT=[[4,-74,4,-163],[-12,-74,-12,-161],[-22,12,-38,-48],[-34,18,-46,-28]].map(([a,b,c,d])=>{const L=Math.hypot(c-a,d-b);return {s:[a,b],e:[c,d],L,d:[(c-a)/L,(d-b)/L],busy:null};});
const NV_ISL=[20.5,31.5,-29,15];
const nvDeckTex=canvasTex(640,2048,(g,w,h)=>{const k=h/340,P=(x,z)=>[(x+53.125)*k,(z+170)*k];
  g.fillStyle='#202224';g.fillRect(0,0,w,h);for(let i=0;i<70000;i++){const v=22+Math.random()*16|0;g.fillStyle=`rgb(${v},${v+1},${v+3})`;g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1+Math.random()*2);}
  for(let i=0;i<260;i++){g.fillStyle=`rgba(6,6,6,${.05+Math.random()*.14})`;const [x,y]=P(-44+Math.random()*72,-165+Math.random()*330);g.beginPath();g.ellipse(x,y,4+Math.random()*28,3+Math.random()*18,Math.random()*3,0,7);g.fill();}
  const ln=(x0,z0,x1,z1,c,wd,dash)=>{g.strokeStyle=c;g.lineWidth=wd*k;g.setLineDash(dash?dash.map(v=>v*k):[]);g.beginPath();g.moveTo(...P(x0,z0));g.lineTo(...P(x1,z1));g.stroke();g.setLineDash([]);};
  const ax=(s,o)=>[NV_AX[0]+NV_D[0]*s+NV_N[0]*o,NV_AX[1]+NV_D[1]*s+NV_N[1]*o];
  for(let i=0;i<90;i++){const o=(Math.random()-.5)*9,s0=20+Math.random()*60;ln(...ax(s0,o),...ax(s0+20+Math.random()*90,o+(Math.random()-.5)),`rgba(8,8,8,${.12+Math.random()*.2})`,.25+Math.random()*.3);}   // 타이어 자국
  for(const o of[-12,12])ln(...ax(0,o),...ax(226,o),'#c9c9c2',.5,[4,3]);ln(...ax(0,0),...ax(226,0),'#c9c9c2',.35,[6,6]);ln(...ax(0,15),...ax(226,15),'#b8961e',.35);   // 착함 구역 선 · 중앙선 · 파울 라인(노랑)
  for(const s of[38,50,62,74])ln(...ax(s,-14),...ax(s,14),'#3a3a38',.35);
  for(const C of NV_CAT){ln(C.s[0],C.s[1],C.e[0],C.e[1],'#0b0c0d',.7);for(const o of[-.6,.6])ln(C.s[0]+C.d[1]*o*-1,C.s[1]+C.d[0]*o,C.e[0]+C.d[1]*o*-1,C.e[1]+C.d[0]*o,'#4b4d4f',.15);
    const b=[C.s[0]-C.d[0]*14,C.s[1]-C.d[1]*14];g.save();g.translate(...P(...b));g.rotate(Math.atan2(C.d[1],C.d[0])+PI/2);g.strokeStyle='#b8961e';g.lineWidth=.35*k;g.strokeRect(-5.5*k,-2*k,11*k,4*k);g.restore();
    ln(C.s[0]-C.d[1]*-3,C.s[1]-C.d[0]*3,C.s[0]+C.d[1]*-3,C.s[1]+C.d[0]*3,'#b8961e',.4);}
  ln(16,-160,16,150,'#a8891c',.3);ln(-4,-60,12,40,'#a8891c',.3);ln(12,40,16,60,'#a8891c',.3);ln(-6,-150,-6,-60,'#a8891c',.25);   // 노란 유도선
  for(const [x0,x1,z0,z1] of NV_ELV){g.strokeStyle='#b8961e';g.lineWidth=.45*k;g.setLineDash([1.2*k,.8*k]);const [a,b]=P(x0+.4,z0+.4),[c,d]=P(x1-.4,z1-.4);g.strokeRect(a,b,c-a,d-b);g.setLineDash([]);}
  g.fillStyle='#bdbdb6';g.font=`900 ${17*k}px "Barlow Condensed",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('01',...P(-1,-140));
  g.save();g.translate(...P(...ax(14,0)));g.rotate(Math.atan2(NV_D[1],NV_D[0])+PI/2);g.font=`900 ${9*k}px "Barlow Condensed",Arial,sans-serif`;g.fillText('01',0,0);g.restore();});
nvDeckTex.repeat.set(1/106.25,1/340);nvDeckTex.offset.set(.5,.5);
const nvDeckM=M(0xffffff,.86,.12,{map:nvDeckTex});
function nvCarrier(){const g=new THREE.Group();const sh=new THREE.Shape();NV_DECK.forEach(([x,z],i)=>i?sh.lineTo(x,-z):sh.moveTo(x,-z));
  const h=nvHull(317,41,16.6,{tr:.9,n:44});g.add(new THREE.Mesh(h.g,nvM.hullV),new THREE.Mesh(h.d,nvM.deckS));
  const ex=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:7.3,bevelEnabled:false}),nvM.hull);ex.rotation.x=-PI/2;ex.position.y=11;g.add(ex);   // 스폰슨 · 갑판 두께
  const top=new THREE.Mesh(new THREE.ShapeGeometry(sh),nvDeckM);top.rotation.x=-PI/2;top.position.y=NV.deck;top.receiveShadow=true;g.add(top);
  for(const [x0,x1,z0,z1] of NV_ELV){const s=new THREE.Shape([new THREE.Vector2(x0,-z0),new THREE.Vector2(x1,-z0),new THREE.Vector2(x1,-z1),new THREE.Vector2(x0,-z1)]);const e=new THREE.Mesh(new THREE.ShapeGeometry(s),nvDeckM);e.rotation.x=-PI/2;e.position.y=NV.deck;g.add(e);
    nvBox(g,x1-x0,1.1,z1-z0,nvM.steel,(x0+x1)/2,NV.deck-.6,(z0+z1)/2);const sd=x0>0?1:-1,xe=sd>0?x0+.35:x1-.35;nvBox(g,.5,5.8,z1-z0-1,nvM.black,sd>0?28.6:-36.6+(-.3),13.9,(z0+z1)/2);}   // 엘리베이터 + 아래 격납고 출입구
  // 아일랜드 (함교): 층마다 조금씩 좁아지는 철 구조 + 창문 띠 + 선체번호 + 마스트 · 레이더
  const [ix0,ix1,iz0,iz1]=NV_ISL,ixc=(ix0+ix1)/2;
  const lv=[[18.3,24,1,1],[24,29,.94,.92],[29,34.2,.9,.82],[34.2,37.5,.78,.6]];
  for(const [y0,y1,wf,lf] of lv){const zc=(iz0+iz1)/2-(1-lf)*8,hl=(iz1-iz0)/2*lf;nvBox(g,(ix1-ix0)*wf,y1-y0,hl*2,nvM.hull,ixc,(y0+y1)/2,zc);
    if(y0>=24){nvBox(g,(ix1-ix0)*wf+.1,1.1,hl*2-1.5,nvM.glass,ixc,y1-.9,zc);nvBox(g,(ix1-ix0)*wf-1,1.1,.12,nvM.glass,ixc,y1-.9,zc-hl-.02);nvBox(g,(ix1-ix0)*wf-1,1.1,.12,nvM.glass,ixc,y1-.9,zc+hl+.02);}}
  {const b=nvBox(g,(ix1-ix0)*.95,1.6,4,nvM.glass,ixc,32.6,iz0+5.6);b.rotation.x=.35;}   // 함교 앞 경사 창
  for(const sd of[-1,1])nvLabel(g,'01',8,7,ixc+sd*((ix1-ix0)*.47+.06),27.2,-4,sd*PI/2);
  nvBox(g,3.2,6,5,nvM.black,ixc,40.2,-8);nvBox(g,4,.4,6,nvM.dk,ixc,43.3,-8);   // 연돌 자리 (배기구)
  nvFr(g,2.2,2.6,10,.45,nvM.hull,ixc,37.5,-16);nvBox(g,9,.3,.3,nvM.dk,ixc,44,-16);nvBox(g,6,.3,.3,nvM.dk,ixc,46,-16);   // 앞 마스트
  const r48=new THREE.Group();r48.position.set(ixc,48.2,-16);g.add(r48);nvCy(r48,.5,.6,.8,nvM.steel,0,0,0);const pa=nvBox(r48,5.4,5,.45,nvM.steel,0,3,0);pa.rotation.x=-.26;nvBox(r48,5,4.6,.05,nvM.dk,0,3,.27).rotation.x=-.26;NV.rad.push([r48,1.6]);
  nvFr(g,1.4,1.6,6.5,.5,nvM.hull,ixc,37.5,6);const r49=new THREE.Group();r49.position.set(ixc,44.4,6);g.add(r49);nvCy(r49,.4,.5,.6,nvM.steel,0,0,0);
  {const d=nvBox(r49,7.4,3.8,.25,nvM.wire,0,2.3,-.4);d.rotation.x=-.1;nvCy(r49,.08,.08,2.6,nvM.steel,0,2,.9,PI/2);}NV.rad.push([r49,-1.1]);
  for(const sd of[-1,1])nvSph(g,1.5,nvM.white,ixc+sd*3.2,38.9,-1);nvSph(g,1.1,nvM.white,ixc,38.6,10);nvCy(g,.08,.08,8,nvM.dk,ixc+1,52,-16);nvNavL(g,ixc,56,-16,nvM.emW);nvNavL(g,ixc+1,56.2,-16,nvM.emR);
  {const fl=new THREE.Mesh(new THREE.PlaneGeometry(4.5,3),new THREE.MeshStandardMaterial({map:KR_FLAG,side:THREE.DoubleSide,roughness:.9}));fl.position.set(ixc+4.6,45,-16);fl.rotation.y=PI/2;g.add(fl);}
  // 착함 장비: 어레스팅 와이어 4줄 · 광학 착함 유도장치(미트볼) · LSO 플랫폼
  for(const s of[38,50,62,74]){const c=[NV_AX[0]+NV_D[0]*s,NV_AX[1]+NV_D[1]*s];const w=nvCy(g,.05,.05,28,nvM.wire,c[0],NV.deck+.08,c[1],0,PI/2,6);w.rotation.set(0,Math.atan2(NV_N[0],NV_N[1])+PI/2,PI/2);w.rotation.order='YXZ';
    for(const o of[-14,14])nvBox(g,.5,.3,.5,nvM.dk,c[0]+NV_N[0]*o,NV.deck+.15,c[1]+NV_N[1]*o);}
  {const fx=-33,fz=95;nvBox(g,1.2,3,.8,nvM.dk,fx,NV.deck+1.5,fz);for(let i=0;i<6;i++){nvSph(g,.13,nvM.emG,fx-1.2-i*.5,NV.deck+2.3,fz+.2);nvSph(g,.13,nvM.emG,fx+1.2+i*.5,NV.deck+2.3,fz+.2);}nvBox(g,.5,.5,.2,nvM.emO,fx,NV.deck+2.4,fz-.45);
    nvBox(g,6,.35,4,nvM.steel,-32,NV.deck-.5,140);nvBox(g,4,1.4,.12,nvM.glass,-32,NV.deck+.4,138.2);}
  // 함수 앵커 · 함미 · 방어무기 (스폰슨 위)
  for(const sd of[-1,1])nvCy(g,1.1,1.1,.3,nvM.black,sd*9.5,12,-150,0,sd*PI/2,12);
  nvBox(g,30,7,.3,nvM.black,0,9.5,158.7);
  for(const [x,z,ry,f] of[[26,-138,0,nvCiws],[-26,-126,0,nvCiws],[31,152,PI,nvCiws],[-30,160,PI,nvCiws],[30,-112,0,nvRam],[-34,134,PI,nvRam]]){nvBox(g,6.5,.6,6.5,nvM.hull,x,15.9,z);f(g,x,16.2,z,ry);}
  for(let i=0;i<4;i++)nvCy(g,.07,.07,9,nvM.dk,-20+i*.4,NV.deck+4.5,-104-i*7);for(let i=0;i<3;i++)nvCy(g,.07,.07,9,nvM.dk,28.2,NV.deck+4.5,60+i*24);
  nvNavL(g,-46,NV.deck+.4,-25,nvM.emR);nvNavL(g,30,NV.deck+.4,-25,nvM.emG);
  return g;}
// 걷기 · 바닥: 항모 비행갑판 + 엘리베이터 (아일랜드는 막힘)
function nvLocal(x,z){return [x-NV.x,z-NV.z];}
function nvOnDeck(x,z){const [lx,lz]=nvLocal(x,z);if(Math.abs(lx)>60||Math.abs(lz)>175)return false;
  if(NV_ELV.some(([x0,x1,z0,z1])=>lx>x0+.3&&lx<x1-.3&&lz>z0+.3&&lz<z1-.3))return true;return krIn(NV.walkP,lx,lz);}
function nvWalk(x,z){if(!nvOnDeck(x,z))return false;const [lx,lz]=nvLocal(x,z),[a,b,c,d]=NV_ISL;if(lx>a-.3&&lx<b+.3&&lz>c-.3&&lz<d+.3)return false;return true;}
function nvFloor(x,z){return nvOnDeck(x,z)?NV.deck:null;}
NV.walkP=NV_DECK.map(([x,z])=>[x*.985,z*.993]);

/* ---- 진형: 항모 + 호위함 8척 (모두 북쪽으로 향함) ---- */
const NV_SPEC=[
  {nm:'세종대왕함',cls:'이지스 구축함 (KDX-III)',num:'991',dx:0,dz:-2300,L:166,B:21.4,H:8,sh:2.2,msl:1,blk:[[.52,.68,.78,9,.82],[.2,.36,.86,6,.85],[.36,.5,.7,4.5,.9]],spy:[[.68,5.5,1],[.2,3.4,-1]],mast:[.6,11],gun:.9,vls:[[.76,.84]],stk:[[.43,5]],helo:.18,ciws:[[.69,9.5+8],[.25,6+8]]},
  {nm:'율곡이이함',cls:'이지스 구축함 (KDX-III)',num:'992',dx:-1650,dz:950,L:166,B:21.4,H:8,sh:2.2,msl:1,blk:[[.52,.68,.78,9,.82],[.2,.36,.86,6,.85],[.36,.5,.7,4.5,.9]],spy:[[.68,5.5,1],[.2,3.4,-1]],mast:[.6,11],gun:.9,vls:[[.76,.84]],stk:[[.43,5]],helo:.18,ciws:[[.69,17.5],[.25,14]]},
  {nm:'정조대왕함',cls:'이지스 구축함 (KDX-III 배치-II)',num:'995',dx:1750,dz:-950,L:170,B:21.4,H:8.2,sh:2.2,msl:1,blk:[[.52,.68,.8,9.5,.82],[.2,.36,.86,6,.85],[.36,.5,.7,4.5,.9]],spy:[[.68,5.8,1],[.2,3.4,-1]],mast:[.6,10],gun:.9,vls:[[.76,.85]],stk:[[.43,5]],helo:.18,ciws:[[.69,18],[.25,14]]},
  {nm:'충무공이순신함',cls:'구축함 (KDX-II)',num:'975',dx:-1850,dz:-1350,L:150,B:17.4,H:7.4,sh:2,blk:[[.5,.68,.78,7.5,.85],[.2,.36,.85,5.5,.88],[.36,.5,.66,4,.9]],mast:[.6,13],gun:.88,vls:[[.74,.8]],stk:[[.44,5.5]],helo:.18,ciws:[[.67,15.5]]},
  {nm:'문무대왕함',cls:'구축함 (KDX-II)',num:'976',dx:1550,dz:1450,L:150,B:17.4,H:7.4,sh:2,blk:[[.5,.68,.78,7.5,.85],[.2,.36,.85,5.5,.88],[.36,.5,.66,4,.9]],mast:[.6,13],gun:.88,vls:[[.74,.8]],stk:[[.44,5.5]],helo:.18,ciws:[[.67,15.5]]},
  {nm:'대구함',cls:'호위함 (FFX-II)',num:'818',dx:0,dz:2500,L:122,B:14,H:6.2,sh:1.6,blk:[[.5,.68,.76,7,.82],[.18,.36,.84,5,.88]],mast:[.6,9],gun:.88,vls:[[.74,.8]],stk:[[.42,4]],helo:.17,ciws:[[.66,13.5]]},
  {nm:'소양함',cls:'군수지원함 (AOE-II)',num:'51',dx:-800,dz:250,L:190,B:25,H:9,sh:1.5,blk:[[.04,.22,.9,13,.88],[.8,.88,.8,6,.85]],mast:[.12,8],stk:[[.1,4]],king:[[.32,12],[.46,12],[.6,12],[.72,10]],ciws:[[.86,15.5]]},
  {nm:'도산안창호함',cls:'잠수함 (KSS-III)',num:'083',dx:950,dz:-1850,sub:true}];
function nvBuild(){const flat=g=>{g.updateMatrixWorld(true);const L=[];g.traverse(o=>{if(o.isMesh)L.push(o);});for(const o of L){o.matrixWorld.decompose(o.position,o.quaternion,o.scale);o.castShadow=o.receiveShadow=true;scene.add(o);}scene.remove(g);};
  const keep=new Set();NV.rad.forEach(([r])=>keep.add(r));
  const cv=nvCarrier();cv.position.set(NV.x,0,NV.z);scene.add(cv);
  // 회전하는 레이더는 따로 (움직이는 물체)
  cv.updateMatrixWorld(true);for(const [r] of NV.rad){r.updateMatrixWorld(true);const p=new THREE.Vector3();r.getWorldPosition(p);r.parent.remove(r);r.position.copy(p);scene.add(r);}
  flat(cv);NV.ships.push({nm:'대한민국함',cls:'항공모함 (CVN-01)',num:'01',x:NV.x,z:NV.z,L:333,cv:true});
  for(const sp of NV_SPEC){const g=sp.sub?nvSub():nvShip(sp);g.position.set(NV.x+sp.dx,0,NV.z+sp.dz);scene.add(g);flat(g);NV.ships.push(Object.assign({x:NV.x+sp.dx,z:NV.z+sp.dz,L:sp.L||83},sp));}
  // 항모전단 바다: 잔물결 노멀맵 + 하늘 반사, 물결은 천천히 흐름
  const nm=(()=>{const S=256,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),id=g.createImageData(S,S),hgt=new Float32Array(S*S);
    const W=[];for(let i=0;i<14;i++)W.push([1+Math.floor(Math.random()*7),Math.floor(Math.random()*7)-3,Math.random()*6.3,.5/(1+i*.3)]);
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){let v=0;for(const [a,b,p,am] of W)v+=Math.sin((a*x+b*y)/S*PI*2+p)*am;hgt[y*S+x]=v;}
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const dx=hgt[y*S+(x+1)%S]-hgt[y*S+(x+S-1)%S],dy=hgt[((y+1)%S)*S+x]-hgt[((y+S-1)%S)*S+x],l=Math.hypot(dx,dy,.6),i=(y*S+x)*4;
      id.data[i]=(-dx/l*.5+.5)*255;id.data[i+1]=(-dy/l*.5+.5)*255;id.data[i+2]=(.6/l*.5+.5)*255;id.data[i+3]=255;}
    g.putImageData(id,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(520,520);return t;})();
  NV.wm=new THREE.MeshStandardMaterial({color:0x07182a,roughness:.16,metalness:.25,normalMap:nm,normalScale:new THREE.Vector2(.55,.55)});
  const w=new THREE.Mesh(new THREE.PlaneGeometry(16000,16000),NV.wm);w.rotation.x=-PI/2;w.position.set(NV.x,-.05,NV.z);w.receiveShadow=true;scene.add(w);NV.water=w;
  // 함상 근무자 (색깔 조끼: 노랑 유도 · 초록 캐터펄트 · 빨강 무장 · 보라 연료 · 갈색 기체 담당 · 흰색 안전)
  const vest=c=>M(c,.8,0);const crew=[[0x8a7010,1,-2,-86,0],[0x8a7010,1,-14,-60,PI],[0x1f5a24,0,8,-80,-PI/2],[0x1f5a24,0,-18,-80,PI/2],[0x6a1010,0,12,-50,PI*.7],[0x4a1a5a,0,12,30,-PI/2],[0x4a2e18,0,12,46,-PI/2],
    [0xb0b0a8,0,-30,138,PI*.8],[0xb0b0a8,0,-28,141,PI*.8],[0x8a7010,1,10,100,-PI/2],[0x2a3a6a,0,24,-20,PI],[0x4a2e18,0,12,118,-PI/2],[0x6a1010,0,10,-104,-PI/2],[0x1f5a24,0,-6,-150,0]];
  for(const [c,wd,x,z,ry] of crew){const m=vest(c);const P=mkPerson(NV.x+x,NV.z+z,ry,{uni:m,capM:m,ear:true,wands:!!wd});P.g.position.y=NV.deck;P.nv=true;}
  // 갑판 견인차 3대
  for(const [x,z,ry] of[[22,-6,0],[-2,-40,.6],[22,90,PI]]){const t=new THREE.Group();t.position.set(NV.x+x,NV.deck,NV.z+z);t.rotation.y=ry;scene.add(t);nvBox(t,2.2,.9,3.4,M(0x6b6a60,.7,.2),0,.75,0);nvBox(t,1.6,.5,1.2,nvM.dk,0,1.45,.6);for(const [a,b] of[[-1,-1.1],[1,-1.1],[-1,1.1],[1,1.1]])nvCy(t,.42,.42,.4,nvM.black,a*1.05,.42,b,0,PI/2,12);}
  // 밤 갑판 조명 (아일랜드에서 갑판을 비춤)
  NV.pl=[[25,30,-40],[25,30,30],[-30,24,120]].map(([x,y,z])=>{const l=new THREE.PointLight(0xffe6c0,0,140,2);l.position.set(NV.x+x,y,NV.z+z);scene.add(l);return l;});
  NV.tv=[['⚓ 항모 대한민국함 — 비행갑판 (함교 앞)',NV.x+12,NV.z-34,.25],['⚓ 항모 — 함수 1·2번 캐터펄트',NV.x-4,NV.z-118,PI],['⚓ 항모 — 함미 착함 구역',NV.x+6,NV.z+150,.16]];
  NV.lbl=NV.ships.map(s=>[`${s.nm} (${s.num})`,s.x,s.z-(s.cv?120:s.L*.6)]);}
nvBuild();

/* ====================== 함재기 ====================== */
// 주기 자리 (항모 기준). cat: 처음부터 캐터펄트에 올라가 있는 기체
const NV_SPOT=[[4,-74,PI,0],[-12,-74,PI,1],[19,-96,-PI*.72],[19,-112,-PI*.72],[17,-44,-PI*.75],[17,-58,-PI*.75],[18,24,-PI*.75],[18,38,-PI*.75],[18,52,-PI*.75],[18,66,-PI*.75],[18,110,-PI*.75],[18,124,-PI*.75],[18,138,-PI*.75],[37,31,-PI/2]];
const NV_CS=['해룡','청룡','백룡','흑룡'];
function nvJets(){if(NV.jets.length||!MKJ)return;NV_SPOT.forEach(([x,z,ry,cat],i)=>{const ty=i<10?'f18':'f35';let J;try{J=MKJ(ty);}catch(e){return;}if(!J||!J.g)return;
    if(ty==='f35'){try{insPut(J.g.children[0],'f35','roklow');}catch(e){}}
    J.g.rotation.order='YXZ';const N={J,ty,i,spot:[x,z,ry],st:'park',lx:x,lz:z,y:0,h:ry,p:0,cat:cat??null,t:0,cs:`${NV_CS[i%4]} ${(i>>2)+1}`};if(cat!=null)NV_CAT[cat].busy=N;NV.jets.push(N);nvPose(N);});}
function nvPose(N){const g=N.J.g;g.position.set(NV.x+N.lx,NV.deck+N.y,NV.z+N.lz);g.rotation.set(-N.p,N.h,N.roll||0);}
const nvGear=(N,on)=>{const L=N.J.g.userData.gearM;if(L)L.forEach(m=>m.visible=on);};
const nvAB=(N,on)=>{(N.J.m&&N.J.m.ab||[]).forEach(c=>c.visible=on);};
function nvPath(N,P,next){N.path=P;N.pi=0;N.st='taxi';N.next=next;}
// 출격: 캐터펄트 위 기체부터, 없으면 주기 중인 기체를 빈 캐터펄트로 견인 이동
function nvLaunch(n=1){let k=0;for(let c=0;c<2&&k<n;c++){const C=NV_CAT[c];let N=C.busy;
    if(N&&N.st!=='park')continue;
    if(!N){N=NV.jets.find(j=>j.st==='park'&&j.cat==null);if(!N)break;C.busy=N;N.cat=c;const s=C.s,b=[s[0]-C.d[0]*26,s[1]-C.d[1]*26];nvPath(N,[[N.lx,N.lz],[(N.lx+b[0])/2-6,(N.lz+b[1])/2],b,s],'hook');k++;continue;}
    N.st='hook';N.t=0;k++;}
  if(!k){toast('출격할 수 있는 함재기가 없습니다 (모두 비행 중이거나 이동 중)');return;}
  radioN('항모 대한민국함',`함재기 ${k}기 캐터펄트 발진 준비! 제트 블라스트 디플렉터 상승.`);}
function nvRecover(){const A=NV.jets.filter(N=>N.st==='air');if(!A.length){toast('비행 중인 함재기가 없습니다');return;}
  A.forEach((N,i)=>{N.st='wait';N.t=-i*22;});radioN('항모 대한민국함',`함재기 ${A.length}기 귀환 명령 — 착함 패턴 진입, 3번 와이어 목표.`);}
const nvSin35=Math.tan(3.5*PI/180);
function nvJetTick(N,dt){N.t+=dt;const C=N.cat!=null?NV_CAT[N.cat]:null;
  if(N.st==='taxi'){const P=N.path,a=P[N.pi],b=P[N.pi+1];if(!b){N.st=N.next||'park';N.t=0;if(N.st==='park'){N.h=N.spot[2];}else if(C){N.h=Math.atan2(C.d[0],C.d[1]);}nvPose(N);return;}
    const dx=b[0]-N.lx,dz=b[1]-N.lz,d=Math.hypot(dx,dz),sp=5*dt;const th=Math.atan2(dx,dz);let dh=th-N.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));N.h+=dh*Math.min(1,dt*2.5);
    if(d<=sp){N.lx=b[0];N.lz=b[1];N.pi++;}else{N.lx+=dx/d*sp;N.lz+=dz/d*sp;}nvPose(N);return;}
  if(N.st==='hook'){if(!C){N.st='park';return;}const J=NV.jbd[N.cat];if(J)J.tg=1;N.h=Math.atan2(C.d[0],C.d[1]);N.lx=C.s[0];N.lz=C.s[1];nvPose(N);
    if(N.t>1.5)nvAB(N,true);if(N.t>4){N.st='cat';N.t=0;N.v=0;N.s=0;rocketSnd(NV.x+N.lx,NV.z+N.lz,1);}return;}
  if(N.st==='cat'){N.v+=31*dt;N.s+=N.v*dt;if(Math.random()<.6)puff(SMK,NV.x+C.s[0]+C.d[0]*N.s,NV.deck+.4,NV.z+C.s[1]+C.d[1]*N.s,1,5,1.6,.82,.83,.85,0,1.5,0);
    N.lx=C.s[0]+C.d[0]*N.s;N.lz=C.s[1]+C.d[1]*N.s;nvPose(N);
    if(N.s>=C.L+8){N.st='fly';N.t=0;N.vy=0;const J=NV.jbd[N.cat];if(J)J.tg=0;C.busy=null;N.cat=null;N.dir=C.d.slice();radioN('항모 대한민국함',`${N.cs} 발진! 캐터펄트 ${NV_CAT.indexOf(C)+1}번.`);}return;}
  if(N.st==='fly'){N.v=Math.min(170,N.v+9*dt);N.vy=Math.min(28,N.vy+(N.t<1.2?-3:7)*dt);N.y+=N.vy*dt;N.lx+=N.dir[0]*N.v*dt;N.lz+=N.dir[1]*N.v*dt;N.p=Math.atan2(N.vy,N.v);N.h=Math.atan2(N.dir[0],N.dir[1]);
    if(N.t>3)nvGear(N,false);if(N.t>14)nvAB(N,false);nvPose(N);if(N.t>38){N.st='air';N.J.g.visible=false;N.t=0;}return;}
  if(N.st==='wait'){if(N.t>=0){N.st='appr';N.t=0;N.s=0;N.J.g.visible=true;nvGear(N,true);nvAB(N,false);}return;}
  if(N.st==='appr'||N.st==='trap'){const D0=2600;if(N.st==='appr'){N.s+=68*dt;if(N.s>=D0){N.st='trap';N.v=68;N.s2=0;radioN('항모 대한민국함',`${N.cs} 착함 — 와이어 걸림!`);boomSnd(NV.x+NV_TD[0],NV.z+NV_TD[1],false);}}
    else{N.v=Math.max(0,N.v-28*dt);N.s2+=N.v*dt;if(N.v<=0&&N.t>0){const sp=N.spot;const stop=[N.lx,N.lz];N.y=0;N.p=0;nvPath(N,[stop,[stop[0]+10,stop[1]-14],[sp[0]-(sp[3]!=null?0:9),sp[1]+(sp[3]!=null?22:10)],[sp[0],sp[1]]],'park');if(sp[3]!=null){N.cat=sp[3];NV_CAT[sp[3]].busy=N;}return;}}
    const s=N.st==='appr'?N.s-D0:N.s2;N.lx=NV_TD[0]+NV_D[0]*s;N.lz=NV_TD[1]+NV_D[1]*s;N.y=N.st==='appr'?Math.max(0,-s*nvSin35):0;N.p=N.st==='appr'?nvSin35*-1*0+.06:0;N.h=Math.atan2(NV_D[0],NV_D[1]);
    if(N.st==='trap'&&N.v<=0)N.t=0.01;nvPose(N);return;}}

/* ====================== 함대지 순항미사일 (이지스 구축함 수직발사) ====================== */
function nvFire(){const e=ENBY[NV.ui.tgt];if(!e||e.hp<=0){toast('표적을 먼저 고르세요');return;}const n=Math.min(NV.ui.n,NV.stock);if(n<=0){toast('순항미사일이 모두 소진되었습니다');return;}
  const S=NV.ships.filter(s=>s.msl);for(let i=0;i<n;i++){const s=S[i%S.length],sp=NV_SPEC.find(q=>q.nm===s.nm),t=(sp.vls[0][0]+sp.vls[0][1])/2,z=s.z+sp.L/2-t*sp.L;
    setTimeout(()=>{const g=mslT().cm.clone();scene.add(g);g.rotation.order='YXZ';const m={g,x:s.x+(Math.random()-.5)*3,y:sp.H+1,z,vx:0,vy:20,vz:0,t:0,e,fl:g.getObjectByName('fl'),from:s.nm};g.position.set(m.x,m.y,m.z);NV.ms.push(m);
      rocketSnd(m.x,m.z,1);for(let k=0;k<8;k++)puff(SMK,m.x,m.y+1,m.z,2,9,3,.8,.8,.8,(Math.random()-.5)*4,3,(Math.random()-.5)*4);},i*1800);}
  NV.stock-=n;NV.log.unshift(`🚀 ${e.nm} — 순항미사일 ${n}발 발사 (남은 ${NV.stock}발)`);if(NV.log.length>8)NV.log.length=8;
  radioN('항모전단 사령부',`함대지 순항미사일 ${n}발, ${e.nm}을 향해 발사! 비행 시간 약 ${Math.round(Math.hypot(e.x-NV.x,e.z-NV.z)/320/60*10)/10}분.`);}
const _nvV=new THREE.Vector3();
function nvMslTick(dt){for(let i=NV.ms.length-1;i>=0;i--){const m=NV.ms[i];m.t+=dt;const e=m.e,dx=e.x-m.x,dz=e.z-m.z,dh=Math.hypot(dx,dz);
    if(m.t<3.5){m.vy=Math.min(140,m.vy+60*dt);m.vx*=.9;m.vz*=.9;}
    else{const sp=320,tgtY=dh>1600?110:0,ux=dx/dh,uz=dz/dh,k=Math.min(1,dt*.9);m.vx+=(ux*sp-m.vx)*k;m.vz+=(uz*sp-m.vz)*k;m.vy+=((dh>1600?Math.max(-140,Math.min(60,(tgtY-m.y)*.8)):-m.y/dh*sp)-m.vy)*Math.min(1,dt*(dh>1600?1.6:6));}   // 마지막 1.6km는 표적을 향해 곧게 강하
    m.x+=m.vx*dt;m.y+=m.vy*dt;m.z+=m.vz*dt;_nvV.set(m.x+m.vx,m.y+m.vy,m.z+m.vz);m.g.position.set(m.x,m.y,m.z);m.g.lookAt(_nvV);
    if(Math.random()<.7)puff(SMK,m.x,m.y,m.z,.8,4,2.2,.78,.78,.78);
    if(m.y<=2||dh<25){airBoom(m.x,Math.max(4,m.y),m.z,2);for(let k=0;k<8;k++)puff(FIR,m.x+(Math.random()-.5)*20,6+Math.random()*12,m.z+(Math.random()-.5)*20,8,26,1+Math.random(),1,.5,.15);
      scene.remove(m.g);NV.ms.splice(i,1);if(NV.cam&&NV.cam.m==='msl'&&NV.cam.o===m){NV.cam={m:'hit',x:m.x,z:m.z,t:0};}
      if(dh<380&&e.hp>0){const d=38+Math.random()*24;e.hp=Math.max(0,e.hp-d);NV.log.unshift(`💥 ${e.nm} 명중 · 남은 전력 ${Math.round(e.hp/e.max*100)}%`);
        if(e.hp<=0){campCraters(e);campRuin(e);campTargets();campEffects();campLog(`⚓ ${e.nm} 완전 파괴 (함대지 순항미사일)`);setTimeout(()=>radioN('합동참모본부',`${e.nm} 완전 파괴 확인! 해군 순항미사일 타격 성공. 남은 적 기지 ${enAlive().length}곳.`),2000);}else campSave();}
      else if(dh>=380)NV.log.unshift(`… ${e.nm} 빗나감`);if(NV.log.length>8)NV.log.length=8;}}}

/* ====================== 함대 지휘 창 (⚓ 함대 · N) ====================== */
const nvOpen=()=>!$('navy').hidden;
function nvShow(on){$('navy').hidden=!on;$('bNav').classList.toggle('on',on);if(on){nvLast='';$('navyBody').innerHTML=nvHTML();}uiMode(panOpen());}
function nvToggle(){const on=$('navy').hidden;if(on){if(radarOpen())toggleRadar(false);toggleSet(false);}nvShow(on);}
let nvLast='',nvT=0;
function nvHTML(){const b=(a,t,cls='',ex='')=>`<button class="b ${cls}" data-a="${a}" ${ex}>${t}</button>`,J=NV.jets,cnt=s=>J.filter(N=>s.includes(N.st)).length;
  let h=`<div class="cur">⚓ 제1항모전단 · 기함 <b>대한민국함 (CVN-01)</b> · 동해 울릉도 남동쪽 · 함정 ${NV.ships.length}척</div>`;
  h+=`<h4>✈ 함재기 (F/A-18E ${J.filter(N=>N.ty==='f18').length} · F-35 ${J.filter(N=>N.ty==='f35').length})</h4><div class="cur">갑판 ${cnt(['park'])} · 발진 준비 ${cnt(['hook','cat','taxi'])} · 비행 중 ${cnt(['fly','air'])} · 착함 중 ${cnt(['wait','appr','trap'])}</div>`;
  h+=`<div class="bt">${b('l1','🛫 1기 출격')}${b('l2','🛫 2기 동시 출격')}${b('rec','🛬 전기 귀환 · 착함')}${b('cj','🎥 함재기 따라가기',NV.cam&&NV.cam.m==='jet'?'on':'')}</div>`;
  const T=enAlive().slice().sort((a,c)=>Math.hypot(a.x-NV.x,a.z-NV.z)-Math.hypot(c.x-NV.x,c.z-NV.z));
  h+=`<h4>🚀 함대지 순항미사일 (이지스 구축함 수직발사 · 남은 ${NV.stock}발)</h4><div class="bt">${T.slice(0,10).map(e=>b('tg',`${ENTYPE[e.ty].ic} ${e.nm}<small>${Math.round(Math.hypot(e.x-NV.x,e.z-NV.z)/1000*7.8)}km · ${Math.round(e.hp/e.max*100)}%</small>`,NV.ui.tgt===e.id?'on u':'u',`data-e="${e.id}"`)).join('')}</div>`;
  h+=`<div class="bt">${[1,2,4].map(n=>b('n',`${n}발`,NV.ui.n===n?'on':'',`data-n="${n}"`)).join('')}${b('fire','🚀 발사','red')}${b('cm','🎥 미사일 따라가기',NV.cam&&NV.cam.m==='msl'?'on':'')}</div>`;
  if(NV.ms.length)h+=`<div class="cur" style="color:#f2c230">🚀 비행 중인 미사일 ${NV.ms.length}발</div>`;
  h+=`<h4>🚢 전단 함정 (눌러서 보기)</h4><div class="bt">${NV.ships.map((s,i)=>b('sh',`${s.nm}<small>${s.cls||''}</small>`,NV.cam&&NV.cam.m==='ship'&&NV.cam.i===i?'on u':'u',`data-i="${i}"`)).join('')}${b('cx','✖ 시점 해제')}</div>`;
  h+=`<h4>📍 갑판 이동</h4><div class="bt">${NV.tv.map((d,i)=>b('go',d[0].replace('⚓ ',''),'',`data-i="${i}"`)).join('')}</div>`;
  h+=`<h4>기록</h4><div class="cur">${NV.log.length?NV.log.join('<br>'):'아직 기록이 없습니다.'}</div>`;return h;}
$('navy').addEventListener('click',ev=>{const bt=ev.target.closest('button');if(!bt)return;const a=bt.dataset.a;
  if(a==='close'){nvShow(false);return;}
  if(a==='l1')nvLaunch(1);if(a==='l2')nvLaunch(2);if(a==='rec')nvRecover();
  if(a==='cj'){const N=NV.jets.find(N=>['fly','cat','hook','appr','trap'].includes(N.st))||NV.jets.find(N=>N.st==='wait');if(N)NV.cam={m:'jet',N};else toast('움직이는 함재기가 없습니다 — 먼저 출격시키세요');}
  if(a==='tg')NV.ui.tgt=bt.dataset.e;if(a==='n')NV.ui.n=+bt.dataset.n;if(a==='fire')nvFire();
  if(a==='cm'){const m=NV.ms[NV.ms.length-1];if(m)NV.cam={m:'msl',o:m};else toast('비행 중인 미사일이 없습니다');}
  if(a==='sh')NV.cam={m:'ship',i:+bt.dataset.i,a:0};if(a==='cx'){NV.cam=null;delete window.__camov;}
  if(a==='go'){NV.cam=null;delete window.__camov;travelTo(NV.tv[+bt.dataset.i]);nvShow(false);return;}
  nvLast='';$('navyBody').innerHTML=nvHTML();});
$('bNav').addEventListener('click',nvToggle);
addEventListener('keydown',e=>{if(e.code==='KeyN'&&!e.repeat&&!mapOpen&&st.playing&&!boarded&&BRX.m==='navy')nvToggle();});
function nvCamTick(dt){const C=NV.cam;if(!C)return;let p,t;
  if(C.m==='ship'){const s=NV.ships[C.i];C.a+=dt*.12;const R=s.L*1.15+40;p=[s.x+Math.cos(C.a)*R,R*.32+12,s.z+Math.sin(C.a)*R];t=[s.x,s.cv?20:8,s.z];}
  else if(C.m==='jet'){const N=C.N;if(N.st==='air'||N.st==='park'){NV.cam=null;delete window.__camov;return;}const g=N.J.g.position,f=[Math.sin(N.h),Math.cos(N.h)];p=[g.x-f[0]*40,g.y+11,g.z-f[1]*40];t=[g.x+f[0]*25,g.y+2,g.z+f[1]*25];}
  else if(C.m==='msl'){const m=C.o,l=Math.hypot(m.vx,m.vy,m.vz)||1;p=[m.x-m.vx/l*55,m.y-m.vy/l*55+12,m.z-m.vz/l*55];t=[m.x+m.vx/l*30,m.y,m.z+m.vz/l*30];}
  else if(C.m==='hit'){C.t+=dt;p=[C.x+260,140,C.z+300];t=[C.x,10,C.z];if(C.t>9){NV.cam=null;delete window.__camov;return;}}
  window.__camov={p,t};}
function nvTick(dt){NV.t+=dt;if(NV.water)NV.water.visible=!mapOpen;if(NV.wm){const o=NV.wm.normalMap.offset;o.x=(o.x+dt*.004)%1;o.y=(o.y+dt*.0025)%1;}
  const near=Math.abs(camera.position.x-NV.x)<9000&&Math.abs(camera.position.z-NV.z)<9000;
  if(near){for(const [r,s] of NV.rad)r.rotation.y+=dt*s;for(const J of NV.jbd){J.a+=((J.tg?1:0)-J.a)*Math.min(1,dt*1.2);J.p.rotation.x=-J.a*.9;}
    const nt=typeof dayF==='number'?1-dayF:0;NV.pl.forEach(l=>l.intensity=nt*1.4);NV.lit.forEach(s=>s.visible=nt>.25||(s.material===nvM.emW));}
  for(const N of NV.jets)if(N.st!=='park'&&N.st!=='air')nvJetTick(N,dt);else if(N.st==='air')N.t+=dt;
  nvMslTick(dt);nvCamTick(dt);
  if(nvOpen()&&(nvT+=dt)>.6){nvT=0;const s=nvHTML();if(s!==nvLast){nvLast=s;$('navyBody').innerHTML=s;}}}
// 제트 블라스트 디플렉터 (1 · 2번 캐터펄트 뒤)
for(let c=0;c<2;c++){const C=NV_CAT[c],P=new THREE.Group();P.position.set(NV.x+C.s[0]-C.d[0]*16,NV.deck+.02,NV.z+C.s[1]-C.d[1]*16);P.rotation.y=Math.atan2(C.d[0],C.d[1]);scene.add(P);
  const h=new THREE.Group();P.add(h);const pl=nvBox(h,11,.25,4.2,nvM.steel,0,.12,2.1);for(let i=0;i<4;i++)nvBox(h,.15,.3,4.2,nvM.dk,-4.2+i*2.8,.3,2.1);NV.jbd.push({p:h,a:0,tg:0});}
