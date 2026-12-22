/* ---------- 렉 · 발열 줄이기: 움직이지 않는 물체를 한 덩어리로 합치기 (2026-12-09) ---------- */
// 기지에는 물체가 1만 6천 개가 넘어 매 프레임 그리기 명령이 수천 번 나감 → 같은 재질·같은 구역의 고정 물체를 합쳐 수백 번으로 줄임.
// 합친 뒤에도 원래 물체는 그대로 두고(보이지만 않게), 나중에 움직이거나 숨겨지거나 재질이 바뀌면 그 물체만 바로 원래대로 되돌림.
// 2026-12-22: 행렬 계산 줄이기 — 위치 · 회전 · 크기 · 부모가 그대로인 물체는 매 프레임 행렬을 다시 만들지 않음 (고정 물체 3만여 개가 매 프레임 7~8ms 쓰던 것)
(function(){const P=THREE.Object3D.prototype;P.updateMatrix=function(){const p=this.position,q=this.quaternion,s=this.scale;let c=this._mc;
  if(c&&this._mp===this.parent&&c[0]===p.x&&c[1]===p.y&&c[2]===p.z&&c[3]===q._x&&c[4]===q._y&&c[5]===q._z&&c[6]===q._w&&c[7]===s.x&&c[8]===s.y&&c[9]===s.z)return;
  if(!c)c=this._mc=new Float64Array(10);c[0]=p.x;c[1]=p.y;c[2]=p.z;c[3]=q._x;c[4]=q._y;c[5]=q._z;c[6]=q._w;c[7]=s.x;c[8]=s.y;c[9]=s.z;this._mp=this.parent;
  this.matrix.compose(p,q,s);this.matrixWorldNeedsUpdate=true;};})();
const MRG={recs:[],i:0,runs:0,at:0,meshes:[]};
const MRG_L=31,MRG_CELL=400;   // 2026-12-13: 200→400m 구역 (그리기 명령 줄이기)
// 2026-12-13: 색 · 거칠기 · 텍스처가 모두 같은 재질은 따로 만들어졌어도 같은 것으로 보고 합침 (빛나는 재질은 밤에 따로 바뀌므로 제외)
const _mk=x=>x?x.uuid:'-';
function mrgMK(m){if(m.emissive&&(m.emissive.r+m.emissive.g+m.emissive.b)>0)return m.uuid;return [m.type,m.color?m.color.getHex():'',m.roughness,m.metalness,_mk(m.map),_mk(m.normalMap),_mk(m.roughnessMap),_mk(m.metalnessMap),_mk(m.aoMap),_mk(m.emissiveMap),_mk(m.envMap),m.envMapIntensity,m.side,m.flatShading,m.vertexColors,m.opacity,m.alphaTest,m.polygonOffset,m.polygonOffsetFactor,m.polygonOffsetUnits,m.depthWrite,m.depthTest,m.toneMapped,m.fog,m.wireframe,m.name].join('|');}
(function(){const P=THREE.Raycaster.prototype;for(const k of['intersectObject','intersectObjects']){const f=P[k];P[k]=function(){this.layers.enable(MRG_L);this.layers.enable(30);return f.apply(this,arguments);};}})();
const MRG_OBR=THREE.Object3D.prototype.onBeforeRender,MRG_OBC=THREE.Material.prototype.onBeforeCompile;
function mrgSig(g){let s='';for(const n of['position','normal','uv','uv2','color']){const a=g.attributes[n];if(!a)continue;if(a.isInterleavedBufferAttribute||!(a.array instanceof Float32Array)||a.normalized)return null;s+=n+a.itemSize;}
  for(const n in g.attributes)if(!['position','normal','uv','uv2','color'].includes(n))return null;return s;}
function mrgOK(o){if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.userData._m||o.userData.mrg)return false;
  const m=o.material,g=o.geometry;if(!m||Array.isArray(m)||m.transparent||m.isShaderMaterial||m.onBeforeCompile!==MRG_OBC||!m.visible)return false;
  if(!g||!g.isBufferGeometry||!g.attributes.position||g.morphAttributes.position||g.drawRange.start!==0||g.drawRange.count!==Infinity)return false;
  if(g.attributes.position.count>12000||o.morphTargetInfluences||o.frustumCulled===false||o.renderOrder||o.layers.mask!==1||o.onBeforeRender!==MRG_OBR)return false;
  for(let p=o;p;p=p.parent){if(!p.visible||p.isCamera||p.userData.lodRoot)return false;if(p===scene)return true;}return false;}
// 여러 물체의 모양을 (각자 행렬로 옮겨) 하나의 모양으로 합침. 돌려주는 rng[i]=[시작 꼭짓점, 개수]
const _nm3=new THREE.Matrix3();
function mrgGeo(geos,mats){const g0=geos[0],names=Object.keys(g0.attributes);let nv=0,ni=0;
  for(const g of geos){nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count;}
  const A={};names.forEach(nn=>A[nn]=new Float32Array(nv*g0.attributes[nn].itemSize));const I=nv>65535?new Uint32Array(ni):new Uint16Array(ni),rng=[];let vo=0,io=0;
  geos.forEach((g,k)=>{const c=g.attributes.position.count,mw=mats[k],e=mw.elements,flip=mw.determinant()<0;_nm3.getNormalMatrix(mw);const ne=_nm3.elements;
    for(const nn of names){const a=g.attributes[nn],s=a.itemSize,src=a.array,dst=A[nn];
      if(nn==='position')for(let i=0;i<c;i++){const x=src[i*3],y=src[i*3+1],z=src[i*3+2],d=(vo+i)*3;dst[d]=e[0]*x+e[4]*y+e[8]*z+e[12];dst[d+1]=e[1]*x+e[5]*y+e[9]*z+e[13];dst[d+2]=e[2]*x+e[6]*y+e[10]*z+e[14];}
      else if(nn==='normal')for(let i=0;i<c;i++){const x=src[i*3],y=src[i*3+1],z=src[i*3+2],d=(vo+i)*3;let X=ne[0]*x+ne[3]*y+ne[6]*z,Y=ne[1]*x+ne[4]*y+ne[7]*z,Z=ne[2]*x+ne[5]*y+ne[8]*z;const l=Math.hypot(X,Y,Z)||1;dst[d]=X/l;dst[d+1]=Y/l;dst[d+2]=Z/l;}
      else dst.set(src.subarray(0,c*s),vo*s);}
    const ix=g.index?g.index.array:null,cnt=ix?g.index.count:c;
    for(let i=0;i<cnt;i+=3){const a=ix?ix[i]:i,b=ix?ix[i+1]:i+1,cc=ix?ix[i+2]:i+2;I[io+i]=vo+a;I[io+i+1]=vo+(flip?cc:b);I[io+i+2]=vo+(flip?b:cc);}
    rng.push([vo,c]);vo+=c;io+=cnt;});
  const geo=new THREE.BufferGeometry();names.forEach(nn=>geo.setAttribute(nn,new THREE.BufferAttribute(A[nn],g0.attributes[nn].itemSize)));geo.setIndex(new THREE.BufferAttribute(I,1));
  geo.computeBoundingSphere();geo.computeBoundingBox();return {geo,rng};}
function mergeStatic(){const t0=performance.now();lodRoots();scene.updateMatrixWorld(true);const G=new Map(),v=new THREE.Vector3();
  scene.traverse(o=>{if(!mrgOK(o))return;const sig=mrgSig(o.geometry);if(!sig)return;
    if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();v.copy(o.geometry.boundingSphere.center).applyMatrix4(o.matrixWorld);
    const k=mrgMK(o.material)+sig+(o.castShadow?1:0)+(o.receiveShadow?1:0)+'@'+Math.floor(v.x/MRG_CELL)+','+Math.floor(v.z/MRG_CELL);
    (G.get(k)||G.set(k,[]).get(k)).push(o);});
  let n=0,saved=0;const VC=new Map(),VCM=new Map();   // 2026-12-22: 혼자 남은 단색 물체(색만 다른 것)는 색을 꼭짓점에 칠해 한 덩어리로
  for(const [k,list] of G){if(list.length>1)continue;const o=list[0],m=o.material;if(!m.isMeshStandardMaterial||m.map||m.normalMap||m.roughnessMap||m.metalnessMap||m.aoMap||m.emissiveMap||m.alphaMap||m.vertexColors||(m.emissive&&(m.emissive.r+m.emissive.g+m.emissive.b)>0)||m.opacity<1||m.alphaTest||m.polygonOffset||m.wireframe||m.depthWrite===false)continue;
    const sig=mrgSig(o.geometry);if(sig!=='position3normal3uv2')continue;const v2=k.slice(k.lastIndexOf('@'));const vk=[Math.round(m.roughness*10),Math.round(m.metalness*10),m.side,m.flatShading,m.envMapIntensity,m.fog,m.envMap?m.envMap.uuid:'',o.castShadow?1:0,o.receiveShadow?1:0,v2].join('|');
    (VC.get(vk)||VC.set(vk,[]).get(vk)).push(o);G.delete(k);}
  for(const [vk,list] of VC){if(list.length<2)continue;const m0=list[0].material;let mt=VCM.get(vk.slice(0,vk.lastIndexOf('|')));if(!mt){mt=new THREE.MeshStandardMaterial({vertexColors:true,roughness:Math.round(m0.roughness*10)/10,metalness:Math.round(m0.metalness*10)/10,side:m0.side,flatShading:m0.flatShading,envMapIntensity:m0.envMapIntensity,fog:m0.fog});if(m0.envMap)mt.envMap=m0.envMap;VCM.set(vk.slice(0,vk.lastIndexOf('|')),mt);}
    const {geo,rng}=mrgGeo(list.map(o=>o.geometry),list.map(o=>o.matrixWorld)),C=new Float32Array(geo.attributes.position.count*3);list.forEach((o,i)=>{const c=o.material.color;for(let j=rng[i][0];j<rng[i][0]+rng[i][1];j++){C[j*3]=c.r;C[j*3+1]=c.g;C[j*3+2]=c.b;}});geo.setAttribute('color',new THREE.BufferAttribute(C,3));
    const me=new THREE.Mesh(geo,mt);list.forEach((o,i)=>{MRG.recs.push({o,me,vs:rng[i][0],vc:rng[i][1],m:o.matrixWorld.elements.slice(),mat:o.material,geo:o.geometry,ver:o.geometry.attributes.position.version,col:o.material.color.getHex()});o.userData._m=1;o.layers.set(MRG_L);});
    me.castShadow=list[0].castShadow;me.receiveShadow=list[0].receiveShadow;me.matrixAutoUpdate=false;me.userData.mrg=true;scene.add(me);MRG.meshes.push(me);n++;saved+=list.length-1;}
  for(const list of G.values()){if(list.length<2)continue;const {geo,rng}=mrgGeo(list.map(o=>o.geometry),list.map(o=>o.matrixWorld)),me=new THREE.Mesh(geo,list[0].material);
    list.forEach((o,i)=>{MRG.recs.push({o,me,vs:rng[i][0],vc:rng[i][1],m:o.matrixWorld.elements.slice(),mat:o.material,geo:o.geometry,ver:o.geometry.attributes.position.version});o.userData._m=1;o.layers.set(MRG_L);});
    me.castShadow=list[0].castShadow;me.receiveShadow=list[0].receiveShadow;me.matrixAutoUpdate=false;me.userData.mrg=true;scene.add(me);MRG.meshes.push(me);
    n++;saved+=list.length-1;}
  MRG.runs++;console.log(`[성능] 고정 물체 ${saved+n}개 → ${n}덩어리로 합침 (${Math.round(performance.now()-t0)}ms)`);}
function mrgUndo(r){r.dead=true;const p=r.me.geometry.attributes.position,a=p.array,b=r.vs*3,x=a[b],y=a[b+1],z=a[b+2];
  for(let i=1;i<r.vc;i++){a[b+i*3]=x;a[b+i*3+1]=y;a[b+i*3+2]=z;}p.needsUpdate=true;r.o.layers.set(0);}
function mrgTick(now){if(!ready){MRG.at=now;return;}lodTick(now);lightTick(now);
  if((MRG.runs===0&&now-MRG.at>6000)||(MRG.runs===1&&now-MRG.at>45000)){if(DC)DC.forEach(e=>e.ms.forEach(q=>{if(q.h){q.m.visible=true;q.h=0;}}));if(!MRG.runs)lightInit();mergeStatic();if(DC)DC.forEach(e=>e.ms=e.ms.filter(q=>!q.m.userData._m));}
  const R=MRG.recs,N=R.length;if(!N)return;const K=Math.min(N,2500);
  for(let k=0;k<K;k++){if(MRG.i>=N)MRG.i=0;const r=R[MRG.i++];if(r.dead)continue;const o=r.o;let bad=o.material!==r.mat||o.geometry!==r.geo||r.geo.attributes.position.version!==r.ver||(r.col!==undefined&&r.mat.color.getHex()!==r.col);
    if(!bad){let p=o;for(;p;p=p.parent){if(!p.visible)break;if(p===scene)break;}bad=p!==scene;}
    if(!bad){const e=o.matrixWorld.elements,m=r.m;for(let j=0;j<16;j++)if(Math.abs(e[j]-m[j])>1e-5){bad=true;break;}}
    if(bad)mrgUndo(r);}}
/* 멀리 있는 비행기: ① 간단한 모양(폴리곤 1/3~1/5)으로 바꾸고 ② 아주 작은 부품은 빼고 ③ 같은 재질 부품을 한 덩어리로 합쳐 그림.
   가까이 오면 원래대로. 바퀴 · 무장 등 부품이 움직이거나 보였다 숨으면 덩어리를 풀었다가 1초 뒤 다시 합침 */
const LODC=new WeakMap(),_lv=new THREE.Vector3(),_im=new THREE.Matrix4(),_rm=new THREE.Matrix4();let lodT=0;
function lodGeo(g,cell){const P=g.attributes.position,N=g.attributes.normal,n=P.count,map=new Int32Array(n),key=new Map(),rep=[];
  const U=g.attributes.uv;for(let i=0;i<n;i++){let k=((Math.round(P.getX(i)/cell)+512)*1024+(Math.round(P.getY(i)/cell)+512))*1024+(Math.round(P.getZ(i)/cell)+512);if(N)k=k*125+(Math.round(N.getX(i)*1.5)+2)*25+(Math.round(N.getY(i)*1.5)+2)*5+(Math.round(N.getZ(i)*1.5)+2);if(U)k=k*1024+((Math.round(U.getX(i)*32)&31)*32+(Math.round(U.getY(i)*32)&31));let r=key.get(k);   /* 2026-12-10: 숫자 키(빠름) + 텍스처 좌표도 구분해 무늬가 뭉개지지 않게 */if(r===undefined){r=rep.length;key.set(k,r);rep.push(i);}map[i]=r;}
  const ix=g.index?g.index.array:null,cnt=ix?g.index.count:n,out=[];for(let i=0;i<cnt;i+=3){const a=map[ix?ix[i]:i],b=map[ix?ix[i+1]:i+1],c=map[ix?ix[i+2]:i+2];if(a!==b&&b!==c&&a!==c)out.push(a,b,c);}
  const ng=new THREE.BufferGeometry();for(const nm in g.attributes){const A=g.attributes[nm],s=A.itemSize,arr=new Float32Array(rep.length*s);for(let j=0;j<rep.length;j++)for(let q=0;q<s;q++)arr[j*s+q]=A.getComponent?A.getComponent(rep[j],q):A.array[rep[j]*s+q];ng.setAttribute(nm,new THREE.BufferAttribute(arr,s,A.normalized));}
  ng.setIndex(rep.length>65535?new THREE.Uint32BufferAttribute(out,1):new THREE.Uint16BufferAttribute(out,1));ng.computeBoundingSphere();ng.computeBoundingBox();return {g:ng,t:out.length/3};}
function lodOf(g){let l=LODC.get(g);if(l!==undefined)return l;l=null;const n=(g.index?g.index.count:g.attributes.position.count)/3;
  if(n>500&&!g.morphAttributes.position&&!g.groups.length){if(!g.boundingBox)g.computeBoundingBox();const r=lodGeo(g,g.boundingBox.getSize(_lv).length()/(n>20000?260:200));if(r.t<n*.7)l=r.g;}LODC.set(g,l);return l;}
let lodR=[],lodRT=-1e9;const _lb=new THREE.Box3(),_ls=new THREE.Sphere();
function lodRoots(){const S=new Set();UNITS.forEach(U=>U.J&&U.J.g&&S.add(U.J.g));
  for(const top of scene.children){if(S.has(top)||top.userData.mrg)continue;let n=0;top.traverse(m=>{if(m.isMesh&&!Array.isArray(m.material)&&m.material.onBeforeCompile!==MRG_OBC)n++;});if(n>=3)S.add(top);}
  for(const r of lodR)if(!S.has(r.g)&&r.far)lodSet(r,false);
  lodR=[...S].map(g=>{g.userData.lodRoot=1;return lodR.find(r=>r.g===g)||{g,far:false,ok:false,packs:[],parts:[],at:0,fails:0};});}
// 멀리 있는 기체는 부품 색(텍스처 색 포함)을 꼭짓점에 칠해 한 덩어리 · 한 번에 그림. 같은 기종 · 같은 상태면 모양을 같이 씀
const FARM=new THREE.MeshStandardMaterial({color:0x8a8a8a,roughness:.6,metalness:.35,vertexColors:true}),TEXS=new WeakMap(),PACKC=new Map();
function texPix(t){let d=TEXS.get(t);if(d!==undefined)return d;d=null;try{const im=t.image;if(im&&(im.width||im.videoWidth)){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.drawImage(im,0,0,64,64);d=g.getImageData(0,0,64,64).data;}}catch(e){}TEXS.set(t,d);return d;}
const SRGB=new Float32Array(256).map((_,i)=>Math.pow(i/255,2.2));
function lodPack(r,now){const g=r.g;r.pk=true;g.updateMatrixWorld(true);_im.copy(g.matrixWorld).invert();const L=[];let key='';
  g.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||m.isSkinnedMesh||m.userData.mrg||m.layers.mask!==1||m.morphTargetInfluences)return;const mt=m.material;if(!mt||Array.isArray(mt)||mt.transparent||!mt.color||(mt.emissive&&mt.emissive.getHex()&&mt.emissiveIntensity>0))return;
    for(let p=m;p&&p!==g;p=p.parent)if(!p.visible)return;const G=m.geometry;if(!G.attributes.position||!G.attributes.normal||G.drawRange.count!==Infinity||G.attributes.position.isInterleavedBufferAttribute)return;
    const rel=new THREE.Matrix4().multiplyMatrices(_im,m.matrixWorld);L.push({m,rel});key+=G.uuid+mt.uuid+rel.elements.map(v=>Math.round(v*100)).join(',')+(m.castShadow?1:0)+';';});
  if(L.length<2)return;let P=PACKC.get(key);
  if(!P){let nv=0,ni=0;for(const x of L){const G=x.m.geometry;nv+=G.attributes.position.count;ni+=G.index?G.index.count:G.attributes.position.count;}
    const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),col=new Float32Array(nv*3),I=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let vo=0,io=0;
    for(const x of L){const G=x.m.geometry,mt=x.m.material,c=G.attributes.position.count,e=x.rel.elements,flip=x.rel.determinant()<0,ps=G.attributes.position,ns=G.attributes.normal,uv=G.attributes.uv;_nm3.getNormalMatrix(x.rel);const ne=_nm3.elements;
      const tex=mt.map&&uv?mt.map:null,px=tex?texPix(tex):null;if(tex)tex.updateMatrix();const tm=tex?tex.matrix.elements:null,cr=mt.color.r,cg=mt.color.g,cb=mt.color.b;
      for(let i=0;i<c;i++){const X=ps.getX(i),Y=ps.getY(i),Z=ps.getZ(i),d=(vo+i)*3;pos[d]=e[0]*X+e[4]*Y+e[8]*Z+e[12];pos[d+1]=e[1]*X+e[5]*Y+e[9]*Z+e[13];pos[d+2]=e[2]*X+e[6]*Y+e[10]*Z+e[14];
        const a=ns.getX(i),b=ns.getY(i),q=ns.getZ(i);let nx=ne[0]*a+ne[3]*b+ne[6]*q,ny=ne[1]*a+ne[4]*b+ne[7]*q,nz=ne[2]*a+ne[5]*b+ne[8]*q;const l=Math.hypot(nx,ny,nz)||1;nor[d]=nx/l;nor[d+1]=ny/l;nor[d+2]=nz/l;
        let R=cr,Gc=cg,B=cb;if(px){const u0=uv.getX(i),v0=uv.getY(i);let u=tm[0]*u0+tm[3]*v0+tm[6],v=tm[1]*u0+tm[4]*v0+tm[7];u-=Math.floor(u);v-=Math.floor(v);if(tex.flipY)v=1-v;const k=((Math.min(63,v*64|0))*64+Math.min(63,u*64|0))*4;R*=SRGB[px[k]];Gc*=SRGB[px[k+1]];B*=SRGB[px[k+2]];}
        col[d]=R;col[d+1]=Gc;col[d+2]=B;}
      const ix=G.index?G.index.array:null,cnt=ix?G.index.count:c;for(let i=0;i<cnt;i+=3){const a=ix?ix[i]:i,b=ix?ix[i+1]:i+1,cc=ix?ix[i+2]:i+2;I[io+i]=vo+a;I[io+i+1]=vo+(flip?cc:b);I[io+i+2]=vo+(flip?b:cc);}
      vo+=c;io+=cnt;}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.setIndex(new THREE.BufferAttribute(I,1));geo.computeBoundingSphere();
    P={geo,n:0,cs:L.some(x=>x.m.castShadow)};PACKC.set(key,P);}
  P.n++;const me=new THREE.Mesh(P.geo,FARM);me.castShadow=P.cs;me.receiveShadow=true;me.matrixAutoUpdate=false;me.userData.mrg=true;me.userData.pkey=key;g.add(me);me.updateMatrixWorld(true);r.packs.push(me);
  L.forEach(x=>{x.m.layers.set(29);r.parts.push({m:x.m,rel:x.rel.elements,geo:x.m.geometry});});}
function lodUnpack(r){r.pk=false;for(const me of r.packs){if(me.parent)me.parent.remove(me);const P=PACKC.get(me.userData.pkey);if(P&&--P.n<=0){P.geo.dispose();PACKC.delete(me.userData.pkey);}}for(const p of r.parts)if(p.m.layers.mask===(1<<29))p.m.layers.set(0);r.packs=[];r.parts=[];}
function lodStale(r){const g=r.g;_im.copy(g.matrixWorld).invert();
  for(const p of r.parts){const m=p.m;if(m.geometry!==p.geo||!m.visible)return true;for(let q=m.parent;q&&q!==g;q=q.parent)if(!q.visible)return true;if(!m.parent)return true;
    const e=_rm.multiplyMatrices(_im,m.matrixWorld).elements;for(let j=0;j<16;j++)if(Math.abs(e[j]-p.rel[j])>1e-3)return true;}return false;}
function lodSet(r,far){r.far=far;const g=r.g;lodUnpack(r);
  if(far&&!r.ok){r.ok=true;g.updateMatrixWorld(true);_lb.setFromObject(g);r.sz=_lb.getSize(_lv).length();}
  g.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||m.userData.mrg)return;
    if(far){if(!m.userData.hiG){const lo=lodOf(m.geometry);if(lo){m.userData.hiG=m.geometry;m.geometry=lo;}}
      if(m.layers.mask===1){const G=m.geometry;if(!G.boundingSphere)G.computeBoundingSphere();_ls.copy(G.boundingSphere).applyMatrix4(m.matrixWorld);if(_ls.radius<r.sz*.012){m.layers.set(30);m.userData.lodHid=1;}}}
    else{if(m.userData.hiG){m.geometry=m.userData.hiG;delete m.userData.hiG;}if(m.userData.lodHid){m.layers.set(0);delete m.userData.lodHid;}}});}
let LODQ=null;   // 멀리용 간단한 모양을 미리(한 프레임에 하나씩) 만들어 둠 — 처음 멀어질 때 한꺼번에 만들며 멈칫하던 것 방지
function lodPre(){if(!LODQ){if(!MRG.runs)return;LODQ=[];const s=new Set();for(const r of lodR)r.g.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||m.userData.mrg)return;const q=m.userData.hiG||m.geometry;if(q&&!s.has(q)&&!LODC.has(q)){s.add(q);LODQ.push(q);}});}if(LODQ.length)lodOf(LODQ.pop());}
function lodTick(now){if(now-lodRT>5000){lodRT=now;lodRoots();}lodPre();if(now-lodT<300)return;lodT=now;const cp=camera.position,D=mapOpen?-1:(LOWDEV||!FX?190:260);let built=0,packs=0;
  for(const r of lodR){const g=r.g;if(!g.parent){if(r.far)lodSet(r,false);continue;}let ref=g;if(g.position.x===0&&g.position.z===0)g.traverse(m=>{if(ref===g&&m.isMesh)ref=m;});
    const e=ref.matrixWorld.elements,d=Math.hypot(e[12]-cp.x,e[13]-cp.y,e[14]-cp.z)/Math.max(1,ZOOM||1),far=D>0&&(r.far?d>D-12:d>D+12);
    if(r.far!==far){if(far&&!g.visible)continue;if(far&&!r.ok){if(built>2)continue;built++;}lodSet(r,far);r.at=now+600;continue;}
    if(!far||!g.visible)continue;
    if(r.pk){if(r.parts.length&&lodStale(r)){lodUnpack(r);r.fails++;r.at=now+(r.fails>1?30000:4000);}}
    else if(now>r.at&&packs<1){packs++;lodPack(r,now);if(now-r.at>30000)r.fails=0;}}}
/* 조명 줄이기: 점조명 18개를 화면 모든 점에서 계산하던 것을, 가까운 몇 개(고품질 6 · 가벼움 4)만 '대리 조명'이 넘겨받아 계산.
   원래 조명은 그대로 두고(켜고 끄기 · 밝기 바꾸기 그대로 동작) 그리기에서만 빠짐 */
const LPX={src:[],px:[],pick:[],t:0};
function lightInit(){const N=LOWDEV?4:6,S=[];scene.traverse(o=>{if(o.isPointLight&&!o.castShadow&&o.layers.mask===1)S.push(o);});if(S.length<=N)return;
  LPX.src=S;for(let i=0;i<N;i++){const L=new THREE.PointLight(0xffffff,0,1,2);L.userData.px=1;scene.add(L);LPX.px.push(L);}S.forEach(o=>o.layers.set(MRG_L));}
const _lp=new THREE.Vector3();
function lightTick(now){const cp=camera.position;if(spot.castShadow){if(!LPX.sp)LPX.sp=spot.getWorldPosition(new THREE.Vector3());const nf=mapOpen||cp.distanceTo(LPX.sp)<55;if(spot.shadow.autoUpdate!==nf){spot.shadow.autoUpdate=nf;spot.shadow.needsUpdate=true;}}if(!LPX.px.length)return;
  if(now-LPX.t>250){LPX.t=now;const C=[];for(const o of LPX.src){if(!o.parent||!(o.intensity>0))continue;let v=true;for(let p=o;p;p=p.parent)if(!p.visible){v=false;break;}if(!v)continue;o.getWorldPosition(_lp);C.push([_lp.distanceTo(cp)-(o.distance||60),o]);}
    C.sort((a,b)=>a[0]-b[0]);LPX.pick=C.slice(0,LPX.px.length).map(c=>c[1]);}
  LPX.px.forEach((L,i)=>{const s=LPX.pick[i];if(s&&s.parent){s.getWorldPosition(L.position);L.color.copy(s.color);L.intensity=s.intensity;L.distance=s.distance;L.decay=s.decay;}else L.intensity=0;});}
