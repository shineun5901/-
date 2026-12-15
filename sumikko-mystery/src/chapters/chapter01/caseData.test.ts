import { describe,expect,it } from 'vitest';
import { checkFinalAnswer,chapter01,evidence } from './caseData';
import { hasRequiredEvidence,validateTimeline } from '../../systems/deductionSystem';
describe('Chapter 01 logic',()=>{
 it('defines at least twelve unique evidence items',()=>expect(new Set(evidence.map(e=>e.id)).size).toBeGreaterThanOrEqual(12));
 it('accepts only the complete canonical deduction',()=>expect(checkFinalAnswer({...chapter01.truth}).correct).toBe(true));
 it('rejects a culprit-only guess',()=>expect(checkFinalAnswer({responsible:'tori',time:'20:22',method:'window',evidence:'E04',contradiction:'S01',explanation:''}).correct).toBe(false));
 it('rejects a plausible blackout hypothesis',()=>expect(checkFinalAnswer({...chapter01.truth,time:'20:22'}).correct).toBe(false));
 it('validates exact chronology and rejects swapped events',()=>{const times=chapter01.timeline.map(x=>x[0]);expect(validateTimeline(times)).toBe(true);expect(validateTimeline([times[1],times[0],...times.slice(2)])).toBe(false)});
 it('requires all independently supporting evidence',()=>{expect(hasRequiredEvidence(['E01','E02','E05','E08','E11'])).toBe(true);expect(hasRequiredEvidence(['E01','E05'])).toBe(false)});
});
