// ---- 사령관 명령: 귀환
function orderRTB(F,auto){if(!F||(F.st!=='msn'&&F.st!=='dep'))return;if(F.st==='dep'&&!F.order.every(J=>J.kin))return;F.wantRTB=false;ordUpd=1;if(F.evt&&!F.evt.res){const E=F.evt;if((E.Fs||[]).some(G=>G!==F&&G.evt===E&&FLIGHTS.includes(G)&&['scr','dep','msn'].includes(G.st)))F.evt=null;else evEnd(F,false);}F.st='rtb';F.appr=false;F.req=null;F.rtbT=0;
  if(!auto)radio('합참의장(나)',`${F.name}, 임무 종료. 기지로 귀환하라.`);if(auto!=='trn')setTimeout(()=>radio(`${F.cs}1`,auto?`빙고 연료. ${F.cs} 편대 귀환한다.`:'임무 종료 확인, 귀환한다.'),auto?0:1700);
  F.order.forEach(J=>{if(J.hid){J.hid=false;J.g.visible=true;}});
  F.order.forEach((J,k)=>{J.bombs=J.bombs||null;if(k===0){J.nav='pat';J.W=rtbW(F);}else{J.nav='form';J.lead=F.order[0];J.slot=[-15*k,22*k,3*k];}});}
const arrBusy=F=>FLIGHTS.some(G=>G!==F&&((G.st==='ret'&&G.order.some(J=>!J.landed&&J.s<J.m.path.ws[J.R.iBase]))||(G.st==='rtb'&&G.appr)));
function rtbTick(F,dt){const L=F.order[0];F.rtbT+=dt;if(F.hold){if(!CTRL.manual)holdToggle(F);else{setMs(F,"⏸ 공역 대기 (홀딩) — 해제 지시 대기");return;}}setMs(F,F.appr?(F.bomber||!DAY?'직진 입항 중':'오버헤드 진입 중'):'기지로 귀환 비행 중');
  const inb=L.nav==='pat'&&L.W&&L.W.i===1,dI=inb?Math.hypot(L.K.x-L.W.p[1][0],L.K.z-L.W.p[1][1]):1e9;
  if(!F.appr&&(inb&&dI<5000||L.nav==='circ')){
    if(!CTRL.manual&&!arrBusy(F))clrApproach(F,true);
    else{if(CTRL.manual){if(F.req!=='init'){F.req='init';F.reqT=0;}F.reqT-=dt;if(F.reqT<=0){F.reqT=40;radio(`${F.cs}1`,`관제탑, ${F.cs} 편대 ${F.jets.length}기, 기지 서쪽 15km. 이니셜 진입 요청.`);}}
      else if(!F.holdCall){F.holdCall=true;radio('관제탑',`${F.cs} 편대, 선행 편대 착륙 중. 기지 서쪽 홀딩, 고도 ${F.stack=FLIGHTS.filter(G=>G.st==='rtb'&&G.L0hold).length,Math.round((1400+F.stack*450+(F.bomber?600:0))*3.281/100)*100}피트 유지.`);}
      if(L.nav!=='circ'){F.L0hold=true;L.nav='circ';L.C={x:-16000,z:RWZ2+2500,r:3200,dir:1,alt:1400+(F.stack||0)*450+(F.bomber?600:0),amp:0,ph:0,v:F.bomber?170:190};}setMs(F,'기지 서쪽 대기 선회 · 진입 허가 대기');}}
  else if(F.appr&&F.order.every(J=>J.kin)){F.nearT=inb&&dI<(F.bomber?4500:3000)?(F.nearT||0)+dt:0;if(inb&&dI<(F.bomber?2500:1100)||F.nearT>15){F.nearT=0;startRet(F);}}}
function initAlertFlights(){const fab=[[.62,1.9,-9.4],[-.62,1.9,-9.4]];if(!alertJets.length)return;
  [[0,1,'알러트','INT'],[2,3,'썬더','STK']].forEach(([a,b,cs,mis],fi)=>{const jets=[a,b].map(i=>{const g=alertJets[i];const J={g,m:{g,o:{},ab:addAB(g,fab),v:0,path:null},type:'f15e'};J.m.ab.forEach(c=>c.userData.keep=true);equip(g,'f15e');
      J.home={ai:i,dep:alertDep(i),arr:{ex:400,tail:[[388,TWZ,0,9],...alertTail(i)]},tow:{c:aw(ALERT_X[i],0),hd:ACR}};return J;});
    const F={name:fi?'썬더 편대 (ALERT 3·4, 공대지)':'알러트 편대 (ALERT 1·2, 공대공)',cs,type:'F-15K',ac:'f15e',jets,role:fi?'AG':'AA',order:jets.slice(),st:'park',t:30,closed:1,reposed:1,alert:true,mis,clr:{cross:false,toF:false,crossL:false},req:null,tmpP:[],mt:0};
    jets.forEach((J,i)=>{J.F=F;J.cs=cs+(i+1);J.k=i;J.trail=[];J.sp=J.home;});FLIGHTS.push(F);
    F.pilots=[a,b].map((i,k)=>{const lx=ALERT_X[i],sx=lx<0?-1:1,rx=sx*(2+k*1.6),start=aw(rx,-6.5-k*.6);const P=mkPerson(start[0],start[1],ACR+PI,{uni:pM.flight,gsuit:true,bare:true});
      const door=Math.abs(lx)>30?[[sx*9,-5.8],[sx*12,-5.8],[sx*33,-5.8],[sx*37,-5.8]]:[[sx*9,-5.8],[sx*12,-5.8]];
      P.runW=[[...start,0,5.2],...door.map(([x,z])=>[...aw(x,z),0,5.2]),[...aw(lx+2.6,-2),0,4.5],[...aw(lx+2.4,3.4),0,2]];P.climbW=[[...aw(lx+2.4,3.4),0,.7],[...aw(lx+1.6,3.9),1.6,.7],[...aw(lx+.6,4.6),2.6,.7]];P.home=start;return P;});
    F.crew=[a,b].map(i=>{const lx=ALERT_X[i],q=aw(lx+8.5,12);return mkPerson(q[0],q[1],ACR+PI,{uni:pM.cover,vest:pM.vest,ear:true,wands:true});});
    F.onPark=F2=>{F2.jets.forEach(J=>{J.engT=null;J.pilotIn=false;});F2.pilots.forEach((P,k)=>{const q=aw(ALERT_X[[a,b][k]]+2.4,3.4);P.g.visible=true;P.run=false;P.path=mkPath([[...q,0,1.3],...P.runW.slice(0,-1).reverse().map(w=>[w[0],w[1],0,1.3])]);P.s=0;P.speed=1.3;P.once=true;P.o={};P.onEnd=()=>{P.path=null;P.mode='idle';};});
      F2.crew.forEach(c=>{if(c)c.mode='idle';});radio(F2.cs+'1','알러트 복귀. 재무장 후 5분 대기 전환.');};
    ALERTF.push(F);
    jets.forEach(J=>{const it=AIRS.find(q=>q.g===J.g);if(it){it.J=J;it.off=()=>J.act||!J.g.visible;}});});
  // 남쪽 유도로 서쪽 끝 ↔ 알러트 유도로 연결
  // 알러트 앞마당 → 13L 시단 · 평행 유도로 서쪽 끝을 잇는 넓은 아스팔트 유도 구역 (유도선 여러 갈래)
  {const sh=new THREE.Shape([[-1470,192],[-1378,100],[-1374,140],[-1374,236],[-1404,236],[-1440,216]].map(([x,z])=>new THREE.Vector2(x,-z)));
    const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),M(0xffffff,.9,0,{map:tileTex(256,256,asphDraw,.2,.2),side:THREE.DoubleSide}));m.rotation.x=-PI/2;m.position.y=-.014;m.receiveShadow=true;scene.add(m);
    const yl2=P=>{for(let i=0;i<P.length-1;i++)line(P[i][0],P[i][1],P[i+1][0],P[i+1][1],.3,yLineM,-.007);};
    yl2([aw(0,46),[-1406,166],[-1392,194],[-1388,228]]);yl2([aw(0,46),aw(0,52),[-1384,150]]);yl2([aw(-45,46),[-1436,204],[-1402,230],[-1388,236]]);yl2([aw(45,46),[-1388,152]]);
    const L=[];for(const [x,z] of[[-1470,192],[-1450,172],[-1430,152],[-1410,132],[-1390,112],[-1440,216],[-1420,228],[-1404,236]])L.push([x,.17,z]);inst(lampGeo,bl,L);}}
const ALERTF=[],aw=(a,b)=>{const q=alertG.localToWorld(new THREE.Vector3(a,0,b));return [q.x,q.z];};
// 비상출격 택싱: 빠른 택싱 → 활주로 끝에 들어서는 대로 정지 없이 맥스 애프터버너 (13L 서쪽 끝에서 바로 진입)
const alertDep=i=>()=>{const lx=ALERT_X[i],w=[[...aw(lx,0),0,2],[...aw(lx,8),0,6],[...aw(lx,24),0,9],[...aw(lx*.4,36),0,9],[...aw(0,46),0,10],[-1406,166,0,11],[-1392,194,0,10],[-1388,228,0,9],
  [-1378,RWZ,0,9],[-1362,RWZ,0,11],[-1345,RWZ,0,13]];const C=fClimb(w,RWZ,-930,78);return {rwz:RWZ,iTo:6,w,iM:4,iH:6,iLU:10,iAir:C.iAir,iKin:C.iKin,iDoor:3};};
const alertTail=i=>{const lx=ALERT_X[i];return [[-1290,TWZ,0,12],[-1384,TWZ,0,7],[...aw(0,52),0,6],[...aw(0,46),0,6],[...aw(lx*.4,36),0,5],[...aw(lx,31),0,3],[...aw(lx,25),0,1.2]];};   // 입구 앞에 기수를 안쪽으로 두고 정지 → 토잉카가 돌려서 후진 주기
function orderScramble(F){if(!F||F.st!=='park'||CTRL.crash)return;if(F.jets.some(J=>J.svc)){toast(`${F.cs} 편대는 재급유 · 재무장 중 — 끝나야 출격 가능`);return;}
  if(F.half&&!F.allJ&&F.jets.length===4){F.allJ=F.jets;F.jets=F.jets.slice(0,2);F.order=F.jets.slice();}   // 2기만 출격: 3 · 4번기는 격납고에 그대로
  F.st='scr';F.t=0;F.ready=false;F.req=null;F.step=0;F.taxiAt=0;F.onSta=false;F.vid=false;F.mt=0;
  radio('관제탑',F.stby?`배틀 스테이션! ${F.cs}${F.jets.map((_,k)=>k+1).join('·')}, 탑승 · 엔진 시동 후 격납고에서 대기!`:`스크램블, 스크램블! ${F.cs}${F.jets.map((_,k)=>k+1).join('·')}, ${F.mis==='INT'?'방공':'타격'} 긴급 출격!`);F.klax=BELL_DUR+.4;klaxStart(F);
  F.jets.forEach((J,k)=>{J.pilotIn=false;J.engT=null;const P=F.pilots[k];P.g.visible=true;P.wait=0;P.path=mkPath(P.runW);P.s=0;P.speed=5.2;P.once=true;P.run=true;P.v=2.5;P.o={};
    P.onEnd=()=>{P.path=mkPath(P.climbW);P.s=0;P.speed=.7;P.o={};P.onEnd=()=>{P.g.visible=false;P.path=null;J.pilotIn=true;J.inT=F.t;};};});}

/* ---------- 돌발 상황: 중앙방공통제소(MCRC)가 미확인 항적을 통보 → 비행단장이 알러트 비상출격을 명령해야 함 ---------- */
const EVDEF=[
  {k:'KADIZ',t:'미확인 항적 KADIZ 접근',d:'동해 방공식별구역 북쪽, 고도 3만 피트 · 480노트로 남하 중',x:15000,z:-26000,alt:9000,vx:-25,vz:95,
    what:'미상 항적 1기, 고도 3만, 남하 중.',ids:[['육안 식별 — 러시아 정찰기 Tu-142. 방공식별구역 진입 확인, 경고 방송 실시.','Tu-142 방공식별구역 이탈, 북동쪽으로 회항. 상황 종료.'],['육안 식별 — 중국 Y-9 정찰기. 근접 감시 비행 실시.','Y-9 방공식별구역 이탈 확인. 상황 종료.']]},
  {k:'DRONE',t:'저고도 저속 미상 항적',d:'북쪽 산악 지역, 저고도 · 저속 — 소형 무인기 의심',x:-7000,z:-24000,alt:1500,vx:6,vz:28,
    what:'저고도 저속 항적, 소형 무인기 추정.',ids:[['육안 식별 — 소형 무인기. 위치 지속 추적 중.','무인기 북쪽으로 이탈, 지상 방공부대에 감시 인계. 상황 종료.'],['식별 — 기상 관측용 풍선. 위협 없음.','풍선 위치 통보 완료. 상황 종료.']]},
  {k:'NORDO',t:'교신 두절 민항기',d:'민항기 1기 관제 교신 두절 · 항로 이탈 — 상태 확인 필요',x:-18000,z:-15000,alt:10000,vx:110,vz:35,
    what:'민항기 1기, 트랜스폰더 정상, 무선 응답 없음.',ids:[['육안 확인 — 조종석 이상 없음. 날개 흔들기 신호, 비상 주파수 교신 시도.','주파수 설정 오류 확인, 관제 교신 회복. 정상 항로 복귀. 상황 종료.']]},
  {k:'SEA',t:'해상 저고도 고속 항적',d:'동해상 해면 고도, 고속으로 해안 접근 — 피아 식별 불가',x:24000,z:-9000,alt:500,vx:-60,vz:10,
    what:'해면 고도 고속 항적 1기.',ids:[['식별 — 아군 해상초계기 P-3C, 피아식별 장비 고장.','P-3C와 교신 성공, 피아식별 정상화. 상황 종료.'],['식별 — 해경 헬기, 비행계획 미제출.','해경 헬기 기지로 복귀 유도. 상황 종료.']]},
  {k:'NLL',t:'북방 전투기 군사분계선 접근',d:'서부 전선 북쪽, 전투기 2기 편대 고속 남하 — 고도 2만 피트',x:-26000,z:-30000,alt:6000,vx:40,vz:150,
    what:'편대 항적 2기, 고속 남하 중.',ids:[['육안 식별 — 북측 MiG-29 2기. 경고 통신 실시, 군사분계선 북쪽에서 선회.','MiG-29 편대 북쪽으로 회항 확인. 전방 감시 유지, 상황 종료.']]},
  {k:'HELO',t:'미상 저고도 헬기',d:'기지 북동쪽 산악 저고도, 비행계획 없는 헬기 1기',x:12000,z:-18000,alt:700,vx:-20,vz:30,
    what:'저고도 회전익 항적 1기.',ids:[['육안 식별 — 산림청 진화 헬기, 비행계획 누락.','산림청 헬기 교신 확인, 비행 승인 처리. 상황 종료.'],['식별 — 민간 촬영 헬기, 비행금지구역 접근.','헬기 비행금지구역 밖으로 유도 완료. 상황 종료.']]},
  {k:'BAL',t:'고고도 대형 풍선',d:'북서쪽 고고도 5만 피트, 바람 따라 남동진하는 대형 풍선',x:-30000,z:-22000,alt:15000,vx:30,vz:22,
    what:'고고도 저속 물체 1개.',ids:[['육안 식별 — 대형 정찰 풍선 추정, 탑재물 장착. 사진 촬영 실시.','풍선 이동 경로 합참 보고, 지속 추적 인계. 상황 종료.']]}];
const EV={cur:null,next:150+Math.random()*450,ok:0,miss:0,lastK:null,sel:[]};let ordUpd=1,ordT=0,ordLast='';
// 알러트 편대 역할: F-15K 알러트(공대공) · F-22 스톰(공대공) = 방공만, F-15K 썬더 = 지상 · 해상 타격만, F-35 번개 = 둘 다 가능
const ROLE_TXT={AA:'공대공 (방공)',AG:'공대지 (지상 · 해상 타격)',ALL:'공대공 · 공대지 겸용'};
const roleOK=(F,E)=>!E||F.role==='ALL'||(E.ag?F.role==='AG':F.role==='AA');
const alertFree=F=>F.alert&&(F.st==='park'||(F.st==='scr'&&F.stby))&&!F.jets.some(J=>J.svc);
// 시동 대기(배틀 스테이션): 공대공 알러트(알러트 F-15K · 스톰 F-22)가 문 열고 시동만 건 채 대기 — 우선 CAP 편대가 대응
const stbyF=E=>ALERTF.filter(F=>F.st==='park'&&!F.jets.some(J=>J.svc)&&F.role==='AA');
function evStandby(){const E=EV.cur;if(!E||E.res||E.ag)return;const L=stbyF(E);if(!L.length){toast('시동 대기시킬 공대공 알러트 편대가 없습니다');return;}
  radio('합참의장(나)',`${L.map(F=>F.cs).join(' · ')} 편대 시동 걸고 대기! 우선 CAP 편대가 대응한다.`);
  const cap=FLIGHTS.filter(F=>F.mis==='CAP'&&F.st==='msn');setTimeout(()=>radio('작전과장',cap.length?`CAP ${cap.map(F=>F.cs).join(' · ')} 편대가 요격에 나섭니다. 알러트는 시동 상태로 대기합니다.`:'의장님, 지금 공중에 CAP 편대가 없습니다. 필요하면 대기 중인 알러트를 바로 출격시키십시오.'),2200);
  L.forEach(F=>{F.stby=true;orderScramble(F);});ordUpd=1;}
function stbyGo(F){F.stby=false;if(F.step>=4){if(!CTRL.manual)F.taxiAt=F.t+.5;else F.req='taxi';radio(`${F.cs}1`,`관제탑, ${F.cs} 편대 대기 해제, 즉시 택싱!`);}}
// 상황이 끝나면 시동 대기 편대는 시동 끄고 문 닫고 알러트 대기로 복귀 · 2기만 나갔던 편대는 4기 편대로 되돌림
function stbyTick(){const E=EV.cur;for(const F of ALERTF){if(F.stby&&F.st==='scr'&&(!E||E.res)){F.stby=false;radio('관제탑',`${F.cs} 편대, 상황 종료. 엔진 끄고 알러트 대기로 복귀하라.`);cancelSortie(F,true);setTimeout(()=>radio(`${F.cs}1`,'엔진 정지, 격납고 문 닫는다. 알러트 대기 복귀.'),1800);}
    if(F.allJ&&F.st==='park'){F.jets=F.allJ;F.order=F.allJ.slice();F.allJ=null;}}}
const evAlertF=E=>ALERTF.find(F=>alertFree(F)&&roleOK(F,E));
/* 공대지 돌발상황: 합참이 적 함대 출현 · 도발 징후를 통보 → 공대지 알러트(썬더 F-15K · 번개 F-35)를 비상출격시켜 선제타격 */
const EVSTK=[
  {k:'FLEET',t:'동해 적 함대 출현',d:'동해 NLL 북방, 적 유도탄 고속정 · 호위함 4척이 남하 중 — 함대지 미사일 발사 준비 징후',x:36000,z:-30000,vx:-3,vz:7,nm:'동해 적 함정 편대',
    ok:'표적 명중! 적 호위함 대파, 유도탄 고속정 2척 격침 — 잔여 함정 북쪽으로 퇴각.',fail:'적 함대 NLL 남쪽으로 진입 — 해군에 대응 인계. 타격 기회 상실.'},
  {k:'TEL',t:'적 탄도미사일 발사 징후 포착',d:'평안북도 산악지대, 이동식 발사대(TEL) 3대가 갱도 밖으로 기동 · 연료 주입 중 — 선제타격 승인',x:-15000,z:-44000,vx:0,vz:0,nm:'적 이동식 발사대 (TEL)',
    ok:'표적 명중! 이동식 발사대 3대 파괴, 2차 폭발 확인 — 발사 저지 성공.',fail:'적 미사일 발사대 갱도로 복귀 — 선제타격 실패. 합참 보고 바람.'},
  {k:'ARTY',t:'적 해안포 진지 포문 개방',d:'서해 NLL 인근 해안포 진지 포문 개방 · 사격 준비 징후 — 도발 전 선제타격 승인',x:-32000,z:-24000,vx:0,vz:0,nm:'적 해안포 진지',
    ok:'표적 명중! 해안포 갱도 입구 붕괴, 포 4문 파괴 — 도발 징후 소멸.',fail:'해안포 진지 포문 폐쇄 — 타격 기회 상실. 감시 지속.'},
  {k:'SUB',t:'적 잠수함 출항 징후',d:'동해안 적 잠수함 기지, 잠수함 2척 출항 준비 · 어뢰 적재 — 부두 선제타격 승인',x:30000,z:-42000,vx:0,vz:0,nm:'동해안 적 잠수함 기지 부두',
    ok:'표적 명중! 잠수함 부두 · 어뢰 창고 파괴 — 잠수함 출항 저지.',fail:'적 잠수함 출항 — 해군 대잠 전력에 인계. 타격 실패.'},
  {k:'CMDP',t:'적 도발 징후 — 전방 지휘소 병력 집결',d:'휴전선 북방 적 전방 지휘소에 병력 · 장비 대규모 집결, 도발 임박 — 선제타격 승인',x:-6000,z:-34000,vx:0,vz:0,nm:'적 전방 지휘소',
    ok:'표적 명중! 적 전방 지휘소 파괴, 통신 두절 확인 — 도발 징후 소멸.',fail:'적 병력 분산 — 선제타격 기회 상실. 경계 태세 유지.'}];
function evStart(force){const ag=(force===true||Math.random()<.4)&&evAlertF({ag:1}),C=ag?EVSTK.filter(d=>d.k!==EV.lastK):EVDEF.filter(d=>d.k!==EV.lastK),D=C[Math.random()*C.length|0],R=a=>1-a+Math.random()*a*2;
  const E=ag?Object.assign({},D,{ag:1,st:'wait',left:180+Math.random()*90,alt:0,id:['',''],what:D.d,Fs:[]}):Object.assign({},D,{st:'wait',left:110+Math.random()*100,id:D.ids[Math.random()*D.ids.length|0],Fs:[]});EV.lastK=D.k;EV.sel=[];
  E.x+=(Math.random()-.5)*(ag?8000:14000);E.z+=(Math.random()-.5)*(ag?6000:9000);if(!ag){E.alt*=R(.3);E.vx*=R(.35);E.vz*=R(.35);}EV.cur=E;ordUpd=1;
  const av=()=>ALERTF.filter(F=>alertFree(F)&&roleOK(F,E)).map(F=>`${F.cs}(${F.type})`).join(' · ');
  if(ag){radio('합동참모본부',`제11전투비행단, 여기는 합참. ${E.t}! ${E.d}.`);setTimeout(()=>radio('작전과장',`의장님, 공대지 알러트 편대를 골라 출격시켜 주십시오. 출격 가능: ${av()}`),2600);}
  else{radio('MCRC',`제11전투비행단, 여기는 중앙방공통제소. ${E.t}! ${E.d}.`);setTimeout(()=>radio('작전과장',`의장님, 출격시킬 알러트 편대를 지정해 주십시오. 대기 중: ${av()}`),2600);}
  toast(`🚨 돌발상황: ${E.t} — 오른쪽 목록에서 알러트 편대를 터치해 고른 뒤 ‘출격’`);for(let i=0;i<4;i++)setTimeout(()=>tone(990,990,.18,'square',.09),i*380);}
function evTick(dt){if(!st.started||CTRL.crash)return;stbyTick();const E=EV.cur;
  if(!E){if(BRX.m!=='air')return;EV.next-=(CTRL.manual?1.15:1)*dt;if(EV.next<=0){EV.next=Math.random()<.2?90+Math.random()*120:260+Math.random()*720;if(evAlertF())evStart();else EV.next=60;}return;}
  EV.sel=EV.sel.filter(F=>alertFree(F)&&roleOK(F,E));
  if(E.st==='wait'&&!E.hostile){E.x+=E.vx*dt;E.z+=E.vz*dt;E.left-=dt;if(E.left<=0){EV.miss++;EV.cur=null;EV.sel=[];ordUpd=1;
    if(E.ag){radio('합동참모본부',`${E.t} — ${E.fail}`);toast('⚠ 선제타격 실패 — 출격이 늦었습니다');}else{radio('MCRC',`${E.t} — 요격기 미출격, 항적 감시 실패. 합참 상황 보고 바람.`);toast('⚠ 돌발상황 대응 실패');}}}}
// 비상출격: 오른쪽 목록에서 알러트 편대를 터치해 여러 개 고른 뒤 ‘출격’ → 고른 편대가 한꺼번에 스크램블 (예: 적기 4기 → F-22 2기 + F-15K 2기)
function evToggle(F){const E=EV.cur;if(!E||E.st!=='wait'||!F)return;if(!alertFree(F)){toast(`${F.cs} 편대는 지금 출격할 수 없습니다`);return;}
  if(!roleOK(F,E)){toast(`${F.cs} 편대는 ${ROLE_TXT[F.role]} 편대 — ${E.ag?'지상 · 해상 타격':'공중 요격'} 임무에는 못 나갑니다`);return;}
  const i=EV.sel.indexOf(F);if(i>=0)EV.sel.splice(i,1);else EV.sel.push(F);ordUpd=1;}
function evGo(){const E=EV.cur;if(!E||E.st!=='wait')return;const L=EV.sel.filter(F=>alertFree(F)&&roleOK(F,E));
  if(!L.length){toast(evAlertF(E)?'먼저 출격시킬 알러트 편대를 터치해 고르세요 (여러 편대 동시 선택 가능)':'출격 가능한 알러트 편대가 없습니다');return;}evLaunch(E,L);}
function evLaunch(E,L){E.st='go';E.Fs=(E.Fs||[]).concat(L);E.F=E.Fs[0];EV.sel=[];ordUpd=1;
  radio('합참의장(나)',`${L.map(F=>F.cs).join(' · ')} 편대 비상출격! ${E.t}, ${E.ag?'표적을 타격하라':E.hostile?'적기를 요격하라':'요격 · 식별하라'}.`);
  L.forEach(F=>{const k=E.Fs.indexOf(F);F.evt=E;F.evK=k;if(!F.mis0)F.mis0=F.mis;
    if(E.ag){F.mis='STRIKE';F.tgt={x:E.x+k*2200,z:E.z+k*1500,nm:E.nm};}else F.mis='INT';
    if(F.ac==='f35')(F.allJ||F.jets).forEach(J=>setLoadout(J.g,'f35',E.ag?'AG':'AA'));if(F.st==='scr'&&F.stby)stbyGo(F);else orderScramble(F);});}
function evScramble(F){const E=EV.cur;if(!E||E.res)return;if(!F){toast('오른쪽 목록에서 출격시킬 알러트 편대를 터치해 고른 뒤 ‘출격’을 누르세요');return;}
  if(!alertFree(F)){toast(`${F.cs} 편대는 지금 출격할 수 없습니다`);return;}if(!roleOK(F,E)){toast(`${F.cs} 편대는 ${ROLE_TXT[F.role]} 편대 — 이 상황에는 못 나갑니다`);return;}evLaunch(E,[F]);}
function evEnd(F,ok){const E=F.evt;if(!E||E.res)return;E.res=true;if(EV.cur===E)EV.cur=null;ordUpd=1;const Fs=(E.Fs&&E.Fs.length?E.Fs:[F]).filter(G=>FLIGHTS.includes(G)&&G.evt===E);
  if(ok){EV.ok++;Fs.forEach(G=>{G.wantRTB=true;if(G.mis==='INT')G.vid=2;});
    if(E.ag){radio(`${F.cs}1`,E.ok);for(let i=0;i<6;i++)setTimeout(()=>airBoom(E.x+(Math.random()-.5)*600,30+Math.random()*90,E.z+(Math.random()-.5)*600,2.2),800+i*700);setTimeout(()=>radio('합동참모본부',`선제타격 성공 — ${E.t} 상황 종료. 비행단의 신속한 대응에 감사.`),3500);}
    else setTimeout(()=>radio('MCRC','상황 종료 확인. 비행단의 신속한 대응에 감사.'),2500);
    setTimeout(()=>radio('작전과장',`의장님, ${Fs.map(G=>G.cs).join(' · ')} 편대 귀환 명령을 내려 주십시오.`),6000);}
  else radio(E.ag?'합동참모본부':'MCRC',E.ag?`타격 편대 이탈 — ${E.fail}`:'요격기 이탈 — 지상 레이더로 감시 인계.');}
// 명령 대기 목록 (오른쪽 위): 클릭하거나 G로 첫 번째 명령 실행
function ordList(){const L=[],E=EV.cur;warOrders(L);
  if(E&&E.st==='wait'){const n=EV.sel.length;L.push({red:1,a:'evgo',h:`${E.ag?'💥':'🚨'} <b>${E.t}</b><small>${E.d}<br>${evAlertF(E)?`${E.ag?'공대지':'공대공'} 알러트 편대를 터치해 고른 뒤(여러 편대 가능) ‘출격’`:'출격 가능한 알러트 없음'} · 남은 시간 ${Math.max(0,Math.ceil(E.left))}초</small>`});
    ALERTF.forEach(F=>{const sb=F.st==='scr'&&F.stby;if(F.st!=='park'&&!sb)return;const ok=alertFree(F)&&roleOK(F,E),on=EV.sel.includes(F),n=F.half&&F.jets.length===4?2:F.jets.length;
      L.push({red:0,sel:on,dim:!ok,a:'evtog',f:FLIGHTS.indexOf(F),h:`${on?'☑':'☐'} <b>${F.cs} 편대</b> · ${F.type} ${n}기${sb?' · 🔥 시동 대기 중':''}<small>${ROLE_TXT[F.role]}${!ok?(F.jets.some(J=>J.svc)?' — 재무장 중':' — 이 상황엔 출격 불가'):on?' — 선택됨':' — 터치해 선택'}</small>`});
      if(F.st==='park'&&(F.jets.length===4||F.allJ))L.push({red:0,fn:()=>{F.half=!F.half;toast(`${F.cs} 편대 비상출격 대수: ${F.half?'2기 (1·2번기)':'4기 전부'}`);},h:`　↳ ✈ <b>${F.cs} 출격 대수: ${F.half?'2기만':'4기 전부'}</b><small>터치해 ${F.half?'4기 전부로':'2기만으로'} 바꾸기</small>`});});
    if(!E.ag&&stbyF(E).length)L.push({red:0,fn:evStandby,h:`🔥 <b>공대공 알러트 시동만 걸고 대기 · 우선 CAP 대응</b><small>${stbyF(E).map(F=>`${F.cs}(${F.type})`).join(' · ')} 문 열고 엔진 시동 후 대기 — 상황 끝나면 자동으로 시동 끄고 문 닫음</small>`});
    L.push({red:n?1:0,dim:!n,a:'evgo',h:`🚀 <b>${n?`선택한 ${n}개 편대 비상출격`:'비상출격 (편대를 먼저 고르세요)'}</b><small>${n?EV.sel.map(F=>`${F.cs}(${F.type} ${F.jets.length}기)`).join(' + '):'위에서 알러트 편대를 터치'}</small>`});}
  if((E&&E.st==='wait')||ALERTF.some(A=>A.st==='scr'||(A.st==='dep'&&A.order.some(J=>!J.air&&!J.kin))))FLIGHTS.forEach((F,i)=>{if(F.alert||!canStopF(F))return;
    L.push({red:F.tStop?0:1,a:'tstop',f:i,h:F.tStop?`▶ <b>${F.cs} 편대 택싱 재개</b><small>정지 중 — 알러트가 다 이륙하면 자동으로 재개</small>`:`⏸ <b>${F.cs} 편대 택싱 정지</b><small>${F.type} ${F.jets.length}기 지상 이동 중 — 세워서 알러트에 길을 내줌</small>`});});
  FLIGHTS.forEach((F,i)=>{if(lcWait(F))L.push({a:'lcgo',f:i,h:`🛫 <b>${F.cs} 편대 활주로 진입 허가</b><small>라스트 찬스 점검 완료 · 활주로 ${RWN(F.order[0].rwz)} 진입 대기</small>`});
    if(F.st==='ret'){const J=F.order.find(J=>!J.landed&&J.R&&!J.landClr&&J.s>=J.m.path.ws[J.R.iBase]);if(J&&CTRL.manual)L.push({a:'land',f:i,h:`🛬 <b>${J.cs} 착륙 허가</b><small>활주로 ${RWN(J.rwz)} 최종접근 · 허가 대기 (안 주면 복행)</small>`});}
    F.order.forEach(J=>{if(J.stuckT>15&&!J.tow)L.push({red:1,a:'tow',f:i,J,h:`🚜 <b>${J.cs} 토잉카 호출</b><small>유도로에서 다른 기체와 마주쳐 멈춤 — 옆으로 밀어내 길을 터 줌</small>`});});
    if(F.st==='rtb'&&F.req==='init'&&CTRL.manual)L.push({a:'app',f:i,h:`↘ <b>${F.cs} 편대 ${F.bomber||!DAY?'직진 입항':'오버헤드'} 승인</b><small>기지 서쪽 이니셜 진입 요청</small>`});
    if((F.st==='prep'||F.st==='scr')&&F.req==='taxi'&&CTRL.manual)L.push({a:'taxi',f:i,h:`🚦 <b>${F.cs} 편대 택싱 승인</b><small>출격 준비 완료 · 택싱 요청</small>`});
    if(F.st==='dep'&&F.holdGo&&!F.goCmd&&F.order[0].waitG==='go')L.push({a:'go',f:i,h:`🛫 <b>${F.cs} 편대 출격 명령</b><small>${F.type} ${F.jets.length}기 · ${MIS[F.mis].s} · 활주로 ${RWN(F.order[0].rwz)} 정렬 완료</small>`});
    else if(F.st==='msn'&&F.wantRTB)L.push({a:'rtb',f:i,h:`↩ <b>${F.cs} 편대 귀환 명령</b><small>${F.ms||MIS[F.mis].s}</small>`});});
  // 알러트 출격 취소: 이륙 전이면(조종사 달려가는 중 · 시동 · 택싱) 언제든 — CAP 편대가 먼저 해결했을 때 등. G키로 실수로 눌리지 않게 목록 맨 끝
  ALERTF.forEach(F=>{if(F.st!=='park'&&canCancel(F))L.push({a:'cxl',f:FLIGHTS.indexOf(F),h:`✖ <b>${F.cs} 편대 비상출격 취소</b><small>${F.type} ${F.jets.length}기 · 이륙 전 — 누르면 알러트 격납고로 복귀</small>`});});
  return L;}
function scrF(F){const E=EV.cur;if(E&&!E.res&&F&&F.alert)evScramble(F);else orderScramble(F);}
function ordDo(o){if(!o)return;if(o.fn){o.fn();ordUpd=1;tone(900,900,.04,'square',.03);return;}const F=FLIGHTS[o.f];if(o.a==='evscr')evScramble(F);else if(o.a==='evtog')evToggle(F);else if(o.a==='evgo')evGo();else if(o.a==='tstop')taxiStop(F);else if(o.a==='evsel')evScramble();else if(o.a==='go')orderGo(F);else if(o.a==='rtb')orderRTB(F);else if(o.a==='lcgo')lcGo(F);else if(o.a==='land')clrLand(F);else if(o.a==='app')clrApproach(F);else if(o.a==='taxi')clrTaxi(F);else if(o.a==='tow')towCall(o.J);else if(o.a==='cxl')cancelSortie(F);ordUpd=1;tone(900,900,.04,'square',.03);}
function ordTick(now){if(!ordUpd&&now-ordT<500)return;ordUpd=0;ordT=now;const L=ordList(),h=L.map((o,i)=>`<div class="od${o.red?' red':''}${o.sel?' sel':''}${o.dim?' dim':''}" data-i="${i}">${i===0&&o.a!=='cxl'?'<span class="k">G</span>':''}${o.h}</div>`).join('');if(h!==ordLast){ordLast=h;$('orders').innerHTML=h;}}
$('orders').addEventListener('click',e=>{const d=e.target.closest('.od');if(d)ordDo(ordList()[+d.dataset.i]);});
// 사령관실로 이동 · 자동 시작
function goOffice(msg){if(boarded)unboard();if(towerMode)setTower(false);if(mapOpen)openMap(false);pos.set(HQ.x-11.3,1.7,HQ.z+.4);yaw=-PI/2;pitch=-.22;crouch=false;if(msg)toast(msg);}
function autoStart(){st.mi=MISSIONS.length-1;resetLoad();jcEnter();st.started=true;renderMission();renderLoad();
  const cr=document.querySelector('#menu p.small');if(cr)$('pause').querySelector('.card').appendChild(cr);
  st.playing=true;$('menu').hidden=$('pause').hidden=$('done').hidden=true;$('hud').hidden=false;$('touch').hidden=!TOUCH;$('topbar').hidden=false;
  TOD=7;setTimeout(()=>radioJ('부관','의장님, 북한의 기습 도발로 전쟁 상황입니다. 데프콘 2 발령! 위쪽 버튼으로 육군 · 해군 · 공군 기지에 가시면 각 군의 상황을 직접 지휘하실 수 있습니다.'),1500);
  setTimeout(()=>toast(TOUCH?'합동참모본부 지하 작전지휘실 — 위쪽 육군 · 해군 · 공군 버튼으로 각 군 기지로 이동':'화면을 클릭하면 둘러봅니다 · 위쪽 버튼 또는 1 · 2 · 3으로 육군 · 해군 · 공군 기지로 이동 · K 전군 현황'),600);setTimeout(()=>{brApply('jcs');jcShow(true);},900);}
addEventListener('pointerdown',()=>initAudio(),{capture:true});addEventListener('keydown',()=>initAudio(),{capture:true});
/* ================= 전시 상황 (데프콘 2) — 미사일 공습 · 방공포대 요격 · 북한 전투기 침투 · 합참 작전 하달 =================
   · 미사일 공습: MCRC 탐지 → 공습경보 사이렌 → 패트리어트 포대 교전(승인하면 멀리서부터 교전) → 요격 / 기지 피탄
   · 적기 침투: 알러트 편대 비상출격 + CAP 비행 중인 편대가 함께 요격 → AIM-120/AIM-9 발사 → 격추
   · 작전 하달: 합참이 작전을 무작위로 내림 → 비행단장 승인 → 필요한 폭격기 · 호위기 · 급유기 · 수송기를 직접 편성해 출격 */
const WAR={on:true,t:0,raidT:150+Math.random()*60,airT:330+Math.random()*90,opT:40,kill:0,icp:0,icpN:0,hit:0,opOk:0,opFail:0,mMul:1,aMul:1,siren:null,raid:null,op:null,lastOp:null,ammo:32,shake:0};
const SAMP=[[1148,-58,PI],[1178,-20,PI],[1208,-58,PI],[1148,-20,PI],[1178,-58,PI],[1208,-20,PI]];   // 패트리어트 발사대 8기 (기지 동쪽 포대) — 서쪽 줄 · 동쪽 줄을 번갈아 사용
