/* 아이패드 · 아이폰 · 맥 사파리: three r128의 GLTFLoader는 사파리에서도 ImageBitmap으로 텍스처를 읽는데, 사파리는 이 방식의 옵션을 무시해
   도장 텍스처가 빈(검은) 그림으로 올라감 → 기체가 통째로 시커멓게 보임. 최신 three.js처럼 사파리에선 일반 이미지 로더를 쓰게 한다. */
try{const ua=navigator.userAgent;if(/^((?!chrome|android).)*safari/i.test(ua)||/iPad|iPhone|iPod/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1))window.createImageBitmap=undefined;}catch(e){}
function loadGLB(urls,ok,key,fail,i=0,np){
  const pre=!np&&i===0&&window.__GLB&&window.__GLB[urls[0]];   // 2026-12-13: index.html이 미리 받기 시작한 모델 사용 (실패하면 예전 방식으로)
  if(pre){const shw=()=>{if(!ready)$('go').textContent=`기체 불러오는 중… ${Math.round((LP.a+LP.b)/2*100)}%`;},iv=setInterval(()=>{const p=(window.__GLBP||{})[urls[0]];if(p){LP[key]=p;shw();}},250);
    pre.then(buf=>{clearInterval(iv);LP[key]=1;shw();new THREE.GLTFLoader().parse(buf,'',g=>{try{ok(g);}catch(e){console.error(e);fail(e);}},e=>{console.warn(e);loadGLB(urls,ok,key,fail,0,1);});})
      .catch(e=>{clearInterval(iv);console.warn(e);loadGLB(urls,ok,key,fail,0,1);});return;}
  new THREE.GLTFLoader().load(urls[i],ok,
    x=>{if(x.total){LP[key]=x.loaded/x.total;if(!ready)$('go').textContent=`기체 불러오는 중… ${Math.round((LP.a+LP.b)/2*100)}%`;}},
    e=>{if(i+1<urls.length)loadGLB(urls,ok,key,fail,i+1,1);else fail(e);});}
loadGLB(MODEL_URLS,onModel,'a',e=>{$('go').textContent='기체 모델을 불러오지 못했습니다';console.error(e);});
loadGLB(FLEET_URLS,onFleet,'b',e=>{console.error(e);fleetFail=true;LP.b=1;maybeReady();});
loadGLB(EXTRA_URLS,g=>{const f=()=>{if(!ready)return setTimeout(f,300);try{placeExtra(g.scene);}catch(e){console.error(e);}};f();},'c',e=>console.error(e));
const EXTRA_COLL={"uh60":[[1,2,2,3,0.0],[1,2,3,4,0.51],[-2,-1,2,3,0.0],[-2,-1,3,4,0.51],[0,1,-7,-6,0.0],[0,1,-6,-5,0.56],[-1,0,-7,-6,0.0],[-1,0,-6,-5,0.56],[0,1,3,4,0.56],[-1,0,3,4,0.56],[0,1,1,2,0.57],[1,2,1,2,0.66],[1,2,0,1,0.66],[-2,-1,1,2,0.66],[-2,-1,0,1,0.66],[-1,0,1,2,0.57],[-1,0,-9,-8,1.2],[0,1,-9,-8,1.2],[-1,0,-8,-7,1.05],[-3,-2,-8,-7,1.69],[-3,-2,-9,-8,1.7],[0,1,-8,-7,1.05],[2,3,-8,-7,1.69],[2,3,-9,-8,1.7],[-2,-1,-8,-7,1.69],[-2,-1,-9,-8,1.7],[1,2,-8,-7,1.69],[1,2,-9,-8,1.7],[-1,0,-5,-4,0.71],[-1,0,-3,-2,0.64],[-2,-1,-1,0,0.69],[-1,0,-1,0,0.58],[-1,0,-4,-3,0.69],[-1,0,-2,-1,0.58],[-1,0,5,6,0.64],[-1,0,4,5,0.57],[-2,-1,4,5,0.69],[-2,-1,-2,-1,0.86],[0,1,5,6,0.64],[-1,0,0,1,0.58],[-1,0,2,3,0.57],[0,1,-4,-3,0.69],[0,1,4,5,0.57],[1,2,4,5,0.69],[0,1,-3,-2,0.64],[0,1,-5,-4,0.71],[0,1,-2,-1,0.58],[0,1,-1,0,0.58],[1,2,-1,0,0.69],[0,1,2,3,0.57],[1,2,-2,-1,0.86],[0,1,0,1,0.58],[1,2,5,6,1.08],[-2,-1,5,6,1.08]],"ah64":[[-1,0,6,7,0.67],[0,1,6,7,0.68],[0,1,5,6,0.46],[0,1,4,5,0.0],[-1,0,4,5,0.0],[-1,0,5,6,0.46],[-1,0,3,4,0.91],[-2,-1,2,3,0.72],[-2,-1,1,2,1.63],[-2,-1,0,1,1.88],[-1,0,1,2,0.81],[-1,0,2,3,0.87],[-1,0,0,1,0.39],[-2,-1,-1,0,1.87],[-1,0,-1,0,0.53],[0,1,0,1,0.39],[0,1,8,9,1.48],[0,1,7,8,1.3],[-1,0,8,9,1.48],[-1,0,7,8,1.3],[0,1,-1,0,0.55],[1,2,0,1,1.88],[1,2,-1,0,1.87],[-2,-1,3,4,0.74],[-3,-2,2,3,0.72],[-3,-2,3,4,0.74],[-3,-2,1,2,1.58],[2,3,3,4,0.93],[2,3,2,3,0.97],[2,3,1,2,1.59],[1,2,3,4,0.75],[1,2,2,3,0.72],[-1,0,-3,-2,0.37],[0,1,-3,-2,0.37],[0,1,-2,-1,0.51],[-1,0,-2,-1,0.51],[-1,0,-7,-6,0.51],[0,1,-7,-6,0.51],[-1,0,-8,-7,0.0],[0,1,-5,-4,1.32],[-1,0,-4,-3,0.59],[-1,0,-6,-5,0.56],[0,1,2,3,0.84],[0,1,3,4,0.92],[0,1,1,2,0.81],[1,2,1,2,1.63],[1,2,-7,-6,1.25],[1,2,-8,-7,1.22],[0,1,-8,-7,0.0],[-2,-1,-7,-6,1.25],[-2,-1,-8,-7,1.22],[1,2,4,5,0.0],[-2,-1,4,5,0.0],[-2,-1,5,6,1.07],[0,1,-6,-5,0.55],[1,2,5,6,1.13],[-2,-1,6,7,1.34],[-1,0,-5,-4,1.37],[0,1,-4,-3,0.62]],"ch47":[[-1,0,8,9,0.92],[0,1,8,9,0.91],[-2,-1,4,5,0.0],[-2,-1,2,3,0.89],[-2,-1,0,1,0.9],[-2,-1,-2,-1,0.87],[-2,-1,6,7,0.87],[-2,-1,7,8,0.87],[-2,-1,-1,0,0.87],[-2,-1,1,2,0.87],[-2,-1,3,4,0.0],[1,2,4,5,0.0],[1,2,6,7,0.87],[1,2,2,3,0.89],[1,2,3,4,0.0],[1,2,0,1,0.9],[1,2,1,2,0.87],[1,2,-2,-1,0.87],[1,2,-1,0,0.87],[1,2,7,8,0.87],[-2,-1,-4,-3,0.5],[1,2,-4,-3,0.5],[-2,-1,-5,-4,1.3],[-1,0,-5,-4,1.23],[1,2,-5,-4,1.3],[0,1,-5,-4,1.23],[-2,-1,5,6,0.88],[1,2,5,6,0.88],[0,1,6,7,0.86],[-1,0,6,7,0.86],[0,1,0,1,0.86],[-1,0,3,4,0.93],[-2,-1,-3,-2,0.26],[0,1,-3,-2,0.86],[-1,0,-3,-2,0.86],[1,2,-3,-2,0.26],[0,1,7,8,0.86],[-1,0,7,8,0.88],[-2,-1,-6,-5,2.13],[-1,0,-6,-5,2.05],[0,1,-6,-5,2.05],[1,2,-6,-5,2.13],[-1,0,9,10,1.15],[0,1,9,10,1.15],[-2,-1,8,9,1.02],[1,2,8,9,1.02],[0,1,-2,-1,0.86],[0,1,-4,-3,0.86],[-1,0,-4,-3,0.88],[0,1,3,4,0.86],[0,1,1,2,0.86],[0,1,-1,0,0.86],[-1,0,4,5,0.87],[-1,0,5,6,0.86],[-1,0,2,3,0.86],[-1,0,0,1,0.86],[-1,0,-2,-1,0.87],[-1,0,-1,0,0.86],[0,1,4,5,0.86],[0,1,5,6,0.87],[0,1,2,3,0.86]],"c130":[[-1,0,11,12,0.0],[0,1,11,12,0.0],[-2,-1,-3,-2,0.99],[1,2,-3,-2,0.99],[-1,0,-3,-2,0.73],[0,1,-3,-2,0.73],[-2,-1,-4,-3,1.7],[1,2,-4,-3,1.7],[-1,0,-4,-3,1.38],[-1,0,-6,-5,2.04],[-2,-1,-6,-5,2.18],[0,1,-6,-5,2.04],[0,1,-4,-3,1.38],[1,2,-6,-5,2.18],[1,2,4,5,0.93],[2,3,4,5,1.15],[1,2,-2,-1,0.79],[0,1,-2,-1,0.79],[1,2,3,4,0.78],[0,1,3,4,0.78],[2,3,0,1,0.0],[2,3,-1,0,0.8],[2,3,-2,-1,0.82],[1,2,0,1,0.0],[1,2,-1,0,0.78],[2,3,2,3,0.0],[2,3,3,4,0.8],[1,2,2,3,0.0],[0,1,-1,0,0.74],[-1,0,-2,-1,0.79],[-2,-1,-2,-1,0.79],[-3,-2,-2,-1,0.82],[-2,-1,0,1,0.0],[-2,-1,-1,0,0.78],[-1,0,3,4,0.78],[-2,-1,2,3,0.0],[-1,0,-1,0,0.74],[-3,-2,-1,0,0.8],[-3,-2,3,4,0.8],[-2,-1,3,4,0.78],[-2,-1,4,5,0.93],[-3,-2,4,5,1.15],[-3,-2,0,1,0.0],[-3,-2,2,3,0.0],[2,3,1,2,0.0],[-3,-2,1,2,0.0],[-1,0,4,5,0.74],[0,1,4,5,0.74],[0,1,10,11,0.0],[-1,0,10,11,0.0],[-2,-1,10,11,1.0],[1,2,10,11,1.0],[1,2,9,10,1.05],[1,2,8,9,0.97],[-2,-1,8,9,0.97],[-2,-1,11,12,1.12],[1,2,11,12,1.12],[-2,-1,12,13,1.32],[1,2,12,13,1.32],[-1,0,12,13,0.96],[-2,-1,7,8,2.02],[0,1,12,13,0.97],[-2,-1,6,7,1.2],[-1,0,13,14,1.07],[-2,-1,5,6,2.01],[0,1,13,14,1.07],[1,2,7,8,1.03],[1,2,6,7,1.38],[-3,-2,5,6,2.14],[1,2,5,6,1.2],[-1,0,14,15,1.31],[0,1,14,15,1.31],[2,3,5,6,2.14],[-3,-2,6,7,2.17],[2,3,6,7,2.17],[-3,-2,-3,-2,2.06],[2,3,-3,-2,2.06],[-1,0,0,1,0.77],[0,1,0,1,0.77],[-1,0,2,3,0.74],[0,1,2,3,0.74],[-1,0,8,9,0.78],[-1,0,6,7,0.76],[0,1,6,7,0.76],[0,1,8,9,0.78],[-2,-1,13,14,1.96],[1,2,13,14,1.96],[0,1,9,10,0.65],[-1,0,9,10,0.65],[-2,-1,1,2,0.0],[1,2,1,2,0.0]]};
// 헬기 대대(활주로 남쪽, 폭격기 대대 동쪽)
let EXTRA=null;
function placeExtra(root){EXTRA=root;root.updateMatrixWorld(true);const F=n=>root.getObjectByName(n);['c130','uh60','ah64','ch47'].forEach(n=>paintUp(n,F(n),n==='c130'));
  {const b=F('uh60');if(b)b.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(!m||m.transparent||m.userData.bh)return;const c=m.color,l=c.r+c.g+c.b;if(l<.12&&m.roughness<.2)return;m.userData.bh=1;   // UH-60 블랙호크: 검은빛이 도는 짙은 회색(미 육군 FS 34031 · 헬기 무광 도장)
    if(m.map){m.map=grayTex(m.map);m.color.setRGB(.5,.51,.53);}else m.color.multiplyScalar(Math.min(1,.42/Math.max(.05,l/3)));m.roughness=Math.max(m.roughness,.7);m.metalness=Math.min(m.metalness,.15);});});}
  // C-130은 계류장에서 뺌 (그 자리에 C-5 갤럭시)
  const hel=(n,x,z,ry,bl)=>{const s=F(n);if(!s)return null;const g=putAc(s,EXTRA_COLL[n],x,z,ry,{blob:bl});g.userData.type=n;return g;};
  HELI_SPOTS.forEach(([n,x,z])=>{const g=hel(n,x,z,PI,n==='ch47'?[8,22]:[5,15]);if(g)heliAdd(n,x,z,g);});
  cmdLast='';}
// ---- 헬기 출격: 로터 회전(반투명 원판) → 수직 이륙 → 기지 남쪽 훈련 비행 → 원래 패드로 착륙
const HELIS=[],HELI_CS={uh60:'블랙호크',ah64:'데몬',ch47:'빅윈드'},HELI_NM={uh60:'UH-60',ah64:'AH-64',ch47:'CH-47'},HELI_R={uh60:8.2,ah64:7.3,ch47:9.1},HELI_V={uh60:62,ah64:68,ch47:66};
let rotTex=null;
function heliAdd(n,x,z,g){const b=new THREE.Box3().setFromObject(g),sz=b.getSize(new THREE.Vector3()),R=HELI_R[n],top=b.max.y-.25;
  if(!rotTex)rotTex=canvasTex(256,256,(c,w,h)=>{c.clearRect(0,0,w,h);for(let j=0;j<4;j++){const a=j*PI/2;c.beginPath();c.moveTo(w/2,h/2);c.arc(w/2,h/2,w/2-2,a,a+.55);c.closePath();c.fillStyle='rgba(20,20,20,.42)';c.fill();}c.beginPath();c.arc(w/2,h/2,w/2-2,0,PI*2);c.fillStyle='rgba(30,30,30,.16)';c.fill();});
  const k=HELIS.filter(q=>q.n===n).length+1,H={n,x,z,g,st:'park',t:0,rpm:0,hd:PI,v:0,w:0,y:0,k,no:`${HELI_NM[n]} ${k}호기`,cs:`${HELI_CS[n]} ${k}`,discs:[]};g.rotation.order='YXZ';
  const dm=new THREE.MeshBasicMaterial({map:rotTex,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide});
  const off=Math.max(5,sz.z/2-R),zs=n==='ch47'?[off,-off]:[0];
  zs.forEach((dz,i)=>{const d=new THREE.Mesh(new THREE.CircleGeometry(R,40),dm);d.rotation.x=-PI/2;const p=new THREE.Vector3(x,top+(n==='ch47'&&i===1?.6:0),z+dz);g.worldToLocal(p);d.position.copy(p);d.visible=false;g.add(d);H.discs.push(d);});
  HELIS.push(H);}
const heliRoute=H=>{const x=H.x,z=H.z;return [[x+20,z+250,80],[x+700,1700,280],[2600,3600,320],[-2400,3900,320],[-3200,1900,260],[x-300,z+900,150],[x,z+320,45],[x,z,15]];};
const heliSt=H=>({msn:'작전 수행 중',park:'주기 · 출격 가능',spin:H.t<0?'출격 대기':'시동 · 로터 회전',up:'이륙 · 제자리 비행',fly:H.W&&H.wi>=H.W.length-3?'기지로 복귀 중':'훈련 비행 중',hover:'패드 위 제자리 비행',down:'착륙 중',cool:'착륙 · 로터 정지 중'}[H.st]);
function heliGo(H,delay=0){if(!H)return;if(H.st==='park'){const n=HELIS.filter(q=>q.st==='spin'&&q.t<20).length;H.ao=(HELIS.indexOf(H)%5)*25;H.st='spin';H.t=-(delay||n*15);H.rpm=0;H.y=0;H.v=0;H.hd=PI;if(!H.HF||!H.slot)radio(H.cs,'엔진 시동. 로터 회전 시작.');}
  else if(H.st==='fly'&&H.wi<H.W.length-3){H.wi=H.W.length-3;radio(H.cs,'귀환 지시 접수. 기지로 복귀한다.');}}
function heliTick(dt){for(const H of HELIS){if(H.st==='park')continue;H.t+=dt;const g=H.g,P=g.position;let acc=0;
  if(H.HF&&(H.st==='fly'||H.st==='msn'))acc=hfFly(H,dt);else   // 작전 편대(arms.js): 대형 비행 · 임무
  if(H.st==='spin'){H.rpm=Math.max(0,Math.min(1,H.t/25));if(H.t>27){H.st='up';H.t=0;if(!H.HF)radio(H.cs,`관제탑, ${H.cs} 패드에서 이륙. 기지 남쪽 훈련 공역으로 간다.`);else if(H===H.HF.lead)radio(H.cs,`관제탑, ${H.HF.cs} 편대 ${H.HF.hs.length}기 이륙. ${HMIS[H.HF.m].n} 임무 공역으로 간다.`);}}
  else if(H.st==='up'){H.y=Math.min(15,H.y+2.2*dt);if(H.y>=15&&H.t>8){if(!H.W){H.W=heliRoute(H);H.wi=0;}const w=H.W[0];let dh=Math.atan2(w[0]-P.x,w[1]-P.z)-H.hd;dh=Math.atan2(Math.sin(dh),Math.cos(dh));H.w=Math.sign(dh)*Math.min(.35,Math.abs(dh));H.hd+=H.w*dt;if(Math.abs(dh)<.05){H.st='fly';H.t=0;H.w=0;}}}
  else if(H.st==='fly'){const last=H.wi===H.W.length-1,w=H.W[H.wi],dx=w[0]-P.x,dz=w[1]-P.z,d=Math.hypot(dx,dz);let dh=Math.atan2(dx,dz)-H.hd;dh=Math.atan2(Math.sin(dh),Math.cos(dh));
    H.w=Math.max(-.25,Math.min(.25,dh*.8));H.hd+=H.w*dt;const tv=last?Math.max(2.5,Math.min(HELI_V[H.n],d*.16)):HELI_V[H.n]*(Math.abs(dh)>.8?.6:1),nv=H.v+Math.max(-4*dt,Math.min(3*dt,tv-H.v));acc=(nv-H.v)/dt;H.v=nv;
    const ty=last?Math.min(w[2]+d*.1,H.y):w[2]+(H.wi<H.W.length-2?H.ao||0:0);H.y+=Math.max(-5*dt,Math.min(5*dt,ty-H.y));P.x+=Math.sin(H.hd)*H.v*dt;P.z+=Math.cos(H.hd)*H.v*dt;
    if(last&&d<4){H.st='hover';H.t=0;}else if(!last&&d<150)H.wi++;}
  else if(H.st==='msn'){}
  else if(H.st==='hover'){H.v*=Math.max(0,1-dt);H.w=0;P.x+=(H.x-P.x)*Math.min(1,dt*.8);P.z+=(H.z-P.z)*Math.min(1,dt*.8);let dh=PI-H.hd;dh=Math.atan2(Math.sin(dh),Math.cos(dh));H.hd+=Math.sign(dh)*Math.min(Math.abs(dh),.3*dt);if(H.t>4&&Math.abs(dh)<.02){H.st='down';H.t=0;}}
  else if(H.st==='down'){P.x+=(H.x-P.x)*Math.min(1,dt);P.z+=(H.z-P.z)*Math.min(1,dt);H.y-=(H.y>3?1.8:.7)*dt;if(H.y<=0){H.y=0;H.st='cool';H.t=0;H.v=0;radio(H.cs,'패드 착륙 완료. 엔진 정지.');}}
  else if(H.st==='cool'){H.rpm=Math.max(0,1-H.t/35);if(H.t>36){H.st='park';H.rpm=0;H.W=null;P.set(H.x,0,H.z);H.hd=PI;}}
  P.y=H.y;g.rotation.set(H.st==='fly'?Math.max(-.12,Math.min(.18,.09*H.v/65+acc*.02)):0,H.hd,-Math.max(-.4,Math.min(.4,H.w*1.6)));
  for(const d of H.discs){d.visible=H.rpm>.02;d.material.opacity=Math.min(1,H.rpm*1.1);d.rotation.z+=(4+H.rpm*40)*dt;}}}
// 폭격기 폭탄창 문 (모델에 문이 없어 따로 만듦): 무장 장착 중에는 열리고, 엔진 시동이 걸리면 택싱 전에 닫힘
const PBAY={b52:[[0,-3,5,2.0]],b1b:[[0,2,8,1.8],[0,-7,-2,1.8]],b2:[[-1.8,-2,4,1.5],[1.8,-2,4,1.5]]};
function addBay(J){const g=J.g,L=PBAY[J.type];if(!L)return;g.updateMatrixWorld(true);const rc=new THREE.Raycaster(),dm=M(0x34383b,.6,.3),bk=new THREE.MeshBasicMaterial({color:0x050505}),B={d:0,leaves:[],holes:[]};
  for(const [bx,z0,z1,w] of L){const zc=(z0+z1)/2,len=z1-z0,o=g.localToWorld(new THREE.Vector3(bx,-1,zc));rc.set(o,new THREE.Vector3(0,1,0));const hit=rc.intersectObject(g.children[0],true).find(h=>g.worldToLocal(h.point.clone()).y>1.2);if(!hit)continue;
    const yb=g.worldToLocal(hit.point.clone()).y-.03,hole=new THREE.Mesh(new THREE.PlaneGeometry(w,len),bk);hole.rotation.x=PI/2;hole.position.set(bx,yb+.02,zc);hole.visible=false;g.add(hole);B.holes.push(hole);
    for(const s of[-1,1]){const p=new THREE.Group();p.position.set(bx+s*w/2,yb,zc);const l=new THREE.Mesh(new THREE.BoxGeometry(w/2,.06,len),dm);l.position.x=-s*w/4;l.castShadow=true;p.add(l);g.add(p);B.leaves.push([p,s]);}}
  if(B.leaves.length)g.userData.pb=B;}
function bayTick(dt){for(const U of UNITS){const J=U.J,B=J.g.userData.pb;if(!B)continue;const F=U.F,want=F&&F.st==='prep'&&J.engT==null?1:0;if(B.d===want)continue;
  B.d=Math.max(0,Math.min(1,B.d+Math.sign(want-B.d)*dt/5));for(const [p,s] of B.leaves)p.rotation.z=s*1.45*B.d;B.holes.forEach(h=>h.visible=B.d>.02);}}
function heliCrew(){/* 헬기 정비조 · 경계 */}

/* 그 밖의 장비 */
const redM=M(0xb8261f,.5,.3);
[[6.5,-19.2],[8.7,-19.2],[-6,-19.2]].forEach(([x,z])=>{box(1.8,1.1,.7,redM,x,.55,z);box(1.8,.06,.72,M(0x222222,.5,.5),x,.8,z);boxes.push([x-.9,x+.9,z-.35,z+.35]);});
box(1,.9,3,M(0x5d646b,.6,.5),11.9,.45,-12);boxes.push([11.4,12.4,-13.5,-10.5]);
for(const z of[-6,12]){const f=cyl(.12,.12,.6,redM);f.position.set(-12.7,.3,z);scene.add(f);}
/* ---------- 정비 장비 · 소품 ---------- */
const blobT=canvasTex(128,128,(g,w,h)=>{const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.55,'rgba(0,0,0,.6)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);});
function blob(x,z,sx,sz,o=.5){const m=new THREE.Mesh(new THREE.PlaneGeometry(sx,sz),new THREE.MeshBasicMaterial({map:blobT,transparent:true,opacity:o,depthWrite:false}));m.rotation.x=-PI/2;m.position.set(x,.012,z);scene.add(m);return m;}
blob(0,0,6,21,.55);blob(0,-1.5,15,8,.22);
const chestM=M(0xa8201a,.35,.4),chromeM=M(0xd9dde2,.2,.9),tireM=M(0x1a1a1a,.9,0),gpuY=M(0xd6a41e,.55,.3),liftY=M(0xd8a31c,.5,.3);
function chest(x,z,ry){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);
  box(1.5,1.0,.65,chestM,0,.62,0,g);box(1.5,.55,.55,chestM,0,1.42,-.04,g);box(1.52,.04,.67,M(0x222222,.6,.3),0,1.13,0,g);
  for(let i=0;i<5;i++){box(1.42,.012,.01,M(0x5a0f0b,.5,.3),0,.25+i*.19,.33,g);box(.9,.025,.03,chromeM,0,.32+i*.19,.34,g);}
  for(let i=0;i<3;i++){box(1.42,.012,.01,M(0x5a0f0b,.5,.3),0,1.2+i*.16,.24,g);box(.6,.025,.03,chromeM,0,1.26+i*.16,.25,g);}
  for(const sx of[-.65,.65])for(const sz of[-.25,.25]){const w=cyl(.06,.06,.05,tireM,12);w.rotation.z=PI/2;w.position.set(sx,.06,sz);g.add(w);}
  shadows(g);blob(x,z,.9,1.8,.4);}
chest(12.2,-6.6,-PI/2);chest(12.2,-4.7,-PI/2);boxes.push([11.7,12.6,-7.5,-3.8]);
// 작업대 · 공구판
{const g=new THREE.Group();g.position.set(12.3,0,1.5);g.rotation.y=-PI/2;scene.add(g);
  box(2.4,.06,.8,M(0x8a6a44,.8,0),0,.92,0,g);box(2.4,.04,.75,steelM,0,.3,0,g);
  for(const sx of[-1.1,1.1])for(const sz of[-.33,.33])box(.06,.9,.06,steelM,sx,.45,sz,g);
  box(2.4,1.0,.04,M(0x6f7478,.6,.5),0,1.5,-.4,g);
  for(let i=0;i<9;i++)box(.04,.2+Math.random()*.15,.02,chromeM,-1+i*.25,1.55,-.37,g);
  box(.25,.15,.2,M(0x2c4a7a,.5,.4),.8,1.02,.1,g);box(.4,.25,.3,chestM,-.7,1.07,0,g);
  shadows(g);boxes.push([11.8,12.7,.2,2.8]);}
// 지상 전원 장비(GPU)와 전원 케이블
{const g=new THREE.Group();g.position.set(8.2,0,9.5);g.rotation.y=.35;scene.add(g);
  box(1.3,1.1,2.4,gpuY,0,.95,0,g);box(1.32,.25,2.42,M(0x2a2a2a,.6,.3),0,.42,0,g);
  for(let i=0;i<8;i++)box(.02,.6,.08,M(0x6b5410,.6,.3),.66,1.0,-.9+i*.22,g);
  box(.5,.4,.04,M(0x222831,.4,.5),-.25,1.15,1.21,g);
  for(const sx of[-.6,.6])for(const sz of[-.85,.85]){const w=cyl(.3,.3,.18,tireM,18);w.rotation.z=PI/2;w.position.set(sx,.3,sz);g.add(w);}
  const bar=box(.06,.06,1.4,steelM,0,.35,1.9,g);bar.rotation.x=.25;
  const lb=canvasTex(256,80,(c,w,h)=>{c.fillStyle='#d6a41e';c.fillRect(0,0,w,h);c.fillStyle='#111';c.font='bold 44px sans-serif';c.textAlign='center';c.fillText('지상 전원',w/2,56);});
  const l=new THREE.Mesh(new THREE.PlaneGeometry(.9,.28),new THREE.MeshBasicMaterial({map:lb}));l.position.set(.662,1.25,0);l.rotation.y=PI/2;g.add(l);
  shadows(g);blob(8.2,9.5,2.2,3.2,.45);boxes.push([7.0,9.4,8.0,11.0]);
  const cp=[new THREE.Vector3(7.9,.95,8.4),new THREE.Vector3(7.2,.05,7.7),new THREE.Vector3(4.5,.04,7.2),new THREE.Vector3(2,.04,6.6),new THREE.Vector3(1.1,.5,6.2),new THREE.Vector3(1.0,1.05,6.0)];
  const cb=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cp),80,.035,8),M(0x151515,.7,0));cb.castShadow=true;scene.add(cb);}
// 바퀴 달린 소화기
function ext(x,z){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const t=cyl(.24,.24,1.0,redM,18);t.position.y=.85;g.add(t);
  const tp=new THREE.Mesh(new THREE.SphereGeometry(.24,16,8,0,PI*2,0,PI/2),redM);tp.position.y=1.35;g.add(tp);box(.08,.14,.08,chromeM,0,1.62,0,g);
  for(const s of[-1,1]){const w=cyl(.22,.22,.08,tireM,16);w.rotation.z=PI/2;w.position.set(s*.32,.22,-.1);g.add(w);}box(.7,.05,.05,steelM,0,.22,-.1,g);
  const h=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0,1.55,.1),new THREE.Vector3(.25,1.3,.28),new THREE.Vector3(.22,.6,.28),new THREE.Vector3(.1,.45,.25)]),20,.022,6),M(0x111111,.8,0));g.add(h);
  shadows(g);blob(x,z,.9,.9,.4);boxes.push([x-.45,x+.45,z-.4,z+.4]);}
ext(10.8,15.6);ext(-11.6,15.6);
// 날개 끝 · 꼬리 안전 콘
const coneM=M(0xff5a14,.6,0),whiteM=M(0xf2f2f2,.6,0);
[[7.3,-1.8],[-7.3,-1.8],[3.6,-12],[-3.6,-12]].forEach(([x,z])=>{const c=cyl(.02,.17,.7,coneM,16);c.position.set(x,.37,z);c.castShadow=true;scene.add(c);const b=cyl(.075,.11,.12,whiteM,16);b.position.set(x,.45,z);scene.add(b);box(.42,.03,.42,coneM,x,.015,z);});
// 무장 리프트(재머)
{const g=new THREE.Group();g.position.set(-11.2,0,-15.8);scene.add(g);
  box(1.1,.35,2.6,liftY,0,.45,0,g);box(1.0,.5,.7,liftY,0,.85,-.9,g);box(.5,.6,.4,M(0x2a2a2a,.6,.4),0,.9,1.0,g);
  const arm=box(.25,.18,2.4,liftY,0,.85,.9,g);arm.rotation.x=-.12;box(.9,.08,.5,steelM,0,1.02,2.0,g);
  for(const sx of[-.5,.5])for(const sz of[-1,.9]){const w=cyl(.2,.2,.16,tireM,14);w.rotation.z=PI/2;w.position.set(sx,.2,sz);g.add(w);}
  const hd=box(.05,.05,1.3,steelM,0,1.1,-1.8,g);hd.rotation.x=-.6;
  shadows(g);blob(-11.2,-15.4,1.6,3.6,.45);boxes.push([-11.8,-10.6,-17.4,-13.2]);}
// 정비 작업대(B-4 스탠드)
{const g=new THREE.Group();g.position.set(9.4,0,-13);g.rotation.y=-.3;scene.add(g);
  box(1.2,.06,1.8,steelM,0,1.8,0,g);
  for(const sx of[-.55,.55])for(const sz of[-.85,.85])box(.06,1.8,.06,liftY,sx,.9,sz,g);
  for(const sx of[-.55,.55]){box(.04,.04,1.8,liftY,sx,2.8,0,g);for(const sz of[-.85,.85])box(.04,1.0,.04,liftY,sx,2.3,sz,g);}
  for(let i=0;i<5;i++)box(1.0,.04,.26,steelM,0,.33*(i+1),.95+(4-i)*.3,g);
  for(const sx of[-.52,.52]){const r=box(.04,.04,2.1,liftY,sx,1.25,1.65,g);r.rotation.x=.72;}
  shadows(g);blob(9.4,-12.5,1.8,3.4,.4);boxes.push([8.5,10.3,-14.3,-10.6]);}
// 엔진 밑 기름받이
for(const x of[-.65,.65])box(.9,.05,1.2,M(0x1d1d1d,.35,.4),x,.025,-8.9);
// 벽 배관 · 전기 박스 · 분전반
const condM=M(0x8d9298,.4,.7);
for(const sx of[-1,1]){for(const y of[2.25,2.45]){const c=cyl(.035,.035,HZ+FZ-1,condM,8);c.rotation.x=PI/2;c.position.set(sx*(HX-.1),y,(FZ-HZ)/2);scene.add(c);}
  for(let z=-17;z<=17;z+=6)box(.12,.32,.26,M(0x7d8389,.5,.5),sx*(HX-.08),2.35,z);}
box(.25,1.6,1.0,M(0x7b8187,.5,.5),HX-.14,1.5,-15);box(.02,1.4,.02,M(0x333333,.5,.5),HX-.27,1.5,-15.2);
box(.1,.16,.16,M(0xc62828,.5,.2),HX-.06,1.6,10);
// 배수 트렌치
{const gt=canvasTex(512,16,(g,w,h)=>{g.fillStyle='#161718';g.fillRect(0,0,w,h);g.fillStyle='#5a5e62';for(let x=0;x<w;x+=6)g.fillRect(x,0,3,h);},[8,1]);
  const dr=new THREE.Mesh(new THREE.PlaneGeometry(HX*2-.2,.35),M(0xffffff,.5,.6,{map:gt}));dr.rotation.x=-PI/2;dr.position.set(0,.008,17.75);scene.add(dr);}
// 표지 · 비상문 · 상태판
function wsign(t1,t2,bg,fg,w,h,x,y,z,ry){const t=canvasTex(512,Math.round(512*h/w),(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=6;g.strokeRect(8,8,W-16,H-16);g.fillStyle=fg;g.textAlign='center';g.font=`bold ${Math.round(H*.4)}px sans-serif`;g.fillText(t1,W/2,H*.52);g.font=`bold ${Math.round(H*.17)}px sans-serif`;g.fillText(t2,W/2,H*.82);});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.45}));m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);}
wsign('금연','NO SMOKING','#c62828','#fff',1.0,.5,HX-.02,3.0,-9,-PI/2);
wsign('소화기','FIRE EXTINGUISHER','#c62828','#fff',.9,.45,HX-.02,2.2,15.6,-PI/2);
wsign('소화기','FIRE EXTINGUISHER','#c62828','#fff',.9,.45,-HX+.02,2.2,15.6,PI/2);
wsign('청력 보호구 착용','HEARING PROTECTION REQUIRED','#1f5fae','#fff',1.4,.55,HX-.02,3.0,6,-PI/2);
wsign('비상구','EXIT','#1b8a3a','#fff',1.0,.42,8.5,2.65,-HZ+.04,0);
box(1.1,2.2,.12,M(0x5a6068,.5,.6),8.5,1.1,-HZ+.06);box(.12,.04,.06,chromeM,8.9,1.05,-HZ+.14);
{const t=canvasTex(768,480,(g,w,h)=>{g.fillStyle='#f4f4f0';g.fillRect(0,0,w,h);g.fillStyle='#1d2a20';g.fillRect(0,0,w,70);g.fillStyle='#fff';g.font='bold 40px sans-serif';g.fillText('항공기 상태판 · HAS 07',24,50);
    [['기번','80-0007'],['상태','무장 장착 중'],['연료','JP-8 만재'],['작업','무장정비 2인 1조'],['비고','이륙 전 안전핀 확인']].forEach(([a,b],i)=>{const y=128+i*68;g.fillStyle='#555';g.font='30px sans-serif';g.fillText(a,30,y);g.fillStyle='#1f3c8a';g.font='bold 32px "Comic Sans MS",sans-serif';g.fillText(b,200,y);g.strokeStyle='#c8c8c4';g.lineWidth=2;g.beginPath();g.moveTo(24,y+22);g.lineTo(w-24,y+22);g.stroke();});});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.5),new THREE.MeshStandardMaterial({map:t,roughness:.25}));m.position.set(-7.6,2.2,-HZ+.06);scene.add(m);box(2.52,1.6,.04,steelM,-7.6,2.2,-HZ+.02);}

/* 공기 중 먼지 */
const dustN=700,dp=new Float32Array(dustN*3);for(let i=0;i<dustN;i++){dp[i*3]=(Math.random()-.5)*24;dp[i*3+1]=.3+Math.random()*8.5;dp[i*3+2]=-19+Math.random()*38;}
const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(dp,3));
const dotT=canvasTex(32,32,g=>{const gr=g.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,32,32);});
scene.add(new THREE.Points(dg,new THREE.PointsMaterial({size:.03,map:dotT,transparent:true,opacity:.55,color:0xfff2dc,depthWrite:false,blending:THREE.AdditiveBlending})));
function updateDust(dt,now){for(let i=0;i<dustN;i++){dp[i*3]+=Math.sin(now*.0002+i)*dt*.05;dp[i*3+1]+=Math.sin(now*.00031+i*1.7)*dt*.04;dp[i*3+2]+=Math.cos(now*.00017+i)*dt*.05;}dg.attributes.position.needsUpdate=true;}

/* 실제 엄체호 내부를 찍어 반사 환경맵으로 사용 (문이 열리고 닫힐 때마다 다시 찍음) */
let envInside=envTex;scene.environment=envTex;
function captureEnv(){try{
  // 8비트 RGBA: 아이패드 · 휴대폰에서도 렌더 가능 (반정밀 RGB 큐브맵은 일부 기기에서 통째로 까맣게 찍혀 기체가 시커멓게 됨)
  const rt=new THREE.WebGLCubeRenderTarget(256,{format:THREE.RGBAFormat,type:THREE.UnsignedByteType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
  const cc=new THREE.CubeCamera(.1,150,rt);cc.position.set(0,4.5,2+DZ07);scene.add(cc);
  const tm=renderer.toneMapping,jv=jetRoot&&jetRoot.visible;renderer.toneMapping=THREE.NoToneMapping;if(jetRoot)jetRoot.visible=false;
  cc.update(renderer,scene);renderer.toneMapping=tm;if(jetRoot)jetRoot.visible=jv;scene.remove(cc);
  // 찍힌 환경맵이 거의 까맣다면(그래픽 칩이 렌더를 거부 · 컨텍스트 손실 중) 기본 환경맵을 그대로 씀
  let lit=0;try{const px=new Uint8Array(16*16*4);for(let f=0;f<6;f++){renderer.readRenderTargetPixels(rt,120,120,16,16,px,f);for(let i=0;i<px.length;i+=4)lit+=px[i]+px[i+1]+px[i+2];}}catch(e){lit=999;}
  if(lit<60){rt.dispose();if(envInside!==envTex){const o=envInside;envInside=envTex;if(o)o.dispose();}return;}
  const pm=new THREE.PMREMGenerator(renderer),old=envInside;envInside=pm.fromCubemap(rt.texture).texture;pm.dispose();rt.dispose();if(old&&old!==envTex)old.dispose();
}catch(e){console.warn(e);}}
captureEnv();
/* 그래픽 칩이 잠깐 리셋되면(WebGL 컨텍스트 손실 — 무거운 로딩 중 인텔 내장 그래픽에서 흔함) 반사용 환경맵이 지워져
   금속·도장면이 시커멓게 보임. 복구되는 즉시 하늘 · 실내 · 기본 환경맵을 다시 찍는다. */
renderer.domElement.addEventListener('webglcontextrestored',()=>setTimeout(()=>{try{
  const oldE=envTex;if(THREE.RoomEnvironment){const pm=new THREE.PMREMGenerator(renderer);envTex=pm.fromScene(new THREE.RoomEnvironment(),.04).texture;pm.dispose();}
  if(envInside===oldE)envInside=envTex;makeSkyEnv();captureEnv();
  scene.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true);});
}catch(e){console.warn(e);}},60));

// 바퀴 고임목
for(const [x,z] of [[1.6,-1.9],[-1.6,-1.9],[0,5.7]]){ box(.5,.18,.22,M(0xe3b21f,.7,0),x,.09,z-.45); box(.5,.18,.22,M(0xe3b21f,.7,0),x,.09,z+.45); }

