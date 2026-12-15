# SUMIKKO MYSTERY: THE SILENT CORNER

Chapter 01을 처음부터 끝까지 플레이할 수 있는 React/TypeScript/Vite 수직 슬라이스입니다. 이름은 프로젝트 작업명이며, 캐릭터와 이미지 에셋은 모두 오리지널입니다.

## 실행

Node.js 20 이상을 설치한 뒤:

```powershell
npm install
npm run dev
```

검증 명령:

```powershell
npm test
npm run build
```

## 구조

- `src/chapters/chapter01/caseData.ts`: 정답, 실제 시간표, 5인 진술, 12개 증거, 힌트
- `src/components/PuzzleEngine/`: 7종 퍼즐 컴포넌트와 Chapter 01 시간 퍼즐
- `src/systems/`: 저장/백업/마이그레이션 및 추리 검증
- `src/assets/manifest.ts`: 실제 존재하는 에셋 경로의 단일 출처
- `public/assets/`: 생성된 마을, 사건 현장, 캐릭터 이미지와 오류 대체 이미지
- `src/styles/game.css`: 데스크톱/모바일 반응형 게임 UI

## Chapter 01 정답 설계

토리는 벽시계가 13분 빠르다는 사실을 유일하게 미리 알고 있었다. 실제 20:10에 카펫 아래 음식 운반용 통풍구로 케이크 받침대를 내렸고, 공통으로 잘못된 시계에 의존한 목격자들의 기억을 이용했다. 청색 시계 기름, 통풍구 바퀴 자국, 독립 시각인 우편 종, 차 온도, 수리표가 이 설명을 교차 검증한다. 정전은 12분 뒤 발생한 의도적 오답 가설이다.
