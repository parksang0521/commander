/* ---------- 상태 ---------- */
const st={mi:0,loaded:{},held:null,heldMesh:null,started:false,t0:0,doneAt:0,playing:false};
let yaw=Math.atan2(8,15),pitch=-.12;const pos=new THREE.Vector3(15,1.7,-8);let crouch=false,eyeH=1.7,floorY=0,travelOpen=false;
const headH=()=>crouch?.9:1.85;
const keys={};let eDown=false,prog=0,cur=null,curT=null,locked=false,fallback=false,drag=false,bob=0;

/* 소리 */
let windG=null,ac=null,master=null,wetG=null,doorG=null,stepBuf=null,lastStep=0,jetG=null,runK=0,NB=null,CRK=null,PNK=null,BBK=null,VOICES=[],vehV=null,SIMT=0;
function initAudio(){if(ac)return;try{ac=new (window.AudioContext||window.webkitAudioContext)();}catch(e){return;}
  master=ac.createGain();master.gain.value=.9;const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;master.connect(comp);comp.connect(ac.destination);
  const conv=ac.createConvolver(),len=ac.sampleRate*2.2|0,ir=ac.createBuffer(2,len,ac.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2);}conv.buffer=ir;
  wetG=ac.createGain();wetG.gain.value=.18;master.connect(conv);conv.connect(wetG);wetG.connect(comp);
  // 백색 잡음 · 갈색 잡음 · 애프터버너 파열음(간헐 펄스)
  NB=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);{const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
  const BB=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);{const d=BB.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.5;}}
  CRK=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);{const d=CRK.getChannelData(0);let v=0,w=0,b=0;for(let i=0;i<d.length;i++){b*=.9997;if(Math.random()<.00012)b=1;if(Math.random()<.0012+.009*b){const a=.25+Math.pow(Math.random(),.6)*1.1;v+=Math.random()<.8?a:-a*.55;w+=v*.25;}v*=.62;w*=.93;d[i]=v+w+(Math.random()*2-1)*.03;}}
  PNK=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);{const d=PNK.getChannelData(0);let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;d[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11;b6=w*.115926;}}BBK=BB;
  const bed=(buf,gain,freq,dest)=>{const s=loopSrc(buf),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=freq;const g=ac.createGain();g.gain.value=gain;s.connect(f).connect(g).connect(dest);return g;};
  windG=bed(BB,.02,300,master);doorG=bed(BB,0,150,master);jetG=ac.createGain();
  stepBuf=ac.createBuffer(1,ac.sampleRate*.08|0,ac.sampleRate);{const sd=stepBuf.getChannelData(0);for(let i=0;i<sd.length;i++)sd[i]=(Math.random()*2-1)*Math.exp(-i/(ac.sampleRate*.011));}
  for(let i=0;i<3;i++)VOICES.push(mkVoice());vehV=mkVehVoice();}
function loopSrc(buf,rate=1){const s=ac.createBufferSource();s.buffer=buf;s.loop=true;s.playbackRate.value=rate;s.start(0,Math.random()*(buf.duration-.1));return s;}
// 전투기 한 대의 소리 (2026-12-22 다시 만듦): 팬 휘파람(엔진 2개가 살짝 다른 높이 → 맥놀이) · 압축기 고음 · 거친 하울 · 분홍 잡음 굉음 · 저역 울림 · 애프터버너 떨림 · 크래클.
// 앞에서는 휘파람, 뒤에서는 굉음 · 크래클이 큼. 멀수록 고음이 먼저 사라짐(공기 흡수). 거리 · 방향 · 도플러 · 음속 지연 · 땅 반사 반영
function mkVoice(){const out=ac.createGain();out.gain.value=0;const pan=ac.createStereoPanner?ac.createStereoPanner():null,sum=ac.createGain();out.connect(sum);const dl=ac.createDelay(.2);dl.delayTime.value=.005;const rg=ac.createGain();rg.gain.value=.55;out.connect(dl).connect(rg).connect(sum);
  if(pan){sum.connect(pan);pan.connect(master);}else sum.connect(master);
  const air=ac.createBiquadFilter();air.type='lowpass';air.frequency.value=12000;air.Q.value=.5;air.connect(out);
  const V={out,pan,dl,air,J:null,N:.2,A:0,lt:0};const G=()=>{const g=ac.createGain();g.gain.value=0;g.connect(air);return g;};
  const lane=(buf,rate,type,f,q)=>{const s=loopSrc(buf,rate),fl=ac.createBiquadFilter();fl.type=type;fl.frequency.value=f;if(q)fl.Q.value=q;const g=G();s.connect(fl).connect(g);return {s,fl,g};};
  V.roar=lane(PNK,1,'lowpass',700,.6);V.rum=lane(BBK,1,'lowpass',160);V.crk=lane(CRK,1,'highpass',650);
  V.ab=lane(BBK,.8,'lowpass',95,.9);{const m=ac.createGain();m.gain.value=0;m.connect(V.ab.g.gain);V.abm=m;[6.3,10.9,17.7].forEach((fq,i)=>{const o=ac.createOscillator();o.frequency.value=fq;const k=ac.createGain();k.gain.value=[.5,.35,.2][i];o.connect(k).connect(m);o.start();});}
  V.wn=lane(NB,1,'bandpass',2200,9);
  V.osc=[[1,'sine'],[1.0016,'sine'],[1.83,'sine'],[1.835,'sine']].map(([k,ty])=>{const o=ac.createOscillator();o.type=ty;o.frequency.value=2000*k;const g=G();o.connect(g);o.start();return {o,g,k};});
  {const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=140;const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=1100;b.Q.value=3.5;const g=G();o.connect(b).connect(g);o.start();V.buzz={o,b,g};}
  return V;}
// 애프터버너 점화: 쿵 하는 저음 + 짧은 폭음
function abThump(V,v){const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(64,t);o.frequency.exponentialRampToValueAtTime(26,t+.6);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0005,t+.8);o.connect(g).connect(V.out);o.start(t);o.stop(t+.9);
  const n=ac.createBufferSource(),f=ac.createBiquadFilter(),h=ac.createGain();n.buffer=NB;f.type='lowpass';f.frequency.setValueAtTime(1800,t);f.frequency.exponentialRampToValueAtTime(200,t+.4);h.gain.setValueAtTime(v*.8,t);h.gain.exponentialRampToValueAtTime(.0005,t+.45);n.connect(f).connect(h).connect(V.out);n.start(t);n.stop(t+.5);}
function mkVehVoice(){const out=ac.createGain();out.gain.value=0;out.connect(master);const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=42;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=220;o.connect(f).connect(out);o.start();
  const n=loopSrc(NB,.6),nf=ac.createBiquadFilter();nf.type='lowpass';nf.frequency.value=500;const ng=ac.createGain();ng.gain.value=.25;n.connect(nf).connect(ng).connect(out);return {out,o};}
// 발소리: 군화 뒤꿈치의 둔탁한 저음 + 밑창이 콘크리트를 긁는 짧은 고음
function indoor(x,z){if(ROT07)[x,z]=to07(x,z);for(const S of SHELTERS){const [lx,lz]=shL(S,x,z);if(Math.abs(lx)<HX&&lz>-HZ&&lz<FZ)return true;}for(const H of BH)if(Math.abs(x-H.x)<(H.ex?H.ex[0]:H.W/2)&&Math.abs(z-H.z)<(H.ex?H.ex[1]:H.D/2))return true;const [lx,lz]=toAL(x,z);return Math.abs(lx)<60&&lz>-13.6&&lz<14;}
function surface(x,z){if(x>-1150&&x<-650&&z>-855&&z<-425)return 'gravel';if(indoor(x,z))return 'conc';if(Math.abs(z-RWZ)<RWW/2+8||Math.abs(z-RWZ2)<RWW/2+8)return 'conc';for(const r of PAVES)if(x>r[0]&&x<r[1]&&z>r[2]&&z<r[3])return 'conc';return 'grass';}
function step(run){if(!ac)return;const t=ac.currentTime,sf=surface(pos.x,pos.z);
  if(sf!=='conc'){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(80,t);o.frequency.exponentialRampToValueAtTime(45,t+.08);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(run?.12:.07,t+.006);g.gain.exponentialRampToValueAtTime(.001,t+.1);o.connect(g).connect(master);o.start(t);o.stop(t+.12);
    for(let k=0;k<(sf==='gravel'?3:2);k++){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),h=ac.createGain();s.buffer=NB;f.type='bandpass';f.frequency.value=sf==='gravel'?2200+Math.random()*900:3800+Math.random()*1500;f.Q.value=sf==='gravel'?1.2:.7;
      const t0=t+k*(sf==='gravel'?.018:.03),dur=sf==='gravel'?.045:.07;h.gain.setValueAtTime(0,t0);h.gain.linearRampToValueAtTime((sf==='gravel'?.11:.045)*(run?1.4:1)*(.7+Math.random()*.5),t0+.005);h.gain.exponentialRampToValueAtTime(.001,t0+dur);s.connect(f).connect(h).connect(master);s.start(t0,Math.random()*2,dur+.02);}
    return;}const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(105+Math.random()*25,t);o.frequency.exponentialRampToValueAtTime(52,t+.07);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(run?.2:.13,t+.004);g.gain.exponentialRampToValueAtTime(.001,t+.09);o.connect(g).connect(master);o.start(t);o.stop(t+.11);
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),h=ac.createGain();s.buffer=stepBuf;s.playbackRate.value=.85+Math.random()*.3;f.type='highpass';f.frequency.value=1500+Math.random()*700;h.gain.value=(run?.06:.035)*(.8+Math.random()*.4);s.connect(f).connect(h).connect(master);s.start(t+.006);}
// 효과음: 거친 사각파 대신 부드럽게 걸러낸 소리
function tone(f1,f2,d,type='square',v=.12){if(!ac)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain(),lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=type==='sawtooth'?1300:2600;
  o.type=type==='square'?'triangle':type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.6,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+d+.06);o.connect(lp).connect(g).connect(master);o.start(t);o.stop(t+d+.1);}
// 기체 위치 기록(음속 지연 계산용)
function recHist(a){const J=a.J,h=J.hist||(J.hist=[]);const ab=(J.m&&J.m.abT>0)?1:0;h.push([SIMT,a.x,a.alt,a.z,ab,a.v]);while(h.length>2&&SIMT-h[0][0]>12)h.shift();}
function histAt(h,t){if(t<=h[0][0])return h[0];for(let i=h.length-1;i>0;i--){const b=h[i],a=h[i-1];if(a[0]<=t){const f=(t-a[0])/Math.max(1e-6,b[0]-a[0]);return a.map((v,k)=>v+(b[k]-v)*f);}}return h[h.length-1];}
const _cr=new THREE.Vector3(),_cf=new THREE.Vector3();
// 2026-12-22: 기종별 엔진 소리 — w:팬 휘파람 [기본, 출력 따라 오르는 폭] · k:휘파람 4음(가까운 값끼리 맥놀이 — 엔진 수가 많을수록 더 웅웅) · wg 휘파람 · rg 굉음 · rf 굉음 밝기 · mg 저음 울림 · cg 크래클 · bz [톱니 하울 분모, 크기] · sp 스풀 속도(클수록 느림) · prop 프로펠러 날개 통과음(Hz)
const ETP={f15e:{w:[1500,1250],k:[1,1.0016,1.83,1.835],wg:1,rg:1,rf:1,mg:1,cg:1,bz:[14,.06],sp:1},
  f18:{w:[1650,1300],k:[1,1.0019,1.9,1.906],wg:1,rg:.95,rf:1.05,mg:.9,cg:1,bz:[13,.06],sp:.95},
  f16:{w:[1750,1350],k:[1,1.0003,1.62,1.6205],wg:.9,rg:.85,rf:1.1,mg:.8,cg:.9,bz:[16,.05],sp:.85},
  f22:{w:[1300,1000],k:[1,1.0022,2.1,2.106],wg:.8,rg:1.25,rf:.85,mg:1.3,cg:1.3,bz:[11,.09],sp:1.1},
  f35:{w:[1050,950],k:[1,1.0004,2.4,2.41],wg:.7,rg:1.4,rf:.72,mg:1.65,cg:1.5,bz:[9,.13],sp:1.1},
  b52:{w:[2300,700],k:[1,1.006,1.013,1.021],wg:1.5,rg:1.3,rf:.68,mg:1.5,cg:.55,bz:[20,.1],sp:1.9},
  b1b:{w:[1200,900],k:[1,1.004,1.009,1.9],wg:1,rg:1.45,rf:.7,mg:1.7,cg:1.1,bz:[10,.08],sp:1.5},
  b2:{w:[1400,800],k:[1,1.003,1.007,2.2],wg:.55,rg:.85,rf:.5,mg:1.2,cg:.2,bz:[12,.03],sp:1.5},
  c17:{w:[900,1500],k:[1,1.003,2,2.006],wg:1.5,rg:.85,rf:.78,mg:1.1,cg:.08,bz:[6,.13],sp:1.7},
  c5:{w:[800,1400],k:[1,1.004,2,2.009],wg:1.4,rg:.9,rf:.72,mg:1.2,cg:.08,bz:[6,.12],sp:1.8},
  kc330:{w:[1000,1600],k:[1,1.0012,2,2.003],wg:1.3,rg:.8,rf:.8,mg:1,cg:.06,bz:[6,.1],sp:1.7},
  c130:{w:[3200,1200],k:[1,1.002,1.5,1.503],wg:.45,rg:.55,rf:.5,mg:1.2,cg:0,bz:[1,.3],sp:1.3,prop:68}};
function updateJetAudio(){if(!ac||!VOICES.length)return;const L=camera.position,C=343,t=ac.currentTime;
  if(windG){const k=.5+.5*Math.sin(t*.13)*Math.sin(t*.37+1);windG.gain.setTargetAtTime(towerMode?.012:.012+.035*k,t,.8);}
  {const ins=indoor(L.x,L.z);wetG.gain.setTargetAtTime(ins?.5:.12,t,.4);}camera.getWorldDirection(_cf);_cr.set(-_cf.z,0,_cf.x).normalize();
  const cand=[];for(const a of ACT){const h=a.J.hist;if(!h||h.length<2)continue;let S=h[h.length-1];for(let k=0;k<2;k++){const d=Math.hypot(S[1]-L.x,S[2]-L.y,S[3]-L.z);S=histAt(h,SIMT-d/C);}
    const P=histAt(h,S[0]-.3),d=Math.max(5,Math.hypot(S[1]-L.x,S[2]-L.y,S[3]-L.z)),ux=(S[1]-L.x)/d,uy=(S[2]-L.y)/d,uz=(S[3]-L.z)/d;
    const vx=(S[1]-P[1])/.3,vy=(S[2]-P[2])/.3,vz=(S[3]-P[3])/.3,sp=Math.hypot(vx,vy,vz)||1,vr=vx*ux+vy*uy+vz*uz,front=-(vx*ux+vy*uy+vz*uz)/sp;
    const ab=S[4]>.5,air=S[2]>3,T=ab?1:air?.55:(S[5]>15?.8:.22);cand.push({a,J:a.J,d,vr,front,ab,T,air,pan:_cr.x*ux+_cr.z*uz,score:T*(ab?2:1)/(d+40)});}
  cand.sort((p,q)=>q.score-p.score);const top=cand.slice(0,3);
  for(const V of VOICES){if(V.J&&!top.some(c=>c.J===V.J))V.J=null;}
  for(const c of top){if(!VOICES.some(V=>V.J===c.J)){const V=VOICES.find(V=>!V.J);if(V)V.J=c.J;}}
  for(const V of VOICES){const c=top.find(c=>c.J===V.J);const tc=.08,dt=Math.min(.5,Math.max(0,t-V.lt));V.lt=t;
    if(!c){V.out.gain.setTargetAtTime(0,t,.4);V.J0=null;continue;}
    if(c.J.eng&&c.J.eng.pg)c.J.eng.pg.gain.setTargetAtTime(0,t,1.5);   // 시동 소리는 택싱부터 이 목소리가 이어받음
    const E=ETP[c.J.type]||ETP.f15e,tgt=c.ab?1:c.T;if(V.J0!==c.J){V.J0=c.J;V.N=tgt;V.A=c.ab?1:0;}
    V.N+=(tgt-V.N)*(1-Math.exp(-dt/((tgt>V.N?1.7:2.6)*E.sp)));const ab0=V.A>.5;V.A+=((c.ab?1:0)-V.A)*(1-Math.exp(-dt/.3));const N=V.N,A=V.A;
    const dop=Math.max(.55,Math.min(1.8,C/(C+c.vr))),gd=Math.pow(1+c.d/110,-1.35),behind=(1-c.front)/2,fr=1-behind;
    if(!ab0&&V.A>.5&&c.d<4000)abThump(V,Math.min(.9,gd*2.2));
    V.out.gain.setTargetAtTime(1,t,.05);if(V.pan)V.pan.pan.setTargetAtTime(Math.max(-1,Math.min(1,c.pan)),t,tc);
    {const hs=Math.max(.5,c.a.alt+1),hl=camera.position.y,dh=Math.max(1,Math.sqrt(Math.max(1,c.d*c.d-(hs-hl)**2)));const dd=(Math.hypot(dh,hs+hl)-Math.hypot(dh,hs-hl))/C;V.dl.delayTime.setTargetAtTime(Math.max(.00005,Math.min(.15,dd)),t,.04);}
    V.air.frequency.setTargetAtTime(Math.max(220,Math.min(16000,19000/(1+c.d/230))),t,tc);
    V.roar.fl.frequency.setTargetAtTime((450+2600*N+2200*A)*E.rf,t,tc);V.roar.s.playbackRate.setTargetAtTime(dop*(.9+.2*N),t,tc);V.roar.g.gain.setTargetAtTime(E.rg*gd*(.07+.8*Math.pow(N,1.6))*(.4+1.2*behind)*(1+.5*A),t,tc);
    V.rum.s.playbackRate.setTargetAtTime(dop,t,tc);V.rum.g.gain.setTargetAtTime(E.mg*gd*(.1+.7*N*N)*(.6+.6*behind)*(1+.9*A),t,tc);
    const ag=gd*1.3*A*(.6+.8*behind);V.ab.g.gain.setTargetAtTime(ag,t,tc);V.abm.gain.setTargetAtTime(ag*.45,t,tc);V.ab.s.playbackRate.setTargetAtTime(dop*.8,t,tc);
    V.crk.s.playbackRate.setTargetAtTime(dop,t,tc);V.crk.g.gain.setTargetAtTime(E.cg*gd*(1.5*A+1.6*Math.max(0,N-.78))*(.2+1.1*behind),t,.12);
    const fw=(E.w[0]+E.w[1]*N)*dop,wf=E.wg*gd*(c.air?.5:1)*(.3+1.2*fr*fr)*(1-.55*A)*Math.min(1,900/(c.d+200));
    V.osc.forEach((q,i)=>{q.o.frequency.setTargetAtTime(fw*E.k[i],t,tc);q.g.gain.setTargetAtTime(wf*(E.k[i]<1.4?.05:.022)*(.7+.5*N),t,tc);});
    V.wn.fl.frequency.setTargetAtTime(fw,t,tc);V.wn.g.gain.setTargetAtTime(wf*.5,t,tc);
    if(E.prop){V.buzz.o.frequency.setTargetAtTime(E.prop*(.9+.12*N)*dop,t,tc);V.buzz.b.frequency.setTargetAtTime(240+420*N,t,tc);V.buzz.g.gain.setTargetAtTime(gd*E.bz[1]*(.5+.8*N)*(.6+.5*fr),t,tc);}   // 프로펠러: 웅웅거리는 날개 통과음
    else{V.buzz.o.frequency.setTargetAtTime(fw/E.bz[0],t,tc);V.buzz.b.frequency.setTargetAtTime(800+900*N,t,tc);V.buzz.g.gain.setTargetAtTime(wf*E.bz[1]*(N<.6?1:.45),t,tc);}}
  // 차량 엔진: 가장 가까운 움직이는 차량 하나
  if(vehV){let best=null,bd=1e9;for(const v of VEH){const p=v.g.position,d=Math.hypot(p.x-L.x,p.z-L.z);if(d<bd){bd=d;best=v;}}
    if(best){vehV.o.frequency.setTargetAtTime(38+best.v*3.5,t,.2);vehV.out.gain.setTargetAtTime(Math.min(.35,14/(bd+12))*(.5+Math.min(1,best.v/6)),t,.2);}else vehV.out.gain.setTargetAtTime(0,t,.3);}}
// F-15 엔진 시동: JFS(제트연료 시동기)가 휘파람 소리를 내며 돌고 → 오른쪽 엔진 크랭킹 → 점화(쿵) → 아이들 → 왼쪽 엔진 → JFS 정지
function engStart(dest){const t=ac.currentTime,o={nodes:[],g:ac.createGain(),fq:[],gn:[]};const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=9000;o.g.connect(lp).connect(dest||master);o.g.gain.value=1;
  const A=n=>{o.nodes.push(n);return n;},G=(v=0)=>{const g=ac.createGain();g.gain.value=v;g.connect(o.g);o.gn.push(g.gain);return g;};
  const osc=(ty,f0,dst)=>{const x=A(ac.createOscillator());x.type=ty;x.frequency.setValueAtTime(f0,t);if(dst)x.connect(dst);x.start(t);return x;};
  const nz=(buf,type,f0,q,dst)=>{const s=A(loopSrc(buf)),b=ac.createBiquadFilter();b.type=type;b.frequency.setValueAtTime(f0,t);if(q)b.Q.value=q;s.connect(b).connect(dst);return b;};
  // JFS(소형 가스터빈 시동기): 높게 올라가는 휘파람 + 거친 윙윙 + 배기 쉭 소리 → 27초부터 꺼짐
  const jg=G(),j1=osc('sine',220,jg),j2=osc('sine',330,G()),jz=osc('sawtooth',30,null);const j2g=j2.context&&o.gn[o.gn.length-1];
  j1.frequency.exponentialRampToValueAtTime(5200,t+6.5);j1.frequency.setValueAtTime(5200,t+27);j1.frequency.exponentialRampToValueAtTime(260,t+34);
  j2.frequency.exponentialRampToValueAtTime(7900,t+6.5);j2.frequency.setValueAtTime(7900,t+27);j2.frequency.exponentialRampToValueAtTime(400,t+34);
  jg.gain.setValueAtTime(0,t);jg.gain.linearRampToValueAtTime(.028,t+3);jg.gain.setValueAtTime(.028,t+27);jg.gain.linearRampToValueAtTime(0,t+34);
  j2g.setValueAtTime(0,t);j2g.linearRampToValueAtTime(.01,t+4);j2g.setValueAtTime(.01,t+27);j2g.linearRampToValueAtTime(0,t+33);
  {const b=ac.createBiquadFilter();b.type='bandpass';b.Q.value=4;b.frequency.setValueAtTime(300,t);b.frequency.exponentialRampToValueAtTime(2400,t+6.5);const g=G();jz.connect(b).connect(g);jz.frequency.exponentialRampToValueAtTime(260,t+6.5);jz.frequency.setValueAtTime(260,t+27);jz.frequency.exponentialRampToValueAtTime(25,t+34);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.018,t+3);g.gain.setValueAtTime(.018,t+27);g.gain.linearRampToValueAtTime(0,t+33);}
  {const g=G(),b=nz(PNK,'bandpass',400,1.1,g);b.frequency.exponentialRampToValueAtTime(3200,t+7);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.09,t+3.5);g.gain.setValueAtTime(.09,t+27);g.gain.linearRampToValueAtTime(0,t+34);}
  o.eng=[0,1].map(i=>{const t0=t+8+i*12,f=2150+i*55;
    // 크랭킹: 팬이 느리게 돌며 바람 소리 · 낮은 휘파람
    const wg=G(),w=osc('sine',60,wg),hg=G(),h=osc('sine',110,hg),bg=G(),bz=osc('sawtooth',8,null);
    const bb=ac.createBiquadFilter();bb.type='bandpass';bb.Q.value=3.5;bb.frequency.setValueAtTime(500,t0);bb.frequency.linearRampToValueAtTime(1500,t0+14);bz.connect(bb).connect(bg);
    w.frequency.setValueAtTime(60,t0);w.frequency.exponentialRampToValueAtTime(f*.32,t0+5);w.frequency.exponentialRampToValueAtTime(f,t0+14);
    h.frequency.setValueAtTime(110,t0);h.frequency.exponentialRampToValueAtTime(f*.6,t0+5);h.frequency.exponentialRampToValueAtTime(f*1.83,t0+14);
    bz.frequency.setValueAtTime(8,t0);bz.frequency.exponentialRampToValueAtTime(f/14,t0+14);
    wg.gain.setValueAtTime(0,t0);wg.gain.linearRampToValueAtTime(.012,t0+4);wg.gain.linearRampToValueAtTime(.04,t0+14);hg.gain.setValueAtTime(0,t0);hg.gain.linearRampToValueAtTime(.014,t0+14);bg.gain.setValueAtTime(0,t0);bg.gain.linearRampToValueAtTime(.012,t0+6);bg.gain.linearRampToValueAtTime(.02,t0+14);
    const ng=G(),nb=nz(NB,'bandpass',300,8,ng);nb.frequency.setValueAtTime(300,t0);nb.frequency.exponentialRampToValueAtTime(f,t0+14);ng.gain.setValueAtTime(0,t0);ng.gain.linearRampToValueAtTime(.08,t0+14);
    const wd=G(),wl=nz(PNK,'lowpass',150,.7,wd);wl.frequency.setValueAtTime(150,t0);wl.frequency.linearRampToValueAtTime(600,t0+5);wl.frequency.linearRampToValueAtTime(1300,t0+14);
    wd.gain.setValueAtTime(0,t0);wd.gain.linearRampToValueAtTime(.07,t0+4.5);wd.gain.linearRampToValueAtTime(.3,t0+5.6);wd.gain.linearRampToValueAtTime(.2,t0+14);
    const rd=G(),rl=nz(BBK,'lowpass',120,0,rd);rd.gain.setValueAtTime(0,t0+5);rd.gain.linearRampToValueAtTime(.35,t0+6);rd.gain.linearRampToValueAtTime(.18,t0+14);
    // 점화기 딸깍거림(초당 4번) → 점화 '훅' 저음
    for(let k=0;k<9;k++){const tk=t0+3+k*.25,s=A(ac.createBufferSource()),fb=ac.createBiquadFilter(),g=G();s.buffer=NB;fb.type='highpass';fb.frequency.value=2500;g.gain.setValueAtTime(.12,tk);g.gain.exponentialRampToValueAtTime(.0005,tk+.025);s.connect(fb).connect(g);s.start(tk);s.stop(tk+.04);}
    const b=A(ac.createOscillator());b.type='sine';b.frequency.setValueAtTime(70,t0+5);b.frequency.exponentialRampToValueAtTime(28,t0+6.2);const bgn=G();bgn.gain.setValueAtTime(0,t0+5);bgn.gain.linearRampToValueAtTime(.4,t0+5.06);bgn.gain.exponentialRampToValueAtTime(.001,t0+6.6);b.connect(bgn);b.start(t0+5);b.stop(t0+7);
    o.fq.push([w.frequency,70],[h.frequency,110],[bz.frequency,6],[nb.frequency,200],[wl.frequency,120]);
    return {w,wg};});
  setTimeout(()=>{if(engineOn===o)toast('JFS 가동 · 오른쪽 엔진 크랭킹');},7500);setTimeout(()=>{if(engineOn===o)toast('오른쪽 엔진 점화');},13000);setTimeout(()=>{if(engineOn===o)toast('왼쪽 엔진 점화');},25000);setTimeout(()=>{if(engineOn===o)toast('양쪽 엔진 아이들 · JFS 정지');},34000);
  return o;}
// 엔진 정지: 회전이 천천히 내려가며 휘파람이 낮아지고 바람 소리가 잦아듦
function engStop(o){const t=ac.currentTime;const hold=p=>{p.cancelScheduledValues(t);p.setValueAtTime(Math.max(1e-4,p.value),t);return p;};
  o.fq.forEach(([p,v])=>hold(p).exponentialRampToValueAtTime(v,t+13));o.gn.forEach(p=>hold(p).linearRampToValueAtTime(0,t+12));
  o.g.gain.setValueAtTime(1,t+12);o.g.gain.linearRampToValueAtTime(0,t+13);setTimeout(()=>o.nodes.forEach(n=>{try{n.stop();}catch(e){}}),14000);}
const clunk=()=>{tone(150,60,.18,'sine',.22);setTimeout(()=>tone(1400,1100,.05,'triangle',.05),60);};

const RADIO=[];
// 2026-12-12: 무전은 부대별 — br 'air'(기본 · 공군기지) · 'navy' · 'army' · 'jcs' · 'all'(작전사령부 전과 보고 등). 지금 있는 곳의 무전만 화면에 뜸
function radioAll(w,m){radio(w,m,'all');}
function radio(who,msg,br){br=br||'air';const el=document.createElement('div');el.innerHTML=`📻 <b>${who}</b> ${msg}`;$('radio').appendChild(el);RADIO.push(el);while(RADIO.length>4)RADIO.shift().remove();setTimeout(()=>{el.style.opacity=0;setTimeout(()=>el.remove(),1300);},9000);}
let toastT=0;function toast(s){const t=$('toast');t.textContent=s;t.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>t.style.opacity=0,1800);}
const fmtT=ms=>{const s=Math.floor(ms/1000);return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;};
const curAc=()=>MISSIONS[st.mi].ac;
const counts=()=>{const c={};for(const k in st.loaded){const l=st.loaded[k];if(l.ac!==curAc())continue;c[l.type]=(c[l.type]||0)+1;}return c;};
const weight=()=>Object.values(st.loaded).filter(l=>l.ac===curAc()).reduce((a,l)=>a+W[l.type].kg,0);
const slotPos=(s,t)=>new THREE.Vector3(s.pos.x,s.cy!==undefined?s.cy:s.top-(BODY_R[t]||.2),s.pos.z);

function setHeld(t){
  if(st.heldMesh){camera.remove(st.heldMesh);st.heldMesh=null;}
  st.held=t;
  if(t){const m=buildWeapon(t);m.scale.setScalar(t==='TANK'?.16:(t==='GBU24'||t==='MK84'||t==='GBU31')?.17:.22);m.position.set(.3,-.3,-.85);m.rotation.set(.08,PI-.04,0);m.traverse(o=>{o.castShadow=false;});camera.add(m);st.heldMesh=m;}
  $('held').textContent=t?`들고 있는 무장: ${W[t].short} · ${W[t].ko}`:'';
  STA.forEach(s=>s.dot.visible=!!t&&!st.loaded[s.key]&&s.allow.includes(t));
}
function mount(s){
  const t=st.held,rec={type:t,ac:s.ac};
  if(s.map){rec.name=s.map[t];STORE[rec.name].visible=true;}
  else{const m=buildWeapon(t);m.position.copy(slotPos(s,t));if(BOMBERS[s.ac])m.rotation.y=BOMBERS[s.ac].ry||0;scene.add(m);rec.mesh=m;}
  st.loaded[s.key]=rec;setHeld(null);clunk();toast(`${AC_NAME[s.ac]} ${s.id} · ${W[t].short} 장착`);afterChange();
}
function unmount(s){
  const l=st.loaded[s.key];if(l.name)STORE[l.name].visible=false;if(l.mesh&&l.mesh.parent)l.mesh.parent.remove(l.mesh);delete st.loaded[s.key];setHeld(l.type);tone(300,500,.12,'triangle');toast(`${AC_NAME[s.ac]} ${s.id} 분리`);afterChange();
}
function afterChange(){renderLoad();renderMission();checkDone();}

/* 문 개폐 */
const doorWord=()=>door===doorT?(door>0?'열림':'닫힘'):(doorT>door?'여는 중':'닫는 중');
function toggleDoor(){
  const next=doorT>0?0:1;
  if(next===0&&(q=>q[1]>FZ-.6&&q[1]<DZ+1&&Math.abs(q[0])<30)(l07(pos.x,pos.z)))return toast('방폭문 작동구역에서 벗어난 뒤 닫으세요');
  doorT=next;lastHorn=0;tone(700,700,.12,'square',.08);toast(next?'방폭문 개방':'방폭문 폐쇄');
}
function updateDoor(raw,now){
  const moving=door!==doorT;
  if(moving){door+=Math.sign(doorT-door)*raw/DOOR_TIME;door=Math.max(0,Math.min(1,door));if(Math.abs(door-doorT)<1e-4)door=doorT;
    leaves.forEach((l,i)=>l.position.x=(i?1:-1)*CAPW*door);
    if(now-lastHorn>1300){lastHorn=now;tone(430,410,.55,'sawtooth',.035);}
    if(door===doorT){tone(120,50,.35,'square',.15);setTimeout(captureEnv,60);}}
  if(doorG)doorG.gain.setTargetAtTime(moving?.5:0,ac.currentTime,.25);
  const on=moving&&Math.floor(now/260)%2===0;
  beaconM.emissiveIntensity=moving?(on?BEACON_ON:.4):0;beaconL.intensity=moving?(on?1.4:.2):0;
}

function actionFor(t){
  if(!t)return null;const h=st.held;
  if(t.kind==='depot')return depAct();
  if(t.kind==='hqdesk')return {txt:`<kbd>E</kbd>지휘 통제 단말기 — 편대 편성 · 임무 하달 · 출격 · 귀환 명령`,run:toggleCmd};
  if(t.kind==='hqphone'){const E=EV.cur,A=evAlertF();if(E&&E.st==='wait')return {txt:`<kbd>E</kbd>🚨 비상 직통전화 — ${E.t}: 출격시킬 알러트 편대 고르기`,run:()=>evScramble()};
    return A?{txt:`<kbd>E</kbd>비상 직통전화 — ${A.cs} 편대 비상출격 명령`,run:()=>orderScramble(A)}:{txt:'비상 직통전화 — 출격 가능한 알러트 편대 없음'};}
  if(t.kind==='hqboard')return {txt:`<kbd>E</kbd>작전 상황판 — 관제탑 레이더 화면으로 보기`,run:()=>setTower(true)};
  if(t.kind==='c17ramp')return {txt:`<kbd>E</kbd>C-17 화물 램프 · 화물문 ${t.C.dT>0?'닫기':'열기'}${t.C.d!==t.C.dT?' · 작동 중':''}`,run:()=>{{const q=c17Q(pos.x,pos.z);if(t.C.dT>0&&q&&q.C===t.C&&q.lz<=t.C.zH&&Math.abs(q.lx)<2.2){toast('램프 위에서는 닫을 수 없습니다 — 화물칸 안이나 밖으로 비켜 주세요');return;}}t.C.dT=t.C.dT>0?0:1;tone(420,420,.15,'square',.08);toast(`C-17 화물 램프 ${t.C.dT?'내림 — 화물칸으로 걸어 들어갈 수 있습니다':'올림'}`);}};
  if(t.kind==='bhdoor')return {txt:`<kbd>E</kbd>${t.H.nm||'B-2 격납고 대형 문'} ${t.H.dT>0?'닫기':'열기'}${t.H.d!==t.H.dT?' · 작동 중':''}`,run:()=>{t.H.dT=t.H.dT>0?0:1;tone(520,520,.15,'square',.08);toast(`${t.H.nm||'B-2 격납고 문'} ${t.H.dT?'개방':'폐쇄'}`);}};
  if(t.kind==='sdoor')return {txt:`<kbd>E</kbd>엄체호 ${t.S.no}호 방폭문 ${t.S.dT>0?'닫기':'열기'}${t.S.d!==t.S.dT?' · 작동 중':''}`,run:()=>{t.S.dT=t.S.dT>0?0:1;tone(700,700,.12,'square',.08);toast(`엄체호 ${t.S.no}호 방폭문 ${t.S.dT?'개방':'폐쇄'}`);}};
  if(t.kind==='adoor')return {txt:`<kbd>E</kbd>ALERT ${t.i+1} 방폭문 ${aDoorT[t.i]>0?'닫기':'열기'}`,run:()=>{aDoorT[t.i]=aDoorT[t.i]>0?0:1;tone(700,700,.12,'square',.08);}};
  if(t.kind==='scramble')return {txt:ALERTF[0]&&ALERTF[0].st!=='park'?'ALERT 1·2 출격 진행 중':`<kbd>E</kbd>스크램블 — ALERT 1·2 공대공 편대 비상출격`,run:ALERTF[0]&&ALERTF[0].st==='park'?startScramble:null};
  if(t.kind==='board')return {txt:`<kbd>E</kbd>${ANAME[t.type]} 기체 관리 — 탑승 · 무장 · 무장창`,run:()=>openAc(t)};
  if(t.kind==='door')return {txt:`<kbd>E</kbd>방폭문 ${doorT>0?'닫기':'열기'} · 현재 ${doorWord()}`,run:toggleDoor};
  if(t.kind==='cart'){
    if(h)return {txt:`<kbd>E</kbd>${W[h].short} 카트에 반납`,run:()=>{setHeld(null);tone(500,300,.1,'triangle');}};
    return {txt:`<kbd>E</kbd>${W[t.type].short} 꺼내기 · ${W[t.type].ko}`,run:()=>{setHeld(t.type);tone(400,700,.1,'triangle');}};
  }
  const o=st.loaded[t.key],allow=t.allow.map(a=>W[a].short).join(', '),nm=`${AC_NAME[t.ac]} ${t.id}`;
  if(h){
    if(o)return {txt:`${nm} 사용 중 (${W[o.type].short}) — 먼저 빈손으로 분리하세요`,bad:true};
    if(!t.allow.includes(h))return {txt:`${W[h].short}은(는) ${nm}에 장착할 수 없습니다 · 허용: ${allow}`,bad:true};
    return {txt:`<kbd>E 길게</kbd>${W[h].short} → ${nm} ${t.name} 장착`,hold:t.kind==='bay'?1.8:1.4,run:()=>mount(t)};
  }
  if(o)return {txt:`<kbd>E 길게</kbd>${nm} ${W[o.type].short} 분리`,hold:1,run:()=>unmount(t)};
  return {txt:`${nm} · ${t.name} — 비어 있음 · 허용: ${allow}`};
}
const fwd=new THREE.Vector3(),tmp=new THREE.Vector3();
function findTarget(){
  camera.getWorldDirection(fwd);let best=null,bs=-9;
  for(const it of interact){if(it.off&&it.off())continue;tmp.subVectors(it.f07?w07(it.pos):it.pos,camera.position);const d=tmp.length();if(d>4.2)continue;tmp.divideScalar(d);const dot=fwd.dot(tmp);if(dot<(it.kind==='board'?.8:.9))continue;
    let sc=dot-d*.025;if(st.held&&it.isSta&&!st.loaded[it.key]&&it.allow.includes(st.held))sc+=.03;if(sc>bs){bs=sc;best=it;}}
  return best;
}

/* ---------- HUD ---------- */
function renderLoad(){
  $('loadT').textContent=`로드아웃 · ${AC_NAME[curAc()]}`;
  $('stList').innerHTML=STA.filter(s=>s.ac===curAc()).map(s=>{const l=st.loaded[s.key];return `<div class="sta${l?' on':''}${curT===s?' hl':''}"><b>${s.id}</b><span>${l?W[l.type].short:'—'}</span></div>`;}).join('');
  $('wt').innerHTML=`${curAc()==='F15E'?'외부':'탑재'} 무장 중량 <span class="num">${weight().toLocaleString()}</span> kg`;
}
function renderMission(){
  const m=MISSIONS[st.mi],c=counts();$('mName').textContent=m.name;
  if(!m.req){$('mReq').innerHTML=Object.keys(W).map(t=>`<li><span>${W[t].short}</span><span class="num">${c[t]||0}</span></li>`).join('');return;}
  let h=Object.entries(m.req).map(([t,n])=>{const k=c[t]||0;return `<li class="${k===n?'ok':k>n?'over':''}"><span>${W[t].short}</span><span class="num">${k} / ${n}</span></li>`;}).join('');
  for(const t in c)if(!m.req[t])h+=`<li class="over"><span>불필요: ${W[t].short}</span><span class="num">${c[t]}</span></li>`;
  $('mReq').innerHTML=h;
}
function checkDone(){
  const m=MISSIONS[st.mi];if(!m.req||st.doneAt)return;const c=counts();
  const ok=Object.keys(W).every(t=>(c[t]||0)===(m.req[t]||0));const nLoaded=Object.values(st.loaded).filter(l=>l.ac===m.ac).length;
  if(ok){st.doneAt=performance.now();$('dName').textContent=m.name;$('dTime').textContent=fmtT(st.doneAt-st.t0);
    $('dInfo').textContent=`${AC_NAME[m.ac]} 장착 스테이션 ${nLoaded}곳 · 무장 중량 ${weight().toLocaleString()}kg. 정비사 최종 점검과 안전핀 제거만 남았습니다.`;
    tone(520,1040,.35,'triangle',.12);setTimeout(()=>tone(780,1560,.4,'triangle',.1),180);
    st.playing=false;document.exitPointerLock&&document.exitPointerLock();$('pause').hidden=true;$('done').hidden=false;}
}
function resetLoad(){for(const k in st.loaded){const l=st.loaded[k];if(l.name)STORE[l.name].visible=false;if(l.mesh)scene.remove(l.mesh);}st.loaded={};setHeld(null);st.doneAt=0;st.t0=performance.now();afterChange();}

/* ---------- 메뉴 ---------- */
function renderMenu(){}
function lock(){if(TOUCH||towerMode){fallback=true;return;}try{const p=renderer.domElement.requestPointerLock();if(p&&p.catch)p.catch(()=>{});}catch(e){lockFail();}}
// 2026-12-23: 브라우저는 ESC 직후 1초쯤 마우스 고정을 거절함 → 예전엔 한 번 거절되면 우클릭 고정이 계속 꺼졌음. 이제 잠시 뒤 다시 시도하고, 한 번도 된 적 없을 때만 끌어서 보기로 바꿈
var lkN=0,lkT=0,lkOK=false;
function lockFail(){if(TOUCH||towerMode||lkT)return;if(++lkN<3){lkT=setTimeout(()=>{lkT=0;if(st.playing&&!locked&&!mapOpen&&!uiOpen&&!freeCur&&!towerMode)lock();},1300);return;}lkN=0;if(lkOK){freeCur=true;toast('화면 고정됨 — 우클릭하면 시점 이동');}else fallback=true;}
function play(){st.playing=true;$('menu').hidden=$('pause').hidden=$('done').hidden=true;$('hud').hidden=false;$('touch').hidden=!TOUCH;$('topbar').hidden=false;lock();}
function startPos(){const a=curAc();if(a==="F15E"){pos.set(8,1.7,15+DZ07);yaw=Math.atan2(8,15);}else{const B=BOMBERS[a],f=B.ry?-1:1;pos.set(B.x+9,1.7,B.z+f*(B.len/2+11));yaw=Math.atan2(9,f*(B.len/2+6));}pitch=-.06;}
$('go').onclick=()=>{if(!ready)return;initAudio();if(boarded)unboard();resetLoad();startPos();crouch=false;st.started=true;renderMission();renderLoad();play();if(curAc()!=='F15E')toast(`${AC_NAME[curAc()]} 앞입니다 · 옆의 무장 트레일러에서 폭탄을 꺼내세요`);};
$('resume').onclick=play;
$('reset').onclick=()=>{resetLoad();play();};
const toMenu=()=>{$('pause').hidden=$('done').hidden=true;goOffice();play();toast('비행단장실');};
$('toMenu').onclick=toMenu;$('dMenu').onclick=toMenu;
$('dStay').onclick=()=>{$('done').hidden=true;play();};
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement;if(locked){freeCur=false;lkN=0;lkOK=true;if(!towerMode)fallback=false;}if(!locked&&st.playing&&!fallback&&!mapOpen&&!uiOpen&&!freeCur)pause();});
// 2026-12-22: 우클릭 = 화면 고정(마우스 커서로 버튼 클릭) ↔ 다시 우클릭 = 마우스로 시점 이동. ESC는 일시정지
var freeCur=false;addEventListener('contextmenu',e=>{if(st.started)e.preventDefault();});addEventListener('mousedown',e=>{if(e.button!==2||TOUCH||!st.playing||towerMode||mapOpen)return;e.preventDefault();if(locked){freeCur=true;document.exitPointerLock();toast('화면 고정 — 마우스로 버튼을 누르세요 · 우클릭하면 다시 시점 이동');}else{if(uiOpen)return;freeCur=false;fallback=false;lkN=0;lock();}});addEventListener('keydown',e=>{if(e.code==='Escape'&&freeCur&&st.playing&&!uiOpen&&!mapOpen){freeCur=false;pause();}});
document.addEventListener('pointerlockerror',lockFail);
function pause(){st.playing=false;$('touch').hidden=true;$('topbar').hidden=true;toggleRadar(false);$('setp').hidden=true;$('bSet').classList.remove('on');joyReset();Object.keys(keys).forEach(k=>keys[k]=false);eDown=false;
  $('pInfo').textContent=`제7전술비행단장 · 소장 ★★ · 근무 ${fmtT(performance.now()-st.t0)} · 작전 중 편대 ${FLIGHTS.filter(F=>F.st!=='park').length} · 돌발상황 대응 ${EV.ok}건`;$('pause').hidden=false;}
renderer.domElement.addEventListener('click',()=>{if(st.started&&st.playing&&!locked&&!fallback&&!freeCur)lock();});
renderer.domElement.addEventListener('mousedown',()=>drag=true);addEventListener('mouseup',()=>drag=false);
addEventListener('mousemove',e=>{if(!st.playing)return;if(mapOpen){if(drag){const k=2*MV.h/innerHeight;MV.cx-=e.movementX*k;MV.cz-=e.movementY*k;}return;}if(locked||(drag&&!freeCur)){yaw-=e.movementX*.0022/ZOOM;pitch=Math.max(-1.45,Math.min(1.35,pitch-e.movementY*.0022/ZOOM));}});
addEventListener('keydown',e=>{
  if(!st.playing){return;}
  keys[e.code]=true;
  const wasB=!!boarded;
  if(e.code==='KeyE'&&!e.repeat&&!wasB){eDown=true;if(cur&&cur.run&&!cur.hold)cur.run();}
  if(e.code==='KeyQ'&&st.held){toast(`${W[st.held].short} 카트로 반납`);setHeld(null);}
  if(e.code==='KeyC'&&!e.repeat){if(crouch&&ogMin(pos.x,pos.z)<1.85)toast('머리 위가 낮아 일어설 수 없어요');else crouch=!crouch;}
  if(e.code==='KeyM'&&!e.repeat&&!boarded)openMap(!mapOpen);
  if(e.code==='KeyT'&&!e.repeat&&!mapOpen)toggleRadar();
if(e.code==='KeyV'&&!e.repeat&&!boarded&&!towerMode){TP=!TP;toast(TP?'3인칭 시점 — 다시 V를 누르면 1인칭':'1인칭 시점');}
  if(e.code==='KeyK'&&!e.repeat&&!mapOpen)toggleCmd();
  if(e.code==='KeyJ'&&!e.repeat&&!mapOpen)toggleSit();
  if(e.code==='KeyG'&&!e.repeat&&!mapOpen){const o=ordList()[0];if(o&&o.a!=='cxl')ordDo(o);}
  if(e.code==='KeyH'&&!e.repeat&&!mapOpen)goOffice('비행단장실');
  if(e.code==='KeyZ'&&!e.repeat)setZoom(ZOOM>1.5?1:4);
  if(mapOpen&&/^(Digit|Numpad)\d$/.test(e.code)){trBuf+=e.code.slice(-1);$('trBuf').textContent=`이동 번호: ${trBuf}`;clearTimeout(trTimer);trTimer=setTimeout(goBuf,900);}
  if(mapOpen&&(e.code==='Enter'||e.code==='NumpadEnter'))goBuf();
  if(wasB&&(e.code==='KeyF'||e.code==='KeyE')&&!e.repeat)unboard();
  if(boarded&&e.code==='KeyR'&&!e.repeat)toggleEngine();
  if(e.code==='Escape'&&mapOpen){openMap(false);return;}
  if(e.code==='Escape'&&fallback)pause();
});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='KeyE')eDown=false;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;eDown=false;});
/* ---------- 아이패드 · 터치 조작: 왼쪽 아래 조이스틱 + 오른쪽 버튼 + 화면 드래그로 시선 ---------- */
const TOUCH=('ontouchstart' in window)||navigator.maxTouchPoints>0;
if(TOUCH)document.body.classList.add('touch');
const JOY={on:false,id:null,x:0,y:0};
function joyReset(){JOY.on=false;JOY.id=null;JOY.x=JOY.y=0;$('knob').style.transform='';$('joy').classList.remove('run');}
function joyMove(t){const r=$('joy').getBoundingClientRect(),R=r.width/2;let dx=t.clientX-(r.left+R),dy=t.clientY-(r.top+R);const m=Math.hypot(dx,dy),M=R-14;if(m>M){dx*=M/m;dy*=M/m;}
  JOY.x=dx/M;JOY.y=dy/M;$('knob').style.transform=`translate(${dx}px,${dy}px)`;$('joy').classList.toggle('run',Math.hypot(JOY.x,JOY.y)>.82);}
$('joy').addEventListener('touchstart',e=>{e.preventDefault();const t=e.changedTouches[0];JOY.on=true;JOY.id=t.identifier;joyMove(t);},{passive:false});
$('joy').addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches)if(t.identifier===JOY.id)joyMove(t);},{passive:false});
const joyEnd=e=>{for(const t of e.changedTouches)if(t.identifier===JOY.id)joyReset();};
$('joy').addEventListener('touchend',joyEnd);$('joy').addEventListener('touchcancel',joyEnd);
const RUN={on:false};let runShow=false,runShown=false;
let tbKey='';const TB=k=>document.querySelector(`#tbtns [data-k="${k}"]`);
function tbUpdate(){if(!TOUCH||!st.playing)return;const k=[!!boarded,!!st.held,crouch,mapOpen,towerMode].join();if(k===tbKey)return;tbKey=k;
  TB('KeyQ').style.visibility=st.held&&!boarded?'visible':'hidden';TB('KeyR').style.visibility=boarded?'visible':'hidden';
  TB('KeyE').style.visibility=boarded?'visible':'hidden';
  $('joy').style.visibility=boarded||mapOpen||towerMode?'hidden':'visible';$('tbtns').style.visibility=towerMode?'hidden':'visible';}
// 화면 톡 치기 = E(사용) · 손가락을 가만히 누르고 있기 = E 길게(장착 · 분리) — 오른쪽 아래 버튼 대신
{const TAP={id:null,x:0,y:0,t:0,held:false,tm:0};
  const can=()=>st.playing&&!boarded&&!mapOpen&&!towerMode;
  renderer.domElement.addEventListener('touchstart',e=>{if(!can()||e.touches.length>1){clearTimeout(TAP.tm);TAP.id=null;return;}const t=e.changedTouches[0];
    Object.assign(TAP,{id:t.identifier,x:t.clientX,y:t.clientY,t:performance.now(),held:false});clearTimeout(TAP.tm);
    TAP.tm=setTimeout(()=>{if(TAP.id!=null&&can()){TAP.held=true;fireKey('KeyE','keydown');}},420);},{passive:true});
  renderer.domElement.addEventListener('touchmove',e=>{for(const t of e.changedTouches)if(t.identifier===TAP.id&&Math.hypot(t.clientX-TAP.x,t.clientY-TAP.y)>14){clearTimeout(TAP.tm);if(!TAP.held)TAP.id=null;}},{passive:true});
  const tapEnd=e=>{for(const t of e.changedTouches){if(t.identifier!==TAP.id)continue;clearTimeout(TAP.tm);
    if(TAP.held)fireKey('KeyE','keyup');else if(performance.now()-TAP.t<350&&can()){fireKey('KeyE','keydown');setTimeout(()=>fireKey('KeyE','keyup'),60);}
    TAP.id=null;TAP.held=false;}};
  renderer.domElement.addEventListener('touchend',tapEnd);renderer.domElement.addEventListener('touchcancel',tapEnd);}
const fireKey=(code,type)=>dispatchEvent(new KeyboardEvent(type,{code,key:code}));
document.querySelectorAll('#tbtns .tb').forEach(b=>{const k=b.dataset.k;
  b.addEventListener('touchstart',e=>{e.preventDefault();b.classList.add('on');fireKey(k,'keydown');},{passive:false});
  const up=e=>{e.preventDefault();b.classList.remove('on');fireKey(k,'keyup');};b.addEventListener('touchend',up,{passive:false});b.addEventListener('touchcancel',up,{passive:false});});
