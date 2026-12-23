// ---- 위쪽 버튼 (왼쪽 위 작전 · 오른쪽 위 레이더) + 큰 레이더 화면
const BR={range:50000,t:0};
function radarOpen(){return !$('bigrad').hidden;}
function toggleRadar(on=!radarOpen()){if(on===radarOpen())return;$('bigrad').hidden=!on;$('bRad').classList.toggle('on',on);
  if(on){$('cmd').hidden=true;$('sit').hidden=true;$('acp').hidden=true;$('bOps').classList.remove('on');$('bSit').classList.remove('on');uiMode(true);brLoop();}else uiMode(panOpen());tone(900,900,.04,'square',.03);}
function brLoop(){if(!radarOpen())return;const now=performance.now();if(now-BR.t>60){BR.t=now;drawBigRadar(now,$('radar2'),BR.range);}requestAnimationFrame(brLoop);}
$('brRng').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.t){const k=b.dataset.t;RDR.opt[k]=!RDR.opt[k];b.classList.toggle('on',RDR.opt[k]);return;}const r=+b.dataset.r;if(!r){toggleRadar(false);return;}BR.range=r;for(const x of $('brRng').children)if(x.dataset.r)x.classList.toggle('on',x===b);});
for(const [id,fn] of[['bSet',()=>{if(radarOpen())toggleRadar(false);toggleSet();}],['bOps',()=>{if(radarOpen())toggleRadar(false);toggleSet(false);toggleCmd();}],['bSit',()=>{if(radarOpen())toggleRadar(false);toggleSet(false);toggleSit();}],['bMap',()=>{toggleRadar(false);toggleSet(false);if(!$('cmd').hidden)toggleCmd();if(!$('sit').hidden)toggleSit();if(!boarded)openMap(true);}],['bRad',()=>{toggleSet(false);toggleRadar();}],
  ['mapX',()=>openMap(false)],['mapTh',()=>mapView(true)],['mapHome',()=>mapView(false)],['mapGate',()=>travelTo(['정문 검문소',GATE.x,GATE.z-14,PI])]]){const el=$(id);
  el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();fn();});el.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();fn();},{passive:false});}
// 화면 드래그: 시선 회전 / 지도에서는 이동, 두 손가락 벌리기로 확대
const LOOK={};let pinch=0;
renderer.domElement.addEventListener('touchstart',e=>{e.preventDefault();for(const t of e.changedTouches)LOOK[t.identifier]=[t.clientX,t.clientY];
  const ids=Object.keys(LOOK);if(ids.length===2){const [a,b]=ids.map(i=>LOOK[i]);pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);}},{passive:false});
renderer.domElement.addEventListener('touchmove',e=>{e.preventDefault();if(!st.playing)return;const ids=Object.keys(LOOK);
  if(ids.length>=2){for(const t of e.changedTouches)if(LOOK[t.identifier])LOOK[t.identifier]=[t.clientX,t.clientY];const [a,b]=ids.slice(0,2).map(i=>LOOK[i]);const d=Math.hypot(a[0]-b[0],a[1]-b[1]);
    if(pinch>0){if(mapOpen)MV.h=Math.max(30,Math.min(MAPMAX,MV.h*pinch/d));else setZoom(ZOOM*d/pinch);}pinch=d;return;}
  for(const t of e.changedTouches){const L=LOOK[t.identifier];if(!L)continue;const mx=t.clientX-L[0],my=t.clientY-L[1];LOOK[t.identifier]=[t.clientX,t.clientY];
    if(mapOpen){const k=2*MV.h/innerHeight;MV.cx-=mx*k;MV.cz-=my*k;}
    else{yaw-=mx*.0048/ZOOM;pitch=Math.max(-1.45,Math.min(1.35,pitch-my*.0048/ZOOM));}}},{passive:false});
const lookEnd=e=>{for(const t of e.changedTouches)delete LOOK[t.identifier];pinch=0;};
renderer.domElement.addEventListener('touchend',lookEnd);renderer.domElement.addEventListener('touchcancel',lookEnd);
document.addEventListener('gesturestart',e=>e.preventDefault());
$('trList').addEventListener('click',e=>{const li=e.target.closest('li');if(li&&mapOpen)travelTo(TRAVEL[+li.value-1]);});

/* ---------- 루프 ---------- */
// 안쪽은 아치 벽, 문 구간은 열린 폭만큼, 바깥은 계류장 안에서만 이동
/* 탑승 */
let boarded=null,engineOn=null;
function board(it){if(st.held)return toast('무장을 내려놓고 탑승하세요 (Q)');
  boarded={it,save:{x:pos.x,z:pos.z,yaw,pitch,crouch}};yaw=it.g.rotation.y+PI;pitch=-.06;crouch=false;tone(500,700,.15,'triangle');toast(`${ANAME[it.type]} 조종석에 탑승했습니다`);}
function unboard(){if(!boarded)return;if(engineOn)toggleEngine();const s=boarded.save;pos.set(s.x,1.7,s.z);yaw=s.yaw;pitch=s.pitch;crouch=s.crouch;boarded=null;toast('기체에서 내렸습니다');}
function toggleEngine(){if(!ac)return;
  if(engineOn){engStop(engineOn);engineOn=null;toast('엔진 정지 · 스풀 다운');return;}
  engineOn=engStart();toast('JFS 시동 — 시동기 회전 중');}
/* 지도 (위에서 본 기지) */
let mapOpen=false;const MV={cx:-150,cz:120,h:560,tl:0};
const mapCam=new THREE.OrthographicCamera(-1,1,1,-1,10,14000);
function openMap(v){mapOpen=v;$('map').hidden=!v;$('hud').hidden=v;
  if(v){MV.tl=0;MV.cx=pos.x;MV.cz=pos.z;MV.h=Math.max(MV.h,260);try{document.exitPointerLock();}catch(e){}}else if(!freeCur)lock();}
let trBuf='',trTimer=0;function goBuf(){clearTimeout(trTimer);const d=TRAVEL[+trBuf-1];trBuf='';$('trBuf').textContent='';if(d)travelTo(d);}
function travelTo(d){if(d[4]==='tower'){openMap(false);setTower(true);return;}if(towerMode)setTower(false);pos.set(d[1],1.7,d[2]);floorY=gFloor(d[1],d[2]);yaw=d[3];pitch=-.04;crouch=false;openMap(false);toast(d[0]);}
renderer.domElement.addEventListener('wheel',e=>{if(!mapOpen){if(st.playing){e.preventDefault();setZoom(ZOOM*(1-e.deltaY*.0015));}return;}e.preventDefault();MV.h=Math.max(30,Math.min(MAPMAX,MV.h*(1+e.deltaY*.0012)));},{passive:false});
let mapPts=null;const getPts=()=>mapPts||(mapPts=[...MAP_LABELS.map(([n,x,z])=>({n,x,z,go:null})),...TRAVEL.map((d,i)=>({n:`${i+1} · ${d[0]}`,x:d[1],z:d[2],go:d}))]);
function drawMapLabels(){const W=innerWidth,H=innerHeight,v=new THREE.Vector3();
  const far=MV.h>2500;   // 전역 지도(멀리 본 모습): 기지 안 이름표는 숨기고 적 기지 · 날아가는 편대만
  $('mapLabels').innerHTML=(far?[]:getPts()).map((p,i)=>{v.set(p.x,0,p.z).project(mapCam);if(Math.abs(v.x)>1.05||Math.abs(v.y)>1.05)return '';
    return `<div class="lb${p.go?' go':''}" data-i="${i}" style="left:${(v.x+1)/2*W}px;top:${(1-v.y)/2*H}px">${p.n}</div>`;}).join('')+campLabels(v,W,H,far)+liveLabels().filter(p=>!far||p.c==='ac').map(p=>{v.set(p.x,0,p.z).project(mapCam);if(Math.abs(v.x)>1.05||Math.abs(v.y)>1.05)return '';return `<div class="lb ${p.c}" style="left:${(v.x+1)/2*W}px;top:${(1-v.y)/2*H-16}px">${p.n}</div>`;}).join('');
  v.set(pos.x,0,pos.z).project(mapCam);const me=$('mapMe');me.style.left=`${(v.x+1)/2*W-8}px`;me.style.top=`${(1-v.y)/2*H-11}px`;
  me.style.transform=`rotate(${Math.atan2(-Math.sin(yaw),Math.cos(yaw))}rad)`;}
$('mapLabels').addEventListener('pointerdown',e=>{if(e.button)return;const en=e.target.closest('.lb.en');if(en){campFocus(+en.dataset.e);return;}const b=e.target.closest('.lb.go');if(b)travelTo(getPts()[+b.dataset.i].go);});
$('mapClose').onclick=()=>openMap(false);
// 지도 바로 가기 (사령관 지정): 단지 · 구역마다 하나씩만
const hasFront=(no,d)=>{const [,,x,z,hd]=HAS_DEF.find(h=>h[0]===no);return [x+Math.sin(hd)*(FZ+FT+d),z+Math.cos(hd)*(FZ+FT+d),hd];};
const TRAVEL=[["엄체호 07 (내 F-15K)",15,-8+DZ07,.49+PI/2],['비행단 본부 정문 · 광장',HQ.x+8.2,HQ.z+26,0],['제102전투비행대대 본부',-68,30,0],['관제탑 관제석 (직접 관제)',TWR.x,TWR.z,PI,'tower'],['알러트(비상대기) 단지',ACX+30,ACZ+30,PI/4],
  ['제1 엄체호 단지 (01~11 · 28)',...hasFront('06',22)],['제2 엄체호 단지 (12~19)',...hasFront('16',22)],['제3 엄체호 단지 (20~27, 서쪽)',-1200,120,0],
  ['F-22 격납고',-393.5,70,PI],['F-35 차양 A',178,84,PI],['F-35 차양 B',390,84,PI],['정비고',514,15,0],['소방대 · 공병대대',1238,112,0],
  ["유류 트럭 주차장",1025,62,0],["제251수송비행대대 본부",922,-6,0],['패트리어트 방공 포대 (PAC-3 8기)',1252,58,0],
  ['라스트 찬스 — 13L 서쪽 끝',-1180,150,PI*.85],['라스트 찬스 — 31R 동쪽 끝',1180,150,-PI*.85],['라스트 찬스 — 13R 서쪽 끝',-1180,495,PI*.15],['라스트 찬스 — 31L 동쪽 끝',1180,495,-PI*.15],
  ['활주로 13L 시단',-1360,RWZ,-PI/2],['활주로 13R 시단',-1360,RWZ2,-PI/2],
  ['정문 검문소',GATE.x,GATE.z-14,PI],['B-2 격납고 단지 (3~4호)',44,572,PI],['폭격기 대대 주기장 (B-52 · B-1B)',-680,600,0],['B-2 격납고 단지 (1~2호)',-178,572,PI],['남쪽 알러트 (F-22 · F-35)',-1400,650,PI*.75],['헬기 대대 (UH-60 · AH-64 · CH-47)',230+HO,600,PI],
  ['쌍둥이 격납고 단지 1 (S01~S14)',306,690,PI],['쌍둥이 격납고 단지 2 (S15~S28)',498,699,PI],['F-35 엄체호 단지 1 (1~8호)',674.7,686,0],['F-35 엄체호 단지 2 (9~16호)',787.5,686,0],];
const MAP_LABELS=[["엄체호 07",0,-8+DZ07],['정문 검문소',GATE.x,GATE.z+20],['비행단 본부',HQ.x,HQ.z],['남쪽 알러트 대기실',-1438,680],...HAS_DEF.map(([no,lp,x,z])=>[`HAS ${no}`,x,z]),['제1 엄체호 단지',-390,-300],['제2 엄체호 단지',180,-300],
  ['알러트 단지',ACX,ACZ],['제103전투비행대대',-1352,58],...WHAS.map(S=>[`HAS ${S.no}`,S.x,S.z]),['제102전투비행대대',-68,22],["유류 트럭",1025,26],['F-35 차양 A',178,100],['F-35 차양 B',390,100],["F-22 격납고",-394,100],['패트리어트 포대',1240,-8],['활주로 13R/31L',0,RWZ2-32],['활주로 13L/31R',0,RWZ-32],['평행 유도로',-700,NTWZ],
  ['폭격기 대대',-680,BZ-50],['B-52',-820,BZ],['B-52',-920,BZ],['B-52',-1010,BZ],['B-52',-1100,BZ],['종합정비동',-1212,724],['남쪽 알러트 F-22',-1480,612],['남쪽 알러트 F-35',-1330,690],["B-52",-725,BZ],["B-52",-637,BZ],["B-1B",-555,BZ],["B-1B",-480,BZ],["B-1B",-405,BZ],["B-1B",-330,BZ],...B2X.map((x,i)=>[`B-2 격납고 ${i+1}`,x,BZ]),['헬기 대대',230+HO,640],['남쪽 비행대대 본부',378,601],['남쪽 격납고 정비동',586,607],...FDOME.map(S=>[`F-35 ${S.no}`,S.x,S.z]),...TWINS.map((T,i)=>[`S${String(i*2+1).padStart(2,'0')}·${String(i*2+2).padStart(2,'0')}`,T.cx,T.cz]),['제110전투비행대대',146,22],['제154전투공격비행대 분견대',-839,56],['제38항공정비대대',-697,56],['제111전투비행대대',-397,28],...Object.values(LCZONES).map(Z=>['라스트 찬스',...Z.P(-1243,192)]),["수송대대",922,-28],["방공포병대대",1121,26],['대대 본부 · 생활관',-700,BNZ],["C-17 계류장",860,84],['관제탑',TWR.x,TWR.z],['소방대 · 공병대대',1238,82],["정비고",514,-34],["유류 저장소",1025,-51],['유도로',-600,150]];
// 3인칭 시점: 내 모습(사령관)을 뒤에서 비춤. 벽에 막히면 카메라가 앞으로 당겨짐
let TP=false;const AV={g:new THREE.Object3D(),v:0,x:0,z:0,P:null};
function tpTick(dt){const on=TP&&!boarded&&!towerMode;if(on&&!AV.P){AV.P=mkPerson(pos.x,pos.z,yaw+PI,{uni:pM.olive});AV.P.mode='idle';AV.x=pos.x;AV.z=pos.z;}const P=AV.P;if(!P)return;P.g.visible=on;if(!on){P.att=null;return;}
  const mv=Math.hypot(pos.x-AV.x,pos.z-AV.z)/Math.max(dt,1e-3);AV.x=pos.x;AV.z=pos.z;AV.v+=(Math.min(mv,8)-AV.v)*Math.min(1,dt*6);AV.g.position.set(pos.x,Math.max(0,pos.y-1.7),pos.z);AV.g.rotation.y=yaw+PI;AV.g.updateMatrixWorld(true);
  P.att=AV.v>.3?{v:AV,x:0,y:0,z:0}:null;P.g.position.copy(AV.g.position);P.g.rotation.y=yaw+PI;
  let d=.6;while(d<4.2&&!blocked(pos.x+Math.sin(yaw)*(d+.3),pos.z+Math.cos(yaw)*(d+.3)))d+=.3;const c=Math.cos(pitch);camera.position.set(pos.x+Math.sin(yaw)*d*c,Math.max(.3,pos.y+.35-Math.sin(pitch)*d),pos.z+Math.cos(yaw)*d*c);}
function blocked(x,z0){const wx=x,wz=z0;if(ROT07)[x,z0]=to07(x,z0);const z=z0;
  {const r=c17Blk(x,z);if(r!==null)return r;}
  if(ogMin(wx,wz)<headH())return true;
  for(const b of boxes)if(x>b[0]-.3&&x<b[1]+.3&&z>b[2]-.3&&z<b[3]+.3)return true;
  for(const b of extBoxes)if(x>b[0]-.3&&x<b[1]+.3&&z>b[2]-.3&&z<b[3]+.3)return true;
  if(!inBase(wx,wz))return true;
  if(alertBlocked(x,z))return true;
  for(const v of VEH){const p=v.g.position,c=Math.cos(v.hdg),sn=Math.sin(v.hdg),dx=x-p.x,dz=z-p.z;if(Math.abs(dx*c-dz*sn)<v.w/2+.3&&Math.abs(dx*sn+dz*c)<v.len/2+.3)return true;}
  for(const q of PPL){if(q===AV.P)continue;const p=q.g.position;if((x-p.x)**2+(z-p.z)**2<.3)return true;}
  for(const S of SHELTERS){const [lx,lz]=shL(S,x,z0),ax=Math.abs(lx);if(ax>28.4||lz<-HZ-2.2||lz>23.4)continue;const dd=S.own?door:S.d;
    if(lz>=FZ+FT-.3){if(lz<DZ+.9){{const lw=S.lw||LEAF;if(ax>lw*dd-.45&&ax<lw*dd+lw+.45)return true;}if(ax>27.2&&ax<28)return true;}continue;}
    if(lz>=FZ-.3){if(ax>HX-.45&&ax<OUTR+.4)return true;continue;}
    if(ax<HX-.45&&lz>-HZ+.45)return false;
    if(ax<OUTR+.4)return true;}
  return false;
}
const FINAL={uniforms:{tDiffuse:{value:null},exposure:{value:.8},time:{value:0},res:{value:new THREE.Vector2(1,1)}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D tDiffuse;uniform float exposure,time;uniform vec2 res;varying vec2 vUv;
  vec3 rrt(vec3 v){vec3 a=v*(v+0.0245786)-0.000090537;vec3 b=v*(0.983729*v+0.4329510)+0.238081;return a/b;}
  vec3 aces(vec3 c){const mat3 I=mat3(vec3(0.59719,0.07600,0.02840),vec3(0.35458,0.90834,0.13383),vec3(0.04823,0.01566,0.83777));
    const mat3 O=mat3(vec3(1.60475,-0.10208,-0.00327),vec3(-0.53108,1.10813,-0.07276),vec3(-0.07367,-0.00605,1.07602));
    c*=exposure/0.6;c=I*c;c=rrt(c);c=O*c;return clamp(c,0.,1.);}
  float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+time*7.13)*43758.5453);}
  void main(){vec3 c=aces(texture2D(tDiffuse,vUv).rgb);
    float l=dot(c,vec3(.2126,.7152,.0722));c=mix(c*vec3(.94,1.,1.06),c*vec3(1.04,1.,.95),smoothstep(.05,.6,l));
    c=pow(c,vec3(1./2.2));
    float d=distance(vUv,vec2(.5));c*=mix(1.,.8,smoothstep(.4,.9,d));
    c+=(rnd(vUv*res)-.5)*.022;
    gl_FragColor=vec4(c,1.);}`};
const CLAMPF={uniforms:{tDiffuse:{value:null}},vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform sampler2D tDiffuse;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);vec3 v=c.rgb;bvec3 n=notEqual(v,v);v=mix(v,vec3(0.),vec3(n));v=clamp(v,0.,3.);gl_FragColor=vec4(v,1.);}`};   // 빛번짐 전에 깨진 값(NaN)·너무 센 값 정리 → 아이패드에서 번짐이 색 얼룩으로 퍼지던 문제
const _shR=new THREE.Vector3(),_shV=new THREE.Vector3(),_shP=new THREE.Vector3();
function makeComposer(){try{
  if(!THREE.EffectComposer||!THREE.UnrealBloomPass||!THREE.ShaderPass)return null;
  const rt=new THREE.WebGLRenderTarget(innerWidth,innerHeight,{type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
  const c=new THREE.EffectComposer(renderer,rt);c.addPass(new THREE.RenderPass(scene,camera));c.addPass(new THREE.ShaderPass(CLAMPF));
  bloom=new THREE.UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.2,.18,1.25);c.addPass(bloom);   // 빛번짐: 약하고 좁게, 정말 밝은 불빛만 (예전엔 주석 뒤에 붙어 꺼져 있었음)
  finalPass=new THREE.ShaderPass(FINAL);c.addPass(finalPass);return c;}catch(e){console.warn(e);return null;}}
function setFX(v){FX=v;try{localStorage.setItem('f15gq',v?'high':'lite');}catch(e){}
  for(const [L,n] of[[sun,FX?4096:2048],[spot,FX?2048:1024]]){if(L.shadow.mapSize.x!==n){L.shadow.mapSize.set(n,n);if(L.shadow.map){L.shadow.map.dispose();L.shadow.map=null;}}}
  if(FX&&!composer)composer=makeComposer();if(!composer)FX=false;
  renderer.toneMapping=FX?THREE.NoToneMapping:THREE.ACESFilmicToneMapping;renderer.setPixelRatio(pxr());
  scene.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true);});
  if(st.heldMesh)st.heldMesh.traverse(o=>{if(o.material)o.material.needsUpdate=true;});
  resize();['gfx','gfx2'].forEach(i=>$(i).textContent=`그래픽: ${FX?'고품질':'가벼움 (발열↓)'}`);}
setFX(FX);
$('gfx').onclick=$('gfx2').onclick=()=>setFX(!FX);
$('tod').onclick=$('tod2').onclick=()=>{const seq=[null,'day','dawn','night'];TODLOCK=seq[(seq.indexOf(TODLOCK)+1)%4];try{localStorage.setItem('f15tod',TODLOCK||'');}catch(e){}
  todTick(0);todLbl();toast(TODLOCK?`시간을 ${TODNM[TODLOCK]}(으)로 고정했습니다 — 다시 누르면 다음 시간대 · 자동`:'시간이 다시 자동으로 흐릅니다');};
todLbl();
$('trList').innerHTML=TRAVEL.map((d,i)=>`<li value="${i+1}">${d[0]}</li>`).join('');
setTime(DAY);
scene.traverse(o=>{if(o.isMesh&&(o.material===vaultM||o.material===grassM||o.material===concM))o.castShadow=true;});
const clock=new THREE.Clock();let lastHud=0;
function loop(){
  requestAnimationFrame(loop);
  {const t=performance.now();if(t-lastFrame<(FX?12:28))return;lastFrame=t;}   // 가벼움 30fps · 고품질도 60fps까지만 (120Hz 아이패드 발열 · 배터리)
  const raw=clock.getDelta(),dt=Math.min(raw,.1),now=performance.now();
  updateDoor(Math.min(raw,.1),now);
  if(boarded&&boarded.it.J&&boarded.it.J.done&&!boarded.it.g.visible){unboard();toast('기체가 임무 공역으로 떠났습니다 — 기지로 돌아왔습니다');}
  if(st.playing&&boarded){
    camera.position.copy(boarded.it.g.localToWorld(boarded.it.eye.clone()));camera.rotation.set(pitch,yaw,0);
    cur=null;$('prompt').innerHTML=`${ANAME[boarded.it.type]} 조종석 · <kbd>R</kbd>엔진 ${engineOn?'정지':'시동'} · <kbd>E</kbd>내리기`;$('prompt').className='';$('cross').className='';$('ring').style.opacity=0;
    $('pose').textContent='';for(const g in GHOST)GHOST[g].visible=false;for(const g in GHOSTT)GHOSTT[g].visible=false;
  }else if(st.playing){
    runShow=false;let ix=(keys.KeyD?1:0)-(keys.KeyA?1:0),iz=(keys.KeyW?1:0)-(keys.KeyS?1:0),jm=1,jrun=false;
    if(JOY.on&&(JOY.x||JOY.y)){const m=Math.hypot(JOY.x,JOY.y);ix=JOY.x;iz=-JOY.y;jm=Math.min(1,m*1.25);jrun=m>.82;}
    if(mapOpen||towerMode)ix=iz=0;
    eyeH+=((crouch?.78:1.7)-eyeH)*Math.min(1,dt*10);floorY+=(gFloor(pos.x,pos.z)-floorY)*Math.min(1,dt*12);pos.y=eyeH+floorY;
    if(ix||iz){const l=Math.hypot(ix,iz);ix/=l;iz/=l;const running=!crouch&&(keys.ShiftLeft||keys.ShiftRight||jrun||RUN.on);runK+=((running?1:0)-runK)*Math.min(1,dt*5);const sp=(crouch?1.4:3+7.5*runK)*dt*(running?1:jm);runShow=running;
      const dx=(Math.cos(yaw)*ix-Math.sin(yaw)*iz)*sp,dz=(-Math.sin(yaw)*ix-Math.cos(yaw)*iz)*sp;
      if(!blocked(pos.x+dx,pos.z))pos.x+=dx;if(!blocked(pos.x,pos.z+dz))pos.z+=dz;bob+=sp*(running?1.9:2.4);const si=Math.floor(bob/PI);if(si!==lastStep){lastStep=si;step(running);}}else runK*=.8;
    camera.position.set(pos.x,pos.y+Math.sin(bob)*.03,pos.z);camera.rotation.set(pitch,yaw,0);tpTick(Math.min(raw,.1));if(towerMode)camera.position.set(TWR.x,32.8,TWR.z);if(window.__camov){const c=window.__camov;camera.position.set(...c.p);camera.lookAt(...c.t);}
    const t=findTarget();if(t!==curT){curT=t;prog=0;renderLoad();}
    cur=actionFor(t);
    $('prompt').innerHTML=cur?cur.txt:'';$('prompt').className=cur&&cur.bad?'bad':'';
    $('cross').className=cur&&cur.run?'act':'';
    if(cur&&cur.hold&&eDown){prog+=Math.min(raw,.2)/cur.hold;if(prog>=1){prog=0;eDown=false;cur.run();}}else prog=0;
    $('ringP').setAttribute('stroke-dashoffset',163.4*(1-prog));$('ring').style.opacity=prog>0?1:0;
    for(const g in GHOST)GHOST[g].visible=false;
    for(const g in GHOSTT)GHOSTT[g].visible=false;
    if(st.held&&t&&t.isSta&&!st.loaded[t.key]&&t.allow.includes(st.held)){const g=t.map?GHOST[t.map[st.held]]:GHOSTT[st.held];if(g){if(!t.map)g.position.copy(slotPos(t,st.held));g.visible=true;}ghostM.opacity=.22+Math.sin(now/180)*.1;}
    $('pose').textContent=crouch?'앉은 자세 · C로 일어서기':'';
    const s=1+Math.sin(now/220)*.3;STA.forEach(x=>x.dot.scale.setScalar(s));
    if(st.heldMesh)st.heldMesh.position.y=-.3+Math.sin(bob*.5)*.012;
    if(now-lastHud>250){lastHud=now;if(wetG)wetG.gain.setTargetAtTime(l07(pos.x,pos.z)[1]>DZ?.06:.32,ac.currentTime,.5);$('timer').textContent=`${dayF>.3?'☀':'🌙'} ${todStr()} · 경과 ${fmtT((st.doneAt||now)-st.t0)}`;
      const dw=doorWord();$('doorSt').textContent=`방폭문 ${dw}${door!==doorT?` ${Math.round(door*100)}%`:' · 문 양옆 노란 제어반에서 E'}`;$('doorSt').className=door!==doorT?'mv':'';}
  }else if(!st.started && !camLock){
    const a=now/9000;camera.position.set(Math.sin(a)*9,3.6,Math.cos(a)*14);camera.lookAt(0,2.0,0);
  }
  const inHQ=Math.abs(camera.position.x-HQ.x)<14&&Math.abs(camera.position.z-HQ.z)<6&&camera.position.y<5,inNow=!st.started||inHQ||((q=>q[1]<FZ+.6&&q[1]>-HZ-1&&Math.abs(q[0])<HX+1)(l07(camera.position.x,camera.position.z)));
  hemi.intensity=!inNow?.25+.35*dayF:.16;scene.environment=inNow?envInside:(envOutside||envTex);
  sky.position.copy(camera.position);stars.position.copy(camera.position);skyTick(now);
  if(sun.visible){const d=skyU.sunDir.value,C=sun.shadow.camera,ts=(C.right-C.left)/sun.shadow.mapSize.x,p=camera.position;_shR.set(0,1,0).cross(d);if(_shR.lengthSq()<1e-6)_shR.set(1,0,0);_shR.normalize();_shV.crossVectors(d,_shR);   // 2026-12-22: 그림자 범위를 그림자 픽셀 격자에 맞춰 옮김 — 걸을 때마다 그림자 테두리가 지직거리던 것
    _shP.copy(_shR).multiplyScalar(Math.round(p.dot(_shR)/ts)*ts).addScaledVector(_shV,Math.round(p.dot(_shV)/ts)*ts).addScaledVector(d,p.dot(d));sun.target.position.copy(_shP);sun.position.copy(_shP).addScaledVector(d,220);sun.target.updateMatrixWorld();}
  if(window.towerBeacon)towerBeacon.rotation.y+=dt*2.4;if(window.radarHead)radarHead.rotation.y+=dt*1.3;alsTick(now);
  statusM.emissiveIntensity=door!==doorT?(Math.floor(now/260)%2?3.5:.3):(door>0?2:.4);
  updateDust(dt,now);
  if(runShow!==runShown){runShown=runShow;$('runInd').classList.toggle('on',runShow&&TOUCH);}
  tbUpdate();updateAlert(Math.min(raw,.1),now);updShelters(Math.min(raw,.1));updC17(Math.min(raw,.1));updateScramble(dt);
  atcTick(now);cmdTick(now);ordTick(now);hqBoardTick(now);evTick(dt);warTick(dt);if(st.playing)todTick(dt);wxTick(dt,inNow);campTick(dt);dirTick(dt);{const fv=68/ZOOM;if(camera.fov!==fv){camera.fov=fv;camera.updateProjectionMatrix();}}
  updVehicles(dt);updPeople(dt);updProps();updateJetAudio();canTick(Math.min(dt,.1));abU.value+=Math.min(dt,.1);for(const f of FLAGS){const p=f.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)+1.5;p.setZ(i,Math.sin(x*2.2-now*.004)*.18*x/3);}p.needsUpdate=true;}
  {const near=updTraffic(dt);if(jetG&&ac)jetG.gain.setTargetAtTime(Math.min(.5,60/(near+40)),ac.currentTime,.3);}
  parkCull(now);mrgTick(now);let cam=camera;
  for(const m of RINGS)m.visible=!(mapOpen&&MV.h>2500);ground.visible=!(KR_FAR.visible=mapOpen&&MV.h>12000);if(mapOpen){const a=innerWidth/innerHeight;Object.assign(mapCam,{left:-MV.h*a,right:MV.h*a,top:MV.h,bottom:-MV.h});if(MV.h>5000)MV.tl=0;mapCam.position.set(MV.cx,5000*Math.cos(MV.tl),MV.cz+5000*Math.sin(MV.tl));mapCam.up.set(0,0,-1);mapCam.lookAt(MV.cx,0,MV.cz);mapCam.updateProjectionMatrix();
    cam=mapCam;scene.fog.far+=1e6;scene.fog.near+=1e6;sky.visible=stars.visible=false;if(sun.visible){sun.position.set(MV.cx,0,MV.cz).addScaledVector(skyU.sunDir.value,600);sun.target.position.set(MV.cx,0,MV.cz);sun.target.updateMatrixWorld();}}
  renderer.shadowMap.autoUpdate=false;if((SHF=(SHF+1)%3)===0||(!FX&&SHF===1))renderer.shadowMap.needsUpdate=true;   // 렉 줄이기: 고품질에서는 그림자 지도를 두 프레임에 한 번만 다시 그림 (가벼움은 30fps라 매번)
  {const k=mapOpen&&(MV.h>2500||MV.cz<-8000)?1.9:1;if(FX&&composer)finalPass.uniforms.exposure.value=.8*k;else renderer.toneMappingExposure=.88*k;}   // 전역 지도 · 적 기지 보기는 밝게
  if(FX&&composer){composer.passes[0].camera=cam;finalPass.uniforms.time.value=(now*.001)%1000;composer.render(raw);}else renderer.render(scene,cam);
  if(mapOpen){scene.fog.far-=1e6;scene.fog.near-=1e6;sky.visible=true;stars.visible=!DAY;drawMapLabels();}
}
let camLock=false;
window.__jet={get ready(){return ready;}, go:(i,y)=>{travelTo(Array.isArray(i)?i:TRAVEL[i]);if(y!=null)yaw=y;}, me:()=>({x:pos.x,z:pos.z,yaw,cur:cur&&(cur.kind+":"+(cur.name||cur.type||"")),blk:(x,z)=>blocked(x,z)}), sim:(sec)=>{for(let i=0;i<sec*10;i++){updTraffic(.1);updPeople(.1);}return FLIGHTS.map(F=>F.cs+":"+F.st+" "+F.order.map(J=>jetPhase(J,F)).join("/"));}, dbg:()=>({FLIGHTS,ordList,ordDo,LCZONES,ACT,HELIS,UNITS,setLoadout,SNUG,ALERTF,EV,BH,orderScramble,startRet,evStart,orderSortie,setTime,orderRTB,clrApproach,PAPI,HALOS,REIL,nightW,getDay:()=>DAY,setTOD:h=>{TOD=h;},evStart,airRaidStart,evStandby,evLaunch,EVr:()=>EV,clrTaxi,lcGo,orderGo,raidStart,cancelSortie,CMD,WAR,MSLS,skyBurst,SMK,FIR}), cam:(p,t)=>{camLock=true;camera.position.set(...p);camera.lookAt(...t);}, mountAll:(list)=>{ list.forEach(([sid,t])=>{ const s=STA.find(x=>x.id===sid); STORE[s.map[t]].visible=true; }); }, STORE, door:(v)=>{doorT=v;}};
window.__dbg=s=>eval(s);   // 개발용: 콘솔에서 게임 내부 값 확인
loop();
}
