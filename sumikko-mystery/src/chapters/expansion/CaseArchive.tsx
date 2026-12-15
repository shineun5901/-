import { useState } from 'react';
import { ArrowLeft, BookOpen, Brain, Cake, ChevronRight, Clock3, MessageCircle, X } from 'lucide-react';
import type { Evidence, SaveData, Screen } from '../../types/game';
import { assets } from '../../assets/manifest';
import { evidence } from '../chapter01/caseData';
import { allEvidence, areas, caseStats } from './areaData';
import { ClueArt } from '../chapter02/TowerStage';

export function EvidenceImage({ item, large = false }: { item:Evidence; large?:boolean }) {
  const area = areas.find(place=>place.clues.some(clue=>clue.id===item.id));
  const local = area?.clues.find(clue=>clue.id===item.id);
  if(area && local) return <ClueArt item={local} scene={area.scene} large={large}/>;
  const h=item.hotspot;
  return h ? <div className={`tower-art ${large?'large':''}`} role="img" aria-label={item.name} style={{
    backgroundImage:`url(${assets.backgrounds.bakery})`,backgroundPosition:`${h.x+h.w/2}% ${h.y+h.h/2}%`,backgroundSize:'440%',
  }}/>:<div className={`archive-symbol ${large?'large':''}`} role="img" aria-label={item.name}>
    {item.id==='E06'?<MessageCircle/>:item.id==='E08'||item.id==='E11'?<Clock3/>:<Cake/>}
  </div>;
}

export function EvidenceArchive({ save, nav }: {save:SaveData;nav:(screen:Screen)=>void}) {
  const [filter,setFilter]=useState('all');
  const [selected,setSelected]=useState<Evidence|null>(null);
  const groups = [{id:'bakery',name:'빵집',clues:evidence},...areas];
  const pool = filter==='all'?allEvidence:groups.find(group=>group.id===filter)?.clues??[];
  const found = pool.filter(item=>save.evidence.includes(item.id));
  const selectedRules = selected ? areas.flatMap(area=>area.rules).filter(rule=>rule.pairs.some(pair=>pair.includes(selected.id))) : [];
  const related = selected ? allEvidence.filter(item=>item.id!==selected.id&&save.evidence.includes(item.id)&&
    selectedRules.some(rule=>rule.pairs.some(pair=>pair.includes(selected.id)&&pair.includes(item.id)))) : [];
  return <section className="unified-archive">
    <header><div><span className="eyebrow">CASE EVIDENCE</span><h2>단서 수첩</h2></div>
      <button className="primary" onClick={()=>nav('caseBoard')}><Brain/> 통합 추리 보드</button></header>
    <div className="archive-filters" aria-label="단서 카테고리">
      {[{id:'all',name:'전체'},...groups].map(group=><button key={group.id} aria-pressed={group.id===filter}
        onClick={()=>setFilter(group.id)}>{group.name}{group.id==='all'?'':' 단서'}</button>)}
    </div>
    <div className="collection-grid">
      {found.map(item=><button key={item.id} className="evidence-card archive-card" onClick={()=>setSelected(item)}>
        <span>{item.id}</span><div className="evidence-art"><EvidenceImage item={item}/></div>
        <strong>{item.name}</strong><small>{item.location}</small>
      </button>)}
      {!found.length&&<p>이 범주에서 찾은 단서가 아직 없습니다.</p>}
    </div>
    {selected&&<div className="overlay" onClick={()=>setSelected(null)}>
      <section className="paper-modal tower-modal" role="dialog" aria-modal="true" aria-labelledby="archive-item"
        onClick={event=>event.stopPropagation()} onKeyDown={event=>{if(event.key==='Escape')setSelected(null);}}>
        <header><div><span className="eyebrow">{selected.location} · {selected.foundAt}</span><h2 id="archive-item">{selected.name}</h2></div>
          <button aria-label="단서 닫기" autoFocus className="icon-button" onClick={()=>setSelected(null)}><X/></button></header>
        <EvidenceImage item={selected} large/><p>{selected.description}</p>
        <h3>다른 단서와의 연관성</h3><p>{selected.analysis}</p>
        {related.length>0&&<div className="archive-filters">{related.map(item=><button key={item.id} onClick={()=>setSelected(item)}>{item.name}</button>)}</div>}
      </section>
    </div>}
  </section>;
}

export function CaseSummary({ save, nav, solved = false }: { save:SaveData; nav:(screen:Screen)=>void; solved?:boolean }) {
  const stats=caseStats(save);
  return <main className="tower-clear case-summary" style={{backgroundImage:`linear-gradient(#25283a70,#25283ad0),url(${assets.backgrounds.village})`}}>
    <section className="paper-modal">
      <span className="eyebrow">사라진 딸기 케이크</span>
      <h1>{solved?'사건 해결':'조사 완료'}</h1>
      {solved?<><p>시계가 다시 울렸다. 빵집에서 시작된 소동은 나리가 숨긴 공동 토지 원본을 되찾는 일로 끝났다. 케이크가 사라진 짧은 틈에 토리와 미로는 원본을 지켜 냈다.</p>
        <blockquote>“이제 누구든 우리가 함께 걸어온 길의 기록을 읽을 수 있어요.” — 나리의 편지를 읽은 말로</blockquote></>:
        <p>마을의 모든 조사 장소를 방문했습니다. 단서를 연결해 그날 케이크와 기록이 함께 사라진 이유를 밝혀내세요.</p>}
      <dl className="case-stats"><div><dt>총 조사 장소</dt><dd>{stats.locations}/{areas.length+1}</dd></div>
        <div><dt>발견한 단서</dt><dd>{stats.clues}개</dd></div><div><dt>해결한 퍼즐</dt><dd>{stats.puzzles}개</dd></div>
        <div><dt>사건 진행률</dt><dd>{stats.progress}%</dd></div></dl>
      <div className="case-summary-actions">
        <button className="back-action" onClick={()=>nav('town')}><ArrowLeft/> 마을 지도로</button>
        {solved?<button className="primary" onClick={()=>nav('notebook')}><BookOpen/> 단서 수첩</button>:
          <button className="primary" onClick={()=>nav('caseFinal')}><Brain/> 최종 추리 시작 <ChevronRight/></button>}
      </div>
    </section>
  </main>;
}
