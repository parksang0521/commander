{
const $=id=>document.getElementById(id);
const PI=Math.PI;
const MODEL_URLS=['f15e.glb'];
const FLEET_URLS=['fleet.glb'];
const EXTRA_URLS=['extra.glb'];

/* ---------- 무장 / 스테이션 / 임무 데이터 ---------- */
const W={
  AIM9:{short:'AIM-9',ko:'단거리 공대공 미사일',kg:85,tpl:'aim9-l1'},
  AIM120:{short:'AIM-120',ko:'중거리 공대공 미사일',kg:161,tpl:'aim120-l1'},
  GBU12:{short:'GBU-12',ko:'500파운드급 레이저 유도폭탄',kg:227,tpl:'gbu12-lc1'},
  GBU24:{short:'GBU-24',ko:'2,000파운드급 레이저 유도폭탄',kg:1050,tpl:'gbu24-l'},
  MK82:{short:'Mk-82',ko:'500파운드급 일반 폭탄',kg:241,tpl:'@mk82'},
  MK84:{short:'Mk-84',ko:'2,000파운드급 일반 폭탄',kg:925,tpl:'@mk84'},
  GBU31:{short:'GBU-31',ko:'2,000파운드급 JDAM (GPS 유도)',kg:934,tpl:'@gbu31'},
  TANK:{short:'600 GAL',ko:'외부 연료탱크(연료 포함)',kg:2000,tpl:'tank-c'}
};
const BODY_R={MK82:.137,MK84:.229,GBU31:.229};
const AC_NAME={F15E:'F-15K',B52:'B-52',B1B:'B-1B',B2:'B-2',F22:'F-22',F35:'F-35'};
// F-15E 스테이션: 날개(레일·파일런) + 동체 중앙 + 좌우 컨포멀 연료탱크(CFT) 접선 장착점
const STA_DEF=[
  ['2A','좌측 날개 외측 레일','rail',{AIM9:'aim9-l1',AIM120:'aim120-l1'}],
  ['2','좌측 날개 파일런','pyl',{TANK:'tank-l',GBU24:'gbu24-l',MK84:'mk84-l'}],
  ['2B','좌측 날개 내측 레일','rail',{AIM9:'aim9-l2',AIM120:'aim120-l2'}],
  ['LC1','좌측 CFT 전방','cft',{GBU12:'gbu12-lc1',MK82:'mk82-lc1'}],
  ['LC2','좌측 CFT 중앙','cft',{GBU12:'gbu12-lc2',MK82:'mk82-lc2'}],
  ['LC3','좌측 CFT 후방','cft',{GBU12:'gbu12-lc3',MK82:'mk82-lc3'}],
  ['5','동체 중앙(센터라인)','pyl',{TANK:'tank-c'}],
  ['RC3','우측 CFT 후방','cft',{GBU12:'gbu12-rc3',MK82:'mk82-rc3'}],
  ['RC2','우측 CFT 중앙','cft',{GBU12:'gbu12-rc2',MK82:'mk82-rc2'}],
  ['RC1','우측 CFT 전방','cft',{GBU12:'gbu12-rc1',MK82:'mk82-rc1'}],
  ['8B','우측 날개 내측 레일','rail',{AIM9:'aim9-r1',AIM120:'aim120-r1'}],
  ['8','우측 날개 파일런','pyl',{TANK:'tank-r',GBU24:'gbu24-r',MK84:'mk84-r'}],
  ['8A','우측 날개 외측 레일','rail',{AIM9:'aim9-r2',AIM120:'aim120-r2'}]
];
// 폭격기: 주기 위치와 폭탄창 장착점(기체 기준 좌표, 기수 +z)
const BOMBERS={
  B52:{node:'b52',x:-820,z:662,ry:PI,len:49,carts:['MK82'],slots:[]},
  B1B:{node:'b1b',x:-555,z:662,ry:PI,len:45,carts:['MK82','MK84','GBU31'],slots:[]},
  B2:{node:'b2',x:-234,z:684,ry:PI,len:21,carts:['MK84','GBU31'],slots:[]},
  F22:{node:'f22',doors:'f22_do',x:475,z:110,len:19,carts:['AIM120'],slots:[]},
  F35:{node:'f35',doors:'f35_do',x:600,z:110,len:17,carts:['AIM120','GBU31','GBU12'],slots:[]}
};
[[2.9,'앞'],[5.1,'가운데'],[7.3,'뒤']].forEach(([z,w],i)=>[[.42,'좌'],[-.42,'우']].forEach(([x,sd],j)=>BOMBERS.B52.slots.push({id:`W${i*2+j+1}`,name:`폭탄창 ${w} ${sd}`,x,z,top:1.2,allow:['MK82']})));
[['F',6.85,'전방'],['M',1.98,'중앙'],['A',-8.19,'후방']].forEach(([b,z,w])=>[[0,3.47,'아래'],[.67,4.14,'좌'],[-.67,4.14,'우']].forEach(([x,cy,sd],j)=>BOMBERS.B1B.slots.push({id:`${b}${j+1}`,name:`${w} 폭탄창 ${sd}`,x,z,cy,allow:['MK82','MK84','GBU31']})));
[[1.18,'L','좌측'],[-1.19,'R','우측']].forEach(([bx,b,w])=>[-.45,.45].forEach(dx=>[[2.8,'앞'],[-.8,'뒤']].forEach(([z,f])=>BOMBERS.B2.slots.push({id:`${b}${BOMBERS.B2.slots.filter(q=>q.id[0]===b).length+1}`,name:`${w} 폭탄창 ${f} ${Math.abs(bx+dx)>Math.abs(bx)?'바깥':'안쪽'}`,x:bx+dx,z,cy:2.1,allow:['MK84','GBU31']}))));
[1,-1].forEach(sd=>[.35,.65,.95].forEach((x,i)=>BOMBERS.F22.slots.push({id:`${sd>0?'L':'R'}${i+1}`,name:`${sd>0?'좌측':'우측'} 주 무장창 ${['안쪽','가운데','바깥'][i]}`,x:sd*x,z:.46,cy:1.12,allow:['AIM120']})));
[1,-1].forEach(sd=>{BOMBERS.F35.slots.push({id:`${sd>0?'L':'R'}1`,name:`${sd>0?'좌측':'우측'} 무장창 안쪽 (공대공)`,x:sd*.6,z:-.76,cy:1.82,allow:['AIM120']});
  BOMBERS.F35.slots.push({id:`${sd>0?'L':'R'}2`,name:`${sd>0?'좌측':'우측'} 무장창 바깥 (공대지)`,x:sd*1.08,z:-.76,cy:1.78,allow:['GBU31','GBU12']});});
let STA=[];
const MISSIONS=[
  {ac:'F15E',name:'근접 항공 지원 (CAS)',desc:'지상군을 직접 지원합니다. CFT에 GBU-12 여섯 발, 자위용 공대공 미사일, 센터라인 연료탱크.',req:{GBU12:6,AIM120:2,AIM9:2,TANK:1}},
  {ac:'F15E',name:'정밀 타격 (딥 스트라이크)',desc:'적 후방의 견고한 표적. 날개 파일런에 GBU-24 두 발, CFT에 GBU-12 네 발.',req:{GBU24:2,GBU12:4,AIM120:2,TANK:1}},
  {ac:'F15E',name:'재래식 폭격 (Mk 폭탄)',desc:'유도 장치 없는 일반 폭탄. CFT에 Mk-82 여섯 발, 날개 파일런에 Mk-84 두 발.',req:{MK82:6,MK84:2,AIM120:2,AIM9:2,TANK:1}},
  {ac:'F15E',name:'공대공 호위',desc:'타격 편대를 엄호합니다. 날개 레일에 공대공 미사일, 외부 연료탱크 세 개.',req:{AIM120:2,AIM9:2,TANK:3}},
  {ac:'B52',name:'B-52 융단 폭격',desc:'폭격기 주기장의 B-52. 폭탄창에 Mk-82 여섯 발을 매답니다.',req:{MK82:6}},
  {ac:'B1B',name:'B-1B 장거리 타격',desc:'세 개의 폭탄창 회전 발사기에 GBU-31·Mk-84·Mk-82를 세 발씩.',req:{GBU31:3,MK84:3,MK82:3}},
  {ac:'B2',name:'B-2 스텔스 침투 타격',desc:'좌우 폭탄창에 GBU-31 네 발과 Mk-84 네 발. 동체 밑이 낮아 앉아서(C) 들어가야 합니다.',req:{GBU31:4,MK84:4}},
  {ac:'F15E',name:'자유 장착 (F-15K)',desc:'목표 없이 스테이션 규칙 안에서 원하는 대로 장착해봅니다.',req:null}
];

