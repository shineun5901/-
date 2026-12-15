import { useState } from 'react';
import { Check, GripVertical, RotateCcw } from 'lucide-react';
import { chapter01 } from '../../chapters/chapter01/caseData';
import { validateTimeline } from '../../systems/deductionSystem';

export function TimelinePuzzle({onSolved}:{onSolved:()=>void}){
 const seed=[...chapter01.timeline].sort((a,b)=>a[1].localeCompare(b[1]));
 const [items,setItems]=useState(seed); const [message,setMessage]=useState('사건들을 실제 시간 순서로 정렬하세요.');
 const move=(i:number,d:number)=>{const n=i+d;if(n<0||n>=items.length)return;const next=[...items];[next[i],next[n]]=[next[n],next[i]];setItems(next)};
 const submit=()=>{if(validateTimeline(items.map(x=>x[0]))){setMessage('시간축이 복원되었습니다. E11 수리표를 획득했습니다.');onSolved();}else setMessage('모순이 남아 있습니다. 모든 벽시계 시각에서 13분을 빼세요.');};
 return <section className="puzzle-card"><div className="puzzle-head"><div><span className="eyebrow">TIME DEDUCTION · P-01</span><h2>13분의 틈</h2></div><button className="icon-button" onClick={()=>setItems(seed)} aria-label="초기화"><RotateCcw/></button></div><p>{message}</p><div className="timeline-sort">{items.map((item,i)=><div className="timeline-row" key={item[0]}><GripVertical/><strong>{item[0]}</strong><span>{item[1]}</span><div><button onClick={()=>move(i,-1)} aria-label="위로">↑</button><button onClick={()=>move(i,1)} aria-label="아래로">↓</button></div></div>)}</div><button className="primary" onClick={submit}><Check/> 시간표 제출</button></section>
}
export function LogicGridPuzzle(){return <PuzzleShell title="논리 격자" copy="인물·장소·시각의 가능한 조합을 하나씩 제거합니다."/>}
export function CipherPuzzle(){return <PuzzleShell title="문자 암호" copy="기호의 반복 규칙을 찾아 편지를 해독합니다."/>}
export function SpatialPuzzle(){return <PuzzleShell title="공간 퍼즐" copy="회전된 방 구조와 보이지 않는 통로를 복원합니다."/>}
export function TestimonyPuzzle(){return <PuzzleShell title="진술 추리" copy="증언의 전제와 관찰 사실을 분리합니다."/>}
export function EvidenceCombinationPuzzle(){return <PuzzleShell title="증거 조합" copy="두 물증을 결합해 새로운 분석 결과를 도출합니다."/>}
export function CompositeDeductionPuzzle(){return <PuzzleShell title="복합 최종 추리" copy="시간·수법·인물·동기를 하나의 설명으로 연결합니다."/>}
function PuzzleShell({title,copy}:{title:string;copy:string}){return <section className="puzzle-card locked-puzzle"><span className="eyebrow">COMMON PUZZLE ENGINE</span><h3>{title}</h3><p>{copy}</p><span className="status-pill">다음 챕터에서 사용</span></section>}
