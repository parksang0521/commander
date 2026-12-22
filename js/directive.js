/* ---------- 2026-12-22: 상급 사령부 작전 명령 — COMMANDER의 중심 ----------
   나는 제7전술비행단장(소장 ★★). 모든 걸 마음대로 정하는 사람이 아니라, 작전사령부가 내린 명령을 기한 안에 조건대로 해내야 하는 사람.
   · 명령(DIRS): 종류(타격 · 정찰 · 초계 · 수송) · 표적/목적지 · 마감 · 조건(호위 필수 · 최소 기체 수 · 폭격기 금지/필수 · 야간 출격)
   · 작전 개시(opLaunch) 때 맞는 명령에 자동 연결(dirLink). 명령 없는 타격 = '무단 타격' → 신뢰도 크게 깎임
   · 결과 평가(A~F) → 작전사령관 신뢰도(0~100). 0이 되면 보직 해임(게임 오버)
   · 자원: 항공유 재고(출격마다 소모 · 매일 06시 보급 · 수송 임무로 보충) · 정비 결함(재정비 뒤 확률로 수리 대기) · 대공 위협(호위 없으면 피격 → 장기 수리)
   · 정보 불확실: 정찰한 지 하루가 지나면 적 전력은 '추정'으로만 보임
   · 돌발 명령 변경(FRAGO): 표적 변경 · 명령 취소 · 긴급 명령
   게임 시간 1시간 = 실제 75초 (TOD_RATE). 마감은 DCLK(일시정지 중엔 안 가는 게임 시계, 초) 기준이라 시간 고정 설정에서도 흐름. */
var DCLK=0;   // uBusy(정비 결함 판단)가 로딩 중에 불려도 괜찮게 var
const DH=75;   // 게임 1시간 = 75초
const DIRS=[];
const CMDS=CAMP.cmd||(CAMP.cmd={conf:70,fuel:900,n:0,gr:[],intel:0,warned:0});
const DIR={next:1e9,day:CAMP.day,dead:false,intro:false};
const DCODE=['강철','번개','유성','폭풍','은빛 화살','검은 독수리','회색 늑대','청새치','북극성','방패','망치','창끝','여명','황혼','삼지창','서리','흑요석','백야'];
const DKIND={STRIKE:{n:'표적 타격',ic:'💥'},CAS:{n:'근접항공지원',ic:'🪖'},RECON:{n:'정찰',ic:'📷'},CAP:{n:'전투초계 유지',ic:'🛡'},MAR:{n:'해상 초계',ic:'🌊'},TRN:{n:'보급 수송',ic:'📦'}};
// 2026-12-22: 근접항공지원(CAS) 표적 = 전선 북쪽에서 아군 진지를 공격 중인 적 지상군 (적 기지 목록과 별개, 파괴해도 캠페인 기지 전력엔 영향 없음)
const CAS_AREA=['리벤 북부 축선','하르트 계곡','솔레아 고지','카르비크 평원','오렌 강 도하 지점','노르셀 협곡','이르마 능선'],CAS_FOE=['적 기갑 대대','적 기계화 보병','적 자주포 진지','적 다연장 로켓 포대','적 전차 중대'];
function casMake(){const x=-26000+Math.random()*52000,z=TH_FRONT(x)-1800-Math.random()*1500;return {nm:`${dPick(CAS_FOE)} — ${dPick(CAS_AREA)}`,x,z,ty:'arm',cas:1};}
const casTgt=()=>{const d=DIRS.find(d=>d.kind==='CAS'&&(d.st==='open'||d.st==='act'));return d?d.tgt:null;};
const FUEL_MAX=1500,fuelOf=t=>BOMBER_T.has(t)?45:TRANS_T.has(t)?35:t==='kc330'?50:9;   // 항공유(톤) — 출격 1기당
const dLeft=d=>Math.max(0,d.due-DCLK),dHM=s=>{const m=Math.round(s/DH*60);return m>=60?`${Math.floor(m/60)}시간 ${m%60}분`:`${m}분`;};
const dPick=L=>L[Math.random()*L.length|0];
function dSave(){CMDS.conf=Math.max(0,Math.min(100,Math.round(CMDS.conf)));CMDS.fuel=Math.max(0,Math.min(FUEL_MAX,Math.round(CMDS.fuel)));campSave();}
/* ---- 명령 만들기 ---- */
function dirIssue(urgent,kind){if(DIR.dead)return null;const open=DIRS.filter(d=>d.st==='open'||d.st==='act');if(open.length>=3)return null;
  const hasTrn=UNITS.some(U=>TRANS_T.has(U.type));
  if(!kind){const r=Math.random();kind=r<.25?'STRIKE':r<.45?'CAS':r<.62?'CAP':r<.75?'RECON':r<.87?'MAR':hasTrn?'TRN':'CAP';}
  if(kind==='STRIKE'){const used=new Set(open.filter(d=>d.tgt).map(d=>d.tgt.id)),L=enAlive().filter(e=>!used.has(e.id));if(!L.length)kind='RECON';}
  if(kind==='TRN'&&!hasTrn)kind='CAP';if(open.some(d=>d.kind===kind&&kind!=='STRIKE'))kind=kind==='CAP'?'RECON':'CAP';if(open.some(d=>d.kind===kind&&kind!=='STRIKE'))return null;
  const c=DCODE[CMDS.n%DCODE.length],code=CMDS.n>=DCODE.length?`${c}-${Math.floor(CMDS.n/DCODE.length)+1}`:c;CMDS.n++;
  const d={code,kind,st:'open',pri:urgent?'긴급':Math.random()<.35?'중요':'일반',req:{},ops:[],viol:[],dmg:0,late:false,ext:0,prog:0,issued:DCLK};
  if(kind==='STRIKE'){const used=new Set(open.filter(q=>q.tgt).map(q=>q.tgt.id)),L=enAlive().filter(e=>!used.has(e.id)),W=L.map(e=>(e.eff?2.2:1)*(e.hp<e.max?1.6:1));let s=W.reduce((a,b)=>a+b,0)*Math.random();d.tgt=L[L.length-1];for(let i=0;i<L.length;i++){s-=W[i];if(s<=0){d.tgt=L[i];break;}}
    const ty=d.tgt.ty;d.req.minJ=Math.random()<.45?4:2;d.req.esc=ty==='sam'||ty==='air'||Math.random()<.5;
    if((ty==='cmd'||ty==='msl')&&Math.random()<.55)d.req.needBomb=1;else if(Math.random()<.22)d.req.noBomb=1;
    if(!TODLOCK&&Math.random()<.25)d.req.night=1;d.due=DCLK+(urgent?3+Math.random():6+Math.random()*4)*DH;}
  else if(kind==='CAS'){d.tgt=casMake();d.req.minJ=2;if(Math.random()<.5)d.req.noBomb=1;if(Math.random()<.3)d.req.esc=1;d.due=DCLK+(urgent?2:2.5+Math.random()*1.5)*DH;}
  else if(kind==='MAR'){d.need=(1.5+Math.random())*DH;d.due=DCLK+(6+Math.random()*2)*DH;}
  else if(kind==='RECON'){d.req.minJ=1;d.due=DCLK+(urgent?3:5+Math.random()*3)*DH;}
  else if(kind==='CAP'){d.need=(urgent?1.5:2+Math.random())*DH;d.due=DCLK+(urgent?4:6+Math.random()*2)*DH;}
  else{d.dest=Math.random()*TRN_DESTS.length|0;if(Math.random()<.5)d.req.esc=1;d.due=DCLK+(7+Math.random()*3)*DH;}
  if(d.req.night&&dLeft(d)<10*DH)d.due=DCLK+12*DH;   // 야간 조건이면 밤이 올 때까지 여유
  DIRS.push(d);dSave();
  radio('작전사령부',`${urgent?'🚨 긴급 ':''}작전명령 '${d.code}' 하달 — ${dDesc(d)}. 마감 ${dHM(dLeft(d))} 이내.${dReqTxt(d)?' 조건: '+dReqTxt(d)+'.':''}`);
  toast(`📜 ${urgent?'긴급 ':''}작전명령 '${d.code}' — 지휘(K)에서 확인하고 작전을 구성하세요`);for(let i=0;i<(urgent?4:2);i++)setTimeout(()=>tone(740,740,.14,'square',.07),i*300);
  ordUpd=1;return d;}
function dDesc(d){return d.kind==='STRIKE'?(d.tgt.ty==='sam'?`방공망 제압(SEAD) — ${d.tgt.nm}`:`${d.tgt.nm} 타격`):d.kind==='CAS'?`지상군 근접지원 — ${d.tgt.nm}`:d.kind==='MAR'?`카론 만 해상 초계 ${dHM(d.need)} 유지`:d.kind==='RECON'?'적 지역 정찰 (적 전력 평가 갱신)':d.kind==='CAP'?`기지 북방 전투초계 ${dHM(d.need)} 유지`:`${TRN_DESTS[d.dest].name}로 보급 수송`;}
function dReqTxt(d){const R=d.req,L=[];if(R.minJ>1)L.push(`타격기 ${R.minJ}기 이상`);if(R.esc)L.push(d.kind==='TRN'?'수송기 호위 편대 필수':'호위 편대 필수');if(R.needBomb)L.push('폭격기 투입 (지하 시설)');if(R.noBomb)L.push(d.kind==='CAS'?'폭격기 사용 금지 (아군과 너무 가까움)':'폭격기 사용 금지 (전략 자산 보존)');if(R.night)L.push('야간(20시~05시) 이륙');return L.join(' · ');}
/* ---- 작전 개시 전 확인 (항공유) · 개시 뒤 명령 연결 ---- */
function dirPre(D){if(DIR.dead){toast('보직 해임 — 더 이상 작전을 지휘할 수 없습니다');return false;}
  let need=0;for(const p of D.pkg)for(const i of p.u){const U=UNITS[i];if(U)need+=fuelOf(U.type);}
  if(need>CMDS.fuel){toast(`⛽ 항공유 부족 — 이 작전에 ${need}톤 필요, 재고 ${CMDS.fuel}톤. 매일 06시 보급 · 수송 임무 성공 때 보충`);radio('보급대대',`단장님, 항공유가 모자랍니다. 재고 ${CMDS.fuel}톤 — 편대를 줄이시거나 보급을 기다리셔야 합니다.`);return false;}return true;}
function dirLink(O){let used=0;for(const F of O.fl)for(const J of F.jets)used+=fuelOf(J.type);CMDS.fuel-=used;
  const d=DIRS.find(d=>(d.st==='open'||d.st==='act')&&d.kind===O.type&&(d.kind!=='STRIKE'||(O.tgt&&O.tgt.id===d.tgt.id))&&(d.kind!=='TRN'||O.dest===TRN_DESTS[d.dest]));
  if(!d){if(O.type==='STRIKE'){CMDS.conf-=12;dGrade(null,'F',`무단 타격 — ${O.tgt?O.tgt.nm:''}`);
      setTimeout(()=>radio('작전사령관',`단장, ${O.tgt?O.tgt.nm+' ':''}타격은 승인한 적이 없다! 명령 없이 전력을 쓰지 마라. 이번 일은 기록에 남긴다.`),2500);}
    dSave();return;}
  O.dir=d;d.ops.push(O);d.st='act';const V=[],sf=O.fl.filter(F=>F.mis==='STRIKE'),nJ=sf.reduce((a,F)=>a+F.jets.length,0),R=d.req;
  if(d.kind==='TRN'&&R.esc&&!O.fl.some(F=>F.mis==='ESC'||F.mis==='TESC'))V.push('수송기 호위 없음');
  if(d.kind==='STRIKE'||d.kind==='CAS'){if(R.minJ&&nJ<R.minJ)V.push(`타격기 부족 (${nJ}/${R.minJ}기)`);if(R.esc&&!O.fl.some(F=>F.mis==='ESC'))V.push('호위 편대 없음');
    if(R.noBomb&&sf.some(F=>F.bomber))V.push('폭격기 사용 금지 위반');if(R.needBomb&&!sf.some(F=>F.bomber))V.push('폭격기 미투입');}
  if(R.night&&TOD>5&&TOD<20)V.push('주간 출격 (야간 지시 위반)');
  for(const v of V)if(!d.viol.includes(v))d.viol.push(v);
  setTimeout(()=>radio('작전사령부',V.length?`작전명령 '${d.code}' 수행 확인. 단, ${V.join(' · ')} — 지시와 다르다. 평가에 반영하겠다.`:`작전명령 '${d.code}' 수행 개시 확인. 결과 보고 기다리겠다.`),3000);dSave();}
/* ---- 표적 상공 대공 위협 (combat.js opTick이 표적 진입 때 부름) ---- */
function dirThreat(F,O,es){const T=O.tgt;if(!T)return;const near=ENEMY.some(e=>e.ty==='sam'&&e.hp>0&&Math.hypot(e.x-T.x,e.z-T.z)<16000);
  let p=(es?.14:.5)+(near?.18:0);if(F.jets.every(J=>['b2','f22','f35'].includes(J.type)))p*=.4;if(TOD<5||TOD>20)p*=.8;
  if(Math.random()>=p){if(es&&near)setTimeout(()=>radio(`${F.cs}1`,'적 지대공 레이더 조사 — 호위 편대가 제압 중. 공격 계속.'),5000);return;}
  const J=dPick(F.jets);J.dmg=1;O.dmg=(O.dmg||0)+1;if(O.dir)O.dir.dmg++;
  setTimeout(()=>radio(`${F.cs}1`,`적 지대공 미사일 피격! ${J.cs} 기체 손상 — 비행은 가능, 임무 계속. 귀환 뒤 장기 수리 필요.`),6000);}
/* ---- 귀환 정비가 끝난 기체: 피격 기체는 장기 수리, 나머지도 확률로 결함 ---- */
function dirAfterSvc(J){if(J.dmg){J.dmg=0;J.fix=DCLK+(10+Math.random()*6)*DH;radio('정비대대',`${J.cs||'기체'} 피격 손상 수리 시작 — 약 ${dHM(J.fix-DCLK)} 걸립니다.`);return;}
  if(Math.random()<.16){J.fix=DCLK+(3+Math.random()*5)*DH;radio('정비대대',`${J.cs||'기체'} 점검 중 결함 발견 (${dPick(['유압 계통','엔진 진동','레이더','연료 펌프','착륙장치','전자전 장비'])}) — 수리 ${dHM(J.fix-DCLK)}.`);}}
const dFix=J=>J&&J.fix>DCLK?`🔧 결함 수리 ${dHM(J.fix-DCLK)}`:null;
/* ---- 적 전력 정보 (정찰한 지 하루 넘으면 추정치) ---- */
function dirIntel(t){const p=Math.round(t.hp/t.max*100);return CAMP.day-(CMDS.intel||0)<=1?`남은 전력 ${p}%`:`추정 전력 ~${Math.max(25,Math.round(p/25)*25)}%?`;}
const dirMark=t=>DIRS.some(d=>(d.st==='open'||d.st==='act')&&d.tgt===t)?' · <b style="color:#ffcf4a">📜 명령 표적</b>':'';
/* ---- 평가 ---- */
const GCOL={A:'#7fe08f',B:'#b6e07f',C:'#ffcf4a',D:'#ffa45a',F:'#ff6b5a'};
function dGrade(d,g,why){CMDS.gr.unshift({day:CAMP.day,code:d?d.code:'—',g,why});if(CMDS.gr.length>20)CMDS.gr.length=20;campLog(`📜 평가 ${g} — ${d?`'${d.code}' `:''}${why}`);}
function dirDone(d,ok){if(d.st==='ok'||d.st==='fail'||d.st==='cxl')return;d.st=ok?'ok':'fail';let g,why,dc;
  if(!ok){g='F';why=`${dDesc(d)} 실패`;dc=d.pri==='긴급'?-20:-15;}
  else{let s=100-(d.late?25:0)-d.viol.length*20-d.dmg*10+(d.pri==='긴급'?5:0);g=s>=85?'A':s>=70?'B':s>=55?'C':s>=40?'D':'F';dc={A:8,B:4,C:1,D:-5,F:-10}[g];
    why=`${dDesc(d)} 완료${d.late?' · 마감 초과':''}${d.viol.length?' · '+d.viol.join(' · '):''}${d.dmg?` · 기체 피격 ${d.dmg}`:''}`;if(d.kind==='TRN'){CMDS.fuel+=160;radio('보급대대','수송 성공 — 항공유 160톤 추가 확보했습니다.');}}
  CMDS.conf+=dc;dGrade(d,g,why);dSave();ordUpd=1;
  const msg={A:'훌륭하다, 단장. 지시대로 완벽하게 해냈다.',B:'잘했다. 다음에도 이렇게 해라.',C:'목표는 달성했지만 아쉬운 점이 많다.',D:'결과만 겨우 냈다. 지시를 제대로 따르지 않았다.',F:ok?'명령 위반이 너무 많다. 이건 성공이라 볼 수 없다.':'실패다. 이런 결과가 반복되면 자네를 다른 사람으로 바꿀 수밖에 없다.'}[g];
  setTimeout(()=>{radio('작전사령관',`작전명령 '${d.code}' 평가 ${g} (신뢰도 ${dc>=0?'+':''}${dc} → ${CMDS.conf}). ${msg}`);toast(`📜 '${d.code}' 평가 ${g} — 신뢰도 ${CMDS.conf}`);dConfCheck();},ok?6000:1500);}
function dConfCheck(){if(DIR.dead)return;if(CMDS.conf<=0){dRelieve();return;}
  if(CMDS.conf<35&&!CMDS.warned){CMDS.warned=1;dSave();setTimeout(()=>radio('작전사령관','단장, 공식 경고다. 지금 같은 지휘가 계속되면 보직 해임을 검토하겠다.'),2500);}if(CMDS.conf>=50)CMDS.warned=0;}
function dRelieve(){DIR.dead=true;dSave();sirenOff&&WAR.siren&&sirenOff();const ov=document.createElement('div');ov.className='overlay';ov.id='relieved';
  const A=CMDS.gr.filter(q=>q.g==='A').length,F=CMDS.gr.filter(q=>q.g==='F').length;
  ov.innerHTML=`<div class="card" style="width:min(480px,100%)"><div class="ttl">작전사령부 인사 명령</div><h1 style="font-size:40px">보직 해임</h1><p class="lead">작전사령관이 당신에 대한 신뢰를 잃었습니다. 제7전술비행단장 직에서 해임됩니다.</p><p class="small">작전 ${CAMP.day}일차 · 적 기지 ${enDead().length}/${ENEMY.length} 파괴 · 최근 평가 A ${A}회 · F ${F}회</p><div class="row"><button class="btn" id="relRe">새 비행단장으로 다시 시작</button></div></div>`;
  document.body.appendChild(ov);if(document.pointerLockElement)document.exitPointerLock();st.playing=false;$('relRe').onclick=()=>campReset();
  radio('작전사령관','제7전술비행단장, 자네를 보직 해임한다. 후임에게 인계하라.');}
/* ---- 연기 요청 (명령마다 한 번) ---- */
function dirExt(i){const d=DIRS[i];if(!d||d.ext||(d.st!=='open'&&d.st!=='act'))return;d.ext=1;
  if(Math.random()<.65){d.due+=3*DH;CMDS.conf-=4;radio('작전사령관',`'${d.code}' 마감 3시간 연기 승인. 다음엔 제때 해내라. (신뢰도 -4)`);}
  else{CMDS.conf-=2;radio('작전사령관',`연기 불허. '${d.code}'는 정해진 시간 안에 끝내라. (신뢰도 -2)`);}dSave();ordUpd=1;}
/* ---- 지휘 창에서 이 명령으로 작전 구성 ---- */
function dirPick(i){const d=DIRS[i];if(!d)return;const D=CMD.op;if(D.type!==d.kind){CMD.op={type:d.kind,tgt:null,dest:0,pkg:[]};CMD.sel=[];CMD.mis=null;}
  if(d.kind==='STRIKE'){campTargets();CMD.op.tgt=TARGETS.indexOf(d.tgt);if(CMD.op.tgt<0)CMD.op.tgt=null;}if(d.kind==='TRN')CMD.op.dest=d.dest;}
/* ---- 매 프레임 ---- */
function dirTick(dt){if(!st.started||DIR.dead)return;if(st.playing)DCLK+=Math.min(dt,.1);else return;
  if(CAMP.day!==DIR.day){DIR.day=CAMP.day;CMDS.fuel=Math.min(FUEL_MAX,CMDS.fuel+420);dSave();
    setTimeout(()=>radio('보급대대',`정기 보급 도착 — 항공유 420톤. 재고 ${CMDS.fuel}톤.`),3000);setTimeout(()=>{radio('작전사령부',`${CAMP.day}일차 일일 작전명령을 하달한다.`);dirIssue(false);setTimeout(()=>dirIssue(false),9000);},7000);}
  for(const O of WAR.ops)if(O.type==='RECON'&&O.res==='ok'&&!O.ic){O.ic=1;CMDS.intel=CAMP.day;dSave();setTimeout(()=>radio('정보처','정찰 영상 분석 완료 — 적 기지 전력 평가를 갱신했습니다.'),4000);}
  for(const d of DIRS){if(d.st!=='open'&&d.st!=='act')continue;
    if(d.kind==='CAP'||d.kind==='MAR'){if(FLIGHTS.some(F=>F.mis===d.kind&&F.st==='msn'&&F.op&&F.op.dir===d))d.prog+=Math.min(dt,.1);if(d.prog>=d.need){dirDone(d,true);continue;}}
    else if(d.ops.some(O=>O.res==='ok')){dirDone(d,true);continue;}
    const run=d.ops.some(O=>O.st==='act');if(d.st==='act'&&!run){d.st='open';if(DCLK<d.due)radio('작전사령부',`작전명령 '${d.code}' 아직 미완수. 마감 ${dHM(dLeft(d))} 남았다 — 다시 시도하라.`);}
    if(DCLK>d.due&&!d.late){d.late=true;if(!run){dirDone(d,false);radio('작전사령부',`작전명령 '${d.code}' — 마감까지 수행되지 않았다.`);continue;}CMDS.conf-=3;dSave();radio('작전사령부',`'${d.code}' 마감 시간을 넘겼다! 서둘러라. (신뢰도 -3)`);}
    if(DCLK>d.due+3*DH){dirDone(d,false);radio('작전사령부',`작전명령 '${d.code}' 시한 초과로 실패 처리한다.`);}
    if(!d.warn&&d.st==='open'&&!d.ops.length&&dLeft(d)<1.5*DH){d.warn=1;radio('작전과장',`단장님, '${d.code}' 마감이 ${dHM(dLeft(d))} 남았는데 아직 출격 편대가 없습니다!`);}}
  for(let i=DIRS.length-1;i>=0;i--){const d=DIRS[i];if((d.st==='ok'||d.st==='fail'||d.st==='cxl')&&DCLK-(d.end||(d.end=DCLK))>6*DH)DIRS.splice(i,1);}
  DIR.next-=Math.min(dt,.1);if(DIR.next<=0){DIR.next=(3+Math.random()*2.5)*DH;dFrago();}}
// 돌발 명령 변경: 표적 변경 · 명령 취소 · 긴급 명령
function dFrago(){const r=Math.random(),cand=DIRS.filter(d=>d.st==='open'&&!d.ops.length&&d.kind==='STRIKE');
  if(r<.2&&cand.length){const d=dPick(cand),L=enAlive().filter(e=>e!==d.tgt&&!DIRS.some(q=>q.tgt===e&&(q.st==='open'||q.st==='act')));if(L.length){const old=d.tgt;d.tgt=dPick(L);
      radio('작전사령부',`🔀 명령 변경(FRAGO) — '${d.code}' 표적을 ${old.nm}에서 ${d.tgt.nm}(으)로 바꾼다. 마감은 그대로다.`);toast(`🔀 '${d.code}' 표적 변경 → ${d.tgt.nm}`);ordUpd=1;return;}}
  if(r<.3&&cand.length){const d=dPick(cand);d.st='cxl';d.end=DCLK;radio('작전사령부',`작전명령 '${d.code}' 취소 — 상황이 바뀌었다. 준비한 전력은 대기시켜라.`);ordUpd=1;return;}
  dirIssue(r>.72);}
function dirIntro(){DIR.intro=true;if(CMDS.conf<=0){dRelieve();return;}
  radio('작전사령부','제7전술비행단, 여기는 작전사령부. 드레반 연방군의 기습 공격으로 전쟁 상황이다. 전투준비태세 2단계 발령!');
  setTimeout(()=>radio('작전과장',`단장님, 작전사령부 명령이 내려오면 지휘(K)에서 확인하시고 조건에 맞게 편대를 구성해 주십시오. 명령 없이 표적을 치면 안 됩니다. 항공유 재고 ${CMDS.fuel}톤.`),4000);
  setTimeout(()=>toast(TOUCH?'비행단장실 — 왼쪽 위 지휘 버튼에서 상부 명령을 확인하세요':'비행단장실 — K: 지휘(상부 명령 · 작전 구성) · J: 상황실 · M: 지도 · T: 레이더'),600);
  setTimeout(()=>{if(!DIRS.some(d=>d.st==='open'||d.st==='act'))dirIssue(false,'STRIKE');DIR.next=(4+Math.random()*2)*DH;},11000);}
/* ---- 화면 ---- */
function dirBar(){const L=DIRS.filter(d=>d.st==='open'||d.st==='act'),c=CMDS.conf,cc=c<35?'#ff6b5a':c<60?'#ffcf4a':'#9fe0a8',m=L.length?Math.min(...L.map(dLeft)):0;
  return ` │ <span style="color:${cc}">🎖 신뢰도 ${c}</span> │ ⛽ ${CMDS.fuel}t${L.length?` │ <span style="color:#ffcf4a">📜 명령 ${L.length}건 · 마감 ${dHM(m)}</span>`:''}`;}
function dirCmdHTML(){const L=DIRS.filter(d=>d.st==='open'||d.st==='act'),c=CMDS.conf,cc=c<35?'#ff6b5a':c<60?'#ffcf4a':'#9fe0a8';
  let h=`<h4>📜 작전사령부 명령</h4><div class="st">제7전술비행단장 · 소장 ★★ │ 작전사령관 신뢰도 <b style="color:${cc}">${c}</b>/100 │ 항공유 <b>${CMDS.fuel}</b>톤${DIR.dead?' │ <b style="color:#ff6b5a">보직 해임</b>':''}</div>`;
  if(!L.length)h+=`<div class="st" style="color:#8a9aa6">지금 내려온 명령이 없습니다. 다음 명령을 기다리며 정비 · 재무장을 마쳐 두세요.</div>`;
  for(const d of L){const i=DIRS.indexOf(d),lf=dLeft(d),col=d.late?'#ff6b5a':lf<1.5*DH?'#ffcf4a':'#dfe6ec',K=DKIND[d.kind];
    h+=`<div class="strip op" style="border-color:${d.pri==='긴급'?'#c0392b':'#c79b2a'}"><div><b>${K.ic} 작전명령 '${d.code}'</b> · ${d.pri} · ${K.n}${d.st==='act'?' · <b style="color:#9fe0a8">수행 중</b>':''}</div>`+
      `<div class="st">${dDesc(d)}${d.tgt?` (기지 북쪽 ${Math.round(Math.hypot(d.tgt.x,d.tgt.z)/1000)}km · ${dirIntel(d.tgt)})`:''}</div>`+
      `<div class="st" style="color:${col}">⏱ ${d.late?'마감 초과!':'마감까지 '+dHM(lf)}${d.kind==='CAP'?` · 초계 유지 ${dHM(d.prog)} / ${dHM(d.need)}`:''}</div>`+
      (dReqTxt(d)?`<div class="st">조건: ${dReqTxt(d)}</div>`:'')+(d.viol.length?`<div class="st" style="color:#ffa45a">⚠ ${d.viol.join(' · ')}</div>`:'')+
      `<div class="bt"><button class="b go" data-a="dirpick" data-i="${i}">▶ 이 명령으로 작전 구성</button>${d.ext?'':`<button class="b" data-a="dirext" data-i="${i}">⏳ 마감 연기 요청</button>`}</div></div>`;}
  return h;}
function dirSitHTML(){const c=CMDS.conf;let h=`<h4>🎖 지휘 평가 (작전사령관 신뢰도 ${c}/100 · 항공유 ${CMDS.fuel}톤)</h4>`;
  if(!CMDS.gr.length)h+=`<div class="st" style="color:#8a9aa6">아직 평가받은 명령이 없습니다.</div>`;
  for(const q of CMDS.gr.slice(0,8))h+=`<div class="st"><b style="color:${GCOL[q.g]}">${q.g}</b> · ${q.day}일차 · ${q.code==='—'?'':`'${q.code}' `}${q.why}</div>`;
  const fx=UNITS.filter(U=>U.J&&U.J.fix>DCLK);if(fx.length)h+=`<div class="st" style="color:#ffcf4a">🔧 수리 중 기체 ${fx.length}대: ${fx.slice(0,6).map(U=>`${U.no} (${dHM(U.J.fix-DCLK)})`).join(' · ')}${fx.length>6?' …':''}</div>`;
  return h;}
$('cmd').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;if(a==='dirpick'||a==='dirext'){(a==='dirpick'?dirPick:dirExt)(+b.dataset.i);cmdLast='';cmdTick(performance.now(),true);}});
