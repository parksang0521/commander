/* ---------- 항공기 엄체호(HAS) — 흙을 덮은 콘크리트 아치 격납고 ---------- */
const HX=13,HZ=20,WALL=4,ARCH=5.6;     // 내부 반폭 · 반길이 · 수직벽 높이 · 아치 높이 (천장 최고 9.6m)
const FZ=19.4,FT=2;                     // 전면 콘크리트 파사드 안쪽 면 · 두께
const DZ=FZ+FT+.65;
// 07호 엄체호는 90° 돌려서 문이 동쪽을 봄: 겉모습만 그룹으로 돌리고(rot07), 충돌 · 상호작용 계산은 원래(07 기준) 좌표로 바꿔서 함
const R07=PI/2,C07=Math.cos(R07),S07=Math.sin(R07),DZ07=22;let ROT07=false;   // DZ07: 07호 엄체호를 남쪽으로 옮긴 거리 (제102전투비행대대 본부와 같은 줄)
const in07L=(lx,lz)=>Math.abs(lx)<30&&lz>-26&&lz<62;
const l07=(x,z)=>ROT07?[x*C07-(z-DZ07)*S07,x*S07+(z-DZ07)*C07]:[x,z];
function to07(x,z){if(!ROT07)return [x,z];const q=l07(x,z);return in07L(q[0],q[1])?q:[x,z];}
const _w07=new THREE.Vector3(),w07=v=>_w07.set(v.x*C07+v.z*S07,v.y,-v.x*S07+v.z*C07+DZ07);                     // 방폭문 중심 z
const archY=x=>WALL+ARCH*Math.sqrt(Math.max(0,1-(x/HX)**2));
function profile(sx=1,sy=1,n=44){const p=[[-HX*sx,0],[-HX*sx,WALL]];for(let i=1;i<n;i++){const t=i/n*PI;p.push([-HX*sx*Math.cos(t),WALL+ARCH*sy*Math.sin(t)]);}p.push([HX*sx,WALL],[HX*sx,0]);return p;}
function vault(p,z0,z1,mat,segZ=12){
  const pos=[],uv=[],idx=[],L=[0];
  for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
  const col=[],ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
  for(let j=0;j<=segZ;j++){const z=z0+(z1-z0)*j/segZ;p.forEach(([x,y],i)=>{pos.push(x,y,z);uv.push(L[i]/4,(z-z0)/4);const k=(.5+.5*ss(0,3.6,y))*(.72+.28*ss(0,2.5,z-z0));col.push(k,k,k);});}
  const n=p.length;for(let j=0;j<segZ;j++)for(let i=0;i<n-1;i++){const a=j*n+i,b=a+1,c=a+n,d=c+1;idx.push(a,c,b,b,c,d);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat);m.receiveShadow=true;scene.add(m);return m;
}
const shapeOf=p=>{const s=new THREE.Shape();p.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));return s;};

// 프리캐스트 콘크리트 질감 (4m 단위 이음매, 빗물 얼룩)
// 프리캐스트 콘크리트: 높이맵 하나에서 색 · 노멀맵을 함께 만듦 (패널 이음매, 기포 자국, 거푸집 타이 구멍)
function hmap(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='#808080';g.fillRect(0,0,w,h);fn(g,w,h);return c;}
function normalTex(hc,str){const w=hc.width,h=hc.height,sd=hc.getContext('2d').getImageData(0,0,w,h).data,o=new ImageData(w,h),d=o.data;
  const H=(x,y)=>sd[((((y+h)%h)*w)+((x+w)%w))*4];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=(H(x+1,y)-H(x-1,y))/255*str,dy=(H(x,y+1)-H(x,y-1))/255*str,l=Math.hypot(dx,dy,1),i=(y*w+x)*4;d[i]=(-dx/l*.5+.5)*255;d[i+1]=(dy/l*.5+.5)*255;d[i+2]=(1/l*.5+.5)*255;d[i+3]=255;}
  const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').putImageData(o,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t;}
const blotch=(g,w,h,n,cols,a)=>{for(let i=0;i<n;i++){const x=Math.random()*w,y=Math.random()*h,r=30+Math.random()*120,c=cols[i%cols.length],gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,c.replace('A',a));gr.addColorStop(1,c.replace('A',0));g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);}};
const bug=[...Array(260)].map(()=>[Math.random()*512,Math.random()*512,.5+Math.random()*1.3]);
const concH=hmap(512,512,(g,w,h)=>{
  blotch(g,w,h,34,['rgba(60,60,60,A)','rgba(200,200,200,A)'],.2);
  for(let i=0;i<42000;i++){const v=85+Math.random()*90|0;g.fillStyle=`rgba(${v},${v},${v},.25)`;g.fillRect(Math.random()*w,Math.random()*h,1.5,1.5);}
  g.fillStyle='#1e1e1e';bug.forEach(([x,y,r])=>{g.beginPath();g.arc(x,y,r,0,PI*2);g.fill();});
  const groove=hz=>[[0,4,45],[4,3,95],[-4,4,45],[-7,3,95]].forEach(([o,sz,v])=>{g.fillStyle=`rgb(${v},${v},${v})`;const q=o<0?(hz?h:w)+o:o;hz?g.fillRect(0,q,w,sz):g.fillRect(q,0,sz,h);});
  groove(true);groove(false);
  g.fillStyle='#333';for(const x of[128,384])for(const y of[128,384]){g.beginPath();g.arc(x,y,7,0,PI*2);g.fill();}
});
const concC=document.createElement('canvas');concC.width=concC.height=512;
{const g=concC.getContext('2d');g.fillStyle='#979994';g.fillRect(0,0,512,512);
  g.globalCompositeOperation='overlay';g.globalAlpha=.5;g.drawImage(concH,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;
  blotch(g,512,512,12,['rgba(128,118,100,A)','rgba(150,158,164,A)','rgba(90,92,88,A)'],.22);
  for(let i=0;i<12;i++){const y=Math.random()*512,hh=6+Math.random()*26,gr=g.createLinearGradient(0,y,0,y+hh);gr.addColorStop(0,'rgba(70,72,68,0)');gr.addColorStop(.5,'rgba(70,72,68,.14)');gr.addColorStop(1,'rgba(70,72,68,0)');g.fillStyle=gr;g.fillRect(0,y,512,hh);}
  g.fillStyle='rgba(45,45,45,.3)';bug.forEach(([x,y,r])=>{g.beginPath();g.arc(x,y,r*.8,0,PI*2);g.fill();});}
const concTex=rep=>{const t=new THREE.CanvasTexture(concC);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t;};
const concN=normalTex(concH,3.2),concN4=concN.clone();concN4.needsUpdate=true;concN4.repeat.set(.25,.25);
const vaultM=M(0xffffff,.93,.02,{envMapIntensity:.35,map:concTex(1),normalMap:concN,normalScale:new THREE.Vector2(.9,.9),side:THREE.DoubleSide,vertexColors:true});
const concM=M(0xffffff,.93,.02,{envMapIntensity:.35,map:concTex(.25),normalMap:concN4,normalScale:new THREE.Vector2(.9,.9)});

// 바닥
const FW=1040,FH=1600,P=(x,z)=>[(x+HX)*40,(z+HZ)*40];
const oil=[];for(let i=0;i<48;i++){const [a,b]=i<18?P((Math.random()-.5)*4,-6-Math.random()*6):i<28?P(-10.6+(Math.random()-.5)*2,(Math.random()-.5)*22):[Math.random()*FW,Math.random()*FH];
  oil.push([a,b,10+Math.random()*(i<28?40:80),i<28?.38:.16,.5+Math.random()*.5,Math.random()*PI]);}
function marks(g,C){
  g.strokeStyle=C('rgba(25,25,25,.85)');g.lineWidth=3;
  for(const x of[-4,4])for(const z of[-15,-6,3,12]){const [a,b]=P(x,z);g.beginPath();g.arc(a,b,7,0,PI*2);g.stroke();}
  g.fillStyle=C('#d9aa22');
  let [a,b]=P(-.08,-11);g.fillRect(a,b,6.4,30.2*40);
  [a,b]=P(-1.5,11.5);g.fillRect(a,b,120,10);
  g.setLineDash([40,26]);g.strokeStyle=C('#d9aa22');g.lineWidth=7;[a,b]=P(-7.5,-11.5);g.strokeRect(a,b,15*40,23.5*40);g.setLineDash([]);
  [a,b]=P(-12.6,-12.4);const bw=4.3*40,bh=25.2*40;
  g.fillStyle=C('#b8362b');g.fillRect(a,b,bw,12);g.fillRect(a,b+bh-12,bw,12);g.fillRect(a,b,12,bh);g.fillRect(a+bw-12,b,12,bh);
  g.fillStyle=C('rgba(235,235,230,.9)');for(let x=a;x<a+bw;x+=48){g.fillRect(x,b,24,12);g.fillRect(x,b+bh-12,24,12);}for(let y=b;y<b+bh;y+=48){g.fillRect(a,y,12,24);g.fillRect(a+bw-12,y,12,24);}
  g.save();[a,b]=P(-8.95,0);g.translate(a,b);g.rotate(-PI/2);g.fillStyle=C('#d9aa22');g.font='bold 40px sans-serif';g.textAlign='center';g.fillText('ARMAMENT STAGING · 무장 대기구역',0,0);g.restore();
  g.fillStyle=C('#d9aa22');g.textAlign='center';[a,b]=P(0,14.2);g.font='bold 48px sans-serif';g.fillText('STOP',a,b);
  [a,b]=P(-HX,18.4);g.fillStyle=C('#d9aa22');g.fillRect(a,b,FW,40);g.fillStyle=C('#1b1b1b');for(let x=-40;x<FW;x+=60){g.beginPath();g.moveTo(x,b+40);g.lineTo(x+30,b);g.lineTo(x+55,b);g.lineTo(x+25,b+40);g.fill();}
  g.fillStyle=C('#d9aa22');g.font='bold 44px sans-serif';[a,b]=P(0,17.2);g.fillText('방폭문 작동구역 · 문 개폐 중 진입 금지',a,b);
}
const oilShape=(g,fill)=>oil.forEach(([x,y,r,al,ry,rot])=>{const gr=g.createRadialGradient(x,y,0,x,y,r);fill(gr,al);g.fillStyle=gr;g.beginPath();g.ellipse(x,y,r,r*ry,rot,0,PI*2);g.fill();});
const floorH=hmap(FW,FH,(g,w,h)=>{
  blotch(g,w,h,40,['rgba(60,60,60,A)','rgba(200,200,200,A)'],.16);
  for(let i=0;i<70000;i++){const v=80+Math.random()*96|0;g.fillStyle=`rgba(${v},${v},${v},.3)`;g.fillRect(Math.random()*w,Math.random()*h,2,2);}
  g.fillStyle='#262626';for(let x=0;x<=w;x+=173)g.fillRect(x-2,0,4,h);for(let y=0;y<=h;y+=200)g.fillRect(0,y-2,w,4);
  g.strokeStyle='rgba(35,35,35,.85)';g.lineWidth=1.3;for(let i=0;i<16;i++){let x=Math.random()*w,y=Math.random()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<12;k++){x+=(Math.random()-.5)*34;y+=(Math.random()-.5)*34;g.lineTo(x,y);}g.stroke();}
});
const floorC=document.createElement('canvas');floorC.width=FW;floorC.height=FH;
{const g=floorC.getContext('2d');g.fillStyle='#7a7d7c';g.fillRect(0,0,FW,FH);
  g.globalCompositeOperation='overlay';g.globalAlpha=.55;g.drawImage(floorH,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;
  blotch(g,FW,FH,36,['rgba(98,100,96,A)','rgba(140,141,136,A)','rgba(112,104,92,A)'],.22);
  for(const [x,z0] of [[0,6],[-1.62,-2],[1.62,-2]]){const [a,b0]=P(x,z0);for(let i=0;i<6;i++){g.strokeStyle=`rgba(22,22,22,${.04+Math.random()*.06})`;g.lineWidth=8+Math.random()*12;g.beginPath();g.moveTo(a+(Math.random()-.5)*14,b0);g.bezierCurveTo(a+(Math.random()-.5)*30,b0+300,a+(Math.random()-.5)*40,FH-300,a+(Math.random()-.5)*60,FH);g.stroke();}}
  oilShape(g,(gr,al)=>{gr.addColorStop(0,`rgba(26,22,16,${al})`);gr.addColorStop(.7,`rgba(26,22,16,${al*.6})`);gr.addColorStop(1,'rgba(26,22,16,0)');});
  marks(g,c=>c);
  for(let i=0;i<16000;i++){g.fillStyle=`rgba(120,122,120,${.25+Math.random()*.35})`;g.fillRect(Math.random()*FW,Math.random()*FH,2+Math.random()*3,2);}
}
const roughC=document.createElement('canvas');roughC.width=FW;roughC.height=FH;
{const g=roughC.getContext('2d');g.fillStyle='rgb(176,176,176)';g.fillRect(0,0,FW,FH);
  blotch(g,FW,FH,40,['rgba(120,120,120,A)','rgba(215,215,215,A)'],.4);
  {const [a]=P(0,0),gr=g.createLinearGradient(a-120,0,a+120,0);gr.addColorStop(0,'rgba(120,120,120,0)');gr.addColorStop(.5,'rgba(120,120,120,.6)');gr.addColorStop(1,'rgba(120,120,120,0)');g.fillStyle=gr;g.fillRect(a-120,0,240,FH);}
  oilShape(g,(gr,al)=>{gr.addColorStop(0,`rgba(40,40,40,${Math.min(1,al*2.4)})`);gr.addColorStop(1,'rgba(40,40,40,0)');});
  marks(g,()=>'rgb(115,115,115)');}
const tx=(c,srgb)=>{const t=new THREE.CanvasTexture(c);if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t;};
const floor=new THREE.Mesh(new THREE.PlaneGeometry(HX*2,HZ*2),new THREE.MeshStandardMaterial({map:tx(floorC,true),normalMap:normalTex(floorH,2.4),normalScale:new THREE.Vector2(.7,.7),roughnessMap:tx(roughC),roughness:1,metalness:0,envMapIntensity:.45}));
floor.rotation.x=-PI/2;floor.receiveShadow=true;scene.add(floor);
box(HX*2,.02,FT+1.4,M(0x6b6d6e,.85,.05),0,-.005,FZ+FT/2+.6).receiveShadow=true;

// 아치 볼트 + 뒷벽 + 전면 파사드 + 흙 덮개
vault(profile(),-HZ,FZ,vaultM,24);
const back=new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(profile())),concM);back.position.z=-HZ;back.receiveShadow=true;scene.add(back);
const grassTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#2e3a22';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const c=['#3b4a2a','#26301c','#4a4a2c','#334126'][i%4];g.fillStyle=c;g.fillRect(Math.random()*w,Math.random()*h,2,3);}},[10,10]);
const grassM=M(0xffffff,1,0,{map:grassTex});

// 내벽 하단 도장 띠 · 천장 덕트 · 케이블 트레이
const lowM=M(0x3d4247,.8,.1),yM=M(0xe3b21f,.6,.1),steelM=M(0x6d737a,.5,.6);
for(const sx of[-1,1]){box(.04,1.3,HZ+FZ,lowM,sx*(HX-.03),.65,(FZ-HZ)/2);box(.05,.1,HZ+FZ,yM,sx*(HX-.04),1.35,(FZ-HZ)/2);}
box(HX*2-.1,1.3,.04,lowM,0,.65,-HZ+.03);box(HX*2-.1,.1,.05,yM,0,1.35,-HZ+.04);
{const d=cyl(.42,.42,HZ+FZ,M(0x8b9096,.45,.6),20);d.rotation.x=PI/2;d.position.set(0,archY(0)-.55,(FZ-HZ)/2);scene.add(d);
  for(let z=-18;z<=18;z+=4){const r=cyl(.44,.44,.08,steelM,20);r.rotation.x=PI/2;r.position.set(0,archY(0)-.55,z);scene.add(r);}}
for(const sx of[-1,1])box(.45,.07,HZ+FZ,steelM,sx*8.6,archY(8.6)-.25,(FZ-HZ)/2);

// 뒷벽: 배기 그릴 · 표지
{box(6.4,2.6,.25,M(0x23272c,.7,.5),0,2.4,-HZ+.13);for(let y=1.3;y<3.6;y+=.28)box(6.2,.06,.12,steelM,0,y,-HZ+.3);
  const t=canvasTex(1024,220,(g,w,h)=>{g.fillStyle='#1d2a20';g.fillRect(0,0,w,h);g.fillStyle='#e3b21f';g.fillRect(0,h-14,w,14);g.fillStyle='#fff';g.font='bold 76px sans-serif';g.textAlign='center';g.fillText('HAS 07 · 항공기 엄체호',w/2,92);g.font='bold 40px sans-serif';g.fillStyle='#e3b21f';g.fillText('무장 취급은 2인 1조 · 안전핀 제거는 이륙 직전',w/2,164);});
  const bn=new THREE.Mesh(new THREE.PlaneGeometry(12,2.6),new THREE.MeshBasicMaterial({map:t}));bn.position.set(0,6.6,-HZ+.06);scene.add(bn);}

/* ---------- 방폭문 (좌우로 미끄러지는 강철 문) ---------- */
function doorTex(txt){return canvasTex(512,400,(g,w,h)=>{g.fillStyle='#4b5537';g.fillRect(0,0,w,h);
  const cs=['#2f3824','#6a5b3c','#5a6942','#3c4a2c'];for(let i=0;i<46;i++){g.fillStyle=cs[i%4];g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,30+Math.random()*70,16+Math.random()*34,Math.random()*PI,0,PI*2);g.fill();}
  g.fillStyle='rgba(0,0,0,.28)';for(let y=0;y<h;y+=44)g.fillRect(0,y,w,4);for(let x=0;x<w;x+=128)g.fillRect(x,0,3,h);
  g.fillStyle='rgba(235,235,225,.9)';g.font='bold 150px sans-serif';g.textAlign='center';g.fillText(txt,w/2,h*.62);});}
const steelTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#6f757b';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=32){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x,0,5,h);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(x+5,0,2,h);}g.fillStyle='rgba(0,0,0,.3)';g.fillRect(0,h/2,w,6);},[3,3]);
const doorEdge=M(0x3a3f44,.6,.6);
// ---- 이글루형 엄체호 외형 (영국 공군 HAS처럼 맨 콘크리트 아치, 앞면은 아치 링 + 좌우로 미끄러지는 아치 반쪽 문)
const OUTR=15.2,OUTH=12,LEAF=HX+.45;
const OUTP=(()=>{const p=[];for(let i=0;i<=40;i++){const a=PI-PI*i/40;p.push([OUTR*Math.cos(a),Math.max(0,OUTH*Math.sin(a))]);}return p;})();
const shellM=M(0xffffff,.95,.02,{envMapIntensity:.3,map:concTex(1),normalMap:concN,normalScale:new THREE.Vector2(.9,.9),vertexColors:true,side:THREE.DoubleSide});
const camoT=(()=>{const t=doorTex('');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/9,1/7);return t;})();
const leafGeo=[-1,1].map(sx=>{const sh=new THREE.Shape(),X=x=>sx*x;sh.moveTo(0,0);sh.lineTo(X(LEAF),0);for(let i=0;i<=24;i++){const x=LEAF-LEAF*i/24,cx=Math.min(x,HX-.01);sh.lineTo(X(x),archY(cx)+.45);}sh.closePath();
  const g=new THREE.ExtrudeGeometry(sh,{depth:1.2,bevelEnabled:false,curveSegments:2});g.translate(0,0,-.6);return g;});
const leafFront=M(0xffffff,.8,.25,{map:camoT}),leafSide=M(0x3a3f44,.6,.6);
// 모든 이글루 엄체호 문 (사령관 그림대로): 얇은 철판(엄체호 바깥 아치와 똑같은 반원을 반씩 나눈 두 짝) + 그 앞의 곧은 철 골조.
// 한 짝마다 세로 띠 3줄(옆에서 보면 직각삼각형: 세운 철판 · 바닥 받침판 · 곧은 빗변) + 가로 띠 2줄(곧은 토막을 이어 곡면처럼) → 앞에서 보면 3×3 격자
// 닫으면 엄체호 앞면을 꼭대기까지 덮고, 열면 좌우로 미끄러져 입구 가장자리까지만 비켜남
const CAPD=6,DOMT=.35,CAPW=HX+.1;
function mergeG(gs){const L=gs.map(g0=>g0.index?g0.toNonIndexed():g0),n=L.reduce((s,g)=>s+g.attributes.position.count,0),uvOK=L.every(g=>g.attributes.uv),cOK=L.every(g=>g.attributes.color),col=cOK?new Float32Array(n*3):null;
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=uvOK?new Float32Array(n*2):null;let o=0;
  for(const g of L){const c=g.attributes.position.count;pos.set(g.attributes.position.array,o*3);if(g.attributes.normal)nor.set(g.attributes.normal.array,o*3);if(uv)uv.set(g.attributes.uv.array,o*2);if(col)col.set(g.attributes.color.array,o*3);o+=c;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));if(uv)g.setAttribute('uv',new THREE.BufferAttribute(uv,2));if(col)g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeBoundingSphere();return g;}
// 렉 줄이기: 움직이지 않는 부품을 재질별로 한 덩어리로 합침 (문짝 등 keep에 든 것은 그대로)
function bakeStatic(G,keep){G.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(G.matrixWorld).invert(),B=new Map();
  G.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||Array.isArray(o.material)||!o.visible)return;for(let p=o;p&&p!==G;p=p.parent)if(keep.has(p)||!p.visible)return;
    const k=o.material.uuid+(o.castShadow?'c':'')+(o.receiveShadow?'r':'')+(o.renderOrder||0);let b=B.get(k);if(!b)B.set(k,b={m:o.material,cs:o.castShadow,rs:o.receiveShadow,o:[]});b.o.push(o);});
  for(const b of B.values()){if(b.o.length<2||(b.m.vertexColors&&!b.o.every(o=>o.geometry.attributes.color)))continue;const gs=b.o.map(o=>o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld)));
    const m=new THREE.Mesh(mergeG(gs),b.m);m.castShadow=b.cs;m.receiveShadow=b.rs;G.add(m);b.o.forEach(o=>o.parent.remove(o));}}
function bar(a,b,w){const d=new THREE.Vector3().subVectors(b,a),L=d.length(),g=new THREE.BoxGeometry(w,w,L);const m=new THREE.Matrix4().lookAt(new THREE.Vector3(),d,Math.abs(d.y)/L>.99?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0));m.setPosition(a.clone().add(b).multiplyScalar(.5));g.applyMatrix4(m);return g;}
const capGeo=[-1,1].map(sx=>{const V=(x,y,z)=>new THREE.Vector3(x,y,z),yt=x=>OUTH*Math.sqrt(Math.max(0,1-(x/OUTR)**2));
  const sh=new THREE.Shape();sh.moveTo(0,0);for(let i=0;i<=28;i++){const a=PI/2*i/28;sh.lineTo(sx*OUTR*Math.cos(a),OUTH*Math.sin(a));}sh.closePath();
  const plate=new THREE.ExtrudeGeometry(sh,{depth:DOMT,bevelEnabled:false,curveSegments:2});
  const RX=[.23/OUTR,.37,.63].map(f=>sx*f*OUTR),T=[];   // 첫 세로 띠는 문짝 맨 끝: 닫으면 양쪽 띠가 딱 붙음
  const fs=new THREE.Shape();fs.moveTo(0,DOMT);fs.lineTo(sx*OUTR,DOMT);fs.lineTo(RX[2]+sx*.3,DOMT+CAPD);fs.lineTo(0,DOMT+CAPD);fs.closePath();
  const foot=new THREE.ExtrudeGeometry(fs,{depth:.3,bevelEnabled:false,curveSegments:2});foot.rotateX(PI/2);foot.translate(0,.3,0);T.push(foot);
  for(const x of RX){const h=yt(x);   // 세로 띠: 속이 빈 직각삼각형 뼈대 (판에 붙은 세로 기둥 + 곧은 빗변, 바닥은 발판)
    T.push(bar(V(x,.15,DOMT+.2),V(x,h-.1,DOMT+.2),.4),bar(V(x,h,DOMT),V(x,.15,DOMT+CAPD),.45));}
  for(const f of[.34,.66]){const P=RX.map(x=>V(x,f*yt(x),DOMT+CAPD*(1-f))),ye=f*yt(RX[2])*.62,E=V(sx*OUTR*Math.sqrt(1-(ye/OUTH)**2)-sx*.3,ye,DOMT+.15);   // 가로 띠: 곧은 토막 3개
    T.push(bar(P[0],P[1],.4),bar(P[1],P[2],.4),bar(P[2],E,.4));}
  return {plate,rib:mergeG(T)};});
const concM2=concM.clone();concM2.side=THREE.DoubleSide;   // 앞 테두리: 옆에서도 보이게 양면
const capM=M(0xd6d0bf,.85,.12),capRibM=M(0xb4ad9b,.6,.4);
function stencil(txt,w,h){return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:canvasTex(256,128,(g,W,H)=>{g.clearRect(0,0,W,H);g.fillStyle='rgba(235,235,225,.92)';g.font='bold 96px sans-serif';g.textAlign='center';g.fillText(txt,W/2,98);}),transparent:true,depthWrite:false}));}
function iglooExt(no,dome=true){   // 원점 기준으로 짓고(captureInto로 묶어) 옮김. 반환: 문짝 2개
  vault(OUTP,-HZ-1.6,FZ,shellM,10);
  const cap=new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(OUTP)),concM);cap.position.z=-HZ-1.6;cap.rotation.y=PI;cap.receiveShadow=true;scene.add(cap);
  const ip=profile().slice().sort((a,b)=>0);const inner=(ip[0][0]<ip[ip.length-1][0]?ip.slice().reverse():ip);const fs=shapeOf([...OUTP,...inner]);   // 바깥 아치 → 안쪽 아치 역순: 구멍 없는 C자 단면
  const f=new THREE.Mesh(new THREE.ExtrudeGeometry(fs,{depth:dome?DZ-FZ-.04:FT,bevelEnabled:false,curveSegments:2}),concM2);f.position.z=FZ;f.castShadow=f.receiveShadow=true;scene.add(f);   // 돔형 문: 앞 테두리를 철판 바로 뒤까지 늘려 옆 틈을 막음
  box(OUTR*2+1.2,.5,FT+2.6,concM,0,.2,FZ+FT/2-.2).receiveShadow=true;                  // 기초 띠
  const PX=dome?29.2:27.6;box(PX*2,.06,.35,steelM,0,.03,DZ);for(const sx of[-1,1]){box(.5,2.2,.5,M(0x4a5056,.6,.5),sx*PX,1.1,DZ);box(.55,.5,.55,M(0xe3b21f,.6,.2),sx*PX,2.4,DZ);}
  const n=stencil(no,3.2,1.6);n.position.set(0,archY(0)+1.15,(dome?DZ-.04:FZ+FT)+.03);scene.add(n);
  if(dome)return [-1,1].map((sx,i)=>{const L=new THREE.Group(),c=capGeo[i];L.position.set(0,0,DZ);scene.add(L);for(const [g,m] of[[c.plate,capM],[c.rib,capRibM]]){const q=new THREE.Mesh(g,m);q.castShadow=q.receiveShadow=true;L.add(q);}
    const t=stencil(sx<0?'HAS':no,3.4,1.7);t.position.set(sx*6.4,3.4,DOMT+.03);L.add(t);return L;});
  return [-1,1].map((sx,i)=>{const m=new THREE.Mesh(leafGeo[i],[leafFront,leafSide]);m.position.set(0,0,DZ);m.castShadow=m.receiveShadow=true;scene.add(m);
    const t=stencil(sx<0?'HAS':no,3.4,1.7);t.position.set(sx*6.7,3.6,.61);m.add(t);box(.2,.5,1.3,M(0xe3b21f,.6,.2),sx*(LEAF-.2),.35,0,m);return m;});}
const leaves=iglooExt('07');
let door=0,doorT=0,lastHorn=0;const DOOR_TIME=9;
const beaconM=new THREE.MeshStandardMaterial({color:0x3a2200,emissive:0xff9a1a,emissiveIntensity:0});
const BEACON_ON=4.5;
[[-11.6,5.3,FZ-.15],[11.6,5.3,FZ-.15],[-10.6,8.3,FZ+FT+.25],[10.6,8.3,FZ+FT+.25]].forEach(([x,y,z])=>{const b=new THREE.Mesh(new THREE.SphereGeometry(.2,12,8),beaconM);b.position.set(x,y,z);scene.add(b);box(.3,.15,.3,steelM,x,y-.2,z);});
const beaconL=new THREE.PointLight(0xff9a1a,0,20,2);beaconL.position.set(0,6,FZ-1.5);scene.add(beaconL);
// 문 제어반 (안쪽 · 바깥쪽)
// 문 제어반: 문 양옆에 세운 노란 기둥형 제어반 (안쪽 2 · 바깥쪽 2), 불 켜진 표지 위에 달림
const panelM=M(0xe3b21f,.5,.3),panelDk=M(0x23262a,.5,.4);
const hazT=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#e3b21f';g.fillRect(0,0,w,h);g.fillStyle='#151515';for(let i=-w;i<w*2;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i+16,0);g.lineTo(i+16-h,h);g.lineTo(i-h,h);g.fill();}});
const signT=canvasTex(512,200,(g,w,h)=>{g.fillStyle='#0f1a12';g.fillRect(0,0,w,h);g.strokeStyle='#e3b21f';g.lineWidth=8;g.strokeRect(6,6,w-12,h-12);g.fillStyle='#fff';g.font='bold 66px sans-serif';g.textAlign='center';g.fillText('격납고 문',w/2,88);g.fillStyle='#e3b21f';g.font='bold 38px sans-serif';g.fillText('HANGAR DOOR · E',w/2,152);});
const signM=new THREE.MeshBasicMaterial({map:signT});signM.color.multiplyScalar(1.5);
const statusM=new THREE.MeshStandardMaterial({color:0x332200,emissive:0xffa21a,emissiveIntensity:.3});
const PANELS=[[-11.2,18.0,PI],[11.2,18.0,PI],[-15.5,24.6,0],[15.5,24.6,0]];
function panel(x,z,ry){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);
  box(.22,1.0,.22,M(0xffffff,.6,.3,{map:hazT}),0,.5,0,g);
  box(1.0,.8,.34,panelM,0,1.4,0,g);box(.86,.62,.02,panelDk,0,1.4,.18,g);
  for(const [t,xx,c,e] of [['열기',-.2,0x1f8a3c,0x2ecc55],['닫기',.2,0x8a1f1a,0xe8392d]]){
    const b=cyl(.1,.1,.08,new THREE.MeshStandardMaterial({color:c,emissive:e,emissiveIntensity:1.4}),20);b.rotation.x=PI/2;b.position.set(xx,1.45,.22);g.add(b);
    const lt=canvasTex(128,48,(q,w,h)=>{q.fillStyle='#23262a';q.fillRect(0,0,w,h);q.fillStyle='#fff';q.font='bold 32px sans-serif';q.textAlign='center';q.fillText(t,w/2,36);});
    const l=new THREE.Mesh(new THREE.PlaneGeometry(.26,.1),new THREE.MeshBasicMaterial({map:lt}));l.position.set(xx,1.24,.192);g.add(l);}
  box(.06,.42,.06,panelDk,0,1.98,0,g);
  const s=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.43),signM);s.position.set(0,2.3,0);g.add(s);const s2=s.clone();s2.rotation.y=PI;g.add(s2);
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.1,12,8),statusM);lamp.position.set(0,1.92,.06);g.add(lamp);
  shadows(g);}
PANELS.forEach(([x,z,r])=>panel(x,z,r));


/* 조명 */
const hemi=new THREE.HemisphereLight(0xbcd0ea,0x4a4436,.16);scene.add(hemi);
const lampM=new THREE.MeshStandardMaterial({color:0xfff6e0,emissive:0xfff2d6,emissiveIntensity:2.6});
const hazeA=canvasTex(4,128,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#fff');gr.addColorStop(.25,'#777');gr.addColorStop(1,'#000');g.fillStyle=gr;g.fillRect(0,0,w,h);});
const hazeM=new THREE.MeshBasicMaterial({color:0xffe9cc,alphaMap:hazeA,transparent:true,opacity:.045,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
const housM=M(0x3b4046,.5,.6);
for(const x of[-5,5])for(const z of[-14,-5,4,13]){const y=archY(x),g=new THREE.Group();g.position.set(x,y-.32,z);g.rotation.z=-x/HX*.45;scene.add(g);
  box(.62,.16,2.5,housM,0,.07,0,g);box(.5,.04,2.36,lampM,0,-.03,0,g);
  const hh=y-.45,c=new THREE.Mesh(new THREE.CylinderGeometry(.3,2.4,hh,20,1,true),hazeM);c.position.set(x,hh/2,z);scene.add(c);}
for(const x of[-5,5])for(const z of[-10,1,12]){const p=new THREE.PointLight(0xffeed6,.62,20,1.8);p.position.set(x,archY(x)-.8,z);scene.add(p);}
const spot=new THREE.SpotLight(0xfff4e4,1.6,48,.95,.55,1);spot.position.set(3,8.7,5);spot.target.position.set(0,0,0);
spot.castShadow=true;spot.shadow.mapSize.set(2048,2048);spot.shadow.bias=-.0004;spot.shadow.camera.near=2;spot.shadow.camera.far=32;scene.add(spot,spot.target);
const spot2=new THREE.SpotLight(0xffe8c4,1.4,26,.75,.6,1);spot2.position.set(-9,7.4,-1);spot2.target.position.set(-10.6,0,0);scene.add(spot2,spot2.target);
box(1.2,.14,1.2,lampM,3,archY(3)-.25,5);box(1.2,.14,1.2,lampM,-9,archY(9)-.25,-1);

/* ---------- 공군기지: 엄체호 줄 · 계류장 · 유도로 · 활주로 · 관제탑 · 주변 산 ---------- */
const extBoxes=[];                                   // 바깥 충돌 상자 [x0,x1,z0,z1]
const SHELTERS=[{x:0,z:0,hd:0,c:1,s:0,own:true,open:false,no:'07',lw:CAPW}];
const RWZ=262,RWL=2800,RWW=45,TWZ=150,LANEZ=66;
const LCX=[-1290,-1258,-1226,-1194],LCZ1=177,LCZ=192,LCZ2=208,LCHD=Math.atan2(-18,15);   // 라스트 찬스 구역
const LCC=[];   // 라스트 찬스 칸별 정비사
const tileTex=(w,h,draw,rx,ry)=>canvasTex(w,h,draw,[rx,ry]);
const speck=(g,w,h,n,a)=>{for(let i=0;i<n;i++){const v=Math.random()<.5?0:255;g.fillStyle=`rgba(${v},${v},${v},${Math.random()*a})`;g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2.5,1+Math.random()*2.5);}};
const stain=(g,w,h,n,col,a)=>{for(let i=0;i<n;i++){const x=Math.random()*w,y=Math.random()*h,r=10+Math.random()*60,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col.replace('A',a));gr.addColorStop(1,col.replace('A',0));g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);}};
const concDraw=(g,w,h)=>{g.fillStyle='#8a8c89';g.fillRect(0,0,w,h);speck(g,w,h,7000,.1);stain(g,w,h,14,'rgba(60,58,52,A)',.18);g.fillStyle='rgba(40,40,40,.55)';g.fillRect(0,0,w,3);g.fillRect(0,0,3,h);};
const asphDraw=(g,w,h)=>{g.fillStyle='#34363a';g.fillRect(0,0,w,h);for(let i=0;i<22000;i++){const v=Math.random()<.5?20:120;g.fillStyle=`rgba(${v},${v},${v+4},${Math.random()*.18})`;g.fillRect(Math.random()*w,Math.random()*h,1,1);}stain(g,w,h,10,'rgba(18,18,20,A)',.22);};
const PVI={},PVM=new Map();   // 2026-12-13: 바닥 무늬는 종류마다 3장만 그려 돌려 쓰고, 같은 반복 수의 재질은 공유 (예전엔 조각마다 새로 그려 로딩이 수 초 늦었음)
function pvMat(k,draw,rx,ry){const qx=Math.max(.5,Math.round(rx*2)/2),qy=Math.max(.5,Math.round(ry*2)/2),key=k+qx+'x'+qy;let m=PVM.get(key);if(m)return m;
  const I=PVI[k]||(PVI[k]=[0,1,2].map(()=>{const c=document.createElement('canvas');c.width=c.height=256;draw(c.getContext('2d'),256,256);return c;}));
  const t=new THREE.CanvasTexture(I[PVM.size%3]);t.encoding=THREE.sRGBEncoding;t.anisotropy=renderer.capabilities.getMaxAnisotropy();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(qx,qy);
  m=M(0xffffff,.9,0,{map:t});PVM.set(key,m);return m;}
const concMat=(w,d)=>pvMat('c',concDraw,w/7.5,d/7.5);
const asphMat=(w,d)=>pvMat('a',asphDraw,w/5,d/5);
// 블록 통째로 옮기기: fn 안에서 scene에 추가된 물체 · 충돌 상자 · 포장 기록을 (dx,dz)만큼 이동
function shiftBlk(dx,dz,fn){const n=scene.children.length,e=extBoxes.length,p=PAVES.length;fn();for(let i=n;i<scene.children.length;i++){const o=scene.children[i];o.position.x+=dx;o.position.z+=dz;}for(const A of[[extBoxes,e],[PAVES,p]])for(let i=A[1];i<A[0].length;i++){const b=A[0][i];b[0]+=dx;b[1]+=dx;b[2]+=dz;b[3]+=dz;}}
const PAVES=[];function pave(cx,cz,w,d,mat,y){PAVES.push([cx-w/2,cx+w/2,cz-d/2,cz+d/2]);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat);m.rotation.x=-PI/2;m.position.set(cx,y,cz);m.receiveShadow=true;scene.add(m);return m;}
const yLineM=M(0xd2a21c,.7,0),wLineM=M(0xe8e8e4,.7,0);
function line(x0,z0,x1,z1,wd,mat,y=.012){const dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz);const m=new THREE.Mesh(new THREE.PlaneGeometry(wd,L),mat);m.rotation.x=-PI/2;m.rotation.z=Math.atan2(-dx,-dz);m.position.set((x0+x1)/2,y,(z0+z1)/2);m.receiveShadow=true;scene.add(m);return m;}
function decal(tex,cx,cz,w,d,ry,y=.014){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),M(0xffffff,.75,0,{map:tex,transparent:true,depthWrite:false}));m.rotation.x=-PI/2;m.rotation.z=ry;m.position.set(cx,y,cz);m.receiveShadow=true;scene.add(m);return m;}
function inst(geo,mat,list,shadow){const m=new THREE.InstancedMesh(geo,mat,list.length),o=new THREE.Object3D();list.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.rotation.set(0,a[3]||0,0);o.scale.set(a[4]||1,a[5]||a[4]||1,a[4]||1);o.updateMatrix();m.setMatrixAt(i,o.matrix);});m.castShadow=!!shadow;m.receiveShadow=true;scene.add(m);return m;}

