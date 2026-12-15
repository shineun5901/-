import { CharacterId, getCharacter } from '../game'

export function Mascot({ id, size = 'md', label = true }: { id: CharacterId; size?: 'sm' | 'md' | 'lg'; label?: boolean }) {
  const character = getCharacter(id)
  return (
    <div className={`mascot mascot--${size}`} style={{ '--mascot': character.color } as React.CSSProperties} aria-label={`${character.animal} ${character.name}`}>
      <div className="mascot__halo" />
      <div className="mascot__emoji" aria-hidden="true">{character.emoji}</div>
      {label && <span className="mascot__name">{character.name}</span>}
    </div>
  )
}
