import { BOARD, BUILDING_NAMES, GameState, REGION_COLORS, canUpgrade, formatCoins, getAssets, getCharacter, getToll, getUpgradeCost } from '../game'
import { Mascot } from './Mascot'

export interface GameNotice { kind: 'buy' | 'upgrade' | 'travel' | 'none' | 'event'; title: string; message: string; icon?: string; ai?: boolean }
interface Props {
  game: GameState
  notice: GameNotice | null
  rabbitBoost: boolean
  onRabbitBoost: () => void
  onRoll: () => void
  onDecision: (action: 'buy' | 'upgrade' | 'skip' | 'travel', tileId?: number) => void
  onQuit: () => void
}

const cellPosition = (id: number) => {
  if (id <= 7) return { gridRow: 8, gridColumn: id + 1 }
  if (id <= 14) return { gridRow: 15 - id, gridColumn: 8 }
  if (id <= 21) return { gridRow: 1, gridColumn: 22 - id }
  return { gridRow: id - 20, gridColumn: 1 }
}

const buildingIcon = (level: number) => ['▫️', '🏠', '🏪', '🏢', '🏰'][level]

export function GameBoard({ game, notice, rabbitBoost, onRabbitBoost, onRoll, onDecision, onQuit }: Props) {
  const current = game.players[game.currentPlayer]
  const currentTile = BOARD[current.position]
  const isBusy = !['ready', 'ai'].includes(game.phase)
  const ranks = [...game.players].sort((a, b) => getAssets(b, game) - getAssets(a, game))
  return (
    <main className="game-page">
      <header className="game-header">
        <button className="quit-button" onClick={onQuit}>☰ <span>나가기</span></button>
        <div className="turn-title"><small>ROUND {game.turn} / {game.maxTurns}</small><b>{current.name}의 턴</b></div>
        <div className="rank-chip">🏆 현재 1위 <b>{ranks[0].name}</b></div>
      </header>

      <section className="player-strip">{game.players.map((player) => <article key={player.id} className={`${player.id === game.currentPlayer ? 'is-current' : ''} ${player.bankrupt ? 'is-bankrupt' : ''}`} style={{ '--player': player.color } as React.CSSProperties}>
        <div className="rank-number">{ranks.findIndex((item) => item.id === player.id) + 1}</div><Mascot id={player.character} size="sm" label={false} /><div><b>{player.name}{player.isAI && <small> AI</small>}</b><span>{formatCoins(player.coins)}</span></div><i>{player.properties.length}채</i>
      </article>)}</section>

      <div className="game-layout">
        <section className="board-wrap" aria-label="28칸 두근두근 월드 보드">
          <div className="board-grid">
            {BOARD.map((tile) => {
              const property = game.properties[tile.id]
              const owner = property ? game.players[property.ownerId] : null
              return <article key={tile.id} className={`board-cell board-cell--${tile.type} ${current.position === tile.id ? 'is-active' : ''}`} style={{ ...cellPosition(tile.id), '--region': tile.region ? REGION_COLORS[tile.region] : '#ffd580', '--owner': owner?.color ?? 'transparent' } as React.CSSProperties} title={tile.name}>
                <div className="cell-band" /><span className="cell-icon">{property ? buildingIcon(property.level) : tile.icon}</span><b>{tile.name}</b>{tile.price && <small>{formatCoins(tile.price)}</small>}
                {property && <i className="owner-dot" aria-label={`${owner?.name} 소유`}>{owner?.id === 0 ? '내 땅' : `${owner?.id! + 1}P`}</i>}
                <div className="tokens">{game.players.filter((player) => !player.bankrupt && player.position === tile.id).map((player) => <span key={player.id} style={{ '--token': player.color } as React.CSSProperties} title={player.name}>{getCharacter(player.character).emoji}</span>)}</div>
              </article>
            })}
            <div className="board-center">
              <span className="center-ribbon">MINIATURE TOWN</span><div className="center-logo">DOKI DOKI<small>WORLD</small></div>
              <div className="mini-town"><span>🏩</span><span>🌳</span><span>🏰</span><span>🎡</span><span>🏡</span></div>
              <div className="dice-stage"><div className={`die ${game.phase === 'rolling' ? 'is-rolling' : ''}`}>{diceFace(game.dice[0])}</div><div className={`die ${game.phase === 'rolling' ? 'is-rolling' : ''}`}>{diceFace(game.dice[1])}</div></div>
              <p>{game.phase === 'rolling' ? '주사위가 데굴데굴…' : game.phase === 'moving' ? `${current.name}이(가) 이동 중이에요!` : `${currentTile.name}에서 기다리는 중`}</p>
            </div>
          </div>
        </section>

        <aside className="game-sidebar">
          <section className="guide-card"><span>지금 할 일</span><h2>{current.isAI ? 'AI가 생각 중이에요' : game.phase === 'ready' ? '주사위를 굴려 주세요!' : game.phase === 'moving' ? '말이 이동하고 있어요' : '도착한 칸을 확인하세요'}</h2><p>{current.isAI ? '보유 코인과 지역 가치를 계산하고 있어요.' : '같은 눈이 나오면 한 번 더 플레이해요.'}</p></section>
          <section className="asset-card"><header><b>내 자산</b><span>{formatCoins(getAssets(game.players[0], game))}</span></header><div><span>보유 지역 <b>{game.players[0].properties.length}</b></span><span>랜드마크 <b>{game.players[0].properties.filter((id) => game.properties[id]?.level === 4).length}</b></span></div></section>
          <section className="log-card"><header>📜 게임 로그</header>{game.logs.slice().reverse().map((log, index) => <p key={`${log}-${index}`} className={index === 0 ? 'is-new' : ''}>{log}</p>)}</section>
        </aside>
      </div>

      <footer className="action-dock">
        <div className="turn-avatar"><Mascot id={current.character} size="sm" label={false} /><span><small>현재 차례</small><b>{current.name}</b></span></div>
        {current.character === 'rabbit' && !current.abilityUsed && !current.isAI && <button className={`ability-button ${rabbitBoost ? 'is-active' : ''}`} onClick={onRabbitBoost} disabled={game.phase !== 'ready'}>🐰 +1 파워 <small>{rabbitBoost ? '사용 예약됨' : '게임당 1회'}</small></button>}
        <button className="roll-button" onClick={onRoll} disabled={isBusy || current.isAI}><span>🎲</span><b>{current.isAI ? 'AI 차례' : game.phase === 'ready' ? '주사위 굴리기' : '진행 중…'}</b><small>두 주사위를 굴려요</small></button>
        <div className="round-progress"><span style={{ width: `${Math.min(100, game.turn / game.maxTurns * 100)}%` }} /><small>{game.turn} / {game.maxTurns} 라운드</small></div>
      </footer>

      {notice && <DecisionModal game={game} notice={notice} onDecision={onDecision} />}
    </main>
  )
}

function DecisionModal({ game, notice, onDecision }: { game: GameState; notice: GameNotice; onDecision: Props['onDecision'] }) {
  const player = game.players[game.currentPlayer]
  const tile = BOARD[player.position]
  const property = game.properties[tile.id]
  const emptyTravelTiles = BOARD.filter((item) => item.type === 'property' && !game.properties[item.id])
  if (notice.ai) return <div className="event-toast"><span>{notice.icon}</span><div><b>{notice.title}</b><p>{notice.message}</p></div></div>
  return <div className="overlay decision-overlay"><section className="decision-modal" role="dialog" aria-modal="true" aria-label={notice.title}>
    <div className="decision-art" style={{ '--region': tile.region ? REGION_COLORS[tile.region] : '#ffd784' } as React.CSSProperties}><span>{notice.icon ?? tile.icon}</span>{tile.type === 'property' && <i>{buildingIcon(property?.level ?? 0)}</i>}</div>
    <span className="modal-kicker">{notice.kind === 'buy' ? 'NEW PROPERTY' : notice.kind === 'upgrade' ? 'BUILDING UPGRADE' : 'DOKI EVENT'}</span><h2>{notice.title}</h2><p>{notice.message}</p>
    {notice.kind === 'buy' && <div className="price-box"><span>구매 가격 <b>{formatCoins(tile.price!)}</b></span><span>기본 통행료 <b>{formatCoins(getToll(tile, 0))}</b></span></div>}
    {notice.kind === 'upgrade' && property && <div className="price-box"><span>{BUILDING_NAMES[property.level]} → <b>{BUILDING_NAMES[property.level + 1]}</b></span><span>건설 비용 <b>{formatCoins(getUpgradeCost(tile, property.level))}</b></span></div>}
    {notice.kind === 'travel' && <div className="travel-list">{emptyTravelTiles.map((item) => <button key={item.id} onClick={() => onDecision('travel', item.id)} style={{ '--region': REGION_COLORS[item.region!] } as React.CSSProperties}><span>{item.icon}</span><b>{item.name}</b><small>{formatCoins(item.price!)}</small></button>)}</div>}
    <div className="decision-actions">
      {notice.kind === 'buy' && <button className="primary-button" onClick={() => onDecision('buy')} disabled={player.coins < tile.price!}>구매하기</button>}
      {notice.kind === 'upgrade' && <button className="primary-button" onClick={() => onDecision('upgrade')} disabled={!canUpgrade(game, tile.id, player.id)}>건설하기</button>}
      {notice.kind !== 'travel' && <button className={['buy', 'upgrade'].includes(notice.kind) ? 'ghost-button' : 'primary-button'} onClick={() => onDecision('skip')}>{['buy', 'upgrade'].includes(notice.kind) ? '이번에는 지나가기' : '확인'}</button>}
      {notice.kind === 'travel' && !emptyTravelTiles.length && <button className="primary-button" onClick={() => onDecision('skip')}>빈 지역이 없어요</button>}
    </div>
  </section></div>
}

function diceFace(value: number) { return ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][value - 1] }
