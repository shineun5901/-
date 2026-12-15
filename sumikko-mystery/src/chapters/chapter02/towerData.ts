import type { Evidence } from '../../types/game';

export const towerEvidence = [
  {
    id: 'T01', object: '시계 바늘', name: '바늘 뒤의 13분 눈금', location: '시계탑 시계판',
    short: '13분 간격으로 난 두 눈금', action: '바늘 뒤쪽 확대',
    description: '분침 아래에 다른 눈금과 색이 다른 흠집이 보인다.',
    analysis: '정상 눈금과 13분 차이가 난다. 빵집 벽시계의 오차와 같으며, 시계 뒤쪽 장치에서 이 보정을 따로 설정할 수 있다.',
    mark: '−13분', position: [40, 25], zoom: 3,
  },
  {
    id: 'T02', object: '시계 뒤쪽의 작은 공간', name: '청색 기름과 황동 열쇠', location: '시계탑 정비구',
    short: '리프트 기어와 같은 청색 기름', action: '정비 덮개 열기',
    description: '반쯤 열린 나무 덮개 틈에서 푸른 얼룩이 보인다.',
    analysis: '빵집 통풍구와 똑같은 청색 기름이 기어에 묻어 있다. 기어 옆에는 책상 서랍에 맞는 황동 열쇠가 걸려 있다.',
    mark: '청색 기름 · 황동 열쇠', position: [58, 37], zoom: 5,
  },
  {
    id: 'T03', object: '책상 위의 메모', name: '20:10에 접힌 메모', location: '시계탑 책상 위',
    short: '20:10 · B→T', action: '접힌 메모 펼치기',
    description: '잉크가 번진 종이가 반으로 접혀 있다.',
    analysis: '안쪽에는 “20:10 · B→T · 리프트 가동”이라고 적혀 있다. 13분 보정 눈금과 함께 보면, 적힌 시각은 빵집 시계가 가리킨 시간이 아닌 실제 시각이다.',
    mark: '20:10 · B → T · 리프트 가동', position: [79, 58], zoom: 5,
  },
  {
    id: 'T04', object: '바닥에 떨어진 리본', name: '초승달 자수 리본', location: '시계탑 바닥',
    short: '뒤쪽에 초승달 자수', action: '리본 뒤집기',
    description: '계단 아래에 먼지 묻은 분홍 리본이 하나 떨어져 있다.',
    analysis: '리본 뒷면에 초승달 자수가 있다. 오래된 사진 속 푸른 문 손잡이에도 같은 리본이 묶여 있다.',
    mark: '☾ 초승달 자수', position: [36, 81], zoom: 5,
  },
  {
    id: 'T05', object: '잠겨 있는 서랍', name: '지하 운반 경로도', location: '시계탑 책상 서랍',
    short: '빵집에서 시계탑을 거쳐 푸른 문까지', action: '황동 열쇠로 열기',
    description: '오래된 서랍에 놋쇠 자물쇠가 달려 있다.',
    analysis: '빵집 지하 선반에서 시계탑 정비구로 이어지는 운반 장치가 그려져 있다. 분기 끝에는 초승달 표시가 있다.',
    mark: '빵집 지하 → 시계탑 → ☾', position: [80, 66], zoom: 5,
  },
  {
    id: 'T06', object: '오래된 사진', name: '푸른 문이 찍힌 사진', location: '시계탑 벽 액자',
    short: '“세 번째 종 뒤, 북쪽 골목”', action: '액자 뒤집기',
    description: '지금은 지도에 보이지 않는 좁은 골목의 흑백 사진이다.',
    analysis: '푸른 문 손잡이에 분홍 리본이 달려 있다. 사진 뒤에는 “세 번째 종 뒤, 북쪽 골목”이라고 적혀 있다.',
    mark: '세 번째 종 뒤, 북쪽 골목', position: [91, 33], zoom: 5,
  },
].map(item => ({ ...item, foundAt: '시계탑 조사 중', characters: [], caseId: 'chapter01', requiredInspections: 1 })) satisfies (Evidence & {
  object: string; action: string; mark: string; position: number[]; zoom: number;
})[];

export type TowerClue = typeof towerEvidence[number];
export const towerLead = '빵집 지하에서 찾은 쪽지 뒷면에 시계탑 문장이 찍혀 있다. 토리가 쓴 통풍구 리프트의 연결부를 시계탑에서 찾아보자.';
export const nextLead = '세 번째 종이 울린 뒤, 북쪽 골목의 초승달 리본이 달린 푸른 문을 찾아라.';

export const towerDeductions = [
  { id: 'time', pairs: [['T01', 'T03']], result: '빵집 리프트가 움직인 시각은 실제 20:10이었다. 시계탑 장치에도 같은 13분 보정 눈금이 남아 있다.' },
  { id: 'route', pairs: [['T02', 'T05'], ['E05', 'T05']], result: '빵집의 통풍구 리프트와 시계탑 정비구는 같은 지하 운반 장치의 일부였다.' },
  { id: 'door', pairs: [['T04', 'T06']], result: '운반 경로 끝의 초승달 표시는 북쪽 골목의 푸른 문을 가리킨다.' },
];

export function matchTowerDeduction(from: string, to: string) {
  return towerDeductions.find(({ pairs }) => pairs.some(([left, right]) =>
    (left === from && right === to) || (left === to && right === from)));
}
