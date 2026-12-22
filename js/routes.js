// 경로 위의 자세: 진행 방향 · 상승각 · 선회 경사 · 애프터버너(가속·상승 중)
function poseAt(m,s,dt,vAct){const P=m.path,L=P[P.length-1][4];if(!m.loop)s=Math.max(0,Math.min(L-1e-3,s));
  const p=pathAt(P,s,m.o),v=vAct??p[3],k=p[2]>5?40:8;
  const a=pathAt(P,m.loop?s+k:Math.min(L-1e-3,s+k),{}),b=pathAt(P,m.loop?s-k:Math.max(0,s-k),{});
  const dx=a[0]-b[0],dz=a[1]-b[1],hd=Math.hypot(dx,dz),hdg=hd>.5?Math.atan2(dx,dz):(m.hdg??0);
  const sl=Math.atan2(a[2]-b[2],Math.max(hd,1));let pitch=-sl-(p[2]>(m.fgt?.01:.5)&&p[2]<60&&v>60?(sl>0?Math.min(.12,Math.max(0,.3-sl)):.12):0);   // 2026-12-09: 상승 경로가 이미 가파르면 기수를 더 들지 않음 → 이륙 뒤 자세가 휙 바뀌지 않음
  if(m.fgt&&dt>0){if(p[2]<=.01&&(m.alt??0)>1e-4&&v>45)m.nw=0;if(m.nw!=null){if(p[2]>.01)m.nw=null;else{m.nw+=dt;const f=m.nw<5.5?1:Math.max(0,1-(m.nw-5.5)/2.2);pitch=-.15*f;if(!f)m.nw=null;}}}   // 2026-12-09: 전투기 착륙 — 뒷바퀴만 닿은 채 기수를 들고 달리다(에어로브레이킹) 활주로 중간쯤에서 앞바퀴를 내림
  let dh=hdg-(m.hdg??hdg);dh=Math.atan2(Math.sin(dh),Math.cos(dh));const tb=p[2]>20&&dt>0?Math.max(-1.35,Math.min(1.35,Math.atan(-dh/dt*v/9.8))):0;m.bank=(m.bank||0)*.92+tb*.08;m.hdg=hdg;
  const pt=(dt>0&&m.pt!=null&&Math.abs(pitch-m.pt)<.6)?m.pt+(pitch-m.pt)*Math.min(1,dt*1.8):pitch;m.pt=pt;   // 자세를 천천히 바꿈: 접지 뒤 기수가 툭 떨어지지 않음
  let gx=0,gy=0,gr=0,gw=0;if(WXNOW==='wind'&&dt>0&&p[2]>1.2&&p[2]<450&&(m.alt??p[2])>=p[2]-.02){const T=performance.now()/1000+(m.ph||(m.ph=Math.random()*100)),k=Math.min(1,(p[2]-1.2)/30)*Math.min(1,(450-p[2])/150);   // 2026-12-08: 바람 부는 날 착륙 접근 중 돌풍에 흔들림 (접지 직전엔 잦아듦)
    gr=k*(.11*Math.sin(T*1.7)+.06*Math.sin(T*4.1+1.3));gw=k*.04*Math.sin(T*1.1+.7);gx=k*(1.8*Math.sin(T*.8+2.1)+.5*Math.sin(T*2.9));gy=k*(.6*Math.sin(T*2.3)+.3*Math.sin(T*5.3+.4));}
  m.g.position.set(p[0]+gx*Math.cos(hdg),p[2]+gy,p[1]-gx*Math.sin(hdg));m.g.rotation.order='YXZ';m.g.rotation.set(pt,hdg+gw,m.bank+gr);if(m.nw!=null&&pt<0)m.g.position.y+=Math.sin(-pt)*(m.gz||2.5);
  const acc=dt>0?(v-(m.v??v))/dt:0,clb=dt>0?(p[2]-(m.alt??p[2]))/dt:0;m.v=v;m.alt=p[2];
  m.abT=((v>6&&acc>2.5&&p[2]<5)||(clb>8&&v>60&&p[2]<1400))?1.2:Math.max(0,(m.abT||0)-dt);
  m.ab.forEach(c=>{c.visible=m.abT>0;c.scale.setScalar(.8+Math.random()*.4);});
  return Math.hypot(p[0]-camera.position.x,p[1]-camera.position.z,p[2]-camera.position.y)/(v>20?1:3);}
function poseMover(m,dt){const L=m.path[m.path.length-1][4];const v=pathAt(m.path,m.s,m.o)[3];if(m.loop||m.s<L)m.s+=v*dt;return poseAt(m,m.s,dt);}
function tTable(P){P[0].t=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];b.t=a.t+(b.hold!=null?b.hold:(b[4]-a[4])/Math.max(.8,(a[3]+b[3])/2));}P.T=P[P.length-1].t;return P;}
// 경로 위 지점 s에서 d초 정지(관제 대기): 같은 위치 점을 두 번 넣고 두 번째에 대기 시간을 붙인다
function withHolds(P,holds){for(const h of holds.slice().sort((a,b)=>b.s-a.s)){if(!(h.d>0))continue;let i=P.findIndex(q=>q[4]>=h.s);if(i<1)i=1;const a=P[i-1],b=P[i],f=(h.s-a[4])/Math.max(1e-6,b[4]-a[4]);
  const q=a.map((v,j)=>v+(b[j]-v)*f);q[3]=.3;const q2=q.slice();q2.hold=h.d;P.splice(i,0,q,q2);}return P;}
function sAtT(P,t){if(t<=0)return 0;if(t>=P.T)return P[P.length-1][4];let lo=0,hi=P.length-1;while(hi-lo>1){const q=(lo+hi)>>1;if(P[q].t<=t)lo=q;else hi=q;}const a=P[lo],b=P[hi];return a[4]+(b[4]-a[4])*(t-a.t)/Math.max(1e-6,b.t-a.t);}
function tAtS(P,s){let lo=0,hi=P.length-1;while(hi-lo>1){const q=(lo+hi)>>1;if(P[q][4]<=s)lo=q;else hi=q;}const a=P[lo],b=P[hi];return a.t+(b.t-a.t)*(s-a[4])/Math.max(1e-6,b[4]-a[4]);}
/* ---------- 편대 운항: 일렬 택싱 → 13L 간격 이륙 → 소티 → 편대로 귀환(오버헤드 브레이크) → 13R 착륙 → 엄체호·대기선으로 ----------
   건너편 단지는 모든 지상 이동이 서쪽으로 한 방향으로 흐르게 짰다: 서쪽 끝에서 활주로 2를 건너 13L로 이륙, 13R에 내려 동쪽 연결로로 빠져나옴 */
// ===== 지상 경로 =====
// 점 목록 [x,z,속도] → 꺾이는 곳 모서리를 반경 r로 깎아 부드럽게, 꺾임이 크면 감속
function polyV(P,r=11){const out=[];for(let i=0;i<P.length;i++){const p=P[i];if(i===0||i===P.length-1){out.push([p[0],p[1],0,p[2]]);continue;}
  const a=P[i-1],b=P[i+1],l1=Math.hypot(p[0]-a[0],p[1]-a[1]),l2=Math.hypot(b[0]-p[0],b[1]-p[1]);if(l1<1e-3||l2<1e-3){out.push([p[0],p[1],0,p[2]]);continue;}
  const t1=[(p[0]-a[0])/l1,(p[1]-a[1])/l1],t2=[(b[0]-p[0])/l2,(b[1]-p[1])/l2],turn=Math.acos(Math.max(-1,Math.min(1,t1[0]*t2[0]+t1[1]*t2[1])));
  if(turn<.1){out.push([p[0],p[1],0,p[2]]);continue;}const rr=Math.min(r,l1*.45,l2*.45),vv=Math.min(p[2],turn>1.2?6:turn>.6?8:11);
  out.push([p[0]-t1[0]*rr,p[1]-t1[1]*rr,0,vv],[p[0]+t2[0]*rr,p[1]+t2[1]*rr,0,vv]);}return out;}
// ===== 활주로 선택 · 라스트 찬스 · 출발 경로 =====
// 13L(북쪽, z=RWZ) · 13R(남쪽, z=RWZ2). 출발은 모두 서쪽 끝에서 동쪽으로 이륙. 건너편 활주로를 쓰려면 서쪽 끝 연결로에서 가로질러 간다.
const RWN=z=>z===RWZ?'13L':'13R';
// 라스트 찬스(EOR) 점검 구역: 13L 서쪽 끝 옆 — 평행 유도로와 활주로 사이. 들어오는 줄(LCZ1) → 비스듬한 점검 칸(LCZ) → 나가는 줄(LCZ2) → 정지선
// 활주로 정렬 · 이륙 활주 · 상승. fromN: 북쪽에서 진입(전투기·수송기), 아니면 남쪽(폭격기)
function runwayRun(w,z,heavy,lo,vlo,fromN){const s=fromN?-1:1;
  if(heavy){w.push([-1388,z+s*16,0,5],[-1374,z+s*4,0,5],[-1352,z,0,5],[-1336,z,0,6]);const iLU=w.length-1;for(const [dx,v] of[[30,16],[160,32],[480,52]])if(-1336+dx<lo-60)w.push([-1336+dx,z,0,v]);   // 2026-12-10: 대형기도 정렬하자마자 힘차게 가속(예전엔 거리 비례로 아주 천천히 출발)
    w.push([lo,z,0,vlo],[lo+650,z,70,vlo+16],[lo+2400,z-150,420,vlo+45]);const iAir=w.length-1;w.push([lo+8000,RWZ-700,1500,150],[lo+16000,RWZ-1500,3200,185]);return {iLU,iAir};}
  w.push([-1388,z+s*14,0,7],[-1376,z,0,8],[-1355,z,0,10],[-1340,z,0,13]);const iLU=w.length-1;
  return {iLU,...fClimb(w,z)};}
// 2026-12-09 전투기 이륙: 이륙 지점부터 같은 상승각(G)으로 활주로 위를 곧게 올라가다 활주로 끝(x 1400)에서 왼쪽(북쪽)으로 부드럽게 선회 → 북쪽으로 곧게 뻗은 뒤 자유 비행으로 넘김(iKin)
function fClimb(w,z,xl=-960,vl=80){const G=.2,XE=1400,R=1300,a0=(XE-xl)*G,aL=a0+PI/2*R*G;w.push([xl,z,0,vl],[XE,z,a0,150]);const iAir=w.length-1;
  w.push(...arc(XE,z-R,R,PI/2,0,a0,150,48,aL,170),[XE+R,z-R-2500,aL+2500*G,195]);const iKin=w.length-1;w.push([XE+R,z-R-9000,aL+9000*G,240]);return {iAir,iKin};}
const firstIdx=(w,f)=>{for(let i=0;i<w.length;i++)if(f(w[i]))return i;return Math.max(0,w.length-1);};
// 북쪽(전투기 · 수송기): raw는 [-1373,TWZ]로 끝나는 택싱 경로(x,z,속도)
function idxNear(w,x,z){let b=0,bd=1e9;w.forEach((p,i)=>{const d=Math.hypot(p[0]-x,p[1]-z);if(d<bd){bd=d;b=i;}});return b;}
function depNorth(raw,o={}){const B=raw.slice(0,-1).map(p=>p.slice(0,3)),fs=!!o.fromS,rw=fs?'R':(o.rw||'L');let w,iLC=-1,iX=-1,iTo,lcz=null,slot=-1,cross2=false,south=false;
  if(o.lc){const Z=rw==='R'?LCZONES.RW:LCZONES.LW,P=Z.P;lcz=Z;slot=o.big?lcPickBig(Z):lcPick(Z,o.k||0,false);const x=o.big?(LCX8[slot]+LCX8[slot+1])/2:LCX8[slot],q=(a,b,v)=>[...P(a,b),v];
    const l=B[B.length-1],eb=B.length>1&&l[0]>B[B.length-2][0]+1;let pre=B.slice();
    if(fs){pre.push([-1108,NTWZ,o.big?7:10],[-1094,NTWZ-12,5]);south=true;}   // 남쪽 출발(쌍둥이 격납고 · F-35 엄체호 · 폭격기): 남쪽 유도로에서 곧장 13R 옆 남쪽 구역으로
    else if(rw==='R'){pre.push([-1373,TWZ,12],[-1388,TWZ+14,7],[-1388,RWZ-RWW/2-14,5],[-1388,RWZ2+RWW/2+16,6],[-1388,NTWZ-12,6],[-1373,NTWZ,9],[-1108,NTWZ,10],[-1094,NTWZ-12,5]);cross2=true;south=true;}
    else if(eb)pre.push([-1100,TWZ,8],[-1088,TWZ+12,5]);else if(l[1]<TWZ+3&&l[0]>-1100)pre.push([-1100,TWZ,9]);
    const S1=polyV([...pre,q(-1135,LCZ1,6),q(x+18,LCZ1,4),q(x,LCZ,2.5)],o.big?16:9),S2=polyV([q(x,LCZ,2.5),q(x-9,LCZ+7.5,3),q(x-24,LCZ2,5),q(-1372,LCZ2,6),q(-1388,LCZ2+10,5),q(-1388,RWZ-RWW/2-14,4)],o.big?14:8);
    iLC=S1.length-1;w=[...S1,...S2.slice(1)];if(rw==='R'&&!fs)iX=idxNear(w,-1388,RWZ-RWW/2-14);iTo=w.length-1;
    if(fs&&o.rwT==='L'){iX=iTo;w.push([-1388,RWZ2,0,5],[-1388,RWZ+RWW/2+16,0,4]);iTo=w.length-1;}}   // 남쪽에서 13L로: 13R을 건너서
  else{w=polyV([...B,[-1373,TWZ,12],[-1388,TWZ+14,7],[-1388,RWZ-RWW/2-14,5]],o.heavy?24:11);iTo=w.length-1;
    if(rw==='R'){iX=iTo;w.push([-1388,RWZ,0,6],[-1388,RWZ+RWW/2+14,0,7],[-1388,RWZ2-RWW/2-14,0,6]);iTo=w.length-1;}}
  const iM=firstIdx(w,p=>p[0]<-1100&&p[1]>TWZ+4);
  const toL=fs&&o.rwT==='L'&&iX>=0,z=toL?RWZ:rw==='R'?RWZ2:RWZ,R=runwayRun(w,z,!!o.heavy,o.lo,o.vlo,!south);
  return {w,iM,iLC,iX,iTo,iH:iTo,iLU:R.iLU,iAir:R.iAir,iKin:R.iKin,iDoor:o.iDoor??-1,rwz:z,rwx:toL?RWZ2:(rw==='R'&&!fs?RWZ:null),lcz,slot,cross2,big:!!o.big};}

// 남쪽(폭격기): raw는 [-1373,NTWZ]로 끝남. 13R은 바로 정렬, 13L은 13R을 건너서
function depSouth(raw,o={}){if(o.lc)return depNorth(raw,{...o,fromS:true,heavy:true,big:true,rwT:o.rw||'R'});   // 폭격기: 남쪽 라스트 찬스 구역에서 점검 뒤 이륙
  const B=raw.slice(0,-1).map(p=>p.slice(0,3)),rw=o.rw||'R';
  const w=polyV([...B,[-1373,NTWZ,12],[-1388,NTWZ-14,6],[-1388,RWZ2+RWW/2+20,5]],22);w[w.length-1][3]=5;
  const iM=firstIdx(w,p=>p[0]<-1360),iH=w.length-1;let iX=-1,iTo=iH;
  if(rw==='L'){iX=iH;w.push([-1388,RWZ2,0,5],[-1388,RWZ+RWW/2+16,0,4]);iTo=w.length-1;}
  const z=rw==='L'?RWZ:RWZ2,R=runwayRun(w,z,true,o.lo,o.vlo,false);
  return {w,iM,iLC:-1,iX,iTo,iH:iTo,iLU:R.iLU,iAir:R.iAir,iKin:R.iKin,iDoor:o.iDoor??-1,rwz:z,rwx:rw==='L'?RWZ2:null};}
// 엄체호: 진입로 → 고리 유도로(한 방향) → 유도선 서쪽 → 서쪽 끝 연결로(-1120) → 평행 유도로
function hasRaw(S){const Rd=LOOPS[S.loop],J=S.J,c=shW(S,0,0),d=shW(S,0,FZ+FT+3),P=[[c[0],c[1],2],[d[0],d[1],4],[S.A[0],S.A[1],6],[J.q[0],J.q[1],7]];
  for(let i=J.i+1;i<Rd.length-1;i++)P.push([Rd[i][0],Rd[i][1],9]);const xe=Rd[Rd.length-1][0];P.push([xe,62,8],[xe,TWZ-14,7],[xe-14,TWZ,9],[-1373,TWZ,15]);return P;}
const hasDep=(S)=>(o={})=>depNorth(hasRaw(S),{...o,iDoor:2});
function hasTail(S){const Rd=LOOPS[S.loop],J=S.J,x0=Rd[0][0],P=[[400,TWZ+12,8],[386,TWZ,7],[x0+14,TWZ,11],[x0,TWZ-14,7],[x0,62,8]];for(let i=1;i<=J.i;i++)P.push([Rd[i][0],Rd[i][1],9]);
  P.push([J.q[0],J.q[1],7],...hasTurn(S));return polyV(P,8).slice(1);}
// 귀환: 엄체호 앞마당으로 곧장 들어와 입구 앞에 기수를 안쪽으로 두고 멈춤 → 토잉카가 돌려서 꼬리부터 밀어 넣음
function hasTurn(S){const L=FZ+FT;return [[0,L+26,4],[0,L+20,1.2]].map(([x,z,v])=>[...shW(S,x,z),v]);}
// 야외 주기장: 기수가 유도로 쪽 → 곧바로 평행 유도로
// 대각선 차양(기수 남서쪽): 앞으로 바로 나가 평행 유도로로 · 귀환은 동쪽 기둥(col)에서 뒤쪽 통로(lane)로 올라가 서쪽으로 가다 45° 꺾어 뒤에서 들어옴
const dgDep=(x,cz)=>(o={})=>depNorth([[x,cz,2],[x-14,cz+14,4],[x-26,cz+30,5],[x-40,TWZ,8],[-1373,TWZ,15]],o);
function dgTail(x,cz,col,lane){const xi=x+cz-lane,P=[[1388,TWZ+12,8],[1388,TWZ,7],[col+14,TWZ,13],[col,TWZ-14,6],[col,lane+14,5],[col-14,lane,5]];if(xi+14<col-16)P.push([xi+14,lane,4]);P.push([xi,lane,3.5],[x+14,cz-14,3],[x,cz,1.2]);return polyV(P,8).slice(1);}
// 반원형 격납고(기수 남쪽, 앞뒤 뚫림): 앞으로 바로 출격 · 귀환은 동쪽 기둥(col)에서 뒤쪽 통로(lane)로 올라가 서쪽으로 가다 뒤에서 곧장 들어옴
function hgTail(x,pz,col,lane){return polyV([[1388,TWZ+12,8],[1388,TWZ,7],[col+14,TWZ,13],[col,TWZ-14,6],[col,lane+14,5],[col-14,lane,5],[x+16,lane,4],[x,lane+16,3],[x,pz-12,2.5],[x,pz,1.2]],8).slice(1);}
const apDep=(x,pz=108)=>(o={})=>depNorth([[x,pz,2],[x,128,6],[x,TWZ,8],[-1373,TWZ,15]],o);
function aeTail(x){return polyV([[1388,TWZ+12,8],[1388,TWZ,7],[662,TWZ,13],[650,TWZ-14,6],[650,98,5],[640,82,4],[525,82,4],[505,72,4],[x+15,72,5],[x+5,76,3.5],[x,86,3],[x,100,1.2]],7).slice(1);}
function apTail(x,h=30,pz=108){return polyV([[1388,TWZ+12,8],[1388,TWZ,7],[x+h+12,TWZ,13],[x+h,TWZ-14,6],[x+h,pz-16,5],[x+h-10,pz-26,4],[x+4,pz-24,3.5],[x,pz-14+(pz<108?4:4),3],[x,pz,1.2]],8).slice(1);}
// 수송기 계류장: 기수 남쪽 → 앞으로 나가 평행 유도로. 돌아올 때는 옆 통로(cx)로 북쪽까지 올라갔다가 기수부터 자리로
const TPZ=84;   // 수송기 주기 위치(기체 중심 z)
const tDep=(x,lo,vlo)=>(o={})=>depNorth([[x,TPZ,2],[x,TPZ+24,4],[x,TWZ,5],[-1373,TWZ,11]],{...o,heavy:true,lo,vlo,lc:false});
const tTail=(x,cx)=>cx<x?polyV([[1388,TWZ+12,8],[1388,TWZ,7],[cx+30,TWZ,9],[cx,TWZ-28,5],[cx,64,5],[cx+20,44,4],[x-26,44,4],[x,66,3],[x,80,2.5],[x,TPZ,1.2]],24).slice(1):polyV([[1388,TWZ+12,8],[1388,TWZ,7],[cx+30,TWZ,9],[cx,TWZ-28,5],[cx,68,5],[cx-26,46,4],[x+26,46,4],[x,70,3],[x,82,2.5],[x,TPZ,1.2]],24).slice(1);
// 폭격기(활주로 남쪽): 주기 위치에서 앞으로 → 뒤쪽 출발 유도로 서쪽 → 연결로
const bomDep=(x,lo,vlo,inH)=>(o={})=>depSouth([[x,inH?B2Z:BZ,2],[x,(inH?B2Z:BZ)-30,4],[x,NTWZ,6],[-1373,NTWZ,12]],{...o,lo,vlo,iDoor:inH?1:-1});
const bomTail2=x=>polyV([[1388,NTWZ-12,8],[1388,NTWZ,7],[x+40,NTWZ,8],[x,NTWZ+30,4],[x,B2Z-44,1.2]],20);   // B-2: 격납고 뒷문 밖에서 멈추고 토잉카가 끌어 넣음
const bomTail=x=>polyV([[1388,NTWZ-12,8],[1388,NTWZ,7],[x+44,NTWZ,8],[x,NTWZ+36,4],[x,BZ-16,1.2]],20);   // 주기장 뒷길 없음: 앞 유도로에서 기수부터 들어와 멈춤 → 토잉카가 돌려 후진 주기 (B-2는 격납고 앞에서)
// 착지 후 활주 · 탈출: 북쪽(전투기 · 수송기)은 동쪽 끝(ex)에서 북쪽으로, 남쪽(폭격기)은 남쪽으로. 건너편 활주로를 가로지르면 정지선(iC) 반환
// 전투기 착륙 후: 활주로 동쪽 끝에서 라스트 찬스 구역(13L → LE, 13R → RE)에 들어가 잠깐 점검 → 주기장. 13R에서 내리면 400 연결로로 두 활주로를 건넘
// 귀환 점검 구역은 착륙 활주로가 아니라 '돌아갈 곳(격납고) 방향'으로 정함 — 편대 전체가 같은 줄에서 점검
// 북쪽 집(엄체호 · 북쪽 주기장) → 31R 동쪽(LE) 구역, 남쪽 집(남쪽 알러트 등) → 31L 동쪽(RE) 구역. 반대쪽 활주로에 내렸으면 동쪽 끝에서 다른 활주로를 건너감
function rollExitLC(w,zl,tail,k,south){const Z=south?LCZONES.RE:LCZONES.LE,sl=lcPick(Z,k,true),x=LCX8[sl],q=(a,b,v)=>[...Z.P(a,b),v];
  w.push([700,zl,0,28],[1260,zl,0,10]);let iC=null,xz=null,p0;
  if(!south&&zl===RWZ)p0=[1376,zl-12,8];
  else if(south&&zl===RWZ2)p0=[1376,zl+12,8];
  else if(!south){w.push([1376,zl-12,0,8],[1388,RWZ2-RWW/2-12,0,7]);p0=[1388,RWZ+RWW/2+14,6];xz=RWZ;}     // 13R 착륙 → 13L 건너 북쪽 구역
  else{w.push([1376,zl+12,0,8],[1388,RWZ+RWW/2+12,0,7]);p0=[1388,RWZ2-RWW/2-14,6];xz=RWZ2;}           // 13L 착륙 → 13R 건너 남쪽 구역
  if(xz!=null)iC=w.length;
  const S1=polyV([p0,q(-1388,RWZ-RWW/2-12,7),q(-1388,LCZ2+10,5),q(-1372,LCZ2,5),q(x-24,LCZ2,4),q(x-9,LCZ+7.5,3),q(x,LCZ,2)],8);w.push(...S1);const iLC=w.length-1,c0=Z.P(-1372,LCZ2);let iEnt=null;for(let i=w.length-S1.length;i<w.length;i++)if(Math.hypot(w[i][0]-c0[0],w[i][1]-c0[1])<9){iEnt=i;break;}
  const post=[q(x,LCZ,2),q(x+18,LCZ1,4),q(-1135,LCZ1,6),q(-1120,TWZ,8)];
  const T=tail.slice();if(south)while(T.length>1&&(T[0][0]>1110||T[0][1]<NTWZ-3))T.shift();else while(T.length&&(T[0][1]>TWZ+3||T[0][0]>1300))T.shift();
  w.push(...polyV([...post,[T[0][0],T[0][1],T[0][3]||8]],8).slice(1,-1),...T);
  return {iC,xz,xc:1388,iLC,lcz:Z,slot:sl,iEnt,lcT:T};}
// 귀환 점검 칸 다시 고르기: 점검 구역 입구에 먼저 도착한 기체가 가장 안쪽 빈 칸으로 — 활주로가 달라 도착 순서가 뒤바뀌어도 앞 칸 기체를 지나쳐 갈 일이 없음
function lcReslot(F,J){J.lcEnt=true;const R=J.R,Z=R.lcz,b=J.lcSlot<4?0:4,taken=new Set(F.order.filter(q=>q!==J&&q.lcEnt&&q.lcZ===Z&&!q.done).map(q=>q.lcSlot));
  const ns=[b+3,b+2,b+1,b].find(s=>!taken.has(s));if(ns==null||ns===J.lcSlot)return;const x=LCX8[ns],q=(a,c,v)=>[...Z.P(a,c),v],p=pathAt(J.m.path,J.s,J.m.o),T=R.lcT;
  const w=polyV([[p[0],p[1],Math.max(4,J.v||4)],q(-1372,LCZ2,5),q(x-24,LCZ2,4),q(x-9,LCZ+7.5,3),q(x,LCZ,2)],8),iLC=w.length-1,post=[q(x,LCZ,2),q(x+18,LCZ1,4),q(-1135,LCZ1,6),q(-1120,TWZ,8)];
  w.push(...polyV([...post,[T[0][0],T[0][1],T[0][3]||8]],8).slice(1,-1),...T);
  J.lcSlot=ns;J.m.path=mkPath(w);J.s=0;J.m.o={};J.sLC=J.m.path.ws[iLC];J.gates=[lcAGate(F,J,J.sLC)];}
const lcAGate=(F,J,s)=>({s,id:"lcA",ok:()=>J.lcDone&&F.order.every(q=>q===J||q.crashed||q.done||!F.jets.includes(q)||(q.landed&&(q.lcDone||q.sLC<0)))&&lcArrOut(F.order,J)});
function rollExit(w,zl,side,ex,tail){
  if(side==='S'){w.push([700,zl,0,26],[1270,zl,0,10],[1376,zl+12,0,8],[1388,zl+RWW/2+12,0,8]);
    if(zl===RWZ){w.push([1388,RWZ2-RWW/2-14,0,6]);const iC=w.length-1;w.push([1388,RWZ2+RWW/2+12,0,8],...tail);return {iC,xz:RWZ2};}
    w.push(...tail);return {iC:null,xz:null};}
  if(ex>1000)w.push([700,zl,0,28],[1260,zl,0,10]);else w.push([100,zl,0,20],[ex-80,zl,0,10]);
  w.push([ex-12,zl-12,0,7],[ex,zl-RWW/2-12,0,8]);
  if(zl===RWZ2){w.push([ex,RWZ+RWW/2+14,0,6]);const iC=w.length-1;w.push([ex,RWZ-RWW/2-12,0,8],[ex,TWZ+12,0,8],...tail);return {iC,xz:RWZ};}
  w.push([ex,TWZ+12,0,8],...tail);return {iC:null,xz:null};}
// 오버헤드 패턴: 13R 위 이니셜 → 브레이크 → 다운윈드(남쪽) → 선회 강하 → 배정 활주로(zl) 최종접근 → 착지
function buildPattern(pre,xb,zj,k,arr,zl=RWZ2){const zdw=RWZ2+700,r=(zdw-zj)/2,zf=zl+(k%2?3:-3),r2=(zdw-zf)/2,w=pre.slice();w.push([xb,zj,460,125]);const iB=w.length-1;
  w.push(...arc(xb,zj+r,r,-PI/2,PI/2,460,125,26,360,98),[-2900,zdw,330,90]);const iBase=w.length-1;
  w.push(...arc(-2900,zf+r2,r2,PI/2,PI*1.5,330,88,26,120,76));const iF=w.length-1;
  const td=w.length,ex=arr.ex||1388;w.push([-1150,zf,0,68],[-700,zf,0,40]);const X=!arr.noLC&&(arr.side!=='S'||arr.lcS)?rollExitLC(w,zl,arr.tail,k,arr.side==='S'):rollExit(w,zl,arr.side,ex,arr.tail);
  return {w,td,iB,iBase,iF,iC:X.iC,xz:X.xz,xc:X.xc??(arr.side==='S'?1388:ex),ovh:true,iLC:X.iLC,lcz:X.lcz,slot:X.slot,iEnt:X.iEnt,lcT:X.lcT};}
function retW(k,arr,p0,zl){const zj=RWZ2-15*k,x0=-22*k,pre=p0?[p0]:[];pre.push([-11000+x0,zj,650,150],[-5200+x0,zj,470,132]);return buildPattern(pre,-200+600*k,zj,k,arr,zl);}   // 편대(에셜론 대형)로 천천히 이니셜 진입
// 야간 전투기: 오버헤드 없이 폭격기처럼 긴 직선 접근. 2·3·4번기는 완만한 S자로 돌아 들어가 앞 기체와 약 1.8km씩 간격을 벌림
// (13L로 내리는 기체는 북쪽, 13R은 남쪽으로 돌아서 서로 겹치지 않음)
function nightW(k,arr,p0,zl){const w=[p0||[-19000,RWZ2,1300,190]],a=w[0],ax=-8000,ay=430,L=Math.hypot(ax-a[0],zl-a[1]),E=1800*k,sg=zl===RWZ?-1:1;
  const pt=(t,d)=>[a[0]+(ax-a[0])*t,a[1]+(zl-a[1])*t+sg*d*(1-Math.cos(2*PI*t))/2];let d=0;
  if(E>0){let lo=0,hi=15000;for(let it=0;it<32;it++){const m=(lo+hi)/2;let s=0,q=pt(0,m);for(let i=1;i<=60;i++){const r=pt(i/60,m);s+=Math.hypot(r[0]-q[0],r[1]-q[1]);q=r;}if(s-L<E)lo=m;else hi=m;}d=lo;}
  const N=E>0?30:4;for(let i=1;i<=N;i++){const t=i/N,r=pt(t,d);w.push([r[0],r[1],a[2]+(ay-a[2])*t+60*k*Math.sin(PI*t),a[3]+(100-a[3])*t]);}
  const iA=w.length-1,ex=arr.ex||1388,zf=zl+(k%2?3:-3);w.push([-4000,zf,190,86]);const td=w.length;w.push([-1150,zf,0,70],[-700,zf,0,40]);
  const X=!arr.noLC&&(arr.side!=='S'||arr.lcS)?rollExitLC(w,zl,arr.tail,k,arr.side==='S'):rollExit(w,zl,arr.side,ex,arr.tail);
  return {w,td,iB:iA,iBase:iA,iF:iA,iC:X.iC,xz:X.xz,xc:X.xc??(arr.side==='S'?1388:ex),ovh:false,night:true,iLC:X.iLC,lcz:X.lcz,slot:X.slot,iEnt:X.iEnt,lcT:X.lcT};}
const fRet=()=>DAY?retW:nightW;
// 대형기(폭격기 · 수송기) 직진 입항
function straightIn(p0,zl,side,ex,tail,vt=72){const o=p0?1:0,w=[...(p0?[p0]:[]),[-17000,zl,1500,150],[-7500,zl,500,vt+20],[-1100,zl,0,vt],[0,zl,0,38]];
  if(side==='S'){w.push([1000,zl,0,14],[1376,zl+12,0,8],[1388,zl+RWW/2+12,0,8]);let iC=null,xz=null;if(zl===RWZ){w.push([1388,RWZ2-RWW/2-14,0,6]);iC=w.length-1;xz=RWZ2;w.push([1388,RWZ2+RWW/2+12,0,8]);}w.push(...tail);return {w,td:2+o,iB:o,iBase:1+o,iF:1+o,ovh:false,iC,xz,xc:1388};}
  w.push([1000,zl,0,12],[1376,zl-12,0,8],[1388,zl-RWW/2-12,0,8]);let iC=null,xz=null;if(zl===RWZ2){w.push([1388,RWZ+RWW/2+14,0,6]);iC=w.length-1;xz=RWZ;w.push([1388,RWZ-RWW/2-12,0,8]);}
  w.push([1388,TWZ+12,0,8],...tail);return {w,td:2+o,iB:o,iBase:1+o,iF:1+o,ovh:false,iC,xz,xc:1388};}
/* ---------- 관제 · 운항 엔진 ----------
   사령관(나)이 격납고를 골라 편대를 만들고 임무를 내리면: 무장 장착 → 조종사 탑승 → 시동 → 택싱 → 한 대씩 연속 이륙 → 임무 공역 → (귀환 명령) → 오버헤드 → 착륙 → 격납고.
   지상에서는 앞 기체와 50m 간격을 유지하고, 관제 허가가 없는 정지선에서 멈춘다. 허가는 자동 관제가 내주거나 관제탑에서 직접 내준다. */
const FLIGHTS=[],SKY=[],UNITS=[];
const CTRL={manual:false,ops:0,acc:0,warn:[],crash:null};
const WIND='바람 130도 6노트';const ME='관제탑(나)';
let ACT=[],dtG=0;
const MIS={CAP:{n:'전투초계비행 (CAP)',s:'CAP',load:{f15e:'AA',f22:'AA',f35:'AA'},bingo:1500},
  ACM:{n:'공대공 훈련 (BFM)',s:'공대공 훈련',load:{f15e:'TR',f22:'AA',f35:'AA'},bingo:1080},
  BOMB:{n:'폭격 훈련 (공대지 사격장)',s:'폭격 훈련',load:{f15e:'CAS',f35:'AG'},bingo:1320},
  ESC:{n:'호위',s:'호위',load:{f15e:'AA',f22:'AA',f35:'AA'},bingo:1900},
  TESC:{n:'수송기 호위',s:'수송기 호위',load:{f15e:'AA',f22:'AA',f35:'AA'},bingo:2400},
  RECON:{n:'전술 정찰 (사진 정찰)',s:'전술 정찰',load:{f15e:'TR',f35:'AA'},bingo:1700},
  AAR:{n:'공중급유 훈련 (KC-330)',s:'공중급유 훈련',load:{f15e:'AA',f22:'AA',f35:'AA'},bingo:1500},
  MAR:{n:'해상 초계 (카론 만)',s:'해상 초계',load:{f15e:'AG',f35:'AG',f22:'AA'},bingo:1800},
  TRN:{n:'수송 임무',s:'화물 수송',bingo:9000},TNK:{n:'공중급유 지원 (KC-330 급유 궤도)',s:'공중급유 지원',bingo:7000},
  CAPR:{n:'CAP 공중급유 (초계기 연료 보급)',s:'CAP 공중급유',bingo:7600},
  STRIKE:{n:'실전 타격 (작전 표적)',s:'실전 타격',load:{f15e:'AG',f35:'AG'},bingo:2600},
  INT:{n:'긴급 요격 (방공)',s:'긴급 요격',bingo:1500},STK:{n:'타격 대기 궤도',s:'타격 대기',bingo:1500}};
const BOMBER_T=new Set(['b52','b1b','b2','c17','c130','c5','kc330']),BOMB_T=new Set(['b52','b1b','b2']),TRANS_T=new Set(['c17','c130','c5']);   // BOMBER_T: 대형기(직진 입항 · 단기 편성)
const misOK=(m,ty)=>ty==='kc330'?(m==='TNK'||m==='CAPR'):(m==='TNK'||m==='CAPR')?false:TRANS_T.has(ty)?m==='TRN':m==='TRN'?false:(m==='BOMB'||m==='STRIKE')?ty!=='f22':BOMB_T.has(ty)?false:m==='RECON'?ty!=='f22':true;
const RANGE={x:3000,z:-6500,y:-1.2};
function parkPose(J,sp){if(sp.onPark)sp.onPark();J.m.path=tTable(mkPath(sp.dep().w));J.m.o={};J.m.hdg=undefined;J.m.bank=0;J.m.loop=false;J.s=0;J.v=0;J.kin=false;poseAt(J.m,0,0,0);J.m.ab.forEach(c=>c.visible=false);J.g.visible=true;J.act=false;J.R=null;J.gates=null;J.waitG=null;
  if(J.it){J.g.updateMatrixWorld(true);J.it.pos.copy(J.g.localToWorld(new THREE.Vector3(J.it.eye.x+SIDE[J.it.type],1.4,J.it.eye.z)));}}
function regFlightJet(J,type){const e=new THREE.Vector3(...EYE[type]);const it={kind:'board',type,g:J.g,eye:e,pos:new THREE.Vector3(),J,off:()=>J.act||!J.g.visible};J.it=it;AIRS.push(it);interact.push(it);}
function dissolve(F){const i=FLIGHTS.indexOf(F);if(i>=0)FLIGHTS.splice(i,1);(F.tmpP||[]).forEach(rmPerson);F.tmpP=[];
  F.jets.forEach(J=>{J.F=null;J.act=false;J.kin=false;if(J.U){J.U.F=null;J.cs=J.U.no;}});}
function profV(P,s){return pathAt(P,Math.max(0,Math.min(P[P.length-1][4]-1e-3,s)),{})[3];}
// 지상 이동: 경로 속도표 + 정지선 + 앞 기체 간격(중심 간 50m · 엔진 후류 고려)
function stepJet(J,dt){const P=J.m.path,L=P[P.length-1][4],p=pathAt(P,J.s,J.m.o);J.waitG=null;
  if(p[2]>3&&J.v>=20)J.v=p[3];
  else{const roll=J.sTo!=null&&J.s>J.sTo+.5&&!J.air&&profV(P,J.s+40)>25;   // 이륙 활주: 정해진 회전 지점에서 이륙 속도가 되도록 일정하게 가속 (예전엔 경로 속도표를 따라가 처음이 너무 느렸음)
    if(roll&&J.rollA==null){let sR=0,vR=80;for(let i=1;i<P.length;i++)if(P[i][4]>J.s&&P[i][2]>3){sR=P[i-1][4];vR=P[i-1][3];break;}J.rollV=vR+6;J.rollA=Math.max(1.8,Math.min(9,(vR*vR-Math.max(J.v,4)**2)/(2*Math.max(60,sR-J.s))));}
    if(!roll)J.rollA=null;
    let vt=roll?J.rollV:Math.max(p[3],profV(P,J.s+40));if(!roll)for(const d of[10,25,50,90])vt=Math.min(vt,Math.sqrt(profV(P,J.s+d)**2+2*3.2*d));
    let gS=1e9;if(J.gates)for(const g of J.gates){if(g.s>J.s-.5&&!g.ok()){gS=g.s;vt=Math.min(vt,Math.sqrt(2*2.2*Math.max(0,g.s-J.s-.3)));if(g.s-J.s<6)J.waitG=g.id;break;}}
    if(J.hold!=null){vt=Math.min(vt,Math.sqrt(2*2.5*J.hold));if(J.hold<4&&!J.waitG)J.waitG='yield';}
    if(J.F&&J.F.tStop&&canStopJ(J))vt=0;   // 사령관 '택싱 정지' 지시: 그 자리에 멈춰 알러트에 길을 내줌
    if(J.v<25){let AH=null;for(const Q of ACT){if(Q.J===J||Q.alt>3)continue;const dx=Q.x-p[0],dz=Q.z-p[1],d=Math.hypot(dx,dz);if(d>135)continue;let g=-1;
        // 같은 편대도 다른 편대도: 내 앞길(다음 정지 관문까지) 위에 있을 때만 50m 뒤에서 따라감 — 라스트 찬스 칸처럼 옆자리에 서 있으면 지나감
        {if(!AH){AH=[];const o={i:J.m.o.i||0};for(const q of[6,16,26,36,46,58,70,84,100,118]){const a=pathAt(P,Math.min(L-1e-3,J.s+q),o);AH.push([a[0],a[1],q]);}}
          for(const a of AH)if(J.s+a[2]<=gS+3&&Math.hypot(Q.x-a[0],Q.z-a[1])<13){g=a[2];break;}}
        if(g>=0)vt=Math.min(vt,Math.max(0,(g-50)*.4));}}
    const up=roll?J.rollA:profV(P,J.s+40)>25?8:2.2;J.v+=Math.max(-3.5*dt,Math.min(up*dt,vt-J.v));if(J.v<0)J.v=0;}
  J.s=Math.min(L,J.s+J.v*dt);return poseAt(J.m,J.s,dt,J.v);}
