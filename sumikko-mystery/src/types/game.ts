export type Screen = 'menu' | 'town' | 'investigation' | 'dialogue' | 'notebook' | 'puzzle' | 'final' | 'ending' | 'towerDeduction' | 'towerClear' | 'caseBoard' | 'caseSummary' | 'caseFinal' | 'caseResolved';
export type RelationType = '시간적 연관' | '인과관계' | '진술의 모순' | '동일 인물 관련' | '장소 관련' | '가설';
export interface Evidence { id:string; name:string; short:string; description:string; location:string; foundAt:string; characters:string[]; caseId:string; analysis:string; hotspot?:{x:number;y:number;w:number;h:number}; requiredInspections:number; }
export interface Character { id:string; name:string; role:string; color:string; statement:string; unlocked:string; contradictionEvidence:string; cropPosition:string; }
export interface Link { from:string; to:string; type:RelationType; }
export interface SaveData { version:2; currentChapter:string; screen:Screen; location:string; evidence:string[]; inspectionCounts:Record<string,number>; unlockedDialogue:string[]; solvedPuzzles:string[]; hintsUsed:Record<string,number>; board:Link[]; caseSolved:boolean; endingSeen:boolean; score:number; towerConnections:Record<string,{from:string;to:string}>; towerCleared:boolean; completedAreas:string[]; puzzleInputs:Record<string,number[]>; caseResolved:boolean; }
export interface FinalAnswer { responsible:string; time:string; method:string; evidence:string; contradiction:string; explanation:string; }
