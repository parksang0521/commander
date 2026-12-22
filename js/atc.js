// ---- 활주로 상황 (활주로별)
const onRwy=(Q,z)=>Q.alt<4&&Math.abs(Q.z-z)<RWW/2+10&&Q.x>-1460&&Q.x<1460;
function rwyFree(z,F){if(z==null)return true;for(const Q of ACT){if(F&&Q.F===F)continue;if(onRwy(Q,z))return false;}return true;}
function crossFree(z,F,xc){if(z==null)return true;for(const Q of ACT){if(F&&Q.F===F)continue;if(!onRwy(Q,z))continue;if(Q.v<1&&!Q.J.R&&Math.abs(Q.x-xc)>45)continue;return false;}return true;}
function rwyClearLand(J){const z=J.rwz||RWZ2;for(const Q of ACT){if(Q.J===J||!onRwy(Q,z))continue;if(Q.F===J.F&&Q.J.landed&&Q.J.rwz===z&&Q.x>-1000)continue;if(Q.J.landed&&Q.J.rwz===z&&Q.x>-600)continue;if(!Q.J.landed&&!Q.J.R&&(Q.J.v||0)>55&&Q.x>-400)continue;return false;}return true;}   // 2026-12-10: 앞서 내린 기체가 활주로 앞쪽(접지점에서 550m 이상)에 있거나 이륙 기체가 이미 빠르게 멀어지면 착륙 허가 — 활주로 끝에 기체가 있다고 복행하지 않음
// 그 활주로에 내려오는 기체(베이스 이후) 또는 착륙 후 아직 활주로 위
function arrShort(z){if(z==null)return false;for(const Q of ACT){const J=Q.J;if(!J.R||!J.m||J.kin||(J.rwz||RWZ2)!==z)continue;if(!J.landed&&J.s>=J.m.path.ws[J.R.iBase])return true;if(J.landed&&onRwy(Q,z))return true;}return false;}
const depRollZ=(z,F)=>FLIGHTS.some(G=>G!==F&&G.st==='dep'&&G.order.some(J=>J.rwz===z&&!J.air&&!J.kin&&J.s>J.sTo+3&&J.v<55&&J.waitG!=='go'));
// 2026-12-22: 다른 활주로를 쓰는 알러트는 기다리지 않음 — z를 주면 그 활주로를 쓰는(또는 아직 활주로가 정해지지 않은) 알러트만 셈
const scrRwz=G=>{if(G.st==='dep'){const J=G.order[0];if(J&&J.rwz!=null)return J.rwz;}return G.rwz!=null?G.rwz:null;};
const scrPending=(F,z)=>FLIGHTS.some(G=>G!==F&&G.alert&&(G.st==='scr'||(G.st==='dep'&&G.order.some(J=>!J.air&&!J.kin)))&&(z==null||scrRwz(G)==null||scrRwz(G)===z));
const rwyBlocked=z=>ACT.some(Q=>onRwy(Q,z)&&Q.v<3&&!Q.J.R);   // 정렬해 서 있는 출발기(이륙 명령 대기 등)
// ---- 허가
function clrCrossX(F,id,auto){if(F.clr[id])return;F.clr[id]=true;radio(auto?'관제탑':ME,`${F.cs}${F.bomber?'1':' 편대'}, 활주로 ${id==='crossL'?'13L':id==='crossB'?'13R · 13L':'13R'} 횡단 승인.`);}
const clrCrossL=(F,auto)=>clrCrossX(F,'crossL',auto);
function clrTaxi(F,auto){if(F.st!=='prep'&&F.st!=='scr')return;if(!F.ready)return;startDep(F);const L=F.order[0],rw=RWN(L.rwz);
  radio(auto?'관제탑':ME,F.alert?`${F.cs} 편대, 스크램블. 활주로 13L로 택싱, 정지선에서 멈추지 말 것. ${WIND}.`
    :`${F.cs}${F.bomber?'1':' 편대'}, 활주로 ${rw}로 택싱${F.lc?', 라스트 찬스 구역 경유':''}${L.rwx!=null?`, ${RWN(L.rwx)} 정지선 앞 대기`:''}.`);}
function clrCross(F,auto){if(F.clr.cross)return;F.clr.cross=true;const L=F.order[0];radio(auto?'관제탑':ME,`${F.cs}${F.bomber?'1':' 편대'}, 활주로 ${RWN(L.rwx)} 횡단 승인. ${RWN(L.rwz)}로 계속 택싱.`);}
function clrTakeoff(F,auto){if(F.clr.toF)return;F.clr.toF=true;const n=F.order.length,rw=RWN(F.order[0].rwz);
  if(F.holdGo){radio(auto?'관제탑':ME,`${F.cs}1, 활주로 ${rw} 진입 후 정렬 대기 (라인업 앤 웨이트). ${WIND}.`);setTimeout(()=>radio(`${F.cs}1`,`${rw} 정렬 대기, ${F.cs}1.`),1500);return;}
  radio(auto?'관제탑':ME,`${F.cs}${F.bomber?'1':' 편대'}, ${WIND}, 활주로 ${rw} ${n>1?'한 대씩 차례로 ':''}이륙 허가.`);setTimeout(()=>radio(`${F.cs}1`,F.alert?'이륙 허가, 13L. 맥스 애프터버너.':`${rw} 이륙 허가, ${F.cs}${F.bomber?'1':' 편대'}.`),1500);}
// 폭격기: 활주로에 정렬해 멈춘 뒤 사령관 이륙 명령
function orderGo(F){if(!F||F.st!=='dep'||!F.holdGo||F.goCmd)return;F.goCmd=true;const rw=RWN(F.order[0].rwz),who=F.cs+(F.bomber?'1':' 편대');radio('비행단장(나)',`${who}, 출격하라.`);ordUpd=1;
  setTimeout(()=>radio('관제탑',`${who}, ${WIND}, 활주로 ${rw} ${F.order.length>1?'한 대씩 차례로 ':''}이륙 허가.`),1200);setTimeout(()=>radio(`${F.cs}1`,`${rw} 이륙, ${who}. 출력 최대.`),2600);}
// 착륙 활주로 배정: 1번기 13R → 2번기 13L → 3번기 13R → 4번기 13L (막혀 있으면 다른 쪽)
// 편대(2기 이상 전투기)는 무조건 번갈아: 13R이 막혀 있으면 순서만 뒤집어 13L부터 — 그래도 한 활주로에 연달아 내리지 않음. 막힌 활주로 앞에서는 복행
function planLand(F){const bl={[RWZ]:rwyBlocked(RWZ),[RWZ2]:rwyBlocked(RWZ2)},big=F.bomber||F.order.length<2,flip=!big&&bl[RWZ2]&&!bl[RWZ];
  F.order.forEach((J,k)=>{if(F.lrw){J.rwzPlan=F.lrw==='L'?RWZ:RWZ2;return;}const sp=J.home||J.sp;if(sp&&sp.arr&&sp.arr.side==='S'&&!sp.arr.lcS){J.rwzPlan=RWZ2;return;}
    let z=(k%2===0)!==flip?RWZ2:RWZ;if(big&&bl[z]&&!bl[z===RWZ?RWZ2:RWZ])z=z===RWZ?RWZ2:RWZ;J.rwzPlan=z;});}
// 사령관 지정 착륙 활주로 (L · R · null=교대). 이미 패턴에 들어온 편대는 브레이크 전 기체만 새 활주로로 다시 배정
function setLandRw(F,r){F.lrw=r;const nm=r?`13${r}`:'13L · 13R 교대';radio('비행단장(나)',`${F.cs}${F.bomber?'1':' 편대'}, 착륙 활주로 ${nm}.`);
  if(F.st==='rtb'&&F.appr)planLand(F);
  if(F.st==='ret'){planLand(F);let n=0;F.order.forEach(J=>{if(J.landed||!J.R||J.s>=J.m.path.ws[J.R.iB]||J.rwzPlan===J.rwz)return;const p=J.g.position,p0=[p.x,p.z,p.y,J.v],z=J.rwzPlan;
      const R=J.sp.ret?J.sp.ret(J.k,p0,z):fRet()(J.k,J.sp.arr,p0,z);J.rwz=z;J.m.path=mkPath(R.w);J.R=R;J.s=0;J.m.o={};J.landClr=false;J.baseCall=false;J.brk=false;J.gates=crossGates(J,R);n++;});
    J0=F.order[0];setTimeout(()=>radio(`${F.cs}1`,n?`착륙 활주로 ${nm}로 변경.`:`이미 패턴 진입 — 다음 접근부터 ${nm}.`),1400);}
  else setTimeout(()=>radio(`${F.cs}1`,`착륙 활주로 ${nm}, 확인.`),1400);ordUpd=1;}
let J0=null;
/* ---------- 토잉카(견인차): 귀환기를 엄체호 · 격납고 안으로 밀어 넣고, 유도로에서 마주쳐 멈춘 기체를 옆으로 빼 줌 ---------- */
const NOSE={f18:9.3,c5:37.7,f15e:9.8,f16:7.6,f22:9.6,f35:7.9,b2:10.6,b52:24,b1b:22,c17:26,c130:15,kc330:29};
function mkTug(){const g=tugVeh();scene.remove(g);   // 2026-12-10: 새 디자인 견인차(ground.js tugVeh)
  const bar=box(.16,.16,3.4,M(0x8a8d90,.5,.6),0,.6,3.8,g);
  const bc=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),abeaconM);bc.position.set(0,2.75,-1.1);g.add(bc);shadows(g);scene.add(g);return g;}
// o.turn: 기체가 격납고 입구에 기수를 들이밀고(전면) 멈춘 상태 → 토잉카가 기수에 붙어 뒤로 밀며 180° 돌린 뒤 꼬리부터 밀어 넣음(후면 주차)
function towStart(J,A,B,hd,o={}){const T=J.tow={A,B,hd,ph:0,t:0,o,tug:mkTug()};J.stuckT=0;J.v=0;
  if(o.turn){const h0=J.g.rotation.y,fi=[Math.sin(h0),Math.cos(h0)];T.A0=A;T.hd0=h0;T.A=[A[0]-fi[0]*7,A[1]-fi[1]*7];const d=Math.atan2(Math.sin(hd-h0),Math.cos(hd-h0));T.dir=d>=0?1:-1;}}
function towTick(J,dt){const T=J.tow,g=J.g,n=NOSE[J.type||(J.F&&J.F.ac)]||10,lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],ease=t=>t*t*(3-2*t);T.t+=dt;
  let P=T.ph<2?T.A:T.ph<4?T.B:T.A,tugOff=4.6,H=T.hd;const D=Math.hypot(T.B[0]-T.A[0],T.B[1]-T.A[1]),dur=Math.max(8,D/1.3);
  if(T.ph===0){if(T.o.turn){P=T.A0;H=T.hd0;}tugOff=4.6+30*(1-ease(Math.min(1,T.t/7)));if(T.t>8.5){T.ph=T.o.turn?5:1;T.t=0;}}
  else if(T.ph===5){const TD=16,u=ease(Math.min(1,T.t/TD)),r=[Math.cos(T.hd0),-Math.sin(T.hd0)],q=lerp(T.A0,T.A,u),sw=T.dir*6*Math.sin(PI*u);
    P=[q[0]+r[0]*sw,q[1]+r[1]*sw];H=T.hd0+T.dir*PI*u;if(T.t>=TD){T.ph=1;T.t=0;}}
  else if(T.ph===1){P=lerp(T.A,T.B,ease(Math.min(1,T.t/dur)));if(T.t>=dur){T.ph=T.o.back?2:4;T.t=0;}}
  else if(T.ph===2){P=T.B;const clear=!ACT.some(Q=>Q.J!==J&&Q.alt<3&&Math.hypot(Q.x-T.A[0],Q.z-T.A[1])<45);T.cl=clear?(T.cl||0)+dt:0;if(T.cl>3||T.t>120){T.ph=3;T.t=0;radio('지상 통제',`${J.cs} 원위치 견인. 택싱 재개.`);}}
  else if(T.ph===3){P=lerp(T.B,T.A,ease(Math.min(1,T.t/dur)));if(T.t>=dur){T.ph=4;T.t=0;}}
  else if(T.ph===4){P=T.o.back?T.A:T.B;tugOff=4.6+30*ease(Math.min(1,T.t/7));if(T.t>7){scene.remove(T.tug);J.tow=null;if(T.o.back){J.stuckT=0;J.v=0;}return;}}
  const f=[Math.sin(H),Math.cos(H)];g.position.x=P[0];g.position.z=P[1];g.rotation.set(0,H,0);const q=T.tug;q.position.set(P[0]+f[0]*(n+tugOff),0,P[1]+f[1]*(n+tugOff));q.rotation.y=H+PI;}
// ---- 택싱 정지: 지상에서 움직이는 편대를 그 자리에 세움 (이륙 활주 중 · 착륙 활주 중엔 불가) → 알러트가 먼저 지나감
const canStopJ=J=>{const F=J.F;if(!F||J.air||J.kin||J.done||J.tow||!J.act)return false;if(F.st==='dep')return J.sTo==null||J.s<J.sTo-2;if(F.st==='ret')return J.landed&&J.v<30;return F.st==='cxl';};
const canStopF=F=>(F.st==='dep'||F.st==='ret'||F.st==='cxl')&&F.order.some(canStopJ);
function taxiStop(F){if(!F)return;if(!F.tStop&&!canStopF(F)){toast(`${F.cs} 편대는 지금 지상 택싱 중이 아닙니다`);return;}F.tStop=!F.tStop;F.tsT=0;F.tsAuto=F.tStop&&(!!EV.cur||ALERTF.some(A=>A.st==='scr'||A.st==='dep'));ordUpd=1;
  radio('비행단장(나)',F.tStop?`${F.cs} 편대, 현 위치에서 정지! 알러트 편대 먼저 보낸다.`:`${F.cs} 편대, 택싱 재개하라.`);setTimeout(()=>radio(`${F.cs}1`,F.tStop?'현 위치 정지, 대기하겠다.':'택싱 재개.'),1300);}
function tStopTick(F,dt){if(!F.tStop)return;if(!canStopF(F)&&F.st!=='dep'&&F.st!=='ret'&&F.st!=='cxl'){F.tStop=false;return;}if(!F.tsAuto)return;
  const busy=!!(EV.cur&&EV.cur.st==='wait')||ALERTF.some(A=>A.st==='scr'||(A.st==='dep'&&A.order.some(J=>!J.air&&!J.kin)));F.tsT=busy?0:F.tsT+dt;
  if(F.tsT>20){F.tStop=false;ordUpd=1;radio('지상 통제',`알러트 편대 이륙 완료. ${F.cs} 편대, 택싱 재개.`);}}
// 2026-12-10: 앞 기체 뒤에 줄 서 있거나(같은 방향 · 옆에서 합류) 상대도 정지선 · 라스트 찬스에서 차례를 기다리는 중이면 '막힘'이 아님 → 우회 · 토잉카 없이 순서대로 기다림. 서로 마주 보고 막힌 경우만 셈
const headOn=J=>{const B=J.holdBy;if(!B||!B.g||B.air||B.tow||B.v>.3)return false;if(B.F&&B.F.tStop)return false;if(B.waitG&&B.waitG!=='yield')return false;return Math.cos(J.g.rotation.y-B.g.rotation.y)<-.5;};
function stuckTick(J,dt){if(J.F&&J.F.tStop){J.stuckT=0;return;}if(J.dtrE!=null&&J.s>J.dtrE){J.dtrB=null;J.dtrE=null;}if(!J.air&&!J.tow&&J.waitG==='yield'&&J.v<.3&&headOn(J))J.stuckT=(J.stuckT||0)+dt;else J.stuckT=0;if(J.stuckT>7&&!J.dtrB&&!(J.dtrCD>performance.now()))detour(J);else if(J.stuckT>45&&!J.tow){J.stuckT=0;towCall(J);}}
function towCall(J){if(!J||J.tow||J.air)return;const p=J.g.position,hd=J.g.rotation.y,f=[Math.sin(hd),Math.cos(hd)],r=[Math.cos(hd),-Math.sin(hd)];
  const cand=[1,-1].map(sd=>[p.x-f[0]*20+r[0]*18*sd,p.z-f[1]*20+r[1]*18*sd]),sc=c=>Math.min(...ACT.filter(Q=>Q.J!==J&&Q.alt<3).map(Q=>Math.hypot(Q.x-c[0],Q.z-c[1])),999);
  const B=sc(cand[0])>=sc(cand[1])?cand[0]:cand[1];towStart(J,[p.x,p.z],B,hd,{back:true});ordUpd=1;radio('비행단장(나)',`지상 통제, ${J.cs} 쪽에 토잉카 보내.`);setTimeout(()=>radio('지상 통제',`${J.cs}, 토잉카 투입. 유도로 옆으로 밀어 길을 튼다. 브레이크 풀고 대기.`),1400);}
// 라스트 찬스 점검이 끝난 편대: 비행단장이 활주로 진입을 허가해야 정지선으로 나감
function lcGo(F){if(!F||F.st!=='dep'||F.lcGo)return;F.lcGo=true;ordUpd=1;const rw=RWN(F.order[0].rwz);radio('비행단장(나)',`${F.cs} 편대, 라스트 찬스에서 나와 활주로 ${rw} 진입하라.`);
  setTimeout(()=>radio(`${F.cs}1`,`활주로 ${rw} 진입, ${F.cs} 편대.`),1500);}
const lcWait=F=>F.st==='dep'&&F.lc&&!F.lcGo&&!F.alert&&F.order.every(J=>J.lcDone||J.sLC<0)&&F.order.some(J=>J.sLC>=0);
// 라스트 찬스에서 나갈 때는 반드시 1번기부터: 앞 번호 기체가 칸을 빠져나가(30m 이상 진행) 있어야 다음 기체가 출발
const lcPrevOut=(ord,k)=>{for(let i=0;i<k;i++){const Q=ord[i];if(Q.sLC>=0&&!Q.air&&!Q.done&&!Q.crashed&&Q.act&&Q.s<Q.sLC+30)return false;}return true;};
const lcArrOut=(ord,J)=>{for(const Q of ord){if(Q===J||Q.lcZ!==J.lcZ||Q.lcSlot<=J.lcSlot)continue;if(Q.sLC>=0&&Q.landed&&!Q.done&&!Q.crashed&&Q.act&&Q.s<Q.sLC+30)return false;}return true;};
function clrApproach(F,auto){if(F.st!=='rtb'||F.appr)return;F.appr=true;F.req=null;planLand(F);const P=F.order.map((J,k)=>`${k+1}번기 ${RWN(J.rwzPlan)}`).join(' · ');
  radio(auto?'관제탑':ME,F.bomber?`${F.cs}1, 활주로 ${RWN(F.order[0].rwzPlan)} 직진 입항 승인. ${WIND}. 최종접근 5마일에서 보고.`:!DAY?`${F.cs} 편대, 야간 직진 입항 승인. ${WIND}. 착륙 활주로 ${P}. 1번기부터 간격 벌려 최종접근, 5마일에서 보고.`:`${F.cs} 편대, 오버헤드 승인. ${WIND}. 착륙 활주로 ${P}. 브레이크 보고.`);
  F.L0hold=false;const L=F.order[0];if(L.nav==='circ'){L.nav='pat';L.W=rtbW(F);}}
const rtbW=F=>mkW(!F.bomber&&!DAY?[[-22000,RWZ2,1500,240],[-19000,RWZ2,1200,190]]:F.bomber?[[-21500,RWZ2,1800,200],[-18500,RWZ2,1500,170]]:[[-14500,RWZ2,1400,270],[-12000,RWZ2,900,200]],-1,F.bomber?2500:800);
function clrLand(F,auto){const J=F.order.find(J=>!J.landClr&&!J.landed&&J.R);if(!J)return;J.landClr=true;radio(auto?'관제탑':ME,`${J.cs}, ${WIND}, 활주로 ${RWN(J.rwz)} 착륙 허가.`);}
function orderGA(F){const J=F.order.find(J=>!J.landed&&J.R&&J.s>=J.m.path.ws[J.R.iBase]);if(!J)return;radio(ME,`${J.cs}, 복행하라. 활주로 ${RWN(J.rwz)} 사용 불가.`);goAround(J);}
function crossGates(J,R){const F=J.F,G=[],ws=J.m.path.ws;
  J.lcArr=true;J.lcEnt=false;J.lcDone=false;J.lcPh=0;J.lcZ=R.lcz||null;J.lcSlot=R.slot??-1;J.sLC=R.iLC!=null?ws[R.iLC]:-1;
  // 귀환 점검: 편대 전 기가 점검을 마칠 때까지 칸에서 기다렸다가, 1번기부터 차례로 함께 격납고로 (먼저 끝난 기체가 혼자 가지 않음)
  if(R.iLC!=null)G.push(lcAGate(F,J,ws[R.iLC]));
  if(R.iC!=null){const id=R.xz==='B'?'crossB':R.xz===RWZ?'crossL':'crossR',zs=R.xz==='B'?[RWZ,RWZ2]:[R.xz];
    G.push({s:ws[R.iC],id,ok:()=>F.clr[id]&&zs.every(z=>crossFree(z,F,R.xc??1388)&&!arrShort(z)&&!depRollZ(z,null))});}
  return G.length?G:null;}
function goAround(J){const p=J.g.position;const R=buildPattern([[p.x,p.z,p.y,J.v],[p.x+800,J.rwz,Math.max(p.y,40)+80,118],[1100,RWZ2,340,132]],2300,RWZ2,J.k,J.sp.arr,J.rwz);
  J.m.path=mkPath(R.w);J.R=R;J.s=0;J.m.o={};J.landClr=false;J.baseCall=false;J.brk=true;J.gates=crossGates(J,R);radio(J.cs,'복행, 복행. 오버헤드 재진입.');}
// ---- 출발
const spOpen=sp=>{if(sp.sh)sp.sh.dT=1;if(sp.bh)sp.bh.dT=1;if(sp.ai!=null)aDoorT[sp.ai]=1;},spClose=sp=>{if(sp.sh)sp.sh.dT=sp.sh.open?1:0;if(sp.bh)sp.bh.dT=sp.bh.open?1:0;if(sp.ai!=null)aDoorT[sp.ai]=0;},spDoor=sp=>!!(sp.sh||sp.bh||sp.ai!=null);
function depOpts(F,k){return {rw:F.rw||'L',lc:!!F.lc,k};}
// ---- 출발 순서: 편대 안에서는 1→2→3→4번기, 여러 편대가 함께 나가면 먼저 명령받은 편대부터 — 섞이지 않게 한 줄로
// 기체마다 '앞 기체' 하나를 정해, 내 경로가 처음으로 앞 기체 경로에 닿는 곳(합류 지점) 바로 앞에서 앞 기체가 지나갈 때까지 기다림
let DSEQ=0;
function seqMerge(J,Q){const P=J.m.path,PQ=Q.m.path;if(!P||!PQ)return null;const sep=(RAD[J.type||J.F.ac]||10)+(RAD[Q.type||Q.F.ac]||10)+4,A=[],o={i:0},eQ=Math.min(Q.sTo??1e9,PQ[PQ.length-1][4]);
  for(let s=0;s<=eQ;s+=5){const a=pathAt(PQ,s,o);A.push(a[0],a[1],s);}
  const eJ=Math.min(J.sTo??1e9,P[P.length-1][4]),o2={i:0};
  for(let s=0;s<=eJ;s+=4){const a=pathAt(P,s,o2);let bd=sep,bs=-1;for(let i=0;i<A.length;i+=3){const dx=A[i]-a[0],dz=A[i+1]-a[1];if(dx<bd&&dx>-bd&&dz<bd&&dz>-bd){const d=Math.hypot(dx,dz);if(d<bd){bd=d;bs=A[i+2];}}}
    if(bs>=0)return {sJ:Math.max(0,s-8),sQ:bs};}
  return null;}
const seqGone=Q=>!Q.act||Q.air||Q.kin||Q.done||Q.crashed||!Q.F||Q.F.st!=='dep'||!FLIGHTS.includes(Q.F);
// 라스트 찬스 칸이 아직 먼저 온 기체로 차 있으면(세 편대 이상 동시 출격) 그 기체가 칸을 떠날 때까지 출발 대기
const lcSlotBusy=J=>{if(J.sLC<0||!J.lcZ)return false;const lo=J.lcBig?J.lcSlot-1:J.lcSlot,hi=J.lcBig?J.lcSlot+2:J.lcSlot;
  for(const G of FLIGHTS){if(G.st!=='dep')continue;for(const X of G.order){if(X===J||X.lcZ!==J.lcZ||X.sLC<0||seqGone(X)||(X.dseq||0)>=(J.dseq||0))continue;const a=X.lcBig?X.lcSlot-1:X.lcSlot,b=X.lcBig?X.lcSlot+2:X.lcSlot;if(a<=hi&&b>=lo&&X.s<X.sLC+30)return true;}}return false;};
function depSeq(F){const ord=F.order;ord.forEach(J=>J.dseq=++DSEQ);
  const prev=F.alert?[]:FLIGHTS.filter(G=>G!==F&&!G.alert&&G.st==='dep').flatMap(G=>G.order.filter(q=>!seqGone(q)&&q.m&&q.m.path));
  // 앞서 가야 할 모든 기체(다른 편대 + 같은 편대 앞 번호)의 경로에 처음 닿는 곳 바로 앞에서, 그 기체들이 모두 지나갈 때까지 대기
  // 2026-12-10: 먼저 출발했어도 합류 지점까지 한참 먼 다른 편대 기체는 기다리지 않음 — 이 편대(선두 기준, 뒤 번호 몫 포함)가 그 기체보다 확실히 먼저 닿으면 이 편대가 먼저 지나가고 그 기체가 합류 지점 앞에서 기다림
  const L0=ord[0],tP=(P,s)=>P&&P[0]&&P[0].t!=null?tAtS(P,s):s/6,first=new Set();
  if(L0&&L0.m&&L0.m.path)for(const Q of prev){if(!Q.gates)continue;const m=seqMerge(L0,Q);if(!m)continue;const tL=tP(L0.m.path,m.sJ)+(ord.length-1)*10,tQ=tP(Q.m.path,m.sQ)-tP(Q.m.path,Q.s);
    if(tL+20>=tQ)continue;const G=[];for(const J of ord){const r=seqMerge(Q,J);if(!r||r.sJ<Q.s+4){G.length=0;break;}G.push([J,r]);}if(!G.length)continue;
    first.add(Q);Q.dseq=DSEQ+.5;const s=Math.min(...G.map(g=>g[1].sJ));Q.gates.push({s,id:'seq',ok:()=>G.every(([J,r])=>seqGone(J)||J.s>r.sQ+35)&&!lcSlotBusy(Q)});Q.gates.sort((a,b)=>a.s-b.s);}
  ord.forEach((J,k)=>{const M=[];for(const Q of[...prev.filter(q=>!first.has(q)),...ord.slice(0,k)]){const m=seqMerge(J,Q);if(m)M.push([Q,m.sQ,m.sJ]);}
    if(!M.length&&!J.lcZ)return;const sJ=M.length?Math.min(...M.map(q=>q[2])):0;
    J.gates.push({s:sJ,id:'seq',ok:()=>M.every(([Q,sQ])=>seqGone(Q)||Q.s>sQ+35)&&!lcSlotBusy(J)});J.gates.sort((a,b)=>a.s-b.s);});}
function startDep(F){F.st='dep';F.t=0;F.req=null;F.clr={cross:false,toF:false,crossL:false,crossR:false};F.goCmd=false;F.lcGo=false;const ord=F.order;
  ord.forEach((J,k)=>{const sp=J.home;J.sp=sp;J.k=k;J.el=k>>1;J.cs=F.cs+(k+1);const D=sp.dep(depOpts(F,k));J.m.path=tTable(mkPath(D.w));J.m.o={};J.m.loop=false;J.s=0;J.v=0;J.done=false;J.air=false;J.kin=false;J.doorShut=false;J.act=true;J.g.visible=true;J.R=null;J.lastReq=null;
    J.rwz=D.rwz??RWZ;J.rwx=D.rwx??null;J.lcDone=false;J.lcPh=0;J.lcArr=false;J.lcZ=D.lcz||null;J.lcSlot=D.slot??-1;J.cross2=!!D.cross2;J.lcBig=!!D.big;J.goCall=false;J.uid=J.uid||(++UIDN);ladder(J,false);
    const P=J.m.path;J.Tm=tAtS(P,P.ws[D.iM]);J.sX=D.iX!=null&&D.iX>=0?P.ws[D.iX]:-1;J.sTo=P.ws[D.iTo??D.iH];J.sH=J.sTo;J.sLU=P.ws[D.iLU];J.sAir=P.ws[D.iAir];J.sKin=P.ws[D.iKin??D.iAir+1];J.sDoor=P.ws[D.iDoor??3];J.sLC=D.iLC!=null&&D.iLC>=0?P.ws[D.iLC]:-1;
    J.gates=[...(J.sLC>=0?[{s:J.sLC,id:"lc",ok:()=>J.lcDone&&F.lcGo&&lcPrevOut(ord,k)}]:[]),
      ...(J.sX>=0?[{s:J.sX,id:'cross',ok:()=>F.clr.cross&&crossFree(J.rwx,F,-1388)&&!arrShort(J.rwx)&&!depRollZ(J.rwx,F)&&(!J.cross2||(crossFree(RWZ2,F,-1388)&&!arrShort(RWZ2)&&!depRollZ(RWZ2,F)))}]:[]),
      {s:J.sTo,id:'to',ok:()=>F.clr.toF&&!flightRolling(F,J)&&!depRollZ(J.rwz,F)&&(F.alert||(rwyFree(J.rwz,F)&&!arrShort(J.rwz)))},
      ...(F.holdGo?[{s:J.sLU,id:'go',ok:()=>F.goCmd}]:[])];
    if(spDoor(sp))spOpen(sp);if(J.g.userData.bayOpen)setBay(J.g,F.ac,false);if(sp.onDep)sp.onDep();});
  depSeq(F);
  if(!ord.some(J=>J.sX>=0))F.clr.cross=true;
  F.engStop=()=>F.jets.forEach(J=>{if(J.eng){const e=J.eng;e.pg.gain.setTargetAtTime(0,ac.currentTime,1.2);setTimeout(()=>{try{e.o.nodes.forEach(n=>n.stop());}catch(x){}},5000);J.eng=null;}});
  for(const J of ord)if(J.home.bk)for(const k in st.loaded){const l=st.loaded[k];if(l.mesh&&l.ac===J.home.bk)J.g.attach(l.mesh);}
  const gap=F.alert?5:F.bomber?14:7,t0=ord.map((J,k)=>ord[0].Tm+gap*k-J.Tm),mn=Math.min(...t0);ord.forEach((J,k)=>{J.t0=(F.alert?0:2)+t0[k]-mn;const B=J.g.userData.pb;if(B&&B.d>0)J.t0=Math.max(J.t0,B.d*5+1.5);});   // 폭탄창이 다 닫힌 뒤 격납고에서 나옴
  if(!F.alert)setTimeout(()=>radio(`${F.cs}1`,`${F.cs}${F.bomber?'1':` 편대 ${ord.length}기`}, 택싱.`),1500);}
let UIDN=0;
// ---- 라스트 찬스 점검: 점검 칸에 멈추면 칸마다 대기하던 정비사 둘이 다가가 안전핀 · 누유 · 타이어 · 무장을 확인하고 물러난다
const lcFree=J=>{const o=J.lcZ.occ;if(J.lcBig){for(let i=-1;i<3;i++)o[J.lcSlot+i]=null;}else o[J.lcSlot]=null;};
function lcTick(F,J){if(J.sLC<0||J.lcDone||!J.lcZ)return;const C=J.lcZ.crew[J.lcSlot>>1];if(!C)return;
  if(J.lcPh===0){if(J.s>=J.sLC-1.2&&J.v<.4&&!C.busy){C.busy=J;J.lcPh=1;J.lcT=F.t;if(J.k===0)radio('라스트 찬스',J.lcArr?`${F.cs} 편대, 귀환 점검. 무장 안전핀 꽂고 누유 · 타이어 확인.`:`${F.cs} 편대, 라스트 찬스 점검 시작. 브레이크 유지, 손은 캐노피 레일 위로.`);
      C.P.forEach((P,i)=>{const tg=J.lcBig?(i?loc(J,-7.5,-3):loc(J,6.5,6)):i?loc(J,-3.6,-1.6):loc(J,2.4,3.4);P.mode='walk';P.path=mkPath([[P.g.position.x,P.g.position.z,0,1.4],[tg[0],tg[1],0,1.4]]);P.s=0;P.speed=1.4;P.once=true;P.o={};P.onEnd=()=>{P.path=null;P.mode=i?'work':'kneel';P.g.rotation.y=Math.atan2(J.g.position.x-P.g.position.x,J.g.position.z-P.g.position.z);};});}}
  else if(J.lcPh===1&&F.t>J.lcT+(J.lcArr?12:30)){J.lcPh=2;C.P.forEach((P,i)=>{P.mode='walk';P.path=mkPath([[P.g.position.x,P.g.position.z,0,1.4],[P.home[0],P.home[1],0,1.4]]);P.s=0;P.speed=1.4;P.once=true;P.o={};P.onEnd=()=>{P.path=null;P.mode='idle';P.g.rotation.y=P.hry;P.back=true;};P.back=false;});}
  else if(J.lcPh===2&&C.P.every(P=>P.back)){J.lcPh=3;J.lcDone=true;C.busy=null;lcFree(J);C.P.forEach(P=>P.mode='marshal');setTimeout(()=>C.P.forEach(P=>{if(!C.busy)P.mode='idle';}),6000);
    if(J.lcArr){const all=F.order.every(q=>q.crashed||q.done||(q.landed&&(q.lcDone||q.sLC<0)));
      if(all){radio('라스트 찬스',`${J.cs} 귀환 점검 이상 없음.`);setTimeout(()=>radio(`${F.cs}1`,`${F.cs} 편대 전 기 귀환 점검 완료. 안쪽 칸 기체부터 차례로 함께 주기장 이동.`),1500);}
      else radio('라스트 찬스',`${J.cs} 귀환 점검 이상 없음. 편대 전 기 점검 끝날 때까지 칸에서 대기.`);return;}
    radio('라스트 찬스',`${J.cs} 점검 이상 없음. 무장 안전핀 제거 완료.`);if(F.order.every(q=>q.lcDone||q.sLC<0)){ordUpd=1;setTimeout(()=>{radio(`${F.cs}1`,`단장님, ${F.cs} 편대 라스트 찬스 완료. 활주로 진입 허가 바랍니다.`);toast(`🛫 ${F.cs} 편대 라스트 찬스 완료 — G 또는 작전(K)에서 활주로 진입 허가`);tone(660,880,.18,'triangle',.08);},1400);}}}
// ---- 귀환 (오버헤드 진입 지점에서 공중 자유비행 → 패턴 경로로 전환)
function startRet(F){F.st='ret';F.t=0;F.req=null;F.clr.crossL=false;F.clr.crossR=false;F.clr.crossB=false;planLand(F);
  F.order.forEach((J,k)=>{const sp=J.home;J.sp=sp;J.k=k;J.cs=F.cs+(k+1);let z=J.rwzPlan||(k%2?RWZ:RWZ2);J.rwz=z;J.rwzPlan=null;
    const K=J.K,K0=F.order[0].K;let p0=K?[K.x,K.z,K.y,K.v]:null;
    // 전투기 편대: 오른쪽 기체가 선두 — 2·3·4번기를 1번기 왼쪽 뒤 에셜론 자리(뒤 22m · 왼쪽 15m)에 붙여 진입, 브레이크(우선회)는 오른쪽 선두부터
    if(k>0&&K0&&!sp.ret&&!F.bomber){p0=[K0.x-22*k,K0.z-15*k,K0.y+3*k,K0.v];}
    const R=sp.ret?sp.ret(k,p0,z):fRet()(k,sp.arr,p0,z);J.kin=false;J.m.loop=false;J.m.path=mkPath(R.w);J.R=R;J.s=0;J.v=R.w[0][3];
    J.m.o={};J.done=false;J.opened=false;J.landClr=false;J.landed=false;J.baseCall=false;J.brk=false;J.act=true;J.g.visible=true;J.uid=J.uid||(++UIDN);J.gates=crossGates(J,R);poseAt(J.m,0,0,J.v);});}
// ---- 자동 관제
// 편대 안에서 앞뒤가 바뀌어도(라스트 찬스 칸이 먼저 비는 등) 제일 앞선 기체 기준으로 허가
const rwyFreeA=(z,F)=>!ACT.some(Q=>Q.F!==F&&onRwy(Q,z)&&Q.x<-650);   // 비상출격용: 이륙 활주 구간(서쪽 끝 ~ x -650)만 비어 있으면 됨
function scrGA(z,F){for(const G of FLIGHTS){if(G===F)continue;for(const J of G.order){if(J.landed||J.kin||!J.R||!J.m||(J.rwz||RWZ2)!==z||J.s<J.m.path.ws[J.R.iBase]-1500||(J.gaT&&SIMT-J.gaT<30))continue;
  J.gaT=SIMT;radio('관제탑',`${J.cs}, 비상출격 우선. 복행하라. 이륙 끝나면 다시 착륙 허가.`);goAround(J);}}}
function autoDep(F){const c=F.clr,ord=F.order;
  const X=ord.find(J=>!J.air&&!J.kin&&J.sX>=0&&J.s>=J.sX-30&&J.s<J.sX+5);
  if(!c.cross&&X&&crossFree(X.rwx,F,-1388)&&!arrShort(X.rwx)&&!depRollZ(X.rwx,F))clrCross(F,true);
  const T=ord.find(J=>!J.air&&!J.kin&&J.s>=J.sTo-(F.alert?260:45)&&(F.alert||(J.lcDone&&F.lcGo)||J.sLC<0));
  if(!c.toF&&T&&F.alert){scrGA(T.rwz,F);if(rwyFreeA(T.rwz,F))clrTakeoff(F,true);return;}   // 2026-12-09: 비상출격이 최우선 — 내려오는 기체는 복행시키고, 활주로 먼 끝(이륙 지점 너머)에 있는 기체는 기다리지 않음
  if(!c.toF&&T&&rwyFree(T.rwz,F)&&!depRollZ(T.rwz,F)&&!arrShort(T.rwz)&&(F.alert||!scrPending(F,T.rwz)))clrTakeoff(F,true);}
// 같은 편대에서 지금 활주로에 들어가 이륙 활주 중인 기체가 있으면 다음 기체는 정지선에서 기다림 (한 대씩)
// 편대 안 이륙 간격: 앞 기체가 활주를 시작(애프터버너 점화)하면 바로 다음 기체가 활주로에 들어섬 (폭격기는 기존대로 길게)
const flightRolling=(F,J)=>F.order.some(q=>q!==J&&!q.air&&!q.kin&&q.s>q.sTo+1&&q.s<q.sLU+(F.bomber?320:4));
function reqAtGate(F,J){if(J.waitG==='go'&&!J.goCall){J.goCall=true;radio(J.cs,`단장님, ${F.cs}${F.bomber?'1':` 편대 ${F.order.length}기`} 라스트 찬스 점검 완료, 활주로 ${RWN(J.rwz)} 정렬. 출격 명령 대기.`);toast(`🛫 ${F.cs} 편대 이륙 준비 완료 — G 또는 작전(K)에서 출격 명령`);tone(660,880,.18,'triangle',.08);ordUpd=1;return;}
  if(!CTRL.manual||(J.k!==0&&F.order.some(q=>q!==J&&q.waitG===J.waitG)))return;
  if(J.waitG==='cross')radio(J.cs,`관제탑, ${F.cs}${F.bomber?'1':' 편대'} ${RWN(J.rwx)} 정지선 대기. 횡단 요청.`);
  else if(J.waitG==='to')radio(J.cs,`관제탑, ${F.cs}${F.bomber?'1':' 편대'} ${RWN(J.rwz)} 정지선, ${F.holdGo?'진입 요청':'이륙 준비 완료'}.`);
  else if(J.waitG==='crossL'||J.waitG==='crossR'||J.waitG==='crossB')radio(J.cs,`관제탑, ${F.cs} 편대 ${J.waitG==='crossL'?'13L':J.waitG==='crossB'?'13R · 13L':'13R'} 정지선 대기. 횡단 요청.`);}
// ---- 지상 충돌 방지: 앞으로 갈 길(130m)이 서로 겹치면 우선순위 낮은 쪽 · 충돌 지점에서 먼 쪽이 그 앞에서 멈춰 기다린다 (지시 없이 자동)
const RAD={f18:9,c5:36,f15e:10,f16:8,f22:10,f35:8.5,b52:30,b1b:24,b2:27,c17:28,c130:22,kc330:31};
function gndDeconf(){const G=[];
  for(const a of ACT){const J=a.J;J.hold=null;J.holdBy=null;if(a.alt>3||J.kin||J.air||!J.m||!J.m.path||J.done||J.tow)continue;const P=J.m.path,L=P[P.length-1][4];if(J.s>=L-.5)continue;
    let gS=1e9;if(J.gates)for(const g of J.gates){if(g.s>J.s-.5&&!g.ok()){gS=g.s;break;}}
    const n=Math.min(130,L-J.s,Math.max(0,gS-J.s+2)),la=[],o={i:0};for(let d=0;d<=n;d+=6){const q=pathAt(P,J.s+d,o);if(q[2]>3)break;la.push(q[0],q[1],d);}
    const st=J.F&&J.F.t<J.t0&&J.F.st==='dep';
    G.push({a,J,la,r:RAD[J.type||(J.F&&J.F.ac)]||10,pri:(J.F&&J.F.alert&&J.F.st==='dep'?5:0)+(onRwy(a,RWZ)||onRwy(a,RWZ2)?3:0)+(a.v>.5?1:0)-(st?2:0)-(J.F&&J.F.tStop?4:0)});}
  for(let i=0;i<G.length;i++)for(let j=i+1;j<G.length;j++){const A=G[i],B=G[j];
    if(A.J.F&&A.J.F===B.J.F&&A.J.F.st==='dep'){   // 같은 편대: 한 줄로 따라가는 중이면 앞 기체 따라가기에 맡기고, 서로 다른 통로에서 합류하는 중이면 아래에서 한 대가 양보
      const inL=(X,Y)=>{for(let p=0;p<X.la.length;p+=3)if(Math.hypot(X.la[p]-Y.a.x,X.la[p+1]-Y.a.z)<14)return true;return false;};if(inL(A,B)||inL(B,A))continue;}if(Math.abs(A.a.x-B.a.x)>300||Math.abs(A.a.z-B.a.z)>300)continue;
    const sep=A.r+B.r;let best=1e9,qa=0,qb=0;
    for(let p=0;p<A.la.length;p+=3)for(let q=0;q<B.la.length;q+=3){const sm=A.la[p+2]+B.la[q+2];if(sm>=best)continue;const dx=A.la[p]-B.la[q],dz=A.la[p+1]-B.la[q+1];if(dx*dx+dz*dz<sep*sep){best=sm;qa=A.la[p+2];qb=B.la[q+2];}}
    if(best===1e9)continue;
    let yA=A.pri!==B.pri?A.pri<B.pri:Math.abs(qa-qb)>3?qa>qb:(A.J.uid||0)>(B.J.uid||0);
    if(yA&&qa<4&&qb>=4)yA=false;else if(!yA&&qb<4&&qa>=4)yA=true;
    if(A.J.dtrB===B.J)yA=false;else if(B.J.dtrB===A.J)yA=true;
    const Y=yA?A:B,qy=yA?qa:qb;if(qy<4&&(yA?qb:qa)<4)continue;const h=Math.max(0,qy-Y.r-5);if(Y.J.hold==null||h<Y.J.hold){Y.J.hold=h;Y.J.holdBy=(yA?B:A).J;}}}
function buildAct(){ACT=[];for(const F of FLIGHTS)for(const J of F.jets){if(!J.act||!J.g.visible)continue;const p=J.g.position;ACT.push({J,F,x:p.x,z:p.z,alt:p.y,v:J.v||0,cs:J.cs});}}

/* ---------- 공중: 자유 비행(속도 · 선회율 · 상승률 한계) ---------- */
const FGT_NW=new Map([['f22',2.6],['f35',2.6],['f16',2],['f15e',2.1]]);   // 2026-12-09: 착륙 때 앞바퀴를 늦게 내리는 기종 · 기체 중심에서 뒷바퀴까지 거리(m, 기수 들 때 회전축)
function kinInit(J){const g=J.g,m=J.m;J.K={x:g.position.x,y:g.position.y,z:g.position.z,hd:m.hdg??PI/2,v:J.v||180,vy:(J.v||180)*Math.tan(Math.max(0,Math.min(.5,-(m.pt||0)))),rate:0,bank:m.bank||0};J.kin=true;J.air=true;   // 2026-12-09: 경로 비행 때 상승각 그대로 이어받음 (예전엔 넘겨받는 순간 기수가 휙 들림)
  const ty=J.type||J.F.ac;m.fgt=FGT_NW.has(ty);m.gz=FGT_NW.get(ty);J.bmax=BOMBER_T.has(ty)?.55:1.15;J.vMax=BOMBER_T.has(ty)?235:(ty==='f15e'?300:320);J.accMax=BOMBER_T.has(ty)?2:5.5;J.vyMax=BOMBER_T.has(ty)?18:85;}
const mkW=(p,lf=-1,adv=700,i=0)=>({p,lf,adv,i,lap:0});
function track(cx,cz,hl,r,alt,v,n=7){const W=[];for(let i=0;i<=n;i++){const a=PI/2-PI*i/n;W.push([cx+hl+r*Math.cos(a),cz+r*Math.sin(a),alt,v]);}
  for(let i=0;i<=n;i++){const a=-PI/2-PI*i/n;W.push([cx-hl+r*Math.cos(a),cz+r*Math.sin(a),alt,v]);}return W;}
function navT(J){const K=J.K;
  if(J.nav==='pat'){const W=J.W;let q=W.p[W.i];
    if(W.i===W.ti&&W.ti>0){const A=W.p[W.ti-1],ux=q[0]-A[0],uz=q[1]-A[1],Ln=Math.hypot(ux,uz),u0=ux/Ln,u1=uz/Ln,t=(K.x-A[0])*u0+(K.z-A[1])*u1,la=J.bmax<.8?Math.max(4500,K.v*22):Math.max(1800,K.v*9);
      if(t<Ln-200)return [A[0]+u0*(t+la),A[1]+u1*(t+la),q[2],q[3]];W.i++;if(W.i>=W.p.length)W.i=W.lf;return W.p[W.i];}if(!q)return [K.x+Math.sin(K.hd)*3000,K.z+Math.cos(K.hd)*3000,K.y,K.v];
    const dx=q[0]-K.x,dz=q[1]-K.z,d=Math.hypot(dx,dz),off=Math.abs(Math.atan2(Math.sin(Math.atan2(dx,dz)-K.hd),Math.cos(Math.atan2(dx,dz)-K.hd)));
    const Rt=K.v*K.v/(9.8*Math.tan(J.bmax||1));if(d<W.adv||(d<Math.max(W.adv*4,2.2*Rt)&&off>1.25)){W.i++;if(W.i>=W.p.length){if(W.lf>=0){W.i=W.lf;W.lap++;}else W.i=W.p.length-1;}q=W.p[W.i];}return q;}
  if(J.nav==='pt')return J.pt;
  if(J.nav==='form'){const L=J.lead.K;if(!L)return [K.x,K.z,K.y,K.v];const [sd,bk,up]=J.slot,dL=Math.hypot(L.x-K.x,L.z-K.z);
    if(dL>3500)return [L.x,L.z,L.y,Math.min(J.vMax,L.v+Math.min(75,(dL-1500)*.04))];
    const H=J.lead.hist||[],td=Math.max(.3,Math.min(11,bk/Math.max(L.v,80))),tt=SIMT-td;let a=null,b=null;for(let i=H.length-1;i>0;i--){if(H[i-1][0]<=tt){a=H[i-1];b=H[i];break;}}
    let px=L.x,pz=L.z,py=L.y,hd=L.hd;if(a){const f=Math.max(0,Math.min(1,(tt-a[0])/Math.max(1e-3,b[0]-a[0])));px=a[1]+(b[1]-a[1])*f;py=a[2]+(b[2]-a[2])*f;pz=a[3]+(b[3]-a[3])*f;if(Math.hypot(b[1]-a[1],b[3]-a[3])>1)hd=Math.atan2(b[1]-a[1],b[3]-a[3]);}
    const f0=Math.sin(hd),f1=Math.cos(hd),dx=px-Math.cos(hd)*sd,dz=pz+Math.sin(hd)*sd,ex=dx-K.x,ez=dz-K.z,along=ex*f0+ez*f1,la=Math.max(250,K.v*2.2);
    return [dx+f0*la,dz+f1*la,py+up,Math.max(120,Math.min(J.vMax,L.v+Math.max(-60,Math.min(60,along*.05))))];}
  if(J.nav==='chase'){const Q=J.tgt.K,r0=-Math.cos(Q.hd),r1=Math.sin(Q.hd);return [Q.x+r0*J.off+Math.sin(Q.hd)*600,Q.z+r1*J.off+Math.cos(Q.hd)*600,J.chAlt,260];}
  if(J.nav==='circ'){const C=J.C,a=Math.atan2(K.z-C.z,K.x-C.x)+C.dir*.5;return [C.x+C.r*Math.cos(a),C.z+C.r*Math.sin(a),C.alt+C.amp*Math.sin(SIMT*.07+C.ph),C.v+25*Math.sin(SIMT*.05+C.ph)];}
  return [K.x+Math.sin(K.hd)*3000,K.z+Math.cos(K.hd)*3000,K.y,K.v];}
function airStep(J,dt){const K=J.K;let [tx,tz,ty,tv]=navT(J);const bmax=J.nav==='circ'?1.35:J.bmax;
  const des=Math.atan2(tx-K.x,tz-K.z);let dh=des-K.hd;dh=Math.atan2(Math.sin(dh),Math.cos(dh));
  const mr=9.8*Math.tan(bmax)/Math.max(K.v,60),rt=Math.max(-mr,Math.min(mr,dh*.9));K.rate+=(rt-K.rate)*Math.min(1,dt*1.6);K.hd+=K.rate*dt;
  for(const G of FLIGHTS)for(const Q of G.jets){if(Q===J||!Q.kin||!Q.K||Q.hid)continue;const dx=K.x-Q.K.x,dy=K.y-Q.K.y,dz=K.z-Q.K.z,d=Math.hypot(dx,dy,dz);if(d<(G===J.F?70:160))ty+=(dy>=0?1:-1)*(G===J.F?80:150);   // 2026-12-09: 다른 편대(호위기끼리 등)와도 고도를 벌림
    if(d<45&&d>.01){const h=Math.hypot(dx,dz)||1,pu=Math.min(1,(45-d)*dt*.6);K.x+=dx/h*pu;K.z+=dz/h*pu;K.y+=(dy>=0?1:-1)*pu;}}   // 아주 가까우면 직접 밀어내 겹치지 않게
  const vyT=Math.max(-50,Math.min(J.bmax<.8?J.vyMax:Math.min(J.vyMax,Math.max(20,K.v*.21)),(ty-K.y)*.12));K.vy+=(vyT-K.vy)*Math.min(1,dt*.8);K.y=Math.max(150,K.y+K.vy*dt);
  tv=Math.min(tv,J.vMax);K.v+=Math.max(-8*dt,Math.min(J.accMax*dt,tv-K.v));
  K.x+=Math.sin(K.hd)*K.v*dt;K.z+=Math.cos(K.hd)*K.v*dt;
  const tb=Math.max(-bmax,Math.min(bmax,Math.atan(-K.rate*K.v/9.8)));K.bank+=(tb-K.bank)*Math.min(1,dt*2.5);
  const g=J.g;g.position.set(K.x,K.y,K.z);g.rotation.order='YXZ';g.rotation.set(-Math.atan2(K.vy,K.v),K.hd,K.bank);
  J.v=K.v;const m=J.m;m.hdg=K.hd;m.bank=K.bank;m.v=K.v;m.alt=K.y;
  m.abT=(tv-K.v>35||K.vy>55)?1.2:Math.max(0,(m.abT||0)-dt);m.ab.forEach(c=>{c.visible=m.abT>0;c.scale.set(1,1,.93+Math.random()*.14);});
  return Math.hypot(K.x-camera.position.x,K.z-camera.position.z,K.y-camera.position.y);}

/* ---------- 임무: 전투초계 · 공대공 훈련(BFM) · 폭격 훈련 · 비상출격 ---------- */
const CAPT=track(0,-9500,4000,2500,6500,220),INTT=track(-3000,-10500,3000,2500,7500,230),STKT=track(-6500,-4500,2500,2500,6000,215);
const RECONW=[[-9000,-16000,6500,250],[4000,-23000,6500,250],[16000,-15000,6000,250],[13000,-4000,5500,250],[-2000,-9000,6000,250]],RECON_NM=['북서 산악 진지','북쪽 교량','동쪽 해안 레이더','남동 항만','기지 북쪽 보급로'];
const CAPRT=track(-1500,-15500,4500,3000,7600,205);   // CAP 급유 궤도: CAP 궤도(기지 북쪽 9.5km) 바로 북쪽
const AART=track(-15000,-15000,6000,3200,7000,210),MART=track(22000,-6000,6000,3500,1200,230);
const MAR_ID=['우리 어선, 조업 구역 안. 이상 없음.','해경 경비함. 이상 없음.','외국 상선, 정상 항로 운항. 이상 없음.','해군 호위함, 훈련 중. 교신 확인.'];
const ACMC=[{x:9500,z:-1500},{x:6500,z:-9800}];
const bombPat=(b,T)=>{const X=(T||RANGE).x,Z=(T||RANGE).z;return b?[[X-13000,Z,3000,195],[X,Z,3000,195],[X+7000,Z,3200,200],[X+9000,Z-9000,3500,200],[X-9000,Z-11000,3500,200],[X-21000,Z-1500,3200,200]]
  :[[X-9000,Z,1300,230],[X,Z,1200,230],[X+4000,Z,2000,230],[X+6000,Z-3500,2500,220],[X-6000,Z-5500,2500,220],[X-13500,Z-800,1600,225]];};
const SLOT={1:[-260,160,30],2:[-520,320,60],3:[-780,480,90]};
function msnNav(F,J){const k=J.k,L=F.order[0];
  if(F.mis==='ESC'||F.mis==='TESC'){escNav(F,J);return;}
  if(F.mis==='RECON'||F.mis==='AAR'||F.mis==='MAR'){const R=F.mis==='RECON'?RECONW:F.mis==='AAR'?AART:MART,pre=F.mis==='RECON'?[[-2500,-3500,5000,260]]:F.mis==='AAR'?[[-4000,-4000,6000,240]]:[[6000,-2000,2500,250]];
    if(k===0){J.nav='pat';J.W=mkW([...pre,...R],pre.length,F.mis==='RECON'?1500:800);}else{J.nav='form';J.lead=k===3?F.order[2]:L;J.slot=k===3?SLOT[1]:SLOT[k];}return;}
  if(F.mis==='TNK'){J.nav='pat';J.W=mkW([[-4000,-4000,6000,200],...AART],1,800);return;}
  if(F.mis==='CAPR'){J.nav='pat';J.W=mkW([[-1500,-6000,6500,200],...CAPRT],1,800);return;}
  if(F.mis==='TRN'){J.nav='pat';J.W=mkW([[9000,6000,4500,170],[(F.dest||TRN_DEST).x*.5,(F.dest||TRN_DEST).z*.6,6500,180],[(F.dest||TRN_DEST).x,(F.dest||TRN_DEST).z,6500,180]],-1,2500);F.trn=F.trn||0;return;}
  const form=(lead,slot)=>{J.nav='form';J.lead=lead;J.slot=slot;};
  if(F.mis==='CAP'||F.mis==='INT'||F.mis==='STK'){const ev=F.mis==='INT'&&F.evt,eo=Math.max(0,F.evK||0),T=F.mis==='CAP'?CAPT:ev?track(ev.x+eo*3500,ev.z+eo*1200,2500,2500,Math.max(1500,ev.alt)+eo*900,230):F.mis==='INT'?INTT:STKT,pre=ev?[[ev.x*.45+eo*2500,ev.z*.45,Math.max(1500,ev.alt)+eo*900,300]]:F.mis==='INT'?[[-1500,-5500,7500,290]]:F.mis==='STK'?[[-3000,-1500,5500,250]]:[[4200,-4200,5200,245]];
    if(k===0){J.nav='pat';J.W=mkW([...pre,...T],pre.length);}else if(k===2&&F.mis==='CAP'){J.nav='pat';J.W=mkW([...pre,...T.slice(8),...T],pre.length+8);}else form(k===3&&F.mis==='CAP'?F.order[2]:L,k===3&&F.mis==='CAP'?SLOT[1]:SLOT[k]);}
  else if(F.mis==='ACM'){if(k===0){J.nav='pat';J.W=mkW([[ACMC[0].x-6000,ACMC[0].z+2500,4500,250],[ACMC[0].x-2500,ACMC[0].z,4500,250]],-1);}else form(L,SLOT[k]);}
  else if(F.mis==='BOMB'||F.mis==='STRIKE'){const b=!!J.home.big,T=F.tgt,P=bombPat(b,T),pre=T?[[T.x*.4,T.z*.4,b?4500:4000,b?225:245],P[5]]:b?[[-2000,-3500,3000,200],P[5]]:[[4500,-2500,2200,230],P[5]];J.nav='pat';J.W=mkW([...pre,...P],pre.length,b?3000:800,0);J.W.ti=pre.length+1;J.passes=0;
    if(b){const am=J.g.userData.ammo||{};J.nb=Object.values(am).reduce((s,v)=>s+v,0)||{b52:39,b1b:24,b2:16}[J.type];J.per=am.GBU57?1:{b52:13,b1b:8,b2:8}[J.type];J.bombs=J.type==='b52'?J.g.children.filter(c=>c.userData.ext&&c.visible):null;}else{J.bombs=J.g.children.filter(c=>c.userData.ag&&c.visible);J.per=J.type==='f35'?1:2;J.nb=J.bombs.length;if(F.mis==='STRIKE'&&!J.nb){J.bombs=null;J.nb=b?J.nb:4;J.per=b?J.per:2;}if(J.type==='f18'){J.bombs=null;J.nb=4;J.per=2;}}}}
// 폭격기 호위: 공중에 있는 폭격기 편대를 찾아 양옆 뒤 위쪽에 붙는다. 없으면 타격 대기 궤도에서 기다림
const escOK=G=>G&&FLIGHTS.includes(G)&&G.order[0]&&!G.order[0].hid&&['dep','msn','rtb'].includes(G.st)&&G.order[0].kin&&G.order[0].K;   // 호위: 작전에서 지정한 주 편대 → 없으면 공중의 폭격기 · 수송기 · 타격 편대
const escTarget=F=>escOK(F.escOf)?F.escOf:FLIGHTS.find(G=>G!==F&&G.mis!=='ESC'&&G.mis!=='TESC'&&(F.mis==='TESC'?TRANS_T.has(G.ac):(BOMB_T.has(G.ac)||TRANS_T.has(G.ac)||G.mis==='STRIKE'))&&escOK(G));
function escNav(F,J){const k=J.k,L=F.order[0],B=escTarget(F);F.escB=B||null;
  if(!B){if(k===0){J.nav='pat';J.W=mkW([[-3000,-1500,5500,250],...STKT],1);}else{J.nav='form';J.lead=k===3?F.order[2]:L;J.slot=k===3?SLOT[1]:SLOT[k];}return;}
  const T=B.order[0];if(k===0){J.nav='form';J.lead=T;J.slot=[1300,450,450];}else if(k===2){J.nav='form';J.lead=T;J.slot=[-1300,450,450];}else{J.nav='form';J.lead=k===1?L:F.order[2];J.slot=SLOT[1];}}
// 수송: 목적지 기지까지 비행 → 착륙 · 하역(목적지에 내려가 있는 동안 레이더에서 사라짐) → 자동 귀환
const tkName=()=>{const T=FLIGHTS.find(G=>G.mis==="TNK"&&G.st==="msn");return T?`${T.cs}1 (KC-330)`:"시그너스 (KC-330)";};
const TRN_DEST={x:-38000,z:40000,name:'카스틸 기지'};
function setMs(F,s){F.ms=s;}
// CAP 공중급유: 급유 궤도에 도착한 KC-330이 연료가 줄어든 초계 편대(CAP · 요격 · 타격 대기 · 호위 · 해상 초계)를 한 편대씩 불러
// 급유기 왼쪽 뒤에 줄 세운 뒤 한 대씩 붐 접촉 위치(급유기 바로 뒤 아래)로 → 24초 급유 → 오른쪽으로 빠짐 → 전 기 끝나면 연료 만탱크로 원래 임무 복귀
const CAPR_OK=new Set(['CAP','INT','STK','ESC','TESC','MAR']);
function capRefuel(T,L,dt){let G=T.rfG;
  if(G&&(!FLIGHTS.includes(G)||G.st!=='msn'||G.commit||!G.rf)){if(G.rf){G.rf=null;if(FLIGHTS.includes(G)&&G.st==='msn')G.order.forEach(J=>{if(J.kin&&!J.hid)msnNav(G,J);});}G=T.rfG=null;}
  if(!G){T.rfQ=(T.rfQ||0)+dt;if(T.rfQ<5)return;T.rfQ=0;
    // 출격 때 지정한 급유 대상 편대가 있으면 그 편대만(연료가 덜 줄었어도 바로) — 없으면 연료가 줄어든 초계 편대를 알아서
    const tg=(T.rfTo||[]).filter(Q=>FLIGHTS.includes(Q)&&Q.rfOK!==T);
    const C=tg.length?tg.filter(Q=>Q.st==='msn'&&!Q.rf&&!Q.commit&&Q.order[0]&&Q.order[0].kin):FLIGHTS.filter(Q=>Q!==T&&Q.st==='msn'&&CAPR_OK.has(Q.mis)&&!Q.rf&&!Q.commit&&!BOMBER_T.has(Q.ac)&&Q.order[0]&&Q.order[0].kin&&(Q.mt||0)>MIS[Q.mis].bingo*.15);
    if(!C.length)return;C.sort((a,b)=>b.mt/MIS[b.mis].bingo-a.mt/MIS[a.mis].bingo);G=T.rfG=C[0];G.rf={T,ph:0,t:0,k:-1};
    const ord=G.order.filter(J=>J.kin&&!J.hid),bg=BOMBER_T.has(G.ac);ord.forEach((J,i)=>{J.nav='form';J.lead=L;J.slot=bg?[-90-70*i,110+50*i,-10]:[-55-38*i,60+30*i,-8];});
    radio(`${T.cs}1`,`${G.cs} 편대, ${T.cs} — CAP 급유 궤도 대기 중. 연료 보급 가능, 합류하라.`);setTimeout(()=>radio(`${G.cs}1`,`${T.cs}, ${G.cs} 편대 ${ord.length}기 급유 합류한다.`),2200);return;}
  const R=G.rf,ord=G.order.filter(J=>J.kin&&!J.hid);R.t+=dt;if(!ord.length){G.rf=null;T.rfG=null;return;}
  if(R.ph===0){const d=Math.hypot(ord[0].K.x-L.K.x,ord[0].K.z-L.K.z);if(d<1200||R.t>160){R.ph=1;R.t=0;radio(`${T.cs}1`,`${G.cs} 편대 급유 위치 확인. 붐 내림 — ${ord[0].cs}부터 접촉 위치로.`);}return;}
  const k=Math.floor(R.t/24);
  if(k!==R.k){if(R.k>=0&&ord[R.k]){ord[R.k].slot=[55+38*R.k,60+30*R.k,-8];radio(`${T.cs}1`,`${ord[R.k].cs}, 급유 완료. 분리.`);}R.k=k;
    if(k<ord.length){const J=ord[k];J.slot=BOMBER_T.has(G.ac)?[0,58,-12]:[0,32,-7];radio(J.cs,'접촉. 급유 중.');}
    else{G.mt=0;G.joker=false;G.rf=null;T.rfG=null;if((T.rfTo||[]).includes(G))G.rfOK=T;T.rfJ=(T.rfJ||0)+ord.length;ord.forEach(J=>msnNav(G,J));radio(`${G.cs}1`,`${T.cs}, 편대 전 기 급유 완료 — 연료 만탱크. 임무 구역 복귀.`);}}}
function msnTick(F,dt){const ord=F.order,L=ord[0];if(!L.kin)return;
  if(F.rf){if(!FLIGHTS.includes(F.rf.T)||F.rf.T.st!=='msn'){F.rf=null;ord.forEach(J=>{if(J.kin&&!J.hid)msnNav(F,J);});}
    else{setMs(F,F.rf.ph?`KC-330 공중급유 중 (${Math.max(0,Math.min(ord.length,F.rf.k+1))}/${ord.length})`:`${F.rf.T.cs} 급유기로 합류 중`);return;}}
  if(F.mis==='CAPR'){if(!F.onSta&&L.W.i>=L.W.lf){F.onSta=true;radio(`${F.cs}1`,'CAP 급유 궤도 도착. 붐 · 날개 급유 포드 준비 완료 — 초계 편대 급유 대기.');}
    if(F.onSta)capRefuel(F,L,dt);
    const left=(F.rfTo||[]).filter(Q=>FLIGHTS.includes(Q)&&Q.rfOK!==F);setMs(F,!F.onSta?'CAP 급유 궤도로 이동 중':F.rfG?`${F.rfG.cs} 편대 급유 중`:left.length?`급유 궤도 선회 — ${left.map(Q=>Q.cs).join(' · ')} 편대 대기`:`CAP 급유 궤도 선회 · 초계기 대기 (급유 완료 ${F.rfJ||0}기)`);return;}
  if(F.mis==='ESC'||F.mis==='TESC'){F.escT=(F.escT||0)+dt;if(F.escT>4){F.escT=0;const B=escTarget(F);if(B!==F.escB){F.escCall=false;ord.forEach(J=>{if(J.kin)escNav(F,J);});}}
    const B=F.escB;if(B&&!F.escCall&&B.order[0].K&&Math.hypot(L.K.x-B.order[0].K.x,L.K.z-B.order[0].K.z)<3500){F.escCall=true;radio(`${F.cs}1`,`${B.cs}1, ${F.cs} 편대 호위 위치 합류. 위협 감시 중.`);}
    if(F.mis==='TESC'){setMs(F,B?`${B.cs}(${B.type}) 수송기 엄호 중`:'호위 대상 수송기 대기 — 기지 북서쪽 대기 궤도 선회');return;}
    setMs(F,B?`${B.cs} 편대(${B.type}) 호위 중`:'호위 대상 대기 — 대기 궤도 선회');return;}
  if(F.mis==='TRN'){
    if(!F.trn&&Math.hypot(L.K.x-(F.dest||TRN_DEST).x,L.K.z-(F.dest||TRN_DEST).z)<5000){F.trn=1;F.trT=0;ord.forEach(J=>{J.hid=true;J.g.visible=false;});radio(`${F.cs}1`,`${(F.dest||TRN_DEST).name} 착륙. 화물 하역 시작.`);}
    if(F.trn===1){F.trT+=dt;if(F.trT>150){F.trn=2;ord.forEach(J=>{J.hid=false;J.g.visible=true;const K=J.K;K.y=1600;K.v=165;K.hd=Math.atan2(-K.x,-K.z);});radio(`${F.cs}1`,`${(F.dest||TRN_DEST).name} 하역 완료, 이륙. 기지로 귀환한다.`);supLoaded(F);orderRTB(F,'trn');}}
    setMs(F,!F.trn?`${(F.dest||TRN_DEST).name}(으)로 화물 수송 비행 중`:F.trn===1?`${(F.dest||TRN_DEST).name} 착륙 · 화물 하역 중`:'귀환 중');return;}
  if(F.mis==='RECON'){const W=L.W;if(F.rcI==null){F.rcI=W.i;F.rcN=0;}
    if(W.i!==F.rcI){const p=F.rcI;F.rcI=W.i;if(p>=W.lf&&!F.rcDone){F.rcN++;radio(`${F.cs}1`,`정찰 지점 ${F.rcN} (${RECON_NM[p-W.lf]}) 통과 — 사진 촬영 완료.`);
      if(F.rcN>=RECONW.length){F.rcDone=true;F.wantRTB=true;setTimeout(()=>radio(`${F.cs}1`,'단장님, 정찰 임무 완료. 영상 자료 데이터링크 전송 완료. 귀환 지시 대기.'),2500);}}}
    setMs(F,F.rcDone?'정찰 완료 · 귀환 지시 대기 (정찰 경로 반복 비행)':W.i<W.lf?'정찰 경로 진입 중':`정찰 경로 비행 — 촬영 ${F.rcN||0}/${RECONW.length}`);return;}
  if(F.mis==='TNK'){if(!F.onSta&&L.W.i>=L.W.lf){F.onSta=true;radio(`${F.cs}1`,'급유 궤도 도착. 붐 · 날개 급유 포드 준비 완료 — 수유기 대기.');}
    if(F.onSta&&(F.rfTo||[]).length){capRefuel(F,L,dt);const left=F.rfTo.filter(Q=>FLIGHTS.includes(Q)&&Q.rfOK!==F);setMs(F,F.rfG?`${F.rfG.cs} 편대 급유 중`:left.length?`급유 궤도 선회 — ${left.map(Q=>Q.cs).join(' · ')} 편대 대기`:`지정 편대 급유 완료 (${F.rfJ||0}기)`);return;}
    const n=FLIGHTS.filter(G=>G.mis==='AAR'&&G.onSta&&!G.aDone).length;setMs(F,!F.onSta?'급유 궤도로 이동 중':n?`급유 궤도 — 전투기 ${n}개 편대 급유 중`:'급유 궤도 선회 · 수유기 대기');return;}
  if(F.mis==='AAR'){if(!F.onSta&&L.W.i>=L.W.lf){F.onSta=true;F.aT=0;F.aK=-1;radio(`${F.cs}1`,`시그너스, ${F.cs} 편대 ${ord.length}기 급유 궤도 합류. 급유 요청.`);setTimeout(()=>radio(tkName(),`${F.cs} 편대, 붐 준비 완료. ${F.cs}1부터 접촉 위치로.`),2200);}
    if(F.onSta&&!F.aDone){F.aT+=dt;const k=Math.floor((F.aT-6)/28);if(k>=0&&k!==F.aK&&k<ord.length){F.aK=k;const J=ord[k];radio(J.cs,'접촉. 급유 중.');setTimeout(()=>radio(tkName(),`${J.cs}, 급유 완료. 분리.`),20000);}
      if(F.aT>6+28*ord.length){F.aDone=true;F.mt=0;F.joker=false;F.wantRTB=true;radio(`${F.cs}1`,'편대 전 기 급유 완료. 연료 만탱크 — 체공 시간 연장. 귀환 지시 대기.');}}
    setMs(F,!F.onSta?'급유 궤도로 이동 중':F.aDone?'급유 완료 · 급유기 옆 대기 궤도':`KC-330 공중급유 중 (${Math.max(0,Math.min(ord.length,(F.aK??-1)+1))}/${ord.length})`);return;}
  if(F.mis==='MAR'){if(!F.onSta&&L.W.i>=L.W.lf){F.onSta=true;F.staT=0;radio(`${F.cs}1`,'카론 만 초계 구역 도착. 해상 레이더 탐색 시작, 고도 4천 피트.');}
    if(F.onSta){F.staT+=dt;if(!F.mr&&F.staT>40){F.mr=1;F.mrId=MAR_ID[Math.random()*MAR_ID.length|0];radio(`${F.cs}1`,'해상 미상 선박 1척 포착, 초계 구역 동쪽 15마일. 저고도 확인 비행 실시.');}
      if(F.mr===1&&F.staT>85){F.mr=2;F.wantRTB=true;radio(`${F.cs}1`,`식별 완료 — ${F.mrId}`);}}
    setMs(F,!F.onSta?'초계 구역으로 이동 중':F.mr===2?'해상 초계 중 · 특이사항 없음 (귀환 지시 대기 가능)':F.mr===1?'미상 선박 식별 중':'해상 초계 궤도 비행 중');return;}
  if(F.mis==='ACM'){if(!F.acm)F.acm=[null,null];
    for(let e=0;e<2;e++){const a=ord[2*e],b=ord[2*e+1];if(!a||!a.kin)continue;const C=ACMC[e];
      if(!F.acm[e]){if(e===1&&a.nav!=='pt'&&F.acm[0]){a.nav='pt';a.pt=[C.x,C.z,4500,250];if(b&&b.kin){b.nav='form';b.lead=a;b.slot=SLOT[1];}}
        if(Math.hypot(a.K.x-C.x,a.K.z-C.z)<(e?3000:3500)){F.acm[e]={ph:'split',t:0,set:1};radio(a.cs,`${b?a.cs+'·'+b.cs:a.cs}, 훈련 공역 진입. 셋업 시작.`);}else continue;}
      const E=F.acm[e];E.t+=dt;
      if(!b||!b.kin){a.nav='circ';a.C={x:C.x,z:C.z,r:2200,dir:1,alt:4500,amp:600,ph:0,v:230};continue;}
      if(E.ph==='split'){a.nav='pt';a.pt=[C.x+5500,C.z+400,4700,240];b.nav='pt';b.pt=[C.x-5500,C.z-400,4300,240];setMs(F,`BFM 세트 ${E.set} — 셋업 (분리 기동)`);
        if(E.t>38||Math.hypot(a.K.x-b.K.x,a.K.z-b.K.z)>9500){E.ph='in';E.t=0;radio(a.cs,`${a.cs}·${b.cs}, 파이츠 온!`);}}
      else if(E.ph==='in'){a.nav='chase';a.tgt=b;a.off=450;a.chAlt=4700;b.nav='chase';b.tgt=a;b.off=450;b.chAlt=4300;setMs(F,`BFM 세트 ${E.set} — 정면 합류(머지) 중`);
        if(Math.hypot(a.K.x-b.K.x,a.K.z-b.K.z)<1700||E.t>90){E.ph='fight';E.t=0;const mx=(a.K.x+b.K.x)/2,mz=(a.K.z+b.K.z)/2,dir=Math.sign(Math.cos(Math.atan2(a.K.z-mz,a.K.x-mx)+a.K.hd))||1;
          const atk=E.set%2;a.nav='circ';a.C={x:mx,z:mz,r:1700,dir,alt:4500,amp:650,ph:0,v:atk?238:214};b.nav='circ';b.C={x:mx,z:mz,r:1700,dir,alt:4500,amp:650,ph:PI,v:atk?214:238};radio(b.cs,'머지! 선회전 돌입.');}}
      else if(E.ph==='fight'){setMs(F,`BFM 세트 ${E.set} — 선회 교전 중`);const C=a.C,ang=Q=>Math.atan2(Q.K.z-C.z,Q.K.x-C.x);let g=(ang(b)-ang(a))*C.dir;g=((g%(2*PI))+2*PI)%(2*PI);const atk=g<PI?a:b,dfd=atk===a?b:a,gap=g<PI?g:2*PI-g;
        atk.C.v=214+28*Math.max(0,Math.min(1,(gap-.45)/.8));dfd.C.v=214;
        if(E.t>25&&gap<.55&&Math.hypot(atk.K.x-dfd.K.x,atk.K.z-dfd.K.z)<1600){radio(atk.cs,`폭스 투! ${dfd.cs} 킬 콜.`);setTimeout(()=>radio(dfd.cs,'킬 확인.'),1200);E.ph='kio';E.t=0;}
        else if(E.t>110){E.ph='kio';E.t=0;}}
      else if(E.ph==='kio'){if(E.t>3){E.ph='split';E.t=0;E.set++;radio(a.cs,'나크 잇 오프, 나크 잇 오프. 셋업 재개.');}}}
    if(!F.acm[0])setMs(F,'훈련 공역으로 이동 중');}
  else if(F.mis==='BOMB'||F.mis==='STRIKE'){let all=true;const RG=F.tgt||RANGE;
    for(const J of ord){if(!J.kin)continue;const W=J.W;if(J.nb>0)all=false;
      if(W.i===W.ti&&J.nb>0&&J.relLap!==W.lap){const K=J.K;{
          if(!J.runCall){J.runCall=true;radio(J.cs,'IP 통과. 런인, 표적 정동 방향.');}
          const ip=impactPt(K),A=W.p[W.ti-1],T=W.p[W.ti],Ln=Math.hypot(T[0]-A[0],T[1]-A[1]),u0=(T[0]-A[0])/Ln,u1=(T[1]-A[1])/Ln,al=(ip[0]-T[0])*u0+(ip[1]-T[1])*u1,lat=Math.abs((ip[0]-T[0])*u1-(ip[1]-T[1])*u0);
          if(al>=-4&&lat>(F.tgt?2200:J.home.big?650:350)){J.relLap=W.lap;J.runCall=false;radio(J.cs,'라인업 불량 — 드라이 패스. 재진입.');}
          else if(al>=-4){J.relLap=W.lap;J.runCall=false;J.passes++;const n=F.tgt?J.nb:Math.min(J.per,J.nb);for(let i=0;i<n;i++)setTimeout(()=>dropBomb(J),i*(J.home.big?380:300));J.nb-=n;
            radio(J.cs,`투하! ${J.nb>0?`잔여 ${J.nb}발.`:'윈체스터.'}`);if(J.nb<=0){J.W=mkW(track(RG.x,RG.z-1500,3500,3000,J.home.big?5000:4500,210),0,J.home.big?2500:700);J.W.ti=-1;}}}}}
    const P=ord.filter(J=>J.kin).reduce((s,J)=>s+J.passes,0);setMs(F,all?(F.tgt?'전 기 윈체스터 · 표적 상공 이탈 대기 (귀환 지시 대기)':'전 기 윈체스터 · 사격장 상공 대기 (귀환 지시 대기)'):L.W.i<2&&!P?(F.tgt?`${F.tgt.nm}(으)로 침투 중`:'사격장으로 이동 중'):`${F.tgt?'표적 공격':'폭격'} 패스 진행 (누적 ${P}회 투하)`);
    if(all&&!F.wcall){F.wcall=true;radio(`${F.cs}1`,`단장님, ${F.cs} 편대 전 기 윈체스터. 귀환 지시 대기.`);if(F.evt&&F.evt.ag&&!F.evt.res)setTimeout(()=>{if(F.evt&&!F.evt.res)evEnd(F,true);},2500);}}
  else{const T=F.mis;if(!F.onSta&&L.W&&L.W.i>=L.W.lf&&L.W.lf>=0){F.onSta=true;F.staT=0;
      radio(`${F.cs}1`,T==='INT'?`요격 지점 도착. 레이더 콘택트, ${F.evt?F.evt.what:'미상 항적 1기, 고도 2만 2천.'}`:T==='STK'?'타격 대기 궤도 진입. 표적 지시 대기.':`CAP 스테이션 도착. 레이더 탐색 중, 피아식별 이상 없음.`);}
    if(F.onSta){F.staT+=dt;const ev=F.evt;if(T==='INT'&&!F.vid&&F.staT>35){F.vid=true;radio(`${F.cs}1`,ev?'탈리 호. '+ev.id[0]:'탈리 호. 육안 확인 — 민간 경비행기, 항로 이탈. 무선 교신 시도 중.');}
      if(T==='INT'&&F.vid===true&&F.staT>80){F.vid=2;radio(`${F.cs}1`,ev?ev.id[1]:'미상 항적 교신 성공, 항로 복귀 유도 완료. CAP 유지.');if(ev)evEnd(F,true);else F.wantRTB=true;}}
    setMs(F,!F.onSta?(T==='INT'?'요격 지점으로 초음속 대시':'임무 공역으로 이동 중'):T==='INT'?(F.vid===2?'요격 완료 · CAP 유지':'미상 항적 요격 중'):T==='STK'?'타격 대기 궤도 비행 중':'CAP 궤도 비행 중 (레이스트랙)');}}
// 투하 · 탄도 · 폭발
const BOMBS=[],FXS=[];const _bq=new THREE.Quaternion(),_bv=new THREE.Vector3();
function impactPt(K){let x=K.x,y=K.y,z=K.z,vx=Math.sin(K.hd)*K.v,vz=Math.cos(K.hd)*K.v,vy=K.vy;const h=.25;for(let i=0;i<300&&y>RANGE.y;i++){const sp=Math.hypot(vx,vy,vz),k=1.1e-4*sp;vx-=k*vx*h;vz-=k*vz*h;vy-=(9.8+k*vy)*h;x+=vx*h;y+=vy*h;z+=vz*h;}return [x,z];}
const bombGeo=new THREE.CylinderGeometry(.18,.18,2.3,10),bombM=M(0x56604a,.6,.3);
function dropBomb(J){if(!J.kin)return;const K=J.K;let m;
  if(J.bombs&&J.bombs.length){const s=J.bombs.shift();J.g.updateMatrixWorld(true);s.getWorldPosition(_bv);s.getWorldQuaternion(_bq);m=s.clone(true);s.visible=false;ammoUse(J,s.userData.wt);m.position.copy(_bv);m.quaternion.copy(_bq);}
  else{ammoUse(J,'BOMB');m=new THREE.Mesh(bombGeo,bombM);m.position.copy(J.g.localToWorld(_bv.set((Math.random()-.5)*1.2,-.6,(Math.random()-.5)*4)));}
  scene.add(m);BOMBS.push({m,vx:Math.sin(K.hd)*K.v,vy:K.vy-1.5,vz:Math.cos(K.hd)*K.v,cs:J.cs,big:!!J.home.big});}
function bombTick(dt){for(let i=BOMBS.length-1;i>=0;i--){const B=BOMBS[i],p=B.m.position,sp=Math.hypot(B.vx,B.vy,B.vz),k=1.1e-4*sp;B.vx-=k*B.vx*dt;B.vz-=k*B.vz*dt;B.vy-=(9.8+k*B.vy)*dt;p.x+=B.vx*dt;p.y+=B.vy*dt;p.z+=B.vz*dt;
    B.m.lookAt(p.x+B.vx,p.y+B.vy,p.z+B.vz);B.m.rotateX(PI/2);
    if(p.y<=RANGE.y+.3){scene.remove(B.m);BOMBS.splice(i,1);boomFX(p.x,p.z,B.big);const d=Math.hypot(p.x-RANGE.x,p.z-RANGE.z);
      if(!B.big&&Math.random()<.9){const cl=((Math.round(Math.atan2(p.x-RANGE.x,RANGE.z-p.z)/(PI/6))+12)%12)||12;setTimeout(()=>radio('사격장 통제',d<6?`${B.cs}, 탄착 불스아이!`:`${B.cs}, 탄착 ${d|0}미터, ${cl}시 방향.`),2500);}}}
  for(let i=FXS.length-1;i>=0;i--){const F=FXS[i];F.t+=dt;const t=F.t,S=F.big?1.6:1;F.fl.scale.setScalar((t<.45?t/.45:1)*16*S);F.fl.material.opacity=Math.max(0,1-t/1.1);F.L.intensity=Math.max(0,7*(1-t/.9));
    F.sm.forEach((q,j)=>{q.position.y+=q.userData.vy*dt*Math.exp(-t/9);q.position.x+=dt*(1.5+j*.1);q.scale.setScalar((4+t*1.7)*S*q.userData.s);q.material.opacity=Math.max(0,.62*(1-t/40));});
    F.dust.scale.setScalar((4+t*30)*S);F.dust.material.opacity=Math.max(0,.5*(1-t/5));if(t>40){scene.remove(F.g);F.sm.forEach(q=>q.material.dispose());FXS.splice(i,1);}}}
const fxSph=new THREE.SphereGeometry(1,12,8),fxFire=new THREE.MeshBasicMaterial({color:0xffb060,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),fxRing=new THREE.RingGeometry(.6,1,32);
function boomFX(x,z,big){const g=new THREE.Group();g.position.set(x,RANGE.y,z);scene.add(g);const fm=fxFire.clone();fm.color.setRGB(2.4,1.3,.5);const fl=new THREE.Mesh(fxSph,fm);fl.position.y=3;g.add(fl);
  const L={intensity:0};   // 폭발마다 조명을 새로 넣으면 장면 전체 셰이더가 다시 컴파일돼 멈칫함 → 불덩이 밝기만 사용
  const dust=new THREE.Mesh(fxRing,new THREE.MeshBasicMaterial({color:0x9a8a70,transparent:true,depthWrite:false,side:THREE.DoubleSide}));dust.rotation.x=-PI/2;dust.position.y=.5;g.add(dust);
  const sm=[];for(let i=0;i<12;i++){const q=new THREE.Mesh(fxSph,new THREE.MeshStandardMaterial({color:i<4?0x3a3530:0x6e665c,roughness:1,transparent:true,opacity:.6,depthWrite:false}));q.position.set((Math.random()-.5)*16,2+Math.random()*5,(Math.random()-.5)*16);q.userData.vy=i<4?2+Math.random()*3:9+Math.random()*16;q.userData.s=i<4?1.4+Math.random()*.6:.7+Math.random()*.8;g.add(q);sm.push(q);}
  FXS.push({g,fl,L,sm,dust,t:0,big});boomSnd(x,z,big);}
function boomSnd(x,z,big){if(!ac||!NB)return;const d=Math.hypot(x-camera.position.x,z-camera.position.z,camera.position.y);if(d>16000)return;const t=ac.currentTime+d/343;
  const s=ac.createBufferSource();s.buffer=NB;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=d<2500?700:d<6000?260:140;const g=ac.createGain(),v=Math.min(.9,(big?900:550)/(d+300));
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(v*.25,t+.5);g.gain.exponentialRampToValueAtTime(.0005,t+(big?3.8:2.8));s.connect(lp).connect(g).connect(master);if(wetG)g.connect(wetG);s.start(t,Math.random()*1.5,4);
  const o=ac.createOscillator();o.type='sine';o.frequency.setValueAtTime(58,t);o.frequency.exponentialRampToValueAtTime(28,t+1.2);const og=ac.createGain();og.gain.setValueAtTime(0,t);og.gain.linearRampToValueAtTime(v*.8,t+.03);og.gain.exponentialRampToValueAtTime(.0005,t+1.8);o.connect(og).connect(master);o.start(t);o.stop(t+2);}
// 사격장: 산 너머 남동쪽 평지 · 표적 원 · 폐전차 표적
{const ft=grassT.clone();ft.needsUpdate=true;ft.repeat.set(5200,5200);const fl=new THREE.Mesh(new THREE.RingGeometry(3700,52000,64,1),M(0xffffff,1,0,{map:ft}));fl.rotation.x=-PI/2;fl.position.y=RANGE.y;scene.add(fl);   // 산 너머 바깥 지면
  const rg=new THREE.Mesh(new THREE.CircleGeometry(900,48),M(0xa89a78,1,0,{map:grassT}));rg.rotation.x=-PI/2;rg.position.set(RANGE.x,RANGE.y+.04,RANGE.z);rg.receiveShadow=true;scene.add(rg);
  const wm=new THREE.MeshBasicMaterial({color:0xe8e4da});for(const [a,b] of[[27,31],[60,63],[110,113]]){const r=new THREE.Mesh(new THREE.RingGeometry(a,b,48),wm);r.rotation.x=-PI/2;r.position.set(RANGE.x,RANGE.y+.08,RANGE.z);scene.add(r);}
  const hm=M(0x3d3a33,.9,.2);for(let i=0;i<6;i++){const a=i*1.1,r=i?40+i*9:0,b=box(6.5,2.2,3.4,hm,RANGE.x+Math.cos(a)*r,RANGE.y+1.1,RANGE.z+Math.sin(a)*r);b.rotation.y=a*1.7;}
  const cm=M(0x5a5246,1,0);for(let i=0;i<40;i++){const a=Math.random()*PI*2,r=Math.random()*260,c=new THREE.Mesh(new THREE.CircleGeometry(3+Math.random()*5,14),cm);c.rotation.x=-PI/2;c.position.set(RANGE.x+Math.cos(a)*r,RANGE.y+.07,RANGE.z+Math.sin(a)*r);scene.add(c);}}

/* ---------- 출격 준비: 무장반 장착 → 조종사 탑승 → 시동 → 점검 → 택싱 요청 ---------- */
const LAD={f18:[2.3,3.2,.6,4.1,2.5],c5:[3.9,22.5,1.0,22.5,1.9],c17:[3.7,19.5,1.0,19.5,1.9],c130:[2.5,9.4,.6,9.4,1.1],f16:[2.1,2.9,.5,3.1,2.3],f15e:[2.4,3.4,.6,4.6,2.6],f22:[2.3,3.6,.6,4.8,2.3],f35:[2.2,2.8,.6,3.7,2.4],b52:[2,16,0,16.5,2.2],b1b:[2,12.5,0,13,2.4],b2:[1.8,5,0,5.5,1.9],kc330:[3.7,22,1.0,22,1.9]};
const CREWN={f18:1,c5:5,f16:1,f15e:2,f22:1,f35:1,b52:5,b1b:4,b2:2,c17:3,c130:4,kc330:3};
function rmPerson(P){if(!P)return;scene.remove(P.g);const i=PPL.indexOf(P);if(i>=0)PPL.splice(i,1);}
const loc=(J,x,z)=>{J.g.updateMatrixWorld(true);const q=J.g.localToWorld(new THREE.Vector3(x,0,z));return [q.x,q.z];};
const CSN={f18:['블랙나이트','스팅어','다이아몬드백'],c5:['리치','갤럭시'],kc330:['시그너스','오아시스'],f15e:['이글','스트라이크','레이','매드독','코브라'],f16:['바이퍼','팰컨','와일드캣'],f22:['랩터','고스트'],f35:['라이트닝','팬텀'],b52:['스트래토'],b1b:['랜서'],b2:['스피릿'],c17:['리치','무버'],c130:['허크']};
function pickCS(ty){const used=new Set(FLIGHTS.map(F=>F.cs));return (CSN[ty]||['블루']).find(c=>!used.has(c))||((CSN[ty]||['블루'])[0]+(FLIGHTS.length+1));}
function orderSortie(us,mk,rw,O){if(!us.length||CTRL.crash)return null;const ty=us[0].type,cs=pickCS(ty);rw=rw||'L';if(!TRANS_T.has(ty)&&ty!=='kc330'&&!armPlan(us,mk,O))return null;   // 임무 · 표적에 맞는 무장을 탄약고에서 꺼냄 (모자라면 출격 불가)
  const jets=us.map(u=>u.J).map(J=>{const D=J.home.dep({rw}),P=tTable(mkPath(D.w));return [J,tAtS(P,P.ws[D.iM])];}).sort((a,b)=>a[1]-b[1]).map(q=>q[0]);
  const F={name:`${cs} 편대`,cs,type:ANAME[ty],ac:ty,jets,order:jets.slice(),st:'prep',t:0,step:0,mis:mk,bomber:BOMBER_T.has(ty),rw,lc:!BOMBER_T.has(ty)||BOMB_T.has(ty),holdGo:true,trans:TRANS_T.has(ty),clr:{cross:false,toF:false,crossL:false,crossR:false},req:null,tmpP:[],crew:[],mt:0};
  jets.forEach((J,i)=>{J.F=F;J.k=i;J.cs=cs+(i+1);J.sp=J.home;J.trail=[];J.pilotIn=false;J.engT=null;J.inT=null;J.bombs=null;J.nb=0;J.passes=0;J.relLap=-1;});us.forEach(u=>u.F=F);FLIGHTS.push(F);if(O){F.op=O;if(mk==="STRIKE"&&O.tgt)F.tgt=O.tgt;if(O.dest)F.dest=O.dest;}
  radio('비행단장(나)',`${F.name}${F.bomber?'':` ${jets.length}기`}, ${MIS[mk].n} 임무 하달. 활주로 ${rw==='R'?'13R':'13L'} 사용. 출격 준비하라.`);
  setTimeout(()=>radio(`${cs}1`,`${cs}${F.bomber?'1':' 편대'}, 임무 수령. ${F.trans?'화물 적재':'무장 장착'} 후 출격 준비.`),1800);return F;}
function spawnPrepCrew(F){F.jets.forEach((J,k)=>{prepExtra(F,J);const ty=J.type,hd=J.g.rotation.y,big=BOMBER_T.has(ty);
    const arm=(big?[[4.5,-1],[-4.5,-1],[0,-8]]:[[3.4,.4],[-3.4,.4]]).map(([x,z],i)=>{const q=loc(J,x,z);const P=mkPerson(q[0],q[1],hd+(x>0?-PI/2:x<0?PI/2:0),{uni:pM.cover,vest:pM.vest,ear:true});P.mode='kneel';P.loc=[x,z];F.tmpP.push(P);return P;});J.armers=arm;
    const c=loc(J,big?6:4.2,big?LAD[ty][1]+8:10.5),C=mkPerson(c[0],c[1],hd+PI,{uni:pM.cover,vest:pM.vest,ear:true,wands:true});C.mode='idle';F.tmpP.push(C);F.crew[k]=C;});}
function armDone(F){const key=F.jets[0].g.userData.lk;let near=false;prepConvoyHome(F);
  F.jets.forEach(J=>{const k=J.g.userData.lk;if(k&&k!=='BOMB'&&k!=='MOP')setLoadout(J.g,F.ac,k);if(J.type==='b52')b52Ext(J.g,k==='BOMB');J.amm=null;const p=J.g.position;if(Math.hypot(p.x-camera.position.x,p.z-camera.position.z)<70)near=true;
    (J.armers||[]).forEach(P=>{const [x,z]=P.loc,sx=x>0?1:x<0?-1:0,big=BOMBER_T.has(J.type),a=loc(J,x,z),b=loc(J,(big?14:10)*sx||-3,big?-12:-11);P.mode='walk';P.path=mkPath([[...a,0,1.3],[...b,0,1.3]]);P.s=0;P.speed=1.3;P.once=true;P.o={};P.onEnd=()=>{P.path=null;P.mode='idle';};});});
  if(near)clunk();if(F.trans){radio('화물반',`${F.cs}1 463L 팔레트 적재 · 결박 완료. 적재 중량 확인.`);return;}radio('무장반',`${F.cs} 편대 ${key?loadName(F.ac,key)+' 무장':F.bomber?'폭탄창':'무장'} 장착 완료. 안전핀 꽂힘 상태.`);}
function spawnPilots(F){F.jets.forEach((J,k)=>{const ty=J.type,n=CREWN[ty]||1,L=LAD[ty],big=BOMBER_T.has(ty);J.crewIn=0;J.crewN=n;
    for(let i=0;i<n;i++){const st=big?loc(J,16+i*1.4,L[1]+4):loc(J,9.5,-15-i*1.3),W=big?[[...st,0,1.45],[...loc(J,L[0]+3,L[1]),0,1.45],[...loc(J,L[0]+.3,L[1]),0,1.2]]:[[...st,0,1.45],[...loc(J,9.5,L[1]),0,1.45],[...loc(J,L[0]+.4,L[1]),0,1.2]];
      const P=mkPerson(st[0],st[1],J.g.rotation.y,{uni:pM.flight,gsuit:!big,bare:true});F.tmpP.push(P);P.path=mkPath(W);P.s=0;P.speed=1.45;P.once=true;P.o={};P.wait=i*3.5;P.mode='walk';
      P.onEnd=()=>{P.path=mkPath([[...loc(J,L[0],L[1]),0,.55],[...loc(J,(L[0]+L[2])/2,(L[1]+L[3])/2),L[4]*.55,.55],[...loc(J,L[2],L[3]),L[4],.55]]);P.s=0;P.speed=.55;P.o={};
        P.onEnd=()=>{P.g.visible=false;P.path=null;J.crewIn++;if(J.crewIn>=J.crewN){J.pilotIn=true;J.inT=F.t;}};};}});}
// 비상벨: '따르르릉' 하는 소방벨(전기식 벨 — 망치가 종을 초당 약 22번 때림) 약 2.5초 — 알러트 단지 스피커, 거리에 따라 크기
const BELL_DUR=2.5;
function klaxStart(F){if(!ac)return;const t0=ac.currentTime+.05,end=t0+BELL_DUR;
  const env=ac.createGain();env.gain.value=0;const pos=ac.createGain();pos.gain.value=0;const hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=600;
  env.connect(hp).connect(pos).connect(master);if(wetG)pos.connect(wetG);
  const os=[[1180,.5],[2790,.3],[3960,.2],[5650,.12],[7300,.06]].map(([f,a])=>{const o=ac.createOscillator();o.type='sine';o.frequency.value=f*(1+(Math.random()-.5)*.004);const g=ac.createGain();g.gain.value=a;o.connect(g).connect(env);o.start(t0);o.stop(end+.4);return o;});
  // 망치 타격마다 '띵'하고 빠르게 줄어듦 — 이어지면 '따르르릉'. 끝에서 종이 잠깐 울리다 멈춤
  const per=1/22;env.gain.setValueAtTime(0,t0);for(let s=t0;s<end;s+=per){const k=.85+Math.random()*.15;env.gain.setValueAtTime(k,s);env.gain.exponentialRampToValueAtTime(.28*k,s+per*.92);}
  env.gain.setValueAtTime(.8,end);env.gain.exponentialRampToValueAtTime(.001,end+.38);
  F.kx={pos};}
function klaxTick(F){if(!F.kx||!ac)return;const d=Math.hypot(camera.position.x-ACX,camera.position.z-ACZ);const [lx,lz]=toAL(camera.position.x,camera.position.z),inA=Math.abs(lx)<60&&lz>-13.6&&lz<14;
  F.kx.pos.gain.setTargetAtTime(inA?.32:Math.min(.3,26/(d+50)),ac.currentTime,.1);}
// 공통: 출격 준비 진행(일반 편대 'prep' · 비상대기 'scr')
function prepTick(F,dt){const t=F.t,A=F.alert;
  if(A){if(F.klax>0){F.klax-=dt;klaxTick(F);}if(F.step===0){F.step=2;F.doorAt=1.5;}}
  else{if(F.step===0){F.step=1;F.doorAt=1.2;spawnPrepCrew(F);prepConvoy(F);}
    if(F.step===1&&t>30&&(!F.armN||t>150)){F.step=2;armDone(F);spawnPilots(F);}}   // 무장 차량이 탄약고에서 도착해야 장착 완료
  if(F.doorAt&&t>=F.doorAt){F.doorAt=0;F.jets.forEach(J=>spOpen(J.home));if(A)radio('알러트 정비',`${F.cs} 엄체호 문 개방!`);}
  if(F.step>=2){F.jets.forEach((J,k)=>{if(J.pilotIn&&J.engT==null&&F.t>J.inT+(A?3:6)+k*(A?2.5:4)){J.engT=F.t;ladder(J,false);const p=J.g.position,d=Math.hypot(p.x-camera.position.x,p.z-camera.position.z);
        if(ac&&d<700){const pg=ac.createGain();pg.gain.value=0;pg.connect(master);J.eng={o:engStart(pg),pg};}const c=F.crew[k];if(c)c.mode='work';
        if(k===0)radio(`${F.cs}1`,A?'탑승 완료, JFS 시동.':'탑승 완료. JFS 시동, 엔진 시동 시작.');}
      if(J.eng&&ac){const p=J.g.position,d=Math.hypot(p.x-camera.position.x,p.z-camera.position.z);J.eng.pg.gain.setTargetAtTime(Math.min(1.1,28/(d+8)),ac.currentTime,.2);}});
    if(F.step===2&&F.jets.every(J=>J.engT!=null&&F.t>J.engT+(A?66:40))){F.step=3;F.s3=F.t;radio(`${F.cs}1`,A?'양쪽 엔진 정상. 무장 안전핀 제거, 즉시 출격 가능.':F.lc?'엔진 정상. 관성항법 정렬, 조종면 점검 중. 안전핀은 라스트 찬스에서 제거.':'엔진 정상. 관성항법 정렬, 조종면 점검 중.');F.crew.forEach(c=>{if(c)c.mode='kneel';});}
    if(F.step===3&&F.t>F.s3+(A?20:24)){F.step=4;F.ready=true;F.crew.forEach(c=>{if(c)c.mode='marshal';});
      if(F.stby){radio(`${F.cs}1`,`${F.cs} 편대 엔진 시동 완료, 격납고에서 대기. 출격 명령 기다린다.`);ordUpd=1;}
      else{radio(`${F.cs}1`,A?`관제탑, ${F.cs} 편대 스크램블, 즉시 택싱!`:`관제탑, ${F.cs}${F.bomber?'1':` 편대 ${F.jets.length}기`} 출격 준비 완료. 택싱 요청.`);if(!CTRL.manual)F.taxiAt=F.t+(A?.5:3);else F.req='taxi';}}
    if(F.step===4&&F.taxiAt&&F.t>=F.taxiAt&&!CTRL.manual){F.taxiAt=0;clrTaxi(F,true);}}}
// ---- 2026-12-08: 우회 경로 — 유도로에서 마주 보고 서로 막혀 7초 넘게 서 있으면, 비어 있는 옆쪽으로 비켜 상대 기체를 돌아서 지나간 뒤 원래 길로 돌아감
//      양쪽 다 막혀 있으면(건물 · 다른 기체) 45초 뒤 토잉카가 자동으로 와서 옆으로 밀어 줌
function detour(J){J.dtrCD=performance.now()+20000;const P=J.m.path,L=P[P.length-1][4],rJ=RAD[J.type||(J.F&&J.F.ac)]||10,o={i:0};
  const at=s=>pathAt(P,Math.max(0,Math.min(L-1e-3,s)),o);let B=null,dB=1e9;
  for(const Q of ACT){if(Q.J===J||Q.alt>3)continue;const rQ=RAD[Q.J.type||(Q.J.F&&Q.J.F.ac)]||10;for(let d=0;d<=130&&J.s+d<L;d+=4){const q=at(J.s+d);if(Math.hypot(q[0]-Q.x,q[1]-Q.z)<rJ+rQ+4){if(d<dB){dB=d;B=Q;}break;}}}
  if(!B)return;const rB=RAD[B.J.type||(B.J.F&&B.J.F.ac)]||10,off=rJ+rB+6,s1=J.s+2,s2=s1+Math.max(24,off*1.4),s3=J.s+dB+rB*2+rJ+12,s4=s3+Math.max(24,off*1.4);if(s4>L-5)return;
  const nrm=s=>{const a=at(s-3),b=at(s+3),dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return[dz/l,-dx/l];};
  const w=s=>{const sm=t=>t<=0?0:t>=1?1:t*t*(3-2*t);return s<s2?sm((s-s1)/(s2-s1)):s<=s3?1:sm((s4-s)/(s4-s3));};
  const blk=(x,z)=>extBoxes.some(b=>x>b[0]-rJ*.6&&x<b[1]+rJ*.6&&z>b[2]-rJ*.6&&z<b[3]+rJ*.6)||ACT.some(Q=>Q.J!==J&&Q.J!==B.J&&Q.alt<3&&Math.hypot(Q.x-x,Q.z-z)<rJ+(RAD[Q.J.type||(Q.J.F&&Q.J.F.ac)]||10));
  let side=0;for(const sd of[1,-1]){let ok=true;for(let s=s1;s<=s4&&ok;s+=5){const q=at(s),n=nrm(s),k=w(s)*off*sd;if(blk(q[0]+n[0]*k,q[1]+n[1]*k))ok=false;}if(ok){side=sd;break;}}
  if(!side)return;
  const pts=[];for(let s=s1;s<=s4+.01;s+=5){const i=P.findIndex(q=>q[4]>=s),a=P[Math.max(0,i-1)],b=P[Math.max(1,i)],f=Math.max(0,Math.min(1,(s-a[4])/Math.max(1e-6,b[4]-a[4]))),q=a.map((v,j)=>v+(b[j]-v)*f);q[4]=s;if(a.t!=null&&b.t!=null)q.t=a.t+(b.t-a.t)*f;
    const n=nrm(s),k=w(s)*off*side;q[0]+=n[0]*k;q[1]+=n[1]*k;q[3]=Math.min(q[3],6);pts.push(q);}
  const i0=P.findIndex(q=>q[4]>=s1),i1=P.findIndex(q=>q[4]>s4+.01);P.splice(i0,(i1<0?P.length:i1)-i0,...pts);J.m.o.i=0;
  J.dtrB=B.J;J.dtrE=s4;J.stuckT=0;ordUpd=1;radio('지상 통제',`${J.cs}, ${B.cs} 기체와 마주쳤다. ${side>0?'오른쪽':'왼쪽'}으로 비켜서 돌아가라.`);}
