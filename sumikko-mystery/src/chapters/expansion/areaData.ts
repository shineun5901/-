import type { Evidence, SaveData } from '../../types/game';
import { towerEvidence, towerDeductions, towerLead } from '../chapter02/towerData';
import { evidence } from '../chapter01/caseData';
import { assets } from '../../assets/manifest';

export type AreaId = 'tower' | 'library' | 'station' | 'forest';
export type PlaceId = 'bakery' | AreaId;
export type Puzzle = { id: string; hint: string } & (
  { kind: 'clock'; answer: [number, number] } |
  { kind: 'turn'; labels: string[]; answer: number[]; steps: number; art: 'gears' | 'paper' } |
  { kind: 'sequence'; labels: string[]; answer: number[]; style: 'books' | 'signals' | 'trail' | 'bells' } |
  { kind: 'signals'; labels: string[]; answer: number[] } |
  { kind: 'ledger'; entries: [string, string][]; answer: number } |
  { kind: 'scale'; labels: string[]; weights: number[]; answer: number }
);
export type Clue = Evidence & {
  object: string; action: string; mark: string; position: number[]; zoom: number;
  requires?: string[]; locked?: string; puzzle?: Puzzle; dialogue?: { speaker: string; line: string };
};
export type Rule = { id: string; pairs: string[][]; result: string };
export type Area = {
  id: AreaId; name: string; number: string; title: string; scene: string; alt: string; lead: string;
  next: string; clues: Clue[]; rules: Rule[];
};

type ClueSeed = Pick<Clue,'id'|'object'|'name'|'position'|'description'|'mark'|'analysis'> & Partial<Clue>;
function clues(place: string, list: ClueSeed[]): Clue[] {
  return list.map(item => ({ location: place + ' · ' + item.object, foundAt: place + ' 조사 중',
    action: '자세히 살펴보기', short: item.mark, zoom: 5, caseId: 'chapter01', characters: [], requiredInspections: 1, ...item }));
}

const clock: Puzzle = { id:'tower-clock', kind:'clock', answer:[8,10], hint:'관리인은 “분침은 10분, 시침은 여덟 시에서 막 움직이기 시작한 때”에 숨은 눈금을 볼 수 있다고 적었다.' };
const gears: Puzzle = { id:'tower-gears', kind:'turn', labels:['황동','구리','철'], answer:[0,2,1], steps:4, art:'gears', hint:'관리인 메모의 화살표대로 정렬하자. 황동은 위, 구리는 아래, 철은 오른쪽이다.' };
const libraryLead = '초승달 리본과 푸른 문 사진 뒤에서 도서관의 장서표를 찾았다. 기록에 없는 열람실의 위치를 확인하자.';
const stationLead = '도서 대출 기록과 열람실 쪽지에 같은 화물 번호가 나온다. 기차역에서 그날 밤의 운송 행선을 확인하자.';
const forestLead = '역의 화물 인계표에는 숲길, 세 번째 종, 초승달이 기록되어 있다. 푸른 문 뒤에서 사라진 원본을 찾자.';

const tower: Area = {
  id:'tower', name:'시계탑', number:'02', title:'멈춰버린 시계의 비밀', scene:assets.backgrounds.tower,
  alt:'빈티지 시계와 나무 계단, 저녁 마을이 보이는 시계탑 작업실', lead:towerLead, next:libraryLead,
  rules:towerDeductions,
  clues:[
    ...towerEvidence.map((item): Clue => {
      switch (item.id) {
        case 'T01': return {...item, puzzle:clock, description:'시계 관리인의 지시대로 바늘을 움직이면 분침 뒤의 표시가 드러날 것 같다.'};
        case 'T02': return {...item, puzzle:gears, description:'정비 덮개에 톱니 세 개와 관리인의 방향 표시가 있다.'};
        case 'T03': return {...item, object:'책상 위의 편지', dialogue:{speaker:'시계 관리인의 메모',line:'황동은 위, 구리는 아래, 철은 오른쪽. 바닥에 떨어진 예비 열쇠로 서랍을 열어라.'}};
        case 'T05': return {...item, requires:['T07'], locked:'바닥에서 서랍에 맞는 예비 열쇠를 찾아야 한다.', dialogue:{speaker:'말로',line:'빵집 아래에 이런 길이 있었다고요? 토리는 이 노선을 알고 있었겠네요!'}};
        case 'T06': return {...item, analysis:item.analysis + ' 뒷면 가장자리에 도서관 장서표가 붙어 있다.'};
        default: return item;
      }
    }),
    ...clues('시계탑',[{id:'T07',object:'바닥의 예비 열쇠',name:'서랍의 예비 열쇠',position:[50,81],description:'나무 바닥의 두 톱니바퀴 사이에서 가느다란 금빛이 비친다.',action:'톱니바퀴 들어 보기',mark:'황동 예비 열쇠',analysis:'책상 서랍 자물쇠에 맞는 예비 열쇠다. 관리인 편지에도 같은 모양이 그려져 있다.'}]),
  ],
};

const library: Area = {
  id:'library',name:'도서관',number:'03',title:'사라진 기록',scene:assets.backgrounds.library,
  alt:'사다리가 놓인 높은 책장과 촛불이 켜진 비밀 열람실',lead:libraryLead,next:stationLead,
  clues:clues('도서관',[
    {id:'L01',object:'책장 사이의 종이',name:'사서의 서가 배치표',position:[27,30],description:'책등 사이에 좁고 긴 종이가 끼워져 있다.',action:'종이를 빼서 펼치기',mark:'별의 지도 → 종소리의 기록 → 숲의 문',analysis:'같은 세 제목을 배치표 순서로 놓으면 빈 서가 뒤의 걸쇠가 움직인다.'},
    {id:'L02',object:'책이 빠진 자리',name:'비밀 열람실의 걸쇠',position:[45,30],description:'세 권을 놓을 선반에 눌러 들어가는 받침대가 있다.',requires:['L01'],locked:'책장 사이의 종이에서 책 제목 순서를 확인하자.',mark:'열람실 걸쇠 해제',analysis:'제목을 순서대로 놓자 책장 자체가 안으로 밀렸다. 안쪽 상자에 숨겨진 인계 쪽지를 읽을 수 있다.',
     puzzle:{id:'library-books',kind:'sequence',style:'books',labels:['숲의 문','별의 지도','종소리의 기록'],answer:[1,2,0],hint:'서가 배치표에 적힌 대로 왼쪽부터 세 권을 놓는다.'}},
    {id:'L03',object:'오래된 신문',name:'기록 보관인 실종 기사',position:[66,53],description:'모서리가 바랜 신문의 기사 한 줄에 밑줄이 있다.',action:'접힌 지면 열기',mark:'기록 보관인 나리 · 마지막 방문 12일',analysis:'초승달 문장이 새겨진 마을 원본을 옮기던 기록 보관인의 이름은 나리다. 대출 날짜는 12일이다.'},
    {id:'L04',object:'도서 대출 기록',name:'나리의 마지막 대출 기록',position:[85,50],description:'퇴색한 장부에 이름과 날짜, 대출 자료가 섞여 있다.',requires:['L03'],locked:'신문에서 찾을 이름과 날짜를 확인하자.',mark:'12일 · 나리 · 원본 지적도 · 17번 화물',analysis:'나리는 지적도를 반납하지 않고 17번 화물로 인계했다. 수신인은 기차역 역무원 미로였다.',
     puzzle:{id:'library-ledger',kind:'ledger',entries:[['11일 · 나리','별의 지도'],['12일 · 루미','신문 합본'],['12일 · 나리','원본 지적도'],['13일 · 토리','시계 부품 목록']],answer:2,hint:'기록 보관인 실종 기사의 이름과 마지막 방문 날짜가 모두 맞는 행을 고르자.'}},
    {id:'L05',object:'찢어진 지도 조각',name:'찢어진 북쪽 길 지도',position:[43,78],description:'서로 다른 방향으로 돌아간 지도 세 조각에 푸른 길이 이어질 것 같다.',mark:'도서관 → 기차역 → 숲길',analysis:'기차역 화물로 보낸 원본의 경로는 숲길로 끝난다. 그 길은 시계탑 사진의 방향과 일치한다.',
     puzzle:{id:'library-map',kind:'turn',art:'paper',labels:['도서관 조각','철길 조각','숲 조각'],answer:[0,2,1],steps:4,hint:'조각의 삼각 표시가 모두 위쪽을 향하도록 돌리면 강과 파란 길이 이어진다.'}},
    {id:'L06',object:'책상 밑 작은 상자',name:'열람실의 인계 쪽지',position:[76,75],description:'비밀 열람실과 이어진 바닥 틈에 얕은 황동 상자가 숨겨져 있다.',requires:['L02'],locked:'책장을 열어 열람실 안쪽에서 상자의 걸쇠를 풀자.',action:'안쪽에서 상자 열기',mark:'17번 화물 · 미로에게',analysis:'“미로, 장부 사본은 역에 두고 원본은 숲길로 보내 주세요. 이 땅이 공동 소유였음을 증명하는 문서예요.”'},
  ]),
  rules:[
    {id:'library-keeper',pairs:[['L03','L04']],result:'신문에 실린 기록 보관인 나리가 실종 당일 원본 지적도를 기차역 미로에게 보냈다.'},
    {id:'library-crossing',pairs:[['L04','L06'],['L05','T06']],result:'17번 화물의 종착지는 초승달 문장이 달린 숲길의 푸른 문이다. 역에서 중간 인계 기록을 확인할 수 있다.'},
  ],
};

const station: Area = {
  id:'station',name:'기차역',number:'04',title:'멈춘 열차의 화물',scene:assets.backgrounds.station,
  alt:'노을이 보이는 기차역 대합실과 신호 레버, 화물 저울',lead:stationLead,next:forestLead,
  clues:clues('기차역',[
    {id:'R01',object:'벽의 열차 시간표',name:'야간 화물 신호표',position:[27,33],description:'정규 열차가 없는 시간대에 세 가지 신호가 그려져 있다.',action:'표 뒤쪽 조명 비추기',mark:'대기 → 정지 → 통과',analysis:'야간에 17번 화물 보관함을 열 때 1번선은 황색 대기, 2번선은 적색 정지, 3번선은 녹색 통과로 맞춘다.'},
    {id:'R02',object:'신호 제어 레버',name:'17번 측선의 운행 기록',position:[48,45],description:'각 선로의 레버로 세 신호등을 맞추면 운행 기록함이 열린다.',requires:['R01'],locked:'벽의 시간표에서 야간 전용 신호를 확인하자.',mark:'17번 측선 · 화물 인수',analysis:'측선 열차는 화물을 가져가지 않았다. 운행 기록에는 역무원이 직접 인수했다고 표시돼 있다.',
     puzzle:{id:'station-signals',kind:'signals',labels:['정지','대기','통과'],answer:[1,0,2],hint:'시간표 뒤의 신호표를 보고 1·2·3번선의 신호등을 각각 맞추자.'}},
    {id:'R03',object:'표 검사대',name:'봉인 번호가 찍힌 표',position:[26,56],description:'녹색 표 반쪽에 작은 구멍 세 개가 뚫려 있다.',action:'표를 불빛에 비추기',mark:'자료 상자 17번 · 7kg',analysis:'도서관 인계 쪽지와 같은 17번 봉인이다. 나리의 자료 상자는 화물 저울 기록에 7kg으로 남는다.'},
    {id:'R04',object:'화물 저울',name:'저울 아래의 화물 영수증',position:[53,59],description:'균형추가 맞으면 저울 밑칸이 열리는 구조다.',requires:['R03'],locked:'표 검사대에서 자료 상자의 무게를 알아내자.',mark:'7kg · 열차 적재 취소',analysis:'7kg 화물이 열차에 실리지 않고 역에서 손수레로 옮겨졌다.',
     puzzle:{id:'station-scale',kind:'scale',labels:['1kg','2kg','3kg','5kg'],weights:[1,2,3,5],answer:7,hint:'표에 찍힌 자료 상자 7kg과 균형을 이루도록 추를 올리자. 각 추는 하나씩이다.'}},
    {id:'R05',object:'남겨진 우편 자루',name:'숲길 화물 인계표',position:[46,81],description:'끈 끝에 초승달 봉인이 달린 우편 자루다.',requires:['R02','R04'],locked:'측선 운행 기록과 7kg 화물 영수증을 확인하자.',action:'17번 봉인의 바깥 주머니 열기',mark:'숲길 · 나무다리 → 징검돌 → 푸른 문',analysis:'화물은 이 순서의 샛길을 따라 숲길로 인계됐다. 푸른 문은 마을 지도에는 없지만 숲길에서 찾을 수 있다.'},
    {id:'R06',object:'승강장 종',name:'세 번째 종의 순서',position:[83,28],description:'종 아래 낡은 종이에는 세 색의 작은 원이 그려져 있다.',action:'종 밑판을 살펴보기',mark:'황금 → 푸른 → 분홍',analysis:'숲길 문 앞 버섯 종은 황금, 푸른, 분홍 순으로 울려야 문 안쪽 잠금이 해제된다.'},
    {id:'R07',object:'역무원 미로',name:'미로의 증언',position:[79,50],description:'수달 역무원이 우편 가방을 정리하며 손님을 맞는다.',requires:['L04','R05'],locked:'나리의 대출 기록과 숲길 인계표를 보여 주면 미로가 협조할 것이다.',action:'대출 기록과 인계표 보여 주기',mark:'“케이크는 눈을 돌리기 위해서였어요.”',analysis:'미로는 토리가 운반로를 비우려고 케이크를 치웠다고 증언했다. 실제 화물은 나리의 공동 토지 원본이었다.',dialogue:{speaker:'역무원 미로',line:'나리가 보낸 원본이에요. 토리는 케이크를 옮겨 사람들이 빵집을 보는 동안 손수레가 지나갈 시간을 벌었죠. 원본은 숲길 푸른 문에 두었습니다.'}},
  ]),
  rules:[
    {id:'station-detour',pairs:[['R02','R04']],result:'17번 화물은 열차에 실리지 않았다. 도서관에서 온 원본은 손수레로 운반되었다.'},
    {id:'station-witness',pairs:[['R05','R07'],['L06','R07']],result:'미로가 원본을 푸른 문에 보관했다. 숲길에서 인계표의 순서대로 따라갈 수 있다.'},
  ],
};

const forest: Area = {
  id:'forest',name:'숲길',number:'05',title:'초승달 문이 지킨 비밀',scene:assets.backgrounds.forest,
  alt:'버섯 종과 이끼 낀 돌담, 푸른 문이 있는 숲길의 황혼',lead:forestLead,next:'다섯 장소의 단서가 모였다. 마을 지도의 사건 브리핑에서 최종 추리를 시작하자.',
  clues:clues('숲길',[
    {id:'F01',object:'오래된 길 표지판',name:'지워진 옛길 표지',position:[24,32],description:'가장 짧아 보이는 길 표시는 물감으로 덧칠돼 있다.',action:'이끼 걷어 내기',mark:'마을의 공동 통행로',analysis:'나리의 지적도에 나온 옛길은 마을 전체가 이용하던 공동 통행로다.'},
    {id:'F02',object:'가지의 파란 끈',name:'초승달 봉인 끈',position:[53,25],description:'낮은 가지에 바랜 푸른 끈이 매달려 있다.',action:'매듭을 풀어 안쪽 보기',mark:'17번 · ☾',analysis:'역의 우편 자루와 같은 상자 봉인이다. 화물이 푸른 문 근처까지 도착했다.'},
    {id:'F03',object:'진흙 위 발자국',name:'손수레가 지나간 샛길',position:[38,73],description:'흩어지는 발자국 사이에 두 줄의 수레 자국이 남아 있다.',requires:['R05'],locked:'기차역 인계표의 이동 순서를 확인하자.',mark:'다리 → 돌 → 푸른 문',analysis:'인계표의 경로를 따라가자 끝이 막힌 것처럼 보이던 길에 푸른 문이 드러난다.',
     puzzle:{id:'forest-trail',kind:'sequence',style:'trail',labels:['푸른 문','징검돌','나무다리'],answer:[2,1,0],hint:'역의 인계표에 적힌 순서대로 수레가 지나간 지점을 밟자.'}},
    {id:'F04',object:'초승달 손잡이의 푸른 문',name:'문 안쪽의 이중 열쇠 구멍',position:[80,42],description:'문에는 수레를 들일 좁은 틈과 종이 연결된 작은 걸쇠가 있다.',requires:['F03','F05'],locked:'샛길을 찾아 문에 도착한 뒤 세 버섯 종을 울려야 한다.',action:'초승달 손잡이 돌리기',mark:'공동 기록 보관처',analysis:'문이 열리고 공동 기록을 보관하던 선반과 17번 상자가 보인다.'},
    {id:'F05',object:'세 가지 버섯 종',name:'푸른 문의 종 순서',position:[60,69],description:'버섯 모양 종 세 개가 문과 가는 줄로 연결돼 있다.',requires:['R06'],locked:'승강장 종에서 세 색의 순서를 확인하자.',mark:'황금 → 푸른 → 분홍',analysis:'세 번째 종이 울리자 문 걸쇠가 풀렸다. 시계탑 사진 뒷면의 메모와 일치한다.',
     puzzle:{id:'forest-bells',kind:'sequence',style:'bells',labels:['분홍','황금','푸른'],answer:[1,2,0],hint:'승강장 종 밑판에 그려진 색 순서대로 버섯 종을 울리자.'}},
    {id:'F06',object:'푸른 문 안쪽 상자',name:'마을 공유지 원본',position:[80,77],description:'원본 문서의 가장자리에 초승달 밀랍과 나리의 서명이 있다.',requires:['F04'],locked:'푸른 문을 열면 봉인된 상자에 접근할 수 있다.',action:'문서 봉인 풀기',mark:'공동 소유 · 원본 · 나리',analysis:'마을의 통행로와 광장은 주민 모두의 땅이다. 나리는 원본이 폐기될까 봐 숨겼고 공개 열람을 부탁했다.',dialogue:{speaker:'나리가 남긴 편지',line:'이 길은 마을 사람들의 것이에요. 원본을 발견하셨다면 도서관으로 돌려보내 누구나 읽을 수 있게 해 주세요.'}},
  ]),
  rules:[
    {id:'forest-seal',pairs:[['F02','R05'],['F02','F06']],result:'기차역 17번 화물과 푸른 문 뒤 상자는 같은 초승달 봉인을 쓴 하나의 화물이다.'},
    {id:'forest-original',pairs:[['F01','F06'],['L04','F06']],result:'나리의 지적도 원본이 옛길의 공동 소유를 증명한다. 실종 사건에 대한 기록도 복원할 수 있다.'},
  ],
};

export const areas = [tower, library, station, forest];
export const allEvidence = [...evidence, ...areas.flatMap(area => area.clues)];
export const getArea = (id: string) => areas.find(area => area.id === id);
export const areaCleared = (save: SaveData, id: PlaceId) =>
  id === 'bakery' ? save.caseSolved : id === 'tower' ? save.towerCleared : save.completedAreas.includes(id);
export function areaOpen(save: SaveData, id: PlaceId) {
  const previous = ({ tower:'bakery', library:'tower', station:'library', forest:'station' } as const);
  return id === 'bakery' || areaCleared(save,id) || areaCleared(save,previous[id]);
}
export function caseStats(save: SaveData) {
  const locations = Number(save.caseSolved) + areas.filter(area => areaCleared(save,area.id)).length;
  return { locations, clues:allEvidence.filter(item=>save.evidence.includes(item.id)).length, puzzles:new Set(save.solvedPuzzles).size, progress:locations*20 };
}
export const requiredRules: Rule[] = [
  {id:'final-clock',pairs:[['E05','T03'],['T02','T03']],result:'토리는 시계의 오차를 이용해 20:10에 케이크를 내려보냈다. 목격자의 시선이 빵집에 쏠린 짧은 틈이 생겼다.'},
  {id:'final-transfer',pairs:[['L04','R07'],['L06','R07']],result:'나리의 17번 화물은 열차가 아니라 토리의 운반로와 미로의 손수레를 거쳐 숲길로 전달되었다.'},
  {id:'final-motive',pairs:[['R05','F06'],['L03','F06']],result:'케이크가 사라진 밤의 진짜 목적은 공동 토지 원본의 보호였다. 나리가 남긴 기록은 주민에게 돌려보낼 수 있다.'},
];
export const matchRule = (rules:Rule[], from:string, to:string) => rules.find(rule =>
  rule.pairs.some(([left,right]) => (left===from&&right===to)||(left===to&&right===from)));
