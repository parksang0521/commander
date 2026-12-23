/* ---------- 무장 운용: 임무별 무장 · 탄약고 재고 · 수송기 보급 · 격납고 문 · 헬기 대대 작전 ----------
   - 편대에 임무를 내리면 임무와 표적 종류에 맞는 무장을 고르고(pickLoad), 탄약고 재고에서 그만큼 꺼낸다(재고가 모자라면 출격 불가).
   - 무장 차량은 탄약고(수송대대 서쪽 뒤 콘크리트 갱도)에 들렀다가 기체로 간다. 쏘거나 떨군 무장은 기체에서 사라지고, 남은 무장은 귀환 정비 때 탄약고로 돌아간다.
   - 수송기가 보급창(📦 목적지)에 다녀오면 화물을 탄약고로 옮겨 재고가 늘어난다. 재고는 캠페인 저장(f15camp)의 ammo에 함께 저장. */

/* ---- 새 무장 모양: AGM-88 HARM · AGM-65 매버릭 · 랙(LAU-88 · LAU-117 · LAU-118 · TER) · F-16 파일런 ---- */
function lathe(pts,mat,seg=24){const g=new THREE.LatheGeometry(pts.map(([r,z])=>new THREE.Vector2(r,z)),seg);g.rotateX(PI/2);const m=new THREE.Mesh(g,mat);return m;}
// 날개 한 장: pts = [바깥쪽 거리, 앞뒤] 다각형. r(동체 반경) 바깥에 붙이고 a만큼 축을 돌려 배치
function finX(G,mat,pts,z,r,n,a0,th=.012){for(let i=0;i<n;i++){const s=new THREE.Shape();s.moveTo(pts[0][0],pts[0][1]);pts.slice(1).forEach(p=>s.lineTo(p[0],p[1]));s.closePath();
  const geo=new THREE.ExtrudeGeometry(s,{depth:th,bevelEnabled:false});geo.translate(0,0,-th/2);const m=new THREE.Mesh(geo,mat);m.rotation.x=PI/2;m.position.set(r-.004,0,z);const h=new THREE.Group();h.rotation.z=a0+i*PI*2/n;h.add(m);G.add(h);}}
function bandAt(G,r,z,w,mat){const c=new THREE.Mesh(new THREE.CylinderGeometry(r+.003,r+.003,w,24,1,true),mat);c.rotation.x=PI/2;c.position.z=z;G.add(c);}
const WM={gray:M(0xb4b8b6,.5,.25),lgray:M(0xcfd2cf,.45,.2),dk:M(0x2e3236,.55,.45),glass:M(0x0f171d,.08,.6),yb:M(0xd9b21c,.55,.1),br:M(0x7a5631,.6,.1),rack:M(0x8d9398,.55,.4),wht:M(0xe4e5e0,.4,.1)};
const WMESH={};
function harmMesh(){const G=new THREE.Group(),R=.127;   // AGM-88 HARM: 길이 4.17m · 지름 25.4cm · 몸통 가운데 이중 삼각 날개 · 꼬리 조종익
  G.add(lathe([[0,2.085],[.03,2.05],[.065,1.94],[.095,1.76],[.117,1.56],[R,1.36]],WM.wht));G.add(lathe([[R,1.36],[R,-1.98],[.115,-2.06],[.085,-2.085]],WM.lgray));
  bandAt(G,R,1.18,.05,WM.yb);bandAt(G,R,-.35,.05,WM.br);
  finX(G,WM.lgray,[[0,.5],[.15,.26],[.44,-.24],[.44,-.36],[0,-.4]],.62,R,4,PI/4);finX(G,WM.lgray,[[0,.2],[.2,-.06],[.2,-.2],[0,-.2]],-1.82,R,4,PI/4);
  box(.06,.05,.12,WM.dk,0,R+.02,.5,G);box(.06,.05,.12,WM.dk,0,R+.02,-.5,G);return shadows(G);}
function mavMesh(){const G=new THREE.Group(),R=.1525;   // AGM-65 매버릭: 길이 2.49m · 지름 30.5cm · 유리 탐색기 돔 · 긴 삼각 날개
  G.add(lathe([[0,1.245],[.06,1.232],[.1,1.2],[.13,1.16],[.145,1.12]],WM.glass,24));G.add(lathe([[.145,1.12],[R,1.1],[R,-1.2],[.13,-1.245]],WM.gray));
  bandAt(G,R,.62,.05,WM.yb);bandAt(G,R,-.25,.05,WM.br);
  finX(G,WM.gray,[[0,.5],[.21,-.38],[.21,-.52],[0,-.55]],-.6,R,4,PI/4);finX(G,WM.dk,[[0,.08],[.13,-.03],[.13,-.09],[0,-.09]],-1.14,R,4,PI/4);
  box(.06,.05,.1,WM.dk,0,R+.02,.35,G);box(.06,.05,.1,WM.dk,0,R+.02,-.35,G);return shadows(G);}
function rackMesh(k){const G=new THREE.Group();
  if(k==='LAU88'){box(.26,.16,1.9,WM.rack,0,-.08,0,G);for(const s of[-1,1]){const a=box(.16,.06,1.7,WM.rack,s*.2,-.15,0,G);a.rotation.z=s*.55;}box(.12,.08,1.7,WM.rack,0,-.2,0,G);}
  else if(k==='TER'){box(.22,.14,1.5,WM.rack,0,-.07,0,G);for(const s of[-1,1]){const a=box(.14,.06,1.2,WM.rack,s*.16,-.13,0,G);a.rotation.z=s*.6;}}
  else{box(.13,.13,k==='LAU118'?2.2:1.8,WM.rack,0,-.065,0,G);}   // LAU-117 · LAU-118 단일 레일
  return shadows(G);}
function wpn(t){if(t==='AGM88'||t==='AGM65'){if(!WMESH[t])WMESH[t]=t==='AGM88'?harmMesh():mavMesh();return WMESH[t].clone(true);}
  if(t==='TAURUS')return taurusMesh();if(!TPL[t])return null;return buildWeapon(t);}
const WBB={};
function wbox(t){if(WBB[t])return WBB[t];const m=wpn(t);if(!m)return null;m.updateMatrixWorld(true);return WBB[t]=new THREE.Box3().setFromObject(m);}
// 무장 m을 (x, 윗면 y, z)에 매달기: 모양 상자의 윗면을 ytop에 맞춤
function hangW(g,t,x,ytop,z,o={}){const m=wpn(t),bb=wbox(t);if(!m||!bb)return null;m.position.set(x-(bb.min.x+bb.max.x)/2,ytop-bb.max.y,z-(bb.min.z+bb.max.z)/2);if(o.rz)m.rotation.z=o.rz;
  m.userData.wt=t;m.userData.ag=AG_T.has(t);if(o.trn)m.userData.trn=1;g.add(m);return m;}
const AG_T=new Set(['GBU12','GBU24','GBU31','GBU57','MK82','MK84','TAURUS','AGM65','AGM88']),AA_T=new Set(['AIM9','AIM120']);
const WNAME={AIM120:'AIM-120 중거리 공대공',AIM9:'AIM-9 단거리 공대공',MK82:'Mk-82 500lb 폭탄',MK84:'Mk-84 2000lb 폭탄',GBU12:'GBU-12 레이저 유도폭탄',GBU24:'GBU-24 레이저 유도폭탄',GBU31:'GBU-31 2000lb JDAM',TAURUS:'타우러스 순항미사일',AGM65:'AGM-65 매버릭',AGM88:'AGM-88 대레이더 미사일',PAC3:'패트리어트 PAC-3 요격탄'};
const WSHORT={AIM120:'AIM-120',AIM9:'AIM-9',MK82:'Mk-82',MK84:'Mk-84',GBU12:'GBU-12',GBU24:'GBU-24',GBU31:'JDAM',GBU57:'GBU-57',TAURUS:'타우러스',AGM65:'매버릭',AGM88:'HARM',PAC3:'PAC-3'};

/* ---- 기종별 무장 구성: 이름 · 소모 수량(재고 계산) ---- */
Object.assign(PRESET.f15e,{AA:'공대공 CAP (AIM-120×4 · AIM-9×2 · 날개 연료탱크×2)',JDAM:'폭격 (2,000lb JDAM×2 · AIM-120×2 · AIM-9×2 · 연료탱크×2)',MK82:'기지 폭격 (Mk-82 500lb×12 · 공대공×4 · 연료탱크×2)',
  LGB:'갱도 정밀타격 (GBU-12 레이저 유도×4 · 공대공×4 · 연료탱크×2)',SEAD:'방공망 제압 (AGM-88 HARM×2 · 공대공×4 · 중앙 연료탱크)',ASH:'대함 · 대기갑 (AGM-65 매버릭×6 · 공대공×4 · 중앙 연료탱크)',
  AG:'심층 타격 (타우러스×2 · JDAM×4 · 공대공×4)',CAS:'근접지원 (GBU-12×6 · AIM-9×2 · 중앙 연료탱크)'});
{const o=PRESET.f15e,k=['AA','JDAM','MK82','LGB','SEAD','ASH','AG','CAS','TR','NONE'],c={};k.forEach(q=>c[q]=o[q]);for(const q in o)delete o[q];Object.assign(o,c);}
PRESET.f16={AA:'공대공 CAP (AIM-120×4 · AIM-9×2 · 연료탱크×2)',JDAM:'폭격 (2,000lb JDAM×2 · 공대공×4 · 연료탱크×2)',MK82:'기지 폭격 (Mk-82×6 · 공대공×4 · 연료탱크×2)',LGB:'갱도 정밀타격 (GBU-12 레이저 유도×4 · 공대공×4 · 연료탱크×2)',
  SEAD:'방공망 제압 (AGM-88 HARM×2 · 공대공×4 · 연료탱크×2)',ASH:'대함 · 대기갑 (AGM-65 매버릭×4 · 공대공×4 · 연료탱크×2)',TR:'기본 (날개 연료탱크×2)',NONE:'무장 해제'};
const LOADC={f15e:{AA:{AIM120:6,AIM9:2},JDAM:{GBU31:2,AIM120:2,AIM9:2},MK82:{MK82:12,AIM120:2,AIM9:2},LGB:{GBU12:4,AIM120:2,AIM9:2},SEAD:{AGM88:2,AIM120:2,AIM9:2},ASH:{AGM65:6,AIM120:2,AIM9:2},AG:{TAURUS:2,GBU31:4,AIM120:2,AIM9:2},CAS:{GBU12:6,AIM9:2}},
  f16:{AA:{AIM120:4,AIM9:2},JDAM:{GBU31:2,AIM120:2,AIM9:2},MK82:{MK82:6,AIM120:2,AIM9:2},LGB:{GBU12:4,AIM120:2,AIM9:2},SEAD:{AGM88:2,AIM120:2,AIM9:2},ASH:{AGM65:4,AIM120:2,AIM9:2}},
  f22:{AA:{AIM120:6}},f35:{AA:{AIM120:4},AG:{GBU31:2,AIM120:2}},f18:{AA:{AIM120:4,AIM9:2},AG:{GBU12:4,AIM9:2}},b52:{BOMB:{GBU31:12,MK82:27}},b1b:{BOMB:{GBU31:24}},b2:{BOMB:{GBU31:16},MOP:{GBU57:2}}};   // 2026-12-08: B-52 날개 JDAM 12 + 폭탄창 Mk-82 27 · B-1B JDAM 24 · B-2 JDAM 16 또는 GBU-57 2
const AAMIS=new Set(['CAP','ESC','TESC','AAR','INT','STK','CAPR']);
// 임무 + 표적 종류 → 무장 구성
function pickLoad(ac,mis,O){const tt=O&&O.tgt&&O.tgt.ty;
  if(BOMB_T.has(ac))return mis==='STRIKE'||mis==='BOMB'?(ac==='b2'&&(O&&O.mop||['cmd','msl'].includes(tt))?'MOP':'BOMB'):null;   // B-2: 지휘소 · 미사일 기지 같은 지하 표적엔 초대형 벙커버스터
  if(ac==='f22')return AAMIS.has(mis)?'AA':'NONE';
  if(ac==='f35')return mis==='STRIKE'||mis==='BOMB'||mis==='MAR'?'AG':AAMIS.has(mis)?'AA':'NONE';
  if(ac==='f18')return mis==='STRIKE'||mis==='BOMB'?'AG':AAMIS.has(mis)?'AA':null;
  if(ac!=='f15e'&&ac!=='f16')return null;
  if(AAMIS.has(mis))return 'AA';if(mis==='ACM'||mis==='RECON')return 'TR';if(mis==='MAR')return 'ASH';if(mis==='BOMB')return ac==='f15e'?'CAS':'LGB';
  if(mis==='STRIKE')return ({air:'MK82',art:'LGB',mlrs:'LGB',sam:'SEAD',rad:'SEAD',nav:'ASH',army:ac==='f16'?'ASH':'CAS',msl:ac==='f15e'?'AG':'JDAM',cmd:ac==='f15e'?'AG':'JDAM',dep:'JDAM'})[tt]||'JDAM';
  return 'TR';}
const loadNeed=(ac,k)=>(LOADC[ac]&&LOADC[ac][k])||{};
function loadName(ac,k){if(!k)return '—';const BN={b52:'날개 파일런 2,000lb JDAM×12 · 폭탄창 Mk-82(500lb)×27',b1b:'폭탄창 2,000lb JDAM×24',b2:'폭탄창 2,000lb JDAM×16'};if(k==='MOP')return '폭탄창 GBU-57 MOP 초대형 벙커버스터×2';if(k==='BOMB'&&BN[ac])return BN[ac];if(k==='BOMB'){const n=loadNeed(ac,k);return '폭탄창 '+Object.keys(n).map(t=>`${WSHORT[t]}×${n[t]}`).join(' · ');}return (PRESET[ac]&&PRESET[ac][k])||(ac==='f18'?(k==='AA'?'공대공 (AIM-120×4 · AIM-9×2)':'공대지 (GBU-12×4 · AIM-9×2)'):k);}

/* ---- F-16 스테이션 (기체 기준 좌표, 기수 +z): 날개 아래면 높이를 모델에서 재어 둔 값 ---- */
const F16S={tip:{x:4.82,z:-2.45,y:1.95},s2:{x:3.85,z:-2.45,y:1.94},s3:{x:3.0,z:-2.2,y:1.96},s4:{x:2.1,z:-1.3,y:2.02}};
const f16PylM=M(0x8a9096,.5,.3);
function f16Pyl(g,x,st,h,len){const p=box(.11,h,len,f16PylM,x,st.y-h/2,st.z+.1,g);p.userData.rack=1;p.castShadow=true;return st.y-h;}
function f16Load(g,key){if(key==='NONE')return;const L=key!=='TR';
  for(const sd of[-1,1]){const S=F16S;
    // 4 · 6번: 370갤런 연료탱크 (모든 구성)
    {const y=f16Pyl(g,sd*S.s4.x,S.s4,.44,1.7),t=wpn('TANK');t.scale.set(.93,.93,.86);t.position.set(sd*2.1,1.29,-1.0);t.userData.wt='TANK';g.add(t);}
    if(!L)continue;
    // 1 · 9번(날개 끝 레일): AIM-120 · 2 · 8번: AIM-9 (LAU-129 레일)
    {const r=box(.08,.14,2.5,WM.rack,sd*4.8,1.86,S.tip.z+.55,g);r.userData.rack=1;hangW(g,'AIM120',sd*4.97,1.86+.29,S.tip.z+.6);}   // 2026-12-08: 날개 끝 LAU-129 레일 옆에 붙음 (예전엔 날개 밑에 매달림)
    {const y=f16Pyl(g,sd*S.s2.x,S.s2,.2,1.1);const r=box(.09,.08,2.2,WM.rack,sd*S.s2.x,y-.04,S.s2.z+.5,g);r.userData.rack=1;hangW(g,'AIM9',sd*S.s2.x,y-.06,S.s2.z+.5);}
    // 3 · 7번: 임무 무장
    const y3=f16Pyl(g,sd*S.s3.x,S.s3,.34,1.6),x3=sd*S.s3.x,z3=S.s3.z+.25;
    if(key==='AA'){const r=box(.09,.08,2.2,WM.rack,x3,y3-.04,z3+.3,g);r.userData.rack=1;hangW(g,'AIM120',x3,y3-.06,z3+.3);}
    else if(key==='JDAM')hangW(g,'GBU31',x3,y3,z3);
    else if(key==='SEAD'){const r=rackMesh('LAU118');r.position.set(x3,y3,z3+.4);r.userData.rack=1;g.add(r);hangW(g,'AGM88',x3,y3-.12,z3+.4);}
    else if(key==='MK82'||key==='LGB'){const t=key==='MK82'?'MK82':'GBU12',r=rackMesh('TER');r.position.set(x3,y3,z3);r.userData.rack=1;g.add(r);
      if(t==='MK82')hangW(g,t,x3,y3-.16,z3);const k=t==='MK82'?.23:.27;for(const s of[-1,1])hangW(g,t,x3+s*k,y3-.06,z3,{rz:-s*.5});}
    else if(key==='ASH'){const r=rackMesh('LAU88');r.position.set(x3,y3,z3+.2);r.userData.rack=1;g.add(r);for(const s of[-1,1])hangW(g,'AGM65',x3+s*.3,y3-.1,z3+.2,{rz:-s*.6});}}}
/* ---- F-15K 추가 구성: 레일 공대공 · 날개/중앙 연료탱크 · CFT(컨포멀 탱크) · 날개 파일런 랙 ---- */
function f15Add(g,n){if(STORE[n]){const q=STORE[n].clone(true);q.visible=true;q.userData.wt=n;q.traverse(m=>{if(m.isMesh)m.castShadow=true;});g.add(q);snug(g,q,'f15e|'+n);return q;}}
function f15Rack(g,pyl,rk,t,list){const c=storeC(pyl),bb=new THREE.Box3().setFromObject(STORE[pyl]),top=bb.max.y-(jetRoot?jetRoot.position.y:0);
  const r=rackMesh(rk);r.position.set(c.x,top,c.z+.2);r.userData.rack=1;g.add(r);snug(g,r,'rk|'+rk+'|'+pyl);const dy=SNUG['rk|'+rk+'|'+pyl]||0;
  list.forEach(([dx,dyy,rz])=>hangW(g,t,c.x+dx,top+dy+dyy,c.z+.2,{rz}));}
function f15Load(g,key){const rails=()=>['aim9-l1','aim120-l2','aim120-r1','aim9-r2'].forEach(n=>f15Add(g,n)),wt=()=>['tank-l','tank-r'].forEach(n=>f15Add(g,n));
  if(key==='JDAM'){wt();rails();['gbu12-lc2','gbu12-rc2'].forEach(n=>addStore(g,'GBU31',n,-.09));}
  else if(key==='MK82'){wt();rails();['mk82-lc1','mk82-lc2','mk82-lc3','mk82-rc1','mk82-rc2','mk82-rc3'].forEach(n=>{f15Add(g,n);   // CFT 아래 줄 6발 + 바깥 줄 6발 = 12발
      const c=storeC(n),sd=c.x>0?1:-1,m=hangW(g,'MK82',c.x+sd*.4,c.y+.38,c.z);});}
  else if(key==='LGB'){wt();rails();['gbu12-lc1','gbu12-lc3','gbu12-rc1','gbu12-rc3'].forEach(n=>f15Add(g,n));}
  else if(key==='SEAD'){f15Add(g,'tank-c');rails();['tank-l','tank-r'].forEach(p=>f15Rack(g,p,'LAU118','AGM88',[[0,-.12,0]]));}
  else if(key==='ASH'){f15Add(g,'tank-c');rails();['tank-l','tank-r'].forEach(p=>f15Rack(g,p,'LAU88','AGM65',[[-.3,-.1,.6],[.3,-.1,-.6],[0,-.22,0]]));}}
// 공통 진입점 (models.js의 원래 장착은 setLoadout0)
function setLoadout(g,type,key){if(type==='f16'||(type==='f15e'&&['JDAM','MK82','LGB','SEAD','ASH'].includes(key))){
    for(let i=g.children.length-1;i>0;i--){const c=g.children[i];if(c.userData.doors||c.userData.keep||c.isSprite)continue;g.remove(c);}g.userData.load=key;
    if(type==='f16'){g.userData.f16t=1;f16Load(g,key);}else f15Load(g,key);}
  else setLoadout0(g,type,key);
  // 무장 종류 표시(발사 · 투하 · 재고 계산용)
  for(let i=1;i<g.children.length;i++){const c=g.children[i],w=c.userData.wt;if(!w||c.userData.rack)continue;const t=/^aim9/i.test(w)?'AIM9':/^aim120/i.test(w)?'AIM120':/gbu12/i.test(w)?'GBU12':/gbu24/i.test(w)?'GBU24':/gbu31/i.test(w)?'GBU31':/mk82/i.test(w)?'MK82':/mk84/i.test(w)?'MK84':/tank/i.test(w)?'TANK':w;
    c.userData.wt=t;c.userData.ag=AG_T.has(t);if(key==='TR'&&t==='AIM9')c.userData.trn=1;}
  g.traverse(q=>{if(q.isMesh){q.castShadow=true;q.receiveShadow=true;}});}

/* ---- 탄약고 재고 ---- */
const STOCK0={AIM120:96,AIM9:64,MK82:480,MK84:48,GBU12:96,GBU24:24,GBU31:240,GBU57:8,TAURUS:12,AGM65:48,AGM88:24,PAC3:64};   // 최대 한도 없음 (보급하면 계속 늘어남)
STOCK=Object.assign({},STOCK0,(CAMP&&CAMP.ammo)||{});
function stkSave(){depBoard();ordUpd=1;try{campSave();}catch(e){}}
function stkHas(need){const miss=[];for(const t in need)if((STOCK[t]||0)<need[t])miss.push(`${WSHORT[t]} ${need[t]-(STOCK[t]||0)}발`);return miss;}
function stkAdd(o,s=1){for(const t in o)if(STOCK[t]!=null)STOCK[t]=Math.max(0,(STOCK[t]||0)+s*o[t]);}
const addN=(a,b)=>{const o=Object.assign({},a);for(const t in b)o[t]=(o[t]||0)+b[t];return o;};
// 출격 명령 때: 기체마다 무장 구성을 정하고 재고에서 꺼냄 (기체에 남아 있던 실탄은 먼저 반납). 모자라면 false
function armPlan(us,mk,O){const ty=us[0].type,key=pickLoad(ty,mk,O);if(!key)return true;const per=loadNeed(ty,key);let tot={},back={};
  us.forEach(u=>{tot=addN(tot,per);back=addN(back,u.J.g.userData.ammo||{});});
  const avail=addN(STOCK,back),miss=[];for(const t in tot)if((avail[t]||0)<tot[t])miss.push(`${WSHORT[t]} ${tot[t]-(avail[t]||0)}발`);
  if(miss.length){radio('탄약정비중대',`단장님, 탄약 재고 부족 — ${miss.join(' · ')} 모자랍니다. ${ANAME[ty]} ${loadName(ty,key).split(' (')[0]} 무장 불가. 수송기 보급 작전이 필요합니다.`);toast(`🧨 탄약 부족: ${miss.join(' · ')} — 📦 수송 임무로 보급 필요`);return false;}
  us.forEach(u=>{const g=u.J.g;stkAdd(g.userData.ammo||{});stkAdd(per,-1);g.userData.ammo=Object.assign({},per);g.userData.lk=key;u.J.amm=null;});stkSave();return true;}
// 쏘거나 떨군 무장 1발 소모
function ammoUse(J,t,n=1){const a=J.g.userData.ammo;if(!a||!t)return;if(t==='BOMB'){for(const k in a)if(AG_T.has(k)){a[k]=Math.max(0,a[k]-n);return;}return;}if(a[t]!=null)a[t]=Math.max(0,a[t]-n);}
// 귀환 정비 때: 남은 실탄을 탄약고로 반납
function ammoReturn(g){const a=g.userData.ammo;if(a){stkAdd(a);g.userData.ammo=null;stkSave();}g.userData.lk=null;}
// 알러트기: 정비 때 남은 탄 반납 후 같은 구성으로 다시 채움 (모자라면 빈 채로)
function alertRearm(g){const key=g.userData.load||'AA';ammoReturn(g);const need=loadNeed('f15e',key),miss=stkHas(need);
  if(miss.length){setLoadout(g,'f15e','TR');radio('탄약정비중대',`알러트기 재무장 불가 — ${miss.join(' · ')} 부족. 보급이 시급합니다.`);return;}
  stkAdd(need,-1);g.userData.ammo=Object.assign({},need);setLoadout(g,'f15e',key);g.userData.lk=key;stkSave();}
// 기체 관리 창에서 직접 바꿀 때
function armSwap(g,ty,key){const need=loadNeed(ty,key),back=g.userData.ammo||{},avail=addN(STOCK,back),miss=[];for(const t in need)if((avail[t]||0)<need[t])miss.push(`${WSHORT[t]} ${need[t]-(avail[t]||0)}발`);
  if(miss.length){toast(`🧨 재고 부족: ${miss.join(' · ')}`);return false;}stkAdd(back);stkAdd(need,-1);g.userData.ammo=Object.assign({},need);setLoadout(g,ty,key);stkSave();return true;}
// 공대공 미사일 발사: 기체에 달린 실탄 하나를 숨기고 그 자리에서 발사
function aamPick(J,ir){const L=J.g.children.filter(c=>c.visible&&AA_T.has(c.userData.wt)&&!c.userData.trn);if(!L.length)return null;const pref=ir?'AIM9':'AIM120';const m=L.find(c=>c.userData.wt===pref)||L[0];m.visible=false;ammoUse(J,m.userData.wt);return m;}
function aamCount(J){const L=J.g.children.filter(c=>c.visible&&AA_T.has(c.userData.wt)&&!c.userData.trn).length;const a=J.g.userData.ammo;return L||(a?(a.AIM120||0)+(a.AIM9||0):0);}
// 패트리어트 재장전: 탄약고 PAC-3에서 꺼내 발사대를 채움
function pacReload(){const need=Math.max(0,32-WAR.ammo),n=Math.min(need,STOCK.PAC3||0);WAR.ammo+=n;STOCK.PAC3-=n;WAR.noAmmo=0;stkSave();
  radio('패트리어트 포대',n>=need?`요격탄 재장전 완료 (탄약고에서 PAC-3 ${n}발 수령, 남은 예비탄 ${STOCK.PAC3}발).`:n>0?`예비탄 부족 — PAC-3 ${n}발만 재장전. 발사대 ${WAR.ammo}/32발. 보급이 필요합니다!`:'탄약고에 PAC-3 예비탄이 없습니다! 재장전 불가 — 수송기 보급 필요!');}

/* ---- 탄약고: 수송대대 서쪽 뒤 · 흙으로 덮은 콘크리트 갱도 2개 (폭탄고 · 미사일고) ---- */
const DEP={x:712,z:-52,fz:-36,d:0,dT:0,doors:[],board:null};
{const X=DEP.x,FZ=DEP.fz,con=M(0xa8a59c,.88,0),conD=M(0x8b8880,.9,0),earth=M(0x5d6a3e,1,0),steel=M(0x5b6268,.5,.55),dark=new THREE.MeshBasicMaterial({color:0x07080a});
  // 흙 덮개(앞이 수직인 사다리꼴 둔덕): 폭 46 · 깊이 26 · 높이 8.5
  const sh=new THREE.Shape();sh.moveTo(-23,0);sh.lineTo(23,0);sh.lineTo(15,8.5);sh.lineTo(-15,8.5);sh.closePath();
  const mg=new THREE.ExtrudeGeometry(sh,{depth:24,bevelEnabled:false}),mound=new THREE.Mesh(mg,earth);mound.position.set(X,0,FZ-25);mound.castShadow=mound.receiveShadow=true;scene.add(mound);
  const bk=new THREE.Mesh(new THREE.PlaneGeometry(30,9),earth);bk.position.set(X,4,FZ-25);bk.rotation.y=PI;scene.add(bk);
  // 앞 콘크리트 옹벽(헤드월) + 갱도 입구 2개(폭 7 · 높이 5.6)
  const HW=36,HH=8.8,T=1.2,ox=[-8.5,8.5],ow=7,oh=5.6,wz=FZ-T/2;
  box(HW/2-8.5-ow/2,HH,T,con,X-(HW/2+8.5+ow/2)/2,HH/2,wz);box(HW/2-8.5-ow/2,HH,T,con,X+(HW/2+8.5+ow/2)/2,HH/2,wz);box(17-ow,HH,T,con,X,HH/2,wz);
  for(const o of ox){box(ow,HH-oh,T,con,X+o,oh+(HH-oh)/2,wz);const rc=box(ow,oh,10,dark,X+o,oh/2,FZ-T-5);
    const fr=box(ow+.6,.5,.3,conD,X+o,oh+.25,FZ+.12);box(.3,oh,.3,conD,X+o-ow/2-.15,oh/2,FZ+.12);box(.3,oh,.3,conD,X+o+ow/2+.15,oh/2,FZ+.12);
    // 강철 방폭문 2짝 (옆으로 밀려 열림) + 노랑 · 검정 띠
    const stripe=canvasTex(128,64,(q,w,h)=>{q.fillStyle='#1a1a1a';q.fillRect(0,0,w,h);q.fillStyle='#e3b21f';for(let i=-2;i<8;i++){q.beginPath();q.moveTo(i*20,h);q.lineTo(i*20+10,h);q.lineTo(i*20+30,0);q.lineTo(i*20+20,0);q.fill();}});
    for(const s of[-1,1]){const L=new THREE.Group();L.position.set(X+o+s*ow/4,0,FZ+.45);scene.add(L);box(ow/2,oh,.35,steel,0,oh/2,0,L);for(let k=1;k<5;k++)box(ow/2-.1,.06,.06,M(0x4a5056,.5,.6),0,k*oh/5,.2,L);
      const st=new THREE.Mesh(new THREE.PlaneGeometry(ow/2,.45),M(0xffffff,.6,.1,{map:stripe}));st.position.set(0,.3,.18);L.add(st);DEP.doors.push({L,s,x0:X+o+s*ow/4,w:ow/2});L.traverse(q=>{if(q.isMesh){q.castShadow=true;q.receiveShadow=true;}});}
    // 입구 위 경고등 · 등화
    const lp=box(.5,.18,.3,M(0xfff2d0,.4,0,{emissive:0xffe2a0,emissiveIntensity:.9}),X+o,oh+.75,FZ+.2);lp.userData.lamp=1;
    // 1.1급 폭발물 표지(주황 마름모)
    const hz=canvasTex(128,128,(q,w,h)=>{q.fillStyle='rgba(0,0,0,0)';q.clearRect(0,0,w,h);q.save();q.translate(w/2,h/2);q.rotate(PI/4);q.fillStyle='#f07a12';q.fillRect(-42,-42,84,84);q.strokeStyle='#111';q.lineWidth=4;q.strokeRect(-38,-38,76,76);q.restore();q.fillStyle='#111';q.font='bold 34px sans-serif';q.textAlign='center';q.fillText('1.1',w/2,h/2+12);});
    const hp=new THREE.Mesh(new THREE.PlaneGeometry(1.3,1.3),new THREE.MeshBasicMaterial({map:hz,transparent:true}));hp.position.set(X+o+ow/2+1.3,3.2,FZ+.02);scene.add(hp);}
  box(HW+.4,.5,T+.4,conD,X,HH+.25,wz);   // 위 턱
  // 양쪽 날개벽(흙막이) · 지붕 환기구 · 피뢰침
  for(const s of[-1,1]){const w=box(10,5,.8,con,X+s*(HW/2+3.6),2.5,FZ+3.2);w.rotation.y=s*.62;w.castShadow=true;}
  for(const o of ox){const v=cyl(.45,.45,1.6,conD,12);v.position.set(X+o,9.1,FZ-14);scene.add(v);box(1.2,.15,1.2,steel,X+o,9.95,FZ-14);}
  for(const s of[-1,1]){const p=cyl(.06,.09,9,steelM,6);p.position.set(X+s*16,8.5+4.5-4,FZ-24);scene.add(p);}
  // 앞마당 콘크리트 · 차량 정차선
  pave(X,FZ+10.5,40,21,concMat(40,21),-.02);line(X-8.5,FZ+1,X-8.5,FZ+20,.15,yLineM,-.012);line(X+8.5,FZ+1,X+8.5,FZ+20,.15,yLineM,-.012);
  // 이름판 · 재고 전광판(바뀔 때마다 다시 그림)
  const nt=canvasTex(512,96,(q,w,h)=>{q.fillStyle='#1f3a24';q.fillRect(0,0,w,h);q.fillStyle='#fff';q.font='bold 40px sans-serif';q.textAlign='center';q.fillText('탄약고 · 제7 탄약정비중대',w/2,48);q.font='24px sans-serif';q.fillText('① 폭탄고   ② 미사일고   · 화기 엄금 ·',w/2,84);});
  const nm=new THREE.Mesh(new THREE.PlaneGeometry(9,1.7),new THREE.MeshBasicMaterial({map:nt}));nm.position.set(X,7.1,FZ+.02);scene.add(nm);
  const bc=document.createElement('canvas');bc.width=512;bc.height=320;const bt=new THREE.CanvasTexture(bc);bt.encoding=THREE.sRGBEncoding;DEP.board={c:bc,t:bt};
  const bd=new THREE.Mesh(new THREE.PlaneGeometry(3.6,2.25),new THREE.MeshBasicMaterial({map:bt}));bd.position.set(X+HW/2+5.2,1.9,FZ+5.6);bd.rotation.y=-.62;scene.add(bd);
  box(.12,1.1,.12,steelM,X+HW/2+4.2,.55,FZ+6.3);box(.12,1.1,.12,steelM,X+HW/2+6.1,.55,FZ+5.0);
  extBoxes.push([X-23,X+23,FZ-25,FZ+.6]);
  interact.push({kind:'depot',pos:new THREE.Vector3(X,1.45,FZ+3)});}
function depBoard(){const B=DEP.board;if(!B)return;const q=B.c.getContext('2d'),w=B.c.width,h=B.c.height;q.fillStyle='#0d1410';q.fillRect(0,0,w,h);q.fillStyle='#9fe3a8';q.font='bold 30px sans-serif';q.fillText('탄약 재고 현황',16,36);
  q.font='24px sans-serif';Object.keys(STOCK0).forEach((t,i)=>{const x=16+(i%2)*250,y=74+Math.floor(i/2)*44,low=STOCK[t]<STOCK0[t]*.25;q.fillStyle=low?'#ff8a7a':'#e8f2ea';q.fillText(`${WSHORT[t]}`,x,y);q.textAlign='right';q.fillText(`${STOCK[t]}`,x+220,y);q.textAlign='left';});B.t.needsUpdate=true;}
function depTick(dt){let near=false;for(const d of DVS){if(!d.dep)continue;const p=d.g.position;if(Math.abs(p.x-DEP.x)<20&&p.z<DEP.fz+40)near=true;}DEP.dT=near?1:0;
  if(DEP.d!==DEP.dT){DEP.d=Math.max(0,Math.min(1,DEP.d+Math.sign(DEP.dT-DEP.d)*dt/5));for(const D of DEP.doors)D.L.position.x=D.x0+D.s*D.w*.98*DEP.d;}}
function stockLine(){return Object.keys(STOCK0).map(t=>`<span style="white-space:nowrap;margin-right:10px;color:${STOCK[t]<STOCK0[t]*.25?'#ff8a7a':'#dfe8ee'}">${WSHORT[t]} <b>${STOCK[t]}</b></span>`).join(' ');}
function depAct(){return {txt:`<kbd>E</kbd>탄약고 — ${Object.keys(STOCK0).map(t=>`${WSHORT[t]} ${STOCK[t]}`).join(' · ')}`,run:toggleSit};}
// 탄약고 → 기체 경로 (무장 차량): 탄약고 앞마당 → 수송기 계류장 서쪽 길 → 평행 유도로 → 기체 출발 경로를 거꾸로
function depRoute(J,front){const r=lotRoute(J,null,front,[[DEP.x,DEP.fz+4],[DEP.x,DEP.fz+24],[702,62],[702,TWZ]]);return r;}
function armKind(J){const g=J&&J.g,lk=g&&g.userData.lk,a=g&&g.userData.ammo||{};if(lk==="AA"||J.type==="f22")return "msl";const ks=Object.keys(a).filter(t=>a[t]>0);if(ks.some(t=>/^(GBU|MK)/.test(t)))return "bomb";return ks.some(t=>/^AIM/.test(t))?"msl":"bomb";}   // 2026-12-10: 공대공 무장이면 AIM-120을 실은 차량, 폭탄이 있으면 JDAM 차량
function armVeh(route,v,onEnd,k){const g=loaderVeh(k),tr=bombTrailer(k);g.position.set(route[0][0],0,route[0][1]);tr.position.copy(g.position);const d=dvGo(g,route,v,()=>onEnd&&onEnd(g,tr),{g:tr,off:5.2});d.dep=1;return {g,tr};}
function armVehHome(g,tr,route,v){const d=dvGo(g,route.slice().reverse(),v,()=>{scene.remove(g);scene.remove(tr);},{g:tr,off:-5.2});d.dep=1;}
// 출격 준비: 기체마다 무장 차량이 탄약고에서 출발 → 기수 옆 도착 → (장착 끝나면) 탄약고로 복귀
function prepConvoy(F){F.armN=0;if(F.trans||F.ac==='kc330'||F.alert)return;F.armV=[];
  F.jets.forEach((J,k)=>{const big=BOMBER_T.has(J.type),nz=(NOSE[J.type]||10)+(big?9:7),fr=loc(J,big?-10:-5,nz),rt=depRoute(J,fr);if(!rt)return;F.armN++;
    setTimeout(()=>{if(!FLIGHTS.includes(F)){F.armN--;return;}let L=0;for(let q=1;q<rt.length;q++)L+=Math.hypot(rt[q][0]-rt[q-1][0],rt[q][1]-rt[q-1][1]);const V=armVeh(rt,Math.max(14,Math.min(34,L/70)),()=>{F.armN--;},armKind(J));V.rt=rt;F.armV.push(V);},k*5000);});   // 먼 주기장(폭격기 · 남쪽)은 외곽 도로를 빠르게 달려 70초 안팎에 도착
  if(F.armN)setTimeout(()=>radio('탄약정비중대',`${F.cs} 편대 무장 ${loadName(F.ac,F.jets[0].g.userData.lk).split(' (')[0]} — 탄약고에서 출고, 무장 차량 이동 중.`),2500);}
function prepConvoyHome(F){(F.armV||[]).forEach(V=>armVehHome(V.g,V.tr,V.rt,14));F.armV=[];}

/* ---- 수송기 보급: 📦 보급창 목적지에 다녀오면 화물(탄약)을 탄약고로 옮김 ---- */
const SUP_PKG={bomb:{MK82:96,MK84:24,GBU12:48,GBU24:12,GBU31:32,GBU57:2},msl:{AIM120:32,AIM9:24,AGM65:24,AGM88:12,TAURUS:6,PAC3:24}};
TRN_DESTS.push({x:26000,z:34000,name:'📦 김해 탄약창 — 폭탄 보급 수령',sup:'bomb'},{x:-44000,z:22000,name:'📦 오산 보급창 — 미사일 · 패트리어트 보급 수령',sup:'msl'});
const pkgTxt=p=>Object.keys(p).map(t=>`${WSHORT[t]} ${p[t]}`).join(' · ');
function supLoaded(F){if(!F.dest||!F.dest.sup)return;F.sup=F.dest.sup;radio('수송 통제',`${F.cs} 편대 탄약 보급품 적재 완료 — ${pkgTxt(SUP_PKG[F.sup])} (기당). 기지 탄약고로 수송.`);}
function supUnload(F){if(!F.sup)return;const pk=SUP_PKG[F.sup];F.sup=null;
  F.jets.forEach((J,k)=>{const tail=loc(J,4,-(NOSE[J.type]||26)-14),rt=lotRoute(J,null,tail,[[DEP.x,DEP.fz+4],[DEP.x,DEP.fz+24],[702,62],[702,TWZ]])||[[DEP.x,DEP.fz+4],[DEP.x,DEP.fz+24],tail];
    setTimeout(()=>{radio('탄약정비중대',`${J.cs} 화물 하역 — 무장 차량으로 탄약고 이송 시작.`);const C=C17S.find(c=>c.J===J);if(C&&!J.act)C.dT=1;   // 2026-12-10: 하역하는 동안 C-17 뒷문(램프 · 화물문) 열림
      armVeh(rt,14,(g,tr)=>{setTimeout(()=>{if(C&&!J.act)C.dT=0;const d=dvGo(g,rt.slice().reverse(),14,()=>{scene.remove(g);scene.remove(tr);stkAdd(pk);stkSave();
      radio('탄약정비중대',`보급품 입고 완료 — ${pkgTxt(pk)}. 현재 재고: ${Object.keys(pk).map(t=>`${WSHORT[t]} ${STOCK[t]}`).join(' · ')}.`);toast('🧨 탄약고 보급 입고: '+pkgTxt(pk));},{g:tr,off:-5.2});d.dep=1;},30000);},pk===SUP_PKG.msl?'msl':'bomb');},20000+k*8000);});}

/* ---- 게임 시작 때: 격납고 · 엄체호 1/3 정도 문 열어 두기 · 알러트기 실탄 ---- */
function armInit(){UNITS.filter(u=>u.type==='b52').forEach(u=>b52Pylons(u.J.g));const sh=SHELTERS.filter(S=>!S.own&&S.leaves),bh=BH.slice();
  const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]];}return a;};let need=Math.round(sh.length/3)-sh.filter(S=>S.open).length;   // 원래 열려 있던 곳까지 합쳐 1/3쯤
  for(const S of shuf(sh.filter(S=>!S.open))){if(need--<=0)break;S.open=true;S.d=S.dT=1;S.leaves.forEach((m,i)=>m.position.x=(i?1:-1)*(S.lw||LEAF)*S.d);}
  shuf(bh).slice(0,Math.round(bh.length/3)).forEach(H=>{H.open=true;H.d=H.dT=1;H.setLeaves();});
  (alertJets||[]).forEach(g=>{if(g){const k=g.userData.load||'AA';g.userData.ammo=Object.assign({},loadNeed('f15e',k));g.userData.lk=k;}});
  depBoard();}

/* ---- 헬기 대대 작전: 편대 편성(여러 대) → 동시 시동 → 대형 비행 → 임무 → 귀환 · 각자 패드 착륙 ---- */
const HMIS={SOF:{n:'특수부대 투입',ic:'🪂',d:'UH-60 · CH-47에 특수부대를 태워 적 표적 근처 착륙 지점(LZ)에 내려놓고 돌아옵니다. 특수부대가 표적을 레이저로 지시해 다음 공습 피해가 커집니다. AH-64 호위 권장.',need:['uh60','ch47'],tg:'en'},
  ARMY:{n:'육군 지원 (근접 항공 지원)',ic:'🎖',d:'전선 부근 아군 지상군 상공에서 엄호 · 화력 지원(로켓)을 합니다.',need:null,tg:'fr'},
  ARMOR:{n:'적 기갑부대 공격',ic:'🛡',d:'AH-64 아파치가 헬파이어 대전차 미사일로 적 기갑 · 기계화 부대를 공격합니다.',need:['ah64'],tg:'ay'},
  TRAIN:{n:'훈련 비행',ic:'🎯',d:'기지 남쪽 훈련 공역을 대형으로 비행하고 돌아옵니다.',need:null,tg:null}};
const HFRONT=[['서부전선 제1군단',-33000],['중부전선 제5군단',-6000],['동부전선 제3군단',21000]].map(([nm,x])=>({nm,x,z:TH_FRONT(x)+1800}));   // 아군 쪽(전선 남쪽)
const HFL=[];let HFN=0;const HCS=['독수리','바람','천마','매','불새','청룡'];
function hTargets(m){const T=HMIS[m].tg;if(T==='fr')return HFRONT;if(T==='ay')return ENEMY.filter(e=>e.hp>0&&(e.ty==='army'||e.ty==='mlrs'||e.ty==='art'));if(T==='en')return ENEMY.filter(e=>e.hp>0);return [];}
function hfGo(idx,m,ti){const hs=idx.map(i=>HELIS[i]).filter(H=>H&&H.st==='park'&&!H.HF);if(!hs.length)return;const M_=HMIS[m],T=hTargets(m)[ti];if(M_.tg&&!T){toast('표적 · 지점을 고르세요');return;}
  if(M_.need&&!hs.some(H=>M_.need.includes(H.n))){toast(`${M_.n}에는 ${M_.need.map(n=>HELI_NM[n]).join(' 또는 ')}가 필요합니다`);return;}
  // 선도기: 공격헬기 임무면 AH-64, 투입이면 수송헬기가 앞
  hs.sort((a,b)=>((M_.need&&M_.need.includes(b.n))?1:0)-((M_.need&&M_.need.includes(a.n))?1:0));
  const cs=HCS[HFN++%HCS.length],F={cs,hs,m,T,ph:'go',t:0,lead:hs[0]};HFL.push(F);
  hs.forEach((H,k)=>{H.HF=F;H.slot=k;H.cs0=H.cs;H.cs=`${cs} ${k+1}`;H.W=null;heliGo(H,k*3);});
  F.lead.W=hRoute(F);F.lead.wi=0;hs.slice(1).forEach(H=>{H.W=[F.lead.W[0]];H.wi=0;});
  radio('비행단장(나)',`헬기 대대, ${cs} 편대 ${hs.length}기(${[...new Set(hs.map(H=>HELI_NM[H.n]))].join(' · ')}) ${M_.n} 임무 하달${T?` — ${T.nm}`:''}. 시동 걸어라.`);
  setTimeout(()=>radio(`${cs} 1`,`${cs} 편대 임무 수령. 전 기 시동, 대형 이륙한다.`),1800);ordUpd=1;}
function hRoute(F){const L=F.lead,x=L.x,z=L.z;if(F.m==='TRAIN'){const r=heliRoute(L);return [...r.slice(0,5),[x-300,z+900,150,'split']];}
  const T=F.T,ax=T.x,az=T.z+(F.m==='ARMY'?0:F.m==='ARMOR'?5500:3200);
  return [[x,z-500,120],[x*.5+ax*.15,z-3000,220],[ax*.6,az*.6+z*.4,260],[ax,az+2500,180],[ax,az,F.m==='SOF'?60:F.m==='ARMOR'?50:200,'act'],[ax*.6,az*.6+z*.4,260],[x,z-2600,200],[x+60,z-1200,150,'split']];}
function hfRecall(F){if(F.ph==='rtb'||F.ph==='home')return;F.ph='rtb';const L=F.lead,r=hRoute(F),k=r.findIndex(w=>w[3]==='act');L.W=r.slice(k+1);L.wi=0;F.hs.forEach(H=>{if(H.st==='msn')H.st='fly';});radio(`${F.cs} 1`,'귀환 지시 수신. 편대 기지로 복귀한다.');ordUpd=1;}
// 조종: 목표점(x,z,높이)으로 향하며 속도 · 높이를 맞춤. 돌려주는 값은 가속도(기수 숙임 표현용)
function hSteer(H,gx,gz,gy,vmax,dt,hd){const P=H.g.position,dx=gx-P.x,dz=gz-P.z,d=Math.hypot(dx,dz);let th=d>25?Math.atan2(dx,dz):(hd!=null?hd:H.hd),dh=th-H.hd;dh=Math.atan2(Math.sin(dh),Math.cos(dh));
  H.w=Math.max(-.3,Math.min(.3,dh*.9));H.hd+=H.w*dt;const tv=Math.min(vmax,Math.max(0,d*.18))*(Math.abs(dh)>1?.4:1),nv=H.v+Math.max(-5*dt,Math.min(3.5*dt,tv-H.v)),acc=(nv-H.v)/dt;H.v=nv;
  P.x+=Math.sin(H.hd)*H.v*dt;P.z+=Math.cos(H.hd)*H.v*dt;const hg=TH_HG(P.x,P.z);if(hg>1||P.z<-9000){const ah=Math.max(hg,TH_HG(P.x+Math.sin(H.hd)*500,P.z+Math.cos(H.hd)*500));gy=gy<5?hg+gy:Math.max(gy,ah+70);}H.y=Math.max(H.y+Math.max(-5*dt,Math.min(9*dt,gy-H.y)),hg+1.2);return acc;}   // 2026-12-23: 산을 만나면 넘어감
const HSLOT=[[0,0],[-28,-30],[28,-30],[-56,-60],[56,-60],[-84,-90],[84,-90],[-112,-120],[112,-120],[0,-60]];
function hfFly(H,dt){const F=H.HF,L=F.lead,P=H.g.position;
  if(H.st==='msn')return hMsn(H,dt);
  if(H===L){const w=L.W[L.wi];if(!w)return 0;const d=Math.hypot(w[0]-P.x,w[1]-P.z),acc=hSteer(H,w[0],w[1],w[2]+(H.ao||0)*0,HELI_V[H.n],dt);
    if(d<(w[3]==='act'?350:220)){if(w[3]==='act'&&F.ph==='go'){F.ph='act';F.t=0;F.hs.forEach(q=>{q.st='msn';q.mt=0;});hActStart(F);}
      else if(w[3]==='split'){hfSplit(F);}else L.wi++;
      if(w[3]==='act')L.wi++;}
    if(F.ph!=='act')F.t+=dt;return acc;}
  // 편대 대형: 선도기 기준 좌우 뒤 (파상 대형)
  const s=HSLOT[H.slot]||[0,-40*H.slot],c=Math.cos(L.hd),sn=Math.sin(L.hd),gx=L.g.position.x+s[0]*c+s[1]*sn,gz=L.g.position.z-s[0]*sn+s[1]*c,dd=Math.hypot(gx-P.x,gz-P.z);
  if(dd<40){H.v+=(L.v+dd*.3-H.v)*Math.min(1,dt*.8);let dh=L.hd-H.hd;dh=Math.atan2(Math.sin(dh),Math.cos(dh));H.w=Math.max(-.3,Math.min(.3,dh*.9+((gx-P.x)*c-(gz-P.z)*sn)*.004));H.hd+=H.w*dt;
    P.x+=Math.sin(H.hd)*H.v*dt+(gx-P.x)*Math.min(1,dt*.3);P.z+=Math.cos(H.hd)*H.v*dt+(gz-P.z)*Math.min(1,dt*.3);H.y+=Math.max(-5*dt,Math.min(5*dt,L.y-H.y));return 0;}
  return hSteer(H,gx,gz,L.y,HELI_V[H.n]*1.35,dt);}
function hActStart(F){const T=F.T,M_=HMIS[F.m];
  radio(`${F.cs} 1`,F.m==='SOF'?`LZ 도착. ${T.nm} 남쪽 착륙 지점 — 강하 시작.`:F.m==='ARMOR'?`${T.nm} 포착. 아파치 사격 위치 진입, 헬파이어 준비.`:`${T.nm} 상공 도착. 지상군과 교신, 화력 지원 개시.`);}
const HMS=[];const hmM=new THREE.MeshBasicMaterial({color:0xfff0c0});
function hShot(H,tx,tz,big){const p=H.g.position,m=new THREE.Mesh(new THREE.SphereGeometry(big?.5:.35,8,6),hmM);m.position.set(p.x,H.y-1,p.z);scene.add(m);
  const D=Math.hypot(tx-p.x,tz-p.z);HMS.push({m,a:[p.x,H.y-1,p.z],b:[tx+(Math.random()-.5)*60,RANGE.y,tz+(Math.random()-.5)*60],t:0,T:Math.max(2,D/420),big});rocketSnd(p.x,p.z,.4);}
function hmsTick(dt){for(let i=HMS.length-1;i>=0;i--){const q=HMS[i];q.t+=dt;const u=Math.min(1,q.t/q.T),a=q.a,b=q.b;q.m.position.set(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+Math.sin(u*PI)*40,a[2]+(b[2]-a[2])*u);
    if(u>=1){scene.remove(q.m);HMS.splice(i,1);boomFX(b[0],b[2],q.big);}}}
function hMsn(H,dt){const F=H.HF,T=F.T,k=H.slot,tr=H.n==='uh60'||H.n==='ch47';H.mt+=dt;let acc=0;
  if(H===F.lead)F.t+=dt;
  const ax=T.x,az=T.z+(F.m==='ARMY'?0:F.m==='ARMOR'?5500:3200);
  if(F.m==='SOF'){if(tr){const s=HSLOT[k]||[0,0],gx=ax+s[0]*1.4,gz=az+s[1]*.8;const land=H.mt>14&&H.mt<46;acc=hSteer(H,gx,gz,land?1.2:60,40,dt);if(land&&H.y<TH_HG(H.g.position.x,H.g.position.z)+2&&!H.drop){H.drop=1;radio(H.cs,`${H.n==='ch47'?'치누크':'블랙호크'} 착지 — 특수부대 하기 완료.`);}}
    else{const a=H.mt*.12+k*2;acc=hSteer(H,ax+Math.cos(a)*600,az+Math.sin(a)*600,90,45,dt);}}
  else if(F.m==='ARMOR'){if(H.n==='ah64'){const s=HSLOT[k]||[0,0];acc=hSteer(H,ax+s[0]*2,az+400,45,30,dt,Math.atan2(T.x-ax,T.z-az));
      if(H.mt>12&&(H.shot||0)<4&&H.mt>12+(H.shot||0)*7+k*1.5){H.shot=(H.shot||0)+1;hShot(H,T.x,T.z,true);if(H.shot===1)radio(H.cs,'라이플! 헬파이어 발사.');}}
    else{const a=H.mt*.1+k*2;acc=hSteer(H,ax+Math.cos(a)*1200,az+1500+Math.sin(a)*800,150,45,dt);}}
  else{const a=H.mt*.06+k*(PI*2/F.hs.length);acc=hSteer(H,ax+Math.cos(a)*1500,az+Math.sin(a)*1500,200,55,dt);
    if(H.n==='ah64'&&H.mt>10&&(H.shot||0)<6&&H.mt>10+(H.shot||0)*12+k*3){H.shot=(H.shot||0)+1;hShot(H,T.x+3000,T.z-4000,false);}}
  if(H===F.lead&&F.t>(F.m==='SOF'?64:F.m==='ARMOR'?52:80))hActEnd(F);
  return acc;}
function hActEnd(F){const T=F.T,n=F.hs.filter(H=>H.n==='ah64').length;
  if(F.m==='SOF'){T.sof=1;radio(`${F.cs} 1`,`특수부대 투입 완료. ${T.nm} 레이저 표적 지시 대기 — 다음 공습 정확도 상승.`);campLog(`🪂 ${T.nm} 인근 특수부대 투입 (${F.cs} 편대)`);}
  else if(F.m==='ARMOR'&&n){const O={tgt:T,code:`${F.cs} 편대`};campHit(O,[{order:F.hs.filter(H=>H.n==='ah64').map(()=>({passes:1,home:{}}))}]);radio(`${F.cs} 1`,`헬파이어 ${n*4}발 명중 확인. 적 기갑 차량 다수 파괴.`);}
  else radio(`${F.cs} 1`,`지상군 화력 지원 완료. ${T.nm}: "도움 감사, 전선 안정."`);
  WAR.opOk=(WAR.opOk||0)+1;F.hs.forEach(H=>{H.shot=0;H.drop=0;});hfRecall(F);F.ph='rtb';}
function hfSplit(F){F.ph='home';F.hs.forEach(H=>{H.W=[[H.x,H.z-(F.m==='TRAIN'?-900:600),60],[H.x,H.z,15]];if(F.m==='TRAIN')H.W=[[H.x,H.z+320,45],[H.x,H.z,15]];H.wi=0;H.HF=null;H.st='fly';H.cs=H.cs0||H.cs;});
  radio(`${F.cs} 1`,`기지 도착. 편대 해산, 각자 패드 착륙.`);const i=HFL.indexOf(F);if(i>=0)HFL.splice(i,1);ordUpd=1;}
const hfState=F=>F.ph==='go'?(F.hs.some(H=>H.st==='spin'||H.st==='up')?'시동 · 이륙':'표적으로 비행 중'):F.ph==='act'?'임무 수행 중':'귀환 중';
function heliFlHTML(){return HFL.map((F,i)=>`<div class="strip"><div><b>${F.cs} 편대</b> · ${HMIS[F.m].ic} ${HMIS[F.m].n}${F.T?` · ${F.T.nm}`:''}</div><div class="st">${F.hs.map(H=>H.no).join(' · ')} — ${hfState(F)}</div>${F.ph!=='rtb'&&F.ph!=='home'?`<div class="bt"><button class="b" data-a="hrtb" data-i="${i}">귀환 지시</button></div>`:''}</div>`).join('');}
function heliOpsHTML(){const C=CMD.h||(CMD.h={sel:[],m:'SOF',t:null});let h=`<h4>🚁 헬기 대대 작전</h4>`;
  h+=`<div class="st" style="color:#8a9aa6;font-size:12px">출격한 헬기 편대는 📋 상황실 (J)에서 귀환시킬 수 있습니다.</div>`;
  h+=`<div class="st">① 임무</div><div class="bt">${Object.keys(HMIS).map(k=>`<button class="b${C.m===k?' on':''}" data-a="hmis" data-m="${k}">${HMIS[k].ic} ${HMIS[k].n}</button>`).join('')}</div><div class="st" style="color:#8a9aa6;font-size:12px">${HMIS[C.m].d}</div>`;
  const T=hTargets(C.m);if(HMIS[C.m].tg)h+=`<div class="st">② ${HMIS[C.m].tg==='fr'?'지원할 아군 부대':'표적'}</div><div class="bt">${T.length?T.map((t,i)=>`<button class="b u${C.t===i?' on':''}" data-a="htgt" data-i="${i}">${t.nm}${t.sof?' 🪂':''}<small>북쪽 ${Math.round(-t.z/1000)}km</small></button>`).join(''):'<span class="st">고를 수 있는 표적이 없습니다</span>'}</div>`;
  h+=`<div class="st">${HMIS[C.m].tg?'③':'②'} 편대 — 헬기를 여러 대 고르세요</div><div class="bt">`;HELIS.forEach((H,i)=>{const busy=H.st!=='park'||H.HF;h+=`<button class="b u${C.sel.includes(i)?' on':''}${busy?' dis':''}" data-a="hsel" data-h="${i}">${H.no}<small>${H.HF?H.cs+' 작전 중':heliSt(H)}</small></button>`;});h+='</div>';
  const ok=C.sel.length&&(!HMIS[C.m].tg||C.t!=null);h+=`<div class="bt"><button class="b go${ok?'':' dis'}" data-a="hgo">🚁 편대 출격 (${C.sel.length}기)</button>${C.sel.length?'<button class="b" data-a="hclr">선택 해제</button>':''}</div>`;return h;}
function heliOpsClick(a,b){const C=CMD.h||(CMD.h={sel:[],m:'SOF',t:null});
  if(a==='hmis'){C.m=b.dataset.m;C.t=null;}else if(a==='htgt')C.t=+b.dataset.i;
  else if(a==='hsel'){const i=+b.dataset.h,H=HELIS[i];if(!H||H.st!=='park'||H.HF)return true;const j=C.sel.indexOf(i);if(j>=0)C.sel.splice(j,1);else if(C.sel.length<8)C.sel.push(i);}
  else if(a==='hclr')C.sel=[];else if(a==='hgo'){if(!C.sel.length)return true;hfGo(C.sel,C.m,C.t);C.sel=[];C.t=null;clunk();}
  else if(a==='hrtb'){const F=HFL[+b.dataset.i];if(F)hfRecall(F);}else return false;return true;}
function armTick(dt){depTick(dt);hmsTick(dt);}
// 텍스처를 회색조로 바꿈(올리브 · 녹색 도장 → 짙은 회색): 무늬 · 패널 라인은 그대로 둠
function grayTex(t){const im=t.image;if(!im||!im.width)return t;try{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const q=c.getContext('2d');q.drawImage(im,0,0);const d=q.getImageData(0,0,c.width,c.height),a=d.data;
  for(let i=0;i<a.length;i+=4){const l=a[i]*.3+a[i+1]*.59+a[i+2]*.11;a[i]=l*.97;a[i+1]=l*.99;a[i+2]=l*1.03;}q.putImageData(d,0,0);const n=new THREE.CanvasTexture(c);
  n.flipY=t.flipY;n.encoding=t.encoding;n.wrapS=t.wrapS;n.wrapT=t.wrapT;n.anisotropy=t.anisotropy;n.repeat.copy(t.repeat);n.offset.copy(t.offset);return n;}catch(e){return t;}}

/* ---- 2026-12-08: 탄약고 세분화 — 폭탄 전용 이글루 2동(서쪽) · 미사일 전용 이글루 2동(동쪽), 흙 덮은 반원 아치 + 콘크리트 헤드월 + 강철 방폭문 ---- */
function magIgloo(x,fz,title,sub,bg){const earth=M(0x5d6a3e,1,0),con=M(0xa8a59c,.88,0),conD=M(0x8b8880,.9,0),steel=M(0x5b6268,.5,.55),L=24,R=8.2;
  const sh=new THREE.Shape();sh.moveTo(-R,0);sh.absarc(0,0,R,PI,0,true);sh.lineTo(-R,0);
  const ig=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:L,bevelEnabled:false,curveSegments:20}),earth);ig.position.set(x,0,fz-L);ig.castShadow=ig.receiveShadow=true;scene.add(ig);
  box(R*2+2,R+1.2,1.2,con,x,(R+1.2)/2,fz-.6);box(R*2+2.4,.5,1.6,conD,x,R+1.45,fz-.6);
  for(const s of[-1,1]){const w=box(7,4.2,.8,con,x+s*(R+3.6),2.1,fz+2.4);w.rotation.y=s*.6;w.castShadow=true;}
  box(5.6,5,.36,steel,x,2.5,fz+.2);for(let k=1;k<5;k++)box(5.5,.06,.06,M(0x4a5056,.5,.6),x,k,fz+.4);
  const st=textPlane(title,7.4,1.3,bg,'#fff');st.position.set(x,6.6,fz+.05);scene.add(st);
  const s2=textPlane(sub,7.4,.6,'#1a1a1a','#f2c230');s2.position.set(x,5.6,fz+.05);scene.add(s2);
  const hz=textPlane('1.1',1.1,1.1,'#f07a12','#111');hz.position.set(x+3.9,3.2,fz+.05);hz.rotation.z=PI/4;scene.add(hz);
  const lp=box(.5,.18,.3,M(0xfff2d0,.4,0,{emissive:0xffe2a0,emissiveIntensity:.9}),x,5.2,fz+.25);lp.userData.lamp=1;
  const v=cyl(.4,.4,1.4,conD,10);v.position.set(x,R+.4,fz-L*.55);scene.add(v);
  for(const s of[-1,1]){const p=cyl(.06,.09,6,steelM,6);p.position.set(x+s*4,R+2,fz-L+2);scene.add(p);}
  pave(x,fz+8,R*2+4,16,concMat(R*2+4,16),-.021);line(x,fz+1,x,fz+15,.15,yLineM,-.013);
  extBoxes.push([x-R-1,x+R+1,fz-L,fz+.6]);}
magIgloo(634,-36,'폭탄고 ③','JDAM · Mk-84 · GBU-57','#7a2a1a');magIgloo(662,-36,'폭탄고 ④','Mk-82 · GBU-12 · GBU-24','#7a2a1a');
magIgloo(762,-36,'미사일고 ③','AIM-120 · AIM-9','#1f3a5a');magIgloo(790,-36,'미사일고 ④','AGM-65 · AGM-88 · PAC-3','#1f3a5a');
pave(712,-24,200,22,concMat(200,22),-.0205);   // 이글루 앞 공용 마당 → 수송대대 화물 구역으로 이어짐
{const t=textPlane('제7 탄약정비중대 · 탄약 저장구역 — 폭발물 1.1급 · 화기 엄금',22,1.2,'#1f3a24','#fff');t.position.set(712,2.2,-11.4);scene.add(t);for(const sx of[-10,10])box(.14,2.2,.14,steelM,712+sx,1.1,-11.5);}

/* ---- 2026-12-08: 제251수송비행대대 항공화물 터미널 · 화물 적재장 — 창고 · 463L 팔레트 · 컨테이너 · 지게차 · K-로더 · 화물 트럭, 일하는 차량 ---- */
{const gA=(x,z,ry)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry||0;scene.add(g);return g;};
  const wall=M(0xc8c2b2,.85,0),roofM=M(0x6f767c,.6,.4),door=M(0x8d949a,.5,.5),dock=M(0x3b3f44,.8,.2),yel=M(0xe3b21f,.6,.2),pal=M(0x9aa0a4,.45,.6),crate=M(0x7a6a4a,.9,0),netM=M(0x2a3020,.9,0),cont=[0x2f5d8a,0x8a3a2a,0x4a6a3a,0x8a8a84];
  // 화물 터미널 창고 (남쪽 면에 셔터문 4개 · 도크 발판)
  const W0=742,W1=812,Z0=-12,Z1=14,H=11;box(W1-W0,H,Z1-Z0,wall,(W0+W1)/2,H/2,(Z0+Z1)/2);const rf=box(W1-W0+1.2,.6,Z1-Z0+1.2,roofM,(W0+W1)/2,H+.3,(Z0+Z1)/2);rf.castShadow=true;
  for(let i=0;i<4;i++){const dx=W0+9+i*17.3;box(7,6,.2,door,dx,3,Z1+.1);for(let k=1;k<12;k++)box(7,.05,.22,M(0x6a7076,.6,.4),dx,k*.5,Z1+.12);box(8,1.2,3,dock,dx,.6,Z1+1.5);box(8,.15,.2,yel,dx,1.25,Z1+3);
    const lp=box(1,.2,.4,M(0xfff2d0,.4,0,{emissive:0xffe2a0,emissiveIntensity:.9}),dx,6.8,Z1+.4);lp.userData.lamp=1;}
  extBoxes.push([W0,W1,Z0,Z1+3]);
  const sg=textPlane('제251수송비행대대 · 항공화물 터미널 AIR FREIGHT',34,1.8,'#1c2a3a','#fff');sg.position.set((W0+W1)/2,H-1.6,Z1+.12);scene.add(sg);
  // 463L 팔레트(화물 + 그물) 줄
  const pallet=(x,z,h,ry)=>{const g=gA(x,z,ry);box(2.74,.14,2.24,pal,0,.07,0,g);box(2.5,h,2.0,crate,0,.14+h/2,0,g);for(const dz of[-.7,0,.7])box(2.56,.05,.05,netM,0,.14+h+.02,dz,g);for(const dx of[-.9,0,.9])box(.05,h+.04,2.06,netM,dx,.14+h/2,0,g);shade(g);return g;};
  const PL=[];for(let r=0;r<3;r++)for(let c=0;c<6;c++){const x=822+c*4,z=-8+r*4.2;PL.push(pallet(x,z,.9+((r*7+c*3)%5)*.25,0));}extBoxes.push([820,846,-10,1]);
  // 20피트 컨테이너 2단 적재
  for(let i=0;i<4;i++){const g=gA(860+i*3.1,-4,0);box(2.44,2.6,6.06,M(cont[i%4],.7,.3),0,1.3,0,g);for(let k=0;k<8;k++)box(2.48,2.4,.06,M(cont[i%4],.8,.2),0,1.3,-2.8+k*.8,g);if(i<2){box(2.44,2.6,6.06,M(cont[(i+2)%4],.7,.3),0,3.92,0,g);}shade(g);}extBoxes.push([858,871,-7.2,-.8]);
  // 지게차 (노랑 · 마스트 · 포크)
  const forklift=(x,z,ry)=>{const g=gA(x,z,ry),Y=vM.yel,dk=vX.dkS,gm=M(0x2a2d30,.6,.4);   // 2026-12-10 디테일: 평형추 · 4기둥 오버헤드 가드 · 2단 마스트 · 체인 · 포크 · 좌석 · 핸들 · 등화
    box(1.2,.6,1.5,Y,0,.72,-.45,g);box(1.16,.24,1.0,Y,0,1.14,-.7,g);const cw=cyl(.62,.62,1.22,gm,16,1,false,0,PI);cw.rotation.z=PI/2;cw.rotation.y=PI;cw.position.set(0,.85,-1.2);cw.scale.set(1,.85,.7);g.add(cw);
    box(1.1,.5,.8,Y,0,.62,.55,g);box(.9,.06,.7,dk,0,.88,.45,g);box(.5,.12,.5,dk,0,1.32,-.55,g);box(.5,.55,.1,dk,0,1.6,-.82,g);
    const sw=new THREE.Mesh(new THREE.TorusGeometry(.15,.022,6,14),dk);sw.position.set(0,1.45,.1);sw.rotation.x=-.7;g.add(sw);box(.04,.04,.35,dk,0,1.3,.18,g).rotation.x=-.7;
    for(const sx of[-.5,.5])for(const zz of[.35,-.95]){const p=box(.06,1.5,.06,dk,sx,1.95,zz,g);if(zz>0)p.rotation.x=-.12;}box(1.1,.05,1.4,dk,0,2.7,-.3,g);for(let i=0;i<5;i++)box(1.0,.03,.05,gm,0,2.74,-.9+i*.3,g);
    for(const sx of[-.42,.42]){box(.1,2.5,.14,gm,sx,1.3,1.1,g);box(.08,2.3,.1,gm,sx*.82,1.55,1.2,g);box(.03,2.0,.03,vX.chrome,sx*.55,1.6,1.08,g);}
    for(const yy of[.2,1.3,2.5])box(.95,.08,.1,gm,0,yy,1.1,g);const hc=cyl(.06,.06,2.1,vX.chrome,8);hc.position.set(0,1.15,1.02);g.add(hc);
    box(1.0,.5,.08,gm,0,.5,1.28,g);for(const sx of[-.35,.35]){box(.12,.6,.06,dk,sx,.45,1.34,g);box(.12,.05,1.25,dk,sx,.17,1.96,g);}
    for(const sd of[-1,1]){const hl=cyl(.07,.07,.08,vX.lens,10);hl.rotation.x=PI/2;hl.position.set(sd*.42,2.3,1.2);g.add(hl);box(.12,.08,.04,vX.tail,sd*.45,.8,-1.65,g);
      const st=new THREE.Mesh(new THREE.PlaneGeometry(1.0,.12),M(0xffffff,.6,.2,{map:tugStripeT}));st.position.set(sd*.605,.55,-.4);st.rotation.y=sd*PI/2;g.add(st);}
    vWheel(g,-.6,.7,.36,.28);vWheel(g,.6,.7,.36,.28);vWheel(g,-.52,-.85,.3,.24);vWheel(g,.52,-.85,.3,.24);
    const bc=new THREE.Mesh(new THREE.SphereGeometry(.1,8,6),vM.amber);bc.position.set(0,2.82,-.6);g.add(bc);packVeh(g);shade(g);return g;};
  // K-로더 (60K 터너: 긴 화물 데크(롤러 · 옆 난간) + 가위식 승강 장치 + 앞쪽 오른편 운전실 · 2026-12-10 디테일)
  const kloader=(x,z,ry)=>{const g=gA(x,z,ry),gy=M(0x5b6068,.6,.4),dk=vX.dkS,dc=M(0xc8c9c4,.6,.3);
    box(3.0,.5,10.4,gy,0,.95,-.2,g);box(3.4,.18,10.6,dk,0,.68,-.2,g);box(3.6,.3,10,dc,0,2.6,-.4,g);for(let i=0;i<16;i++){const r=cyl(.06,.06,3.2,vX.chrome,8);r.rotation.z=PI/2;r.position.set(0,2.8,-4.9+i*.6);g.add(r);}
    for(const sx of[-1.75,1.75]){box(.06,.35,10,M(0xd9a81c,.5,.2),sx,2.95,-.4,g);for(let i=0;i<6;i++)box(.05,.4,.05,dk,sx,2.9,-5+i*2,g);}
    for(const sx of[-1.3,1.3])for(const zc of[-2.4,1.6]){const a=box(.16,2.4,.16,dk,sx,1.75,zc,g);a.rotation.x=.75;const b=box(.16,2.4,.16,dk,sx+.02*Math.sign(sx),1.75,zc,g);b.rotation.x=-.75;const pv=cyl(.1,.1,.3,vX.chrome,8);pv.rotation.z=PI/2;pv.position.set(sx,1.75,zc);g.add(pv);}
    for(const zc of[-.4,3.4]){const hc=cyl(.12,.12,1.6,vX.chrome,10);hc.position.set(0,1.7,zc);hc.rotation.x=.4;g.add(hc);}
    box(3.4,.1,1.2,dc,0,2.62,5.1,g);box(2.2,1.9,1.9,vM.yel,1.1,2.0,5.6,g);box(2.24,.1,1.96,M(0xb08816,.5,.2),1.1,3.0,5.6,g);
    {const ws=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.95),vM.glass);ws.position.set(1.1,2.45,6.56);g.add(ws);for(const sd of[-1,1]){const s=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.8),vM.glass);s.position.set(1.1+sd*1.105,2.45,5.6);s.rotation.y=sd*PI/2;g.add(s);}
      box(.06,1.0,.04,dk,1.1,2.45,6.57,g);box(2.2,.3,.3,vX.rub,1.1,1.1,6.7,g);for(const sd of[-1,1]){const hl=cyl(.12,.12,.06,vX.chrome,12);hl.rotation.x=PI/2;hl.position.set(1.1+sd*.75,1.45,6.56);g.add(hl);const ln=cyl(.095,.095,.07,vX.lens,12);ln.rotation.x=PI/2;ln.position.set(1.1+sd*.75,1.45,6.57);g.add(ln);}
      const bc=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),vM.amber);bc.position.set(1.1,3.15,5.6);g.add(bc);}
    for(const sd of[-1,1]){box(.24,.12,.05,vX.tail,sd*1.4,1.0,-5.42,g);box(.1,.1,.03,vX.refl,sd*1.6,1.25,-5.42,g);}
    for(const z of[-4,4.2])for(const sx of[-1.5,1.5]){vWheel(g,sx,z,.55,.4);vFender(g,sx,z,.55,.42);}packVeh(g);shade(g);return g;};
  // 화물 트럭(평판 트레일러 + 팔레트)
  const flat=(x,z,ry)=>{const g=gA(x,z,ry);vCab(g,3.6,2.4,1.8,M(0xe8e8e2,.5,.3),2.2,.85);box(2.4,.3,9,M(0x3a3d40,.7,.3),0,1.2,-2.4,g);for(const dz of[-5,-1.6])box(2.3,1.3,2.8,crate,0,2.0,dz,g);
    for(const z of[3.4,-4.2,-5.6])for(const sx of[-1.05,1.05])vWheel(g,sx,z,.52,.36);shade(g);return g;};
  kloader(878,22,PI/2);kloader(878,10,PI/2);flat(900,18,-PI/2);extBoxes.push([871,885,8,24],[892,906,16,20]);
  forklift(828,6,PI);forklift(846,3,PI*.8);
  for(let i=0;i<6;i++)line(820+i*5,-10,820+i*5,1,.12,wLineM,-.012);line(740,30,900,30,.25,yLineM,-.012);
  const s2=textPlane('화물 적재장 · CARGO MARSHALLING YARD',16,1,'#1c2a3a','#f2c230');s2.position.set(842,2.3,-12.2);scene.add(s2);for(const sx of[-7,7])box(.12,2.3,.12,steelM,842+sx,1.15,-12.3);
  // 일하는 차량: 지게차가 창고 도크 ↔ 팔레트 줄을, 화물 트럭이 터미널 ↔ C-17 계류장 서쪽 길을 오감 (쉬었다가 다시)
  const shuttle=(g,pts,v,wait)=>{const go=()=>{const d=dvGo(g,pts,v,()=>setTimeout(()=>{const d2=dvGo(g,pts.slice().reverse(),v,()=>setTimeout(go,wait));d2.keep=1;},wait));d.keep=1;};setTimeout(go,wait*Math.random());};
  shuttle(forklift(760,20,0),[[760,20],[790,24],[816,22],[828,8]],3.2,9000);
  shuttle(forklift(796,20,0),[[796,20],[812,26],[842,20],[848,6]],3,12000);
  shuttle(kloader(720,24,0),[[720,24],[720,36],[740,42],[860,42],[884,30],[884,16]],4.5,40000);
  shuttle(flat(905,6,0),[[905,6],[912,24],[900,36],[760,40],[730,30],[730,22]],5,30000);}

/* ---- 2026-12-08: B-52H 날개 파일런 (동체와 안쪽 엔진 사이, 좌우 4.0m · 모델 원래 파일런 자리) — 유선형 파일런 + 흔들림 방지 버팀쇠 + 대형 무장 어댑터 빔(HSAB).
   출격 무장(BOMB)이면 파일런마다 2,000lb JDAM 6발(앞 · 뒤 묶음 × 3발)을 매달고, 투하하면 하나씩 사라짐 ---- */
// 2026-12-22 B-52 날개 파일런: 얇은 칼날 단면(최대 두께 .3m, 앞 · 뒤 끝은 날카롭게) · 아래 앞이 앞으로 길게 나온 경사 앞전 + HSAB(대형 무장 어댑터 빔: 가는 사각 빔 + 앞뒤 뾰족한 덮개 + 고리 · 흔들림 방지대). 재질별로 합쳐 파일런 하나 = 2개 그리기
let B52PG=null;
function b52PylGeo(){if(B52PG)return B52PG;const Nu=28,Nv=5,yB=2.9,yT=4.0,zTEb=4.7,zTEt=3.7,zLEb=12.6,zLEt=10.6,th=u=>.15*Math.pow(Math.max(0,4*u*(1-u)),.62)+.004;
  const pos=[],idx=[];const P=(u,v,sd)=>{const zT=zTEb+(zTEt-zTEb)*v,zL=zLEb+(zLEt-zLEb)*v;return [sd*th(u)*(1-.25*v),yB+(yT-yB)*v,zT+(zL-zT)*u];};
  for(const sd of[-1,1]){const o=pos.length/3;for(let j=0;j<=Nv;j++)for(let i=0;i<=Nu;i++)pos.push(...P(i/Nu,j/Nv,sd));for(let j=0;j<Nv;j++)for(let i=0;i<Nu;i++){const a=o+j*(Nu+1)+i,b=a+1,c=a+Nu+1,d=c+1;sd>0?idx.push(a,b,c,b,d,c):idx.push(a,c,b,b,c,d);}}
  {const o=pos.length/3;for(let i=0;i<=Nu;i++){pos.push(...P(i/Nu,0,-1),...P(i/Nu,0,1));}for(let i=0;i<Nu;i++){const a=o+i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}}   // 아래 면
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);const G=g.toNonIndexed();G.computeVertexNormals();G.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(G.attributes.position.count*2),2));
  const L=[],tr=(q,x,y,z,rx=0,rz=0,sx=1,sy=1,sz=1)=>{q=q.index?q.toNonIndexed():q;q.scale(sx,sy,sz);if(rx)q.rotateX(rx);if(rz)q.rotateZ(rz);q.translate(x,y,z);L.push(q);};
  tr(new THREE.BoxGeometry(.28,.3,6.6),0,2.73,7.9);   // HSAB 빔
  {const c=new THREE.ConeGeometry(.2,1.5,4,1);c.rotateY(PI/4);tr(c,0,2.73,11.95,PI/2,0,1,1,1.05/1.414*1.414);const d=new THREE.ConeGeometry(.2,1.0,4,1);d.rotateY(PI/4);tr(d,0,2.73,4.1,-PI/2);}   // 앞뒤 뾰족한 덮개
  for(const zz of[5.6,9.6]){tr(new THREE.BoxGeometry(.5,.07,.22),0,2.56,zz);for(const s of[-1,1])tr(new THREE.BoxGeometry(.045,.3,.05),s*.2,2.7,zz+.25,0,s*.45);}   // 무장 고리 · 흔들림 방지대
  for(const zz of[6.2,9.0])tr(new THREE.BoxGeometry(.2,.16,.5),0,2.94,zz);   // 빔 걸쇠
  const I4=new THREE.Matrix4();return B52PG=[mrgGeo([G],[I4]).geo,mrgGeo(L,L.map(()=>I4)).geo];}
function b52Pylons(g){if(g.userData.b52p)return;g.userData.b52p=1;const pm=M(0x2e3336,.55,.4),dk=M(0x1e2225,.6,.4),[pg,bg]=b52PylGeo();
  for(const sd of[-1,1]){const P=new THREE.Group();P.userData.keep=true;P.position.x=sd*4.0;g.add(P);for(const [geo,m] of[[pg,pm],[bg,dk]]){const q=new THREE.Mesh(geo,m);q.castShadow=true;q.receiveShadow=true;P.add(q);}}}
function b52Ext(g,on){for(let i=g.children.length-1;i>0;i--)if(g.children[i].userData.ext)g.remove(g.children[i]);if(!on)return;
  for(const sd of[-1,1])for(const zz of[9.6,5.6]){const x=sd*4.0;
    const add=(dx,ya,rz)=>{const m=hangW(g,'GBU31',x+dx,3,zz,{rz});if(m){m.position.x=x+dx;m.position.y=ya;m.userData.wt='GBU31';m.userData.ag=true;m.userData.ext=1;}};
    add(0,2.27,0);add(-.5,2.62,-.85);add(.5,2.62,.85);}}   // 2026-12-10: 실제 B-52 HSAB처럼 삼각 배치 — 가운데 1발은 빔 바로 아래, 양옆 2발은 더 높이 빔 옆구리에 비스듬히(고리가 빔 쪽)
