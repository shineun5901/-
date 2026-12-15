import { useState } from 'react'

export interface ModeChoice { players: number; ai: number }

export function ModeSelect({ onBack, onStart }: { onBack: () => void; onStart: (choice: ModeChoice) => void }) {
  const [mode, setMode] = useState<'solo' | 'local'>('solo')
  const [opponents, setOpponents] = useState(1)
  const [players, setPlayers] = useState(2)
  return (
    <main className="mode-page page-shell">
      <header className="sub-header"><button className="back-button" onClick={onBack}>← 캐릭터</button><div className="mini-logo">DOKI DOKI <b>WORLD</b></div><span>2 / 2</span></header>
      <section className="select-heading"><span className="eyebrow">SELECT GAME MODE</span><h1>어떻게 플레이할까요?</h1><p>혼자서 AI 친구와 겨루거나, 한 기기에서 함께 즐겨요.</p></section>
      <div className="mode-grid">
        <button className={mode === 'solo' ? 'is-selected' : ''} onClick={() => setMode('solo')}><span className="mode-art">🤖</span><i>추천</i><h2>혼자 플레이</h2><p>자금과 지역 가치를 판단하는 AI와 대결해요.</p><b>{mode === 'solo' ? '✓ 선택됨' : '선택하기'}</b></button>
        <button className={mode === 'local' ? 'is-selected' : ''} onClick={() => setMode('local')}><span className="mode-art">👨‍👩‍👧‍👦</span><h2>함께 플레이</h2><p>2~4명이 한 화면에서 차례로 플레이해요.</p><b>{mode === 'local' ? '✓ 선택됨' : '선택하기'}</b></button>
      </div>
      <section className="count-picker"><h3>{mode === 'solo' ? 'AI 상대 수' : '플레이 인원'}</h3><div>{(mode === 'solo' ? [1, 2, 3] : [2, 3, 4]).map((count) => <button key={count} className={(mode === 'solo' ? opponents : players) === count ? 'is-selected' : ''} onClick={() => mode === 'solo' ? setOpponents(count) : setPlayers(count)}><b>{count}</b><small>{mode === 'solo' ? 'AI' : '명'}</small></button>)}</div></section>
      <button className="primary-button mode-start" onClick={() => onStart(mode === 'solo' ? { players: opponents + 1, ai: opponents } : { players, ai: 0 })}>게임 시작 <span>🎲</span></button>
    </main>
  )
}
