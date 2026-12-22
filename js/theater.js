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
const KR_TEX=(()=>{const W=1024,H=1280,px=(x,z)=>[(x-TH_X0)/(TH_X1-TH_X0)*W,(z-TH_Z0)/(TH_Z1-TH_Z0)*H];
  const t=canvasTex(W,H,(g)=>{g.fillStyle='#56603c';g.fillRect(0,0,W,H);
    for(let i=0;i<26000;i++){const x=TH_X0+Math.random()*(TH_X1-TH_X0),z=TH_Z0+Math.random()*(TH_Z1-TH_Z0),[a,b]=px(x,z);const hill=z<TH_FRONT(x)-6000||x>14000+z*.15,r=Math.random();
      g.fillStyle=hill?(r<.5?'#3f4a2c':r<.8?'#4a5533':'#56603a'):(r<.35?'#6b7347':r<.6?'#77764c':r<.8?'#5d6a3e':'#4c5834');g.fillRect(a,b,3+Math.random()*7,2+Math.random()*5);}
    for(const [,cx,cz,r] of TH_CITY){const [x,y]=px(cx,cz);for(let i=0;i<40;i++){g.fillStyle=['#8d8b85','#7b7a75','#9a968c'][i%3];const a=Math.random()*PI*2,d=Math.random()*r;g.fillRect(x+Math.cos(a)*d,y+Math.sin(a)*d,2+Math.random()*3,2+Math.random()*3);}}
    const river=(P,w)=>{g.strokeStyle='#3d6a86';g.lineWidth=w;g.lineJoin='round';g.beginPath();P.forEach((p,i)=>{const [x,y]=px(...p);i?g.lineTo(x,y):g.moveTo(x,y);});g.stroke();};
    river([[-45000,30000],[-30000,26000],[-18000,18000],[-8000,16000],[4000,22000],[16000,30000],[30000,36000]],2.5);
    river([[TH_E(4000)-500,4000],[48000,0],[38000,-6000],[30000,-4000],[22000,-9000]],2);
    river([[TH_W(-50000)+300,-50000],[-36000,-52000],[-26000,-58000],[-18000,-64000],[-8000,-72000]],2.2);
    river([[TH_E(-60000)-300,-60000],[20000,-66000],[8000,-72000],[-4000,-80000]],2);
    g.strokeStyle='rgba(160,60,40,.9)';g.lineWidth=4;g.beginPath();for(let x=TH_W(-26000);x<=TH_E(-26000);x+=1500){const [a,b]=px(x,TH_FRONT(x));x===TH_W(-26000)?g.moveTo(a,b):g.lineTo(a,b);}g.stroke();});
  t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.repeat.set(1/(TH_X1-TH_X0),1/(TH_Z1-TH_Z0));t.offset.set(-TH_X0/(TH_X1-TH_X0),TH_Z1/(TH_Z1-TH_Z0));return t;})();
const KR_LANDM=new THREE.MeshLambertMaterial({color:0xffffff,map:KR_TEX,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:4});
const KR_SEAM=new THREE.MeshLambertMaterial({color:0x1b3650,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:8});
function krShape(P,holes){const s=new THREE.Shape();P.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));
  (holes||[]).forEach(H=>{const h=new THREE.Path();H.forEach(([x,y],i)=>i?h.lineTo(x,y):h.moveTo(x,y));s.holes.push(h);});return s;}
{const add=(P,holes,y=-.3)=>{const m=new THREE.Mesh(new THREE.ShapeGeometry(krShape(P,holes)),KR_LANDM);m.rotation.x=-PI/2;m.position.y=y;m.receiveShadow=true;scene.add(m);return m;};
  add(TH_PTS,[[[-3490,-3490],[3490,-3490],[3490,3490],[-3490,3490]]]);   // 공군기지 잔디(7km 사각형) 자리는 비움 — 겹쳐 깜빡이지 않게
  for(const P of TH_ISL)add(P);
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(420000,360000),KR_SEAM);sea.rotation.x=-PI/2;sea.position.set(0,-.45,-30000);scene.add(sea);
  // 전선 완충지대 띠 (폭 500m)
  const dm=new THREE.MeshLambertMaterial({color:0x7a4e34,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
  for(let x0=TH_W(-26000);x0<TH_E(-26000);x0+=3000){const x1=Math.min(x0+3000,TH_E(-26000)),z0=TH_FRONT(x0),z1=TH_FRONT(x1),L=Math.hypot(x1-x0,z1-z0);
    const s=new THREE.Mesh(new THREE.PlaneGeometry(L+250,500),dm);s.rotation.set(-PI/2,0,-Math.atan2(z1-z0,x1-x0));s.position.set((x0+x1)/2,-.2,(z0+z1)/2);scene.add(s);}
  // 섬 산
  const im=new THREE.MeshLambertMaterial({color:0x3d4a2e});
  for(const [x,z,r,h] of[[-62000,-8000,2600,220],[48000,-52000,2000,180],[20000,58000,2600,160]]){const c=new THREE.Mesh(new THREE.ConeGeometry(r,h,12,1,true),im);c.position.set(x,h/2-1,z);scene.add(c);}}
// 산맥: 땅 안에 원뿔 수백 개(북쪽 적 지역 · 동쪽이 많음). 기지 · 적 기지 근처는 비움. InstancedMesh 하나로 그림
function krMountains(avoid){const N=700,geo=new THREE.ConeGeometry(1,1,7),mat=new THREE.MeshLambertMaterial({color:0xffffff});
  const im=new THREE.InstancedMesh(geo,mat,N),m4=new THREE.Matrix4(),col=new THREE.Color();let n=0;
  for(let k=0;k<6000&&n<N;k++){const x=-60000+Math.random()*125000,z=-110000+Math.random()*155000,r=450+Math.random()*1100;
    const p=z<-60000?.9:z<TH_FRONT(x)?.65:x>20000?.6:.2;if(Math.random()>p)continue;
    if(![[0,0],[r,0],[-r,0],[0,r],[0,-r]].every(([a,b])=>krLand(x+a,z+b)))continue;
    if(avoid.some(([ax,az,ar])=>Math.hypot(x-ax,z-az)<ar+r))continue;
    const h=r*(.22+Math.random()*.26);m4.makeRotationY(Math.random()*6.3);m4.scale(new THREE.Vector3(r,h,r));m4.setPosition(x,h/2-.5,z);im.setMatrixAt(n,m4);
    col.setHSL(.24+Math.random()*.05,.25+Math.random()*.12,.055+Math.random()*.04);im.setColorAt(n,col);n++;}
  im.count=n;im.frustumCulled=false;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;scene.add(im);}
// 전역 지도 이름표 (멀리 볼 때)
const KR_GEO=[['아 델 해',-66000,-30000],['카 론 만',44000,-40000],['솔 해',0,60000],['우 군 지 역',6000,8000],['드 레 반 연 방 (적)',-6000,-100000],['전 선 (완충지대)',-12000,TH_FRONT(-12000)+2200],
  ...TH_CITY.map(([n,x,z])=>[n,x,z])];
