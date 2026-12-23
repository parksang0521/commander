// ---- 하늘 섬광 · 파편: 거리가 멀어도 보이도록 섬광은 카메라 거리에 맞춰 커짐
const BURST=[],DEBRIS=[],debM=new THREE.MeshStandardMaterial({color:0x2a2622,roughness:.8,metalness:.3}),debG=new THREE.BoxGeometry(1,.5,1.6);
function flashAt(x,y,z,size,life,col,far=.02,norm=false){const m=new THREE.SpriteMaterial({map:glowT,color:col||0xffd080,blending:norm?THREE.NormalBlending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false});const s=new THREE.Sprite(m);s.position.set(x,y,z);s.renderOrder=5;scene.add(s);BURST.push({s,size,life,t:0,far});}
function burstTick(dt){for(let i=BURST.length-1;i>=0;i--){const b=BURST[i];b.t+=dt;const f=b.t/b.life;if(f>=1){scene.remove(b.s);b.s.material.dispose();BURST.splice(i,1);continue;}
    const d=camera.position.distanceTo(b.s.position),g=f<.12?f/.12:1;b.s.scale.setScalar(Math.max(b.size,d*b.far)*(.35+.65*g));b.s.material.opacity=f<.12?1:Math.pow(1-(f-.12)/.88,1.6);}
  for(let i=DEBRIS.length-1;i>=0;i--){const q=DEBRIS[i];q.t+=dt;if(q.t>q.life||q.m.position.y<0){scene.remove(q.m);DEBRIS.splice(i,1);continue;}q.v[1]-=9.8*dt;q.v[0]*=1-.35*dt;q.v[2]*=1-.35*dt;
    q.m.position.x+=q.v[0]*dt;q.m.position.y+=q.v[1]*dt;q.m.position.z+=q.v[2]*dt;q.m.rotation.x+=q.w*dt;q.m.rotation.z+=q.w*.7*dt;q.e+=dt;
    if(q.e>.06){q.e=0;const p=q.m.position;puff(SMK,p.x,p.y,p.z,1.5*q.k,7*q.k,3+Math.random()*2,.2,.19,.18);if(q.t<1.4)puff(FIR,p.x,p.y,p.z,1.2*q.k,3*q.k,.25,1,.6,.2);}}}
// 요격 성공: 하늘에서 터지는 효과 — 흰 섬광 → 주황 불덩이 → 검은 연기구름 + 연기 꼬리를 끌며 떨어지는 파편
function skyBurst(x,y,z,s=1){const d=Math.hypot(x-camera.position.x,y-camera.position.y,z-camera.position.z),k=s*Math.max(1,d/2200);
  flashAt(x,y,z,140*k,.7,0xfff4dc,.05);flashAt(x,y,z,90*k,1.8,0xff9a40,.035);flashAt(x,y,z,55*k,1.3,0xff8a1e,.022,true);flashAt(x,y,z,30*k,.8,0xffe08a,.012,true);   // 낮에도 보이는 불덩이 알맹이
  for(let i=0;i<26;i++)puff(FIR,x+(Math.random()-.5)*14*k,y+(Math.random()-.5)*14*k,z+(Math.random()-.5)*14*k,6*k,(26+Math.random()*22)*k,.6+Math.random()*.8,1,.5+Math.random()*.3,.12);
  for(let i=0;i<30;i++)puff(SMK,x+(Math.random()-.5)*26*k,y+(Math.random()-.5)*18*k,z+(Math.random()-.5)*26*k,8*k,(34+Math.random()*30)*k,8+Math.random()*6,.17,.16,.15,(Math.random()-.5)*6,(Math.random()-.2)*3,(Math.random()-.5)*6);
  for(let i=0;i<16;i++){const m=new THREE.Mesh(debG,debM);m.position.set(x,y,z);m.scale.setScalar((.6+Math.random()*1.4)*Math.min(k,4));scene.add(m);const a=Math.random()*PI*2,e=Math.random()*1.2-.3,v=40+Math.random()*90;
    DEBRIS.push({m,v:[Math.cos(a)*Math.cos(e)*v,Math.sin(e)*v,Math.sin(a)*Math.cos(e)*v],w:(Math.random()-.5)*12,t:0,life:5+Math.random()*4,e:0,k:Math.min(k,5)});}
  boomSnd(x,z,true);}
// ---- 연기 · 불꽃 입자 (인스턴스 한 덩어리로 그려서 가벼움)
function mkPool(n,mat){const m=new THREE.InstancedMesh(new THREE.SphereGeometry(1,7,5),mat,n);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.renderOrder=3;
  const c=new THREE.Color(),z=new THREE.Matrix4().makeScale(0,0,0);for(let i=0;i<n;i++){m.setColorAt(i,c.setRGB(1,1,1));m.setMatrixAt(i,z);}m.count=0;scene.add(m);return {m,n,a:[]};}
const SMK=mkPool(LOWDEV?1400:2600,new THREE.MeshBasicMaterial({transparent:true,opacity:.42,depthWrite:false,fog:false})),
  FIR=mkPool(LOWDEV?300:600,new THREE.MeshBasicMaterial({transparent:true,opacity:.9,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}));
function puff(P,x,y,z,s0,s1,life,r,g,b,vx=0,vy=0,vz=0){if(P.a.length>=P.n)P.a.shift();P.a.push({x,y,z,s0,s1,life,t:0,r,g,b,vx,vy,vz});}
const _pm=new THREE.Matrix4(),_pc=new THREE.Color(),_pq=new THREE.Quaternion(),_ps=new THREE.Vector3(),_pp=new THREE.Vector3();
function poolTick(P,dt,lit){const br=lit?1:.25+.75*dayF,A=P.a;let k=0;   // 살아 있는 입자만 앞으로 모아 그 개수만 그림
  for(let i=0;i<A.length;i++){const p=A[i];p.t+=dt;if(p.t>p.life)continue;A[k]=p;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const f=p.t/p.life,s=p.s0+(p.s1-p.s0)*Math.sqrt(f),q=lit?Math.max(0,1-f*f):1-Math.pow(f,3);
    _pm.compose(_pp.set(p.x,p.y,p.z),_pq,_ps.setScalar(s*(lit?1:Math.max(.05,q*.6+.4))));P.m.setMatrixAt(k,_pm);P.m.setColorAt(k,_pc.setRGB(p.r*br*q,p.g*br*q,p.b*br*q));k++;}
  A.length=k;if(k||P.m.count){P.m.count=k;P.m.instanceMatrix.needsUpdate=true;if(P.m.instanceColor)P.m.instanceColor.needsUpdate=true;}}
// 공중 폭발 · 지상 피탄 (불기둥 + 오래 가는 검은 연기 · 그을음 자국 · 화면 흔들림)
const EMIT=[];
function airBoom(x,y,z,s=1){for(let i=0;i<10;i++)puff(FIR,x+(Math.random()-.5)*8*s,y+(Math.random()-.5)*8*s,z+(Math.random()-.5)*8*s,4*s,16*s+Math.random()*10*s,.5+Math.random()*.5,1,.55+Math.random()*.25,.18);
  for(let i=0;i<14;i++)puff(SMK,x+(Math.random()-.5)*14*s,y+(Math.random()-.5)*10*s,z+(Math.random()-.5)*14*s,5*s,22*s+Math.random()*12*s,5+Math.random()*4,.22,.21,.2,(Math.random()-.5)*4,(Math.random()-.3)*3,(Math.random()-.5)*4);
  boomSnd(x,z,s>1.2);}
const scorchM=new THREE.MeshBasicMaterial({color:0x141210,transparent:true,opacity:.75,depthWrite:false});
function groundHit(x,z,big=true){boomFX(x,z,big);for(let i=0;i<6;i++)puff(FIR,x+(Math.random()-.5)*20,4+Math.random()*12,z+(Math.random()-.5)*20,8,30,1+Math.random(),1,.5,.15);
  const sc=new THREE.Mesh(new THREE.CircleGeometry(big?16:10,20),scorchM);sc.rotation.x=-PI/2;sc.position.set(x,.06,z);scene.add(sc);const em={x,z,t:0,life:big?150:90,a:0};EMIT.push(em);if(st.started)dmgAdd(x,z,sc,em);
  const d=Math.hypot(x-camera.position.x,z-camera.position.z);if(d<1500)WAR.shake=Math.max(WAR.shake,(1-d/1500)*.9);}
function emitTick(dt){for(let i=EMIT.length-1;i>=0;i--){const E=EMIT[i];E.t+=dt;E.a+=dt;if(E.t>E.life){EMIT.splice(i,1);continue;}const f=1-E.t/E.life;
  while(E.a>.22){E.a-=.22;puff(SMK,E.x+(Math.random()-.5)*8,3,E.z+(Math.random()-.5)*8,4,26+Math.random()*14,14+Math.random()*6,.13,.12,.11,2.2+Math.random(),7+Math.random()*4,(Math.random()-.5)*1.5);
    if(Math.random()<f)puff(FIR,E.x+(Math.random()-.5)*6,1.5+Math.random()*2,E.z+(Math.random()-.5)*6,2.2*f+1,4*f+2,.5+Math.random()*.4,1,.45,.12,0,3,0);}}}
// ---- 소리: 공습경보 사이렌 (오르내리는 경보음) · 로켓 발사음
function sirenOn(){if(!ac||WAR.siren)return;const o=ac.createOscillator(),o2=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain(),lg2=ac.createGain(),g=ac.createGain(),lp=ac.createBiquadFilter();
  o.type='sawtooth';o2.type='sine';o.frequency.value=560;o2.frequency.value=562;l.type='sine';l.frequency.value=.11;lg.gain.value=210;lg2.gain.value=210;l.connect(lg).connect(o.frequency);l.connect(lg2).connect(o2.frequency);
  lp.type='lowpass';lp.frequency.value=1500;g.gain.value=0;g.gain.linearRampToValueAtTime(.05,ac.currentTime+4);o.connect(lp);o2.connect(lp);lp.connect(g).connect(master);if(wetG)g.connect(wetG);o.start();o2.start();l.start();WAR.siren={o,o2,l,g};const S0=WAR.siren;setTimeout(()=>{if(WAR.siren===S0)sirenOff();},5000);}   // 2026-12-10: 사이렌은 5초만
function sirenOff(){const S=WAR.siren;if(!S||!ac)return;WAR.siren=null;S.g.gain.cancelScheduledValues(ac.currentTime);S.g.gain.setValueAtTime(S.g.gain.value,ac.currentTime);S.g.gain.linearRampToValueAtTime(0,ac.currentTime+1.2);setTimeout(()=>{try{S.o.stop();S.o2.stop();S.l.stop();}catch(e){}},1600);}
function rocketSnd(x,z,v0=1){if(!ac||!NB)return;const d=Math.hypot(x-camera.position.x,z-camera.position.z);if(d>12000)return;const t=ac.currentTime+d/343,s=ac.createBufferSource();s.buffer=NB;
  const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=d<1500?2400:700;const g=ac.createGain(),v=Math.min(.75,600/(d+250))*v0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.06);g.gain.exponentialRampToValueAtTime(v*.3,t+1.2);g.gain.exponentialRampToValueAtTime(.0005,t+4);
  s.connect(lp).connect(g).connect(master);if(wetG)g.connect(wetG);s.start(t,Math.random(),4.2);}
// ---- 미사일 모양 (탄체 · 탄두 · 핀 · 불꽃)
function mkMsl(len,r,col,fin=0xcfcfcf){const g=new THREE.Group(),bm=M(col,.5,.3),fm=M(fin,.6,.3);const b=cyl(r,r,len*.82,bm,12);b.rotation.x=PI/2;g.add(b);
  const n=new THREE.Mesh(new THREE.ConeGeometry(r,len*.18,12),bm);n.rotation.x=PI/2;n.position.z=len*.5;g.add(n);
  for(let i=0;i<4;i++){const f=box(.04,r*3,len*.12,fm,0,0,0,g);f.rotation.z=i*PI/2;f.position.set(Math.sin(i*PI/2)*r*1.4,Math.cos(i*PI/2)*r*1.4,-len*.36);}
  const fl=new THREE.Mesh(fxSph,new THREE.MeshBasicMaterial({color:0xffc070,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));fl.name='fl';fl.scale.set(r*1.6,r*1.6,len*.35);fl.position.z=-len*.55;g.add(fl);
  g.traverse(q=>{if(q.isMesh)q.castShadow=false;});return g;}
let MSL_T=null;const mslT=()=>MSL_T||(MSL_T={srbm:mkMsl(9,.45,0x4a5638,0xb02020),cm:mkMsl(6.5,.3,0x5b6248,0x5b6248),pac:mkMsl(5.2,.13,0xe8e8e0),aam:mkMsl(3.7,.09,0xe8e8e0,0xaaaaaa),r73:mkMsl(2.9,.08,0x8a9070,0x8a9070)});
const MSLS=[];   // 날아가는 모든 미사일: 적 탄도/순항미사일 · 요격미사일 · 공대공미사일
function addMsl(kind,o){const g=mslT()[kind].clone();scene.add(g);const m=Object.assign({kind,g,t:0,alive:true,smk:0,fl:g.getObjectByName('fl')},o);MSLS.push(m);return m;}
const _m1=new THREE.Vector3();
function mslPose(m,x,y,z){const g=m.g,dx=x-g.position.x,dy=y-g.position.y,dz=z-g.position.z;g.position.set(x,y,z);if(Math.hypot(dx,dy,dz)>1e-3){_m1.set(x+dx,y+dy,z+dz);g.lookAt(_m1);}}
/* ---- 적 탄도미사일 (높은 포물선) · 순항미사일 (저고도 지형 추종): 출발 → 탄착 매개변수 비행 */
function mslAt(m,u){const x=m.sx+(m.tx-m.sx)*u,z=m.sz+(m.tz-m.sz)*u;let y;
  if(m.kind==='srbm')y=m.sy*(1-u)+m.H*4*u*(1-u);else{const dv=Math.max(0,(u-.96)/.04);y=Math.max(m.sy,TH_HG(x,z)+90)*(1-dv);}
  return [x,y,z];}
function raidStart(){const cm=Math.random()<.35,n=cm?2+(Math.random()*3|0):3+(Math.random()*4|0),R={n,left:n,ms:[],roe:true,t:0,ok:0,leak:0,end:0,cm};WAR.raid=R;const eta=cm?115:70;
  for(let i=0;i<n;i++){const tx=(Math.random()-.5)*2400,tz=-250+Math.random()*1300,sx=cm?tx+(Math.random()-.5)*16000:-30000+Math.random()*60000,sz=cm?-34000-Math.random()*4000:-90000-Math.random()*20000,D=eta+Math.random()*12+i*3;
    setTimeout(()=>{if(WAR.raid!==R)return;const m=addMsl(cm?'cm':'srbm',{sx,sy:cm?150:9000,sz,tx,tz,H:22000,D,eng:0,miss:0,shotT:-99});m.g.visible=false;R.ms.push(m);},i*1500+Math.random()*1200);}
  radio('MCRC',cm?`순항미사일 ${n}발 저고도 남하 탐지! 기지 방향, 도달 예상 ${eta}초.`:`적 지역 탄도미사일 ${n}발 발사 탐지! 탄착 예상 제7전술비행단, ${eta}초 후.`);
  setTimeout(()=>radio('방송실','공습경보! 공습경보! 전 장병은 가까운 대피소로 대피하라. 이것은 실제 상황이다.'),1800);
  setTimeout(()=>radio('패트리어트 포대','표적 추적 개시. 상시 교전 규칙에 따라 자동 교전 — 원거리부터 2발씩 요격합니다.'),4200);
  sirenOn();toast(`🚀 ${cm?'순항':'탄도'}미사일 공습! 패트리어트 포대 자동 요격 중 — 대피하세요`);for(let i=0;i<6;i++)setTimeout(()=>tone(700,1100,.3,'square',.08),i*420);ordUpd=1;}
function raidROE(){const R=WAR.raid;if(!R||R.roe)return;R.roe=true;radio('비행단장(나)','방공포대, 교전 승인. 자유 교전!');setTimeout(()=>radio('패트리어트 포대','교전 승인 수신. 표적 할당 완료, 원거리 교전 개시.'),1400);ordUpd=1;}
let samI=0;
function samFire(m){const B=1.4,ft=(m.kind==='srbm'?7:6)+B,u1=(m.t+ft)/m.D;if(u1>.985)return false;
  if(WAR.ammo<=0){if(!WAR.noAmmo){WAR.noAmmo=1;radio('패트리어트 포대','요격탄 소진! 재장전까지 교전 불가!');}return false;}WAR.ammo--;
  const L=SAMP[samI++%SAMP.length],P=mslAt(m,u1),lx=L[0]-Math.sin(L[2])*5.3,lz=L[1]-Math.cos(L[2])*5.3;   // 캐니스터 입구(발사대 뒤쪽 위)에서 나감
  // 수직에 가까운 발사: 조종점을 발사대 바로 위 높이 두어 처음엔 하늘로 곧게 솟구쳤다가 표적 쪽으로 꺾임
  // 발사 모션: 캐니스터 방향(약 70°)으로 1.4초 동안 불기둥을 뿜으며 가속해 솟구친 뒤(부스터), 표적 쪽으로 꺾여 요격 비행
  const dir=[Math.sin(L[2])*.36,.93,Math.cos(L[2])*.36],h=.5*70*B*B,E=[lx+dir[0]*h,7.4+dir[1]*h,lz+dir[2]*h];
  const I=addMsl('pac',{L0:[lx,7.4,lz],dir,B,L:E,C:[E[0]+Math.sin(L[2])*40,Math.max(2200,P[1]*.7),E[2]+Math.cos(L[2])*40],P,ft,tg:m,pk:m.kind==='srbm'?.72:.82});I.g.position.set(lx,7,lz);mslPose(I,lx+dir[0],7.4+dir[1],lz+dir[2]);
  for(let i=0;i<18;i++)puff(SMK,lx+(Math.random()-.5)*8,1.5+Math.random()*4,lz+(Math.random()-.5)*8,3,16+Math.random()*8,5+Math.random()*3,.88,.86,.82,(Math.random()-.5)*9,1.5+Math.random()*2,(Math.random()-.5)*9);
  for(let i=0;i<8;i++)puff(FIR,lx+(Math.random()-.5)*2,5+Math.random()*3,lz+(Math.random()-.5)*2,2,9,.4,1,.7,.3);flashAt(lx,8,lz,26,.5,0xffd8a0,.012);rocketSnd(lx,lz);m.eng++;WAR.icpN++;return true;}
function raidTick(dt){const R=WAR.raid;if(!R)return;R.t+=dt;const bx=1240,bz=-8;
  for(const m of R.ms){if(!m.alive)continue;m.t+=dt;const u=m.t/m.D;if(u>(m.kind==='srbm'?.5:.2))m.g.visible=true;
    if(u>=1){m.alive=false;scene.remove(m.g);R.left--;R.leak++;WAR.hit++;groundHit(m.tx,m.tz,true);
      radio('기지 상황실',`피탄! ${m.tz>500?'활주로 남쪽 계류장 인근':m.tx<-600?'서쪽 지역':m.tx>600?'동쪽 유도로 인근':'활주로 사이 녹지'} 탄착. 피해 조사반 출동.`);continue;}
    const p=mslAt(m,u);mslPose(m,...p);m.smk+=dt;if(m.g.visible&&m.smk>.06){m.smk=0;puff(SMK,p[0],p[1],p[2],m.kind==="srbm"?9:4,m.kind==="srbm"?40:20,m.kind==="srbm"?10:7,.7,.68,.64);}
    if(m.fl)m.fl.scale.z=(m.kind==='srbm'?3:2)*(.8+Math.random()*.4);
    const d=Math.hypot(p[0]-bx,p[1],p[2]-bz),rng=R.roe?(m.kind==='srbm'?30000:26000):(m.kind==='srbm'?20000:15000);
    if(d<rng&&m.eng<(R.roe?2:1)+m.miss&&R.t-m.shotT>1.6&&!MSLS.some(q=>q.alive&&q.tg===m&&q.kind==='pac'&&m.eng>=2+m.miss)){if(samFire(m)){m.shotT=R.t;if(m.eng===1)radio('패트리어트 포대',`발사! ${m.kind==='srbm'?'탄도탄':'순항미사일'} 표적 ${R.ms.indexOf(m)+1}번 교전.`);}else m.shotT=R.t+99;}}
  if(R.ms.length===R.n&&R.left<=0&&!R.end){R.end=R.t;const ok=R.ok,lk=R.leak;setTimeout(()=>radio('MCRC',`공습 종료. 요격 ${ok}발${lk?` · 기지 피탄 ${lk}발`:' · 기지 피해 없음'}.`),1500);
    setTimeout(()=>{radio('방송실','공습경보 해제. 각 부대는 피해 상황을 보고하라.');if(!(EV.cur&&EV.cur.hostile))sirenOff();},6000);setTimeout(pacReload,60000);}   // 재장전은 탄약고 PAC-3 예비탄으로
  if(R.end&&R.t-R.end>8){WAR.raid=null;ordUpd=1;}}
// ---- 요격미사일 (PAC-3) · 공대공미사일 비행
function bez(a,b,c,t){const s=1-t;return [s*s*a[0]+2*s*t*b[0]+t*t*c[0],s*s*a[1]+2*s*t*b[1]+t*t*c[1],s*s*a[2]+2*s*t*b[2]+t*t*c[2]];}
function mslTick(dt){for(let i=MSLS.length-1;i>=0;i--){const m=MSLS[i];if(!m.alive){MSLS.splice(i,1);continue;}if(m.kind==='srbm'||m.kind==='cm')continue;m.t+=dt;
    if(m.kind==='pac'&&m.B&&m.t<m.B){const d=.5*70*m.t*m.t,p=[m.L0[0]+m.dir[0]*d,m.L0[1]+m.dir[1]*d,m.L0[2]+m.dir[2]*d];mslPose(m,...p);m.smk+=dt;   // 부스터 상승
      if(m.smk>.025){m.smk=0;puff(SMK,p[0],p[1],p[2],2.2,13,6+Math.random()*3,.92,.9,.86,(Math.random()-.5)*2,.5,(Math.random()-.5)*2);puff(FIR,p[0]-m.dir[0]*2,p[1]-m.dir[1]*2,p[2]-m.dir[2]*2,1.4,3.2,.18,1,.75,.35);}
      if(m.fl)m.fl.scale.z=2.2+Math.random();continue;}
    if(m.kind==='pac'){const tg=m.tg,f=Math.min(1,m.B?(m.t-m.B)/(m.ft-m.B):m.t/m.ft);
      if(tg.alive){const q=mslAt(tg,Math.min(.999,(tg.t+(m.ft-m.t))/tg.D)),a=Math.min(1,dt*3);m.P=[m.P[0]+(q[0]-m.P[0])*a,m.P[1]+(q[1]-m.P[1])*a,m.P[2]+(q[2]-m.P[2])*a];}
      const p=bez(m.L,m.C,m.P,Math.pow(f,1.35));mslPose(m,...p);m.smk+=dt;if(m.smk>.04){m.smk=0;puff(SMK,p[0],p[1],p[2],5,24,9,.74,.73,.7);}if(m.fl)m.fl.scale.z=1+Math.random()*.6;
      if(f>=1){m.alive=false;scene.remove(m.g);const R=WAR.raid;
        if(tg.alive&&Math.random()<m.pk){tg.alive=false;scene.remove(tg.g);skyBurst(p[0],p[1],p[2],tg.kind==='srbm'?1.6:1.1);if(R){R.left--;R.ok++;}WAR.icp++;radio('패트리어트 포대',`요격 성공! 표적 격추.${R&&R.left>0?` 잔여 ${R.left}발.`:''}`);}
        else{airBoom(p[0],p[1],p[2],.5);if(tg.alive&&!MSLS.some(q=>q.alive&&q.tg===tg&&q.kind==='pac')){tg.miss++;radio('패트리어트 포대','요격 실패! 재교전!');}}}continue;}
    // 공대공 (AIM-120 · AIM-9 · 적 R-73): 표적 예측 지점으로 추적
    const T=m.tg,K=T.K,g=m.g;if(!K||(T.alive===false&&T.st!=='fall')||(T.kin===false)){m.alive=false;scene.remove(g);continue;}
    const px=g.position.x,py=g.position.y,pz=g.position.z,dx=K.x-px,dy=K.y-py,dz=K.z-pz,d=Math.hypot(dx,dy,dz),tgo=d/Math.max(200,m.v),vx=Math.sin(K.hd)*K.v,vz=Math.cos(K.hd)*K.v;
    const ax=K.x+vx*tgo-px,ay=K.y+(K.vy||0)*tgo-py,az=K.z+vz*tgo-pz,al=Math.hypot(ax,ay,az)||1;m.v=Math.min(m.vMax,m.v+260*dt);
    const nx=px+ax/al*m.v*dt,ny=py+ay/al*m.v*dt,nz=pz+az/al*m.v*dt;mslPose(m,nx,ny,nz);m.smk+=dt;if(m.smk>.03){m.smk=0;puff(SMK,nx,ny,nz,1.2,6,4,.92,.91,.89);}
    if(d<45||m.t>m.life){m.alive=false;scene.remove(g);if(d<60&&Math.random()<m.pk&&T.alive)m.onHit(T);else if(m.onMiss)m.onMiss(T);}}}
/* ---- 적 전투기 (MiG-29 형상, 회청색 위장 · 붉은 별) */
let MIG_T=null;
function mkMig(){if(MIG_T)return MIG_T.clone();const G=new THREE.Group(),g=new THREE.Group();G.add(g);
  const camo=canvasTex(256,256,(q,w,h)=>{q.fillStyle='#87919a';q.fillRect(0,0,w,h);const C=['#78838c','#959ea2','#6f7a83'];for(let i=0;i<26;i++){q.fillStyle=C[i%3];q.beginPath();q.ellipse(Math.random()*w,Math.random()*h,20+Math.random()*40,10+Math.random()*20,Math.random()*3,0,PI*2);q.fill();}speck(q,w,h,2500,.08);},[2,2]);
  const sk=M(0xffffff,.55,.3,{map:camo}),dk=M(0x2c3034,.5,.5),gl=M(0x1a2630,.08,.8),noz=M(0x4a4640,.45,.75);
  const star=canvasTex(128,128,(q,w,h)=>{q.clearRect(0,0,w,h);q.fillStyle='#1d3a8c';q.beginPath();q.arc(w/2,h/2,62,0,PI*2);q.fill();q.fillStyle='#fff';q.beginPath();q.arc(w/2,h/2,52,0,PI*2);q.fill();q.fillStyle='#c8102e';q.beginPath();q.arc(w/2,h/2,44,0,PI*2);q.fill();q.fillStyle='#fff';q.beginPath();q.arc(w/2,h/2,34,0,PI*2);q.fill();q.fillStyle='#c8102e';starP(q,w/2,h/2,31);});
  const fus=new THREE.Mesh(new THREE.CylinderGeometry(.62,.9,9,14),sk);fus.rotation.x=PI/2;fus.position.z=2;g.add(fus);
  const nose=new THREE.Mesh(new THREE.ConeGeometry(.62,4.2,14),sk);nose.rotation.x=PI/2;nose.position.z=8.6;g.add(nose);const rd=new THREE.Mesh(new THREE.ConeGeometry(.3,1.1,12),M(0xc9c6b6,.6,.1));rd.rotation.x=PI/2;rd.position.z=10.3;g.add(rd);
  const can=new THREE.Mesh(new THREE.SphereGeometry(.58,14,10),gl);can.scale.set(.85,.8,2.6);can.position.set(0,.62,5.6);g.add(can);
  const ws=new THREE.Shape();ws.moveTo(0,6);ws.lineTo(1.4,1.8);ws.lineTo(5.7,-2.2);ws.lineTo(5.7,-3.3);ws.lineTo(1.9,-3.6);ws.lineTo(0,-3.6);
  const wg=new THREE.ExtrudeGeometry(ws,{depth:.18,bevelEnabled:false});wg.rotateX(PI/2);
  const ts=new THREE.Shape();ts.moveTo(0,0);ts.lineTo(2.9,0);ts.lineTo(2.2,3.1);ts.lineTo(1.3,3.1);const tg=new THREE.ExtrudeGeometry(ts,{depth:.1,bevelEnabled:false});
  const hs=new THREE.Shape();hs.moveTo(0,0);hs.lineTo(3.2,-1.2);hs.lineTo(3.2,-2.2);hs.lineTo(0,-2.4);const hg=new THREE.ExtrudeGeometry(hs,{depth:.1,bevelEnabled:false});hg.rotateX(PI/2);
  const sm=new THREE.MeshBasicMaterial({map:star,transparent:true,depthWrite:false,side:THREE.DoubleSide});
  for(const s of[1,-1]){const w=new THREE.Mesh(wg,sk);w.scale.x=s;w.position.y=.05;g.add(w);
    box(1.2,1.1,7.8,sk,s*1.25,-.35,-1.2,g);box(1.1,1.05,.3,dk,s*1.25,-.35,2.75,g);const nz=cyl(.55,.5,1.2,noz,12);nz.rotation.x=PI/2;nz.position.set(s*1.15,-.3,-5.6);g.add(nz);
    const t=new THREE.Mesh(tg,sk);t.rotation.set(0,-PI/2,-s*.14);t.position.set(s*1.75,.55,-5.2);g.add(t);
    const sd=new THREE.Mesh(new THREE.PlaneGeometry(1.1,1.1),sm);sd.rotation.set(0,PI/2,-s*.14);sd.position.set(s*1.75+s*.08,2.05,-3.9);g.add(sd);
    const h=new THREE.Mesh(hg,sk);h.scale.x=s;h.position.set(s*1.4,-.15,-4.6);g.add(h);
    for(const pz of[-.3,-1.3]){const ms=mkMsl(2.9,.08,0x8a9070,0x8a9070);ms.position.set(s*(2.6+(pz<-1?1.3:0)),-.35,pz);ms.getObjectByName('fl').visible=false;g.add(ms);}}
  g.traverse(q=>{if(q.isMesh)q.castShadow=true;});MIG_T=G;return G.clone();}
const BANDITS=[];
function airRaidStart(){const n=2+(Math.random()<.45?2:0),bx=(Math.random()-.5)*40000,bz=-78000-Math.random()*12000,kind=Math.random()<.6?'MiG-29':'MiG-23';
  const E={k:'HOSTILE',hostile:true,t:`적 ${kind} ${n}기 영공 침투`,d:`전선을 넘어 고속 남하 중 — 고도 2만 피트, 기지 방향. 즉시 요격 필요`,x:bx,z:bz,alt:6000,vx:0,vz:240,st:'wait',left:999,id:['',''],what:`적 ${kind} ${n}기, 고속 남하 중.`,B:[],kills:0};
  for(let i=0;i<n;i++){const g=mkMig();scene.add(g);g.rotation.order='YXZ';const B={g,alive:true,st:'in',cs:`적기 ${i+1}`,K:{x:bx+(i%2?600:-600)*(1+(i>>1)),y:6000+(i%2)*300,z:bz-(i>>1)*1500,hd:0,v:240,vy:0,rate:0,bank:0},
      tgt:[(Math.random()-.5)*1600,0,-150+Math.random()*900],ev:0,shot:0,E};B.K.hd=Math.atan2(B.tgt[0]-B.K.x,B.tgt[2]-B.K.z);E.B.push(B);BANDITS.push(B);}
  EV.cur=E;ordUpd=1;
  radio('MCRC',`긴급! ${E.t}! ${E.d}.`);setTimeout(()=>radio('작전과장','단장님, 알러트 편대 비상출격을 명령해 주십시오. 공중의 CAP 편대는 자동으로 합류해 요격합니다.'),2600);
  toast(`✈ 적기 침투: ${E.t} — 알러트 편대 비상출격!`);for(let i=0;i<4;i++)setTimeout(()=>tone(990,990,.18,'square',.09),i*380);
  setTimeout(()=>{if(EV.cur===E&&E.B.some(b=>b.alive&&b.st==='in'&&Math.hypot(b.K.x,b.K.z)<45000)){sirenOn();radio('방송실','공습경보! 적 항공기 접근 중. 전 장병 대피하라.');}},50000);}
function banditStep(B,dt){const K=B.K,g=B.g;
  if(B.st==='fall'){K.vy-=9.8*dt;K.y+=K.vy*dt;K.x+=Math.sin(K.hd)*K.v*dt;K.z+=Math.cos(K.hd)*K.v*dt;K.v=Math.max(80,K.v-12*dt);K.bank+=1.8*dt;B.smk=(B.smk||0)+dt;
    if(B.smk>.05){B.smk=0;puff(SMK,K.x,K.y,K.z,3,14,9,.12,.11,.1);puff(FIR,K.x,K.y,K.z,2.5,4,.4,1,.5,.15);}
    g.position.set(K.x,K.y,K.z);g.rotation.set(.5,K.hd,K.bank);if(K.y<=0){B.st='dead';scene.remove(g);if(Math.hypot(K.x,K.z)<30000)boomFX(K.x,K.z,true);}return;}
  let tx,tz,ty,tv=240;
  if(B.st==='in'){const d=Math.hypot(B.tgt[0]-K.x,B.tgt[2]-K.z);tx=B.tgt[0];tz=B.tgt[2];ty=d<16000?900:d<40000?2500:6000;tv=d<20000?260:235;
    if(d<2600){B.st='out';WAR.hit++;radio('기지 상황실',`${B.cs} 기지 상공 침투! 폭탄 투하 — 피탄!`);for(let i=0;i<2;i++)setTimeout(()=>groundHit(B.tgt[0]+(Math.random()-.5)*120+i*60,B.tgt[2]+(Math.random()-.5)*120,true),3000+i*700);B.outHd=Math.atan2((Math.random()-.5)*30000,-90000);}}
  else{tx=K.x+Math.sin(B.outHd)*20000;tz=K.z+Math.cos(B.outHd)*20000;ty=3000;tv=270;if(K.z<-95000){B.st='gone';scene.remove(g);return;}}
  if(B.ev>0){B.ev-=dt;tx=K.x+Math.sin(K.hd+B.evd)*5000;tz=K.z+Math.cos(K.hd+B.evd)*5000;ty=K.y-600;tv=280;}
  const des=Math.atan2(tx-K.x,tz-K.z),dh=Math.atan2(Math.sin(des-K.hd),Math.cos(des-K.hd)),mr=9.8*Math.tan(1.15)/K.v;K.rate+=(Math.max(-mr,Math.min(mr,dh))-K.rate)*Math.min(1,dt*1.5);K.hd+=K.rate*dt;
  K.vy+=(Math.max(-60,Math.min(60,(ty-K.y)*.1))-K.vy)*Math.min(1,dt);K.y=Math.max(120,K.y+K.vy*dt);K.v+=Math.max(-8*dt,Math.min(6*dt,tv-K.v));K.x+=Math.sin(K.hd)*K.v*dt;K.z+=Math.cos(K.hd)*K.v*dt;
  K.bank+=(Math.max(-1.2,Math.min(1.2,Math.atan(-K.rate*K.v/9.8)))-K.bank)*Math.min(1,dt*2.5);g.position.set(K.x,K.y,K.z);g.rotation.set(-Math.atan2(K.vy,K.v),K.hd,K.bank);}
const AAM_N={f18:6,f15e:8,f22:8,f35:4,f16:6};
function fireAAM(J,B){const ir=Math.hypot(J.K.x-B.K.x,J.K.y-B.K.y,J.K.z-B.K.z)<7000,g=J.g;
  const m=addMsl('aam',{tg:B,v:J.K.v,vMax:ir?850:1250,life:ir?18:45,pk:ir?.78:.72,shooter:J,
    onHit:T=>{T.alive=false;T.st='fall';T.K.vy=-10;airBoom(T.K.x,T.K.y,T.K.z,1.1);WAR.kill++;T.E.kills++;radio(J.cs,`스플래시 ${['원','투','쓰리','포'][Math.min(3,T.E.kills-1)]}! ${T.cs} 격추 확인.`);ordUpd=1;},
    onMiss:T=>{if(T.alive)radio(J.cs,'미사일 빗나감. 재공격.');}});
  const mm=aamPick(J,ir),p=mm?mm.getWorldPosition(new THREE.Vector3()):g.localToWorld(new THREE.Vector3((J.amm%2?1:-1)*2,-.6,0));m.g.position.copy(p);mslPose(m,p.x+Math.sin(J.K.hd),p.y,p.z+Math.cos(J.K.hd));J.amm--;   // 기체에 달린 실탄 자리에서 발사 (그 미사일은 사라짐)
  radio(J.cs,ir?'폭스 투!':'폭스 쓰리!');rocketSnd(p.x,p.z,.6);B.ev=Math.random()<.7?5:0;B.evd=(Math.random()<.5?-1:1)*1.4;
  if(B.alive&&!B.shot&&Math.random()<.45){B.shot=1;setTimeout(()=>{if(!B.alive||!J.kin)return;const em=addMsl('r73',{tg:J,v:B.K.v,vMax:800,life:14,pk:0,onHit:()=>{},onMiss:()=>radio(J.cs,'채프 · 플레어! 적 미사일 회피 성공.')});
      em.g.position.set(B.K.x,B.K.y-1,B.K.z);radio(J.cs,'미사일 경보! 회피 기동!');for(let i=0;i<10;i++)setTimeout(()=>{if(!J.kin)return;const K=J.K;puff(FIR,K.x,K.y-2,K.z,1.4,2.2,1.6,1,.95,.8,(Math.random()-.5)*40,-25,(Math.random()-.5)*40);},i*180);},1500);}}
function interceptTick(dt){for(let i=BANDITS.length-1;i>=0;i--){const B=BANDITS[i];if(B.st==='dead'||B.st==='gone'){BANDITS.splice(i,1);continue;}banditStep(B,dt);}
  const E=EV.cur;if(!E||!E.hostile)return;const live=E.B.filter(b=>b.alive&&b.st!=='gone');
  if(live.length){let cx=0,cz=0;live.forEach(b=>{cx+=b.K.x;cz+=b.K.z;});E.x=cx/live.length;E.z=cz/live.length;E.left=Math.max(0,Math.min(...live.map(b=>b.st==='in'?Math.hypot(b.tgt[0]-b.K.x,b.tgt[2]-b.K.z):0))/250);}
  // 요격: 비상출격 편대 + CAP 중인 편대가 함께 교전
  const hunters=FLIGHTS.filter(F=>F.st==='msn'&&F.order[0].K&&(F.evt===E||(F.mis==='CAP'&&live.some(b=>Math.hypot(b.K.x-F.order[0].K.x,b.K.z-F.order[0].K.z)<90000))));
  for(const F of hunters){if(!live.length)break;if(F.mis==='CAP'&&F.commit!==E){F.commit=E;radio(`${F.cs}1`,`${F.cs} 편대 커밋! 적기 요격하러 간다.`);}if(F.evt===E)F.vid=2;
    for(const J of F.order){if(!J.kin)continue;if(J.amm==null)J.amm=J.g.userData.lk?aamCount(J):(AAM_N[J.type||F.ac]||4);
      let B=J.tgt&&live.includes(J.tgt)?J.tgt:null;if(!B)B=live.reduce((a,b)=>Math.hypot(b.K.x-J.K.x,b.K.z-J.K.z)<Math.hypot(a.K.x-J.K.x,a.K.z-J.K.z)?b:a);
      const hi=hunters.indexOf(F);J.nav='chase';J.tgt=B;J.off=(J.k%2?-1:1)*(500+hi*380);J.chAlt=B.K.y+200+hi*450;const d=Math.hypot(B.K.x-J.K.x,B.K.y-J.K.y,B.K.z-J.K.z);J.fT=(J.fT||0)-dt;
      if(J.amm>0&&J.fT<=0&&d<(J.amm>2?32000:8000)&&!MSLS.some(m=>m.alive&&m.tg===B&&m.shooter)){J.fT=6+Math.random()*4;fireAAM(J,B);}}}
  if(!live.length&&!E.res&&!E.B.some(b=>b.st==='fall')){const scs=FLIGHTS.filter(F=>F.evt===E),sc=scs[0],k=E.kills,n=E.B.length;scs.slice(1).forEach(G=>{G.order.forEach(J=>{if(J.kin){J.tgt=null;J.nav='circ';J.C={x:J.K.x,z:J.K.z,r:3500,dir:1,alt:6800,amp:300,ph:0,v:220};}});G.vid=2;});
    FLIGHTS.forEach(F=>{if(F.commit===E){F.commit=null;F.order.forEach(J=>{if(J.kin){J.tgt=null;msnNav(F,J);}});radio(`${F.cs}1`,'교전 종료. CAP 스테이션 복귀.');}});
    if(sc){sc.order.forEach(J=>{if(J.kin){J.tgt=null;J.nav='circ';J.C={x:J.K.x,z:J.K.z,r:3500,dir:1,alt:6000,amp:300,ph:0,v:220};}});evEnd(sc,k>0);sc.vid=2;}
    else{E.res=true;if(EV.cur===E)EV.cur=null;ordUpd=1;if(k>0)EV.ok++;else EV.miss++;}
    radio('MCRC',k===n?`적기 ${n}기 전원 격추 확인. 훌륭한 대응이다!`:k?`적기 ${k}기 격추, ${n-k}기 북쪽으로 도주.`:'적기 전원 이탈 — 요격 실패. 작전사령부 보고 바람.');
    if(WAR.siren&&!WAR.raid)setTimeout(()=>{radio('방송실','공습경보 해제.');sirenOff();},4000);}}
/* ---- 작전 표적 목록 (비행단장이 작전을 직접 구성할 때 고르는 적 표적들) ---- */
const OPDEF=[
  {k:'MSL',code:'섬광',n:'야간 적 탄도미사일 기지 정밀폭격',night:true,tgt:{x:-16000,z:-46000,nm:'서부 산악 탄도미사일 기지'},d:'이동식 발사차량 6대와 지하 미사일 저장고 식별. 다음 공습 전에 파괴하라.',eff:'msl',
    need:[{m:'STRIKE',t:['b2','b1b','b52'],n:1,l:'전략폭격기 (B-2 권장)'},{m:'ESC',t:['f22','f15e','f35'],n:2,l:'호위 전투기 2기 이상'},{m:'TNK',t:['kc330'],n:1,l:'공중급유기 (선택)',opt:true}]},
  {k:'AB',code:'철퇴',n:'적 전방 비행장 활주로 파괴',tgt:{x:9000,z:-42000,nm:'적 전방 비행장'},d:'적 MiG 편대의 출격 기지. 활주로와 유도로를 파괴해 적기 침투를 막아라.',eff:'air',
    need:[{m:'STRIKE',t:['b1b','b52'],n:1,l:'폭격기 (B-1B · B-52)'},{m:'ESC',t:['f22','f15e','f35'],n:2,l:'호위 전투기 2기 이상'}]},
  {k:'ART',code:'불벼락',n:'적 포병 진지 타격',tgt:{x:-9000,z:-30000,nm:'전선 북방 산악 포병 진지'},d:'아군 전방 부대를 포격 중인 산악 포병 진지. 정밀유도폭탄으로 진지 입구를 무너뜨려라.',
    need:[{m:'STRIKE',t:['f15e','f35','f16'],n:2,l:'타격 전투기 2기 이상 (F-15K 권장)'},{m:'CAP',t:['f22','f15e','f35'],n:2,l:'전투초계 엄호 (선택)',opt:true}]},
  {k:'SEAD',code:'유령',n:'적 방공망 제압 (SEAD)',tgt:{x:4000,z:-36000,nm:'적 지대공 미사일 기지'},d:'후속 폭격을 위해 적 지대공 미사일 레이더와 발사대를 먼저 제거하라.',eff:'air',
    need:[{m:'STRIKE',t:['f35','f15e'],n:2,l:'타격기 2기 이상 (스텔스 F-35A 권장)'},{m:'ESC',t:['f22','f15e'],n:2,l:'호위 2기 이상 (F-22 권장)'}]},
  {k:'LIFT',code:'생명선',n:'전방 부대 긴급 탄약 공수',d:'전방 기지에 탄약과 의약품을 긴급 수송하라. 적기 위협 — 호위 필요.',
    need:[{m:'TRN',t:['c17','c130','c5'],n:1,l:"수송기 (C-17)"},{m:'TESC',t:['f15e','f22','f35'],n:2,l:'수송기 호위 2기 이상'}]},
  {k:'REC',code:'매의 눈',n:'적 지휘소 · 미사일 기지 사진 정찰',d:'다음 타격을 위해 적 지휘소와 발사 진지를 정찰 촬영하라.',
    need:[{m:'RECON',t:['f15e','f35'],n:1,l:'정찰기 (F-15K · F-35)'},{m:'ESC',t:['f22','f15e'],n:2,l:'호위 (선택)',opt:true}]},
  {k:'NAV',code:'해일',n:'적 해군기지 정밀타격',tgt:{x:30000,z:-44000,nm:'카론 만 연안 적 잠수함 기지'},d:'잠수함 기지 방공호와 부두를 타우러스 · JDAM으로 정밀 타격하라. 장거리 — 급유기 지원 필요.',
    need:[{m:'STRIKE',t:['f15e'],n:2,l:'F-15K 타격 편대 2기 이상'},{m:'TNK',t:['kc330'],n:1,l:'KC-330 공중급유기 (선택)',opt:true}]},
  {k:'CMD',code:'참수',n:'야간 적 지휘부 벙커 파괴',night:true,tgt:{x:-4000,z:-52000,nm:'적 전방 지휘부 지하 벙커'},d:'지하 깊은 벙커 — 대형 관통탄을 실은 B-2 스텔스 폭격기만 가능. 야간에 은밀히 침투하라.',eff:'msl',
    need:[{m:'STRIKE',t:['b2'],n:1,l:'B-2 스텔스 폭격기'},{m:'ESC',t:['f22'],n:2,l:'F-22 호위 2기 이상'},{m:'TNK',t:['kc330'],n:1,l:'공중급유기 (선택)',opt:true}]}];
/* ---- 작전 (비행단장이 작전사령부 명령에 맞춰 구성 — directive.js가 명령 연결 · 평가): 작전 유형 · 표적(목적지) 지정 → 편대 패키지 구성 → 작전 개시 → 결과 판정 */
const TARGETS=[];   // 캠페인(campaign.js)이 아직 파괴되지 않은 적 기지로 채움
const TRN_DESTS=[{x:-38000,z:40000,name:'카스틸 기지'},{x:-6000,z:40000,name:'후방 보급창 (리벤)'},{x:40000,z:30000,name:'베로나 항 기지'}];   // 2026-12-09: 수송 임무는 모두 기지 남쪽(후방)으로
const OPTYPE={STRIKE:{n:'적 표적 타격',ic:'💥',roles:['STRIKE','ESC','TNK','CAP'],main:'STRIKE',tgt:true},
  CAS:{n:'근접항공지원 (아군 지상군 지원)',ic:'🪖',roles:['STRIKE','ESC','TNK'],main:'STRIKE',cas:true},
  CAP:{n:'전투초계 (공중 방어)',ic:'🛡',roles:['CAP','CAPR','TNK'],main:'CAP'},
  CAPR:{n:'CAP 공중급유 (초계기 연료 보급)',ic:'⛽',roles:['CAPR','ESC'],main:'CAPR'},
  TRN:{n:'수송 임무',ic:'📦',roles:['TRN','ESC'],main:'TRN',dest:true},
  RECON:{n:'정찰 임무',ic:'📷',roles:['RECON','ESC'],main:'RECON'},
  MAR:{n:'해상 초계',ic:'🌊',roles:['MAR','TNK'],main:'MAR'},
  TRAIN:{n:'훈련 비행',ic:'🎯',roles:['BOMB','ACM','AAR','TNK'],main:null}};
const OPCODE=['섬광','철퇴','불벼락','유령','매의 눈','해일','참수','생명선','천둥','독수리','송골매','청룡','백두','한라'];
WAR.ops=[];WAR.opN=0;
function opLaunch(){const D=CMD.op,T=OPTYPE[D.type];if(!T||!D.pkg.length)return;if(T.tgt&&D.tgt==null){toast('표적을 고르세요');return;}if(T.cas&&!casTgt()){toast('지금은 지상군 근접지원 요청이 없습니다 — 작전사령부 명령을 기다리세요');return;}if(CTRL.crash)return;if(!dirPre(D))return;
  const c=OPCODE[WAR.opN%OPCODE.length],code=WAR.opN>=OPCODE.length?`${c}-${Math.floor(WAR.opN/OPCODE.length)+1}`:c;WAR.opN++;
  const O={code,type:D.type,n:T.n,tgt:T.tgt?TARGETS[D.tgt]:T.cas?casTgt():null,dest:T.dest?TRN_DESTS[D.dest||0]:null,st:'act',T:0,fl:[],res:null,main:null};
  radio('비행단장(나)',`작전 '${code}' 개시 — ${T.n}${O.tgt?` · 표적 ${O.tgt.nm}`:''}${O.dest?` · 목적지 ${O.dest.name}`:''}. 전 편대 출격 준비하라.`);
  const byP={};for(const p of D.pkg){const us=p.u.map(i=>UNITS[i]).filter(U=>U&&!uBusy(U));if(!us.length)continue;const F=orderSortie(us,p.m,p.rw,O);if(F){O.fl.push(F);byP['p'+p.id]=F;F.rfK=p.rfT;}}
  // 급유기: 지정한 편대(이번 작전 편성표 · 이미 떠 있는 편대)를 실제 편대에 연결
  for(const F of O.fl)if(F.rfK&&F.rfK.length){F.rfTo=F.rfK.map(k=>k[0]==='p'?byP[k]:FLIGHTS.find(G=>'f'+G.fid===k)).filter(Boolean);
    if(F.rfTo.length)setTimeout(()=>radio(`${F.cs}1`,`급유 대상 확인 — ${F.rfTo.map(G=>G.cs).join(' · ')} 편대. 궤도 도착하면 바로 연료 보급한다.`),3600);}
  if(!O.fl.length){WAR.opN--;return;}
  O.main=O.fl.find(F=>F.mis===T.main)||O.fl[0];O.fl.forEach(F=>{if(F.mis==='ESC'&&F!==O.main)F.escOf=O.main;});
  WAR.ops.push(O);dirLink(O);D.pkg=[];CMD.sel=[];ordUpd=1;clunk();}
function opTick(dt){for(const O of WAR.ops){O.T+=dt;if(O.st!=='act')continue;const T=OPTYPE[O.type],mf=O.fl.filter(F=>F.mis===T.main);
    if(O.type==='STRIKE'||O.type==='CAS')mf.forEach(F=>{const L=F.order[0];if(F.st==='msn'&&!F.ingr&&L.K&&Math.hypot(L.K.x-O.tgt.x,L.K.z-O.tgt.z)<16000){F.ingr=1;const es=O.fl.filter(G=>G.mis==='ESC'&&G.st==='msn').length;
      radio(`${F.cs}1`,es?'표적 지역 진입. 호위기 엄호 하에 공격 개시.':'표적 지역 진입 — 호위기 없음! 적 대공 위협 고조.');dirThreat(F,O,es);}});
    if(!O.res&&mf.some(F=>((O.type==='STRIKE'||O.type==='CAS')&&F.wcall&&F.order.some(J=>J.passes>0))||(O.type==='RECON'&&F.rcDone)||(O.type==='TRN'&&F.trn===2))){O.res='ok';WAR.opOk++;ordUpd=1;
      radio(O.type==='STRIKE'||O.type==='CAS'?`${mf[0].cs}1`:'작전사령부',O.type==='CAS'?'표적 명중! 적 기갑 대열 격파 — 지상군이 진지를 지켜냈다는 보고.':O.type==='STRIKE'?'표적 명중! 2차 폭발 다수 — 표적 파괴 확인.':O.type==='RECON'?'정찰 영상 분석 완료 — 적 지휘소 · 발사 진지 위치 확정.':`${O.dest.name} 화물 하역 완료. 전방 부대 보급 성공!`);
      setTimeout(()=>radio('작전사령부',`작전 '${O.code}' 목표 달성! 편대 귀환 명령을 내리십시오.`),3500);
      if(O.tgt)campHit(O,mf);
      if(O.tgt)for(let i=0;i<5;i++)setTimeout(()=>airBoom(O.tgt.x+(Math.random()-.5)*400,(O.tgt.gy||0)+40+Math.random()*80,O.tgt.z+(Math.random()-.5)*400,2.2),1500+i*900);}
    if(!O.fl.some(F=>FLIGHTS.includes(F)&&F.st!=='park')){O.st='done';O.endT=O.T;ordUpd=1;
      if(!O.res){if(T.main&&['STRIKE','CAS','RECON','TRN'].includes(O.type)){O.res='fail';WAR.opFail++;campOpFail(O);radio('작전사령부',`작전 '${O.code}' — 목표 미달성으로 종료.`);}else{O.res='ok';radio('작전사령부',`작전 '${O.code}' 종료. 전 편대 귀환 완료.`);}}
      else radio('작전사령부',`작전 '${O.code}' 종료 — 전 편대 귀환 완료. 수고했다.`);}}
  WAR.ops=WAR.ops.filter(O=>O.st==='act'||O.T-O.endT<90);}
