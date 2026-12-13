/* ---------- 렌더러 ---------- */
const renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,logarithmicDepthBuffer:true});
// 그래픽: 고품질(블룸 · 큰 그림자 · 60fps) / 가벼움(해상도 1배 · 작은 그림자 · 30fps). 아이패드 · 휴대폰은 처음에 가벼움
const LOWDEV=('ontouchstart' in window)||navigator.maxTouchPoints>0;let FX=!LOWDEV;try{const q=localStorage.getItem('f15gq');if(q)FX=q==='high';}catch(e){}
const pxr=()=>FX?Math.min(devicePixelRatio,1.5):1;let lastFrame=0,SHF=0;
renderer.setPixelRatio(pxr());
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=FX?THREE.NoToneMapping:THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.88;
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0x161c28,45,150);
const camera=new THREE.PerspectiveCamera(68,1,.08,9000);
camera.rotation.order='YXZ';scene.add(camera);
var composer=null,bloom=null,finalPass=null;
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  if(composer){composer.setPixelRatio(renderer.getPixelRatio());composer.setSize(innerWidth,innerHeight);finalPass.uniforms.res.value.set(innerWidth,innerHeight);}}
addEventListener('resize',resize);resize();
// 금속·도장면 반사를 위한 은은한 실내 환경광
let envTex=null;
try{ if(THREE.RoomEnvironment){ const pm=new THREE.PMREMGenerator(renderer); envTex=pm.fromScene(new THREE.RoomEnvironment(),.04).texture; } }catch(e){}

function canvasTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=renderer.capabilities.getMaxAnisotropy();if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1]);}return t;}
const M=(c,r=.6,m=.2,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m},o));
const box=(w,h,d,mat,x,y,z,p)=>{const me=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);me.position.set(x,y,z);(p||scene).add(me);return me;};
const cyl=(a,b,h,mat,s=16)=>new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,s),mat);
const shadows=o=>{o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}});return o;};

scene.background=canvasTex(4,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#050812');gr.addColorStop(.55,'#12203a');gr.addColorStop(.75,'#2b2f4a');gr.addColorStop(1,'#141822');g.fillStyle=gr;g.fillRect(0,0,w,h);});

/* ---------- 사실적인 바퀴 (2026-12-09): 둥근 어깨 타이어 + 군용 V자 트레드 + 오목한 강철 휠 + 너트 8개 · 허브캡 ----------
   크기별로 모양을 한 번만 만들어 같이 씀. 바퀴 하나 = 타이어 1 + 휠 1 (그리기 2번, 예전과 같음) */
const treadTex=canvasTex(512,128,(g,w,h)=>{g.fillStyle='#141414';g.fillRect(0,0,w,h);
  g.fillStyle='#1b1b1b';g.fillRect(0,0,w,h*.24);g.fillRect(0,h*.76,w,h*.24);g.fillStyle='#0c0c0c';g.fillRect(0,h*.12,w,2);g.fillRect(0,h*.86,w,2);
  const N=22,t0=h*.3,t1=h*.7,mid=h/2;for(let i=0;i<N;i++){const x=i*w/N;g.fillStyle='#2b2b2a';
    for(const s of[-1,1]){g.beginPath();g.moveTo(x,mid+s*2);g.lineTo(x+9,mid+s*2);g.lineTo(x+9+14,mid+s*(mid-t0+4));g.lineTo(x+14,mid+s*(mid-t0+4));g.closePath();g.fill();}
    g.fillStyle='#252524';g.fillRect(x+3,t0-h*.07,12,h*.07);g.fillRect(x+3,t1,12,h*.07);}
  for(let i=0;i<2500;i++){g.fillStyle=`rgba(${Math.random()<.5?60:0},${Math.random()<.5?55:0},50,.06)`;g.fillRect(Math.random()*w,Math.random()*h,2,2);}},[1,1]);
const tireM2=M(0xffffff,.92,0,{map:treadTex,bumpMap:treadTex,bumpScale:.025,envMapIntensity:.25,side:THREE.DoubleSide});
const WHEEL_G={},RIM_M={};
function mergeGeos(list){const P=[],N=[],U=[];for(let g of list){if(g.index)g=g.toNonIndexed();const p=g.attributes.position.array,n=g.attributes.normal.array,uv=g.attributes.uv?g.attributes.uv.array:new Float32Array(p.length/3*2);
    for(let i=0;i<p.length;i++){P.push(p[i]);N.push(n[i]);}for(let i=0;i<uv.length;i++)U.push(uv[i]);}
  const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));return o;}
function wheelGeo(r,w){const k=r.toFixed(3)+'|'+w.toFixed(3);if(WHEEL_G[k])return WHEEL_G[k];const V=(a,b)=>new THREE.Vector2(a,b),Ri=r*.6,seg=r>.38?26:18;
  const tire=new THREE.LatheGeometry([V(Ri,-w/2),V(r*.86,-w/2),V(r*.95,-w*.46),V(r*.995,-w*.38),V(r,-w*.2),V(r,w*.2),V(r*.995,w*.38),V(r*.95,w*.46),V(r*.86,w/2),V(Ri,w/2)],seg);tire.computeVertexNormals();
  const rim=new THREE.LatheGeometry([V(.001,-w*.3),V(Ri*.18,-w*.3),V(Ri*.24,-w*.22),V(Ri*.5,-w*.16),V(Ri*.88,-w*.2),V(Ri*1.01,-w*.4),V(Ri*1.01,w*.4),V(Ri*.88,w*.24),V(Ri*.5,w*.18),V(Ri*.26,w*.24),V(Ri*.2,w*.33),V(.001,w*.33)],seg);rim.computeVertexNormals();
  const parts=[rim];for(let i=0;i<8;i++){const a=i/8*PI*2,n=new THREE.CylinderGeometry(r*.032,r*.032,w*.12,6);n.translate(Math.cos(a)*Ri*.38,w*.22,Math.sin(a)*Ri*.38);parts.push(n);}
  const cap=new THREE.CylinderGeometry(Ri*.14,Ri*.2,w*.1,12);cap.translate(0,w*.36,0);parts.push(cap);
  const hub=mergeGeos(parts);[tire,hub].forEach(g=>{g.rotateZ(-PI/2);g.computeBoundingSphere();});return WHEEL_G[k]=[tire,hub];}
function wheelPair(g,x,y,z,r,w,rimHex=0x3a3f30){const G=wheelGeo(r,w),rm=RIM_M[rimHex]||(RIM_M[rimHex]=M(rimHex,.6,.25,{side:THREE.DoubleSide}));
  const t=new THREE.Mesh(G[0],tireM2),h=new THREE.Mesh(G[1],rm);for(const m of[t,h]){m.position.set(x,y,z);if(x<0)m.rotation.y=PI;m.castShadow=m.receiveShadow=true;g.add(m);}return [t,h];}
