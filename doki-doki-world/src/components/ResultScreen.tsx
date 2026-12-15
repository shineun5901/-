import { GameState, formatCoins, getAssets, getCharacter } from '../game'
import { Mascot } from './Mascot'

export function ResultScreen({ game, reward, onReplay, onHome }: { game: GameState; reward: number; onReplay: () => void; onHome: () => void }) {
  const ranking = [...game.players].sort((a, b) => getAssets(b, game) - getAssets(a, game))
  const winner = game.players[game.winnerId ?? ranking[0].id]
  return <main className="result-page page-shell">
    <div className="confetti" aria-hidden="true">🎊 ✨ 💗 ⭐ 🎉 ✨ 🎀</div>
    <section className="winner-stage"><span className="modal-kicker">DOKI DOKI CHAMPION</span><h1>{winner.id === 0 ? '우승을 축하해요!' : `${winner.name}의 우승!`}</h1><div className="winner-crown">👑</div><Mascot id={winner.character} size="lg" /><h2>{getCharacter(winner.character).name}</h2><p>마을을 가장 멋지게 키운 최고의 여행자예요!</p></section>
    <section className="result-card"><header><h2>최종 순위</h2><span>플레이 보상 <b>+{formatCoins(reward)}</b></span></header>{ranking.map((player, index) => <article key={player.id} className={index === 0 ? 'is-winner' : ''}><b className="result-rank">{index + 1}</b><Mascot id={player.character} size="sm" label={false} /><div><b>{player.name}</b><small>{player.bankrupt ? '파산' : `${player.properties.length}개 지역 · ${player.properties.filter((id) => game.properties[id]?.level === 4).length}개 랜드마크`}</small></div><strong>{formatCoins(getAssets(player, game))}</strong></article>)}</section>
    <div className="result-actions"><button className="ghost-button" onClick={onHome}>메인으로</button><button className="primary-button" onClick={onReplay}>🎲 다시 플레이</button></div>
  </main>
}
