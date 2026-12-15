import { useRef, useState } from 'react';
import type { CSSProperties, Dispatch, PointerEvent, SetStateAction } from 'react';
import { ArrowLeft, BookOpen, Brain, ChevronRight, LockKeyhole, Search, Sparkles, X } from 'lucide-react';
import { assets } from '../../assets/manifest';
import type { SaveData, Screen } from '../../types/game';
import { allEvidence, areaCleared, areas, caseStats, matchRule, requiredRules } from '../expansion/areaData';
import type { Area, Clue, Rule } from '../expansion/areaData';
import { InvestigationPuzzle } from '../expansion/InvestigationPuzzle';
import './tower.css';

type Props = { save: SaveData; setSave: Dispatch<SetStateAction<SaveData>>; nav: (screen: Screen) => void };
type Connection = { from: string; to: string };

export function ClueArt({ item, scene, large = false }: { item: Clue; scene: string; large?: boolean }) {
  const [x, y] = item.position;
  return <div className={`tower-art ${large ? 'large' : ''}`} role="img" aria-label={item.object}
    style={{ backgroundImage: `url(${scene})`, backgroundPosition: `${x}% ${y}%`, backgroundSize: `${item.zoom * 100}%` }} />;
}

export function LocationInvestigation({ save, setSave, nav, area }: Props & {area:Area}) {
  const [visible, setVisible] = useState(false);
  const [selected, setSelected] = useState<Clue | null>(null);
  const [discovered, setDiscovered] = useState(false);
  const found = area.clues.filter(item => save.evidence.includes(item.id));
  const flips = selected?.id === 'T04' || selected?.id === 'T06';
  const acquired = selected !== null && save.evidence.includes(selected.id);
  const cleared = areaCleared(save, area.id);
  const oldKey = selected?.id==='T05'&&save.evidence.includes('T02')&&!save.solvedPuzzles.includes('tower-gears');
  const locked = !acquired&&!oldKey&&selected?.requires?.some(id=>!save.evidence.includes(id));
  const puzzle = selected?.puzzle;
  const playPuzzle = puzzle && !locked && !save.solvedPuzzles.includes(puzzle.id);
  const open = (item: Clue) => {
    setSelected(item);
    setDiscovered(false);
  };
  const examine = (item: Clue) => {
    setSave(current => {
      const known = current.evidence.includes(item.id);
      const puzzleId = item.puzzle?.id;
      return {
        ...current, evidence: known ? current.evidence : [...current.evidence, item.id],
        inspectionCounts: known ? current.inspectionCounts : { ...current.inspectionCounts, [item.id]: 1 },
        solvedPuzzles: puzzleId&&!current.solvedPuzzles.includes(puzzleId) ? [...current.solvedPuzzles,puzzleId] : current.solvedPuzzles,
      };
    });
    setDiscovered(true);
  };
  return <main className="tower-investigation">
    <section className="tower-room">
      <header><div>
        <button className="back-action" onClick={()=>nav('town')}><ArrowLeft/> 마을 지도</button>
        <span className="eyebrow">STAGE {area.number} · 사라진 딸기 케이크</span>
        <h1>{area.name} 조사</h1><h2>{area.title}</h2><p>{area.lead}</p>
      </div>
        <button onClick={() => setVisible(v => !v)} aria-pressed={visible}><Search/> {visible ? '조사 지점 숨기기' : '조사 지점 찾기'}</button>
      </header>
      <div className="tower-scene">
        <button className="tower-reveal" aria-label={`${area.name} 둘러보기`} aria-pressed={visible} onClick={() => setVisible(true)}>
          <img src={area.scene} alt={area.alt}/>
        </button>
        {area.id==='library'&&save.evidence.includes('L02')&&<span className="reading-room-open">비밀 열람실 열림</span>}
        {area.clues.map(item => <button key={item.id} type="button"
          className={`tower-hotspot ${visible?'shown':''} ${save.evidence.includes(item.id) ? 'found' : ''}`}
          style={{ left: `${item.position[0]}%`, top: `${item.position[1]}%` }}
          aria-label={`${item.object} 조사`} title={item.object} onClick={() => open(item)}><Search/></button>)}
      </div>
      {visible && <div className="tower-objects" aria-label="조사 대상">{area.clues.map(item =>
        <button key={item.id} onClick={() => open(item)}>{item.object}{save.evidence.includes(item.id) && ' ✓'}</button>)}</div>}
    </section>
    <aside className="tower-journal">
      <span className="eyebrow">EVIDENCE</span><h2>현장 증거 <small>{found.length}/{area.clues.length}</small></h2>
      <p>{found.length ? '발견한 단서는 수첩에도 기록됩니다.' : '그림을 눌러 조사할 지점을 표시하세요.'}</p>
      {found.map(item => <button key={item.id} className="tower-record" onClick={() => open(item)}><ClueArt item={item} scene={area.scene}/><span>{item.name}<small>{item.location}</small></span></button>)}
      <button className="primary" disabled={!cleared&&found.length<area.clues.length} onClick={() => nav(cleared ? 'towerClear' : 'towerDeduction')}><Brain/> {cleared ? '완료 기록' : area.name+' 추리'}</button>
    </aside>
    <footer className="area-footer"><button className="back-action" onClick={()=>nav('notebook')}><BookOpen/> 조사 수첩</button></footer>
    {selected && <div className="overlay" onClick={() => setSelected(null)}>
      <section className="paper-modal tower-modal" role="dialog" aria-modal="true" aria-labelledby="tower-object-title" onClick={event => event.stopPropagation()} onKeyDown={event => { if (event.key === 'Escape') setSelected(null); }}>
        <header><div><span className="eyebrow">{selected.location}</span><h2 id="tower-object-title">{selected.object}</h2></div>
          <button autoFocus className="icon-button" aria-label="조사 닫기" onClick={() => setSelected(null)}><X/></button></header>
        <div className={`tower-detail ${discovered ? 'revealed' : ''} ${flips ? 'flip' : ''}`}><ClueArt item={selected} scene={area.scene} large/>
          {acquired && <span className="tower-reveal-mark">{selected.mark}</span>}
          {discovered && <span className="tower-sparkles" aria-hidden="true"><Sparkles/><Sparkles/><Sparkles/></span>}
        </div>
        <p>{selected.description}</p>
        {playPuzzle && <InvestigationPuzzle key={puzzle.id} puzzle={puzzle} saved={save.puzzleInputs[puzzle.id]}
          change={input=>setSave(current=>({...current,puzzleInputs:{...current.puzzleInputs,[puzzle.id]:input}}))}
          solve={()=>examine(selected)}/>}
        {acquired ? <div className="tower-discovery" role="status">
          <strong>{discovered ? '✦ 단서 발견 · 수첩에 기록됨' : '수첩 기록'} — {selected.name}</strong><p>{selected.analysis}</p>
          {(discovered||selected.dialogue) && <div className={`tower-reaction ${selected.id === 'T05' ? 'surprised' : ''}`}>
            {selected.id === 'T05' ? <span className="tower-portrait" role="img" aria-label="빵집 주인 말로" style={{ backgroundImage: `url(${assets.characters.sheet})` }}/> : selected.id==='R07' ? <ClueArt item={selected} scene={area.scene}/> : null}
            <div><small>{selected.dialogue?.speaker ?? '탐정'}</small><p>“{selected.dialogue?.line ?? '수첩의 다른 단서와 맞춰 보자.'}”</p></div>
          </div>}
        </div> : !playPuzzle && <><button className="primary" disabled={locked} onClick={() => examine(selected)}>{locked ? <LockKeyhole/> : <Search/>}{selected.action}</button>
          {locked && <p>{selected.locked}</p>}</>}
      </section>
    </div>}
  </main>;
}

export function DeductionBoard({ save, setSave, nav, area, mode = 'area' }: Props & {area?:Area;mode?:'area'|'archive'|'final'}) {
  const [selected, select] = useState('');
  const [feedback, setFeedback] = useState('');
  const drag = useRef<{ id: string; x: number; y: number } | null>(null);
  const dragged = useRef(false);
  const [dragTarget, setDragTarget] = useState('');
  const rules:Rule[] = mode==='final' ? requiredRules : area?.rules ?? areas.flatMap(place=>place.rules);
  const ids = new Set(rules.flatMap(rule=>rule.pairs.filter(pair=>pair.every(id=>save.evidence.includes(id))).flat()));
  const cards = allEvidence.filter(item=>ids.has(item.id));
  const solved = save.towerConnections;
  const complete = rules.every(item => solved[item.id]);
  const finish = () => {
    if (!complete) return;
    if(mode==='final'){
      setSave(current=>({...current,caseResolved:true,screen:'caseResolved'}));
    } else if(area){
      const id=area.id;
      setSave(current=>({
        ...current, screen:'towerClear',
        towerCleared:current.towerCleared||id==='tower',
        completedAreas:id==='tower'||current.completedAreas.includes(id)?current.completedAreas:[...current.completedAreas,id],
      }));
    }
  };

  function connect({ from, to }: Connection) {
    if (from === to) return;
    select('');
    const result = matchRule(rules, from, to);
    if (!result) {
      setFeedback('두 단서의 연결을 확인하기 어렵습니다. 다른 짝을 시도하거나 수첩에서 조사 기록을 다시 읽어 보세요.');
      return;
    }
    setFeedback(result.result);
    setSave(current => current.towerConnections[result.id] ? current : {
      ...current, towerConnections: { ...current.towerConnections, [result.id]: { from, to } },
    });
  }
  function choose(id: string) {
    if (selected && selected !== id) connect({ from: selected, to: id });
    else {
      setFeedback('');
      select(selected === id ? '' : id);
    }
  }
  function targetAt(event: PointerEvent<HTMLButtonElement>) {
    return document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-tower-card]')?.dataset.towerCard;
  }
  function finishDrag(event: PointerEvent<HTMLButtonElement>) {
    const source = drag.current;
    const target = targetAt(event);
    drag.current = null;
    setDragTarget('');
    if (!source) return;
    if (dragged.current) {
      if (target) connect({ from: source.id, to: target });
    } else if (target === source.id) choose(source.id);
  }

  return <main className="tower-board">
    <button className="back-action" onClick={() => nav(mode==='final'?'caseSummary':area?'investigation':'notebook')}><ArrowLeft/> {mode==='final'?'조사 요약':area?area.name+'으로':'수첩으로'}</button>
    <header><span className="eyebrow">{area?`STAGE ${area.number} · `:'사라진 딸기 케이크 · '}DEDUCTION</span>
      <h1>{mode==='final'?'최종 추리':area?area.name+' 추리 보드':'통합 추리 보드'}</h1>
      <p>단서를 다른 카드로 끌어 연결하거나, 두 단서를 차례로 선택하세요.</p></header>
    <div className="tower-board-cards">{cards.map(item => <button key={item.id} data-tower-card={item.id}
      aria-pressed={selected === item.id} className={dragTarget === item.id ? 'drop-target' : ''}
      onPointerDown={event => {
        if (event.button !== 0 || !event.isPrimary) return;
        drag.current = { id: item.id, x: event.clientX, y: event.clientY };
        dragged.current = false;
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={event => {
        const source = drag.current;
        if (!source) return;
        if (Math.hypot(event.clientX - source.x, event.clientY - source.y) < 9 && !dragged.current) return;
        dragged.current = true;
        setDragTarget(targetAt(event) ?? '');
      }}
      onPointerUp={finishDrag}
      onPointerCancel={() => { drag.current = null; dragged.current = false; setDragTarget(''); }}
      onClick={event => { if (event.detail === 0) choose(item.id); }}>
      <small>{item.id} · {item.location}</small><strong>{item.name}</strong><span>{item.short}</span>
    </button>)}</div>
    {!cards.length&&<p>조사에서 서로 관련된 단서 두 개를 찾으면 여기에 나타납니다.</p>}
    <p className="tower-feedback" role="status">{feedback || (selected ? '이 단서와 연결할 카드를 고르세요.' : '연결 결과가 여기에 표시됩니다.')}</p>
    <section className="tower-results"><h2>확인된 추리 <small>{rules.filter(item=>solved[item.id]).length}/{rules.length}</small></h2>
      {rules.filter(item => solved[item.id]).map(item => <p key={item.id}>
        <b>{cards.find(card => card.id === solved[item.id].from)?.name} ↔ {cards.find(card => card.id === solved[item.id].to)?.name}</b>{item.result}
      </p>)}
    </section>
    {mode!=='archive'&&<button className="primary" disabled={!complete} onClick={finish}
      onPointerUp={event => { if (event.pointerType === 'touch') finish(); }}>{mode==='final'?'진실 밝히기':'추리 완료'} <ChevronRight/></button>}
  </main>;
}

export function LocationClear({ save, nav, area }: Pick<Props, 'save' | 'nav'> & {area:Area}) {
  const found = area.clues.filter(item => save.evidence.includes(item.id));
  return <main className="tower-clear" style={{ '--tower-scene': `url(${area.scene})` } as CSSProperties}>
    <section className="paper-modal">
      <span className="eyebrow">사라진 딸기 케이크</span><h1>STAGE {area.number} CLEAR!</h1>
      <h2>완료한 조사 항목 <small>단서 {found.length}/{area.clues.length}개</small></h2>
      <ul className="tower-checklist">{found.map(item => <li key={item.id}>{item.object}</li>)}</ul>
      <h2>새롭게 밝혀진 사실</h2><ul>{area.rules.map(item => <li key={item.id}>{item.result}</li>)}</ul>
      <h2>다음 조사 장소 힌트</h2><p>{area.next}</p>
      <button className="primary" onClick={() => nav('town')}>마을 지도로 <ChevronRight/></button>
      {caseStats(save).progress===100&&<button className="back-action" onClick={()=>nav('caseSummary')}>전체 조사 요약 <ChevronRight/></button>}
    </section>
  </main>;
}
