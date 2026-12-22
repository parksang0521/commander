// ---- 화면: 위쪽 전황판 · 명령 목록 · 작전 화면 · 레이더
let warEl=null,warLast='';
function warHud(){if(!warEl){warEl=document.createElement('div');warEl.id='warbar';warEl.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:10px;z-index:31;background:rgba(40,8,6,.78);border:1px solid #c0392b;color:#ffd9d2;font:600 12px/1.35 system-ui,sans-serif;padding:5px 12px;border-radius:6px;text-align:center;pointer-events:none;max-width:min(640px,52vw);white-space:nowrap;overflow:hidden;text-overflow:ellipsis';$('hud').appendChild(warEl);}
  const R=WAR.raid,E=EV.cur&&EV.cur.hostile?EV.cur:null,na=WAR.ops.filter(O=>O.st==='act').length,dm=DMG.filter(D=>D.st!=='done').length;
  const h=`<span style="color:#ff6b5a">⚔ 전시 · 전투준비태세 2단계</span> │ 격추 ${WAR.kill} │ 요격 ${WAR.icp} │ 피탄 ${WAR.hit} │ 작전 ${WAR.opOk}성공 ${WAR.opFail}실패${campBar()}${dirBar()}${na?` │ 📜 진행 ${na}`:''}${dm?` │ <span style="color:#ffb07a">🚒 복구 중 ${dm}곳</span>`:''}${R?` │ <span style="color:#ffcf4a">🚀 공습 — 잔여 ${R.left}발</span>`:''}${E?` │ <span style="color:#ffcf4a">✈ 적기 ${E.B.filter(b=>b.alive).length}기 · 기지 도달 ${Math.ceil(E.left)}초</span>`:''}`;
  if(h!==warLast){warLast=h;warEl.innerHTML=h;}}
function warOrders(L){const R=WAR.raid;if(R&&!R.roe&&R.left>0)L.push({red:1,fn:raidROE,h:`🚀 <b>패트리어트 포대 교전 승인</b><small>미사일 ${R.n}발 접근 — 승인하면 원거리부터 2발씩 요격 (안 하면 근거리에서 1발만)</small>`});}
function warHTML(){const R=WAR.raid;let h=`<div class="strip" style="border-color:#c0392b;background:rgba(60,12,8,.35)"><div><b>⚔ 전시 상황 — 전투준비태세 2단계</b></div><div class="st">적기 격추 ${WAR.kill} · 미사일 요격 ${WAR.icp} (요격탄 ${WAR.icpN}발 발사) · 기지 피탄 ${WAR.hit} · 작전 성공 ${WAR.opOk} · 실패 ${WAR.opFail} · 패트리어트 잔탄 ${WAR.ammo}/32</div>`;
  if(R)h+=`<div class="st" style="color:#ffcf4a">🚀 미사일 공습 진행 중 — 잔여 ${R.left}발 · 요격 ${R.ok} · 피탄 ${R.leak}</div><div class="st" style="color:#9fb0bd;font-size:12px">패트리어트 포대 자동 교전 중 (원거리부터 2발씩 요격)</div>`;
  const dm=DMG.filter(D=>D.st!=='done');if(dm.length)h+=`<div class="st" style="color:#ffb07a">🚒 기지 피해 복구: ${dm.map(D=>DMG_TXT[D.st]).join(' · ')}</div>`;
  return h+'</div>';}
function warRadar(c,P,W,R,now){campRadar(c,P,W,R);c.font='bold 9px sans-serif';const cl=(x,z)=>{let [px,py]=P(x,z);const dx=px-W/2,dy=py-W/2,d=Math.hypot(dx,dy);if(d>R-6){px=W/2+dx/d*(R-6);py=W/2+dy/d*(R-6);}return [px,py,d>R-6];};
  for(const B of BANDITS){if(!B.alive&&B.st!=='fall')continue;const [x,y,o]=cl(B.K.x,B.K.z);c.strokeStyle=c.fillStyle=B.alive?'#ff3a2a':'#ff9a6a';c.lineWidth=1.6;c.beginPath();c.moveTo(x,y-5);c.lineTo(x+5,y+4);c.lineTo(x-5,y+4);c.closePath();c.stroke();if(!o&&B.alive)c.fillText(B.cs,x+7,y-4);}
  for(const m of MSLS){if(!m.alive||!m.g.visible)continue;const p=m.g.position,[x,y]=cl(p.x,p.z);c.fillStyle=m.kind==='srbm'||m.kind==='cm'||m.kind==='r73'?(Math.floor(now/250)%2?'#ff2a1a':'#ffd0a0'):'#ffe14a';c.fillRect(x-1.5,y-1.5,3,3);}
  for(const O of WAR.ops){const T=O.tgt||O.dest;if(!T||O.st!=='act')continue;const [x,y]=cl(T.x,T.z);c.strokeStyle=c.fillStyle='#ffcf4a';c.lineWidth=1.5;c.beginPath();c.arc(x,y,6,0,PI*2);c.moveTo(x-9,y);c.lineTo(x+9,y);c.moveTo(x,y-9);c.lineTo(x,y+9);c.stroke();c.fillText('작전 '+O.code+(O.tgt?' 표적':' 목적지'),x+8,y+12);}
  for(const D of DMG){if(D.st==='done')continue;const [x,y]=cl(D.x,D.z);c.strokeStyle='#ff8a3a';c.lineWidth=2;c.beginPath();c.moveTo(x-4,y-4);c.lineTo(x+4,y+4);c.moveTo(x+4,y-4);c.lineTo(x-4,y+4);c.stroke();}}

/* ---- F-15K 탑승 사다리: 시동 걸면 정비사가 떼어 냄 → 귀환해 주기하면 다시 검 */
function ladder(J,on){if((J.type||(J.F&&J.F.ac))!=='f15e')return;J.g.traverse(o=>{if(o.name==='airframe_20')o.visible=on;});}
// F-16: 양쪽 날개 안쪽 파일런(4·6번 스테이션, 동체 중심에서 약 2.1m)에 370갤런 외부 연료탱크 — 탱크 윗면이 파일런에, 파일런은 날개 밑면(약 2.0m 높이)에 붙음
function f16Tanks(g){if(g.userData.f16t)return;g.userData.f16t=1;const pm2=M(0x8a9096,.5,.3);for(const sd of[-1,1]){const t=buildWeapon('TANK');t.scale.set(.93,.93,.86);t.position.set(sd*2.1,1.29,-1.0);t.userData.keep=true;g.add(t);
    const py=box(.11,.44,1.7,pm2,sd*2.1,1.8,-1.3,g);py.rotation.x=.02;py.userData.keep=true;}}

/* ---- 귀환 후 정비: 주기 → 급유차 주유 → 무장 차량 재무장 → 문 닫힘 (끝나기 전엔 재출격 불가) */
const SVC_PH={wait:'🛬 주기 · 정비 대기',fuelGo:'⛽ 급유차 오는 중',fuel:'⛽ 주유 중',fuelOut:'⛽ 주유 끝 · 급유차 철수',armGo:'🔧 무장 차량 오는 중',arm:'🔧 무장 재정비 중',armOut:'🔧 무장 끝 · 차량 철수',close:'🚪 문 닫는 중'};
const SVCJ=[],DVS=[];
const uBusy=U=>!!U.F||!!(U.J&&(U.J.svc||U.J.fix>DCLK));   // 2026-12-22: 결함 수리 중(directive.js)도 출격 불가
function dvGo(g,pts,v,onEnd,trail){const P=mkPath(pts.map(p=>[p[0],p[1],0,v]));const d={g,P,s:0,v:0,vmax:v,onEnd,trail,o:{}};g.visible=true;DVS.push(d);return d;}
function dvTick(dt){if(FSD.o!==FSD.t){FSD.o=Math.max(0,Math.min(1,FSD.o+Math.sign(FSD.t-FSD.o)*dt/1.6));for(const r of FSD.doors){const h=r.userData.dh,s=1-.9*FSD.o;r.scale.y=s;r.position.y=h-h*s/2;}}   // 소방대 차고 셔터
for(let i=DVS.length-1;i>=0;i--){const d=DVS[i],P=d.P,L=P[P.length-1][4],p=d.g.position;let vt=d.vmax;if(L-d.s<14)vt=Math.min(vt,Math.max(1.2,(L-d.s)*.6));
    for(const a of ACT){if(a.alt>6||a.v<.5)continue;if(Math.hypot(a.x-p.x,a.z-p.z)<38)vt=0;}   // 움직이는 항공기 근처에선 멈춤
    d.v+=Math.max(-5*dt,Math.min(2.2*dt,vt-d.v));if(d.v<0)d.v=0;d.s=Math.min(L-.01,d.s+d.v*dt);
    const q=pathAt(P,d.s,d.o),a=pathAt(P,Math.min(L-.01,d.s+1.5),{}),b=pathAt(P,Math.max(0,d.s-1.5),{});p.set(q[0],0,q[1]);if(Math.hypot(a[0]-b[0],a[1]-b[1])>.2)d.g.rotation.y=Math.atan2(a[0]-b[0],a[1]-b[1])+(d.rev?PI:0);
    if(d.trail){const T=d.trail,s0=Math.max(0,d.s-T.off),c=pathAt(P,s0,{}),ta=pathAt(P,Math.min(L-.01,s0+1),{}),tb=pathAt(P,Math.max(0,s0-1),{});T.g.position.set(c[0],0,c[1]);if(Math.hypot(ta[0]-tb[0],ta[1]-tb[1])>.1)T.g.rotation.y=Math.atan2(ta[0]-tb[0],ta[1]-tb[1]);}
    if(d.s>=L-.06){DVS.splice(i,1);if(d.onEnd)d.onEnd(d);}}}
// 정비 차량 경로: 기체의 출발 경로를 거꾸로 (유도로 쪽 120m 지점에서 출발) → 기수 앞 정차 지점
function svcRoute(J,front){let w=[];try{w=J.home.dep({}).w||[];}catch(e){}const pts=[];
  if(w.length>2){pts.push([w[1][0],w[1][1]]);let acc=0;for(let k=2;k<w.length;k++){const a=w[k-1],b=w[k],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(acc+d>120){const f=(120-acc)/d;pts.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]);break;}acc+=d;pts.push([b[0],b[1]]);}pts.reverse();}
  else{const p=loc(J,0,60);pts.push(p);}
  pts.push(front);return pts.filter((p,i)=>i===0||Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1])>.5);}
// 급유차: 유류 트럭 주차장 제 칸 → 통로 → C-5 계류장 사이 길 → 평행 유도로(남쪽 기체는 31 끝 연결로로 건너감) → 항공기 출발 경로를 거꾸로 → 기체 옆
function lotRoute(J,L,front,head){let w=[];try{w=J.home.dep({}).w||[];}catch(e){}if(w.length<3)return null;
  const out=head?head.slice():[[L.x,L.z],[L.lane,L.z],[L.lane,58],[1004,62],[1004,TWZ]];const gnd=(p,k)=>{if(k<1||Math.abs(p[0])>1392)return false;for(let j=1;j<=k;j++)if(w[j][2]>.01||(w[j].length>3&&Math.abs(w[j][0])>1392))return false;return true;};let i=w.findIndex((p,k)=>gnd(p,k)&&Math.abs(p[1]-TWZ)<4);   // 2026-12-10: 이륙 뒤 공중 경로를 유도로로 잘못 잡아 차량이 활주로를 달리던 것 — 땅 위(이륙 전) 구간만
  if(i>0)out.push([w[i][0],TWZ]);else{i=w.findIndex((p,k)=>gnd(p,k)&&Math.abs(p[1]-NTWZ)<4);if(i<=0)return null;out.push([1388,TWZ],[1388,NTWZ],[w[i][0],NTWZ]);}
  for(let k=i-1;k>=1;k--)out.push([w[k][0],w[k][1]]);out.push(front);return out.filter((p,k)=>k===0||Math.hypot(p[0]-out[k-1][0],p[1]-out[k-1][1])>.5);}
function fvHome(S,cb){const g=S.fv,Lt=S.lot;if(!g)return;S.fv=null;S.lot=null;dvGo(g,S.route.slice().reverse(),S.fs||7,()=>{scene.remove(g);if(Lt)lotFree(Lt);if(cb)cb();});}
function svcStart(J){if(J.svc||!J.home)return;const ty=J.type||(J.F&&J.F.ac);if(!ty||ty==='heli')return;
  J.svc={ph:'wait',t:0,ty,big:BOMBER_T.has(ty),arm:!TRANS_T.has(ty)&&ty!=='kc330',P:[]};SVCJ.push(J);ladder(J,true);postCrew(J,J.svc);}
function svcCrew(J,S,spots){spots.forEach(([x,z])=>{const q=loc(J,x,z),P=mkPerson(q[0],q[1],J.g.rotation.y+(x>0?-PI/2:PI/2),{uni:pM.cover,vest:pM.vest,ear:true});P.mode='kneel';S.P.push(P);});}
function svcDrop(S){S.P.forEach(rmPerson);S.P=[];}
function svcArm(J,S){const ty=S.ty,g=J.g;J.amm=null;if(J.F&&J.F.alert){alertRearm(g);return;}ammoReturn(g);if(ty==='b52')b52Ext(g,false);if(ty==='f15e'||ty==='f16')setLoadout(g,ty,'TR');else if(ty==='f22'||ty==='f35')setLoadout(g,ty,'NONE');}   // 남은 실탄은 탄약고로 반납, 주기용 기본 장착
function svcTick(dt){for(let i=SVCJ.length-1;i>=0;i--){const J=SVCJ[i],S=J.svc;if(!S||J.act){if(S){svcDrop(S);(S.M||[]).forEach(rmPerson);if(S.ph==='fuel')fvHome(S);J.svc=null;}SVCJ.splice(i,1);continue;}S.t+=dt;const nz=(NOSE[S.ty]||10)+(S.big?9:7),sx=S.big?10:5;
    if(S.ph==='wait'&&S.t>3){S.ph='fuelGo';S.t=0;const g=fuelTruck(),fr=loc(J,sx,nz),Lt=lotTake(),lr=Lt&&lotRoute(J,Lt,fr);if(Lt&&!lr)lotFree(Lt);S.lot=lr?Lt:null;S.fs=lr?12:7;S.route=lr||svcRoute(J,fr);g.position.set(S.route[0][0],0,S.route[0][1]);S.fv=g;
      dvGo(g,S.route,S.fs,()=>{if(J.svc!==S){fvHome(S);return;}S.ph='fuel';S.t=0;svcCrew(J,S,[[S.big?5:2.6,S.big?6:3]]);});}
    else if(S.ph==='fuel'&&S.t>(S.big?40:26)){S.ph='fuelOut';S.t=0;svcDrop(S);const nx=()=>{if(J.svc!==S||S.ph!=='fuelOut')return;if(S.arm){S.ph='armGo';S.t=0;}else{S.ph='close';S.t=0;}};if(S.lot){S.nxT=nx;fvHome(S);}else fvHome(S,nx);}
    else if(S.ph==='fuelOut'&&S.nxT&&S.t>14){const f=S.nxT;S.nxT=null;f();}
    else if(S.ph==='armGo'&&!S.av){const ak=armKind(J),g=loaderVeh(ak),tr=bombTrailer(ak),rt=depRoute(J,loc(J,-sx,nz))||svcRoute(J,loc(J,-sx,nz));S.aroute=rt;g.position.set(rt[0][0],0,rt[0][1]);tr.position.copy(g.position);S.av=g;S.at=tr;   // 무장 차량은 탄약고에서 출발
      dvGo(g,rt,14,()=>{S.ph='arm';S.t=0;svcCrew(J,S,S.big?[[4.5,-1],[-4.5,-1]]:[[3.4,.4],[-3.4,.4]]);},{g:tr,off:5.2}).dep=1;}
    else if(S.ph==='arm'&&S.t>(S.big?40:26)){S.ph='armOut';S.t=0;svcDrop(S);svcArm(J,S);const g=S.av,tr=S.at;dvGo(g,S.aroute.slice().reverse(),14,()=>{scene.remove(g);scene.remove(tr);},{g:tr,off:-5.2}).dep=1;S.av=S.at=null;S.ph='close';S.t=0;}
    else if(S.ph==='close'&&S.t>.2&&!S.cl){S.cl=1;spClose(J.home);}
    else if(S.ph==='close'&&S.t>5){(S.M||[]).forEach(rmPerson);J.svc=null;dirAfterSvc(J);SVCJ.splice(i,1);ordUpd=1;}}}

/* ---- 기지 피탄 복구: 소방대 화재 진압 → 공병대대 패인 곳 메우기 · 재포장 */
const DMG=[],DMG_TXT={fire:'🔥 화재 · 소방대 출동',go:'🚒 소방차 출동 중',spray:'🚒 화재 진압 중',repair:'🚧 공병 출동 대기',eng:'🚧 공병대대 이동 중',fix:'🚧 공병 복구 중',done:'복구 완료'};
const patchM=M(0x6f706c,.95,0);
function dmgAdd(x,z,sc,em){if(Math.abs(x)>1800||z<-400||z>1150)return;DMG.push({x,z,sc,em,st:'fire',t:0});ordUpd=1;
  if(!dmgAdd.c||performance.now()-dmgAdd.c>8000){dmgAdd.c=performance.now();setTimeout(()=>radio('기지 소방대','소방대 출동! 피탄 지점 화재 진압 간다.'),2500);setTimeout(()=>radio('공병대대','공병대대 피해복구반 출동 대기. 진화되는 대로 복구 착수.'),5500);}}
function teamGo(T,D,v,onArr){T.job=D;T.out=true;let n=0;T.veh.forEach((V,i)=>{const p=V.g.position,na=T.veh.length,aa=.4+i*PI*2/na,tg=na>2?[D.x+Math.sin(aa)*14,D.z+Math.cos(aa)*14]:[D.x+(i?-11:11),D.z+9],pts=V.away?[[p.x,p.z],tg]:[[p.x,p.z],...(T.garage?[[p.x,100]]:[]),[p.x,TLZ],[tg[0],TLZ],tg],go=()=>dvGo(V.g,dvClean(pts),v,()=>{if(++n===T.veh.length)onArr();});
    if(T.garage&&!V.away){FSD.t=1;setTimeout(go,1700+i*350);}else go();V.away=true;});}   // 2026-12-10: 차고 셔터를 올리고 바로 출동, 이동은 평행 유도로(TLZ) 따라
const TLZ=146,dvClean=pts=>pts.filter((q,k)=>k===0||Math.hypot(q[0]-pts[k-1][0],q[1]-pts[k-1][1])>.5);
function teamHome(T){T.job=null;T.out=false;let n=0;T.veh.forEach(V=>{const p=V.g.position,[hx,hz]=V.home;V.away=false;
  if(T.garage){dvGo(V.g,dvClean([[p.x,p.z],[p.x,TLZ],[hx+14,TLZ],[hx+14,114],[hx+5,104],[hx-7,101.5]]),12,()=>{const d=dvGo(V.g,[[hx-7,101.5],[hx-2.5,99.5],[hx,94],[hx,hz]],3,()=>{V.g.rotation.y=0;if(++n===T.veh.length)FSD.t=0;});d.rev=true;});return;}   // 차고 앞에서 방향을 틀어 뒤로 들어가 앞을 보고 주차
  dvGo(V.g,dvClean([[p.x,p.z],[p.x,TLZ],[hx,TLZ],V.home]),12,()=>{V.g.rotation.y=0;});});}
function dmgTick(dt){for(const D of DMG)D.t+=dt;
  if(!FTEAM.job&&!DVS.some(d=>FTEAM.veh.some(V=>V.g===d.g))){const D=DMG.find(D=>D.st==='fire');if(D){D.st='go';teamGo(FTEAM,D,16,()=>{D.st='spray';D.sp=0;if(D.em)D.em.life=Math.min(D.em.life,D.em.t+16);radio('기지 소방대','현장 도착, 방수 개시!');});}
    else if(FTEAM.out&&!DMG.some(D=>D.st==='fire'))teamHome(FTEAM);}
  if(!ETEAM.job&&!DVS.some(d=>ETEAM.veh.some(V=>V.g===d.g))){const D=DMG.find(D=>D.st==='repair');if(D){D.st='eng';teamGo(ETEAM,D,11,()=>{D.st='fix';D.fx=0;radio('공병대대','현장 도착. 파편 제거 · 피탄 구덩이 메우기 시작.');});}
    else if(ETEAM.out&&!DMG.some(D=>D.st==='repair'))teamHome(ETEAM);}
  for(const D of DMG){
    if(D.st==='spray'){D.sp+=dt;D.a=(D.a||0)+dt;while(D.a>.05){D.a-=.05;for(const V of FTEAM.veh){const n=V.g.localToWorld(new THREE.Vector3(0,3.6,2.4)),tx=D.x+(Math.random()-.5)*8,tz=D.z+(Math.random()-.5)*8;
          puff(SMK,n.x,n.y,n.z,.5,2.6,1.2,.92,.95,1,(tx-n.x)/1.15,(1-n.y)/1.15+5.5,(tz-n.z)/1.15);}}
      if(D.sp>18){D.st='repair';FTEAM.job=null;radio('기지 소방대','화재 진압 완료. 잔불 없음 — 공병대대 투입 바람.');}}
    else if(D.st==='fix'){D.fx+=dt;D.b=(D.b||0)+dt;if(D.b>.35){D.b=0;puff(SMK,D.x+(Math.random()-.5)*12,1,D.z+(Math.random()-.5)*12,1.5,7,3,.55,.5,.42,(Math.random()-.5)*2,1.5,(Math.random()-.5)*2);}
      if(D.sc)D.sc.scale.setScalar(Math.max(.05,1-D.fx/36));
      if(D.fx>36){D.st='done';ETEAM.job=null;if(D.sc)scene.remove(D.sc);const pt=new THREE.Mesh(new THREE.CircleGeometry(7,20),patchM);pt.rotation.x=-PI/2;pt.position.set(D.x,.05,D.z);pt.receiveShadow=true;scene.add(pt);
        radio('공병대대','피해 복구 완료. 재포장 끝, 운용 재개 가능.');ordUpd=1;}}}
  for(let i=DMG.length-1;i>=0;i--)if(DMG[i].st==='done')DMG.splice(i,1);}

/* ---- 출격 취소 · 임무 변경 · 공역 대기 */
const canCancel=F=>F.st==='prep'||F.st==='scr'||(F.st==='dep'&&F.order.every(J=>!J.air&&!J.kin));
function cancelSortie(F,quiet){if(!F||!canCancel(F))return;ordUpd=1;F.stby=false;if(!quiet){radio('비행단장(나)',`${F.name}, 출격 취소! 전 기 주기 위치로 복귀하라.`);setTimeout(()=>radio(`${F.cs}1`,'출격 취소 수신. 원위치 복귀한다.'),1600);}
  const E=F.evt;if(E&&!E.res&&EV.cur===E){E.Fs=(E.Fs||[]).filter(G=>G!==F&&G.evt===E);if(!E.Fs.length){E.st='wait';E.F=null;}else E.F=E.Fs[0];}F.evt=null;if(F.mis0){F.mis=F.mis0;F.mis0=null;}F.klax=0;
  const stopEng=J=>{if(J.eng&&ac){const e=J.eng;e.pg.gain.setTargetAtTime(0,ac.currentTime,.8);setTimeout(()=>{try{e.o.nodes.forEach(n=>n.stop());}catch(x){}},4000);}J.eng=null;};
  if(F.engStop){F.engStop();F.engStop=null;}F.jets.forEach(stopEng);F.noSvc=true;F.req=null;
  for(const J of F.order){if(J.lcZ&&J.lcSlot>=0){if(J.lcZ.occ)lcFree(J);const C=J.lcZ.crew&&J.lcZ.crew[J.lcSlot>>1];if(C&&C.busy===J){C.busy=null;C.P.forEach(P=>{P.path=null;P.mode='idle';P.g.position.set(P.home[0],P.g.position.y,P.home[1]);P.g.rotation.y=P.hry;P.back=true;});}}}
  if(F.st==='prep'||F.st==='scr'){F.st='park';F.t=0;F.closed=0;F.reposed=0;F.jets.forEach(J=>{J.pilotIn=false;J.engT=null;ladder(J,true);});return;}
  F.st='cxl';F.t=0;F.order.forEach(J=>{const sp=J.sp||J.home;let D=null;try{D=sp.dep(depOpts(F,J.k));}catch(e){}const w=D?D.w:[[J.g.position.x,J.g.position.z]],P=J.m.path,p=J.g.position;
    let i=0;if(P&&P.ws)for(let k=0;k<w.length&&k<P.ws.length;k++)if(P.ws[k]<=J.s)i=k;const stop=sp.sh||sp.ai!=null?Math.min(2,w.length-1):1,rev=[[p.x,p.z,0,5]];
    for(let k=i;k>=stop;k--){const q=w[k];if(Math.hypot(q[0]-rev[rev.length-1][0],q[1]-rev[rev.length-1][1])>1)rev.push([q[0],q[1],0,k<=stop+1?3:8]);}
    if(rev.length<2)rev.push([p.x+Math.sin(J.g.rotation.y)*.5,p.z+Math.cos(J.g.rotation.y)*.5,0,1]);
    J.cxTow=sp.tow||{c:[w[0][0],w[0][1]],hd:w.length>1?Math.atan2(w[1][0]-w[0][0],w[1][1]-w[0][1]):J.g.rotation.y};
    J.cxNoTow=J.s<3;J.m.path=tTable(mkPath(rev));J.m.o={};J.s=0;J.v=Math.min(J.v,2);J.gates=null;J.waitG=null;J.done=false;J.act=true;J.goCall=true;});}
function chgList(F){return ['CAP','ESC','STRIKE','BOMB','RECON','AAR','MAR','ACM'].filter(k=>k!==F.mis&&misOK(k,F.ac)&&(k!=='STRIKE'||F.tgt||(F.op&&F.op.tgt)));}
function chgMis(F,k){if(!(F.st==='msn'||(F.st==='dep'&&F.order.every(J=>J.kin))))return;if(!chgList(F).includes(k))return;
  if(k==='STRIKE')F.tgt=F.tgt||F.op.tgt;if(F.alert&&!F.mis0)F.mis0=F.mis;if(F.evt&&F.evt.res)F.evt=null;
  const old=F.mis;F.mis=k;F.onSta=false;F.vid=false;F.staT=0;F.rcI=null;F.rcN=0;F.rcDone=false;F.aDone=false;F.aT=0;F.aK=-1;F.mr=0;F.acm=null;F.wcall=false;F.wantRTB=false;F.commit=null;F.escB=null;F.escCall=false;F.ingr=0;
  F.order.forEach(J=>{if(J.kin){J.tgt=null;J.runCall=false;J.relLap=-1;msnNav(F,J);}});ordUpd=1;
  radio('비행단장(나)',`${F.name}, 임무 변경 — ${MIS[old].s} 끝, ${MIS[k].n}(으)로 전환하라.`);setTimeout(()=>radio(`${F.cs}1`,`임무 변경 수신. ${MIS[k].s} 전환한다.`),1600);}
// 공역 대기(홀딩): 직접 관제 중 귀환 편대를 기지 서북서 8km 대기 공역에서 선회시킴 — 해제하면 이니셜 진입 요청
function holdToggle(F){if(!F||F.st!=='rtb')return;const L=F.order[0];ordUpd=1;
  if(!F.hold){F.hold=true;F.appr=false;F.req=null;const n=FLIGHTS.filter(G=>G.hold).length-1;F.hAlt=1500+n*300+(F.bomber?600:0);L.nav='circ';L.C={x:-8000,z:RWZ2-3500,r:2600,dir:1,alt:F.hAlt,amp:0,ph:0,v:F.bomber?165:185};
    radio('관제탑',`${F.cs} 편대, 기지 서북서 대기 공역에서 홀딩. 고도 ${Math.round(F.hAlt*3.281/100)*100}피트 유지, 다음 지시 대기.`);setTimeout(()=>radio(`${F.cs}1`,'홀딩 지시 수신, 대기 공역 선회.'),1500);}
  else{F.hold=false;F.L0hold=false;L.nav='pat';L.W=rtbW(F);radio('관제탑',`${F.cs} 편대, 홀딩 해제. 서쪽 이니셜 포인트로 진입하라.`);}}

/* ---- 지도 이름표: 움직이는 항공기 (예: 이글 편대 1호기) · 격납고 정비 상태 · 피탄 복구 현장 */
function liveLabels(){const out=[];
  for(const a of ACT){const F=a.F,J=a.J;if(!F)continue;out.push({n:`✈ ${F.name} ${(J.k??0)+1}호기${a.alt>30?` · ${Math.round(a.alt*3.281/100)*100}ft`:''}`,x:a.x,z:a.z,c:'ac'});}
  const jets=[...UNITS.map(U=>[U.J,U.label]),...ALERTF.flatMap(F=>F.jets.map(J=>[J,`알러트 ${J.cs}`]))];
  for(const [J,nm] of jets){if(!J||J.act)continue;const F=J.F,s=J.svc?SVC_PH[J.svc.ph]:F&&F.st==='prep'?`출격 준비 — ${PREP_TXT(F)}`:F&&F.st==='scr'?`🚨 비상출격 — ${PREP_TXT(F)}`:F&&F.st==='park'&&F.alert?null:null;if(!s)continue;const p=J.g.position;out.push({n:`${nm} · ${s}`,x:p.x,z:p.z,c:'sv'});}
  for(const D of DMG)out.push({n:DMG_TXT[D.st]||'피탄',x:D.x,z:D.z,c:'dm'});
  return out;}
function warTick(dt){if(!WAR.on||!st.started)return;dt=Math.min(dt,.1);if(st.playing){WAR.t+=dt;EV.next=1e9;const AIR=true;if(WAR.siren&&!AIR)sirenOff();   // 공습 · 적기 침투는 공군기지에 있을 때만 새로 일어남
    if(!WAR.raid&&AIR){WAR.raidT-=dt*WAR.mMul;if(WAR.raidT<=0){WAR.raidT=260+Math.random()*260;raidStart();}}
    if(!EV.cur&&AIR){WAR.airT-=dt*WAR.aMul;if(WAR.airT<=0){WAR.airT=330+Math.random()*300;if(evAlertF({ag:1})&&(Math.random()<.45||!(ALERTF.some(F=>F.st==='park'&&F.role!=='AG')||FLIGHTS.some(F=>F.mis==='CAP'&&F.st==='msn'))))evStart(true);   // 전시에도 공대지 · 공대함 돌발상황(적 함대 · 이동식 발사대 등)이 섞여 나옴
      else if(ALERTF.some(F=>F.st==='park')||FLIGHTS.some(F=>F.mis==='CAP'&&F.st==='msn'))airRaidStart();else WAR.airT=60;}}
    opTick(dt);raidTick(dt);interceptTick(dt);mslTick(dt);emitTick(dt);}
  poolTick(SMK,dt,false);poolTick(FIR,dt,true);burstTick(dt);warHud();
  if(WAR.shake>0){WAR.shake=Math.max(0,WAR.shake-dt*.8);const s=WAR.shake*.25;camera.position.x+=(Math.random()-.5)*s;camera.position.y+=(Math.random()-.5)*s;camera.position.z+=(Math.random()-.5)*s;}}

/* ---------- 매 프레임 운항 갱신 ---------- */
function updTraffic(dt){let near=1e9;const N=d=>{if(d<near)near=d;};dtG=dt;SIMT+=dt;heliTick(dt);armTick(dt);bayTick(dt);buildAct();gndDeconf();for(const a of ACT)recHist(a);
  for(const a of ACT){const J=a.J;J.trT=(J.trT||0)+dt;if(J.trT>(a.alt>3?3:1.2)){J.trT=0;(J.trail=J.trail||[]).push([a.x,a.z]);if(J.trail.length>7)J.trail.shift();}}
  bombTick(dt);svcTick(dt);dvTick(dt);dmgTick(dt);
  if(CTRL.crash){fxTick();return near;}
  for(const F of FLIGHTS)for(const J of F.jets)if(J.tow)towTick(J,dt);
  for(const F of FLIGHTS.slice()){F.t+=dt;tStopTick(F,dt);
    if(F.st==='scr'||F.st==='prep'){prepTick(F,dt);continue;}
    if(F.st==='park'){if(F.jets.some(J=>J.tow)){F.t=0;continue;}if(F.t>4&&!F.closed){F.closed=1;if(F.noSvc)F.jets.forEach(J=>spClose(J.home));if(F.onPark)F.onPark(F);}   // 문은 급유 · 재무장이 끝나야 닫힘
      if(F.t>14&&!F.reposed){F.reposed=1;F.jets.forEach(J=>{parkPose(J,J.home);ladder(J,true);if(!F.noSvc)svcStart(J);});F.noSvc=false;(F.tmpP||[]).forEach(rmPerson);F.tmpP=[];if(!F.alert)dissolve(F);}continue;}
    if(F.st==='cxl'){let all=true;   // 출격 취소: 지나온 유도로를 거꾸로 되짚어 입구까지 → 토잉카가 원래 자리로 밀어 넣음
      for(const J of F.order){if(J.tow){all=false;continue;}if(J.done)continue;all=false;N(stepJet(J,dt));const P=J.m.path,L=P[P.length-1][4];
        if(J.s>=L-.3){J.done=true;J.act=false;const tw=J.cxTow,p=J.g.position;if(J.cxNoTow||!tw)parkPose(J,J.home);else towStart(J,[p.x,p.z],tw.c,tw.hd,{fwd:tw.fwd,turn:!tw.fwd&&Math.cos(J.g.rotation.y-tw.hd)<0});}}
      if(all){F.st='park';F.t=0;F.closed=0;F.reposed=0;F.goCmd=false;F.lcGo=false;F.ms='';radio('지상 통제',`${F.cs} 편대 출격 취소 — 주기 위치 복귀 완료.`);}continue;}
    if(F.st==='dep'){if(!CTRL.manual)autoDep(F);
      for(const J of F.order){if(J.kin){N(airStep(J,dt));continue;}if(J.tow)continue;if(F.t<J.t0){N(poseAt(J.m,0,dt,0));continue;}N(stepJet(J,dt));stuckTick(J,dt);
        if(spDoor(J.sp)&&!J.doorShut&&J.s>J.sDoor)J.doorShut=true;if(!J.air&&J.s>=J.sAir){J.air=true;CTRL.ops++;}   // 문은 출격 뒤에도 열어 둔다 — 귀환해 주기한 뒤 닫음
        lcTick(F,J);if(J.waitG&&J.waitG!==J.lastReq){J.lastReq=J.waitG;reqAtGate(F,J);}
        if(J.s>=J.sKin){kinInit(J);msnNav(F,J);if(J.k===0)radio(`${F.cs}1`,`출발 관제 전환. ${MIS[F.mis].s} 공역으로 이동.`);}}
      if(F.tmpP&&F.tmpP.length&&F.t>32&&F.order.every(J=>J.doorShut||!spDoor(J.sp))){F.tmpP.forEach(rmPerson);F.tmpP=[];}
      if(F.engStop&&F.order.every(J=>J.air||J.kin)){F.engStop();F.engStop=null;}
      msnTick(F,dt);if(F.order.every(J=>J.kin)){F.st='msn';F.mt=0;}continue;}
    if(F.st==='msn'){F.mt+=dt;for(const J of F.order)if(!J.hid)N(airStep(J,dt));msnTick(F,dt);const B=MIS[F.mis].bingo;
      if(!F.joker&&F.mt>B-240){F.joker=true;radio(`${F.cs}1`,'조커 연료. 약 4분 후 빙고.');}if(F.mt>B)orderRTB(F,true);continue;}
    if(F.st==='rtb'){const L0=F.order[0],RW=L0.W;let bk=1;   // 귀환 비행은 시간을 빠르게: 서쪽 진입 지점까지 최대 6배, 돌아 들어오는 선회 구간 최대 3배, 이니셜 2.5km 앞부터 정상 속도
      if(L0.nav==='pat'&&RW&&L0.K){const q=RW.p[Math.min(RW.i,RW.p.length-1)],d=Math.hypot(L0.K.x-q[0],L0.K.z-q[1]);bk=RW.i===0?Math.max(1,Math.min(2.5,(d-1500)/1600)):Math.max(1,Math.min(2,(d-2500)/1500));}if(F.hold)bk=1;F.bk=bk;   // 예전엔 최대 6배로 빨리 감아 레이더 밖으로 순식간에 사라져 보였음
      for(const J of F.order)N(airStep(J,dt*bk));rtbTick(F,dt);continue;}
    if(F.st==='ret'){let done=true;const rj=F.order.filter(J=>!J.done),far=J=>!J.landed&&J.R&&(J.R.ovh?J.s<J.m.path.ws[J.R.iB]-4500:J.s<J.m.path.ws[J.R.iBase]-2500),rb=rj.length&&rj.every(far)?(rj[0].R.ovh?2:3.5):rj.every(J=>J.landed&&J.v<16)?2.2:1;   // 오버헤드는 이니셜 4.5km 앞부터 실제 속도   // 편대 전체를 같은 배율로(간격 유지): 기지 진입 전 3.5배, 착륙 후 택싱 2.2배
      for(const J of F.order){if(J.done)continue;done=false;const P=J.m.path,L=P[P.length-1][4],R=J.R,sTd=P.ws[R.td];
        if(!J.landed){if(!J.brk&&J.s>=P.ws[R.iB]){J.brk=true;if(J.k===0&&R.ovh)radio(J.cs,'브레이크.');}
          if(!J.baseCall&&J.s>=P.ws[R.iBase]){J.baseCall=true;radio(J.cs,`${R.ovh?'기어 다운, 베이스.':'최종접근 5마일, 기어 다운.'}${CTRL.manual&&!J.landClr?' 착륙 허가 요청.':''}`);}
          if(!J.landClr&&!CTRL.manual&&J.s>=P.ws[R.iBase]&&rwyClearLand(J))clrLand(F,true);
          if(!J.landClr&&J.s>=sTd-900){goAround(J);continue;}
          if(J.s>=sTd){J.landed=true;CTRL.ops++;if(spDoor(J.sp)&&!J.opened){J.opened=true;spOpen(J.sp);}}}
        if(J.tow)continue;N(stepJet(J,dt*rb));if(J.landed)stuckTick(J,dt);if(J.waitG&&J.waitG!==J.lastReq){J.lastReq=J.waitG;reqAtGate(F,J);}if(J.landed&&!CTRL.manual&&(J.waitG==='crossL'||J.waitG==='crossR'||J.waitG==='crossB')&&!F.clr[J.waitG])clrCrossX(F,J.waitG,true);if(J.landed){if(!J.lcEnt&&J.R&&J.R.iEnt!=null&&J.s>=J.m.path.ws[J.R.iEnt]-3)lcReslot(F,J);lcTick(F,J);}
        if(J.s>=L-.3){J.done=true;J.act=false;J.m.ab.forEach(c=>c.visible=false);if(J.sp.tow){const p=J.g.position,tw=J.sp.tow,turn=!tw.fwd&&Math.cos(J.g.rotation.y-tw.hd)<0;towStart(J,[p.x,p.z],tw.c,tw.hd,{fwd:tw.fwd,turn});radio('지상 통제',`${J.cs} 입구 정지. 토잉카 투입, ${tw.fwd?'격납고 안으로 견인':'돌려서 꼬리부터 후진 주기'}.`);}}}
      if(done){supUnload(F);F.st='park';F.t=0;F.evt=null;if(F.mis0){F.mis=F.mis0;F.mis0=null;}F.onSta=false;F.vid=false;F.rcI=null;F.rcN=0;F.rcDone=false;F.aDone=false;F.mr=0;F.closed=F.reposed=0;F.req=null;F.ms='';F.appr=false;F.holdCall=false;F.joker=false;F.wcall=false;F.acm=null;radio('관제탑',`${F.cs} 편대 주기 완료. 수고했다.`);}}}
  for(const F of FLIGHTS)for(const J of F.jets)eqTick(J,dt);landSpotTick();
  checkConflicts();
  return near;}
