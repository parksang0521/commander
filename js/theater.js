/* ---------- 2026-12-12: 한반도 전구(戰區) 지도 ----------
   실제 경위도를 게임 좌표로 바꿔 한반도 · 주변 바다 · 섬 · 휴전선을 만든다. 1 게임 m ≈ 실제 7.8 m (경도 1° = 11,319 m, 위도 1° = 14,231 m).
   기준점(0,0) = 공군기지 = 제11전투비행단(대구) 북위 35.9° 동경 128.66° (2026-12-12 대구로 이전). 북쪽이 -z, 동쪽이 +x.
   공군기지 = 가운데 · 전방 포병대대 = 휴전선 바로 아래 · 항모전단 = 동해 가운데(울릉도 남동쪽) · 합동참모본부 지하 벙커 = 후방 */
const KR_KX=11319,KR_KZ=14231,KR_LO=128.66,KR_LA=35.9;
function krXZ(lon,lat){return [(lon-KR_LO)*KR_KX,-(lat-KR_LA)*KR_KZ];}
// 해안선 (경도, 위도) — 신의주에서 서해안을 따라 남쪽 → 남해안 → 동해안 → 두만강 하구
const KR_COAST=[[124.37,40.09],[124.62,39.82],[124.95,39.72],[125.25,39.62],[125.52,39.55],[125.45,39.33],[125.38,39.08],[125.15,38.85],[125.08,38.68],[124.92,38.45],[124.72,38.15],[124.98,37.92],[125.35,37.82],[125.62,37.72],[125.95,37.78],[126.25,37.73],[126.45,37.72],
  [126.55,37.62],[126.6,37.47],[126.65,37.3],[126.8,37.0],[126.55,36.98],[126.3,36.95],[126.12,36.82],[126.2,36.62],[126.35,36.45],[126.52,36.25],[126.62,36.02],[126.68,35.92],[126.55,35.78],[126.45,35.62],[126.48,35.45],[126.38,35.25],[126.3,35.08],[126.38,34.85],[126.25,34.72],[126.15,34.55],[126.35,34.38],[126.55,34.3],
  [126.8,34.45],[127.05,34.6],[127.25,34.52],[127.45,34.48],[127.6,34.65],[127.75,34.72],[127.9,34.85],[128.05,34.88],[128.25,34.85],[128.45,34.82],[128.6,34.72],[128.72,34.95],[128.85,35.05],[129.05,35.05],[129.2,35.17],[129.32,35.35],[129.42,35.5],[129.48,35.75],[129.55,36.0],[129.58,36.08],[129.42,36.05],[129.38,36.25],[129.42,36.5],[129.42,36.8],[129.33,37.05],[129.2,37.35],[129.08,37.55],[128.92,37.8],[128.75,38.0],[128.6,38.2],[128.45,38.45],[128.35,38.62],
  [128.2,38.8],[128.0,39.0],[127.7,39.1],[127.5,39.2],[127.45,39.35],[127.55,39.55],[127.6,39.75],[127.9,39.85],[128.2,39.98],[128.6,40.15],[128.95,40.4],[129.25,40.65],[129.65,40.85],[129.75,41.1],[129.75,41.45],[129.85,41.75],[130.1,42.05],[130.4,42.3],[130.68,42.3]];
// 대륙(러시아 연해주 · 만주 · 랴오둥반도)은 한반도와 이어 붙여 한 덩어리 땅으로
const KR_MAIN=[...KR_COAST,[130.85,42.55],[131.3,42.85],[131.9,43.1],[132.4,42.85],[133.2,42.7],[134.5,43.2],[136,44.2],[137.5,45.6],[140,48],[116,48],[116,40.9],[119.5,39.8],[121.0,40.9],[121.2,39.5],[121.25,38.8],[121.7,39.05],[122.3,39.4],[122.9,39.7],[123.5,39.8],[124.0,39.85]];
const KR_SHANDONG=[[116,37.5],[118,37.3],[119,37.2],[120.3,37.7],[121.6,37.45],[122.7,37.4],[122.5,36.9],[121.0,36.6],[120.3,36.1],[119.5,35.6],[119.2,34.8],[120.3,34.2],[121.0,32.0],[116,30]];
const KR_JAPAN=[[129.7,33.1],[129.85,33.55],[130.4,33.62],[130.85,33.92],[131.4,34.4],[131.85,34.7],[132.4,35.15],[133.0,35.55],[133.4,35.5],[134.2,35.6],[135.2,35.75],[135.9,35.65],[136.1,36.0],[136.7,36.75],[136.8,37.35],[137.3,37.5],[137.0,36.9],[137.6,36.95],[138.5,37.4],[139.3,38.2],[139.8,39.0],[140.0,40.0],[139.9,40.6],[140.3,41.2],[141.5,41.5],[146,41.5],[146,30],[130.2,31.0],[129.8,32.7]];
const KR_TSUSHIMA=[[129.2,34.15],[129.45,34.32],[129.48,34.68],[129.3,34.7],[129.25,34.45]];
const krEll=(lon,lat,rx,ry,n=18)=>Array.from({length:n},(_,i)=>[lon+Math.cos(i/n*PI*2)*rx,lat+Math.sin(i/n*PI*2)*ry]);
const KR_JEJU=krEll(126.55,33.38,.4,.13,22),KR_ULL=krEll(130.87,37.5,.05,.04,12),KR_OKI=krEll(133.2,36.2,.18,.12,12);
// 군사분계선(휴전선) — 한강 하구에서 동해안 고성까지
const KR_DMZ=[[126.15,37.75],[126.45,37.8],[126.68,37.96],[126.85,38.02],[127.0,38.13],[127.1,38.23],[127.3,38.3],[127.55,38.32],[127.8,38.33],[128.05,38.3],[128.25,38.45],[128.37,38.61]];
const KR_PTS=KR_COAST.map(([a,b])=>krXZ(a,b));   // 산 배치용 (게임 좌표)
function krIn(P,x,z){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,zi]=P[i],[xj,zj]=P[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c;}return c;}
const KR_PTS_CLOSED=[...KR_PTS,krXZ(130.68,42.6),krXZ(124.37,40.4)];
const krLand=(x,z)=>krIn(KR_PTS_CLOSED,x,z)||krIn(KR_JEJU.map(([a,b])=>krXZ(a,b)),x,z);
// 땅 텍스처: 서쪽 평야(밝은 논밭색) · 동쪽 · 북쪽 산지(짙은 녹색) · 도시(회색) · 강 · 국경
const KR_TEX=(()=>{const L0=123.5,L1=132.5,A0=32.8,A1=43.3,W=1024,H=1536,px=(lo,la)=>[(lo-L0)/(L1-L0)*W,(A1-la)/(A1-A0)*H];
  const t=canvasTex(W,H,(g)=>{g.fillStyle='#56603c';g.fillRect(0,0,W,H);
    for(let i=0;i<26000;i++){const lo=L0+Math.random()*(L1-L0),la=A0+Math.random()*(A1-A0),[x,y]=px(lo,la);const east=lo>128-(la>38.5?2.2:0)+(la<35.5?.8:0),r=Math.random();
      g.fillStyle=east?(r<.5?'#3f4a2c':r<.8?'#4a5533':'#56603a'):(r<.35?'#6b7347':r<.6?'#77764c':r<.8?'#5d6a3e':'#4c5834');g.fillRect(x,y,3+Math.random()*7,2+Math.random()*5);}
    const city=(lo,la,r)=>{const [x,y]=px(lo,la);for(let i=0;i<40;i++){g.fillStyle=['#8d8b85','#7b7a75','#9a968c'][i%3];const a=Math.random()*PI*2,d=Math.random()*r;g.fillRect(x+Math.cos(a)*d,y+Math.sin(a)*d,2+Math.random()*3,2+Math.random()*3);}};
    [[126.98,37.57,13],[129.05,35.15,10],[128.6,35.87,9],[126.85,35.16,7],[127.38,36.35,7],[126.7,37.45,8],[127.15,37.3,7],[129.33,35.55,6],[125.75,39.03,10],[127.53,39.92,6],[129.78,41.8,5],[124.4,40.1,5],[126.55,37.97,4],[128.9,37.75,4],[126.53,33.5,4]].forEach(c=>city(...c));
    const river=(P,w)=>{g.strokeStyle='#3d6a86';g.lineWidth=w;g.lineJoin='round';g.beginPath();P.forEach((p,i)=>{const [x,y]=px(...p);i?g.lineTo(x,y):g.moveTo(x,y);});g.stroke();};
    river([[126.55,37.65],[126.85,37.57],[127.1,37.52],[127.32,37.55],[127.5,37.47],[127.7,37.38],[127.95,37.2],[128.25,37.1],[128.45,37.25]],2.5);     // 한강
    river([[128.95,35.1],[128.75,35.4],[128.45,35.75],[128.45,36.1],[128.3,36.45],[128.6,36.75]],2.2);   // 낙동강
    river([[126.7,36.02],[127.0,36.2],[127.25,36.5],[127.4,36.25],[127.5,35.95],[127.6,35.7]],1.8);   // 금강
    river([[125.15,38.72],[125.5,38.9],[125.75,39.03],[126.05,39.25],[126.35,39.5]],2);   // 대동강
    river([[124.37,40.09],[125.0,40.45],[125.6,40.75],[126.2,41.05],[126.8,41.4],[127.5,41.55],[128.1,41.9]],2.6);   // 압록강 (국경)
    river([[128.1,41.9],[128.6,42.05],[129.2,42.3],[129.7,42.45],[130.0,42.65],[130.4,42.4],[130.68,42.3]],2.4);   // 두만강 (국경)
    g.strokeStyle='rgba(160,60,40,.9)';g.lineWidth=4;g.beginPath();KR_DMZ.forEach((p,i)=>{const [x,y]=px(...p);i?g.lineTo(x,y):g.moveTo(x,y);});g.stroke();});
  t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.repeat.set(1/((L1-L0)*KR_KX),1/((A1-A0)*KR_KZ));t.offset.set((KR_LO-L0)/(L1-L0),(KR_LA-A0)/(A1-A0));return t;})();
const KR_LANDM=new THREE.MeshLambertMaterial({color:0xffffff,map:KR_TEX,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:4});
const KR_SEAM=new THREE.MeshLambertMaterial({color:0x1b3650,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:8});
function krShape(P,holes){const s=new THREE.Shape();P.forEach(([lo,la],i)=>{const [x,z]=krXZ(lo,la);i?s.lineTo(x,-z):s.moveTo(x,-z);});
  (holes||[]).forEach(H=>{const h=new THREE.Path();H.forEach(([x,y],i)=>i?h.lineTo(x,y):h.moveTo(x,y));s.holes.push(h);});return s;}
{const add=(P,holes,y=-.3)=>{const m=new THREE.Mesh(new THREE.ShapeGeometry(krShape(P,holes)),KR_LANDM);m.rotation.x=-PI/2;m.position.y=y;m.receiveShadow=true;scene.add(m);return m;};
  add(KR_MAIN,[[[-3490,-3490],[3490,-3490],[3490,3490],[-3490,3490]]]);   // 공군기지 잔디(7km 사각형) 자리는 비움 — 겹쳐 깜빡이지 않게
  for(const P of[KR_SHANDONG,KR_JAPAN,KR_TSUSHIMA,KR_JEJU,KR_ULL,KR_OKI])add(P);
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(420000,320000),KR_SEAM);sea.rotation.x=-PI/2;sea.position.set(krXZ(127.5,38)[0],-.45,krXZ(127.5,38)[1]);scene.add(sea);
  // 휴전선 띠 (폭 약 4km → 게임 500m)
  const dm=new THREE.MeshLambertMaterial({color:0x7a4e34,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
  for(let i=0;i<KR_DMZ.length-1;i++){const [x0,z0]=krXZ(...KR_DMZ[i]),[x1,z1]=krXZ(...KR_DMZ[i+1]),L=Math.hypot(x1-x0,z1-z0);
    const s=new THREE.Mesh(new THREE.PlaneGeometry(L+250,500),dm);s.rotation.set(-PI/2,0,-Math.atan2(z1-z0,x1-x0));s.position.set((x0+x1)/2,-.2,(z0+z1)/2);scene.add(s);}
  // 섬 산: 한라산 · 울릉도 성인봉 · 독도
  const im=new THREE.MeshLambertMaterial({color:0x3d4a2e}),rk=new THREE.MeshLambertMaterial({color:0x5a5650});
  const cone=(lo,la,r,h,m,s=9)=>{const [x,z]=krXZ(lo,la),c=new THREE.Mesh(new THREE.ConeGeometry(r,h,s,1,true),m);c.position.set(x,h/2-1,z);scene.add(c);};
  cone(126.53,33.36,3800,260,im,14);cone(130.87,37.5,620,240,im,11);cone(131.865,37.241,60,55,rk,6);cone(131.872,37.239,45,40,rk,6);}
// 산맥: 한반도 땅 안에 원뿔 수백 개(동쪽 태백산맥 · 북쪽 개마고원 쪽이 많음). 기지 · 적 기지 근처는 비움. InstancedMesh 하나로 그림
function krMountains(avoid){const N=700,geo=new THREE.ConeGeometry(1,1,7),mat=new THREE.MeshLambertMaterial({color:0xffffff});
  const im=new THREE.InstancedMesh(geo,mat,N),m4=new THREE.Matrix4(),col=new THREE.Color();let n=0;
  for(let k=0;k<6000&&n<N;k++){const lo=124.4+Math.random()*6,la=34.4+Math.random()*7.8,[x,z]=krXZ(lo,la),r=450+Math.random()*1100;
    const p=lo>128.1||la>39.6?.9:la>38.3?.7:lo>127.4?.45:.18;if(Math.random()>p)continue;
    if(![[0,0],[r,0],[-r,0],[0,r],[0,-r]].every(([a,b])=>krLand(x+a,z+b)))continue;
    if(avoid.some(([ax,az,ar])=>Math.hypot(x-ax,z-az)<ar+r))continue;
    const h=r*(.22+Math.random()*.26);m4.makeRotationY(Math.random()*6.3);m4.scale(new THREE.Vector3(r,h,r));m4.setPosition(x,h/2-.5,z);im.setMatrixAt(n,m4);
    col.setHSL(.24+Math.random()*.05,.25+Math.random()*.12,.055+Math.random()*.04);im.setColorAt(n,col);n++;}
  im.count=n;im.frustumCulled=false;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;scene.add(im);}
// 전역 지도 이름표 (멀리 볼 때)
const KR_GEO=[['서 해 (황해)',124.6,36.4],['동 해',131.2,38.6],['남 해',127.6,33.9],['대 한 해 협',129.4,34.2],['중 국',123.0,41.6],['일 본',134.8,35.0],['러 시 아',131.8,43.6],['북 한',126.8,40.3],['대 한 민 국',128.1,36.9],
  ['서울',126.98,37.57],['평양',125.75,39.03],['부산',129.05,35.15],['대구',128.6,35.87],['광주',126.85,35.16],['대전',127.38,36.35],['인천',126.62,37.45],['강릉',128.9,37.75],['개성',126.55,37.97],['원산',127.45,39.15],['함흥',127.53,39.92],['신의주',124.4,40.1],['청진',129.78,41.8],['제주도',126.55,33.38],['울릉도',130.87,37.55],['독도',131.87,37.24],['휴 전 선 (DMZ)',127.3,38.42]].map(([n,lo,la])=>[n,...krXZ(lo,la)]);
// 각 군 위치 (게임 좌표)
const KR_ARMY=krXZ(127.067,37.991);   // 전방 포병대대 (연천 · 북위 38.0°) — 휴전선까지 약 3km(실제 23km)
const KR_JCS=krXZ(127.15,35.85);     // 합동참모본부 지하 벙커 (후방 · 북위 35.85°)
const KR_NAVY=krXZ(131.05,37.15);   // 항모전단 (동해 가운데 · 울릉도 남동쪽)
