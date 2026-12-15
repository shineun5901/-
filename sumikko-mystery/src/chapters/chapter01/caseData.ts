import type { Character, Evidence, FinalAnswer } from '../../types/game';

export const chapter01 = {
  id:'chapter01', number:'01', title:'사라진 딸기 케이크', subtitle:'잠긴 방에 남은 것은 다섯 개의 기억뿐.',
  briefing:'오후 8시, 딸기 케이크는 분명 식탁 위에 있었다. 8시 30분, 잠긴 방에서 케이크만 사라졌다.',
  truth:{
    responsible:'tori', time:'20:10', method:'vent', evidence:'E05', contradiction:'S02',
    explanation:'토리는 13분 빠른 벽시계를 이용해 실제 8시보다 늦게 케이크를 본 것처럼 모두의 기억을 고정했다. 8시 10분, 카펫 아래 통풍구로 케이크를 내려 보낸 뒤 8시 30분에야 사라진 것처럼 꾸몄다.'
  },
  timeline:[
    ['19:47','벽시계가 8시를 가리킨다. 실제 시각보다 13분 빠르다.'],['19:52','말로가 케이크를 식탁에 놓는다.'],
    ['20:02','루미가 부엌으로 찻물을 가지러 간다.'],['20:08','브램블이 창가 화분에 물을 준다.'],
    ['20:10','토리가 카펫 아래 통풍구로 케이크를 내린다.'],['20:18','피핀이 우편 종을 울린다.'],
    ['20:22','3분간 정전. 모두 자리에 멈춘다.'],['20:30','빈 받침대가 발견된다.'],['20:43','벽시계가 8시 56분을 가리킨다.']
  ],
  solutionRequirements:['E01','E02','E05','E08','E11','S02']
} as const;

export const characters:Character[]=[
  {id:'mallow',name:'말로',role:'제빵사',color:'#F5D5DA',statement:'벽시계가 8시를 치고 나서 케이크를 올렸어요. 그 뒤론 손대지 않았어요.',unlocked:'시계가 실제보다 빨랐다면, 케이크를 둔 시각도 8시 전이었겠네요…',contradictionEvidence:'E01',cropPosition:'0%'},
  {id:'tori',name:'토리',role:'시계 수리공',color:'#D7EAE0',statement:'8시 15분에 시계를 확인했어요. 케이크는 그대로였고, 카펫엔 가까이 가지 않았습니다.',unlocked:'…그 시계가 13분 빠른 걸 알고 있었어요. 하지만 카펫은 건드리지 않았습니다.',contradictionEvidence:'E05',cropPosition:'25%'},
  {id:'pippin',name:'피핀',role:'우편 배달부',color:'#E9C7A5',statement:'8시 18분 우편 종이 울릴 때 문 옆에 있었어요. 케이크는 의자 때문에 보이지 않았죠.',unlocked:'종소리 직전 토리가 테이블 아래에서 일어나는 걸 봤어요.',contradictionEvidence:'E08',cropPosition:'50%'},
  {id:'lumi',name:'루미',role:'사서',color:'#C8D8E8',statement:'찻물을 가지러 갔다가 8시 5분쯤 돌아왔어요. 제 차는 아직 뜨거웠어요.',unlocked:'컵의 온도로 보면 제가 돌아온 때는 실제 8시 2분쯤이에요.',contradictionEvidence:'E02',cropPosition:'75%'},
  {id:'bramble',name:'브램블',role:'정원사',color:'#B99A7A',statement:'창문은 계속 잠겨 있었어요. 8시 10분엔 화분 옆에 있었습니다.',unlocked:'정전 전에 카펫 한쪽이 들려 있었어요. 말할 용기가 없었어요.',contradictionEvidence:'E04',cropPosition:'100%'}
];

export const evidence:Evidence[]=[
  {id:'E01',name:'13분 빠른 벽시계',short:'바늘 뒤의 수리 표식',description:'벽시계는 실제 시각보다 정확히 13분 빠르다.',location:'빵집 응접실',foundAt:'20:43',characters:['mallow','tori'],caseId:'chapter01',analysis:'8시 타종은 실제 19:47이었다. 모든 구두 시각을 13분 보정해야 한다.',hotspot:{x:60,y:7,w:13,h:23},requiredInspections:2},
  {id:'E02',name:'식어버린 찻잔',short:'온도와 차 고리',description:'루미의 차는 진술보다 훨씬 오래 식어 있었다.',location:'식탁',foundAt:'20:36',characters:['lumi'],caseId:'chapter01',analysis:'찻물은 실제 20:02경 부어졌다. 루미의 이동 시각은 거짓이 아닌 시계 오독이다.',hotspot:{x:34,y:38,w:16,h:19},requiredInspections:1},
  {id:'E03',name:'딸기 크림 포크',short:'말로의 포크가 아님',description:'손잡이에 딸기 크림이 묻었지만 케이크를 자른 흔적은 없다.',location:'식탁',foundAt:'20:35',characters:['pippin'],caseId:'chapter01',analysis:'받침대 가장자리를 밀 때 묻은 크림이다.',hotspot:{x:40,y:51,w:14,h:13},requiredInspections:1},
  {id:'E04',name:'안쪽 창문 걸쇠',short:'먼지가 끊기지 않음',description:'걸쇠와 창틀 먼지가 온전하다.',location:'창가',foundAt:'20:39',characters:['bramble'],caseId:'chapter01',analysis:'창문은 사건 동안 열리지 않았다.',hotspot:{x:84,y:17,w:15,h:32},requiredInspections:1},
  {id:'E05',name:'들린 카펫 모서리',short:'원형 눌림 자국',description:'카펫 아래 작은 음식용 통풍구와 바퀴 자국, 토리의 시계 기름이 남아 있다.',location:'식탁 아래',foundAt:'20:41',characters:['tori','bramble'],caseId:'chapter01',analysis:'케이크 받침대가 통풍구 아래 리프트로 내려갔다. 황동 기어용 청색 기름은 토리의 도구와 일치한다.',hotspot:{x:43,y:70,w:37,h:18},requiredInspections:2},
  {id:'E06',name:'다섯 목격자의 진술',short:'같은 시계에 의존',description:'모두 다른 행동을 말하지만 시각은 벽시계 하나에 의존한다.',location:'응접실',foundAt:'20:50',characters:['mallow','tori','pippin','lumi','bramble'],caseId:'chapter01',analysis:'독립 증언처럼 보여도 시간 기준이 같으므로 상호 검증이 아니다.',requiredInspections:1},
  {id:'E07',name:'잠긴 방문',short:'안쪽 열쇠',description:'열쇠는 사건 내내 방 안 자물쇠에 꽂혀 있었다.',location:'응접실 문',foundAt:'20:32',characters:['mallow'],caseId:'chapter01',analysis:'범인은 방 안의 다섯 명 중 하나이며 출입은 없었다.',hotspot:{x:44,y:19,w:9,h:25},requiredInspections:1},
  {id:'E08',name:'8시 18분 우편 종',short:'기계식 기록',description:'현관 종 기록 장치는 실제 20:18에 울림을 남겼다.',location:'문 옆 기록기',foundAt:'20:48',characters:['pippin'],caseId:'chapter01',analysis:'벽시계와 독립된 정확한 시간 기준이다.',requiredInspections:1},
  {id:'E09',name:'3분 정전 기록',short:'20:22—20:25',description:'배전함 자동 기록에 3분 정전이 남아 있다.',location:'주방 배전함',foundAt:'20:46',characters:['tori','lumi'],caseId:'chapter01',analysis:'정전은 실제 범행 시각보다 12분 늦은 미끼다.',hotspot:{x:20,y:23,w:17,h:18},requiredInspections:1},
  {id:'E10',name:'빈 케이크 받침대',short:'회전한 긁힘',description:'받침대 바닥에 원형 회전 자국이 있다.',location:'식탁 중앙',foundAt:'20:31',characters:['mallow'],caseId:'chapter01',analysis:'케이크를 들어 옮기지 않고 받침대째 밀었다.',hotspot:{x:48,y:42,w:17,h:16},requiredInspections:1},
  {id:'E11',name:'회중시계 수리표',short:'토리의 필체',description:'벽시계 오차 +13분을 토리가 오후 6시에 기록했다.',location:'토리의 조끼',foundAt:'21:02',characters:['tori'],caseId:'chapter01',analysis:'토리만 사건 전에 오차를 정확히 알고 있었다.',requiredInspections:1},
  {id:'E12',name:'지하 선반의 크림',short:'딸기 씨 한 알',description:'통풍구 아래 선반에서 같은 크림과 딸기 씨가 발견됐다.',location:'지하 저장실',foundAt:'21:08',characters:['tori'],caseId:'chapter01',analysis:'통풍구 수법을 물리적으로 확증한다.',hotspot:{x:18,y:41,w:12,h:18},requiredInspections:1}
];

export const hints=[
  '다섯 명의 시각 진술이 정말 서로 독립적인지 확인하세요.',
  '벽시계와 우편 종은 서로 다른 시간 기준입니다. 13분을 보정해 보세요.',
  '실제 20:10에 테이블 아래에 접근할 수 있었고 시계 오차를 미리 알던 인물은 단 한 명입니다.'
];

export function checkFinalAnswer(answer:FinalAnswer){
  const t=chapter01.truth;
  const fields=(['responsible','time','method','evidence','contradiction'] as const).map(k=>answer[k]===t[k]);
  const concepts=['13분','벽시계','통풍구'];
  const explanation=concepts.filter(word=>answer.explanation.includes(word)).length>=2;
  return {correct:fields.every(Boolean)&&explanation, fields:[...fields,explanation]};
}
