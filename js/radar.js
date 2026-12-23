/* ---------- 2026-12-23: 기지 방공레이더 화면 (📡 레이더 버튼 · T) ----------
   실제 관제 레이더 화면(PPI)처럼: 안테나가 4초에 한 바퀴 돌며 그 방향을 지날 때만 표적 위치가 갱신됨(점 → 흐려짐).
   · 지형 반사파(클러터) · 산 뒤 레이더 사각(낮게 나는 물체는 안 보임) · 피아식별 기호(▢ 아군 · ◇ 적 · ▽ 미사일) · 자료 꼬리표(고도 · 속도) · 60초 속도선
   · 방공미사일 위협 원 · 패트리어트 방어권 · 방위 눈금 · 커서 방위/거리 · 항적 목록 · 선택한 항적 상세 */
const RDR={T:4000,last:0,tr:new Map(),n:0,sel:null,cur:null,cl:null,clK:'',opt:{clt:true,sam:true,vec:true,map:true},L:null,W:0,H:0,R:372,land:true};
const RTY={f15e:'F-15K',f16:'F-16C',f22:'F-22A',f35:'F-35A',f18:'F/A-18E',b2:'B-2A',b52:'B-52H',b1b:'B-1B',c17:'C-17A',c130:'C-130J',c5:'C-5M',kc330:'KC-330',uh60:'UH-60',ah64:'AH-64',ch47:'CH-47'};
const rBrg=(x,z)=>{const b=Math.atan2(x-RADAR.cx,-(z-RADAR.cz));return b<0?b+PI*2:b;},rRng=(x,z)=>Math.hypot(x-RADAR.cx,z-RADAR.cz),rDeg=b=>String(Math.round(b*180/PI)%360||360).padStart(3,'0');
// 산에 가려지는지 (안테나 높이 35m · 지구 곡률 포함)
function rLOS(x,z,y){const d=rRng(x,z);if(d<4000)return true;const drop=q=>q*q/17000000;for(let k=1;k<28;k++){const u=k/28,h=TH_HG(RADAR.cx+(x-RADAR.cx)*u,RADAR.cz+(z-RADAR.cz)*u);if(h>1&&h-drop(d*u)>35+(y-drop(d)-35)*u)return false;}return y-drop(d)>-35*(d/24000);}
function rSources(){const L=[];
  for(const a of ACT){const J=a.J;L.push({k:J,s:'f',x:a.x,z:a.z,y:a.alt,v:a.v,hd:a.alt>3&&J.K?J.K.hd:J.m&&J.m.hdg!=null?J.m.hdg:J.g.rotation.y,vy:J.K?J.K.vy||0:0,cs:a.cs,ty:RTY[J.home&&J.home.type||(a.F&&a.F.ac)]||'',ms:a.F&&a.F.st==='msn'?(MIS[a.F.mis]||{}).s||'':a.F&&(a.F.st==='rtb'||a.F.st==='ret')?'귀환':'출발',F:a.F,w:a.w});}
  for(const H of HELIS){if(H.st==='park'||H.y<3)continue;const p=H.g.position;L.push({k:H,s:'f',x:p.x,z:p.z,y:H.y,v:H.v||0,hd:H.hd||0,vy:0,cs:H.cs,ty:RTY[H.n]||'헬기',ms:H.HF?HMIS[H.HF.m].n:'비행'});}
  for(const B of BANDITS)if(B.alive||B.st==='fall')L.push({k:B,s:'h',x:B.K.x,z:B.K.z,y:B.K.y,v:B.K.v,hd:B.K.hd,vy:B.K.vy||0,cs:B.cs,ty:'전투기',ms:B.alive?'침투':'추락'});
  for(const m of MSLS){if(!m.alive||!m.g.visible)continue;const p=m.g.position,q=m._rp||p,e=m.kind==='srbm'||m.kind==='cm';if(!e&&m.kind!=='pac')continue;L.push({k:m,s:e?'m':'p',x:p.x,z:p.z,y:p.y,v:e?Math.hypot(m.tx-m.sx,m.tz-m.sz)/m.D:900,hd:e?Math.atan2(m.tx-m.sx,m.tz-m.sz):0,vy:0,cs:e?(m.kind==='srbm'?'탄도탄':'순항탄'):'PAC-3',ty:e?(m.kind==='srbm'?'탄도미사일':'순항미사일'):'요격탄',ms:e?`탄착 ${Math.max(0,Math.round(m.D-m.t))}초 전`:'요격 비행'});}
  if(EV.cur&&!EV.cur.hostile){const E=EV.cur;L.push({k:E,s:'u',x:E.x,z:E.z,y:E.alt||30,v:Math.hypot(E.vx||0,E.vz||0),hd:Math.atan2(E.vx||0,E.vz||0),vy:0,cs:'미상',ty:'미식별',ms:'확인 필요'});}
  return L;}
// 지형 반사파: 방위마다 바깥으로 나가며 '새로 보이는 비탈'만 밝게 (뒤쪽은 그림자)
function rClutter(rng,R){const K=rng+'|'+R+'|'+WXNOW+(/rain|storm/.test(WXNOW)?'|'+(performance.now()/9000|0):'');if(RDR.clK===K)return RDR.cl;RDR.clK=K;const c=RDR.cl||(RDR.cl=document.createElement('canvas'));c.width=c.height=R*2;const g=c.getContext('2d'),N=720,st=3,n=R/st|0;
  for(let a=0;a<N;a++){const b=a/N*PI*2,sx=Math.sin(b),sz=-Math.cos(b);let mx=-1;for(let k=2;k<n;k++){const d=k/n*rng,x=RADAR.cx+sx*d,z=RADAR.cz+sz*d,h=TH_HG(x,z);let v=0;
      if(h>12){const e=(h-35-d*d/17000000)/d;if(e>mx){v=Math.min(1,(e-Math.max(mx,-.004))*110+.08);mx=e;}}
      const nz=thH(a*7+k,k*13+a);if(d<rng*.02+1600&&nz>.72)v=Math.max(v,.35*nz);if(nz>.9985)v=Math.max(v,.3);   // 가까운 곳 지면 반사 · 드문 잡음
      if(v>.04){const q=v*(.35+.65*nz),r=k*st;g.fillStyle=`rgba(${90+q*110|0},${190+q*50|0},${95+q*40|0},${Math.min(.85,q)})`;const w=Math.max(1.2,r*PI*2/N*1.5);g.save();g.translate(R+sx*r,R+sz*r);g.rotate(b);g.fillRect(-w/2,-1.4,w,2.8);g.restore();}
      if(/rain|storm/.test(WXNOW)){const w=thF(x/6500+performance.now()/90000,z/6500,3);if(w>.56){const q=(w-.56)*5;g.save();g.translate(R+sx*k*st,R+sz*k*st);g.rotate(b);g.fillStyle=q>.7?'rgba(210,190,70,.3)':'rgba(60,150,120,.26)';g.fillRect(-3,-1.5,6,3);g.restore();}}}}
  return c;}
function rTracks(now){const p=RDR.last||now-60,a0=(p/RDR.T)%1*PI*2,da=Math.min(PI*2,(now-p)/RDR.T*PI*2);RDR.last=now;const seen=new Set();
  for(const s of rSources()){seen.add(s.k);let t=RDR.tr.get(s.k);const d=rRng(s.x,s.z),b=rBrg(s.x,s.z),rel=((b-a0)%(PI*2)+PI*2)%(PI*2);if(t)t.s=s;if(rel>da)continue;
    if(!rLOS(s.x,s.z,s.y)){if(t)t.miss++;continue;}
    if(!t){RDR.tr.set(s.k,t={id:'',tn:String(1000+(++RDR.n%8999)),sq:String(1000+((RDR.n*2731)%6777)).replace(/[89]/g,'5'),h:[],miss:0,s});}
    const nr=(Math.random()-.5)*70,nb=(Math.random()-.5)*.004;t.miss=0;t.h.push({x:RADAR.cx+Math.sin(b+nb)*(d+nr),z:RADAR.cz-Math.cos(b+nb)*(d+nr),y:s.y,v:s.v,hd:s.hd,vy:s.vy,t:now});if(t.h.length>9)t.h.shift();}
  for(const [k,t] of RDR.tr)if(!seen.has(k)&&now-t.h[t.h.length-1].t>RDR.T||t.miss>3){RDR.tr.delete(k);if(RDR.sel===k)RDR.sel=null;}}
function drawBigRadar(now,cv,rng){const land=innerWidth>innerHeight*1.05,W=land?1250:800,H=land?800:1300,dp=Math.min(1.6,Math.max(1,devicePixelRatio||1));if(RDR.W!==W||cv.width!==Math.round(W*dp)){RDR.W=W;RDR.H=H;RDR.land=land;cv.width=Math.round(W*dp);cv.height=Math.round(H*dp);cv.classList.toggle('pt',!land);}
  rTracks(now);const c=cv.getContext('2d'),R=RDR.R,cx=400,cy=400,sc=R/rng,O=RDR.opt,P=(x,z)=>[cx+(x-RADAR.cx)*sc,cy+(z-RADAR.cz)*sc],mono='Consolas,Menlo,"Noto Sans KR",monospace',ang=(now/RDR.T)%1*PI*2;
  c.setTransform(dp,0,0,dp,0,0);c.fillStyle='#05090b';c.fillRect(0,0,W,H);
  // 스코프 바탕
  c.save();c.beginPath();c.arc(cx,cy,R,0,PI*2);c.clip();const bg=c.createRadialGradient(cx,cy,0,cx,cy,R);bg.addColorStop(0,'#061912');bg.addColorStop(1,'#030d0a');c.fillStyle=bg;c.fillRect(cx-R,cy-R,R*2,R*2);
  // 지도 겹쳐 보기: 해안선 · 전선 · 도시
  if(O.map){c.lineWidth=1.1;c.strokeStyle='rgba(120,150,190,.5)';for(const Q of[TH_PTS,...TH_ISL]){c.beginPath();Q.forEach((q,i)=>{const [x,y]=P(...q);i?c.lineTo(x,y):c.moveTo(x,y);});c.closePath();c.stroke();}
    c.strokeStyle='rgba(255,120,90,.6)';c.setLineDash([9,5]);c.beginPath();for(let x=TH_W(-26000),f=0;x<=TH_E(-26000);x+=1000){const q=P(x,TH_FRONT(x));f++?c.lineTo(...q):c.moveTo(...q);}c.stroke();c.setLineDash([]);
    if(rng>=25000){c.fillStyle='rgba(140,165,190,.55)';c.font='10px '+mono;for(const [n,x,z] of TH_CITY){const [a,b]=P(x,z);c.fillRect(a-1.5,b-1.5,3,3);c.fillText(n,a+5,b+3);}}}
  // 거리 원 · 방위선
  c.lineWidth=1;c.font='10px '+mono;for(let k=1;k<=5;k++){const r=R*k/5;c.strokeStyle=k===5?'rgba(90,220,150,.5)':'rgba(90,220,150,.17)';c.beginPath();c.arc(cx,cy,r,0,PI*2);c.stroke();if(k<5){c.fillStyle='rgba(130,230,170,.55)';c.fillText(`${+(rng*k/5000).toFixed(1)}`,cx+3,cy-r+11);}}
  c.strokeStyle='rgba(90,220,150,.1)';for(let a=0;a<12;a++){const b=a*PI/6;c.beginPath();c.moveTo(cx+Math.sin(b)*18,cy-Math.cos(b)*18);c.lineTo(cx+Math.sin(b)*R,cy-Math.cos(b)*R);c.stroke();}
  // 지형 반사파: 빔이 지나간 직후 가장 밝고 천천히 흐려짐
  if(O.clt){const cl=rClutter(rng,R),t=RDR.tmp||(RDR.tmp=document.createElement('canvas'));if(t.width!==R*2)t.width=t.height=R*2;const g=t.getContext('2d');g.globalCompositeOperation='copy';g.drawImage(cl,0,0);if(g.createConicGradient){g.globalCompositeOperation='destination-in';const q=g.createConicGradient(ang-PI/2,R,R);q.addColorStop(0,'rgba(0,0,0,.26)');q.addColorStop(.55,'rgba(0,0,0,.34)');q.addColorStop(1,'rgba(0,0,0,.95)');g.fillStyle=q;g.fillRect(0,0,R*2,R*2);}else c.globalAlpha=.55;c.drawImage(t,cx-R,cy-R);c.globalAlpha=1;}
  // 회전 빔
  for(let i=0;i<34;i++){const b=ang-i*.013;c.strokeStyle=`rgba(110,255,170,${i?.13*(1-i/34):.85})`;c.lineWidth=i?R*.013:1.4;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+Math.sin(b)*R,cy-Math.cos(b)*R);c.stroke();}
  // 활주로 · 접근 연장선
  c.lineWidth=1;c.setLineDash([5,5]);c.strokeStyle='rgba(150,220,255,.35)';for(const z of[RWZ,RWZ2])for(const s of[-1,1]){c.beginPath();c.moveTo(...P(s*RWL/2,z));c.lineTo(...P(s*(RWL/2+9000),z));c.stroke();}c.setLineDash([]);
  c.strokeStyle='rgba(225,245,255,.9)';c.lineWidth=Math.max(1.6,RWW*sc);for(const z of[RWZ,RWZ2]){c.beginPath();c.moveTo(...P(-RWL/2,z));c.lineTo(...P(RWL/2,z));c.stroke();}
  if(rng<=12000){c.strokeStyle='rgba(130,170,190,.45)';c.lineWidth=Math.max(1,14*sc);for(const z of[TWZ,NTWZ]){c.beginPath();c.moveTo(...P(-1350,z));c.lineTo(...P(1350,z));c.stroke();}c.fillStyle='rgba(225,245,255,.8)';c.font='bold 10px '+mono;for(const [z,a,b] of[[RWZ,'13L','31R'],[RWZ2,'13R','31L']]){let q=P(-RWL/2,z);c.fillText(a,q[0]-24,q[1]+4);q=P(RWL/2,z);c.fillText(b,q[0]+6,q[1]+4);}}
  // 방어권 · 위협권 · 적 기지
  {const [x,y]=P(1240,-8);c.strokeStyle='rgba(90,170,255,.4)';c.setLineDash([2,5]);c.lineWidth=1.2;c.beginPath();c.arc(x,y,30000*sc,0,PI*2);c.stroke();c.setLineDash([]);if(30000*sc<R){c.fillStyle='rgba(120,185,255,.7)';c.font='10px '+mono;c.fillText('PAC-3 방어권',x-34,y+30000*sc-5);}}
  if(O.sam){c.font='10px '+mono;for(const e of ENEMY){const [x,y]=P(e.x,e.z);if(e.hp<=0){if(Math.hypot(x-cx,y-cy)<R){c.strokeStyle='rgba(150,160,165,.6)';c.lineWidth=1;c.beginPath();c.moveTo(x-3,y-3);c.lineTo(x+3,y+3);c.moveTo(x+3,y-3);c.lineTo(x-3,y+3);c.stroke();}continue;}
      if(e.ty==='sam'){c.strokeStyle='rgba(255,90,70,.38)';c.fillStyle='rgba(255,60,40,.035)';c.setLineDash([6,4]);c.lineWidth=1.1;c.beginPath();c.arc(x,y,16000*sc,0,PI*2);c.fill();c.stroke();c.setLineDash([]);}
      if(Math.hypot(x-cx,y-cy)>R)continue;c.strokeStyle='rgba(255,110,90,.75)';c.lineWidth=1.1;c.strokeRect(x-3.5,y-3.5,7,7);if(e.ty==='sam'){c.beginPath();c.moveTo(x-3.5,y+3.5);c.lineTo(x,y-1);c.lineTo(x+3.5,y+3.5);c.stroke();}if(rng<=75000&&rng>12000){c.fillStyle='rgba(255,150,130,.6)';c.fillText(ENTYPE[e.ty].n.replace(' 기지','').replace(' 진지',''),x+6,y+3);}}}
  // 진행 중인 작전 표적
  for(const Q of WAR.ops){const T=Q.tgt||Q.dest;if(!T||Q.st!=='act')continue;const [x,y]=P(T.x,T.z);if(Math.hypot(x-cx,y-cy)>R)continue;c.strokeStyle=c.fillStyle='#ffd257';c.lineWidth=1.3;c.beginPath();c.arc(x,y,8,0,PI*2);c.moveTo(x-12,y);c.lineTo(x-4,y);c.moveTo(x+4,y);c.lineTo(x+12,y);c.moveTo(x,y-12);c.lineTo(x,y-4);c.moveTo(x,y+4);c.lineTo(x,y+12);c.stroke();c.font='bold 10px '+mono;c.fillText(`${Q.code} ${Q.tgt?'TGT':'DEST'}`,x+11,y+15);}
  // 항적
  const L=[],boxes=[];RDR.pt=[];for(const [k,t] of RDR.tr){const h=t.h,q=h[h.length-1],s=t.s,air=q.y>3||s.s!=='f';if(!air&&rng>12000)continue;const age=(now-q.t)/1000,ex=q.x+Math.sin(q.hd)*q.v*age,ez=q.z+Math.cos(q.hd)*q.v*age,d=rRng(ex,ez);if(air)L.push({k,t,q,s,d,b:rBrg(ex,ez)});if(d>rng)continue;
    const [x,y]=P(ex,ez),col=s.s==='h'||s.s==='m'?'#ff5a48':s.s==='u'?'#ffd84a':s.s==='p'?'#9fd0ff':air?'#7dffb0':'#5fc8e8',sel=RDR.sel===k;RDR.pt.push([x,y,k]);
    for(let i=0;i<h.length;i++){const [px,py]=P(h[i].x,h[i].z),a=Math.max(.06,Math.exp(-(now-h[i].t)/1000/5)),b=rBrg(h[i].x,h[i].z),r=Math.hypot(px-cx,py-cy),w=air?Math.max(.012,3.2/Math.max(20,r)):.01;c.strokeStyle=`rgba(190,255,205,${a})`;c.lineWidth=air?3:2;c.beginPath();c.arc(cx,cy,r,b-w-PI/2,b+w-PI/2);c.stroke();}   // 원시 반사 신호(호 모양 점) + 지난 위치
    c.strokeStyle=c.fillStyle=col;c.lineWidth=sel?2.2:1.5;c.beginPath();if(s.s==='h'){c.moveTo(x-6,y);c.lineTo(x,y-7);c.lineTo(x+6,y);}else if(s.s==='m'){c.moveTo(x-5,y-5);c.lineTo(x+5,y-5);c.lineTo(x,y+6);c.closePath();}else if(s.s==='u'){c.rect(x-5,y-5,10,10);}else if(s.s==='p')c.arc(x,y,2.5,0,PI*2);else if(air)c.arc(x,y,5.5,PI,PI*2);else c.rect(x-2,y-2,4,4);c.stroke();if(air){c.beginPath();c.arc(x,y,1.2,0,PI*2);c.fill();}
    if(sel){c.setLineDash([3,3]);c.strokeRect(x-12,y-12,24,24);c.setLineDash([]);}
    if(O.vec&&air&&q.v>20){c.lineWidth=1.2;c.beginPath();c.moveTo(x,y);const u=Math.min(60,rng/600);c.lineTo(x+Math.sin(q.hd)*q.v*u*sc,y+Math.cos(q.hd)*q.v*u*sc);c.stroke();}
    if(s.s==='p'||(!air&&rng>6000))continue;
    // 자료 꼬리표: 서로 겹치지 않는 자리를 찾음
    let bx=0,by=0;for(const [ox,oy] of[[14,-26],[14,14],[-86,-26],[-86,14],[14,-54],[14,42],[-86,-54],[-86,42]]){bx=x+ox;by=y+oy;if(!boxes.some(B=>Math.abs(B[0]-bx)<76&&Math.abs(B[1]-by)<27))break;}boxes.push([bx,by]);
    c.globalAlpha=.6;c.lineWidth=1;c.beginPath();c.moveTo(x+(bx>x?5:-5),y+(by>y?4:-4));c.lineTo(bx>x?bx-2:bx+66,by+8);c.stroke();c.globalAlpha=1;c.font='bold 11px '+mono;c.fillText((t.miss?'*':'')+s.cs,bx,by+5);c.font='10.5px '+mono;const fl=String(Math.max(0,Math.round(q.y*3.281/100))).padStart(3,'0');c.fillText(air?`${fl}${q.vy>4?'↑':q.vy<-4?'↓':' '}${String(Math.round(q.v*1.944/10)).padStart(2,'0')} ${s.ty}`:`GND ${Math.round(q.v*1.944)}kt`,bx,by+17);}
  // 레이더 자체 · 커서
  c.strokeStyle='rgba(130,255,180,.8)';c.lineWidth=1;c.beginPath();c.moveTo(cx-5,cy);c.lineTo(cx+5,cy);c.moveTo(cx,cy-5);c.lineTo(cx,cy+5);c.stroke();const C=RDR.cur;let ct='';
  if(C&&Math.hypot(C[0]-cx,C[1]-cy)<R){const wx=RADAR.cx+(C[0]-cx)/sc,wz=RADAR.cz+(C[1]-cy)/sc;c.strokeStyle='rgba(255,255,255,.35)';c.setLineDash([2,4]);c.beginPath();c.moveTo(cx,cy);c.lineTo(C[0],C[1]);c.stroke();c.setLineDash([]);c.strokeStyle='rgba(255,255,255,.8)';c.beginPath();c.moveTo(C[0]-7,C[1]);c.lineTo(C[0]+7,C[1]);c.moveTo(C[0],C[1]-7);c.lineTo(C[0],C[1]+7);c.stroke();ct=`방위 ${rDeg(rBrg(wx,wz))}°  거리 ${(rRng(wx,wz)/1000).toFixed(1)}km  지형 ${Math.round(Math.max(0,TH_HG(wx,wz)))}m`;}
  c.restore();
  // 방위 눈금 테두리
  c.strokeStyle='rgba(120,240,170,.75)';for(let a=0;a<360;a+=2){const b=a*PI/180,l=a%30===0?13:a%10===0?9:4;c.lineWidth=a%30===0?1.8:1;c.beginPath();c.moveTo(cx+Math.sin(b)*(R+1),cy-Math.cos(b)*(R+1));c.lineTo(cx+Math.sin(b)*(R+1+l),cy-Math.cos(b)*(R+1+l));c.stroke();}
  c.fillStyle='#9fe8bd';c.font='bold 11px '+mono;c.textAlign='center';c.textBaseline='middle';for(let a=0;a<360;a+=30){const b=a*PI/180;c.save();c.translate(cx+Math.sin(b)*(R+21),cy-Math.cos(b)*(R+21));c.rotate(a>90&&a<270?b+PI:b);c.fillText(a?String(a).padStart(3,'0'):'N',0,0);c.restore();}c.textAlign='left';c.textBaseline='alphabetic';
  // ---- 오른쪽(세로 화면은 아래) 자료판
  const X=land?826:24,Y=land?22:826,PW=land?404:752,tx=(s,x,y,col='#a9d9bd',f='12px ')=>{c.fillStyle=col;c.font=f+mono;c.fillText(s,x,y);},head=(s,y)=>{c.fillStyle='rgba(70,160,110,.18)';c.fillRect(X,y-14,PW,20);c.fillStyle='#4fd08a';c.fillRect(X,y-14,3,20);tx(s,X+10,y,'#dff7e8','bold 12px ');};
  head('GRS-7 장거리 감시레이더  ·  S밴드 3차원',Y+14);const no=L.filter(q=>q.s.s==='f').length,ho=L.filter(q=>q.s.s==='h').length,mo=L.filter(q=>q.s.s==='m').length,uo=L.filter(q=>q.s.s==='u').length;
  tx(`상태 가동  회전 15rpm  출력 ${(24.6+Math.sin(now/3000)*.2).toFixed(1)}kW  시각 ${todStr()}`,X+4,Y+38);tx(`탐지 ${(rng/1000)|0}km  MTI ${O.clt?'꺼짐(원시 영상)':'켜짐(지형 제거)'}  IFF 모드 4/5`,X+4,Y+55);
  tx(`아군 ${no}`,X+4,Y+76,'#7dffb0','bold 13px ');tx(`적기 ${ho}`,X+84,Y+76,ho?'#ff5a48':'#6d8577','bold 13px ');tx(`미사일 ${mo}`,X+164,Y+76,mo?'#ff5a48':'#6d8577','bold 13px ');tx(`미상 ${uo}`,X+262,Y+76,uo?'#ffd84a':'#6d8577','bold 13px ');
  head('선택 항적 — 화면의 항적을 누르세요',Y+106);const S=L.find(q=>q.k===RDR.sel);
  if(S){const q=S.q,to=((Math.atan2(RADAR.cx-q.x,RADAR.cz-q.z)-q.hd+PI*3)%(PI*2))-PI,vc=q.v*Math.cos(to);tx(`TN ${S.t.tn}  ${S.s.cs}  ${S.s.ty}`,X+4,Y+130,'#fff','bold 14px ');
    tx(`식별 ${S.s.s==='f'?'아군 · 응답기 '+S.t.sq:S.s.s==='u'?'미식별 · 응답 없음':'적 · 응답 없음'}   임무 ${S.s.ms}`,X+4,Y+150);tx(`방위 ${rDeg(S.b)}°   거리 ${(S.d/1000).toFixed(1)}km   침로 ${rDeg((PI-q.hd+PI*2)%(PI*2))}°`,X+4,Y+168);
    tx(`고도 ${Math.round(q.y*3.281).toLocaleString()}ft (${Math.round(q.y)}m) ${q.vy>4?'상승':q.vy<-4?'강하':'수평'}   속도 ${Math.round(q.v*1.944)}kt · M${(q.v/310).toFixed(2)}`,X+4,Y+186);tx(vc>15?`접근 중 — 기지까지 약 ${Math.floor(S.d/vc/60)}분 ${Math.round(S.d/vc%60)}초`:'기지에서 멀어지는 중',X+4,Y+204,vc>15&&S.s.s!=='f'?'#ff8a78':'#a9d9bd');}
  else tx('선택된 항적 없음',X+4,Y+132,'#6d8577');
  head('항적 목록',Y+236);const cw=PW/404,co=[4,52,140,190,246,302,356].map(v=>v*cw);['TN','호출부호','방위','거리','고도','속도','침로'].forEach((s,i)=>tx(s,X+co[i],Y+257,'#6fa98a','11px '));
  const pr={m:0,h:1,u:2,f:3,p:9};L.filter(q=>q.s.s!=='p').sort((a,b)=>pr[a.s.s]-pr[b.s.s]||a.d-b.d).slice(0,land?17:5).forEach((q,i)=>{const y=Y+276+i*18,col=q.s.s==='f'?'#9df0bf':q.s.s==='u'?'#ffd84a':'#ff7a68';if(q.k===RDR.sel){c.fillStyle='rgba(120,255,180,.14)';c.fillRect(X,y-13,PW,18);}RDR.pt.push([X+PW/2,y-4,q.k,PW/2,9]);
    [q.t.tn,q.s.cs,rDeg(q.b),(q.d/1000).toFixed(1),String(Math.max(0,Math.round(q.q.y*3.281/100))).padStart(3,'0'),Math.round(q.q.v*1.944),rDeg((PI-q.q.hd+PI*2)%(PI*2))].forEach((s,k)=>tx(String(s),X+co[k],y,col,'12px '));});
  if(!L.length)tx('공중 항적 없음 — 출격하면 여기에 표시됩니다',X+4,Y+278,'#6d8577');
  const ly=land?H-96:Y+382;head('기호',ly-6);tx('◠ 아군',X+4,ly+18,'#7dffb0');tx('︿ 적기',X+84,ly+18,'#ff5a48');tx('▽ 적 미사일',X+154,ly+18,'#ff5a48');tx('□ 미상',X+262,ly+18,'#ffd84a');tx('꼬리표: 고도(백ft)·속도(십kt)  선: 앞으로 갈 방향',X+4,ly+37,'#7fa892','11px ');tx('빨간 점선 원: 적 방공미사일 사거리  * 신호 끊김',X+4,ly+54,'#7fa892','11px ');tx(ct||'커서를 올리면 방위 · 거리가 나옵니다',X+4,ly+74,ct?'#fff':'#6d8577');}
{const cv=$('radar2'),at=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*RDR.W,(e.clientY-r.top)/r.height*RDR.H];};
  cv.addEventListener('pointermove',e=>{RDR.cur=at(e);});cv.addEventListener('pointerleave',()=>{RDR.cur=null;});
  cv.addEventListener('pointerdown',e=>{const p=RDR.cur=at(e);let b=null,m=26;for(const [x,y,k,w,h] of RDR.pt||[]){if(w){if(Math.abs(p[0]-x)<w&&Math.abs(p[1]-y)<h){b=k;break;}continue;}const d=Math.hypot(p[0]-x,p[1]-y);if(d<m){m=d;b=k;}}RDR.sel=b;if(b)tone(1200,1200,.03,'square',.03);});}
