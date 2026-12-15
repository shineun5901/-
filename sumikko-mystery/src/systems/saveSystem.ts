import type { SaveData } from '../types/game';
const KEY='silent-corner-save-v2', BACKUP='silent-corner-save-backup';
export const freshSave=():SaveData=>({version:2,currentChapter:'chapter01',screen:'menu',location:'village',evidence:[],inspectionCounts:{},unlockedDialogue:[],solvedPuzzles:[],hintsUsed:{},board:[],caseSolved:false,endingSeen:false,score:100,towerConnections:{},towerCleared:false,completedAreas:[],puzzleInputs:{},caseResolved:false});
function migrate(raw:unknown):SaveData|null{ if(!raw||typeof raw!=='object')return null; const d=raw as Partial<SaveData>; if(d.version===2)return {...freshSave(),...d}; return null; }
export function loadSave():SaveData{ try{const saved=migrate(JSON.parse(localStorage.getItem(KEY)||'null'));if(saved)return saved;}catch{} try{const backup=migrate(JSON.parse(localStorage.getItem(BACKUP)||'null'));if(backup)return backup;}catch{} return freshSave(); }
export function saveGame(data:SaveData){ try{const current=localStorage.getItem(KEY);if(current)localStorage.setItem(BACKUP,current);localStorage.setItem(KEY,JSON.stringify(data));}catch{} }
export function hasSave(){return !!localStorage.getItem(KEY)}
export function clearSave(){localStorage.removeItem(KEY);localStorage.removeItem(BACKUP)}
