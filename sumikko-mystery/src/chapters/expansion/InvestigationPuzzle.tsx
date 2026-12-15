import { useState } from 'react';
import type { PointerEvent } from 'react';
import { Cog, RotateCcw } from 'lucide-react';
import type { Puzzle } from './areaData';

export function puzzleStart(p: Puzzle): number[] {
  if (p.kind === 'clock') return [12,0];
  if (p.kind === 'turn' || p.kind === 'signals') return p.labels.map(() => 0);
  return [];
}
export function puzzleCorrect(p: Puzzle, input: number[]) {
  if (p.kind === 'scale') return input.reduce((sum, index) => sum + p.weights[index], 0) === p.answer;
  if (p.kind === 'ledger') return input[0] === p.answer;
  return p.answer.length === input.length && p.answer.every((value,i)=>input[i]===value);
}

export function InvestigationPuzzle({ puzzle, saved, change, solve }: {
  puzzle:Puzzle; saved?:number[]; change:(input:number[])=>void; solve:()=>void;
}) {
  const [feedback,setFeedback] = useState('');
  const [hand,setHand] = useState(1);
  const input = saved ?? puzzleStart(puzzle);
  const edit = (value:number[]) => {setFeedback(''); change(value);};
  const setValue = (i:number, value:number) => edit(input.map((entry,index)=>index===i?value:entry));
  const submit = () => {
    if(puzzleCorrect(puzzle,input))solve();
    else setFeedback('아직 맞지 않아요. 단서를 확인한 뒤 다시 시도하세요.');
  };
  const adjustHand = (event:PointerEvent<HTMLButtonElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const radians = Math.atan2(event.clientX - bounds.x - bounds.width/2, bounds.y + bounds.height/2 - event.clientY);
    const mark = (Math.round(radians/(Math.PI * 2)*12)+12)%12;
    setValue(hand, hand===0 ? mark||12 : mark*5);
  };
  return <div className="investigation-puzzle" data-puzzle={puzzle.id}>
    <p>{puzzle.hint}</p>
    {puzzle.kind==='clock' && <div className="clock-workbench">
      <button className="clock-dial" type="button" aria-label="선택한 시계 바늘 움직이기"
        onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);adjustHand(e);}}
        onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))adjustHand(e);}}>
        {Array.from({length:12},(_,i)=><span key={i} style={{left:`${50+41*Math.sin(Math.PI*i/6)}%`,top:`${50-41*Math.cos(Math.PI*i/6)}%`}}>{i||12}</span>)}
        <i className="clock-hour" style={{transform:`rotate(${input[0]*30+input[1]/2}deg)`}}/>
        <i className="clock-minute" style={{transform:`rotate(${input[1]*6}deg)`}}/><b/>
      </button>
      <div className="clock-controls">
        <output aria-live="polite">{input[0]}:{String(input[1]).padStart(2,'0')}</output>
        {['시침','분침'].map((label,i)=><div key={label}>
          <button type="button" aria-pressed={hand===i} onClick={()=>setHand(i)}
            onPointerUp={event=>{if(event.pointerType==='touch')setHand(i);}}>{label} 선택</button>
          <input type="range" aria-label={label} min={i===0?1:0} max={i===0?12:59} value={input[i]}
            onChange={e=>setValue(i,Number(e.target.value))} />
        </div>)}
      </div>
    </div>}
    {puzzle.kind==='turn' && <div className={`puzzle-tiles ${puzzle.art}`}>
      {puzzle.labels.map((label,i)=><button key={label} type="button" data-choice={i}
        onClick={()=>setValue(i,(input[i]+1)%puzzle.steps)}>
        <span className="rotating-tile" style={{transform:`rotate(${(input[i]-(puzzle.art==='paper'?puzzle.answer[i]:0))*90}deg)`}}>
          {puzzle.art==='gears'?<><Cog/><b>↑</b></>:<svg viewBox="0 0 80 80" aria-hidden="true">
            <path d={i===0?'M1 56 Q38 70 79 34':i===1?'M1 34 Q39 5 79 56':'M1 56 Q40 70 77 19'} fill="none" stroke="#597d9a" strokeWidth="6"/>
            <path d="M40 7 L34 16 L46 16 Z" fill="#784f3b"/>
            <circle cx={23+12*i} cy={58-6*i} r="7" fill="#779078"/>
          </svg>}
        </span><b>{label}</b><small>{['위','오른쪽','아래','왼쪽'][(input[i]-(puzzle.art==='paper'?puzzle.answer[i]:0)+4)%4]}</small>
      </button>)}
    </div>}
    {puzzle.kind==='sequence' && <>
      <ol className={`puzzle-slots ${puzzle.style}`} aria-label="현재 순서">{puzzle.answer.map((_,i)=><li key={i}>{puzzle.labels[input[i]] ?? `${i+1}번째`}</li>)}</ol>
      <div className={`puzzle-choices ${puzzle.style}`}>
        {puzzle.labels.map((label,i)=><button type="button" key={label} data-choice={i} disabled={input.includes(i)||input.length===puzzle.answer.length} onClick={()=>edit([...input,i])}>{label}</button>)}
        <button aria-label="마지막 선택 취소" disabled={!input.length} onClick={()=>edit(input.slice(0,-1))}><RotateCcw/></button>
      </div>
    </>}
    {puzzle.kind==='signals' && <div className="puzzle-tiles">
      {puzzle.labels.map((_,i)=><button key={i} type="button" data-choice={i} onClick={()=>setValue(i,(input[i]+1)%3)}>
        <span className={`signal-lamp lamp-${input[i]}`}/><b>{i+1}번선 레버</b><small>{puzzle.labels[input[i]]}</small>
      </button>)}
    </div>}
    {puzzle.kind==='ledger' && <div className="puzzle-ledger" role="group" aria-label="대출 장부">
      {puzzle.entries.map(([reader,book],i)=><button type="button" key={reader} data-choice={i}
        aria-pressed={input[0]===i} onClick={()=>edit([i])}><span>{reader}</span><strong>{book}</strong></button>)}
    </div>}
    {puzzle.kind==='scale' && <>
      <div className="puzzle-scale" aria-label="저울">
        <span>자료 상자 · {puzzle.answer}kg</span><output aria-live="polite">현재 추 · {input.reduce((sum,i)=>sum+puzzle.weights[i],0)}kg</output>
      </div>
      <div className="puzzle-choices">{puzzle.labels.map((label,i)=><button type="button" key={label} data-choice={i} aria-pressed={input.includes(i)}
        onClick={()=>edit(input.includes(i)?input.filter(n=>n!==i):[...input,i])}>{label}</button>)}</div>
    </>}
    <div className="puzzle-submit">
      <button type="button" className="primary" onClick={submit}
        onPointerUp={event=>{if(puzzle.kind==='clock'&&event.pointerType==='touch')submit();}}>맞춰 보기</button>
      <button type="button" className="back-action" onClick={()=>edit(puzzleStart(puzzle))}>퍼즐 처음으로</button>
    </div>
    {feedback&&<p role="status">{feedback}</p>}
  </div>;
}
