import { CharacterId, CHARACTERS } from '../game'
import { Mascot } from './Mascot'

export function CharacterSelect({ selected, onSelect, onBack, onNext }: { selected: CharacterId; onSelect: (id: CharacterId) => void; onBack: () => void; onNext: () => void }) {
  const current = CHARACTERS.find((item) => item.id === selected)!
  return (
    <main className="select-page page-shell">
      <header className="sub-header"><button className="back-button" onClick={onBack}>← 로비</button><div className="mini-logo">DOKI DOKI <b>WORLD</b></div><span>1 / 2</span></header>
      <section className="select-heading"><span className="eyebrow">CHOOSE YOUR FRIEND</span><h1>함께 여행할 친구는?</h1><p>친구마다 게임을 바꿔 줄 특별한 능력이 있어요.</p></section>
      <div className="character-stage">
        <div className="selected-character"><span className="ability-badge">SPECIAL ABILITY</span><Mascot id={selected} size="lg" /><h2>{current.name} <small>{current.animal}</small></h2><p>{current.ability}</p></div>
        <div className="character-grid">{CHARACTERS.map((item) => <button key={item.id} className={selected === item.id ? 'is-selected' : ''} onClick={() => onSelect(item.id)} aria-pressed={selected === item.id}><Mascot id={item.id} /><span><b>{item.name}</b><small>{item.animal}</small></span>{selected === item.id && <i>✓</i>}</button>)}</div>
      </div>
      <footer className="select-footer"><button className="primary-button" onClick={onNext}>이 친구와 출발하기 <span>→</span></button></footer>
    </main>
  )
}
