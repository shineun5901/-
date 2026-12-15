import { chapter01 } from '../chapters/chapter01/caseData';
export function validateTimeline(order:string[]){return order.join('|')===chapter01.timeline.map(x=>x[0]).join('|')}
export function hasRequiredEvidence(ids:string[]){return chapter01.solutionRequirements.filter(x=>x.startsWith('E')).every(x=>ids.includes(x))}
