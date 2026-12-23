/* ---------- 다른 기체 주기 (모델 로드 후) ---------- */
const chockM=M(0xe3b21f,.7,0);
// 장착점 중심을 기체(내 F-15K 원본) 기준 좌표로 — 엄체호 07을 돌린 뒤로 월드 좌표를 그대로 쓰면 우측 무장이 엉뚱한 곳에 붙었음
function storeC(n){const c=centerOf(STORE[n]);if(jetRoot){jetRoot.updateMatrixWorld(true);jetRoot.worldToLocal(c);}return c;}
function addStore(g,t,ref,dy){if(!TPL[t]||!STORE[ref])return;const m=buildWeapon(t);m.userData.wt=t;m.position.copy(storeC(ref));m.position.y+=dy;g.add(m);snug(g,m,'st|'+t+'|'+ref);}
function addSmallTank(g){const m=buildWeapon('TANK');m.scale.set(.76,.76,.78);const c=storeC('tank-c');m.position.set(c.x,c.y+.4*.24,c.z);g.add(m);snug(g,m,'smtank');}
let TAURUS=null;
// 단면을 이어 붙인 몸체(둥근 사각 단면): [z, 폭, 높이, 단면 중심 y, 모서리 반경]
function loft(secs,mat,n=10){const pos=[],idx=[];const ring=([z,w,h,y,r])=>{const P=[],hw=w/2,hh=h/2,rr=Math.min(r,hw*.95,hh*.95);
    const C=[[hw-rr,hh-rr,0],[-hw+rr,hh-rr,PI/2],[-hw+rr,-hh+rr,PI],[hw-rr,-hh+rr,PI*1.5]];for(const [cx,cy,a0] of C)for(let k=0;k<=n;k++){const a=a0+PI/2*k/n;P.push([cx+rr*Math.cos(a),y+cy+rr*Math.sin(a),z]);}return P;};
  const rings=secs.map(ring),m=rings[0].length;rings.forEach(P=>P.forEach(p=>pos.push(...p)));
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<m;i++){const a=j*m+i,b=j*m+(i+1)%m,c=a+m,d=b+m;idx.push(a,b,c,b,d,c);}
  for(const [j,flip] of[[0,true],[rings.length-1,false]]){const ci=pos.length/3,s=secs[j];pos.push(0,s[3],s[0]);for(let i=0;i<m;i++){const a=j*m+i,b=j*m+(i+1)%m;flip?idx.push(ci,b,a):idx.push(ci,a,b);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return new THREE.Mesh(g,mat);}
// 타우러스 KEPD 350K: 길이 5.1m · 폭 1.08m · 둥근 사각 단면(납작한 상자형), 위에서 아래로 깎인 쐐기형 기수, 접힌 주익(동체 아래), 십자형 꼬리날개, 측면 공기흡입구
function taurusMesh(){if(TAURUS)return TAURUS.clone(true);const G=new THREE.Group(),m=M(0x6f7579,.62,.2),dk=M(0x34393d,.55,.4),gl=M(0x1d2a33,.15,.7),yb=M(0xd9b21c,.55,.1);
  const B=loft([[-2.55,.52,.26,-.02,.1],[-2.42,.74,.34,-.01,.13],[-2.15,.98,.44,0,.15],[-1.7,1.08,.48,0,.16],[1.3,1.08,.48,0,.16],[1.72,1.06,.44,-.02,.15],[2.05,.98,.34,-.06,.13],[2.32,.84,.22,-.1,.1],[2.5,.62,.12,-.14,.06],[2.55,.42,.06,-.16,.03]],m);G.add(B);
  // 기수 위 탐색기 창 · 꼬리 노즐
  const sw=loft([[1.95,.36,.03,.1,.012],[2.2,.32,.03,.03,.012]],gl,4);G.add(sw);
  const nz=cyl(.13,.15,.12,dk,20);nz.rotation.x=PI/2;nz.position.set(0,-.01,-2.58);G.add(nz);
  // 십자형(X) 꼬리날개
  for(let i=0;i<4;i++){const h=new THREE.Group(),a=PI/4+i*PI/2;h.rotation.z=a;h.position.z=-2.22;const fin=new THREE.Shape();fin.moveTo(0,.16);fin.lineTo(0,-.2);fin.lineTo(.26,-.24);fin.lineTo(.24,0);fin.closePath();
    const q=new THREE.Mesh(new THREE.ExtrudeGeometry(fin,{depth:.018,bevelEnabled:false}),m);q.rotation.set(PI/2,0,0);q.position.set(.3,.009,0);h.add(q);G.add(h);}
  // 접힌 주익(동체 아래 겹쳐 수납) · 측면 흡입구 · 상부 탑재 레일과 러그 · 실탄 표지 띠
  const wg=box(.96,.035,1.0,m,0,-.258,.05,G);box(.9,.02,.04,dk,0,-.24,.55,G);
  for(const sx of[-1,1]){const ip=box(.04,.12,.6,dk,sx*.54,-.08,-1.05,G);const lip=box(.06,.02,.62,m,sx*.53,-.015,-1.05,G);}
  box(.22,.05,2.4,m,0,.265,-.1,G);for(const z of[.25,-.5])box(.07,.06,.12,dk,0,.31,z,G);
  const bd=loft([[1.0,1.088,.488,0,.162],[1.08,1.088,.488,0,.162]],yb,6);G.add(bd);
  shadows(G);TAURUS=G;return G.clone(true);}
function addTaurus(g,pylonRef){const c=storeC(pylonRef),bb=new THREE.Box3().setFromObject(STORE[pylonRef]),m=taurusMesh();m.position.set(c.x,bb.max.y-.34,c.z+.15);m.userData.wt='TAURUS';g.add(m);snug(g,m,'taurus|'+pylonRef);}
// 무장을 파일런·CFT 랙에 밀착: 무장 윗면에서 위로 광선을 쏴 기체(파일런)까지 남은 틈만큼 올림 (기종·위치별로 한 번 계산해 재사용)
const SNUG={'st|GBU31|gbu12-lc1':.06,'st|GBU31|gbu12-lc3':.06,'st|GBU31|gbu12-rc1':.06,'st|GBU31|gbu12-rc3':.06},_rc=new THREE.Raycaster(),_up=new THREE.Vector3(0,1,0);
function snug(g,m,key){if(/\|aim(9|120)-/.test(key))return;if(SNUG[key]!==undefined){m.position.y+=SNUG[key];return;}
  if(/^f15e\|aim(9|120)-/.test(key)){const b=new THREE.Box3().setFromObject(m),cy=(b.min.y+b.max.y)/2-g.position.y;SNUG[key]=2.24-cy;m.position.y+=SNUG[key];return;}   // 2026-12-08: F-15 날개 파일런 레일 미사일은 파일런 옆 레일 높이(중심 2.24m)로 — 날개 밑면에 붙여 너무 높았음
  const air=g.children[0];g.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(m),L=bb.max.z-bb.min.z,Wd=bb.max.x-bb.min.x,ws=new THREE.Vector3(),dn=new THREE.Vector3(0,-1,0);
  const sides=[];air.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(mt=>{sides.push([mt,mt.side]);mt.side=THREE.DoubleSide;});});
  m.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(mt=>{sides.push([mt,mt.side]);mt.side=THREE.DoubleSide;});});
  let best=1e9;
  for(const fz of[-.32,-.16,0,.16,.32])for(const fx of[-.2,0,.2]){const x=(bb.min.x+bb.max.x)/2+fx*Wd*.5,z=(bb.min.z+bb.max.z)/2+fz*L;
    _rc.set(ws.set(x,bb.max.y+.02,z),dn);_rc.far=bb.max.y-bb.min.y+.04;const hs=_rc.intersectObject(m,true);if(!hs.length)continue;const top=hs[0].point.y;   // 이 지점의 무장 윗면
    _rc.set(ws.set(x,top+.7,z),dn);_rc.far=.85;const ha=_rc.intersectObject(air,true);if(!ha.length)continue;const low=ha[ha.length-1].point.y;if(low<top-.15||low>top+.69)continue;best=Math.min(best,low-top);}
  sides.forEach(([mt,sd])=>mt.side=sd);
  const d=best<1?best-.008:0;SNUG[key]=d;m.position.y+=d;}
function snugAll(g,type){if(type!=='f15e')return;for(let i=1;i<g.children.length;i++){const c=g.children[i];if(c.userData.doors||c.userData.keep||c.isSprite||!c.visible&&!c.userData.wt)continue;snug(g,c,'f15e|'+(c.name||c.userData.wt));}}
function putAc(src,cells,x,z,ry,o={}){
  const g=new THREE.Group();const a=src.clone(true);a.visible=true;g.add(a);
  (o.stores||[]).forEach(n=>{if(STORE[n]){const s=STORE[n].clone(true);s.visible=true;g.add(s);}});
  g.position.set(x,0,z);g.rotation.y=ry;if(o.type==='f15e')snugAll(g,'f15e');g.traverse(q=>{if(q.isMesh){q.castShadow=true;q.receiveShadow=true;}});scene.add(g);
  if(o.blob){const b=blob(x,z,o.blob[0],o.blob[1],.5);b.rotation.z=-ry;}
  addCells(cells,x,z,ry);
  (o.chocks||[]).forEach(([cx,cz])=>{const p=new THREE.Vector3(cx,0,cz).applyAxisAngle(new THREE.Vector3(0,1,0),ry);box(.5,.18,.62,chockM,x+p.x,.09,z+p.z).rotation.y=ry;});
  if(o.type)regAir(o.type,g);
  return g;}
/* 탑승: 조종석 눈 위치(기체 기준)와 타는 쪽 거리 */
const EYE=Object.assign({f18:[0,3.0,4.4],kc330:[.6,6.4,25.2],f15e:[0,3.49,4.91],c130:[.55,4.05,11.4]},{"b52": [0.62, 4.96, 19.6], "b1b": [0.47, 5.64, 15.37], "b2": [0.53, 3.48, 7.33], "c17": [0.73, 5.83, 23.24], "f22": [0, 2.93, 5.13], "f35": [0, 3.2, 4.04], "f16": [0, 2.65, 3.0]});
const SIDE={f18:2.4,c5:3.9,kc330:3.4,f16:2.2,f15e:2.8,f22:2.4,f35:2.3,b52:2.7,b1b:2.9,b2:3.4,c17:3.4,c130:3.1};
const ANAME={f18:'F/A-18E',c5:'C-5M',kc330:'KC-330',f16:'F-16',f15e:'F-15K',f22:'F-22',f35:'F-35',b52:'B-52',b1b:'B-1B',b2:'B-2',c17:'C-17',c130:'C-130H'};
const AIRS=[];
function regAir(type,g){g.updateMatrixWorld(true);const e=new THREE.Vector3(...EYE[type]);const it={kind:'board',type,g,eye:e,pos:g.localToWorld(new THREE.Vector3(e.x+SIDE[type],1.4,e.z))};AIRS.push(it);interact.push(it);}
function cutBay(g,n){g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert();
  const R=n==='f22'?[[-1.1,1.1,.45,1.38,-1.9,2.82]]:[[.3,1.46,.85,1.95,-2.8,1.3],[-1.46,-.3,.85,1.95,-2.8,1.3]];
  // 외피를 셰이더로 무장창 영역만 투명하게 (삼각형 크기와 무관하게 정확히 잘림)
  const bx=R.map(r=>new THREE.Vector3(r[0],r[2],r[4])),by=R.map(r=>new THREE.Vector3(r[1],r[3],r[5]));while(bx.length<2){bx.push(new THREE.Vector3(9,9,9));by.push(new THREE.Vector3(9,9,9));}
  g.userData.cut=true;g.children[0].traverse(m=>{if(!m.isMesh)return;const mats=Array.isArray(m.material)?m.material:[m.material];const nm=mats.map(mt=>{const c=mt.clone();c.side=THREE.DoubleSide;
      c.onBeforeCompile=sh=>{sh.uniforms.uInv={value:inv};sh.uniforms.uA0={value:bx[0]};sh.uniforms.uB0={value:by[0]};sh.uniforms.uA1={value:bx[1]};sh.uniforms.uB1={value:by[1]};
        sh.vertexShader='varying vec3 vBayW;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvBayW=(modelMatrix*vec4(transformed,1.0)).xyz;');
        sh.fragmentShader='varying vec3 vBayW;uniform mat4 uInv;uniform vec3 uA0,uB0,uA1,uB1;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nvec3 bayL=(uInv*vec4(vBayW,1.0)).xyz;if((all(greaterThan(bayL,uA0))&&all(lessThan(bayL,uB0)))||(all(greaterThan(bayL,uA1))&&all(lessThan(bayL,uB1))))discard;');};
      c.customProgramCacheKey=()=>'bay'+n;return c;});m.material=Array.isArray(m.material)?nm:nm[0];});
  // 무장창 안쪽: 회색 프라이머 벽면 · 늑골 · 발사 레일
  const bayM=M(0xa7acb0,.55,.35,{side:THREE.BackSide}),rib=M(0x6d7276,.5,.5),rail=M(0x3a3e42,.5,.6);
  const W=n==='f22'?[[-1.08,1.08,.46,1.52,-1.88,2.8]]:[[.31,1.45,.86,2.1,-2.78,1.28],[-1.45,-.31,.86,2.1,-2.78,1.28]];
  for(const [x0,x1,y0,y1,z0,z1] of W){const bx=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),bayM);bx.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);bx.userData.keep=true;g.add(bx);
    for(let z=z0+.35;z<z1;z+=.55)box(x1-x0-.04,.05,.05,rib,(x0+x1)/2,y1-.04,z,g).userData.keep=true;
    const nr=n==='f22'?3:1;for(let k=0;k<nr;k++){const rx=n==='f22'?(x0+.35+k*((x1-x0-.7)/2)):(x0+x1)/2;box(.08,.12,(z1-z0)*.7,rail,rx,y1-.14,(z0+z1)/2,g).userData.keep=true;}}}
const PRESET={f15e:{AA:'공대공 (AIM-120×6 · AIM-9×2 · 연료탱크)',TR:'기본 (AIM-9 훈련탄×2 · 날개 연료탱크×2)',AG:'공대지 (JDAM×4 · 타우러스×2)',CAS:'근접지원 (GBU-12×6 · AIM-9×2)',NONE:'무장 해제'},f22:{AA:'공대공 (AIM-120×6, 내부)',NONE:'무장 해제'},f35:{AA:'공대공 (AIM-120×4, 내부)',AG:'공대지 (JDAM×2 · AIM-120×2, 내부)',NONE:'무장 해제'}};
function setLoadout0(g,type,key){for(let i=g.children.length-1;i>0;i--){const c=g.children[i];if(c.userData.doors||c.userData.keep||c.isSprite)continue;g.remove(c);}g.userData.load=key;
  if(type==='f15e'){const cft=['gbu12-lc1','gbu12-lc3','gbu12-rc1','gbu12-rc3'],add=n=>{if(STORE[n]){const q=STORE[n].clone(true);q.visible=true;q.userData.wt=n;q.traverse(m=>{if(m.isMesh)m.castShadow=true;});g.add(q);snug(g,q,'f15e|'+n);}};
    if(key==='AA'){['tank-l','tank-r','aim9-l1','aim120-l2','aim120-r1','aim9-r2'].forEach(add);
      // CFT 앞쪽 두 발을 먼저 붙이고, 뒤쪽 두 발은 앞쪽과 같은 높이로 맞춤 (뒤쪽은 CFT 꼬리 곡면 때문에 동체 속으로 파고들던 문제)
      ['gbu12-lc1','gbu12-rc1'].forEach(n=>addStore(g,'AIM120',n,.05));const fr=g.children.filter(c=>c.userData.wt==='AIM120');['gbu12-lc3','gbu12-rc3'].forEach((n,i)=>{const k=g.children.length;addStore(g,'AIM120',n,.05);const q=g.children[k];if(q&&fr[i])q.position.y=fr[i].position.y;});}   // CAP · 호위: AIM-120 6발(날개 레일 2 + CFT 앞뒤 4) · AIM-9 2발 · 날개 연료탱크 2개
    else if(key==='AG'){['aim9-l1','aim120-l2','aim120-r1','aim9-r2'].forEach(add);cft.forEach(n=>addStore(g,'GBU31',n,-.09));addSmallTank(g);['tank-l','tank-r'].forEach(n=>addTaurus(g,n));}
    else if(key==='TR'){['tank-l','tank-r','aim9-l1','aim9-r2'].forEach(add);}
    else if(key==='CAS'){['tank-c','aim9-l1','aim9-r2','gbu12-lc1','gbu12-lc2','gbu12-lc3','gbu12-rc1','gbu12-rc2','gbu12-rc3'].forEach(add);}}
  else if(type==='f22'||type==='f35'){const S=type==='f22'?BOMBERS.F22.slots:BOMBERS.F35.slots;S.forEach(sl=>{let t=null;if(key==='AA')t='AIM120';else if(key==='AG')t=sl.allow.includes('GBU31')?'GBU31':'AIM120';if(!t)return;
    const m=buildWeapon(t);m.userData.wt=t;m.position.set(sl.x,sl.cy!==undefined?sl.cy:(sl.top-(BODY_R[t]||.2)),sl.z);g.add(m);});}}
function setBay(g,type,open){const F=window.__FLEET;if(!F)return;const old=g.children.find(c=>c.userData.doors);if(old)g.remove(old);if(open&&!g.userData.cut)cutBay(g,type);
  const d=F.getObjectByName(type+(open?'_do':'_dc'));if(d){const c=d.clone(true);c.visible=true;c.userData.doors=true;c.traverse(q=>{if(q.isMesh)q.castShadow=true;});g.add(c);}g.userData.bayOpen=open;tone(200,120,.5,'sawtooth',.05);}

/* ---------- C-17 화물칸: 내부 셸 + 뒤 램프 · 램프 끝판 · 위쪽 화물문 개폐 ---------- */
const C17PIV={"ramp": [0.079, 1.1458, 0.0118], "ramp2": [0.079, 2.457, -6.5797], "cdoor": [0.079, 4.5028, -16.0482]},C17A={r:-19,r2:-92,d:-20},C17S=[];
const _rc17=new THREE.Raycaster(),_dn17=new THREE.Vector3(0,-1,0);
function c17Ray(C,objs,lx,lz,y0){const o=C.g.localToWorld(new THREE.Vector3(lx,y0,lz));_rc17.set(o,_dn17);_rc17.far=y0+1;const h=_rc17.intersectObjects(objs,true)[0];return h?C.g.worldToLocal(h.point.clone()).y:null;}
function pallet463(g,lz,y,h,seed){const P=new THREE.Group();P.position.set(0,y,lz);g.add(P);const al=M(0xb7bbbd,.4,.7),bx=[M(0x7a6a4c,.85,0),M(0x5b6146,.85,0),M(0x8b7b5c,.85,0)],net=M(0x262a20,.9,0);
  box(2.24,.06,2.74,al,0,.03,0,P);let k=seed;for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<(h>1.4?2:1);c++){k=(k*7+3)%11;const hh=.55+(k%3)*.12;box(1.02,hh,1.28,bx[k%3],(a-.5)*1.06,.08+hh/2+c*.72,(b-.5)*1.32,P);}
  const top=h>1.4?1.55:.85;for(let i=0;i<5;i++){box(2.2,.025,.025,net,0,top,-1.1+i*.55,P);box(.025,top,.025,net,1.11,top/2,-1.1+i*.55,P);box(.025,top,.025,net,-1.11,top/2,-1.1+i*.55,P);}
  for(let i=0;i<4;i++)box(.025,.025,2.7,net,-.8+i*.53,top,0,P);P.traverse(q=>{if(q.isMesh){q.castShadow=false;q.receiveShadow=true;}});return P;}
function c17Build(F,put,x,z,ry,no){const g=put('c17',x,z,ry,[20,50]);if(!g)return;addCells(FLEET_COLL.c17_ramp,x,z,ry);
  const C={g,x,z,ry,no,d:0,dT:0,obs:[]};
  const bay=F('c17_bay').clone(true);bay.visible=true;bay.traverse(q=>{if(q.isMesh){q.castShadow=false;q.receiveShadow=false;const m=q.material.clone();m.emissive=m.color.clone();m.emissiveMap=m.map||null;m.emissiveIntensity=.2;q.material=m;}});g.add(bay);
  const piv=(n,p,par,b)=>{const P=new THREE.Group();P.position.set(p[0]-b[0],p[1]-b[1],p[2]-b[2]);par.add(P);const m=F(n).clone(true);m.visible=true;m.position.set(-p[0],-p[1],-p[2]);m.traverse(q=>{if(q.isMesh){q.castShadow=true;q.receiveShadow=true;}});P.add(m);return P;};
  C.R=piv('c17_ramp',C17PIV.ramp,g,[0,0,0]);C.R2=piv('c17_ramp2',C17PIV.ramp2,C.R,C17PIV.ramp);C.D=piv('c17_cdoor',C17PIV.cdoor,g,[0,0,0]);
  C.set=()=>{const d=C.d,e=Math.max(0,Math.min(1,(d-.2)/.6));C.R.rotation.x=C17A.r*d*PI/180;C.R2.rotation.x=C17A.r2*e*PI/180;C.D.rotation.x=C17A.d*Math.min(1,d*1.6)*PI/180;};
  g.updateMatrixWorld(true);
  C.fly=c17Ray(C,[bay],0,8,3.2)||1.75;
  C.zH=C17PIV.ramp[2]-.05;C.zF=20.2;C.zE=C.zH-9;
  C.d=1;C.set();g.updateMatrixWorld(true);C.pf=[];for(let k=0;k<=36;k++){const lz=C.zH-k*.25;let y=null;for(const lx of[-1.4,0,1.4]){const v=c17Ray(C,[C.R],lx,lz,4.5);if(v!==null&&(y===null||v>y))y=v;}C.pf.push(y===null?-1:y);}
  for(let k=0;k<C.pf.length;k++)if(C.pf[k]<0){C.zE=C.zH-k*.25;C.pf.length=k;break;}
  C.d=0;C.set();
  C.prof=lz=>{const t=(C.zH-lz)/.25,k=Math.max(0,Math.min(C.pf.length-1.001,t)),i=Math.floor(k),f=k-i;return Math.max(0,(C.pf[i]||0)*(1-f)+(C.pf[i+1]===undefined?0:C.pf[i+1])*f);};
  // 화물: 463L 팔레트 · 사람
  const PZ=no===1?[[5.2,1.6],[8.4,1.0],[11.6,1.6]]:[[6.0,1.0],[9.2,1.6]];
  PZ.forEach(([lz,h],i)=>{pallet463(g,lz,C.fly,h,i+no*3);C.obs.push([-1.2,1.2,lz-1.45,lz+1.45]);});
  const W=(lx,lz)=>{const c=Math.cos(ry),sn=Math.sin(ry);return [x+lx*c+lz*sn,z-lx*sn+lz*c];};
  C.ppl=[];const lm=(lx,lz,face,o)=>{const q=W(lx,lz);const P=mkPerson(q[0],q[1],ry+face,o);P.lift=C.fly;P.g.position.y=C.fly;P.c17=C;C.ppl.push(P);return P;};
  lm(1.6,3.6,PI,{uni:pM.flight,mode:'work'});lm(-1.6,14.5,PI/2,{uni:pM.olive,mode:'idle'});if(no===1)lm(1.5,13.2,-PI/2,{uni:pM.flight,mode:'kneel'});
  {const q=W(-17,-12);mkPerson(q[0],q[1],ry,{uni:pM.cover,vest:pM.vest,ear:true,mode:'idle'});const q2=W(16,-13.5);mkPerson(q2[0],q2[1],ry+.5,{uni:pM.flight,mode:'talk'});const q3=W(17.2,-12.6);mkPerson(q3[0],q3[1],ry+PI+.5,{uni:pM.olive,mode:'talk'});}
  // 제어반: 꼬리 왼쪽 바깥 · 화물칸 안쪽(앞)
  const pm=M(0xe3b21f,.6,.2),po=W(-4.6,-4),pi=W(2.05,1.4);box(.8,1.3,.4,pm,po[0],1.25,po[1]).rotation.y=ry;box(.2,1,.2,steelM,po[0],.5,po[1]);
  const ip=box(.08,.7,.5,pm,0,C.fly+1.3,1.4,g);ip.position.x=2.1;
  interact.push({kind:'c17ramp',C,pos:new THREE.Vector3(po[0],1.45,po[1]),off:()=>!!(C.J&&C.J.act)},{kind:'c17ramp',C,pos:new THREE.Vector3(pi[0],C.fly+1.45,pi[1]),off:()=>!!(C.J&&C.J.act)});
  C17S.push(C);return C;}
function c17Q(x,z){for(const C of C17S){if(C.J&&C.J.act)continue;const dx=x-C.x,dz=z-C.z,c=Math.cos(C.ry),sn=Math.sin(C.ry),lx=dx*c-dz*sn,lz=dx*sn+dz*c;if(Math.abs(lx)<3.4&&lz>C.zE-1&&lz<22)return {C,lx,lz};}return null;}
function c17Inside(x,z){const q=c17Q(x,z);return !!q&&Math.abs(q.lx)<2.15&&q.lz>q.C.zH-1&&q.lz<q.C.zF;}
function c17Blk(x,z){const q=c17Q(x,z);if(!q)return null;const {C,lx,lz}=q,ax=Math.abs(lx),open=C.d>.97,ins=c17Inside(pos.x,pos.z);
  for(const b of C.obs)if(lx>b[0]-.3&&lx<b[1]+.3&&lz>b[2]-.3&&lz<b[3]+.3&&(open||ins))return true;
  if(lz>C.zH&&lz<C.zF){if(!(open||ins))return null;return ax<2.05?false:true;}
  if(lz<=C.zH&&lz>C.zE){if(!open)return ins?true:null;return ax<2.05?false:true;}
  return null;}
function c17Floor(x,z){const q=c17Q(x,z);if(!q)return 0;const {C,lx,lz}=q;if(Math.abs(lx)>2.2)return 0;if(lz>C.zH&&lz<C.zF)return C.fly;if(lz<=C.zH&&lz>C.zE&&C.d>.97)return C.prof(lz);return 0;}
function updC17(raw){for(const C of C17S){if(C.J&&C.J.act&&C.dT)C.dT=0;if(C.d===C.dT)continue;const was=C.d;C.d+=Math.sign(C.dT-C.d)*raw/14;C.d=Math.max(0,Math.min(1,C.d));if(Math.abs(C.d-C.dT)<1e-3){C.d=C.dT;tone(140,60,.3,'square',.06);}C.set();}}
function placeFleet(lod,fleet){window.__FLEET=fleet;
  const F=n=>fleet&&fleet.getObjectByName(n);
  const fc=[[1.6,-1.9],[-1.6,-1.9],[0,5.7]];
  const jet=(x,z,ry,stores,bl=true)=>putAc(lod,F15E_COLL,x,z,ry,{stores,chocks:fc,blob:bl?[6,21]:null,type:'f15e'});
  // 알러트 편대: 1·2번기 공대공, 3·4번기 공대지
  alertG.updateMatrixWorld(true);
  ALERT_X.forEach((lx,i)=>{const w=alertG.localToWorld(new THREE.Vector3(lx,0,0));
    const aa=i<2;
    const g=alertJets[i]=putAc(lod,F15E_COLL,w.x,w.z,ACR,{stores:[],chocks:fc,blob:[6,21],type:'f15e'});
    setLoadout(g,'f15e',aa?'AA':'AG');});   // 공대공 알러트는 CAP과 똑같은 무장
  if(!fleet)return;
  const put=(n,x,z,ry,bl,dn)=>{const s=F(n);if(!s)return;const g=putAc(s,FLEET_COLL[n],x,z,ry,{blob:bl,type:n});const d=dn&&F(dn);if(dn&&/_do$/.test(dn)){cutBay(g,n);g.userData.bayOpen=true;}if(d){const c=d.clone(true);c.visible=true;c.userData.doors=true;c.traverse(q=>{if(q.isMesh)q.castShadow=true;});g.add(c);}g.userData.type=n;return g;};
  C17X.forEach((x,i)=>c17Build(F,put,x,TPZ,0,i+1));   // 수송기 계류장: C-17 6대를 72m 간격으로 (예전 C-5 자리까지)
  initUnits(lod,F);
  for(const k in BOMBERS){if(k==='F22'||k==='F35')continue;const B=BOMBERS[k];B.g=put(B.node,B.x,B.z,B.ry||0,k==='B2'?[30,20]:[B.len<20?6:14,B.len],B.doors);
    if(['B52','B1B','B2'].includes(k)){BGS[B.x]=B.g;B.carts.forEach((t,i)=>cart(t,B.x-13-i*2.6,B.z+3));}else B.carts.forEach((t,i)=>cart(t,B.x+4+i*2.6,B.z+B.len/2+6));}
  for(const [k,node,x] of BOMBER_DEF)if(!k)BGS[x]=put(node,x,node==='b2'?B2Z:BZ,PI,node==='b2'?[30,20]:[14,45]);
  initAlertFlights();initAlert2(MKJ);initBombers();initTransports();initC5();armInit();
}
function addTrans(g,ty,no,x,cx,lo,vlo,C){equip(g,ty);const J={g,m:{g,o:{},ab:addAB(g,[]),v:0,path:null},type:ty};
  J.home={x,dep:tDep(x,lo,vlo),ret:(k,p0,zl)=>straightIn(p0,zl||RWZ2,'N',1388,tTail(x,cx),66),arr:{side:'N',noLC:true,ex:1388,tail:tTail(x,cx)},big:true,
    onDep:()=>{if(C){C.dT=0;C.d=0;C.set();C.ppl.forEach(P=>P.g.visible=false);}},onPark:()=>{if(C&&C.ppl)C.ppl.forEach(P=>P.g.visible=true);}};
  const U={no,type:ty,side:'T',grp:'T',J,F:null,label:`${no} (수송기 계류장)`};J.U=U;J.cs=no;UNITS.push(U);if(C)C.J=J;parkPose(J,J.home);
  const it=AIRS.find(q=>q.g===g);if(it){it.J=J;it.off=()=>J.act||!g.visible;}return J;}
const C17X=[680,752,824,896,968,1040];   // 2026-12-08: 북서쪽으로 옮김 (x -18 · z -8)
// 앞 두 대는 서쪽 뒤 통로(z 44)로 돌아 들어오고, 동쪽 세 대는 (예전 C-5처럼) 기수부터 칸에 들어와 토잉카가 돌려 후진 주기 — 뒤쪽 통로가 급유차 주차장에 막히기 때문
function initTransports(){C17S.forEach((C,i)=>{const J=addTrans(C.g,"c17",`C-17A ${i+1}호기`,C.x,700,-660,72,C);if(C.x<860)return;const x=C.x,z=C.z,
    tail=polyV([[1388,TWZ+12,8],[1388,TWZ,7],[x+36,TWZ,6],[x,TWZ-30,2.5],[x,z+20,1.2]],24).slice(1);
  Object.assign(J.home,{dep:(o={})=>depNorth([[x,z,2],[x,z+26,4],[x,TWZ,5],[-1373,TWZ,11]],{...o,heavy:true,lo:-420,vlo:74,lc:false}),ret:(k,p0,zl)=>straightIn(p0,zl||RWZ2,'N',1388,tail,68),arr:{side:'N',noLC:true,ex:1388,tail},tow:{c:[x,z],hd:0}});parkPose(J,J.home);});}
// C-5M 갤럭시 출격: 기수를 남쪽(유도로)으로 두고 주기 → 바로 앞으로 나가 북쪽 유도로로 이륙. 귀환하면 기수부터 주기 칸에 들어와 멈추고 토잉카가 돌려 후진 주기
function initC5(){C5S.forEach((g,i)=>{const x=g.position.x,z=g.position.z;equip(g,'c5');
  const J={g,m:{g,o:{},ab:addAB(g,[]),v:0,path:null},type:'c5'},tail=polyV([[1388,TWZ+12,8],[1388,TWZ,7],[x+36,TWZ,6],[x,TWZ-30,2.5],[x,z+20,1.2]],24).slice(1);
  J.home={x,dep:(o={})=>depNorth([[x,z,2],[x,z+26,4],[x,TWZ,5],[-1373,TWZ,11]],{...o,heavy:true,lo:-420,vlo:74,lc:false}),ret:(k,p0,zl)=>straightIn(p0,zl||RWZ2,'N',1388,tail,68),arr:{side:'N',noLC:true,ex:1388,tail},big:true,tow:{c:[x,z],hd:0}};
  const no=`C-5M ${i+1}호기`,U={no,type:'c5',side:'T',grp:'T',J,F:null,label:`${no} (수송기 계류장)`};J.U=U;J.cs=no;UNITS.push(U);parkPose(J,J.home);});}

/* ---------- 무장 카트 · 표지판 (모델 로드 후 생성) ---------- */
const interact=PANELS.map(([x,z])=>({kind:'door',pos:new THREE.Vector3(x,1.45,z)}));
interact.push(...ALERT_INTERACT);
interact.push(...BH_PANELS,...SA_PANELS);interact.push(...SHELTERS.filter(S=>!S.own).flatMap(S=>[[15.5,24.6],[11.2,18.0]].map(([px,pz])=>{const q=shW(S,px,pz);return {kind:'sdoor',S,pos:new THREE.Vector3(q[0],1.45,q[1])};})));
function updShelters(raw){for(const S of SHELTERS){if(S.own||S.d===S.dT)continue;S.d+=Math.sign(S.dT-S.d)*raw/8;S.d=Math.max(0,Math.min(1,S.d));if(Math.abs(S.d-S.dT)<1e-3){S.d=S.dT;tone(120,50,.25,'square',.06);}
  S.leaves.forEach((m,i)=>m.position.x=(i?1:-1)*(S.lw||LEAF)*S.d);}
  for(const H of BH){if(H.d===H.dT)continue;H.d+=Math.sign(H.dT-H.d)*raw/(H.sp||16);H.d=Math.max(0,Math.min(1,H.d));if(Math.abs(H.d-H.dT)<1e-3)H.d=H.dT;H.setLeaves();}}
const boxes=[...PANELS.map(([x,z])=>[x-.55,x+.55,z-.25,z+.25])];   // 제어반 (기체는 높이가 있는 격자로 따로 처리)
function sign(a,b){const t=canvasTex(512,170,(g,w,h)=>{g.fillStyle='#e3b21f';g.fillRect(0,0,w,h);g.fillStyle='#111';g.textAlign='center';g.font='bold 72px sans-serif';g.fillText(a,w/2,82);g.font='bold 34px sans-serif';g.fillText(b,w/2,138);});return new THREE.Mesh(new THREE.PlaneGeometry(2.1,.7),new THREE.MeshBasicMaterial({map:t}));}

/* ---------- F-15E 모델 ---------- */
const STORE={};          // 이름 → 기체에 붙어 있는 무장 오브젝트 (보이기/숨기기)
const GHOST={};          // 이름 → 반투명 미리보기
const GHOSTT={};         // 무장 종류 → 반투명 미리보기(폭탄창용)
const TPL={};            // 무장 종류 → 원점 중심으로 맞춘 템플릿
const ghostM=new THREE.MeshBasicMaterial({color:0xf2c230,transparent:true,opacity:.32,depthWrite:false});
const dotM=new THREE.MeshBasicMaterial({color:0x8fe3a0});
let ready=false,jetRoot=null,lodTpl=null,F15T=null,fleetRoot=null,jetOK=false,fleetOK=false,fleetFail=false;
const LP={a:0,b:0,c:0};

function buildWeapon(t){ const g=TPL[t].clone(true); return shadows(g); }
function centerOf(o){ return new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()); }

/* 2026-12-23 F-15K 다시 손질 (실물 사진 기준)
   ① 흡입구: 예전엔 중간 꼭짓점만 돌려 윗면이 꺾여 보였음 → 앞쪽 가변 램프 덩어리(원본에서 따로 떨어진 조각)를 통째로 아래 경첩 축에서 숙임. 안쪽 벽은 앞으로 갈수록 바깥으로 밀어 동체와 틈(경계층 분리 공간)을 벌림
   ② F110 노즐: 겹친 꽃잎 12장(곡면 · 씰 · 경첩 · 열변색) + 수렴 · 확산 안쪽면 + 라이너 · 화염 유지기 ③ 날개 파일런 레일: 원본은 좌우 높이가 8cm 달라 미사일과 어긋났음 → 지우고 대칭 LAU-128 레일로 */
const F15RAIL={y:2.31,x:3.28,arm:.17,w:.085,z0:.28,z1:-2.42};
function geoParts(G){const P=G.attributes.position,ix=G.index?G.index.array:null,n=P.count,K=new Map(),par=[],id=new Int32Array(n),f=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i;};   // 떨어진 조각별로 나누기
  for(let i=0;i<n;i++){const k=Math.round(P.getX(i)*2000)+','+Math.round(P.getY(i)*2000)+','+Math.round(P.getZ(i)*2000);let q=K.get(k);if(q===undefined){q=par.length;par.push(q);K.set(k,q);}id[i]=q;}
  const m=ix?ix.length:n;for(let i=0;i<m;i+=3){const a=f(id[ix?ix[i]:i]);par[f(id[ix?ix[i+1]:i+1])]=a;par[f(id[ix?ix[i+2]:i+2])]=f(a);}
  const B=new Map();for(let i=0;i<n;i++){const r=f(id[i]);let b=B.get(r);if(!b)B.set(r,b={v:[],a:[9e9,9e9,9e9],b:[-9e9,-9e9,-9e9]});b.v.push(i);[P.getX(i),P.getY(i),P.getZ(i)].forEach((q,j)=>{if(q<b.a[j])b.a[j]=q;if(q>b.b[j])b.b[j]=q;});}return [...B.values()];}
function f15kMod(top){const done=new Set(),A=.13,ca=Math.cos(A),sa=Math.sin(A),yH=1.86,zH=2.3;
  const touch=G=>{const P=G.attributes.position;P.needsUpdate=true;if(G.attributes.normal)G.attributes.normal.needsUpdate=true;G.computeBoundingBox();G.computeBoundingSphere();};
  const each=(re,fn)=>top.traverse(o=>{if(!o.isMesh||!re.test(o.name)||done.has(o.geometry))return;done.add(o.geometry);fn(o,o.geometry);});
  const droop=(P,N,i)=>{const x=P.getX(i),ax=Math.abs(x),s=Math.max(0,.13*(P.getZ(i)-2.05)/2.29),dy=P.getY(i)-yH,dz=P.getZ(i)-zH;   // 안쪽 벽만 바깥으로(곧은 선은 곧은 채로), 그다음 덩어리째 숙임
    P.setXYZ(i,Math.sign(x)*(ax+s*Math.max(0,1-(ax-.7)/.85)),yH+dy*ca-dz*sa,zH+dy*sa+dz*ca);if(N){const ny=N.getY(i),nz=N.getZ(i);N.setY(i,ny*ca-nz*sa);N.setZ(i,ny*sa+nz*ca);}};
  each(/^(airframe_(1|21)|lod_(1|15))$/,(o,G)=>{const P=G.attributes.position,N=G.attributes.normal;
    for(const b of geoParts(G)){const x0=Math.min(Math.abs(b.a[0]),Math.abs(b.b[0])),x1=Math.max(Math.abs(b.a[0]),Math.abs(b.b[0]));if(b.a[0]*b.b[0]>0&&b.b[2]<-5.7&&x0>.03&&x1<1.42&&b.a[1]>1.4&&b.b[1]<2.85){for(const i of b.v)P.setXYZ(i,Math.sign(b.a[0])*.71,2.115,-5.9);continue;}if(b.a[0]*b.b[0]<0||x0<.69||x1>1.57)continue;
      if(b.b[2]>4||(b.a[2]>2.5&&b.b[2]>3.2&&b.a[1]>2.5))for(const i of b.v)droop(P,N,i);}touch(G);});
  each(/^(airframe_3|lod_3)$/,(o,G)=>{const P=G.attributes.position;   // 원본 레일 · 어댑터 조각 숨기기(한 점으로 접음). 파일런 기둥(x 3.23~3.33)은 둠
    for(const b of geoParts(G)){const x0=Math.min(Math.abs(b.a[0]),Math.abs(b.b[0])),x1=Math.max(Math.abs(b.a[0]),Math.abs(b.b[0]));if(b.a[0]*b.b[0]<0||x0<2.95||x1>3.66||b.a[1]<2.2||b.b[1]>2.5||b.b[2]>.5||b.a[2]<-3.6)continue;
      for(const i of b.v)P.setXYZ(i,Math.sign(b.a[0])*3.28,2.5,-1.5);}touch(G);});
  each(/^(airframe_17|lod_12)$/,(o,G)=>{const P=G.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);if(z>-7.0)continue;const cx=Math.sign(x)*.71,dx=x-cx,dy=y-2.115,d=Math.hypot(dx,dy);if(d>.98)continue;const k=1-.36*Math.min(1,(-7.0-z)/.15);P.setX(i,cx+dx*k);P.setY(i,2.115+dy*k);P.setZ(i,Math.max(z,-7.2));}touch(G);});   // 옛 엔진 덮개 끝은 새 노즐 안으로 오므림
  each(/^(airframe_(24|25|28|29)|lod_(18|19|22|23))$/,(o,G)=>{const P=G.attributes.position;for(let i=0;i<P.count;i++)P.setXYZ(i,Math.sign(P.getX(i)||1)*.71,2.115,-6.0);touch(G);});   // 노즐 안으로 뚫고 나오던 옛 노즐 조각 · 노란 테
  top.traverse(o=>{if(o.isMesh&&/^(airframe_15|lod_10)$/.test(o.name)&&o.material){o.material=o.material.clone();o.material.color.setScalar(.45);}});   // 꼬리날개 · 수평꼬리날개가 몸체보다 하얗게 떠 보이던 것
  {let lv=null;top.traverse(o=>{if(!lv&&o.name==="airframe_3"&&o.material&&o.material.map)lv=o.material.map;});const im=lv&&lv.image;if(im&&im.width){const W=im.width,H=im.height,cv=document.createElement("canvas");cv.width=W;cv.height=H;const g=cv.getContext("2d");g.drawImage(im,0,0,W,H);   // 꼬리날개 부대 표기를 지우고 몸체와 같은 회색으로 (2026-12-23: 글자 자국이 남아 통째로 다시 칠함)
    const d=g.getImageData(Math.round(.78*W),Math.round(.27*H),16,16).data;let r=0,gg=0,b=0;for(let i=0;i<d.length;i+=4){r+=d[i];gg+=d[i+1];b+=d[i+2];}
    const x0=Math.round(.7*W),y0=Math.round(.15*H),w=W-x0,h=Math.round(.35*H),D=g.getImageData(x0,y0,w,h),p=D.data;let sr=0,sg=0,sb=0,sn=0;for(let i=0;i<p.length;i+=16){const L=p[i]+p[i+1]+p[i+2];if(L>170&&L<480&&Math.abs(p[i]-p[i+2])<25){sr+=p[i];sg+=p[i+1];sb+=p[i+2];sn++;}}
    const R0=sr/sn,G0=sg/sn,B0=sb/sn,mask=new Uint8Array(w*h);for(let i=0;i<w*h;i++){const L=p[i*4]+p[i*4+1]+p[i*4+2];mask[i]=L>600?1:0;}
    for(let i=0;i<w*h;i++){if(mask[i])continue;const x=i%w,y=i/w|0,n=2.2*Math.sin(x*.013+y*.004)+1.8*Math.sin(y*.021-x*.006)+(Math.random()-.5)*3;p[i*4]=R0+n;p[i*4+1]=G0+n;p[i*4+2]=B0+n;}g.putImageData(D,x0,y0);lv.image=cv;lv.needsUpdate=true;
    let nm=null;top.traverse(o=>{if(!nm&&o.name==="airframe_3"&&o.material&&o.material.normalMap)nm=o.material.normalMap;});const ni=nm&&nm.image;if(ni&&ni.width===W){const c2=document.createElement("canvas");c2.width=W;c2.height=H;const g2=c2.getContext("2d");g2.drawImage(ni,0,0);const D2=g2.getImageData(x0,y0,w,h),q=D2.data;for(let i=0;i<w*h;i++){if(mask[i])continue;q[i*4]=128;q[i*4+1]=128;q[i*4+2]=255;}g2.putImageData(D2,x0,y0);nm.image=c2;nm.needsUpdate=true;}}}
  const AF=top.getObjectByName('airframe');if(!AF)return;f15Nozzle(AF);f15Rails(AF);}
function f15Nozzle(AF){const NP=12,Z0=-7.16,ZT=-7.74,ZE=-8.32,ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
  const surf=(nu,nv,fn,rep)=>{const p=[],uv=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=(i%nu)/nu,a=u*PI*2,[r,z]=fn(u,j/nv);p.push(Math.cos(a)*r,Math.sin(a)*r,z);uv.push(i/nu*rep,1-j/nv);}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;ix.push(a,b,c,b,d,c);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
    const N=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l);}return g;};
  const pet=u=>Math.abs((u*NP)%1-.5)*2,tip=u=>ZE+.075*ss(.74,.9,pet(u));   // 0 = 꽃잎 가운데 · 1 = 꽃잎 사이(씰)
  const rOut=(u,v)=>{const p=pet(u),s=ss(.7,.86,p);return .69-.02*v-.118*Math.pow(v,1.7)-.017*s+.009*(1-ss(.05,.13,p))*ss(.04,.1,v)*(1-ss(.55,.8,v));};
  const rIn=(u,v)=>.462+.078*Math.pow(v,.85)-.007*ss(.76,.9,pet(u));
  // 그림: 꽃잎 4장을 한 장에 그려 3번 반복 (꽃잎마다 그을음 · 열변색이 조금씩 다름)
  const px=(W,H,draw)=>{const c=document.createElement('canvas');c.width=W;c.height=H;draw(c.getContext('2d'),W,H);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=THREE.RepeatWrapping;t.anisotropy=8;return t;};
  const streak=(g,W,H,n,cs,a)=>{for(let i=0;i<n;i++){g.globalAlpha=a*(.3+Math.random()*.7);g.fillStyle=cs[i%cs.length];g.fillRect(Math.random()*W,Math.random()*H*.8,1+Math.random()*2.5,H*(.12+Math.random()*.5));}g.globalAlpha=1;};
  const tO=px(1024,512,(g,W,H)=>{const q=g.createLinearGradient(0,0,0,H);[[0,'#4b4d50'],[.2,'#55524e'],[.45,'#5b4f45'],[.66,'#56493f'],[.8,'#45424e'],[.92,'#33333c'],[1,'#1b1a1b']].forEach(([a,c])=>q.addColorStop(a,c));g.fillStyle=q;g.fillRect(0,0,W,H);
    for(let k=0;k<4;k++){const x=k*W/4,w=W/4;g.globalAlpha=.1+Math.random()*.12;g.fillStyle=['#1d1b1a','#7c6a58','#2b2d38','#857d74'][k];g.fillRect(x+w*.08,0,w*.84,H);g.globalAlpha=1;}
    streak(g,W,H,900,['#1c1a18','#8a7f73','#2a2725','#6b5a4b'],.2);
    for(let k=0;k<4;k++){const x=k*W/4,w=W/4;g.fillStyle='rgba(12,11,11,.85)';g.fillRect(x-w*.075,0,w*.15,H);if(!k)g.fillRect(W-w*.075,0,w*.075,H);   // 꽃잎 사이 씰(어둡게)
      g.fillStyle='rgba(150,142,132,.5)';g.fillRect(x+w*.075,0,2,H);g.fillRect(x+w*.925-2,0,2,H);   // 닳은 모서리
      g.strokeStyle='rgba(15,14,14,.7)';g.lineWidth=2;for(const y of[.09,.5,.78]){g.beginPath();g.moveTo(x+w*.08,H*y);g.lineTo(x+w*.92,H*y);g.stroke();}
      for(const y of[.045,.13,.46,.54])for(let b=0;b<6;b++){g.fillStyle='rgba(12,12,12,.8)';g.beginPath();g.arc(x+w*(.16+b*.136),H*y,3.2,0,7);g.fill();g.fillStyle='rgba(170,165,158,.5)';g.fillRect(x+w*(.16+b*.136)-1,H*y-2,2,1.5);}}});
  const tI=px(1024,512,(g,W,H)=>{const q=g.createLinearGradient(0,0,0,H);[[0,'#3d3833'],[.25,'#6f665b'],[.55,'#7a7064'],[.82,'#544c44'],[1,'#25211e']].forEach(([a,c])=>q.addColorStop(a,c));g.fillStyle=q;g.fillRect(0,0,W,H);streak(g,W,H,1400,['#1a1714','#a3978a','#2c2723','#8b7a68'],.22);
    for(let k=0;k<4;k++){const x=k*W/4,w=W/4;g.fillStyle='rgba(14,12,11,.75)';g.fillRect(x-w*.09,0,w*.18,H);if(!k)g.fillRect(W-w*.09,0,w*.09,H);g.fillStyle='rgba(20,17,15,.5)';for(const y of[.2,.42,.64])g.fillRect(x+w*.1,H*y,w*.8,3);}});
  const tL=px(512,256,(g,W,H)=>{g.fillStyle='#3b352f';g.fillRect(0,0,W,H);streak(g,W,H,300,['#17130f','#6a5e50'],.3);g.fillStyle='rgba(6,5,4,.9)';for(let y=6;y<H;y+=16)for(let x=(y/16%2|0)*8+4;x<W;x+=16){g.beginPath();g.arc(x,y,2.4,0,7);g.fill();}});   // 라이너 냉각 구멍
  const mk=(map,rg,mt,env)=>new THREE.MeshStandardMaterial({map,roughness:rg,metalness:mt,envMapIntensity:env,side:THREE.DoubleSide});
  const mO=mk(tO,.46,.55,.75),mI=mk(tI,.8,.1,.35),mL=mk(tL,.85,.15,.2),mD=new THREE.MeshStandardMaterial({color:0x1f1b18,roughness:.8,metalness:.25,envMapIntensity:.25,side:THREE.DoubleSide}),mR=new THREE.MeshStandardMaterial({color:0x2a2b2d,roughness:.5,metalness:.5,envMapIntensity:.6,side:THREE.DoubleSide});
  const gO=surf(NP*16,12,(u,v)=>[rOut(u,v),Z0+(tip(u)-Z0)*v],3),gI=surf(NP*12,8,(u,v)=>[rIn(u,v),ZT+(tip(u)-ZT)*v],3),gE=surf(NP*16,1,(u,v)=>[v?rIn(u,1):rOut(u,1),tip(u)],3);
  const gC=surf(NP*4,3,(u,v)=>[.625-.163*Math.pow(v,1.15)-.006*ss(.76,.9,pet(u)),-7.1+(ZT+7.1)*v],3),gL=surf(48,26,(u,v)=>[.628+.007*Math.sin(v*26*PI/2),-6.0-1.12*v],6);
  // 앞쪽 고정 링 + 작동 볼트, 화염 유지기(V자 홈), 터빈 뒤 원뿔 · 정지 날개
  const I4=new THREE.Matrix4(),ni=g=>{const q=g.index?g.toNonIndexed():g;q.deleteAttribute('uv');return q;},mg=L=>mrgGeo(L.map(ni),L.map(()=>I4)).geo,ring=[],deep=[];
  {const r=new THREE.LatheGeometry([[.672,-6.93],[.7,-6.96],[.706,-7.02],[.706,-7.13],[.694,-7.17],[.68,-7.18]].map(([r,z])=>new THREE.Vector2(r,z)),64);r.rotateX(PI/2);ring.push(r);
    for(let k=0;k<NP*2;k++){const b=new THREE.BoxGeometry(.035,.018,.07);b.translate(0,.711,-7.075);b.rotateZ((k+.5)*PI/NP);ring.push(b);}}
  for(const [r,z] of[[.47,-6.62],[.29,-6.55]]){const t=new THREE.LatheGeometry([[r-.035,z-.07],[r,z],[r+.035,z-.07]].map(([a,b])=>new THREE.Vector2(a,b)),40);t.rotateX(PI/2);deep.push(t);}
  for(let k=0;k<16;k++){const b=new THREE.BoxGeometry(.022,.42,.07);b.translate(0,.4,-6.5);b.rotateZ(k*PI/8);deep.push(b);}
  for(let k=0;k<36;k++){const b=new THREE.BoxGeometry(.012,.4,.12);b.rotateY(.5);b.translate(0,.42,-6.12);b.rotateZ(k*PI/18);deep.push(b);}
  {const c=new THREE.CylinderGeometry(.23,.05,.5,28,1);c.rotateX(PI/2);c.translate(0,0,-6.3);deep.push(c);const d=new THREE.CircleGeometry(.64,36);d.rotateY(PI);d.translate(0,0,-6.02);deep.push(d);}
  const gR=mg(ring),gD=mg(deep);
  for(const sd of[-1,1]){const N=new THREE.Group();N.name='f110_'+(sd<0?'r':'l');N.position.set(sd*.71,2.115,0);AF.add(N);
    for(const [g,m] of[[gO,mO],[gE,mR],[gI,mI],[gC,mI],[gL,mL],[gR,mR],[gD,mD]]){const q=new THREE.Mesh(g,m);q.castShadow=g===gO;q.receiveShadow=true;N.add(q);}}}
// 날개 파일런 양옆 LAU-128 레일 (좌우 · 안팎 완전 대칭). 미사일 중심은 이 레일 옆면에서 반지름만큼 떨어진 자리(AIM_C)
function f15Rails(AF){const R=F15RAIL,L=[],I4=new THREE.Matrix4(),zc=(R.z0+R.z1)/2,len=R.z0-R.z1;
  const bx=(w,h,d,x,y,z)=>{const b=new THREE.BoxGeometry(w,h,d);b.translate(x,y,z);L.push(b.toNonIndexed());};
  for(const sx of[-1,1])for(const sd of[-1,1]){const px=sx*R.x,xr=px+sd*(.045+R.arm+R.w/2);
    for(const z of[-.35,-1.55])bx(R.arm+.05,.075,.42,px+sd*(.045+R.arm/2),R.y,z);   // 어댑터 팔(ADU-552)
    bx(R.w,.12,len-.24,xr,R.y,zc);   // 레일 몸통
    {const c=new THREE.CylinderGeometry(.018,.07,.12,4,1);c.rotateY(PI/4);c.scale(R.w/.099,1,.12/.099);c.rotateX(PI/2);c.translate(xr,R.y,R.z0-.06);L.push(c.toNonIndexed());const e=new THREE.CylinderGeometry(.07,.03,.12,4,1);e.rotateY(PI/4);e.scale(R.w/.099,1,.12/.099);e.rotateX(PI/2);e.translate(xr,R.y,R.z1+.06);L.push(e.toNonIndexed());}   // 앞뒤 뾰족한 끝
    for(const y of[-.03,.03])bx(.02,.014,len-.4,xr+sd*(R.w/2+.006),R.y+y,zc);   // 미사일이 걸리는 레일 홈 턱
    for(const z of[-.25,-1.0,-1.8])bx(.034,.04,.1,xr+sd*(R.w/2+.014),R.y,z);}   // 걸쇠(행어)
  L.forEach(g=>g.deleteAttribute('uv'));const m=new THREE.Mesh(mrgGeo(L,L.map(()=>I4)).geo,new THREE.MeshStandardMaterial({color:0x1e2428,roughness:.62,metalness:.15,envMapIntensity:.7}));m.name='lau128';m.castShadow=m.receiveShadow=true;AF.add(m);}
const AIM_C=(()=>{const R=F15RAIL,o=.045+R.arm+R.w+.022,C={};for(const [t,r,z] of[['aim9',.066,-.92],['aim120',.095,-.95]])for(const [k,sx,sd] of[['l1',1,1],['l2',1,-1],['r1',-1,1],['r2',-1,-1]])C[t+'-'+k]=[sx*R.x+sd*(o+r),R.y,z];return C;})();   // l1 · r2 = 바깥, l2 · r1 = 안쪽
function aimFix(top){top.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(top.matrixWorld).invert(),v=new THREE.Vector3(),m=new THREE.Matrix4();
  for(const n in AIM_C){const S=STORE[n]||top.getObjectByName(n);if(!S)continue;const b=new THREE.Box3();S.updateMatrixWorld(true);S.traverse(o=>{if(!o.isMesh)return;m.multiplyMatrices(inv,o.matrixWorld);const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++)b.expandByPoint(v.fromBufferAttribute(p,i).applyMatrix4(m));});
    if(b.isEmpty())continue;const c=b.getCenter(new THREE.Vector3()),T=AIM_C[n];S.position.x+=T[0]-c.x;S.position.y+=T[1]-c.y;S.position.z+=T[2]-c.z;}}
function onModel(gltf){
  const root=gltf.scene; jetRoot=root; scene.add(root); root.updateMatrixWorld(true);
  root.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; const m=o.material;
    if(m){ m.envMapIntensity=.8; if(/LiveryMetal/.test(m.name)){m.color.setScalar(.5);m.envMapIntensity=.8;}else if(/Livery/.test(m.name)){m.color.setScalar(1.0);m.envMapIntensity=1.15;}   // 2026-12-10: 사진 속 F-15K처럼 짙은 회색, 엔진 덮개(티타늄)는 더 어둡게   // F-15K 도장 텍스처가 너무 어두워 그늘진 면이 시커멓게 보였음 → 실제 건쉽 그레이 톤으로 밝힘
      if(m.map) m.map.anisotropy=renderer.capabilities.getMaxAnisotropy();
      if(m.transparent){ m.depthWrite=false; o.castShadow=false; glassUp(m,false); } m.needsUpdate=true; } } });
  const top=root.getObjectByName('F-15E')||root;try{f15kMod(top);}catch(e){console.warn(e);}try{aimFix(top);}catch(e){console.warn(e);}
  [...top.children].forEach(n=>{ if(n.name==='lod'){ lodTpl=n; n.visible=false; } else if(n.name!=='airframe'){ STORE[n.name]=n; n.visible=false; } });
  jetOK=true;maybeReady();
}
/* ---------- 기체 도장 디테일: 패널 라인 · 얼룩(그을음 · 오일 · 빛바램) · 부위별 거칠기 · 국적 마크 ----------
   F-15K(07호 기체 원본)를 뺀 모든 기체에 셰이더로 덧입힘. 장착 셰이더(equip)가 재질을 복제해도 userData.pt로 이어 붙음 */
const PAINT_HEAD=`varying vec3 vPO;varying vec3 vNO;uniform float uPS,uPL,uPG;float pGr=.5,pLn=0.,pT=.5;
float ph3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float pn3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(ph3(i),ph3(i+vec3(1,0,0)),f.x),mix(ph3(i+vec3(0,1,0)),ph3(i+vec3(1,1,0)),f.x),f.y),mix(mix(ph3(i+vec3(0,0,1)),ph3(i+vec3(1,0,1)),f.x),mix(ph3(i+vec3(0,1,1)),ph3(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
function paintSh(sh,cfg){sh.uniforms.uPS={value:cfg[0]};sh.uniforms.uPL={value:0};   // 2026-12-10: 패널 선 · 리벳 · 칸별 색 차이(격자 무늬) 끔 — 다시 켜려면 cfg[1]
sh.uniforms.uPG={value:cfg[2]};
  sh.vertexShader='varying vec3 vPO;varying vec3 vNO;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPO=transformed*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));vNO=normalize(objectNormal);');
  sh.fragmentShader=PAINT_HEAD+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  {vec3 P=vPO*uPS;pGr=pn3(P*.45)*.5+pn3(P*1.9+7.1)*.3+pn3(P*7.5+3.3)*.2;
   vec3 cl=vec3(1.25,1.05,1.7),q=abs(fract(P/cl)-.5),dd=(.5-q)*cl,fw=fwidth(P)+.0001,nn=abs(normalize(vNO));
   vec3 ln=(1.-smoothstep(vec3(.012),.012+fw*1.5,dd))*(1.-smoothstep(.55,.85,nn));float fade=1.-smoothstep(.04,.16,max(fw.x,max(fw.y,fw.z)));
   pLn=max(ln.x,max(ln.y,ln.z))*fade;
   vec3 rb=(1.-smoothstep(vec3(.004),.004+fw*1.2,abs(dd-.045)))*(1.-smoothstep(.55,.85,nn));float rv=max(rb.x,max(rb.y,rb.z))*smoothstep(.32,.12,length(fract(P*13.)-.5))*fade;
   vec3 ce=floor(P/cl);pT=mix(.5,fract(sin(dot(ce,vec3(12.9898,78.233,37.719)))*43758.5453),uPL);
   float streak=pn3(vec3(P.x*2.2,P.y*2.2,P.z*.18))*smoothstep(.3,-.6,vNO.y);
   diffuseColor.rgb*=(1.-uPL*.32*pLn)*mix(1.-uPG*.2,1.+uPG*.05,pGr)*(1.-uPG*.12*streak);
   diffuseColor.rgb*=(1.-uPL*.16*rv)*(1.+(pT-.5)*.09*uPG)*mix(.94,1.03,smoothstep(-.5,.6,vNO.y));}`)
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*mix(.78,1.2,pGr)*mix(.88,1.14,pT)+pLn*.12,.04,1.);');}
function paintMat(m,cfg){if(!m||!m.isMeshStandardMaterial||m.userData.pt||m.transparent)return;const c=m.color;if(c.r+c.g+c.b<.1&&m.roughness<.15)return;   // 유리 · 캐노피 제외
  m.userData.pt=cfg;m.extensions=Object.assign(m.extensions||{},{derivatives:true});m.onBeforeCompile=sh=>paintSh(sh,cfg);m.customProgramCacheKey=()=>'paint';m.needsUpdate=true;}
const PAINT_CFG={f22:[1,1,.8],f35:[1,1,.9],f16:[1,1,1],b52:[.62,1,1.2],b1b:[.7,1,1],b2:[.55,.9,.8],c17:[.6,1,1],c130:[.65,1,1.2],kc330:[.6,1,.9],uh60:[1,1,1.2],ah64:[1,1,1],ch47:[.9,1,1.2]};
// 기종별 실제 도색: F-22 두 톤 회색(FS36170/36176) · C-17 회색(FS36173) 등 — 원본 모델이 너무 밝거나 반사가 강했던 곳 보정
function retint(n,root){root.traverse(o=>{if(!o.isMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(!m||m.userData.rt)return;m.userData.rt=1;const nm=m.name||'';
  if(n==='f22'){if(/^ac3dmat1(2|3)?(\.|$)/.test(nm)){m.color.set(/13/.test(nm)?0x6f777e:0x7f878e);m.metalness=.28;m.roughness=.46;}
    else if(/Gear/.test(nm)){m.color.set(0xd2d4d2);m.roughness=.45;m.metalness=.25;}else if(/Nozzle/.test(nm)){m.color.set(0x4a463f);m.roughness=.42;m.metalness=.75;}else if(/Inner_Side/.test(nm)){m.color.set(0x8e949a);m.roughness=.6;m.metalness=.15;}
    if(/Gear|Nozzle|Inner_Side/.test(nm)){m.transparent=false;m.opacity=1;m.depthWrite=true;}}   // 2026-12-09: 원본 모델에서 반투명(55%)으로 들어와 착륙장치 · 노즐이 비쳐 보였음
  else if(n==='c17'&&m.map){m.color.set(0xa7adb3);m.roughness=.62;m.metalness=.18;}
  else if(n==='f16'&&m.map){m.color.setRGB(.7,.73,.76);m.roughness=.55;m.metalness=.22;}   // F-16: 실제 두 톤 회색(FS36270 · 36375) — 원본 텍스처가 하얗게 떠 보였음
  else if(n==='f35'){if(/ac3dmat6/.test(nm)){m.emissive.set(0x22ff44);}else if(/ac3dmat3/.test(nm)){m.emissive.set(0xff2a1a);}else if(m.map){m.roughness=.62;m.metalness=.22;}}
  else if((n==='b2'||n==='b1b')&&m.map){m.roughness=.6;m.metalness=.2;}
  else if(n==='b52'&&m.map){m.roughness=.66;m.metalness=.22;}
  if(m.map)m.envMapIntensity=.7;if(m.transparent)glassUp(m,n==="f22"||n==="f35");});});}
// 캐노피 유리: 하늘이 비치는 강한 반사 + 살짝 짙은 색. F-22 · F-35는 실제처럼 금빛(레이더 반사 줄이는 금속 코팅) 틴트
function glassUp(m,gold){const c=m.color;if(!(c.r+c.g+c.b<.35&&m.roughness<.12))return;m.color.set(gold?0x150f04:0x0b1216);m.roughness=.03;m.metalness=gold?.45:.25;m.envMapIntensity=gold?2.2:2.2;m.opacity=Math.max(m.opacity,gold?.82:.5);m.needsUpdate=true;}
// 국적 마크: 가상 휘장(원형) — 저시인성(low)은 회색
const INS={};
function insTex(k){if(INS[k])return INS[k];const low=/low/.test(k);   // 2026-12-22: 모든 기체 공통 가상 휘장 — 원 · 흰 테 · 8각 별
  const t=canvasTex(256,256,(q,w,h)=>{q.clearRect(0,0,w,h);const cx=w/2,cy=h/2,R=w*.48;
    q.fillStyle=low?'rgba(64,68,72,.85)':'#1f3a5c';q.beginPath();q.arc(cx,cy,R,0,PI*2);q.fill();q.fillStyle=low?'rgba(150,154,158,.85)':'#e9eef2';q.beginPath();q.arc(cx,cy,R*.8,0,PI*2);q.fill();
    q.fillStyle=low?'rgba(70,74,78,.9)':'#1f3a5c';q.beginPath();q.arc(cx,cy,R*.66,0,PI*2);q.fill();
    const r=R*.56;q.fillStyle=low?'rgba(160,164,168,.9)':'#e0b545';q.beginPath();for(let i=0;i<16;i++){const a=-PI/2+i*PI/8,rr=i%2?r*.4:r*(i%4?.68:1);q.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);}q.closePath();q.fill();});
  return INS[k]=new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,roughness:.62,metalness:.1});}
// 기종별 기본 마크(모든 같은 기종에 공통): 미군기(F-22 · 폭격기 · 수송기)는 미 공군 성조 휘장, F-16(남쪽 쌍둥이 격납고 = 한국 공군)은 태극 원형.
// F-35는 소속이 섞여 있어(동쪽 차양 = 미군, 남쪽 엄체호 · 남쪽 알러트 = 한국 공군) 기체마다 따로 붙임(insPut)
const INS_OF={f22:'uslow',b52:'uslow',b1b:'uslow',b2:'uslow',c17:'uslow',f16:'rok',c130:'uslow'};
const INS_CAP={f22:.62,f35:.6,f16:.62,b52:1.25,b1b:1.05,b2:1.1,c17:1.3,c130:1.1};   // 마크 세로 크기 상한(m) — 예전보다 훨씬 작게
const INSP={};   // 기종별 마크 자리(기체 기준 좌표): 한 번 계산해 두고 기체마다 붙일 때 씀
function insPut(node,n,k){const L=INSP[n];if(!L||!k)return;for(const q of L){const mesh=new THREE.Mesh(new THREE.PlaneGeometry(q.h,q.h),insTex(k));
    mesh.position.copy(q.p);mesh.quaternion.copy(q.q);mesh.userData.ins=1;mesh.castShadow=false;mesh.receiveShadow=true;node.add(mesh);}}
function addInsignia(n,node){if(!INS_OF[n]&&n!=='f35')return;node.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(node.matrixWorld).invert(),bb=new THREE.Box3(),tb=new THREE.Box3(),m4=new THREE.Matrix4();
  node.traverse(o=>{if(o.isMesh&&o.visible!==false){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();tb.copy(o.geometry.boundingBox).applyMatrix4(m4.multiplyMatrices(inv,o.matrixWorld));bb.union(tb);}});
  if(bb.isEmpty())return;const hw=Math.max(-bb.min.x,bb.max.x),L=bb.max.z-bb.min.z,rc=new THREE.Raycaster(),W=v=>node.localToWorld(v.clone());
  const hitAt=(x,z)=>{const o=W(new THREE.Vector3(x,bb.max.y+2,z)),d=W(new THREE.Vector3(x,bb.min.y-2,z)).sub(o);const len=d.length();rc.set(o,d.normalize());rc.far=len;const h=rc.intersectObject(node,true).find(h=>!h.object.material.transparent&&h.object.userData.ins!==1);return h||null;};
  const sides=[1,-1],PL=INSP[n]=[];
  for(const s of sides){const x=s*hw*(n==='b2'?.42:.56);let run=[],best=[];for(let i=0;i<=80;i++){const z=bb.min.z+L*i/80,h=hitAt(x,z);if(h){run.push(z);if(run.length>best.length)best=run.slice();}else run=[];}
    if(best.length<2)continue;const cz=(best[0]+best[best.length-1])/2,ch=best[best.length-1]-best[0],h=hitAt(x,cz);if(!h)continue;
    const p=node.worldToLocal(h.point.clone()),nrm=h.face.normal.clone().transformDirection(h.object.matrixWorld).transformDirection(inv);if(nrm.y<0)nrm.negate();
    const sz=Math.min(ch*.62,hw*.36,INS_CAP[n]||.8);
    const fw=new THREE.Vector3(0,0,1).addScaledVector(nrm,-nrm.z).normalize(),xa=new THREE.Vector3().crossVectors(fw,nrm),qq=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(xa,fw,nrm));
    PL.push({p:p.clone().addScaledVector(nrm,.03),q:qq,h:sz,s});}
  if(INS_OF[n])insPut(node,n,INS_OF[n]);}
function paintUp(n,node,ins=true){if(!node)return;retint(n,node);const cfg=PAINT_CFG[n]||[1,1,1];node.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>paintMat(m,cfg));});if(ins)try{addInsignia(n,node);}catch(e){console.warn(e);}}
function onFleet(gltf){fleetRoot=gltf.scene.getObjectByName('root')||gltf.scene;fleetRoot.traverse(o=>{if(o.isMesh){const m=o.material;if(m){m.envMapIntensity=.8;if(m.map)m.map.anisotropy=renderer.capabilities.getMaxAnisotropy();if(m.transparent)m.depthWrite=false;}}});
  ['mk82','mk84','gbu31'].forEach(n=>{const o=fleetRoot.getObjectByName(n);if(o)STORE['@'+n]=o;});
  for(const [n,j] of[['mk84',false],['gbu31',true]]){const g=mk84Mesh(j);g.visible=false;scene.add(g);STORE['@'+n]=g;}
  for(const n of['f22','f35','f16','b52','b1b','b2','c17'])paintUp(n,fleetRoot.getObjectByName(n));for(const n of['f22_dc','f22_do','f35_dc','f35_do','c17_bay','c17_cdoor','c17_ramp','c17_ramp2'])paintUp(n.split('_')[0],fleetRoot.getObjectByName(n),false);
  {const p=fleetRoot.getObjectByName('f35_1');if(p)p.visible=false;}   // F-35: 날개 밑 외부 파일런(f35_1) 제거 — 무장은 내부 무장창만
  fleetOK=true;maybeReady();}
// Mk-84 2,000lb 일반폭탄(실탄: 올리브 드랍 + 노란 띠) · GBU-31 JDAM(같은 탄체 + 회색 꼬리 키트 · 스트레이크)
function mk84Mesh(jdam){const G=new THREE.Group(),R=.229,od=M(0x4c5636,.62,.12),yb=M(0xd9b21c,.55,.1),kit=M(0x6c706a,.6,.3),fz=M(0x6d6a60,.5,.5),lug=M(0x3a3c3a,.5,.6);
  const pr=[[0,1.64],[.045,1.62],[.08,1.56],[.13,1.42],[.175,1.22],[.207,1.0],[.224,.78],[R,.55],[R,-.75],[.222,-1.0],[.2,-1.28],[.17,-1.5],[.15,-1.64]];
  const lat=new THREE.LatheGeometry(pr.map(([r,z])=>new THREE.Vector2(r,z)),32);lat.rotateX(PI/2);const b=new THREE.Mesh(lat,od);G.add(b);
  const band=(z,w)=>{let r=0;for(let i=1;i<pr.length;i++){const [r0,z0]=pr[i-1],[r1,z1]=pr[i];if(z<=z0&&z>=z1){r=r0+(r1-r0)*(z0-z)/(z0-z1);break;}}const c=new THREE.Mesh(new THREE.CylinderGeometry(r+.004,r+.004,w,32,1,true),yb);c.rotation.x=PI/2;c.position.z=z;G.add(c);};
  if(jdam){od.color.setHex(0x2c2f1a);band(.95,.11);}else{band(1.05,.06);band(.92,.06);band(-1.2,.06);}
  const f=new THREE.Mesh(new THREE.CylinderGeometry(.025,.05,.08,16),fz);f.rotation.x=PI/2;f.position.z=1.66;G.add(f);
  for(const z of[.38,-.38]){const l=box(.05,.06,.11,lug,0,R+(jdam?.05:.03),z,G);}
  if(!jdam)box(.32,.012,.18,lug,0,R+.004,0,G);
  if(jdam){   // 2026-12-10 GBU-31 JDAM (실물 사진): 올리브 탄체 + 노란 띠 하나 · 가운데 회색 스트레이크 키트(윗덮개 · 고정 밴드 2개 · 아래 옆 날개판 · 창) · 밝은 회색 꼬리 키트 + X자 꼬리날개 4장
    const kG=M(0x3b3f43,.55,.35),kL=M(0x63686c,.5,.35),kD=M(0x0e1012,.6,.3),z0=.34,z1=-1.06,L=z0-z1,zc=(z0+z1)/2;
    const sd=new THREE.CylinderGeometry(R+.022,R+.022,L,28,1,true,PI-1.15,2.3);sd.rotateX(PI/2);const sm=new THREE.Mesh(sd,M(0x3b3f43,.55,.35,{side:THREE.DoubleSide}));sm.position.z=zc;G.add(sm);
    box(.2,.03,L-.1,kG,0,R+.03,zc,G);
    for(const z of[z0-.05,z1+.05]){const c=new THREE.Mesh(new THREE.CylinderGeometry(R+.03,R+.03,.07,28,1,true),kL);c.rotation.x=PI/2;c.position.z=z;G.add(c);}
    for(const s of[-1,1]){const a=s>0?-.5:PI+.5,h=new THREE.Group();h.rotation.z=a;G.add(h);box(.19,.016,L-.18,kL,R+.1,0,zc-.04,h);box(.05,.05,L-.2,kG,R+.02,0,zc-.04,h);
      const tp=box(.12,.016,.22,kL,R+.08,0,z1-.05,h);tp.rotation.y=s>0?.35:-.35;
      for(const z of[zc+.2,zc-.25]){const w=new THREE.Group();w.rotation.z=s>0?.62:PI-.62;G.add(w);box(.012,.11,.26,kD,R+.024,0,z,w);}}
    const tk=new THREE.LatheGeometry([[.205,-1.3],[.2,-1.45],[.185,-1.62],[.165,-1.82],[.14,-2.02],[.11,-2.17],[.07,-2.25],[0,-2.27]].map(([r,z])=>new THREE.Vector2(r,z)),28);tk.rotateX(PI/2);G.add(new THREE.Mesh(tk,kL));
    const ring=new THREE.Mesh(new THREE.CylinderGeometry(.212,.212,.05,28,1,true),kG);ring.rotation.x=PI/2;ring.position.z=-1.31;G.add(ring);
    const fs=new THREE.Shape([new THREE.Vector2(.12,-1.86),new THREE.Vector2(.31,-2.03),new THREE.Vector2(.31,-2.19),new THREE.Vector2(.1,-2.22)]);const fg=new THREE.ExtrudeGeometry(fs,{depth:.014,bevelEnabled:false});fg.translate(0,0,-.007);fg.rotateX(PI/2);
    for(let i=0;i<4;i++){const h=new THREE.Group();h.rotation.z=PI/4+i*PI/2;h.add(new THREE.Mesh(fg,kL));box(.05,.03,.26,kG,.15,0,-1.98,h);G.add(h);}
  }
  else{const cn=new THREE.LatheGeometry([[.15,-1.62],[.16,-1.7],[.11,-2.1],[.07,-2.2]].map(([r,z])=>new THREE.Vector2(r,z)),24);cn.rotateX(PI/2);G.add(new THREE.Mesh(cn,od));
    for(let i=0;i<4;i++){const h=new THREE.Group();h.rotation.z=PI/4+i*PI/2;const q=box(.012,.34,.52,od,0,.27,-1.92,h);G.add(h);}}
  G.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});return G;}
