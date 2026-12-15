export type CharacterId = 'rabbit' | 'cat' | 'bear' | 'dog' | 'chick' | 'fox'
export type Region = '핑크시티' | '캔디랜드' | '플라워가든' | '오션월드' | '스노우빌리지' | '스타라이트'
export type TileType = 'start' | 'property' | 'event' | 'bonus' | 'jail' | 'island' | 'travel' | 'tax'
export type BuildingLevel = 0 | 1 | 2 | 3 | 4

export interface Character {
  id: CharacterId
  name: string
  animal: string
  emoji: string
  ability: string
  color: string
}

export interface Tile {
  id: number
  name: string
  type: TileType
  region?: Region
  price?: number
  baseToll?: number
  icon: string
}

export interface PropertyState { ownerId: number; level: BuildingLevel }

export interface Player {
  id: number
  name: string
  character: CharacterId
  color: string
  coins: number
  position: number
  isAI: boolean
  bankrupt: boolean
  skipTurns: number
  abilityUsed: boolean
  jailEscapeUsed: boolean
  properties: number[]
}

export interface GameState {
  players: Player[]
  properties: Record<number, PropertyState>
  currentPlayer: number
  turn: number
  maxTurns: number
  phase: 'ready' | 'rolling' | 'moving' | 'decision' | 'ai' | 'ended'
  dice: [number, number]
  lastRollWasDouble: boolean
  winnerId?: number
  logs: string[]
}

export const CHARACTERS: Character[] = [
  { id: 'rabbit', name: '보미', animal: '토끼', emoji: '🐰', ability: '게임당 1회, 주사위 합 +1', color: '#ff86ad' },
  { id: 'cat', name: '나비', animal: '고양이', emoji: '🐱', ability: '통행료를 항상 20% 할인', color: '#a795eb' },
  { id: 'bear', name: '두리', animal: '곰', emoji: '🐻', ability: '시작 코인 2,000 추가', color: '#c99b72' },
  { id: 'dog', name: '몽이', animal: '강아지', emoji: '🐶', ability: '이벤트 보상 20% 증가', color: '#72c7f2' },
  { id: 'chick', name: '삐약', animal: '병아리', emoji: '🐥', ability: '감옥에서 즉시 탈출 1회', color: '#f7bf4f' },
  { id: 'fox', name: '루루', animal: '여우', emoji: '🦊', ability: '상대 통행료 1회 면제', color: '#f28d65' },
]

export const BUILDING_NAMES = ['빈 땅', '작은 집', '일반 상점', '대형 건물', '랜드마크']
export const PLAYER_COLORS = ['#ff6f9f', '#6abde8', '#8d7ce3', '#62c5a8']
export const REGIONS: Region[] = ['핑크시티', '캔디랜드', '플라워가든', '오션월드', '스노우빌리지', '스타라이트']
export const REGION_COLORS: Record<Region, string> = {
  핑크시티: '#ff9fbd', 캔디랜드: '#c49aeb', 플라워가든: '#7fd7a9', 오션월드: '#68c6ee', 스노우빌리지: '#a8ddec', 스타라이트: '#8f86df',
}

const propertyNames = [
  ['딸기 광장', '리본 거리', '하트 공원'], ['솜사탕 골목', '젤리 마켓', '쿠키 타운'],
  ['튤립 언덕', '데이지 정원', '장미 궁전'], ['산호 해변', '조개 항구', '돌고래 섬'],
  ['눈꽃 거리', '오로라 숲', '크리스탈 성'], ['별빛 광장', '은하수 길', '달빛 궁전', '별무리 전망대'],
].flat()

const special: Record<number, Pick<Tile, 'name' | 'type' | 'icon'>> = {
  0: { name: '두근 출발', type: 'start', icon: '🏁' },
  4: { name: '럭키 카드', type: 'event', icon: '💌' },
  7: { name: '선물 상자', type: 'bonus', icon: '🎁' },
  8: { name: '솜사탕 감옥', type: 'jail', icon: '🔒' },
  11: { name: '마을 세금', type: 'tax', icon: '🧾' },
  14: { name: '세계 여행', type: 'travel', icon: '✈️' },
  18: { name: '럭키 카드', type: 'event', icon: '💌' },
  21: { name: '구름 무인도', type: 'island', icon: '🏝️' },
  24: { name: '보물 발견', type: 'bonus', icon: '💎' },
}

export const BOARD: Tile[] = (() => {
  let propertyIndex = 0
  return Array.from({ length: 28 }, (_, id) => {
    if (special[id]) return { id, ...special[id] }
    const regionIndex = Math.min(5, Math.floor(propertyIndex / 3))
    const tier = regionIndex + 1
    const tile: Tile = {
      id, type: 'property', region: REGIONS[regionIndex], name: propertyNames[propertyIndex], icon: ['🏠', '🍭', '🌷', '🐚', '❄️', '⭐'][regionIndex],
      price: 1800 + tier * 350 + (propertyIndex % 3) * 250,
      baseToll: 380 + tier * 120 + (propertyIndex % 3) * 90,
    }
    propertyIndex++
    return tile
  })
})()

export const formatCoins = (value: number) => `${Math.max(0, Math.round(value)).toLocaleString('ko-KR')} C`
export const getCharacter = (id: CharacterId) => CHARACTERS.find((character) => character.id === id)!
export const getToll = (tile: Tile, level: BuildingLevel) => Math.round((tile.baseToll ?? 0) * [1, 2.1, 3.8, 6.2, 10][level])
export const getUpgradeCost = (tile: Tile, level: BuildingLevel) => Math.round((tile.price ?? 0) * [0, .45, .7, 1.05, 1.55][level + 1] || 0)
export const getAssets = (player: Player, state: GameState) => player.coins + player.properties.reduce((sum, id) => {
  const property = state.properties[id]
  const tile = BOARD[id]
  return sum + (tile.price ?? 0) + Array.from({ length: property?.level ?? 0 }, (_, i) => getUpgradeCost(tile, i as BuildingLevel)).reduce((a, b) => a + b, 0)
}, 0)

export function createGame(character: CharacterId, playerCount: number, aiCount: number): GameState {
  const available = CHARACTERS.filter((item) => item.id !== character)
  const players = Array.from({ length: playerCount }, (_, id): Player => {
    const picked = id === 0 ? getCharacter(character) : available[(id - 1) % available.length]
    const isAI = id >= playerCount - aiCount
    return {
      id, name: id === 0 ? '플레이어' : isAI ? `${picked.name} AI` : `플레이어 ${id + 1}`,
      character: picked.id, color: PLAYER_COLORS[id], coins: 20000 + (picked.id === 'bear' ? 2000 : 0),
      position: 0, isAI, bankrupt: false, skipTurns: 0, abilityUsed: false, jailEscapeUsed: false, properties: [],
    }
  })
  return { players, properties: {}, currentPlayer: 0, turn: 1, maxTurns: 80, phase: 'ready', dice: [1, 1], lastRollWasDouble: false, logs: ['두근두근 월드에 오신 걸 환영해요!', '플레이어의 턴이에요. 주사위를 굴려 주세요.'] }
}

export function nextPlayer(state: GameState, keepTurn = false): GameState {
  const active = state.players.filter((player) => !player.bankrupt)
  if (active.length <= 1 || state.turn >= state.maxTurns) return finishGame(state)
  if (keepTurn) return { ...state, phase: state.players[state.currentPlayer].isAI ? 'ai' : 'ready', logs: addLog(state.logs, '더블! 한 번 더 굴릴 수 있어요.') }
  let next = state.currentPlayer
  do next = (next + 1) % state.players.length
  while (state.players[next].bankrupt)
  const wrapped = next <= state.currentPlayer
  const player = state.players[next]
  if (player.skipTurns > 0) {
    const players = state.players.map((item, id) => id === next ? { ...item, skipTurns: item.skipTurns - 1 } : item)
    return nextPlayer({ ...state, players, currentPlayer: next, turn: state.turn + (wrapped ? 1 : 0), logs: addLog(state.logs, `${player.name}은(는) 쉬어 가요.`) })
  }
  return { ...state, currentPlayer: next, turn: state.turn + (wrapped ? 1 : 0), phase: player.isAI ? 'ai' : 'ready', logs: addLog(state.logs, `${player.name}의 턴이에요.`) }
}

export function moveOne(state: GameState, playerId: number): GameState {
  const players = state.players.map((player) => {
    if (player.id !== playerId) return player
    const nextPosition = (player.position + 1) % BOARD.length
    const passedStart = nextPosition === 0
    return { ...player, position: nextPosition, coins: player.coins + (passedStart ? 2000 : 0) }
  })
  const moved = players[playerId]
  return { ...state, players, logs: moved.position === 0 ? addLog(state.logs, `${moved.name}이(가) 출발점을 통과해 2,000 C를 받았어요!`) : state.logs }
}

function ownWholeRegion(state: GameState, playerId: number, region: Region) {
  const ids = BOARD.filter((tile) => tile.region === region).map((tile) => tile.id)
  return ids.every((id) => state.properties[id]?.ownerId === playerId)
}

export function canUpgrade(state: GameState, tileId: number, playerId: number) {
  const property = state.properties[tileId]
  const tile = BOARD[tileId]
  if (!property || property.ownerId !== playerId || property.level >= 4) return false
  if (property.level === 3 && tile.region && !ownWholeRegion(state, playerId, tile.region)) return false
  return state.players[playerId].coins >= getUpgradeCost(tile, property.level)
}

export function buyProperty(state: GameState, playerId: number, tileId: number): GameState {
  const player = state.players[playerId]
  const tile = BOARD[tileId]
  if (tile.type !== 'property' || state.properties[tileId] || player.coins < (tile.price ?? Infinity)) return state
  const players = state.players.map((item) => item.id === playerId ? { ...item, coins: item.coins - tile.price!, properties: [...item.properties, tileId] } : item)
  return { ...state, players, properties: { ...state.properties, [tileId]: { ownerId: playerId, level: 0 } }, logs: addLog(state.logs, `${player.name}이(가) ${tile.name}을(를) 구매했어요!`) }
}

export function upgradeProperty(state: GameState, playerId: number, tileId: number): GameState {
  if (!canUpgrade(state, tileId, playerId)) return state
  const property = state.properties[tileId]
  const level = (property.level + 1) as BuildingLevel
  const cost = getUpgradeCost(BOARD[tileId], property.level)
  return {
    ...state,
    players: state.players.map((player) => player.id === playerId ? { ...player, coins: player.coins - cost } : player),
    properties: { ...state.properties, [tileId]: { ...property, level } },
    logs: addLog(state.logs, `${state.players[playerId].name}이(가) ${BOARD[tileId].name}에 ${BUILDING_NAMES[level]}을(를) 세웠어요!`),
  }
}

function chargePlayer(state: GameState, payerId: number, amount: number, receiverId?: number, reason = '비용'): GameState {
  const payer = state.players[payerId]
  let due = amount
  let abilityUsed = payer.abilityUsed
  if (reason === '통행료' && payer.character === 'cat') due = Math.round(due * .8)
  if (reason === '통행료' && payer.character === 'fox' && !abilityUsed) { due = 0; abilityUsed = true }
  const bankrupt = payer.coins < due
  const paid = bankrupt ? payer.coins : due
  const players = state.players.map((player) => {
    if (player.id === payerId) return { ...player, coins: Math.max(0, player.coins - due), bankrupt, abilityUsed: player.id === payerId ? abilityUsed : player.abilityUsed, properties: bankrupt ? [] : player.properties }
    if (player.id === receiverId) return { ...player, coins: player.coins + paid }
    return player
  })
  const properties = bankrupt ? Object.fromEntries(Object.entries(state.properties).filter(([, property]) => property.ownerId !== payerId)) : state.properties
  const message = bankrupt ? `${payer.name}이(가) ${reason}을(를) 내지 못해 파산했어요.` : due === 0 ? `${payer.name}이(가) 여우의 재치로 통행료를 면제받았어요!` : `${payer.name}이(가) ${formatCoins(due)} ${reason}을(를) 지불했어요.`
  return { ...state, players, properties, logs: addLog(state.logs, message) }
}

export interface LandingResult { state: GameState; decision: 'buy' | 'upgrade' | 'travel' | 'none'; message: string; eventIcon?: string }

export function resolveLanding(state: GameState, playerId: number, random = Math.random): LandingResult {
  const player = state.players[playerId]
  const tile = BOARD[player.position]
  const property = state.properties[tile.id]
  if (tile.type === 'property') {
    if (!property) return { state, decision: player.coins >= tile.price! ? 'buy' : 'none', message: `${tile.name}은(는) 주인이 없어요.` }
    if (property.ownerId !== playerId) {
      const toll = getToll(tile, property.level)
      return { state: chargePlayer(state, playerId, toll, property.ownerId, '통행료'), decision: 'none', message: `${tile.name} 통행료가 발생했어요.`, eventIcon: '🪙' }
    }
    return { state, decision: canUpgrade(state, tile.id, playerId) ? 'upgrade' : 'none', message: canUpgrade(state, tile.id, playerId) ? `${tile.name}의 건물을 업그레이드할 수 있어요.` : '내가 소유한 안전한 땅이에요.' }
  }
  if (tile.type === 'jail') {
    const escaped = player.character === 'chick' && !player.jailEscapeUsed
    const players = state.players.map((item) => item.id === playerId ? { ...item, skipTurns: escaped ? 0 : 2, jailEscapeUsed: escaped ? true : item.jailEscapeUsed } : item)
    return { state: { ...state, players, logs: addLog(state.logs, escaped ? `${player.name}이(가) 병아리의 열쇠로 감옥을 탈출했어요!` : `${player.name}이(가) 감옥에서 2턴 쉬어요.`) }, decision: 'none', message: escaped ? '삐약! 비밀 열쇠로 즉시 탈출했어요.' : '솜사탕 감옥! 2턴 동안 이동할 수 없어요.', eventIcon: '🔒' }
  }
  if (tile.type === 'island') {
    const players = state.players.map((item) => item.id === playerId ? { ...item, skipTurns: 1 } : item)
    return { state: { ...state, players, logs: addLog(state.logs, `${player.name}이(가) 무인도에서 1턴 쉬어요.`) }, decision: 'none', message: '구름 무인도에서 한 턴 쉬어 가요.', eventIcon: '🏝️' }
  }
  if (tile.type === 'tax') return { state: chargePlayer(state, playerId, 1200, undefined, '세금'), decision: 'none', message: '마을을 위해 1,200 C를 냈어요.', eventIcon: '🧾' }
  if (tile.type === 'travel') return { state, decision: 'travel', message: '가고 싶은 빈 지역을 선택하세요!', eventIcon: '✈️' }
  if (tile.type === 'bonus') {
    const base = tile.id === 24 ? 2500 : 1000 + Math.floor(random() * 1501)
    const reward = Math.round(base * (player.character === 'dog' ? 1.2 : 1))
    const players = state.players.map((item) => item.id === playerId ? { ...item, coins: item.coins + reward } : item)
    return { state: { ...state, players, logs: addLog(state.logs, `${player.name}이(가) ${formatCoins(reward)}을(를) 발견했어요!`) }, decision: 'none', message: `반짝이는 보물에서 ${formatCoins(reward)} 획득!`, eventIcon: tile.icon }
  }
  if (tile.type === 'event') {
    const events = [
      { text: '벚꽃 축제 우승!', amount: 1800, icon: '🌸' }, { text: '길 잃은 별을 도와줬어요!', amount: 1200, icon: '🌟' },
      { text: '장난감 수리비가 필요해요.', amount: -900, icon: '🧸' }, { text: '마을 인기상 수상!', amount: 2400, icon: '🏆' },
    ]
    const event = events[Math.floor(random() * events.length)]
    const adjusted = event.amount > 0 && player.character === 'dog' ? Math.round(event.amount * 1.2) : event.amount
    const next = adjusted < 0 ? chargePlayer(state, playerId, -adjusted, undefined, '이벤트 비용') : { ...state, players: state.players.map((item) => item.id === playerId ? { ...item, coins: item.coins + adjusted } : item), logs: addLog(state.logs, `${event.text} ${formatCoins(adjusted)} 획득!`) }
    const amountText = adjusted < 0 ? `-${formatCoins(-adjusted)}` : `+${formatCoins(adjusted)}`
    return { state: next, decision: 'none', message: `${event.text} ${amountText}`, eventIcon: event.icon }
  }
  return { state, decision: 'none', message: '두근 출발점이에요!', eventIcon: '🏁' }
}

export function travelTo(state: GameState, playerId: number, tileId: number): GameState {
  const tile = BOARD[tileId]
  if (tile.type !== 'property') return state
  return { ...state, players: state.players.map((player) => player.id === playerId ? { ...player, position: tileId } : player), logs: addLog(state.logs, `${state.players[playerId].name}이(가) ${tile.name}(으)로 세계 여행을 떠났어요!`) }
}

export function chooseAIAction(state: GameState, playerId: number, decision: LandingResult['decision']): GameState {
  const player = state.players[playerId]
  const tile = BOARD[player.position]
  if (decision === 'buy' && player.coins - tile.price! >= 3800) return buyProperty(state, playerId, tile.id)
  if (decision === 'upgrade') {
    const property = state.properties[tile.id]
    const cost = getUpgradeCost(tile, property.level)
    if (player.coins - cost >= 3200) return upgradeProperty(state, playerId, tile.id)
  }
  if (decision === 'travel') {
    const choices = BOARD.filter((item) => item.type === 'property' && !state.properties[item.id] && (item.price ?? 0) <= player.coins - 4000)
    if (choices.length) {
      const traveled = travelTo(state, playerId, choices.sort((a, b) => (b.baseToll ?? 0) - (a.baseToll ?? 0))[0].id)
      const landing = resolveLanding(traveled, playerId)
      return chooseAIAction(landing.state, playerId, landing.decision)
    }
  }
  return state
}

export function finishGame(state: GameState): GameState {
  const ranked = state.players.filter((player) => !player.bankrupt).sort((a, b) => getAssets(b, state) - getAssets(a, state))
  const winnerId = ranked[0]?.id ?? [...state.players].sort((a, b) => getAssets(b, state) - getAssets(a, state))[0].id
  return { ...state, phase: 'ended', winnerId, logs: addLog(state.logs, `${state.players[winnerId].name}의 우승! 축하해요!`) }
}

export const addLog = (logs: string[], message: string) => [...logs.slice(-5), message]
