// 풍향계
{box(.15,6,.15,steelM,-900,3,300);const s=new THREE.Mesh(new THREE.ConeGeometry(.55,3.2,12,1,true),M(0xff6a1a,.7,0,{side:THREE.DoubleSide}));s.rotation.z=PI/2;s.position.set(-898.2,5.6,300);scene.add(s);}
// 조명탑 (계류장 · 유도선)
const mastHeadM=new THREE.MeshStandardMaterial({color:0xfff2d6,emissive:0xffd9a0,emissiveIntensity:3});
{const P=[],H=[];for(let x=-320;x<=500;x+=55){if(HCON.some(c=>Math.abs(c-x)<16)||(x>90&&x<470)||x<110)continue;   // x<50: F-22 차양 지붕과 겹쳐 없앰
 P.push([x,9,LANEZ+11]);H.push([x,18,LANEZ+11]);}for(let x=-1090;x<=-260;x+=70){P.push([x,9,720]);H.push([x,18,720]);}for(const x of[])for(const z of[84,136]){P.push([x,9,z]);H.push([x,18,z]);}
  inst(new THREE.CylinderGeometry(.18,.28,18,8),steelM,P,true);inst(new THREE.BoxGeometry(1.6,.35,.9),mastHeadM,H);}
const apL=new THREE.PointLight(0xffd9a0,1.2,70,1.4);apL.position.set(0,16,FZ+24);scene.add(apL);
const flL=new THREE.PointLight(0xffd9a0,1.2,90,1.4);flL.position.set(330,16,110);scene.add(flL);
// 야간 조명: 밤이 되면 엄체호 앞 · 주기장 · 계류장 · 폭격기 · 수송기 · 알러트 단지에 투광등이 켜짐.
// 실제 광원(PointLight)을 수십 개 두면 무거워지므로, 땅에 빛 웅덩이(더하기 혼합 원판) + 등 머리 빛번짐으로 표현 — 낮에는 숨김
const NIGHT=[];
{const pool=[],pole=[],head=[],glow=[];const L=(x,z,r)=>pool.push([x,.06,z,0,r]);const Pl=(x,z,h=16)=>{pole.push([x,h/2,z,0,1,h/18]);head.push([x,h,z]);glow.push(x,h-.3,z);};
  for(const S of SHELTERS){const q=shW(S,0,FZ+FT+13);L(q[0],q[1],27);const p=shW(S,-((S.lw||LEAF)+LEAF/2+2.2),FZ+FT+2.5);Pl(p[0],p[1],12);}
  for(const [x] of APRON_W){L(x,108,24);Pl(x,74);}
  for(const [x] of APRON_E)L(x,93,17);   // 2026-12-09: F-22 격납고 안 조명은 없앰
  for(let x=-320;x<=500;x+=55){if(HCON.some(c=>Math.abs(c-x)<16)||(x>90&&x<470)||x<110)continue;L(x,LANEZ+11,24);glow.push(x,17.7,LANEZ+11);}
  for(let x=-1090;x<=-260;x+=70){L(x,720,26);glow.push(x,17.7,720);}
  for(const T of TWINS){const [ox,oz]=T.o,f=TW_D/2;for(const s of[-1,1])Pl(T.cx+ox*(f+5)+s*oz*25,T.cz+oz*(f+5)-s*ox*25,12);L(T.cx+ox*(f+12),T.cz+oz*(f+12),30);L(T.cx,T.cz,22);}   // 2026-12-10: 쌍둥이 격납고 문 앞 양쪽 가로등
  for(const x of B2X)L(x,640,36);for(const x of[...B2X.map(x=>x-55.5),B2X[B2X.length-1]+55.5])Pl(x,652,16);   // B-2 격납고 사이 · 앞 가로등
  for(const Z of Object.values(LCZONES)){for(const [fx,fz] of[[-1100,172],[-1100,204],[-1392,172],[-1392,190]]){const p=Z.P(fx,fz);Pl(p[0],p[1],20);}for(const fx of[-1330,-1243,-1156]){const p=Z.P(fx,190);L(p[0],p[1],40);}}   // 라스트 찬스 구역 양 끝 조명탑
  for(const q of SAPOLE){L(q[0],q[1],20);glow.push(q[0],8.8,q[1]);}   // 남쪽 알러트 격납고 앞 등
  for(const x of[-1100,-1010,-920,-820,-725,-637,-555,-480,-405,-330])L(x,BZ-6,30);
  for(const x of[705,807,890,993,1090]){L(x,95,30);Pl(x,58);}
  L(ACX,ACZ,55);for(const sd of[-1,1]){Pl(ACX+sd*40,ACZ-40,14);}
  L(-1130,104,40);L(-158,30,30);L(-80,40,30);
  const pt=canvasTex(128,128,(q,w,h)=>{const g=q.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.45,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(0,0,w,h);});
  const pg=new THREE.PlaneGeometry(2,2);pg.rotateX(-PI/2);
  const pm=inst(pg,new THREE.MeshBasicMaterial({map:pt,color:0xffcf8a,transparent:true,opacity:.62,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}),pool);pm.receiveShadow=false;pm.renderOrder=2;NIGHT.push(pm);
  inst(new THREE.CylinderGeometry(.14,.22,18,8),steelM,pole,true);inst(new THREE.BoxGeometry(1.6,.35,.9),mastHeadM,head);
  const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(glow,3));
  const gp=new THREE.Points(gg,new THREE.PointsMaterial({map:pt,color:0xffe2b0,size:9,sizeAttenuation:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));gp.frustumCulled=false;scene.add(gp);NIGHT.push(gp);}
// 울타리 · 나무 · 산
{const F=[];for(let x=-1500;x<=1500;x+=4)F.push([x,1.25,770]);inst(new THREE.BoxGeometry(.08,2.5,.08),steelM,F);
  const net=new THREE.Mesh(new THREE.PlaneGeometry(3000,2.4),M(0x8a9096,.7,.5,{transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}));net.position.set(0,1.25,770);scene.add(net);}
{const T=[];let n=0;while(T.length<1400&&n<20000){n++;const x=(Math.random()-.5)*5200,z=(Math.random()-.5)*5200-200;if(x>-1620&&x<1580&&z>-70&&z<880)continue;if(x>1120&&x<1480&&z>-290&&z<-60)continue;if(x>650&&x<750&&z>-160&&z<-60)continue;if(Math.abs(x)<420&&z<-20&&z>-70)continue;if(x>-720&&x<420&&z>-330&&z<-40)continue;const s=.7+Math.random()*.9;T.push([x,5*s,z,Math.random()*6,s]);}
  // 2026-12-09 나무: 원뿔 하나 → 소나무(층층이 겹친 가지) 60% · 활엽수(울퉁불퉁한 둥근 수관) 40%, 그루마다 색 · 크기 조금씩 다름
  const jit=(g,a,sd)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=Math.sin(x*3.1+sd)*Math.cos(z*2.7+sd*2)*Math.sin(y*1.9+sd*3);p.setXYZ(i,x*(1+a*n),y+a*n*1.5,z*(1+a*n));}g.computeVertexNormals();return g;};
  const conG=(()=>{const L=[[3.3,4.6,-2.6],[2.7,4.2,-.2],[2.0,3.6,2.1],[1.2,2.6,3.9]].map(([r,h,y])=>{const c=new THREE.ConeGeometry(r,h,8,1,false);c.translate(0,y,0);return c;});return jit(mergeGeos(L),.09,1.7);})();
  const broG=(()=>{const L=[[3.1,0,1.2,0],[2.3,1.6,.4,.9],[2.2,-1.5,.7,-.8],[2.0,.2,2.9,.3]].map(([r,x,y,z])=>{const s=new THREE.IcosahedronGeometry(r,x===0&&z===0?1:0);s.scale(1,.82,1);s.translate(x,y,z);return s;});return jit(mergeGeos(L),.12,3.3);})();
  const TC=T.map(()=>Math.random()<.6),tcol=new THREE.Color(),mk=(geo,list,cols)=>{const m=inst(geo,M(0xffffff,.95,0),list,true);list.forEach((_,i)=>{tcol.setHSL(cols[0]+Math.random()*cols[1],cols[2]+Math.random()*.12,cols[3]+Math.random()*cols[4]);m.setColorAt(i,tcol);});m.instanceColor.needsUpdate=true;return m;};
  mk(conG,T.filter((_,i)=>TC[i]),[.27,.07,.38,.07,.05]);mk(broG,T.filter((_,i)=>!TC[i]).map(t=>[t[0],t[1]-.6*t[4],t[2],t[3],t[4]*1.05]),[.19,.1,.4,.09,.07]);
  const tr=inst(new THREE.CylinderGeometry(.3,.48,3.2,7),M(0x4a3a28,.9,0),T.map(t=>[t[0],1.5,t[2],0,t[4]]));}
// 2026-12-09 산: 단면이 직선 하나 → 층 7개 · 능선 · 골짜기 굴곡, 아래는 숲 · 위로 갈수록 밝은 풀 · 바위 색 (먼 산줄기는 푸르스름)
const RINGS=[];
{const ring=(R,hMul,cA,cB,cR,seed)=>{const seg=480,rows=7,pos=[],col=[],idx=[],A=new THREE.Color(cA),B=new THREE.Color(cB),Rk=new THREE.Color(cR),c=new THREE.Color();
   for(let i=0;i<=seg;i++){const a=i/seg*PI*2;let h=160+150*Math.sin(a*3+seed)+110*Math.sin(a*7+seed*2)+55*Math.sin(a*13+seed*3)+30*Math.sin(a*31+seed);h=Math.max(40,h)*hMul;const r=R+260*Math.sin(a*5+seed);
     for(let j=0;j<=rows;j++){const t=j/rows,ridge=Math.sin(a*61+seed*5+t*2)*Math.sin(a*23+t*3)*(1-t)*t*4,rr=r+500*t+ridge*40,y=-30+(h+30)*(Math.pow(t,.85)+ridge*.05*(1-t));
       pos.push(Math.cos(a)*rr,y,Math.sin(a)*rr);const rock=Math.max(0,Math.sin(a*97+seed)*Math.sin(a*41+t*5))*t*t;c.copy(A).lerp(B,t*.8+.1*Math.sin(a*53+seed)).lerp(Rk,Math.min(.7,rock*1.4));col.push(c.r,c.g,c.b);}
     if(i<seg)for(let j=0;j<rows;j++){const k=i*(rows+1)+j,n=k+rows+1;idx.push(k,k+1,n,k+1,n+1,n);}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
   const m=new THREE.Mesh(g,M(0xffffff,1,0,{side:THREE.DoubleSide,vertexColors:true}));m.userData.mrg=1;RINGS.push(m);scene.add(m);};
  ring(3000,1.0,0x26361f,0x4f6338,0x6e6a5a,1.3);ring(4300,1.8,0x34464f,0x4f6170,0x6a7480,4.1);}

/* ---------- 하늘 · 해 · 낮/밤 ---------- */
// 2026-12-09: 하늘 다시 만듦 — 지평선 대기 산란(뿌연 띠) · 해 원반과 빛무리 · 밤에는 은하수 띠 · 지평선 도시 불빛 · 별(밝기 · 색 · 반짝임 제각각, 하늘과 같이 천천히 돎) · 달
const skyU={top:{value:new THREE.Color()},hor:{value:new THREE.Color()},bot:{value:new THREE.Color()},sunDir:{value:new THREE.Vector3(-.45,.55,.7).normalize()},sunCol:{value:new THREE.Color(1,.92,.8)},sunAmt:{value:1},
  night:{value:0},sRot:{value:new THREE.Matrix3()},grey:{value:0},uTime:{value:0}};
const SKY_NOISE='float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}float fbm(vec3 p){return n3(p)*.5+n3(p*2.03)*.25+n3(p*4.01)*.15+n3(p*8.1)*.1;}';
const skyMat=new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 top,hor,bot,sunCol,sunDir;uniform float sunAmt,night,grey,uTime;uniform mat3 sRot;varying vec3 vD;'+SKY_NOISE+`
  void main(){vec3 d=normalize(vD);float y=d.y;vec3 c=y>0.?mix(hor,top,pow(clamp(y,0.,1.),.45)):mix(hor,bot,clamp(-y*8.,0.,1.));
    float s=max(dot(d,sunDir),0.),ya=max(y,0.);
    c=mix(c,pow(c,vec3(1.7))*1.25,clamp(sunAmt,0.,1.)*smoothstep(.0,.35,ya));c=mix(c,hor*1.06,pow(1.-ya,10.)*.45);
    c+=sunCol*(smoothstep(.99985,.99993,s)*14.+pow(s,1200.)*3.+pow(s,48.)*.22+pow(s,6.)*.07*(1.-ya))*sunAmt;
    if(night>.01){vec3 g=sRot*d;float b=dot(g,normalize(vec3(.25,.62,.74)));float band=exp(-b*b*22.);
      float n=fbm(g*5.5),lane=exp(-(b+.035)*(b+.035)*380.)*smoothstep(.35,.75,fbm(g*9.+3.));
      float mw=band*(.35+.9*n*n)-lane*.5*band;mw*=smoothstep(-.02,.3,y)*(1.-grey);
      c+=vec3(.055,.06,.075)*max(mw,0.)*night*1.4+vec3(.03,.025,.04)*pow(band,3.)*smoothstep(.5,.8,n)*night*(1.-grey);
      c+=vec3(.06,.04,.022)*exp(-max(y,0.)*14.)*night*(1.-.5*grey);}
    if(y>0.){vec2 uv=d.xz/(y+.06);vec3 q=vec3(uv*.9+vec2(uTime*.004,uTime*.0015),uTime*.002);float cv=fbm(q)*.65+fbm(q*2.7+5.)*.35;float cov=.6-grey*.25;float cl=smoothstep(cov,cov+.22,cv)*smoothstep(.0,.22,y);
      float lit=clamp(.55+.45*dot(normalize(vec3(sunDir.x,.0,sunDir.z)+.0001),normalize(vec3(d.x,0.,d.z)+.0001))*.5+(cv-cov)*1.6,0.,1.3);vec3 cc=mix(hor*.75,vec3(1.,.98,.95)*mix(.62,1.08,lit),clamp(sunAmt,0.,1.))+sunCol*pow(s,8.)*.35*sunAmt;cc=mix(cc,vec3(.05,.055,.07)+hor*.4,night);c=mix(c,cc,cl*.9);}
    c+=(fract(sin(dot(d.xy+d.z,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
    gl_FragColor=vec4(c,1.);}`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(7500,32,16),skyMat);sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
const starU={uA:{value:0},uT:{value:0},uPR:{value:1}};
const stars=(()=>{const N=LOWDEV?3200:5200,p=new Float32Array(N*3),sz=new Float32Array(N),cl=new Float32Array(N*3),ph=new Float32Array(N),v=new THREE.Vector3(),gp=new THREE.Vector3(.25,.62,.74).normalize(),t1=new THREE.Vector3(1,0,0).cross(gp).normalize(),t2=gp.clone().cross(t1);
  const COL=[[.72,.82,1],[.86,.9,1],[1,1,1],[1,.96,.86],[1,.86,.68],[1,.74,.56]],W=[.1,.2,.3,.2,.13,.07];
  for(let i=0;i<N;i++){if(Math.random()<.38){const a=Math.random()*PI*2,lat=(Math.random()+Math.random()+Math.random()-1.5)*.16;v.copy(t1).multiplyScalar(Math.cos(a)).addScaledVector(t2,Math.sin(a)).multiplyScalar(Math.cos(lat)).addScaledVector(gp,Math.sin(lat));}
    else{const u=Math.random()*2-1,a=Math.random()*PI*2,r=Math.sqrt(1-u*u);v.set(Math.cos(a)*r,u,Math.sin(a)*r);}
    v.normalize().multiplyScalar(7000);p.set([v.x,v.y,v.z],i*3);const b=Math.pow(Math.random(),5);sz[i]=1.1+b*3.6;
    let k=0,q=Math.random();while(q>W[k]&&k<5){q-=W[k];k++;}const br=.3+.7*Math.pow(b,.5)+Math.random()*.15;cl.set(COL[k].map(x=>x*br),i*3);ph[i]=Math.random();}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('aS',new THREE.BufferAttribute(sz,1));g.setAttribute('aC',new THREE.BufferAttribute(cl,3));g.setAttribute('aP',new THREE.BufferAttribute(ph,1));
  const m=new THREE.ShaderMaterial({uniforms:starU,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,
    vertexShader:`#include <common>
#include <logdepthbuf_pars_vertex>
attribute float aS,aP;attribute vec3 aC;uniform float uA,uT,uPR;varying vec3 vC;
void main(){vec3 wd=normalize(mat3(modelMatrix)*position);float ex=smoothstep(-.01,.3,wd.y);float tw=1.+.35*sin(uT*(2.+aP*5.)+aP*40.)*(1.-wd.y*.6);
  vC=aC*uA*ex*tw*mix(.55,1.,ex);gl_PointSize=aS*uPR*(.8+.2*ex);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
#include <logdepthbuf_vertex>
}`,
    fragmentShader:`#include <common>
#include <logdepthbuf_pars_fragment>
varying vec3 vC;void main(){
#include <logdepthbuf_fragment>
float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.0,r);a=a*a*.8+smoothstep(.35,0.,r)*.6;gl_FragColor=vec4(vC*a,1.);}`});
  return new THREE.Points(g,m);})();
stars.frustumCulled=false;scene.add(stars);
// 달: 바다(어두운 무늬) · 크레이터가 있는 원반 + 은은한 빛무리
(()=>{const tex=canvasTex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);const R=w*.46;g.save();g.beginPath();g.arc(w/2,h/2,R,0,PI*2);g.clip();
    let gr=g.createRadialGradient(w*.45,h*.42,R*.1,w/2,h/2,R);gr.addColorStop(0,'#f4f1e8');gr.addColorStop(.8,'#d9d5ca');gr.addColorStop(1,'#a9a69c');g.fillStyle=gr;g.fillRect(0,0,w,h);
    [[.38,.36,.16],[.55,.3,.12],[.6,.5,.14],[.42,.58,.1],[.33,.5,.08],[.66,.66,.07]].forEach(([x,y,r])=>{g.fillStyle='rgba(120,118,110,.42)';g.beginPath();g.ellipse(x*w,y*h,r*w,r*w*.8,x*3,0,PI*2);g.fill();});
    for(let i=0;i<90;i++){const x=Math.random()*w,y=Math.random()*h,r=1+Math.pow(Math.random(),3)*9;g.fillStyle=`rgba(90,88,82,${.15+Math.random()*.2})`;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill();g.fillStyle='rgba(255,255,250,.18)';g.beginPath();g.arc(x-r*.25,y-r*.25,r*.6,0,PI*2);g.fill();}
    g.restore();});
  const mm=new THREE.MeshBasicMaterial({map:tex,transparent:true,fog:false,depthWrite:false});mm.color.setScalar(1.6);
  const moon=new THREE.Mesh(new THREE.PlaneGeometry(210,210),mm);moon.position.set(-2600,4300,-4800).setLength(6600);moon.lookAt(0,0,0);moon.renderOrder=-9;moon.frustumCulled=false;stars.add(moon);
  const halo=new THREE.Mesh(new THREE.PlaneGeometry(1300,1300),new THREE.MeshBasicMaterial({map:canvasTex(128,128,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);gr.addColorStop(0,'rgba(200,210,230,.5)');gr.addColorStop(.12,'rgba(170,185,215,.16)');gr.addColorStop(.5,'rgba(120,140,180,.04)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);}),transparent:true,blending:THREE.AdditiveBlending,fog:false,depthWrite:false}));
  halo.position.copy(moon.position).multiplyScalar(1.01);halo.lookAt(0,0,0);halo.renderOrder=-9;halo.frustumCulled=false;stars.add(halo);stars.userData.moon=[mm,halo.material];})();
// 별하늘 회전(북극성 축, 위도 약 37도) · 밤 정도에 따라 별 · 은하수 밝기
const SKY_POLE=new THREE.Vector3(0,.6,-.8).normalize(),_sq=new THREE.Quaternion(),_sm4=new THREE.Matrix4();
function skyTick(now){const nf=Math.pow(Math.max(0,Math.min(1,(.3-dayF)/.3)),1.5),gry=(typeof WXP!=='undefined'&&WXP)?Math.min(1,WXP.grey||0):0;
  _sq.setFromAxisAngle(SKY_POLE,TOD/24*PI*2);stars.quaternion.copy(_sq);skyU.sRot.value.setFromMatrix4(_sm4.makeRotationFromQuaternion(_sq).transpose());
  skyU.night.value=nf;skyU.grey.value=gry;skyU.uTime.value=(now*.001)%20000;starU.uA.value=nf*(1-gry*.95);starU.uT.value=(now*.001)%10000;starU.uPR.value=renderer.getPixelRatio();
  const mo=stars.userData.moon;if(mo){mo[0].opacity=Math.min(1,nf*1.3)*(1-gry*.85);mo[1].opacity=mo[0].opacity;}}
const sun=new THREE.DirectionalLight(0xfff0dc,2.4);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);
Object.assign(sun.shadow.camera,{left:-70,right:70,top:70,bottom:-70,near:1,far:400});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;scene.add(sun,sun.target);
let DAY=true;try{DAY=localStorage.getItem('f15day')!=='0';}catch(e){}
let envOutside=null;
function makeSkyEnv(){try{const s=new THREE.Scene();
  const g=new THREE.SphereGeometry(50,32,16),c=[],P=g.attributes.position,T=skyU.top.value,H=skyU.hor.value,B=skyU.bot.value,col=new THREE.Color();
  for(let i=0;i<P.count;i++){const y=P.getY(i)/50;if(y>=0)col.copy(H).lerp(T,Math.pow(y,.5));else col.copy(H).lerp(DAY?new THREE.Color(0x4c5340):B,Math.min(1,-y*6));c.push(col.r,col.g,col.b);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));s.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
  if(DAY){const sm=new THREE.MeshBasicMaterial({color:0xfff0d8});sm.color.multiplyScalar(30);const sp=new THREE.Mesh(new THREE.SphereGeometry(2.5,12,8),sm);sp.position.copy(skyU.sunDir.value).multiplyScalar(40);s.add(sp);}
  const pm=new THREE.PMREMGenerator(renderer),old=envOutside;envOutside=pm.fromScene(s,.04,.1,200).texture;pm.dispose();if(old)old.dispose();}catch(e){console.warn(e);envOutside=envTex;}}
function setTime(day){DAY=day;try{localStorage.setItem('f15day',day?'1':'0');}catch(e){}
  if(day){skyU.top.value.set(0x1c4c9a);skyU.hor.value.set(0xc8d6e2);skyU.bot.value.set(0x7a8270);skyU.sunAmt.value=1;scene.fog.color.set(0xb4c3d2);scene.fog.near=900;scene.fog.far=8000;}
  else{skyU.top.value.set(0x02040b);skyU.hor.value.set(0x121a2b);skyU.bot.value.set(0x07090d);skyU.sunAmt.value=0;scene.fog.color.set(0x0d121b);scene.fog.near=250;scene.fog.far=4200;}
  sun.visible=day;stars.visible=!day;apL.visible=flL.visible=!day;NIGHT.forEach(o=>o.visible=!day);
  mastHeadM.emissiveIntensity=day?.15:3;litMats.forEach(m=>m.emissiveIntensity=day?0:1.1);
  [bl,wl,gl,rl,yl].forEach(m=>{m.color.copy(m.userData.col).multiplyScalar(day?1.2:m.userData.base);});
  makeSkyEnv();
  scene.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true);});
  todLbl();}
// 낮밤 자동 순환: 아침 7시 시작 → 현실 15분 뒤 저녁 7시(해 짐) → 밤 → 새벽 6시 해 뜸
let TOD=7,dayF=1;const TOD_RATE=12/900;
// 시간 고정: null=자동(흐름) · day · dawn · night — 버튼으로 자동 → 낮 → 새벽 → 밤 → 자동 순서로 바뀜
const TODLK={day:12.5,dawn:5.92,night:23},TODNM={day:'낮',dawn:'새벽',night:'밤'};let TODLOCK=null;try{const q=localStorage.getItem('f15tod');if(TODLK[q])TODLOCK=q;}catch(e){}
function todLbl(){['tod','tod2'].forEach(i=>{const b=$(i);if(b)b.textContent=TODLOCK?`시간: ${TODNM[TODLOCK]} 고정 (바꾸기)`:`시간: 자동 · 지금 ${DAY?'낮':'밤'} (바꾸기)`;});}
const SKY_D={top:new THREE.Color(0x1c4c9a),hor:new THREE.Color(0xc8d6e2),bot:new THREE.Color(0x7a8270),fog:new THREE.Color(0xb4c3d2)},SKY_N={top:new THREE.Color(0x02040b),hor:new THREE.Color(0x121a2b),bot:new THREE.Color(0x07090d),fog:new THREE.Color(0x0d121b)},
  SKY_S={top:new THREE.Color(0x34508a),hor:new THREE.Color(0xf09a52),sun:new THREE.Color(0xffa860)},SUN_W=new THREE.Color(0xfff0dc);
function todTick(dt){TOD=TODLOCK?TODLK[TODLOCK]:(TOD+dt*TOD_RATE)%24;const el=Math.sin(PI*(TOD-6)/13),f=Math.max(0,Math.min(1,(el+.05)/.2)),tw=Math.max(0,1-Math.abs(el+.02)/.16);dayF=f;
  const u=skyU;u.top.value.copy(SKY_N.top).lerp(SKY_D.top,f).lerp(SKY_S.top,tw*.45);u.hor.value.copy(SKY_N.hor).lerp(SKY_D.hor,f).lerp(SKY_S.hor,tw*.75);u.bot.value.copy(SKY_N.bot).lerp(SKY_D.bot,f);
  scene.fog.color.copy(SKY_N.fog).lerp(SKY_D.fog,f).lerp(SKY_S.hor,tw*.3);scene.fog.near=250+650*f;scene.fog.far=4200+3800*f;u.sunAmt.value=Math.max(f,tw*.6);
  const az=PI*Math.max(0,Math.min(1,(TOD-6)/13));u.sunDir.value.set(Math.cos(az),Math.max(.03,el)*1.5,.55).normalize();
  sun.intensity=2.4*f;sun.color.copy(SUN_W).lerp(SKY_S.sun,tw*.8);const day=f>.3;if(day!==DAY)setTime(day);wxApply(f);}
const todStr=()=>`${String(Math.floor(TOD)).padStart(2,'0')}:${String(Math.floor(TOD%1*60)).padStart(2,'0')}`;
scene.background=null;

/* ---------- 움직이는 기체: 택싱 → 이륙(09R) → 선회 → 착륙(27R) → 택싱 순환 ---------- */
// 착륙 플레어: 공중(3~900m)에서 땅(0m)으로 내려오는 빠른 구간이면, 접지 앞 최대 320m에서 강하각을 2차 곡선으로 줄여 바퀴가 살짝 닿게 함 (접지 지점은 그대로)
function flareF(a,b,L){if(!(a[2]>2&&a[2]<900&&b[2]<=.01&&b[3]>25&&L>200))return null;const h=a[2],se=.011,df=Math.min(L*.45,320),g=(h-df*se/2)/(L-df/2),hf=df*(g+se)/2,c2=(g-se)/(2*df);
  return t=>{const d=(1-t)*L;return d>=df?hf+(h-hf)*(d-df)/(L-df):se*d+c2*d*d;};}
function mkPath(W){const P=[];P.ws=[];let s=0;for(let i=0;i<W.length-1;i++){const a=W[i],b=W[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/5)),fl=flareF(a,b,L);
    for(let k=0;k<n;k++){const t=k/n,q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,fl?fl(t):a[2]+(b[2]-a[2])*t,a[3]+(b[3]-a[3])*t];if(P.length){const r=P[P.length-1];s+=Math.hypot(q[0]-r[0],q[1]-r[1],q[2]-r[2]);}if(k===0)P.ws[i]=s;q.push(s);P.push(q);}}
  const e=W[W.length-1],r=P[P.length-1];s+=Math.hypot(e[0]-r[0],e[1]-r[1],e[2]-r[2]);P.ws[W.length-1]=s;P.push([e[0],e[1],e[2],e[3],s]);return P;}
function arc(cx,cz,r,t0,t1,alt,v,n=18,a1=alt,v1=v){const o=[];for(let i=1;i<=n;i++){const f=i/n,t=t0+(t1-t0)*f;o.push([cx+r*Math.cos(t),cz+r*Math.sin(t),alt+(a1-alt)*f,v+(v1-v)*f]);}return o;}
const MOVERS=[];const _v=new THREE.Vector3();
function pathAt(P,s,o){const L=P[P.length-1][4];s=((s%L)+L)%L;let i=o.i||0;if(P[i][4]>s)i=0;while(i<P.length-2&&P[i+1][4]<s)i++;o.i=i;const a=P[i],b=P[i+1],t=(s-a[4])/Math.max(1e-6,b[4]-a[4]);
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,a[3]+(b[3]-a[3])*t];}
// 2026-12-22 애프터버너: 노즐 출구에 바로 붙은 층층 불꽃 — 흰 심(충격 다이아몬드 5개) · 푸른빛 → 주황 → 붉게 사라지는 바깥 불꽃 · 노즐 안 빛. 위치는 AB_PTS(기종별 노즐 출구 [x,y,z,반지름,가로배율,세로배율])
const AB_PTS={f15e:[[.71,2.115,-8.3,.54],[-.71,2.115,-8.3,.54]],f16:[[0,1.92,-5.95,.48]],f22:[[.65,1.81,-7.3,.45,1.05,.5],[-.65,1.81,-7.3,.45,1.05,.5]],f35:[[0,2.22,-6.82,.42]],f18:[[.62,1.94,-9.3,.42],[-.62,1.94,-9.3,.42]]};
const abU={value:0};
const abVS='#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec3 vP;varying vec3 vN;varying vec3 vV;void main(){vP=position;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;\n#include <logdepthbuf_vertex>\n}';
const abHd='#include <logdepthbuf_pars_fragment>\nuniform float uT;varying vec3 vP;varying vec3 vN;varying vec3 vV;';
const abCore=new THREE.ShaderMaterial({uniforms:{uT:abU},vertexShader:abVS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
  fragmentShader:abHd+'void main(){\n#include <logdepthbuf_fragment>\nfloat t=clamp(-vP.z,0.,1.);float f=abs(dot(normalize(vN),normalize(vV)));float soft=smoothstep(.05,.7,f);float d=.5+.5*cos(t*31.4);float dia=pow(d,10.)*(1.-t)*1.8;float fl=.88+.12*sin(uT*41.+t*17.)*sin(uT*23.7+vP.x*5.);vec3 c=mix(vec3(1.,.82,.5),vec3(1.,.42,.08),smoothstep(.0,.6,t));c=mix(c,vec3(1.,.95,.85),dia*.5);float a=(1.-smoothstep(.15,1.,t))*smoothstep(0.,.03,t)*soft*(.36+dia*.9)*fl;gl_FragColor=vec4(c*1.25,a);}'});
const abOut=new THREE.ShaderMaterial({uniforms:{uT:abU},vertexShader:abVS,transparent:true,depthWrite:false,blending:THREE.NormalBlending,side:THREE.DoubleSide,
  fragmentShader:abHd+'void main(){\n#include <logdepthbuf_fragment>\nfloat t=clamp(-vP.z,0.,1.);float f=abs(dot(normalize(vN),normalize(vV)));float soft=smoothstep(0.,.85,f);vec3 c=mix(vec3(.3,.42,1.),vec3(1.,.45,.12),smoothstep(.02,.3,t));c=mix(c,vec3(.7,.18,.05),smoothstep(.55,1.,t));float n=.78+.22*sin(uT*31.+t*26.+vP.x*9.)*sin(uT*17.+vP.y*11.-t*8.);float a=pow(1.-t,1.5)*smoothstep(0.,.05,t)*soft*.34*n;gl_FragColor=vec4(c,a);}'});
const abDisc=new THREE.MeshBasicMaterial({color:0xff9a3c,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false});
const abGC=(()=>{const g=new THREE.CylinderGeometry(.28,1,1,22,1,true);g.rotateX(-PI/2);g.translate(0,0,-.5);return g;})(),abGO=(()=>{const g=new THREE.CylinderGeometry(.5,1.18,1,22,1,true);g.rotateX(-PI/2);g.translate(0,0,-.5);return g;})(),abGD=new THREE.CircleGeometry(1,24).rotateY(PI);
function addAB(g,pts){const L=[];pts.forEach(([x,y,z,r=.45,sx=1,sy=1])=>{const G=new THREE.Group();G.position.set(x,y,z);G.visible=false;
    const c=new THREE.Mesh(abGC,abCore);c.scale.set(r*.82*sx,r*.82*sy,r*6.2);c.renderOrder=3;const o=new THREE.Mesh(abGO,abOut);o.scale.set(r*sx,r*sy,r*13);o.renderOrder=2;const d=new THREE.Mesh(abGD,abDisc);d.scale.set(r*.92*sx,r*.92*sy,1);d.position.z=.06;
    [c,o,d].forEach(m=>{m.castShadow=false;m.receiveShadow=false;m.frustumCulled=false;G.add(m);});g.add(G);L.push(G);});return L;}
/* ---------- 랜딩기어(접기·펴기) · 항공등(항법등·비컨·스트로브·착륙등) ----------
   기어는 셰이더로 기어 위치 상자 안을 아래부터 지워 가며 동체 안으로 접혀 들어가게 보인다 */
const GEARB={kc330:{top:[2.3,3.8,3.8],box:[[-.9,.9,20.4,23.6],[4.2,6.6,-2.8,.8],[-6.6,-4.2,-2.8,.8]]},f15e:{top:[1.2,1.32,1.32],box:[[-.65,.65,2.3,4.4],[.95,2.35,-3.1,-.9],[-2.35,-.95,-3.1,-.9]]},
  f16:{top:[1.12,1.25,1.25],box:[[-.45,.45,.45,2.1],[.15,1.45,-2.25,-.5],[-1.45,-.15,-2.25,-.5]]},
  f22:{top:[.86,.95,.95],box:[[-.6,.6,2.9,5.2],[1.2,3.2,-3.6,-1.3],[-3.2,-1.2,-3.6,-1.3]]},
  f35:{top:[1.12,1.18,1.18],box:[[-.6,.6,2.4,5.4],[.9,2.5,-3.6,-.4],[-2.5,-.9,-3.6,-.4]]},
  b52:{top:[2.9,2.9,3.6,3.6],box:[[-2.8,2.8,7.4,14.2],[-2.8,2.8,-7.6,-1.4],[20.5,25.5,-8.6,-5.4],[-25.5,-20.5,-8.6,-5.4]]},
  b1b:{top:[3.3,3.5,3.5],box:[[-1.6,1.3,11.2,14.3],[.6,3.9,-5.9,-1.1],[-3.9,-.6,-5.9,-1.1]]},
  b2:{top:[2.2,2.3,2.3],box:[[-1.6,1.2,5.4,10.2],[4.6,8.2,-3.7,2.7],[-8.2,-4.6,-3.7,2.7]]},   // 가운데 상자(배 밑 동체까지 지워 폭탄창이 열린 것처럼 구멍이 났음) 제거
  c17:{top:[2.4,2.5,2.5],box:[[-.7,.8,22.5,24.1],[1.8,4.7,2.5,7.2],[-4.7,-1.7,2.5,7.2]]},
  c130:{top:[1.7,1.75,1.75],box:[[-.7,.7,10.2,12],[1.3,3,-.1,3.4],[-3,-1.3,-.1,3.4]]},c5:{top:[],box:[]},f18:{top:[],box:[]}};
const LTP={f18:{tip:[6.5,2.05,-3.0],tail:[0,1.96,-9.5],bcn:[[0,3.0,-1.5],[0,1.3,.6]],land:[0,.9,5.4]},kc330:{tip:[30.1,6.3,-11.5],tail:[0,6.2,-30.4],bcn:[[0,8.2,4],[0,2.3,2]],land:[0,2.6,21.5]},f16:{tip:[4.55,1.93,-2.88],tail:[0,3.05,-6.75],bcn:[[0,5.14,-6.58],[0,.95,-.6]],land:[0,.85,1.9]},f15e:{tip:[6.4,1.6,-3.2],tail:[0,1.95,-9.6],bcn:[[0,2.55,1],[0,.95,-.5]],land:[0,1.12,3.9]},f22:{tip:[6.7,1.3,-3.6],tail:[0,1.5,-8.6],bcn:[[0,2.3,0],[0,.8,-.5]],land:[0,.95,4.3]},
  f35:{tip:[5.3,1.45,-2.2],tail:[0,1.7,-7.2],bcn:[[0,2.55,.2],[0,.95,-.6]],land:[0,1.05,4.2]},b52:{tip:[27.6,4.4,-7],tail:[0,4.2,-23],bcn:[[0,6.4,6],[0,2.6,0]],land:[0,2.4,14]},
  b1b:{tip:[12,4.2,-7],tail:[0,5,-20],bcn:[[0,6.2,4],[0,3.4,0]],land:[0,2.4,12]},b2:{tip:[25.8,2,-9],tail:[0,2.5,-11],bcn:[[0,3.6,0],[0,1.9,0]],land:[0,1.7,8.5]},
  c17:{tip:[25.6,5.2,-4],tail:[0,8,-26],bcn:[[0,8.6,6],[0,.7,10]],land:[0,2.2,23.5]},c130:{tip:[20,6.6,-.6],tail:[0,8.6,-14.6],bcn:[[0,11.9,-11],[0,.6,2]],land:[0,1.3,11.6]},c5:{tip:[33.95,6.95,-10.6],tail:[0,9.1,-38.2],bcn:[[0,10.7,6],[0,1.7,-4]],land:[0,1.4,27.6]}};
const glowT=canvasTex(64,64,(q,w,h)=>{const gr=q.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,255,255,.6)');gr.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=gr;q.fillRect(0,0,w,h);});
// 항공기 등화: 실제 등처럼 작고 또렷한 점 + 짧은 번짐 (예전엔 넓게 번져 뿌옇게 보였음)
const lgtT=canvasTex(128,128,(q,w,h)=>{const gr=q.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);[[0,1],[.06,.95],[.12,.55],[.22,.16],[.4,.04],[1,0]].forEach(([a,b])=>gr.addColorStop(a,`rgba(255,255,255,${b})`));q.fillStyle=gr;q.fillRect(0,0,w,h);});
const lgcT=canvasTex(64,64,(q,w,h)=>{const gr=q.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);[[0,1],[.3,1],[.5,.5],[.7,0],[1,0]].forEach(([a,b])=>gr.addColorStop(a,`rgba(255,255,255,${b})`));q.fillStyle=gr;q.fillRect(0,0,w,h);});
const LMAT={};const lmat=c=>LMAT[c]||(LMAT[c]=new THREE.SpriteMaterial({map:lgtT,color:c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));
// 낮에는 더하기(Additive) 빛번짐만으로는 밝은 배경에 묻혀 빨강 · 초록 불이 안 보임 → 불투명한 색 알맹이를 겹쳐 낮에도 보이게
const LCORE={};const lcore=c=>LCORE[c]||(LCORE[c]=new THREE.SpriteMaterial({map:lgcT,color:c,transparent:true,depthWrite:false,fog:false}));
// 2026-12-10: 착륙등 빛줄기 — 등에서 앞쪽(약간 아래)으로 120m 뻗는 원뿔, 멀어질수록 흐려짐
const beamT=canvasTex(8,128,(q,w,h)=>{const gr=q.createLinearGradient(0,0,0,h);gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(.25,"rgba(255,255,255,.45)");gr.addColorStop(1,"rgba(255,255,255,0)");q.fillStyle=gr;q.fillRect(0,0,w,h);});
const BEAMG=new THREE.ConeGeometry(7,120,20,1,true);BEAMG.translate(0,-60,0);
// 2026-12-10: 등화 위치를 손으로 적은 좌표 대신 실제 기체 표면(가장 가까운 꼭짓점 · 날개 끝은 가장 바깥 꼭짓점)에 붙임 — 기종별 한 번만 계산
function ltSnap(g,LP,GB){LP.snap=1;g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),V=[],Nn=[],mm=new THREE.Matrix4(),nm=new THREE.Matrix3(),v=new THREE.Vector3(),n=new THREE.Vector3(),root=g.children[0]&&g.children[0].children.length?g.children[0]:g;   // 무장 · 연료탱크(떼었다 붙이는 것)는 빼고 기체 본체에만 붙임
  root.traverse(m=>{if(!m.isMesh||m.isInstancedMesh)return;const mt=Array.isArray(m.material)?m.material[0]:m.material;if(!mt||(mt.transparent&&mt.opacity<.9)||mt.blending===THREE.AdditiveBlending)return;for(let p=m;p&&p!==g;p=p.parent)if(!p.visible)return;
    if(m.userData.wt||m.userData.ext)return;const P=m.geometry.attributes.position,N=m.geometry.attributes.normal;if(!P)return;mm.multiplyMatrices(inv,m.matrixWorld);nm.getNormalMatrix(mm);const st=P.count>80000?2:1;
    for(let i=0;i<P.count;i+=st){v.fromBufferAttribute(P,i).applyMatrix4(mm);V.push(v.x,v.y,v.z);if(N)n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();else n.set(0,1,0);Nn.push(n.x,n.y,n.z);}});
  if(V.length<30)return;const near=(q,off)=>{let b=0,bd=1e18;for(let i=0;i<V.length;i+=3){const d=(V[i]-q[0])**2+(V[i+1]-q[1])**2+(V[i+2]-q[2])**2;if(d<bd){bd=d;b=i;}}if(bd>36)return q;return [V[b]+Nn[b]*off,V[b+1]+Nn[b+1]*off,V[b+2]+Nn[b+2]*off];};
  let b=0;for(let i=3;i<V.length;i+=3)if(V[i]>V[b])b=i;if(Math.abs(V[b]-LP.tip[0])<6)LP.tip=[V[b]+.06,V[b+1],V[b+2]];
  LP.tail=near(LP.tail,.1);const inG=(x,y,z)=>{if(!GB.box.length)return y<1.2;for(let j=0;j<GB.box.length;j++){const b=GB.box[j];if(x>b[0]-.3&&x<b[1]+.3&&z>b[2]-.3&&z<b[3]+.3&&y<(GB.top[j]||0)+.1)return true;}return y<.9;};LP.bcn=LP.bcn.map((q,i)=>{let y=null;for(let k=0;k<V.length;k+=3)if(Math.abs(V[k]-q[0])<.6&&Math.abs(V[k+2]-q[2])<1.5&&(!i||!inG(V[k],V[k+1],V[k+2]))&&(y===null||(i?V[k+1]<y:V[k+1]>y)))y=V[k+1];if(y===null||Math.abs(y-q[1])>4){const r=near(q,0);r[1]+=i?-.1:.1;return r;}return [q[0],y+(i?-.1:.1),q[2]];});LP.land=near(LP.land,.12);}
function equip(g,type){const GB=GEARB[type],LP=LTP[type];if(!GB||!LP)return;if(!LP.snap)ltSnap(g,LP,GB);g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert();
  const boxes=[],tops=[];for(let i=0;i<6;i++){const b=GB.box[i];boxes.push(b?new THREE.Vector4(b[0],b[1],b[2],b[3]):new THREE.Vector4(0,0,0,0));tops.push(0);}
  const e={type,gu:0,down:true,tops,boxes,L:[],t:Math.random()*5};g.userData.eq=e;
  g.children[0].traverse(m=>{if(!m.isMesh)return;const uGM=new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld);const mats=Array.isArray(m.material)?m.material:[m.material];
    const nm=mats.map(mt=>{const c=mt.clone();c.onBeforeCompile=sh=>{if(mt.userData.pt)paintSh(sh,mt.userData.pt);sh.uniforms.uGM={value:uGM};sh.uniforms.uGBox={value:boxes};sh.uniforms.uGTop={value:tops};
      sh.vertexShader='uniform mat4 uGM;varying vec3 vGL;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvGL=(uGM*vec4(transformed,1.0)).xyz;');
      sh.fragmentShader='uniform vec4 uGBox[6];uniform float uGTop[6];varying vec3 vGL;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nfor(int i=0;i<6;i++){vec4 b=uGBox[i];if(vGL.y<uGTop[i]&&vGL.x>b.x&&vGL.x<b.y&&vGL.z>b.z&&vGL.z<b.w)discard;}');};
      c.customProgramCacheKey=()=>mt.userData.pt?'gearp':'gear';return c;});m.material=Array.isArray(m.material)?nm:nm[0];});
  const sp=(c,p,k,base)=>{const s=new THREE.Sprite(lmat(c));s.position.set(...p);s.userData.keep=true;s.visible=false;g.add(s);const cs=new THREE.Sprite(lcore(c));cs.scale.setScalar(k==="land"?.22:.16);s.add(cs);let beam=null;if(k==="land"){beam=new THREE.Mesh(BEAMG,new THREE.MeshBasicMaterial({map:beamT,color:0xfff4dc,transparent:true,opacity:.2,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,side:THREE.DoubleSide}));beam.position.set(...p);beam.rotation.x=-PI/2+.04;beam.visible=false;beam.userData.keep=true;beam.raycast=()=>{};g.add(beam);}e.L.push({s,k,base,beam});};
  sp(0xff3a2a,LP.tip,'nav',.5);sp(0x3aff6a,[-LP.tip[0],LP.tip[1],LP.tip[2]],'nav',.5);sp(0xffffff,LP.tail,'nav',.4);
  sp(0xffffff,[LP.tip[0]-.15,LP.tip[1],LP.tip[2]-.1],'strobe',.9);sp(0xffffff,[-LP.tip[0]+.15,LP.tip[1],LP.tip[2]-.1],'strobe',.9);
  LP.bcn.forEach((q,i)=>sp(0xff2a1a,q,'bcn'+i,.8));sp(0xfff4dc,LP.land,'land',1.8);if(GEAR_COV.has(type))gearCov(g,e);}
// 2026-12-08: 기어 덮개 — 기어를 지우는 상자가 배 밑 동체까지 지워 구멍(열린 폭탄창처럼 보임)이 나던 B-2: 기어를 다 접으면 상자 둘레의 동체 높이를 재서 만든 덮개판이 그 자리를 막음
const GEAR_COV=new Set(['b2']);
function gearCov(g,e){const rc=new THREE.Raycaster(),body=g.children[0],up=new THREE.Vector3(0,1,0),N=8,mat=M(0x3b4044,.62,.3,{side:THREE.DoubleSide});e.cov=[];g.updateMatrixWorld(true);
  const belly=(x,z)=>{rc.set(g.localToWorld(new THREE.Vector3(x,-2,z)),up);const h=rc.intersectObject(body,true).map(q=>g.worldToLocal(q.point.clone()).y).filter(y=>y>.4)[0];return h;};
  for(const [x0,x1,z0,z1] of GEARB[e.type].box){const S=[];for(let i=0;i<=10;i++){const u=i/10;for(const [px,pz] of[[x0+(x1-x0)*u,z0-.3],[x0+(x1-x0)*u,z1+.3],[x0-.3,z0+(z1-z0)*u],[x1+.3,z0+(z1-z0)*u]]){const y=belly(px,pz);if(y!=null)S.push([px,pz,y]);}}if(S.length<4)continue;
    const geo=new THREE.PlaneGeometry(1,1,N,N),p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=x0+(p.getX(i)+.5)*(x1-x0),z=z0+(.5-p.getY(i))*(z1-z0);let ws=0,ys=0;for(const s of S){const w=1/Math.pow(Math.hypot(s[0]-x,s[1]-z)+.05,2);ws+=w;ys+=w*s[2];}p.setXYZ(i,x,ys/ws-.02,z);}
    geo.computeVertexNormals();const m=new THREE.Mesh(geo,mat);m.visible=false;m.castShadow=true;g.add(m);e.cov.push(m);}}
const landSpot=new THREE.SpotLight(0xfff2d8,0,700,.28,.5,1.2);landSpot.position.set(0,-100,0);scene.add(landSpot,landSpot.target);
let landBest=null,landBD=1e9;
function eqTick(J,dt){const g=J.g,e=g.userData.eq;if(!e)return;if(g.userData.whl&&e.gu<.9){const r=(J.v||0)*dt/.63;for(const w of g.userData.whl)w.rotation.x+=r;}const p=g.position,alt=p.y,on=!!((J.act||J.engT!=null)&&g.visible&&!J.done);e.t+=dt;
  let down=e.down;if(alt<1)down=true;else if(alt>2.5)down=!!(J.R&&!J.landed&&J.s>=J.m.path.ws[J.R.iBase]);e.down=down;
  e.gu=Math.max(0,Math.min(1,e.gu+(down?-1:1)*dt/(down?5:3)));if(g.userData.gearM){const gv=e.gu<.35;for(const q of g.userData.gearM)q.visible=gv;}const GB=GEARB[e.type];for(let i=0;i<GB.top.length;i++)e.tops[i]=GB.top[i]*e.gu-(e.gu<.01?5:0);if(e.cov)for(const c of e.cov)c.visible=e.gu>.96;
  const d=Math.hypot(p.x-camera.position.x,p.y-camera.position.y,p.z-camera.position.z),ft=e.t%1.4,fb=e.t%1.2,rw=on&&(alt>1||(J.v||0)>15);
  for(const L of e.L){let v=false,k=1;if(on){if(L.k==='nav')v=true;else if(L.k==='bcn0')v=fb<.22;else if(L.k==='bcn1')v=fb>.6&&fb<.82;else if(L.k==='strobe')v=rw&&(ft<.06||(ft>.18&&ft<.24));else if(L.k==='land'){v=(down||(J.R&&!J.landed&&alt<3000)||(!J.R&&alt<450))&&(alt>1||(J.v||0)>2);k=alt>1||(J.v||0)>12?1:.55;}}
    L.s.visible=v;if(v)L.s.scale.setScalar(Math.max(L.base*k*1.1,d*.0075*L.base*k*(L.k==='land'?2.6:1))*(L.k==='strobe'?1.6:1));if(L.beam){L.beam.visible=v;if(v)L.beam.material.opacity=(DAY?.05:.2)*k;}}   // 거리가 멀어도 점처럼 보이게 (화면 크기 거의 일정)
  if(on&&down&&(alt>1||(J.v||0)>12)&&d<landBD){landBD=d;landBest=g;}}
function landSpotTick(){if(landBest&&landBD<2500){const g=landBest,P=LTP[g.userData.eq.type].land;landSpot.position.copy(g.localToWorld(_pv.set(P[0],P[1],P[2]+.5)));landSpot.target.position.copy(g.localToWorld(_pv.set(0,-22,80)));landSpot.intensity=2.2;}else landSpot.intensity=0;landBest=null;landBD=1e9;}
function mkJet(src,extra,stores,ab,type){const g=new THREE.Group();const a=src.clone(true);a.visible=true;g.add(a);if(extra){const d=extra.clone(true);d.visible=true;g.add(d);}
  (stores||[]).forEach(n=>{if(STORE[n]){const q=STORE[n].clone(true);q.visible=true;g.add(q);}});if(type==='f15e')snugAll(g,'f15e');g.traverse(q=>{if(q.isMesh)q.castShadow=true;});scene.add(g);
  const J={g,m:{g,o:{},ab:addAB(g,ab),v:0,path:null}};J.m.ab.forEach(c=>c.userData.keep=true);if(extra)g.children[1].userData.doors=true;if(type){equip(g,type);canInit(J,type);}return J;}
