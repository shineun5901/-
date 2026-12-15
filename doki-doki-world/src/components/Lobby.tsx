import { useState } from 'react'
import { CharacterId, CHARACTERS, formatCoins, getCharacter } from '../game'
import { Mascot } from './Mascot'

interface Props {
  meta: { coins: number; badges: string[]; games: number; wins: number }
  character: CharacterId
  resume: boolean
  sound: boolean
  onSound: (value: boolean) => void
  onStart: () => void
  onResume: () => void
  onCharacter: () => void
  onSpend: (cost: number, badge: string) => void
}

type Panel = 'collection' | 'shop' | 'room' | 'settings' | 'mail' | null

export function Lobby({ meta, character, resume, sound, onSound, onStart, onResume, onCharacter, onSpend }: Props) {
  const [panel, setPanel] = useState<Panel>(null)
  const selected = getCharacter(character)
  const badges = [{ name: '벚꽃 리본', icon: '🎀', cost: 1200 }, { name: '별빛 왕관', icon: '👑', cost: 2500 }, { name: '구름 풍선', icon: '🎈', cost: 1800 }]
  return (
    <main className="lobby page-shell">
      <header className="lobby__header">
        <button className="profile-chip" onClick={() => setPanel('room')}><Mascot id={character} size="sm" label={false} /><span><b>{selected.name}</b><small>Lv. {Math.max(1, meta.games + 1)} 두근 여행자</small></span></button>
        <div className="logo" aria-label="DOKI DOKI WORLD"><span>DOKI DOKI</span><strong>WORLD</strong><small>두근두근 월드</small></div>
        <div className="header-actions"><span className="coin-chip">🪙 {formatCoins(meta.coins)}</span><button className="icon-button" aria-label="우편함" onClick={() => setPanel('mail')}>💌<i>2</i></button></div>
      </header>

      <section className="hero-town">
        <div className="cloud cloud--one">☁️</div><div className="cloud cloud--two">☁️</div>
        <div className="town-building town-building--pink">🏩</div><div className="town-building town-building--mint">🏡</div><div className="town-building town-building--blue">🏰</div>
        <div className="hero-copy"><span className="eyebrow">오늘도 설레는 여행</span><h1>두근두근,<br /><em>우리 마을로 떠나요!</em></h1><p>주사위를 굴리고 귀여운 마을의 주인이 되어 보세요.</p></div>
        <div className="hero-mascot"><span className="speech">같이 놀자! 💗</span><Mascot id={character} size="lg" /></div>
        <div className="lobby-actions">
          {resume && <button className="secondary-button resume-button" onClick={onResume}>▶ 이어서 하기</button>}
          <button className="start-button" onClick={onStart}><span>🎲</span><b>게임 시작</b><small>새로운 여행을 떠나요!</small></button>
        </div>
      </section>

      <nav className="lobby-nav" aria-label="로비 메뉴">
        <button onClick={() => setPanel('collection')}><span>📖</span><b>캐릭터 도감</b><small>6 / 6</small></button>
        <button onClick={() => setPanel('shop')}><span>🛍️</span><b>상점</b><small>꾸미기 아이템</small></button>
        <button onClick={() => setPanel('room')}><span>🛏️</span><b>마이룸</b><small>나의 기록</small></button>
        <button onClick={() => setPanel('settings')}><span>⚙️</span><b>설정</b><small>게임 환경</small></button>
      </nav>

      {panel && <div className="overlay" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setPanel(null)}><section className="panel-modal" role="dialog" aria-modal="true" aria-label={panel}>
        <button className="modal-close" onClick={() => setPanel(null)} aria-label="닫기">×</button>
        {panel === 'collection' && <><span className="modal-kicker">CHARACTER BOOK</span><h2>두근 친구 도감</h2><p>친구마다 특별한 능력이 있어요.</p><div className="collection-grid">{CHARACTERS.map((item) => <button key={item.id} onClick={() => { setPanel(null); onCharacter() }}><Mascot id={item.id} /><b>{item.animal} · {item.name}</b><small>{item.ability}</small></button>)}</div></>}
        {panel === 'shop' && <><span className="modal-kicker">DOKI SHOP</span><h2>오늘의 꾸미기</h2><p>보유 코인 {formatCoins(meta.coins)}</p><div className="shop-grid">{badges.map((item) => { const owned = meta.badges.includes(item.name); return <article key={item.name}><span>{item.icon}</span><b>{item.name}</b><button disabled={owned || meta.coins < item.cost} onClick={() => onSpend(item.cost, item.name)}>{owned ? '보유 중' : formatCoins(item.cost)}</button></article> })}</div></>}
        {panel === 'room' && <><span className="modal-kicker">MY ROOM</span><h2>{selected.name}의 포근한 방</h2><div className="room-scene"><Mascot id={character} size="lg" /><div>{meta.badges.length ? meta.badges.map((badge) => <span key={badge}>{badges.find((item) => item.name === badge)?.icon}</span>) : <small>상점에서 방을 꾸밀 아이템을 만나 보세요!</small>}</div></div><div className="stat-row"><span><b>{meta.games}</b>플레이</span><span><b>{meta.wins}</b>우승</span><span><b>{meta.games ? Math.round(meta.wins / meta.games * 100) : 0}%</b>승률</span></div></>}
        {panel === 'settings' && <><span className="modal-kicker">SETTINGS</span><h2>게임 설정</h2><label className="setting-row"><span>🔊 효과음</span><button role="switch" aria-checked={sound} className={`switch ${sound ? 'is-on' : ''}`} onClick={() => onSound(!sound)}><i /></button></label><label className="setting-row"><span>✨ 부드러운 애니메이션</span><b>시스템 설정 따름</b></label><p className="version">DOKI DOKI WORLD · ver 1.0</p></>}
        {panel === 'mail' && <><span className="modal-kicker">MAIL BOX</span><h2>두근 우편함</h2><div className="mail-item"><span>🎁</span><div><b>월드 오픈 선물</b><small>6명의 친구가 모두 기다리고 있어요!</small></div><i>받음</i></div><div className="mail-item"><span>💗</span><div><b>오늘의 응원</b><small>행운 가득한 주사위가 나오길 바라요.</small></div><i>NEW</i></div></>}
      </section></div>}
    </main>
  )
}
