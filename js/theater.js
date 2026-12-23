/* ---------- 2026-12-22: 가상 전구(戰區) 지도 ----------
   실제 나라와 상관없는 지어낸 땅. 게임 좌표(m) 그대로 만든다. 북쪽이 -z, 동쪽이 +x, 우리 공군기지(그레이록 기지)가 (0,0).
   우군 지역 = 전선 남쪽 · 적(드레반 연방) 지역 = 전선 북쪽. 서쪽 바다(아델 해) · 북동쪽 만(카론 만) · 남쪽 바다(솔 해). */
const TH_ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
// 해안선 함수: 서쪽 해안 x(z) · 동쪽 해안 x(z) · 남쪽 해안 z(x)
function TH_W(z){return -47000+3200*Math.sin(z/9500+.7)+1300*Math.sin(z/3100+2)+5200*Math.exp(-Math.pow((z+27000)/7000,2));}
function TH_E(z){const n=30500+2600*Math.sin(z/7200+1.3)+1100*Math.sin(z/2600),s=64000+3000*Math.sin(z/9000);const t=TH_ss(-26000,-6000,z);return n*(1-t)+s*t;}
function TH_S(x){return 47000+3500*Math.sin(x/9000+1)+1500*Math.sin(x/3100);}
function TH_FRONT(x){return -25800+900*Math.sin(x/8000)+400*Math.sin(x/2700);}   // 전선(완충지대) 가운데 z
const TH_N=-125000;
const TH_PTS=(()=>{const P=[];for(let z=TH_N;z<=TH_S(TH_W(46000));z+=1500)P.push([TH_W(z),z]);
  for(let x=TH_W(46000);x<=TH_E(46000);x+=1500)P.push([x,TH_S(x)]);
  for(let z=TH_S(TH_E(46000));z>=TH_N;z-=1500)P.push([TH_E(z),z]);return P;})();
function krIn(P,x,z){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,zi]=P[i],[xj,zj]=P[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c;}return c;}
const thEll=(cx,cz,rx,rz,n=20,seed=1)=>Array.from({length:n},(_,i)=>{const a=i/n*PI*2,k=1+.18*Math.sin(a*3+seed)+.1*Math.sin(a*5+seed*2);return [cx+Math.cos(a)*rx*k,cz+Math.sin(a)*rz*k];});
const TH_ISL=[thEll(-62000,-8000,5200,3000,22,1),thEll(-58000,20000,2600,1800,16,2),thEll(48000,-52000,4200,2600,20,3),thEll(44000,-20000,1400,1000,12,4),thEll(20000,58000,6000,2600,22,5),thEll(-24000,56000,1800,1200,14,6)];
const krLand=(x,z)=>krIn(TH_PTS,x,z)||TH_ISL.some(P=>krIn(P,x,z));
// 땅 텍스처: 우군 남쪽 평야(밝은 들판) · 북쪽 · 동쪽 산지(짙은 녹색) · 도시(회색) · 강 · 전선
const TH_X0=-80000,TH_X1=80000,TH_Z0=-130000,TH_Z1=70000;
const TH_CITY=[['리벤',-14000,14000,11],['하르트',26000,30000,9],['솔레아',-30000,36000,8],['베로나 항',52000,8000,7],['카스틸',-38000,-6000,7],['오렌',8000,-12000,5],
  ['카르비크',-24000,-60000,10],['보르나',-36000,-44000,7],['드레반 수도 ‘타락’',-12000,-88000,9],['노르셀',18000,-48000,6],['이르마',-42000,-76000,5]];
/* ---------- 2026-12-23: 지형 높낮이 ----------
   산맥(전선 북쪽 · 동쪽) · 계곡 · 들판. 높이 함수 thRaw + 적 기지마다 정해 둔 땅 모양(TH_SITE)을 합쳐 400m 격자(TH_G)로 미리 계산 → 16km 조각 메쉬로 그림.
   적 기지 주변 2.4km는 40m 격자로 촘촘하게 다시 그림. TH_HG(x,z) = 그 자리 땅 높이(m, 빠름) — 헬기 · 순항미사일 · 레이더가 씀 */
// 적 기지 자리: [id, x, z, 땅 모양] — gal 갱도(북쪽 능선 절벽에 터널) · bowl 산으로 둘러싸인 분지(남쪽만 트임) · peak 산꼭대기 · plain 들판 · air 비행장(넓은 들판) · coast 바닷가
const TH_SITE={ab1:[-35000,-41500,'air'],ab2:[-4500,-51500,'air'],ab3:[13000,-54500,'air'],ab4:[-30500,-68500,'air'],
  ar1:[-30500,-31800,'gal'],ar2:[-7500,-31000,'bowl'],ar3:[18500,-31500,'gal'],ar4:[TH_W(-34500)+1700,-34500,'gal'],
  ml1:[-20500,-33000,'bowl'],ml2:[6500,-33800,'bowl'],ml3:[24000,-40500,'bowl'],
  ms1:[-37500,-57500,'gal'],ms2:[-10500,-66500,'gal'],ms3:[21000,-62500,'bowl'],
  sa1:[-25500,-39500,'bowl'],sa2:[-15500,-56500,'bowl'],sa3:[12000,-43500,'bowl'],
  nv1:[TH_E(-60000)-700,-60000,'coast'],nv2:[TH_W(-49000)+700,-49000,'coast'],nv3:[TH_E(-36500)-700,-36500,'coast'],
  cm1:[-19000,-46500,'gal'],cm2:[1000,-37500,'bowl'],ay1:[-13500,-38000,'plain'],ay2:[6500,-44500,'plain'],
  dp1:[-26500,-54000,'bowl'],dp2:[3500,-62000,'plain'],rd1:[-36000,-34000,'peak'],rd2:[25500,-48500,'peak']};
const TH_PEAK=230,TH_RIV=[[[-45000,30000],[-30000,26000],[-18000,18000],[-8000,16000],[4000,22000],[16000,30000],[30000,36000]],[[63500,4000],[48000,0],[38000,-6000],[30000,-4000],[22000,-9000]],[[TH_W(-50000)+300,-50000],[-36000,-52000],[-26000,-58000],[-18000,-64000],[-8000,-72000]],[[TH_E(-60000)-300,-60000],[20000,-66000],[8000,-72000],[-4000,-80000]]];
const thH=(i,j)=>{let n=Math.imul(i,374761393)+Math.imul(j,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return ((n^n>>>16)>>>0)/4294967296;};
function thN(x,z){const i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j,u=f*f*(3-2*f),v=g*g*(3-2*g);const a=thH(i,j),b=thH(i+1,j),c=thH(i,j+1),d=thH(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
const thF=(x,z,o=3)=>{let s=0,a=.5,t=0;for(let k=0;k<o;k++){s+=a*thN(x+k*17.3,z-k*9.1);t+=a;x*=2.03;z*=2.03;a*=.5;}return s/t;};
const thR=(x,z,o=4)=>{let s=0,a=.55,t=0,w=1;for(let k=0;k<o;k++){let r=1-Math.abs(2*thN(x+k*31.7,z+k*11.9)-1);r*=r;s+=a*r*w;t+=a;w=.35+.65*r;x*=2.07;z*=2.07;a*=.5;}return s/t;};   // 능선이 날카로운 산 무늬
function thSegD(P,x,z){let m=1e9;for(let i=0;i<P.length-1;i++){const [ax,az]=P[i],[bx,bz]=P[i+1],dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));m=Math.min(m,Math.hypot(x-ax-dx*t,z-az-dz*t));}return m;}
function thRaw(x,z){const base=TH_ss(9500,15500,Math.hypot(x,z));if(!base)return 0;const co=TH_ss(500,5000,Math.min(x-TH_W(z),TH_E(z)-x,TH_S(x)-z));if(!co)return 0;
  const north=TH_ss(5000,-6000,z-TH_FRONT(x)),east=TH_ss(15000,32000,x)*TH_ss(-30000,-15000,z);
  let m=TH_ss(.47,.7,thF(x/14000+3,z/11000+8,2)+.17*north+.14*east-.07);if(m<=0)return 0;
  m*=1-.92*Math.exp(-Math.pow((z-350)/3600,2))*TH_ss(46000,30000,Math.abs(x));   // 활주로 앞뒤 접근 경로는 낮게
  for(const [,cx,cz,r] of TH_CITY){const d=Math.hypot(x-cx,z-cz);if(d<r*160+4000)m*=TH_ss(r*160+300,r*160+4000,d);}
  for(const R of TH_RIV){const d=thSegD(R,x,z);if(d<2200)m*=.04+.96*TH_ss(250,2200,d);}
  const wx=x+1300*(thN(x/3800,z/3800)-.5),wz=z+1300*(thN(x/3800+50,z/3800)-.5),u=(wx*.92+wz*.39)/7600,v=(wz*.92-wx*.39)/4300;   // 산줄기가 비스듬히 뻗도록
  return base*co*m*(70+920*Math.pow(thR(u,v,4),1.25)*(.55+.45*north+.25*east));}
const TH_SL=Object.values(TH_SITE);
function TH_H(x,z){let h=null;for(const [sx,sz,lf] of TH_SL){const dx=x-sx,dz=z-sz;if(Math.abs(dx)>3200||Math.abs(dz)>3200)continue;const d=Math.hypot(dx,dz),r=lf==='air'?[1750,3100]:lf==='plain'?[950,2300]:lf==='coast'?[650,1700]:[450,1700];
    if(h===null)h=thRaw(x,z);h*=TH_ss(r[0],r[1],d);if(d>1900)continue;const n=.62+.6*thR(x/620+9,z/620,3),ax=Math.abs(dx);let q=0;
    if(lf==='gal'){const back=TH_ss(-95,-330,dz)*(1-TH_ss(-800,-1600,dz))*(1-TH_ss(700,1450,ax)),sp=TH_ss(330,640,ax)*(1-TH_ss(850,1500,ax))*TH_ss(520,-60,dz)*(1-TH_ss(-600,-1500,dz));q=Math.max(330*back,210*sp)*n;}
    else if(lf==='bowl'){const a=Math.atan2(dx,dz);q=235*TH_ss(350,680,d)*(1-TH_ss(900,1650,d))*(1-Math.exp(-Math.pow(a/.5,2)))*n;}
    else if(lf==='peak'){const s=1-TH_ss(120,1150,d);q=TH_PEAK*s*(1+.35*(n-.9)*TH_ss(120,400,d));}
    h=Math.max(h,q);}
  return h===null?thRaw(x,z):h;}
const TH_C=400,TH_GX=-52000,TH_GZ=-125200,TH_NX=300,TH_NZ=434,TH_G=new Float32Array(TH_NX*TH_NZ);
for(let j=0;j<TH_NZ;j++)for(let i=0;i<TH_NX;i++)TH_G[j*TH_NX+i]=TH_H(TH_GX+i*TH_C,TH_GZ+j*TH_C);
const thG=(i,j)=>i<0||j<0||i>=TH_NX||j>=TH_NZ?0:TH_G[j*TH_NX+i];
function TH_HG(x,z){const a=(x-TH_GX)/TH_C,b=(z-TH_GZ)/TH_C,i=Math.floor(a),j=Math.floor(b),f=a-i,g=b-j;return (thG(i,j)*(1-f)+thG(i+1,j)*f)*(1-g)+(thG(i,j+1)*(1-f)+thG(i+1,j+1)*f)*g;}
// 땅 색: 낮은 산 = 숲(짙은 녹색) → 높거나 가파르면 바위(회갈색), 봉우리는 밝은 바위. s = 가파른 정도(0~1)
const TH_FC=[[122,122,74],[104,114,62],[130,122,80],[94,108,58],[112,106,66],[136,128,88]];
function thGnd(x,z){const n=thF(x/9000+3,z/9000,3),k=thN(x/700,z/700),fl=TH_ss(.5,.62,thF(x/5200+20,z/5200,2)+.06)*.8,f=TH_FC[(thH(Math.floor((x*.96+z*.28)/1050),Math.floor((z*.96-x*.28)/720))*6)|0],v=.9+.16*k;   // 들판 색(0~255): 농경지(밭 조각) ↔ 초지
  return [(84+26*n)*(1-fl)+f[0]*fl,(100+20*n)*(1-fl)+f[1]*fl,(56+14*n)*(1-fl)+f[2]*fl].map(q=>q*v);}
const thGC=(x,z,c)=>{const g=thGnd(x,z);return c.setRGB(g[0]/255,g[1]/255,g[2]/255).convertSRGBToLinear();};
const thCol=(()=>{const G=new THREE.Color(),c=new THREE.Color(),A=new THREE.Color(0x4d6038).convertSRGBToLinear(),B=new THREE.Color(0x3b4e2d).convertSRGBToLinear(),R=new THREE.Color(0x857a66).convertSRGBToLinear(),P=new THREE.Color(0xb0a898).convertSRGBToLinear();
  return (h,s,x,z)=>{const n=thN(x/900,z/900),k=thN(x/240+7,z/240);c.copy(A).lerp(B,n);const rk=Math.max(0,Math.min(1,(h-330+260*(k-.5))/330))*.75+Math.max(0,Math.min(1,(s-.34)/.3))*.75;c.lerp(R,Math.min(.92,rk));c.lerp(P,TH_ss(640,900,h+80*(k-.5))*.8);c.multiplyScalar(.88+.24*k);const q=TH_ss(4,110,h);return q<1?c.lerp(thGC(x,z,G),1-q):c;};})();
const thTile=(sz,draw)=>{const t=canvasTex(sz,sz,draw);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;};
// 숲 우듬지 무늬(가까이 볼 때 나무가 빽빽하게) · 맨땅 무늬
const TH_FOR=thTile(512,(g,W)=>{g.fillStyle='#b4b4b4';g.fillRect(0,0,W,W);for(let i=0;i<3400;i++){const x=Math.random()*W,y=Math.random()*W,r=3+Math.random()*6,v=150+Math.random()*105|0;for(const ox of[0,W,-W])for(const oy of[0,W,-W]){const X=x+ox,Y=y+oy;if(X<-12||Y<-12||X>W+12||Y>W+12)continue;g.fillStyle='rgba(60,60,60,.45)';g.beginPath();g.arc(X+r*.35,Y+r*.35,r,0,7);g.fill();g.fillStyle=`rgb(${v},${v},${v-8})`;g.beginPath();g.arc(X,Y,r*.86,0,7);g.fill();}}});
const TH_GRD=thTile(512,(g,W)=>{g.fillStyle='#d8d8d8';g.fillRect(0,0,W,W);for(let i=0;i<9000;i++){const v=170+Math.random()*85|0;g.fillStyle=`rgba(${v},${v},${v},.5)`;g.fillRect(Math.random()*W,Math.random()*W,1+Math.random()*4,1+Math.random()*3);}});
// 재질 하나로: 꼭짓점 값 fo(숲 정도)에 따라 숲 무늬 ↔ 맨땅 무늬를 부드럽게 섞음
const TH_MF=new THREE.MeshStandardMaterial({vertexColors:true,map:TH_FOR,roughness:1,metalness:0});TH_MF.onBeforeCompile=s=>{s.uniforms.tGrd={value:TH_GRD};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float fo;attribute float fd;varying float vFo;varying float vFd;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFo=fo;vFd=fd;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tGrd;varying float vFo;varying float vFd;float fH(vec2 p){return fract(sin(dot(mod(p,vec2(289.)),vec2(12.9898,78.233)))*43758.5453);}').replace('#include <map_fragment>','vec4 tF=texture2D(map,vUv),tG=texture2D(tGrd,vUv*1.7);if(vFd>.01){vec2 w=vUv*190.;w=vec2(w.x*.97+w.y*.24,w.y*.97-w.x*.24);float rw=floor(w.y/150.);vec2 q=vec2(w.x/210.+fH(vec2(rw,7.)),w.y/150.),c=floor(q),e=(q-c)*vec2(210.,150.);float h=fH(c),h2=fH(c+31.);float ed=min(min(e.x,210.-e.x),min(e.y,150.-e.y));vec3 F=mix(mix(vec3(.19,.17,.06),vec3(.11,.16,.045),step(.35,h)),vec3(.28,.24,.11),step(.72,h));F*=1.75+.8*h2;F*=.93+.07*sin((h2>.5?e.x:e.y)*.9);F=mix(vec3(.42,.36,.24),F,smoothstep(2.,5.,ed));diffuseColor.rgb=mix(diffuseColor.rgb,F,vFd);}float fk=smoothstep(.3,.7,vFo+(tF.r-.6)*.7);diffuseColor.rgb*=mix(tG.rgb*1.75,tF.rgb*tF.rgb*2.1,fk);');};
const TH_PATCH=new Uint8Array(TH_NX*TH_NZ);   // 촘촘한 조각이 덮는 칸(굵은 격자는 비움)
function thMesh(pos,nor,col,uv,ix,fo,fd){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute("fo",new THREE.Float32BufferAttribute(fo,1));g.setAttribute("fd",new THREE.Float32BufferAttribute(fd||new Float32Array(fo.length),1));g.setIndex(ix);
  g.computeBoundingSphere();const c=g.boundingSphere.center.clone();c.y=0;g.translate(-c.x,0,-c.z);g.computeBoundingSphere();
  const m=new THREE.Mesh(g,TH_MF);m.position.copy(c);m.userData.mrg=1;m.matrixAutoUpdate=false;m.updateMatrix();scene.add(m);return m;}
function thPatch(sx,sz,lf){const n=lf==='air'?8:6,D=10,i0=Math.round((sx-TH_GX)/TH_C)-n/2,j0=Math.round((sz-TH_GZ)/TH_C)-n/2,N=n*D,s=TH_C/D,W=N+1,x0=TH_GX+i0*TH_C,z0=TH_GZ+j0*TH_C,H=new Float32Array(W*W),wet=lf==='coast'||sx<TH_W(sz)+3500;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++)TH_PATCH[(j0+j)*TH_NX+i0+i]=1;
  for(let j=0;j<W;j++)for(let i=0;i<W;i++){const x=x0+i*s,z=z0+j*s,e=Math.min(i,j,N-i,N-j),k=TH_ss(0,6,e);let h=0;if(k>0){h=TH_H(x,z);if(h>1)h=Math.max(.5,h+(thR(x/210,z/210,3)-.45)*Math.min(46,h*.42)*(lf==='peak'&&Math.hypot(x-sx,z-sz)<170?0:1));}H[j*W+i]=h*k+TH_HG(x,z)*(1-k);}
  const pos=[],nor=[],col=[],uv=[],fo=[],fd=[],A=[],at=(i,j)=>H[Math.max(0,Math.min(N,j))*W+Math.max(0,Math.min(N,i))],c2=new THREE.Color(),F=[0x8a8450,0x6f7a3e,0x9a8f5c,0x5f7038,0x7f7442,0xa89a66].map(c=>new THREE.Color(c).convertSRGBToLinear());
  for(let j=0;j<W;j++)for(let i=0;i<W;i++){const x=x0+i*s,z=z0+j*s,h=at(i,j),nx=(at(i-1,j)-at(i+1,j))/(2*s),nz=(at(i,j-1)-at(i,j+1))/(2*s),l=Math.hypot(nx,1,nz);pos.push(x,h>.3?h:-.12,z);nor.push(nx/l,1/l,nz/l);uv.push(x/190,z/190);
    const c=thCol(h,1-1/l,x,z),e=TH_ss(0,14,Math.min(i,j,N-i,N-j));fo.push(TH_ss(3,60,h)*(lf==='plain'||lf==='air'?.8:1));
    if(h<30&&(lf==='plain'||lf==='air')&&e>0){fd.push(e*(1-TH_ss(4,30,h))*.9);}else fd.push(0);   // 들판: 밭 조각(가장자리는 주변 땅 색으로)
    col.push(c.r,c.g,c.b);}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*W+i,b=a+1,c=a+W,d=c+1;if(wet&&![a,b,c,d].every(k=>krLand(pos[k*3],pos[k*3+2])))continue;A.push(a,c,b,b,c,d);}
  thMesh(pos,nor,col,uv,A,fo,fd);}
// 전체 산맥(16km 조각) + 적 기지 주변. campaign.js가 부름
function krMountains(){for(const [x,z,lf] of TH_SL)thPatch(x,z,lf);
  const K=40;for(let cj=0;cj<TH_NZ-1;cj+=K)for(let ci=0;ci<TH_NX-1;ci+=K){const pos=[],nor=[],col=[],uv=[],fo=[],ix=[],id=new Map();
    const vt=(i,j)=>{const k=j*TH_NX+i;let q=id.get(k);if(q!==undefined)return q;q=pos.length/3;id.set(k,q);const x=TH_GX+i*TH_C,z=TH_GZ+j*TH_C,h=thG(i,j),nx=(thG(i-1,j)-thG(i+1,j))/(2*TH_C),nz=(thG(i,j-1)-thG(i,j+1))/(2*TH_C),l=Math.hypot(nx,1,nz);pos.push(x,h>.3?h:-2,z);nor.push(nx/l,1/l,nz/l);uv.push(x/190,z/190);fo.push(TH_ss(3,60,h));const c=thCol(h,(1-1/l)*2.2,x,z);col.push(c.r,c.g,c.b);return q;};
    for(let j=cj;j<Math.min(cj+K,TH_NZ-1);j++)for(let i=ci;i<Math.min(ci+K,TH_NX-1);i++){if(TH_PATCH[j*TH_NX+i]||Math.max(thG(i,j),thG(i+1,j),thG(i,j+1),thG(i+1,j+1))<=.3)continue;const a=vt(i,j),b=vt(i+1,j),c=vt(i,j+1),d=vt(i+1,j+1);ix.push(a,c,b,b,c,d);}
    if(ix.length)thMesh(pos,nor,col,uv,ix,fo);}}
const KR_TEX=(()=>{const W=1280,H=1600,px=(x,z)=>[(x-TH_X0)/(TH_X1-TH_X0)*W,(z-TH_Z0)/(TH_Z1-TH_Z0)*H];
  const t=canvasTex(W,H,(g)=>{const D=g.createImageData(W,H),p=D.data;
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=TH_X0+(i+.5)/W*(TH_X1-TH_X0),z=TH_Z0+(j+.5)/H*(TH_Z1-TH_Z0),c=thGnd(x,z),v=1+.07*(thH(i,j)-.5),q=(j*W+i)*4;p[q]=c[0]*v;p[q+1]=c[1]*v;p[q+2]=c[2]*v;p[q+3]=255;}g.putImageData(D,0,0);
    const line=(P,w,s)=>{g.strokeStyle=s;g.lineWidth=w;g.lineJoin='round';g.beginPath();P.forEach((q,i)=>{const [x,y]=px(...q);i?g.lineTo(x,y):g.moveTo(x,y);});g.stroke();};
    const wig=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(2,L/2500|0),P=[];for(let k=0;k<=n;k++){const u=k/n,o=(thN(k*1.7+a[0]/999,b[1]/999)-.5)*1800*Math.sin(u*PI);P.push([a[0]+(b[0]-a[0])*u-(b[1]-a[1])/L*o,a[1]+(b[1]-a[1])*u+(b[0]-a[0])/L*o]);}return P;};
    const C=TH_CITY.map(c=>[c[1],c[2]]);for(const [a,b] of[[0,5],[0,1],[0,2],[0,4],[1,3],[5,1],[6,7],[6,8],[6,10],[7,10],[9,6],[8,10],[9,8]])line(wig(C[a],C[b]),1.6,'rgba(176,166,138,.75)');   // 도시를 잇는 도로
    for(const [sx,sz] of Object.values(TH_SITE)){let m=null,bd=1e9;for(const c of C.slice(6)){const d=Math.hypot(c[0]-sx,c[1]-sz);if(d<bd){bd=d;m=c;}}line(wig([sx,sz+600],m),.9,'rgba(160,146,112,.6)');}
    for(const [,cx,cz,r] of TH_CITY){const [x,y]=px(cx,cz),R=r*1.35;for(let i=0;i<r*34;i++){const a=Math.random()*PI*2,d=Math.pow(Math.random(),.7)*R;g.fillStyle=['#a39f95','#8b8880','#b5ada0','#77746d'][i%4];g.fillRect(Math.round(x+Math.cos(a)*d),Math.round(y+Math.sin(a)*d*.85),1+Math.random()*2,1+Math.random()*2);}}
    TH_RIV.forEach((R,i)=>{const P=[];for(let k=0;k<R.length-1;k++)P.push(...wig(R[k],R[k+1]).slice(k?1:0));line(P,3.4,'#4f7a92');line(P,2,'#3f6c88');});});
  t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.repeat.set(1/(TH_X1-TH_X0),1/(TH_Z1-TH_Z0));t.offset.set(-TH_X0/(TH_X1-TH_X0),TH_Z1/(TH_Z1-TH_Z0));return t;})();
const KR_LANDM=new THREE.MeshStandardMaterial({color:new THREE.Color(1.5,1.5,1.5),map:KR_TEX,roughness:1,metalness:0,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:4});
const KR_SEAM=new THREE.MeshStandardMaterial({color:new THREE.Color(0x35688a).convertSRGBToLinear(),roughness:.85,metalness:0,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:8});
let KR_FAR=null;
function krShape(P,holes){const s=new THREE.Shape();P.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));
  (holes||[]).forEach(H=>{const h=new THREE.Path();H.forEach(([x,y],i)=>i?h.lineTo(x,y):h.moveTo(x,y));s.holes.push(h);});return s;}
{const add=(P,holes,y=-.3)=>{const m=new THREE.Mesh(new THREE.ShapeGeometry(krShape(P,holes)),KR_LANDM);m.rotation.x=-PI/2;m.position.y=y;m.receiveShadow=true;scene.add(m);return m;};
  add(TH_PTS,[[[-3490,-3490],[3490,-3490],[3490,3490],[-3490,3490]]]);   // 공군기지 잔디(7km 사각형) 자리는 비움 — 겹쳐 깜빡이지 않게
  for(const P of TH_ISL)add(P);
  KR_FAR=add([[-3500,-3500],[3500,-3500],[3500,3500],[-3500,3500]]);KR_FAR.userData.mrg=1;KR_FAR.receiveShadow=false;KR_FAR.visible=false;   // 아주 멀리 볼 때 기지 자리를 메우는 땅
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(420000,360000),KR_SEAM);sea.rotation.x=-PI/2;sea.position.set(0,-6,-30000);scene.add(sea);
  // 전선 완충지대 띠 (폭 500m)
  const dm=new THREE.MeshLambertMaterial({color:0x7a4e34,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
  {const p=[],ix=[];let n=0;for(let x=TH_W(-26000);x<TH_E(-26000);x+=200,n++){const z=TH_FRONT(x);for(const o of[-200,200])p.push(x,Math.max(0,TH_HG(x,z+o))+(TH_HG(x,z+o)>1?14:-.2),z+o);if(n){const k=n*2;ix.push(k-2,k-1,k,k,k-1,k+1);}}   // 산을 타고 넘는 띠
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();dm.side=THREE.DoubleSide;const s=new THREE.Mesh(g,dm);s.userData.mrg=1;scene.add(s);}
  // 섬 산
  const im=new THREE.MeshStandardMaterial({color:new THREE.Color(0x4a5c36).convertSRGBToLinear(),roughness:1,metalness:0});
  for(const [x,z,r,h] of[[-62000,-8000,2600,220],[48000,-52000,2000,180],[20000,58000,2600,160]]){const c=new THREE.Mesh(new THREE.ConeGeometry(r,h,12,1,true),im);c.position.set(x,h/2-1,z);scene.add(c);}}
// 전역 지도 이름표 (멀리 볼 때)
const KR_GEO=[['아 델 해',-66000,-30000],['카 론 만',44000,-40000],['솔 해',0,60000],['우 군 지 역',6000,8000],['드 레 반 연 방 (적)',-6000,-100000],['전 선 (완충지대)',-12000,TH_FRONT(-12000)+2200],
  ...TH_CITY.map(([n,x,z])=>[n,x,z])];
