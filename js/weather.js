/* ---------- 날씨 (맑음 · 흐림 · 안개 · 비 · 눈 · 바람 · 자동) + 왼쪽 위 ⚙ 설정 창 ----------
   하늘 색 · 안개 거리 · 햇빛 세기를 시간대 계산(todTick) 뒤에 덧입히고, 비 · 눈 · 바람 입자를 카메라 주변에 뿌린다.
   저장: localStorage 'f15wx' (날씨 선택) */
const WXDEF={clear:{n:'맑음',ic:'☀',grey:0,ff:1,fn:1,sun:1},cloudy:{n:'흐림',ic:'☁',grey:.75,ff:.7,fn:.55,sun:.3},fog:{n:'안개',ic:'🌫',grey:.92,ff:.055,fn:.01,sun:.35},
  rain:{n:'비',ic:'🌧',grey:.85,ff:.33,fn:.12,sun:.15},snow:{n:'눈',ic:'❄',grey:.82,ff:.2,fn:.08,sun:.3,white:1},wind:{n:'바람',ic:'💨',grey:.3,ff:.85,fn:.8,sun:.85}};
const WXK=Object.keys(WXDEF);
let WXMODE='clear';try{const q=localStorage.getItem('f15wx');if(q==='auto'||WXDEF[q])WXMODE=q;}catch(e){}
let WXNOW=WXMODE==='auto'?'clear':WXMODE,WXT=420+Math.random()*300;
const WXP={grey:0,ff:1,fn:1,sun:1,white:0};Object.assign(WXP,WXDEF[WXNOW]);WXP.white=WXDEF[WXNOW].white||0;
const WXG_D=new THREE.Color(0x9aa1a8),WXG_S=new THREE.Color(0xc9ced3),WXG_N=new THREE.Color(0x171b21),_wxg=new THREE.Color();
function wxApply(f){const P=WXP;if(P.grey<.005&&P.ff>.995)return;
  _wxg.copy(WXG_D).lerp(WXG_S,P.white);_wxg.lerp(WXG_N,1-f);
  skyU.top.value.lerp(_wxg,P.grey);skyU.hor.value.lerp(_wxg,P.grey*.92);skyU.bot.value.lerp(_wxg,P.grey*.5);skyU.sunAmt.value*=1-P.grey*.95;
  scene.fog.color.lerp(_wxg,P.grey);scene.fog.near*=P.fn;scene.fog.far*=P.ff;sun.intensity*=P.sun;}
function setWeather(m,quiet){WXMODE=m;try{localStorage.setItem('f15wx',m);}catch(e){}
  if(m!=='auto')WXNOW=m;else{WXT=420+Math.random()*300;}
  todTick(0);if(!quiet)toast(m==='auto'?'날씨가 자동으로 바뀝니다 (몇 분마다)':`날씨: ${WXDEF[m].ic} ${WXDEF[m].n}`);setRender();}
// 입자: 비(빗줄기) · 눈(눈송이) · 바람(바람 줄) — 카메라를 따라다니는 상자 안에서 떨어지고 넘치면 위로 되돌림
const WXB=30,WXH=26;
function wxLines(n,col,op){const g=new THREE.BufferGeometry(),p=new Float32Array(n*6);g.setAttribute('position',new THREE.BufferAttribute(p,3));
  const o=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false}));o.frustumCulled=false;o.visible=false;o.userData.n=n;scene.add(o);return o;}
const rainO=wxLines(3200,0xe2e8ef,.6),windO=wxLines(420,0xffffff,.16);
const snowO=(()=>{const n=2600,g=new THREE.BufferGeometry(),p=new Float32Array(n*3);g.setAttribute('position',new THREE.BufferAttribute(p,3));
  const o=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,map:glowT,size:.34,transparent:true,opacity:.95,depthWrite:false}));o.frustumCulled=false;o.visible=false;o.userData.n=n;scene.add(o);return o;})();
const wxR=(a)=>(Math.random()*2-1)*a;
function wxSeed(o,kind){const p=o.geometry.attributes.position.array,n=o.userData.n;o.userData.v=new Float32Array(n);
  for(let i=0;i<n;i++){const x=wxR(WXB),y=Math.random()*WXH-4,z=wxR(WXB);
    if(kind==='snow'){p.set([x,y,z],i*3);o.userData.v[i]=.6+Math.random()*.7;}
    else if(kind==='rain'){p.set([x,y,z,x+.15,y+1.3,z],i*6);o.userData.v[i]=17+Math.random()*6;}
    else{const L=2+Math.random()*3;p.set([x,y*.4,z,x+L,y*.4,z],i*6);o.userData.v[i]=14+Math.random()*12;}}
  o.geometry.attributes.position.needsUpdate=true;o.userData.seeded=1;}
let WXSND=null;
function wxSound(dt){if(!ac||!master)return;
  if(!WXSND){try{const len=ac.sampleRate*2|0,b=ac.createBuffer(1,len,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
      const mk=(type,fq,q)=>{const s=ac.createBufferSource();s.buffer=b;s.loop=true;const f=ac.createBiquadFilter();f.type=type;f.frequency.value=fq;f.Q.value=q;const g=ac.createGain();g.gain.value=0;s.connect(f);f.connect(g);g.connect(master);s.start();return {g,f};};
      WXSND={rain:mk('lowpass',2400,.4),wind:mk('bandpass',420,.8),t:0};}catch(e){WXSND={fail:1};}}
  if(WXSND.fail)return;WXSND.t+=dt;const on=st.playing&&!mapOpen,inQ=WXSND.inside?.35:1,w=WXNOW;
  const rv=on&&w==='rain'?.16*inQ:0,wv=on?(w==='wind'?.2+.12*Math.sin(WXSND.t*.7)+.06*Math.sin(WXSND.t*2.3):w==='snow'?.05:w==='rain'?.04:0)*inQ:0;
  WXSND.rain.g.gain.setTargetAtTime(rv,ac.currentTime,.6);WXSND.wind.g.gain.setTargetAtTime(Math.max(0,wv),ac.currentTime,.6);WXSND.wind.f.frequency.setTargetAtTime(380+160*Math.sin(WXSND.t*.5),ac.currentTime,.5);}
function wxTick(dt,inside){
  // 자동 날씨: 몇 분마다 바뀜
  if(WXMODE==='auto'&&st.playing){WXT-=dt;if(WXT<=0){WXT=360+Math.random()*420;const pool=['clear','clear','cloudy','cloudy','fog','rain','rain','snow','wind'].filter(k=>k!==WXNOW);WXNOW=pool[Math.random()*pool.length|0];
      radio('기상대',`기상 변화 — ${WXDEF[WXNOW].ic} ${WXDEF[WXNOW].n}. ${WXNOW==='fog'?'시정 불량, 이착륙 주의.':WXNOW==='rain'?'활주로 젖음, 제동 거리 증가 주의.':WXNOW==='snow'?'강설 — 제설 대기.':WXNOW==='wind'?'강한 측풍 주의.':'기상 양호.'}`);}}
  // 하늘 · 안개 값은 천천히(약 4초) 목표로 바뀜
  const D=WXDEF[WXNOW],k=Math.min(1,dt*.6);for(const q of['grey','ff','fn','sun'])WXP[q]+=(D[q]-WXP[q])*k;WXP.white+=((D.white||0)-WXP.white)*k;
  if(WXSND)WXSND.inside=inside;wxSound(dt);
  const show=st.started&&!mapOpen&&!inside,cp=camera.position;
  for(const [o,kind] of[[rainO,'rain'],[snowO,'snow'],[windO,'wind']]){const v=show&&WXNOW===kind;o.visible=v;if(!v)continue;if(o.parent!==scene)scene.add(o);if(!o.userData.seeded)wxSeed(o,kind);
    o.position.set(cp.x,cp.y,cp.z);const p=o.geometry.attributes.position.array,V=o.userData.v,n=o.userData.n,t=performance.now()*.001;
    if(kind==='snow'){for(let i=0;i<n;i++){const j=i*3;p[j+1]-=V[i]*dt;p[j]+=Math.sin(t*.8+i)*dt*.35+dt*.4;p[j+2]+=Math.cos(t*.6+i*1.7)*dt*.3;
        if(p[j+1]<-cp.y-.2){p[j+1]+=WXH;p[j]=wxR(WXB);p[j+2]=wxR(WXB);}if(p[j]>WXB)p[j]-=WXB*2;}}
    else if(kind==='rain'){for(let i=0;i<n;i++){const j=i*6,dy=V[i]*dt,dx=dy*.12;p[j+1]-=dy;p[j+4]-=dy;p[j]+=dx;p[j+3]+=dx;
        if(p[j+1]<-cp.y-.2){const x=wxR(WXB),y=p[j+1]+WXH,z=wxR(WXB);p[j]=x;p[j+1]=y;p[j+2]=z;p[j+3]=x+.15;p[j+4]=y+1.3;p[j+5]=z;}}}
    else{for(let i=0;i<n;i++){const j=i*6,dx=V[i]*dt;p[j]+=dx;p[j+3]+=dx;p[j+1]+=Math.sin(t*2+i)*dt*.3;p[j+4]=p[j+1];
        if(p[j]>WXB){const L=p[j+3]-p[j];p[j]=-WXB;p[j+3]=-WXB+L;p[j+1]=p[j+4]=-cp.y+.2+Math.random()*10;p[j+2]=p[j+5]=wxR(WXB);}}}
    o.geometry.attributes.position.needsUpdate=true;}}
/* ---------- ⚙ 설정 창: 시간 · 날씨 · 그래픽 · 캠페인 ---------- */
function setOpen(){return !$('setp').hidden;}
function toggleSet(on=!setOpen()){if(on===setOpen())return;$('setp').hidden=!on;$('bSet').classList.toggle('on',on);
  if(on){if(!$('cmd').hidden)toggleCmd();if(!$('sit').hidden)toggleSit();$('acp').hidden=true;setRender();uiMode(true);}else uiMode(panOpen());tone(900,900,.04,'square',.03);}
function setRender(){if(!setOpen())return;const b=(a,v,on,t)=>`<button class="b${on?' on':''}" data-a="${a}" data-v="${v}">${t}</button>`;
  let h=`<h4>🕒 시간</h4><div class="cur">지금 ${todStr()} · ${TODLOCK?`${TODNM[TODLOCK]} 고정`:'자동으로 흐르는 중 (15분마다 낮 ↔ 밤)'}</div><div class="bt">`;
  h+=b('tod','',!TODLOCK,'🔄 자동')+b('tod','day',TODLOCK==='day','☀ 낮')+b('tod','dawn',TODLOCK==='dawn','🌅 새벽')+b('tod','night',TODLOCK==='night','🌙 밤')+'</div>';
  h+=`<h4>🌦 날씨</h4><div class="cur">지금 ${WXDEF[WXNOW].ic} ${WXDEF[WXNOW].n}${WXMODE==='auto'?' · 자동으로 바뀌는 중':''}</div><div class="bt">`;
  h+=WXK.map(k=>b('wx',k,WXMODE===k,`${WXDEF[k].ic} ${WXDEF[k].n}`)).join('')+b('wx','auto',WXMODE==='auto','🔄 자동')+'</div>';
  h+=`<h4>🖥 그래픽</h4><div class="bt">${b('gfx','1',FX,'고품질')}${b('gfx','0',!FX,'가벼움 (발열 · 배터리 ↓)')}</div>`;
  h+=`<h4>📜 캠페인</h4>${campSummary()}<div class="bt"><button class="b red" data-a="campReset">${CAMPRST?'정말 지울까요? 한 번 더 누르면 처음부터':'캠페인 처음부터 다시 (기록 삭제)'}</button></div>`;
  $('setBody').innerHTML=h;}
let CAMPRST=0;
$('setp').addEventListener('click',e=>{const bt=e.target.closest('button');if(!bt)return;const a=bt.dataset.a,v=bt.dataset.v;
  if(a==='close'){toggleSet(false);return;}
  if(a!=='campReset')CAMPRST=0;
  if(a==='tod'){TODLOCK=v||null;try{localStorage.setItem('f15tod',TODLOCK||'');}catch(e){}todTick(0);todLbl();toast(TODLOCK?`시간을 ${TODNM[TODLOCK]}(으)로 고정했습니다`:'시간이 다시 자동으로 흐릅니다');}
  if(a==='wx')setWeather(v);
  if(a==='gfx')setFX(v==='1');
  if(a==='campReset'){if(!CAMPRST){CAMPRST=1;}else{CAMPRST=0;campReset();}}
  clunk();setRender();});
