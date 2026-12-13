/* ---------- 관제탑 화면: 레이더 스코프 · 운항 스트립 ---------- */
let towerMode=false,ZOOM=1,towerSave=null;
function setZoom(z){ZOOM=Math.max(1,Math.min(15,z));const zi=$('zoomInd');zi.textContent=`확대 ×${ZOOM.toFixed(1)}`;zi.style.opacity=ZOOM>1.02?1:0;clearTimeout(zi._t);zi._t=setTimeout(()=>zi.style.opacity=0,1400);$('atcZoom').textContent=`×${ZOOM.toFixed(1)}`;}
function setTower(on){if(on===towerMode)return;towerMode=on;document.body.classList.toggle('tower',on);
  if(on){towerSave={x:pos.x,z:pos.z,yaw,pitch,fb:fallback};fallback=true;if(document.pointerLockElement)document.exitPointerLock();yaw=PI;pitch=-.05;if(window.towerCab)towerCab.visible=false;$('atc').hidden=false;
    radio('관제탑','관제석 착석. 레이더 · 육안 감시 시작.');}
  else{const S=towerSave;if(S){pos.x=S.x;pos.z=S.z;yaw=S.yaw;pitch=S.pitch;fallback=S.fb;}if(window.towerCab)towerCab.visible=true;$('atc').hidden=true;setZoom(1);
    if(CTRL.manual){CTRL.manual=false;radio('관제탑','근무 교대 — 자동 관제로 전환.');}if(!TOUCH&&st.playing)lock();}
  tbKey='';}
const RADAR={range:12000,last:0,cx:0,cz:380,lastHTML:'',strip:0};
function drawRadar(now,cv=$('radar'),rng=RADAR.range){const c=cv.getContext('2d'),W=cv.width,R=W/2-3,sc=R/rng,P=(x,z)=>[W/2+(x-RADAR.cx)*sc,W/2+(z-RADAR.cz)*sc];
  c.clearRect(0,0,W,W);c.save();c.beginPath();c.arc(W/2,W/2,R,0,PI*2);c.clip();
  const bg=c.createRadialGradient(W/2,W/2,0,W/2,W/2,R);bg.addColorStop(0,'#06301c');bg.addColorStop(1,'#020f08');c.fillStyle=bg;c.fillRect(0,0,W,W);
  c.strokeStyle='rgba(90,255,150,.16)';c.lineWidth=1;c.font='9px sans-serif';c.fillStyle='rgba(120,255,170,.45)';const st=rng/4;
  for(let r=st;r<=rng+1;r+=st){c.beginPath();c.arc(W/2,W/2,r*sc,0,PI*2);c.stroke();c.fillText(`${(r/1000).toFixed(r<4000?1:0)}km`,W/2+3,W/2-r*sc+10);}
  c.beginPath();c.moveTo(W/2,0);c.lineTo(W/2,W);c.moveTo(0,W/2);c.lineTo(W,W/2);c.stroke();
  c.setLineDash([3,6]);c.strokeStyle='rgba(120,255,170,.28)';for(const z of[RWZ,RWZ2]){const a=P(-RWL/2-9000,z),b=P(-RWL/2,z);c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();}c.setLineDash([]);
  c.strokeStyle='rgba(120,200,160,.35)';c.lineWidth=Math.max(1,12*sc);for(const z of[TWZ,NTWZ]){const a=P(-1350,z),b=P(1350,z);c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();}
  c.strokeStyle='rgba(210,255,225,.8)';c.lineWidth=Math.max(2,RWW*sc);for(const z of[RWZ,RWZ2]){const a=P(-RWL/2,z),b=P(RWL/2,z);c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();}
  if(rng<=5000){c.fillStyle='rgba(210,255,225,.8)';c.font='bold 10px sans-serif';const a=P(-RWL/2-40,RWZ),b=P(-RWL/2-40,RWZ2);c.fillText('13L',a[0]-22,a[1]+4);c.fillText('13R',b[0]-22,b[1]+4);}
  {const t=P(TWR.x,TWR.z);c.fillStyle='#ffd34a';c.fillRect(t[0]-2,t[1]-2,4,4);const al=P(ACX,ACZ);c.fillStyle='#ff6a5a';c.fillRect(al[0]-2,al[1]-2,4,4);}
  const ang=(now/2600)%1*PI*2-PI/2;for(let i=0;i<26;i++){const a2=ang-i*.025;c.strokeStyle=`rgba(80,255,140,${.32*(1-i/26)})`;c.lineWidth=2;c.beginPath();c.moveTo(W/2,W/2);c.lineTo(W/2+Math.cos(a2)*R,W/2+Math.sin(a2)*R);c.stroke();}
  c.font='bold 10px sans-serif';
  for(const a of ACT){const [px,py]=P(a.x,a.z),air=a.alt>3,col=a.w?(Math.floor(now/300)%2?'#ff4a3a':'#ffb0a0'):air?'#86ff9e':'#5fd3ff';
    (a.J.trail||[]).forEach((q,i)=>{const [tx,ty]=P(q[0],q[1]);c.fillStyle=`rgba(140,255,170,${.12+i*.05})`;c.fillRect(tx-1,ty-1,2,2);});
    c.fillStyle=col;c.strokeStyle=col;c.lineWidth=1.4;if(air){c.beginPath();c.moveTo(px,py-4);c.lineTo(px+4,py);c.lineTo(px,py+4);c.lineTo(px-4,py);c.closePath();c.stroke();}else c.fillRect(px-2.5,py-2.5,5,5);
    if(rng>5000&&!air)continue;
    c.beginPath();c.moveTo(px+4,py-4);c.lineTo(px+12,py-12);c.stroke();c.fillText(a.cs,px+13,py-16);c.font='9px sans-serif';
    c.fillText(`${String(Math.max(0,Math.round(a.alt*3.281/100))).padStart(3,'0')} ${Math.round(a.v*1.944)}kt`,px+13,py-6);c.font='bold 10px sans-serif';}
  if(EV.cur){const E=EV.cur;let [ex,ey]=P(E.x,E.z);const ddx=ex-W/2,ddy=ey-W/2,dd=Math.hypot(ddx,ddy);if(dd>R-10){ex=W/2+ddx/dd*(R-10);ey=W/2+ddy/dd*(R-10);}
    const col=Math.floor(now/400)%2?'#ff4a3a':'#ffd0c0';c.strokeStyle=c.fillStyle=col;c.lineWidth=2;c.strokeRect(ex-5,ey-5,10,10);c.font='bold 10px sans-serif';c.fillText(dd>R-10?'미상 ▶':'미상 ?',ex+8,ey-6);}
  warRadar(c,P,W,R,now);
  if(CTRL.crash){c.fillStyle='#ff3a2a';c.font='bold 13px sans-serif';c.fillText('✖ 사고',W/2-24,W/2+40);}
  c.restore();c.strokeStyle='#2a5a40';c.lineWidth=2;c.beginPath();c.arc(W/2,W/2,R,0,PI*2);c.stroke();c.fillStyle='#8fdcaa';c.font='bold 11px sans-serif';c.fillText('N',W/2-4,13);}
function fBtn(i,a,label,cls=''){return `<button data-f="${i}" data-a="${a}" class="${cls}">${label}</button>`;}
function jetPhase(J,F){if(F.tStop&&canStopJ(J))return '⏸ 정지 지시 (알러트 우선)';if(F.st==='dep'){if(J.kin)return '임무 공역으로';if(J.air)return '상승';if(J.s>J.sLU+8)return '이륙 활주';
    if(J.waitG==='go')return `${RWN(J.rwz)} 정렬 · 이륙 명령 대기`;if(J.s>J.sTo+3)return `${RWN(J.rwz)} 진입 · 정렬`;
    if(J.waitG==='to'||(J.s>=J.sTo-6&&J.v<1))return `${RWN(J.rwz)} 정지선`;
    if(J.waitG==='cross')return `${RWN(J.rwx)} 정지선 (횡단 대기)`;if(J.sX>=0&&J.s>J.sX&&J.s<J.sX+130)return `${RWN(J.rwx)} 횡단`;
    if(J.sLC>=0&&J.lcDone&&!F.lcGo&&J.s<J.sLC+2)return '라스트 찬스 · 진입 허가 대기';
    if(J.sLC>=0&&!J.lcDone&&J.s>=J.sLC-40)return J.lcPh?'라스트 찬스 점검 중':'라스트 찬스 구역';if(J.waitG==='yield')return '양보 대기';if(J.waitG==='seq')return '앞 번호 기체 대기';return F.t<J.t0?'시동 대기':'택싱';}
  if(F.st==='ret'){if(J.done)return '주기';if(J.landed&&J.sLC>=0&&!J.lcDone&&J.s>=J.sLC-40)return J.lcPh?'라스트 찬스 귀환 점검 중':'라스트 찬스 구역';if(J.landed&&J.waitG==='lcA'&&J.lcDone)return '귀환 점검 완료 · 편대 전 기 대기';if(J.landed)return J.waitG==='crossB'?'13R · 13L 정지선':J.waitG==='crossL'?'13L 정지선':J.waitG==='crossR'?'13R 정지선':J.waitG==='yield'?'양보 대기':'착륙 · 택싱';const P=J.m.path,R=J.R;if(J.s<P.ws[R.iB])return '이니셜';if(J.s<P.ws[R.iBase])return '다운윈드';
    return (J.s<P.ws[R.iF]?'베이스':'최종접근')+` ${RWN(J.rwz)}`+(J.landClr?' ✓허가':' · 허가 대기');}return '';}
const PREP_TXT=F=>F.alert?['비상벨 · 조종사 달려가는 중','조종사 탑승 · 엔진 시동','엔진 시동 · 점검','최종 점검','출격 준비 완료'][Math.min(4,F.step)]
  :[F.trans?'화물반 투입':'무장반 투입',F.trans?'화물 적재 중':F.armN>0?'무장 차량 이동 중 (탄약고 → 주기장)':'무장 장착 중','조종사 탑승 · 엔진 시동','관성항법 정렬 · 조종면 점검','출격 준비 완료'][Math.min(4,F.step)];
function atcHTML(){const man=CTRL.manual;let h='';
  FLIGHTS.forEach((F,i)=>{if(F.st==='park'&&F.alert)return;let st='',b='',req=false;
    if(F.st==='prep'||F.st==='scr'){req=F.req==='taxi';st=req?`${F.alert?'비상출격':'출격'} 준비 완료 · <b>택싱 요청</b>`:`${F.alert?'🚨 ':''}${PREP_TXT(F)}`;if(man&&req)b+=fBtn(i,'taxi',F.alert?'택싱 승인 (최우선)':'택싱 승인','go');}
    else if(F.st==='dep'){st=F.order.map(J=>`${J.cs} ${jetPhase(J,F)}`).join(' · ');req=F.order.some(J=>J.waitG);
      if(man){if(!F.clr.cross)b+=fBtn(i,'cross',`${RWN(F.order[0].rwx)} 횡단 승인`);if(!F.clr.toF)b+=fBtn(i,'to',F.holdGo?`${RWN(F.order[0].rwz)} 진입 · 정렬 허가`:`이륙 허가 (${F.cs}${F.bomber?'1':' 편대'})`,'go');}
      if(F.holdGo&&!F.goCmd&&F.order[0].waitG==='go')b+=fBtn(i,'go1','이륙 명령 (사령관)','go');}
    else if(F.st==='msn'){st=`${MIS[F.mis].s} · ${F.ms||'임무 비행 중'}`;}
    else if(F.st==='rtb'){req=F.req==='init';st=req?'귀환 · <b>이니셜 진입 요청</b>':F.ms||'귀환 비행 중';if(man&&req)b+=fBtn(i,'app',F.bomber||!DAY?'직진 입항 승인':'오버헤드 승인','go');}
    else if(F.st==='ret'){st=F.order.map(J=>`${J.cs} ${jetPhase(J,F)}`).join(' · ');const nx=F.order.find(J=>!J.landClr&&!J.landed);req=F.order.some(J=>!J.landClr&&!J.landed&&J.s>=J.m.path.ws[J.R.iBase]);
      if(man&&nx)b+=fBtn(i,'land',`착륙 허가 (${nx.cs})`,'go');for(const id of['crossL','crossR'])if(man&&F.order.some(J=>J.waitG===id)&&!F.clr[id])b+=fBtn(i,id,`${id==='crossL'?'13L':'13R'} 횡단 승인`);if(man&&F.order.some(J=>!J.landed&&J.s>=J.m.path.ws[J.R.iBase]))b+=fBtn(i,'ga','복행 지시','red');}
    else if(F.st==='park')st='주기 중';
    if(canStopF(F)||F.tStop)b+=fBtn(i,"tstop",F.tStop?"▶ 택싱 재개":"⏸ 택싱 정지",F.tStop?"go":"red");
    h+=`<div class="strip${req?' req':''}${F.alert?' alert':''}"><div><b>${F.name}</b>${F.mis&&!F.alert?` · ${MIS[F.mis].s}`:''}</div><div class="st">${st}</div>${b?`<div class="bt">${b}</div>`:''}</div>`;});
  if(!FLIGHTS.some(F=>F.st!=='park'))h+=`<div class="st" style="color:#9fb0bd;font-size:12px">운항 중인 편대가 없습니다. 작전 메뉴(K)에서 격납고를 골라 편대를 편성하고 임무를 내리세요.</div>`;
  h+=`<div class="strip alert"><div><b>비상대기 (알러트) F-15K 4기</b></div><div class="st">${scramble.on?'<b>스크램블 진행 중</b> — 활주로 13L 최우선':'5분 대기 · 1·2번기 공대공 / 3·4번기 공대지'}</div><div class="bt">${ALERTF.map(F=>fBtn(FLIGHTS.indexOf(F),'scr',`비상출격 ${F.cs}`,'red'+(F.st!=='park'?' dis':''))).join('')}</div></div>`;
  if(!man)h+=`<div class="st" style="color:#9fb0bd;font-size:12px">지금은 자동 관제 중입니다. 위의 ‘자동 관제 중’을 누르면 직접 허가를 내줄 수 있어요.</div>`;return h;}
function atcTick(now){if(!towerMode)return;if(now-RADAR.last>70){RADAR.last=now;drawRadar(now);}
  if(now-RADAR.strip>250){RADAR.strip=now;const h=atcHTML();if(h!==RADAR.lastHTML){RADAR.lastHTML=h;$('strips').innerHTML=h;}
    const w=CTRL.warn.slice(0,4).map(x=>`<div>⚠ ${x}</div>`).join('');if($('atcWarn').innerHTML!==w)$('atcWarn').innerHTML=w;
    if(CTRL.warn.length&&now-(RADAR.beep||0)>1500){RADAR.beep=now;tone(1250,1250,.12,'square',.05);}
    $('atcScore').textContent=`무사고 이착륙 ${CTRL.ops} · 사고 ${CTRL.acc}`;$('atcMode').textContent=CTRL.manual?'✋ 직접 관제 중':'🤖 자동 관제 중';$('atcMode').className=CTRL.manual?'red':'';}}
$('atc').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a,F=FLIGHTS[+b.dataset.f];
  if(a==='range'){RADAR.range=RADAR.range>10000&&RADAR.range<20000?25000:RADAR.range>20000?4000:12000;b.textContent=`레이더 ${RADAR.range/1000}km`;}
  else if(a==='mode'){CTRL.manual=!CTRL.manual;radio('관제탑',CTRL.manual?'직접 관제 시작. 모든 허가는 관제석에서 낸다.':'자동 관제로 전환.');}
  else if(a==='zin')setZoom(ZOOM*1.5);else if(a==='zout')setZoom(ZOOM/1.5);else if(a==='exit')setTower(false);
  else if(F){if(a==='scr')scrF(F);else if(a==='taxi')clrTaxi(F);else if(a==='cross')clrCross(F);else if(a==='to')clrTakeoff(F);else if(a==='app')clrApproach(F);else if(a==='land')clrLand(F);else if(a==='ga')orderGA(F);else if(a==='crossL'||a==='crossR')clrCrossX(F,a);else if(a==="go1")orderGo(F);else if(a==="tstop")taxiStop(F);}
  RADAR.strip=0;tone(900,900,.05,'square',.04);});
$('crashOk').addEventListener('click',resolveCrash);
let uiOpen=false,acT=null,cmdLast='',sitLast='',cmdT=0;
function uiMode(on){uiOpen=on;if(on){if(document.pointerLockElement)document.exitPointerLock();}else if(!TOUCH&&st.playing&&!towerMode&&!mapOpen)lock();}
function toggleCmd(){const h=$('cmd').hidden;$('cmd').hidden=!h;if(h){$('setp').hidden=true;$('bSet').classList.remove('on');$('sit').hidden=true;$('bSit').classList.remove('on');}$('acp').hidden=true;$('bOps').classList.toggle('on',h);uiMode(h);cmdLast='';cmdTick(performance.now(),true);}
/* ---------- 사령관 지휘소: 격납고 선택 → 편대 편성 → 임무 → 출격 / 귀환 명령 ---------- */
const CMD={sel:[],mis:null,rw:'L',op:{type:null,tgt:null,dest:0,pkg:[]},chg:null,rfT:[]};let FIDN=0,PKN=0;
const fstate=F=>({park:F.alert?(F.jets.some(J=>J.svc)?'⛽ 재급유 · 재무장 중 — 출격 불가':'5분 비상대기'):'주기 · 정비',prep:'출격 준비 — '+PREP_TXT(F),scr:'🚨 비상출격 — '+PREP_TXT(F),dep:F.holdGo&&!F.goCmd&&F.order[0].waitG==='go'?`🛫 활주로 ${RWN(F.order[0].rwz)} 정렬 완료 — 이륙 명령 대기`:F.order.some(J=>J.lcPh===1)?'라스트 찬스 점검 중':F.order.every(J=>J.kin)?'임무 공역으로 이동':'택싱 · 이륙',msn:F.ms||'임무 비행 중',rtb:F.ms||'귀환 비행',ret:'오버헤드 · 착륙',cxl:'✖ 출격 취소 — 주기 위치로 복귀 중',crash:'사고'}[F.st]||F.st);
const fuel=F=>F.st==='msn'||F.st==='rtb'?Math.max(8,Math.round(100-(F.mt||0)/MIS[F.mis].bingo*75)):null;
const pkgBusy=i=>CMD.op.pkg.some(p=>p.u.includes(i));
// 편대 한 줄: 상태 + 이륙 명령 · 출격 취소 · 귀환 · 임무 변경 · 공역 대기 · 관제 지시
function flightRow(F){const i=FLIGHTS.indexOf(F),air=F.st==='msn'||(F.st==='dep'&&F.order.every(J=>J.kin));let b='';
  if(F.holdGo&&F.st==='dep'&&!F.goCmd&&!air)b+=`<button class="b go${F.order[0].waitG==='go'?'':' dis'}" data-a="go1" data-f="${i}">${F.order[0].waitG==='go'?'🛫 이륙 명령':'이륙 명령 (정렬 후 가능)'}</button>`;
  if(canStopF(F)||F.tStop)b+=`<button class="b ${F.tStop?'go':'red'}" data-a="tstop" data-f="${i}">${F.tStop?'▶ 택싱 재개':'⏸ 택싱 정지'}</button>`;
  if(canCancel(F))b+=`<button class="b red" data-a="cxl" data-f="${i}">✖ 출격 취소</button>`;
  if(air){b+=`<button class="b" data-a="rtb" data-f="${i}">↩ 귀환 명령</button>`;if(chgList(F).length)b+=`<button class="b${CMD.chg===F?' on':''}" data-a="chg" data-f="${i}">🔀 임무 변경</button>`;}
  if(F.st==='rtb'&&(CTRL.manual||F.hold))b+=`<button class="b${F.hold?' on':''}" data-a="hold" data-f="${i}">${F.hold?'▶ 대기 해제 · 진입':'⏸ 공역 대기'}</button>`;
  b+=cmdATC(F,i);const fu=fuel(F);
  let h=`<div class="strip${F.alert?' alert':''}"><div><b>${F.name}</b> · ${F.type} ${F.jets.length}기 · ${MIS[F.mis].s}</div><div class="st">${fstate(F)}${fu!=null?` · 연료 ${fu}%`:''}</div>${b?`<div class="bt">${b}</div>`:''}`;
  if(CMD.chg===F&&air)h+=`<div class="st" style="color:#ffcf4a">바꿀 임무를 고르세요</div><div class="bt">${chgList(F).map(k=>`<button class="b" data-a="chgto" data-f="${i}" data-m="${k}">${MIS[k].n}</button>`).join('')}</div>`;
  return h+'</div>';}
function cmdHTML(){const sel=CMD.sel.map(i=>UNITS[i]),ty=sel[0]&&sel[0].type,D=CMD.op,T=D.type&&OPTYPE[D.type];
  let h='';   // 비상대기(알러트) · 돌발상황 출격은 오른쪽 목록에서 바로 명령 (작전 창에서는 뺌)
  if(WAR.raid)h+=`<div class="strip" style="border-color:#c0392b;background:rgba(60,12,8,.35)"><b>🚀 미사일 공습 진행 중</b> — 대응은 <b>📋 상황실 (J)</b>에서</div>`;
  h+=`<div class="st" style="color:#9fb0bd;font-size:12px">출격한 편대 · 진행 중인 작전 · 탄약 재고는 <b>📋 상황실 (J)</b>에서 관리합니다. 지금 출격 · 비행 중 ${FLIGHTS.filter(F=>!F.alert&&F.st!=='park').length}개 편대.</div>`;
  h+=`<h4>🗺 새 작전 구성</h4><div class="st">① 작전 유형</div><div class="bt">${Object.keys(OPTYPE).filter(k=>UNITS.some(U=>U.type==='kc330')||OPTYPE[k].main!=='CAPR').map(k=>`<button class="b${D.type===k?' on':''}" data-a="optype" data-t="${k}">${OPTYPE[k].ic} ${OPTYPE[k].n}</button>`).join('')}</div>`;
  if(T){let n=2;
    if(T.tgt)h+=`<div class="st">${'②③'[n++-2]} 표적</div><div class="bt">${TARGETS.map((t,i)=>`<button class="b u${D.tgt===i?' on':''}" data-a="optgt" data-i="${i}">${t.nm}<small>북쪽 ${Math.round(Math.hypot(t.x,t.z)/1000)}km${t.eff==='msl'?' · 미사일 전력':t.eff==='air'?' · 항공 전력':''}${t.max?` · 남은 전력 ${Math.round(t.hp/t.max*100)}%`:''}</small></button>`).join('')}</div>`;
    if(T.dest)h+=`<div class="st">${'②③'[n++-2]} 목적지</div><div class="bt">${TRN_DESTS.map((t,i)=>`<button class="b${(D.dest||0)===i?' on':''}" data-a="opdest" data-i="${i}">${t.name}</button>`).join('')}</div>`;
    h+=`<div class="st">${'②③④'[n-2]} 편대 구성 — 격납고 · 주기 위치를 골라(같은 기종 최대 4대 · 대형기 1대) 역할을 정하고 ‘편대 추가’</div>`;
    for(const [t,sd] of[['제1 엄체호 단지 — F-15K (01~11 · 28호)','H1'],['제2 엄체호 단지 — F-15K (12~19호)','H2'],['제3 엄체호 단지 — F-15K (20~27호, 서쪽)','H3'],['서쪽 주기장 — F/A-18E 슈퍼호넷 (미 해군)','AW'],['쌍둥이 격납고 단지 1 · 2 — F-16 (S01~S28)','HS'],['F-35 엄체호 단지 1 · 2 — F-35 (1~16호)','HF'],['F-22 랩터 반원형 격납고','AC'],['동쪽 차양 주기장 — F-35','AE'],['폭격기 대대 — B-52 · B-1B · B-2','B'],["수송기 계류장 — C-17 · C-5","T"]]){h+=`<div class="st" style="margin:6px 0 2px;color:#aebdca">${t}</div><div class="bt">`;
      UNITS.forEach((U,i)=>{if(U.grp!==sd)return;const on=CMD.sel.includes(i),busy=uBusy(U)||pkgBusy(i);h+=`<button class="b u${on?' on':''}${busy?' dis':''}" data-a="pick" data-u="${i}">${sd==='B'||sd==='T'||sd==='K'?U.no.replace('호기',''):U.no}<small>${U.F?U.J.cs+' 작전 중':U.J.svc?SVC_PH[U.J.svc.ph].replace(/^\S+ /,''):pkgBusy(i)?'편성됨':ANAME[U.type]}</small></button>`;});h+='</div>';}
    h+=`<div class="st" style="margin-top:8px">선택: <b>${sel.length?sel.map(U=>U.no).join(', ')+` — ${ANAME[ty]} ${sel.length}기`:'없음'}</b></div><div class="bt">${T.roles.map(k=>{const ok=!ty||misOK(k,ty);return `<button class="b${CMD.mis===k?' on':''}${ok?'':' dis'}" data-a="mis" data-m="${k}">${MIS[k].n}</button>`;}).join('')}</div>`;
    h+=`<div class="bt"><span class="st" style="margin-right:6px">이륙 활주로</span>${['L','R'].map(r=>`<button class="b${CMD.rw===r?' on':''}" data-a="rw" data-r="${r}">13${r}${r==='L'?' (북쪽)':' (남쪽)'}</button>`).join('')}</div>`;
    if(ty==='kc330'&&(CMD.mis==='TNK'||CMD.mis==='CAPR')){const R=CMD.rfT||(CMD.rfT=[]),cand=[...D.pkg.filter(p=>p.m!=='TNK'&&p.m!=='CAPR').map(p=>({k:'p'+p.id,t:`편성표: ${ANAME[UNITS[p.u[0]].type]} ${p.u.length}기`,s:MIS[p.m].s})),
        ...FLIGHTS.filter(F=>F.st!=='park'&&F.ac!=='kc330'&&!TRANS_T.has(F.ac)).map(F=>({k:'f'+(F.fid||(F.fid=++FIDN)),t:`${F.cs} 편대 (${F.type} ${F.jets.length}기)`,s:F.st==='msn'?(F.ms||MIS[F.mis].s):'출격 중'}))];
      h+=`<div class="st" style="margin-top:6px">⛽ 급유해 줄 편대 — 여러 편대 선택 가능 (안 고르면 연료가 줄어든 초계 편대를 알아서 급유)</div><div class="bt">${cand.length?cand.map(c=>`<button class="b u${R.includes(c.k)?' on':''}" data-a="rft" data-k="${c.k}">${c.t}<small>${c.s}</small></button>`).join(''):'<span class="st" style="color:#8a9aa6">먼저 다른 편대를 편성표에 추가하거나 출격시키세요.</span>'}</div>`;}
    if(ty&&CMD.mis&&!TRANS_T.has(ty)&&ty!=='kc330'){const k=pickLoad(ty,CMD.mis,{tgt:T.tgt&&D.tgt!=null?TARGETS[D.tgt]:null});h+=`<div class="st" style="color:#8a9aa6;font-size:12px">무장 (임무 · 표적에 맞춰 자동): ${loadName(ty,k)}${T.tgt&&D.tgt==null&&CMD.mis==='STRIKE'?' — 표적을 고르면 표적에 맞게 바뀝니다':''}</div>`;}
    const ready=sel.length&&CMD.mis&&misOK(CMD.mis,ty)&&T.roles.includes(CMD.mis);h+=`<div class="bt"><button class="b go${ready?'':' dis'}" data-a="addf">＋ 편대 추가</button>${sel.length?'<button class="b" data-a="clear">선택 해제</button>':''}</div>`;
    h+=`<div class="st" style="margin-top:6px">작전 편성표 (${D.pkg.length}개 편대)</div>`;
    D.pkg.forEach((p,j)=>{const U0=UNITS[p.u[0]];h+=`<div class="strip"><div><b>${MIS[p.m].n}</b> · ${ANAME[U0.type]} ${p.u.length}기 · 13${p.rw}${p.rfT&&p.rfT.length?` · ⛽ 급유 대상 ${p.rfT.length}개 편대`:''}</div><div class="st">${p.u.map(i=>UNITS[i].label).join(' · ')}</div><div class="bt"><button class="b" data-a="rmf" data-j="${j}">✖ 빼기</button></div></div>`;});
    const okGo=D.pkg.length&&(!T.tgt||D.tgt!=null);h+=`<div class="bt"><button class="b go${okGo?'':' dis'}" data-a="oplaunch">🚀 작전 개시</button>${D.pkg.length?'<button class="b" data-a="opclr">편성 초기화</button>':''}</div>`;
    h+=`<div class="st" style="color:#8a9aa6;font-size:12px">${T.tgt?'타격 편대가 표적에 폭탄을 모두 투하하면 성공. 호위 편대는 타격 편대에 붙어 엄호합니다. ':''}${T.dest?'수송기가 목적지에 화물을 하역하고 돌아오면 성공. ':''}각 편대는 라스트 찬스 점검 뒤 활주로에 정렬해 ‘이륙 명령’(G)을 기다립니다.</div>`;}
  h+=heliOpsHTML();   // 헬기 대대 작전 편성 (arms.js)
  return h+`<div class="st" style="color:#8a9aa6;font-size:12px;margin-top:6px">귀환한 기체는 주기 뒤 급유차 주유 → 무장 차량 재무장 → 문 닫힘까지 끝나야 다시 출격할 수 있습니다. 직접 관제 중이면 택싱 · 이착륙 허가와 공역 대기를 여기서 냅니다.</div>`;}
/* ---------- 상황실: 진행 중인 작전 · 편대 관리 · 탄약 재고 · 전황 ---------- */
function stockGrid(){return Object.keys(STOCK0).map(t=>{const r=Math.min(1,STOCK[t]/STOCK0[t]),c=r<.25?'#ff8a7a':r<.5?'#ffcf4a':'#9fe0a8';return `<div><span>${WSHORT[t]}</span><b style="color:${c}">${STOCK[t]}</b><small>발</small><i><em style="width:${Math.round(r*100)}%;background:${c}"></em></i></div>`;}).join('');}
function sitHTML(){const air=FLIGHTS.filter(F=>['dep','msn','rtb','ret'].includes(F.st)),gnd=FLIGHTS.filter(F=>F.st==='prep'||F.st==='scr'),act=WAR.ops.filter(O=>O.st==='act'),hf=HFL.filter(F=>F.ph!=='home');
  let h=`<div class="sitSum"><div><b>${act.length}</b>진행 작전</div><div><b>${air.length}</b>비행 편대</div><div><b>${air.reduce((n,F)=>n+F.jets.length,0)}</b>공중 기체</div><div><b>${gnd.length}</b>출격 준비</div><div><b>${hf.length}</b>헬기 편대</div><div><b>${typeof CAMP!=='undefined'?CAMP.day:1}</b>일차</div></div>`;
  h+=warHTML();
  h+=`<h4>📜 작전 현황 (진행 ${act.length})</h4>`;if(!WAR.ops.length)h+=`<div class="st" style="color:#8a9aa6">진행 중인 작전이 없습니다. <b>🎖 지휘 (K)</b>에서 새 작전을 구성하세요.</div>`;
  for(const O of[...WAR.ops].sort((a,b)=>(a.st==='act'?0:1)-(b.st==='act'?0:1))){h+=`<div class="strip op${O.st==='act'?'':' done'}"><div><b>작전 '${O.code}'</b> · ${OPTYPE[O.type].ic} ${O.n}</div><div class="st">${O.tgt?`표적: ${O.tgt.nm} (기지 북쪽 ${Math.round(Math.hypot(O.tgt.x,O.tgt.z)/1000)}km) · `:''}${O.dest?`목적지: ${O.dest.name} · `:''}${O.res==='ok'?'✅ 목표 달성':O.res==='fail'?'✖ 실패':'진행 중'}${O.st==='done'?' · 종료':` · 경과 ${Math.floor(O.T/60)}분`}</div></div>`;
    O.fl.filter(F=>FLIGHTS.includes(F)).forEach(F=>h+=flightRow(F));}
  const lone=FLIGHTS.filter(F=>!F.alert&&!F.op);if(lone.length){h+=`<h4>✈ 개별 편대 (${lone.length})</h4>`;lone.forEach(F=>h+=flightRow(F));}
  if(HFL.length)h+=`<h4>🚁 헬기 편대 (${hf.length})</h4>`+heliFlHTML();
  h+=`<h4>🧨 탄약고 재고 <span class="st" style="font-weight:400">수송대대 서쪽 뒤 · C-17 수송 임무로 보급</span></h4><div class="stk">${stockGrid()}</div>`;
  h+=`<h4>🗼 관제</h4><div class="st" style="color:#9fb0bd">돌발상황 대응 성공 ${EV.ok} · 실패 ${EV.miss} · 무사고 이착륙 ${CTRL.ops} · 사고 ${CTRL.acc}</div><div class="bt"><button class="b${CTRL.manual?' on':''}" data-a="atcmode">${CTRL.manual?'✋ 직접 관제 중 → 자동으로':'🤖 자동 관제 중 → 직접 관제로'}</button></div>`;
  return h+`<div class="st" style="color:#8a9aa6;font-size:12px;margin-top:6px">귀환한 기체는 급유 → 재무장 → 문 닫힘까지 끝나야 다시 출격할 수 있습니다. 직접 관제 중이면 택싱 · 이착륙 허가와 공역 대기를 여기서 냅니다.</div>`;}
function toggleSit(){const h=$('sit').hidden;$('sit').hidden=!h;if(h){$('cmd').hidden=true;$('bOps').classList.remove('on');$('setp').hidden=true;$('bSet').classList.remove('on');}$('acp').hidden=true;$('bSit').classList.toggle('on',h);uiMode(h);cmdTick(performance.now(),true);}
const panOpen=()=>!$('cmd').hidden||!$('sit').hidden||!$('arty').hidden||!$('navy').hidden||!$('jcsp').hidden;
function cmdATC(F,i){let b='';const B=(a,t,c='',x='')=>`<button class="b ${c}" data-a="${a}" data-f="${i}" ${x}>${t}</button>`,man=CTRL.manual;
  if(['msn','rtb','ret'].includes(F.st)){b+=`<span class="st" style="margin:0 4px">착륙 활주로</span>`;for(const r of['L','R',''])b+=B('lrw',r?`13${r}`:'교대',(F.lrw||'')===r?'on':'',`data-r="${r}"`);}
  if(lcWait(F))b+=B('lcgo','🛫 활주로 진입 허가','go');
  if(man){if((F.st==='prep'||F.st==='scr')&&F.req==='taxi')b+=B('taxi','택싱 승인','go');
    if(F.st==='dep'){if(!F.clr.cross)b+=B('cross',`${RWN(F.order[0].rwx)} 횡단 승인`);if(!F.clr.toF)b+=B('to',F.holdGo?`${RWN(F.order[0].rwz)} 진입 · 정렬 허가`:'이륙 허가','go');}
    if(F.st==='rtb'&&F.req==='init')b+=B('app',F.bomber||!DAY?'직진 입항 승인':'오버헤드 승인','go');
    if(F.st==='ret'){const nx=F.order.find(J=>!J.landClr&&!J.landed);if(nx)b+=B('land',`착륙 허가 (${nx.cs})`,'go');for(const id of['crossL','crossR','crossB'])if(F.order.some(J=>J.waitG===id)&&!F.clr[id])b+=B(id,`${id==='crossL'?'13L':'13R'} 횡단 승인`);}}
  if(F.st==='ret'&&F.order.some(J=>!J.landed&&J.R&&J.s>=J.m.path.ws[J.R.iBase]))b+=B('ga','복행 지시','red');
  return b;}
function cmdTick(now,force){if(!force&&now-cmdT<500)return;cmdT=now;if(force)cmdLast=sitLast='';if(!$('cmd').hidden){const h=cmdHTML();if(h!==cmdLast){cmdLast=h;$('cmdBody').innerHTML=h;}}if(!$('sit').hidden){const h=sitHTML();if(h!==sitLast){sitLast=h;$('sitBody').innerHTML=h;}}}
function cmdPick(i){const U=UNITS[i];if(!U||uBusy(U)||pkgBusy(i))return;const j=CMD.sel.indexOf(i);if(j>=0){CMD.sel.splice(j,1);return;}
  const S=CMD.sel.map(k=>UNITS[k]);if(S.length&&(S[0].type!==U.type||S[0].side!==U.side||U.side==='B'||U.side==='T'||U.side==='K'))CMD.sel=[];if(CMD.sel.length>=4)CMD.sel.shift();CMD.sel.push(i);
  const T=CMD.op.type&&OPTYPE[CMD.op.type];if(CMD.mis&&!misOK(CMD.mis,U.type))CMD.mis=null;if(!CMD.mis&&T)CMD.mis=T.roles.find(k=>misOK(k,U.type))||null;}
const cmdClick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a,F=FLIGHTS[+b.dataset.f];
  if(a==='close'){const p=b.closest('.cpan');p.hidden=true;$(p.id==='sit'?'bSit':'bOps').classList.remove('on');uiMode(panOpen());return;}
  if(a==='roe')raidROE();
  if(a==='evscr')evScramble(F);
  if(heliOpsClick(a,b)){cmdLast='';cmdTick(performance.now(),true);return;}
  if(a==='scr')scrF(F);
  else if(a==='rtb'){orderRTB(F);CMD.chg=null;}
  else if(a==='cxl')cancelSortie(F);
  else if(a==='tstop')taxiStop(F);
  else if(a==='chg')CMD.chg=CMD.chg===F?null:F;
  else if(a==='chgto'){chgMis(F,b.dataset.m);CMD.chg=null;}
  else if(a==='hold')holdToggle(F);
  else if(a==='pick')cmdPick(+b.dataset.u);
  else if(a==='mis'){const ty=CMD.sel.length&&UNITS[CMD.sel[0]].type;if(!ty||misOK(b.dataset.m,ty))CMD.mis=b.dataset.m;}
  else if(a==='optype'){const t=b.dataset.t;if(CMD.op.type!==t){CMD.op={type:t,tgt:null,dest:0,pkg:[]};CMD.sel=[];}CMD.mis=OPTYPE[t].roles[0];}
  else if(a==='optgt')CMD.op.tgt=+b.dataset.i;
  else if(a==='opdest')CMD.op.dest=+b.dataset.i;
  else if(a==='addf'){const us=CMD.sel.filter(i=>!uBusy(UNITS[i])&&!pkgBusy(i)),T=OPTYPE[CMD.op.type];if(T&&us.length&&CMD.mis&&T.roles.includes(CMD.mis)&&misOK(CMD.mis,UNITS[us[0]].type)){const tk=UNITS[us[0]].type==='kc330';CMD.op.pkg.push({id:++PKN,u:us,m:CMD.mis,rw:CMD.rw,rfT:tk?(CMD.rfT||[]).slice():null});CMD.sel=[];CMD.rfT=[];clunk();}}
  else if(a==='rft'){const R=CMD.rfT||(CMD.rfT=[]),k=b.dataset.k,j=R.indexOf(k);if(j>=0)R.splice(j,1);else R.push(k);}
  else if(a==='rmf')CMD.op.pkg.splice(+b.dataset.j,1);
  else if(a==='opclr'){CMD.op.pkg=[];CMD.sel=[];}
  else if(a==='oplaunch')opLaunch();
  else if(a==='clear')CMD.sel=[];
  else if(a==='rw')CMD.rw=b.dataset.r;
  else if(a==='go1')orderGo(F);
  else if(a==='atcmode'){CTRL.manual=!CTRL.manual;radio('관제탑',CTRL.manual?'직접 관제 시작. 허가는 의장님 지시로 낸다.':'자동 관제로 전환.');}
  else if(a==='lrw'&&F)setLandRw(F,b.dataset.r||null);
  else if(a==='lcgo')lcGo(F);
  else if(F&&a==='taxi')clrTaxi(F);else if(F&&a==='cross')clrCross(F);else if(F&&a==='to')clrTakeoff(F);else if(F&&a==='app')clrApproach(F);else if(F&&a==='land')clrLand(F);else if(F&&a==='ga')orderGA(F);else if(F&&(a==='crossL'||a==='crossR'||a==='crossB'))clrCrossX(F,a);
  tone(900,900,.04,'square',.03);cmdTick(performance.now(),true);};
$('cmd').addEventListener('click',cmdClick);$('sit').addEventListener('click',cmdClick);
function openAc(it){acT=it;$('acp').hidden=false;$('cmd').hidden=true;$('sit').hidden=true;$('bSit').classList.remove('on');$('bOps').classList.remove('on');uiMode(true);renderAc();}
function renderAc(){const it=acT;if(!it)return;const g=it.g,ty=it.type,J=it.J,F=J&&J.F,U=J&&J.U,mis=Object.values(BOMBERS).some(B=>B.g===g),free=!F||F.st==='park';
  $('acpT').textContent=`${ANAME[ty]} 기체 관리${U?` · ${U.label}`:''}${F?` · ${F.name}`:''}`;let h='';
  h+=`<div class="bt"><button class="b go${free?'':' dis'}" data-a="board">조종석 탑승</button>${(ty==='f22'||ty==='f35')&&free?`<button class="b" data-a="bay">무장창 ${g.userData.bayOpen?'닫기':'열기'}</button>`:''}</div>`;
  if(PRESET[ty]&&!mis&&free&&!(F&&F.alert)){h+=`<h4>무장 장착 (정비사 작업)</h4><div class="bt">`;for(const k in PRESET[ty])h+=`<button class="b${g.userData.load===k?' on':''}" data-a="load" data-k="${k}">${PRESET[ty][k]}</button>`;h+='</div>';}
  if(mis)h+=`<div class="st" style="margin-top:8px;color:#aebdca">이 기체는 옆의 무장 카트에서 무장을 하나씩 직접 장착할 수 있습니다.</div>`;
  if(F){h+=`<h4>편대</h4><div class="st">${fstate(F)}</div>${F.alert?`<div class="bt"><button class="b red${F.st!=='park'?' dis':''}" data-a="scr">비상출격 명령</button></div>`:''}`;}
  else if(U)h+=`<h4>사령관 지휘</h4><div class="bt"><button class="b go" data-a="cmdsel">이 기체로 편대 편성 →</button></div>`;
  $('acpBody').innerHTML=h;}
$('acp').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a,it=acT;
  if(a==='close'){$('acp').hidden=true;uiMode(false);return;}if(!it)return;const F=it.J&&it.J.F;
  if(a==='board'){if(F&&F.st!=='park')return;$('acp').hidden=true;uiMode(false);board(it);return;}
  if(a==='bay')setBay(it.g,it.type,!it.g.userData.bayOpen);
  if(a==='load'&&armSwap(it.g,it.type,b.dataset.k)){clunk();toast(`${ANAME[it.type]} · ${PRESET[it.type][b.dataset.k]}`);}
  if(a==='scr'&&F)scrF(F);
  if(a==='cmdsel'&&it.J.U){const i=UNITS.indexOf(it.J.U);if(!CMD.sel.includes(i))cmdPick(i);$('acp').hidden=true;$('cmd').hidden=false;cmdLast='';cmdTick(performance.now(),true);return;}
  renderAc();});
/* 스크램블: 문 열림 → 택싱 → 활주로 13L 이륙 → 동쪽으로 상승 이탈 → 잠시 후 복귀 */
const scramble={get on(){return ALERTF.some(F=>F.st!=='park');},t:0,jets:[]};
function startScramble(){if(ALERTF[0])orderScramble(ALERTF[0]);}
function updateScramble(){}
const alertJets=[];
