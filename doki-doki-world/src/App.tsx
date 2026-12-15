import { useCallback, useEffect, useRef, useState } from 'react'
import {
  BOARD, CHARACTERS, GameState, CharacterId, addLog, buyProperty, chooseAIAction, createGame,
  finishGame, formatCoins, getAssets, moveOne, nextPlayer, resolveLanding, travelTo, upgradeProperty,
} from './game'
import { Lobby } from './components/Lobby'
import { CharacterSelect } from './components/CharacterSelect'
import { ModeSelect, ModeChoice } from './components/ModeSelect'
import { GameBoard, GameNotice } from './components/GameBoard'
import { ResultScreen } from './components/ResultScreen'

type Screen = 'lobby' | 'character' | 'mode' | 'game' | 'result'
interface MetaState { coins: number; selected: CharacterId; badges: string[]; games: number; wins: number }
const META_KEY = 'doki-doki-world-meta-v1'
const GAME_KEY = 'doki-doki-world-game-v1'
const defaultMeta: MetaState = { coins: 12500, selected: 'rabbit', badges: [], games: 0, wins: 0 }
const delay = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms))

function loadMeta(): MetaState {
  try { return { ...defaultMeta, ...JSON.parse(localStorage.getItem(META_KEY) ?? '') } } catch { return defaultMeta }
}

function loadGame(): GameState | null {
  try {
    const value = JSON.parse(localStorage.getItem(GAME_KEY) ?? 'null') as GameState | null
    return value?.players?.length && value.phase !== 'ended' ? { ...value, phase: value.players[value.currentPlayer]?.isAI ? 'ai' : 'ready' } : null
  } catch { return null }
}

export default function App() {
  const [meta, setMeta] = useState(loadMeta)
  const [screen, setScreen] = useState<Screen>('lobby')
  const [game, setGame] = useState<GameState | null>(null)
  const [resumeGame, setResumeGame] = useState<GameState | null>(loadGame)
  const [notice, setNotice] = useState<GameNotice | null>(null)
  const [rabbitBoost, setRabbitBoost] = useState(false)
  const [sound, setSound] = useState(true)
  const aiLock = useRef(false)
  const rewardedGame = useRef(false)

  useEffect(() => { localStorage.setItem(META_KEY, JSON.stringify(meta)) }, [meta])
  useEffect(() => {
    if (game && game.phase !== 'ended') localStorage.setItem(GAME_KEY, JSON.stringify(game))
  }, [game])

  const beginGame = (choice: ModeChoice) => {
    const newGame = createGame(meta.selected, choice.players, choice.ai)
    rewardedGame.current = false
    setGame(newGame)
    setResumeGame(newGame)
    setScreen('game')
  }

  const completeTurn = useCallback((state: GameState, isDouble: boolean) => {
    const active = state.players.filter((player) => !player.bankrupt)
    const ended = active.length <= 1 || state.turn >= state.maxTurns
    const next = ended ? finishGame(state) : nextPlayer(state, isDouble && !state.players[state.currentPlayer].bankrupt)
    setNotice(null)
    setRabbitBoost(false)
    setGame(next)
    if (next.phase === 'ended') {
      localStorage.removeItem(GAME_KEY)
      setResumeGame(null)
      setScreen('result')
    }
  }, [])

  const performTurn = useCallback(async (source: GameState, boost = false) => {
    if (!['ready', 'ai'].includes(source.phase)) return
    const playerId = source.currentPlayer
    const die1 = 1 + Math.floor(Math.random() * 6)
    const die2 = 1 + Math.floor(Math.random() * 6)
    const player = source.players[playerId]
    const canBoost = boost && player.character === 'rabbit' && !player.abilityUsed
    const steps = die1 + die2 + (canBoost ? 1 : 0)
    let next: GameState = {
      ...source, dice: [die1, die2], lastRollWasDouble: die1 === die2, phase: 'rolling',
      players: source.players.map((item) => item.id === playerId && canBoost ? { ...item, abilityUsed: true } : item),
      logs: addLog(source.logs, `${player.name}의 주사위는 ${die1} + ${die2}${canBoost ? ' + 토끼 파워 1' : ''}!`),
    }
    setGame(next)
    await delay(700)
    next = { ...next, phase: 'moving' }
    for (let index = 0; index < steps; index++) {
      next = moveOne(next, playerId)
      setGame(next)
      await delay(180)
    }
    const landing = resolveLanding(next, playerId)
    next = { ...landing.state, phase: 'decision' }
    if (player.isAI) {
      setGame(next)
      setNotice({ kind: 'event', title: BOARD[next.players[playerId].position].name, message: landing.message, icon: landing.eventIcon ?? '🤖', ai: true })
      await delay(850)
      next = chooseAIAction(next, playerId, landing.decision)
      setGame(next)
      setNotice(null)
      await delay(450)
      completeTurn(next, die1 === die2)
      return
    }
    setGame(next)
    setNotice({ kind: landing.decision, title: BOARD[next.players[playerId].position].name, message: landing.message, icon: landing.eventIcon })
  }, [completeTurn])

  useEffect(() => {
    if (!game || game.phase !== 'ai' || aiLock.current || screen !== 'game') return
    aiLock.current = true
    const timer = window.setTimeout(() => {
      aiLock.current = false
      void performTurn(game)
    }, 700)
    return () => {
      window.clearTimeout(timer)
      aiLock.current = false
    }
  }, [game, performTurn, screen])

  useEffect(() => {
    if (!game || game.phase !== 'ended' || rewardedGame.current) return
    rewardedGame.current = true
    const won = game.winnerId === 0
    setMeta((value) => ({ ...value, coins: value.coins + (won ? 3000 : 800), games: value.games + 1, wins: value.wins + (won ? 1 : 0) }))
  }, [game])

  const handleDecision = (action: 'buy' | 'upgrade' | 'skip' | 'travel', tileId?: number) => {
    if (!game) return
    const playerId = game.currentPlayer
    let next = game
    if (action === 'buy') next = buyProperty(game, playerId, game.players[playerId].position)
    if (action === 'upgrade') next = upgradeProperty(game, playerId, game.players[playerId].position)
    if (action === 'travel' && tileId !== undefined) {
      next = travelTo(game, playerId, tileId)
      const landing = resolveLanding(next, playerId)
      next = { ...landing.state, phase: 'decision' }
      if (landing.decision === 'buy' || landing.decision === 'upgrade') {
        setGame(next)
        setNotice({ kind: landing.decision, title: BOARD[next.players[playerId].position].name, message: landing.message, icon: landing.eventIcon })
        return
      }
    }
    completeTurn(next, game.lastRollWasDouble)
  }

  const quitGame = () => {
    if (game && game.phase !== 'ended') setResumeGame({ ...game, phase: game.players[game.currentPlayer].isAI ? 'ai' : 'ready' })
    setNotice(null)
    setScreen('lobby')
  }

  if (screen === 'character') return <CharacterSelect selected={meta.selected} onSelect={(selected) => setMeta({ ...meta, selected })} onBack={() => setScreen('lobby')} onNext={() => setScreen('mode')} />
  if (screen === 'mode') return <ModeSelect onBack={() => setScreen('character')} onStart={beginGame} />
  if ((screen === 'game' || screen === 'result') && game) {
    if (screen === 'result' || game.phase === 'ended') return <ResultScreen game={game} reward={game.winnerId === 0 ? 3000 : 800} onReplay={() => beginGame({ players: game.players.length, ai: game.players.filter((player) => player.isAI).length })} onHome={() => { setGame(null); setScreen('lobby') }} />
    return <GameBoard game={game} notice={notice} rabbitBoost={rabbitBoost} onRabbitBoost={() => setRabbitBoost((value) => !value)} onRoll={() => performTurn(game, rabbitBoost)} onDecision={handleDecision} onQuit={quitGame} />
  }
  return <Lobby meta={meta} character={meta.selected} resume={Boolean(resumeGame)} sound={sound} onSound={setSound} onStart={() => setScreen('character')} onResume={() => { if (resumeGame) { setGame(resumeGame); setScreen('game') } }} onCharacter={() => setScreen('character')} onSpend={(cost, badge) => setMeta((value) => value.coins >= cost && !value.badges.includes(badge) ? { ...value, coins: value.coins - cost, badges: [...value.badges, badge] } : value)} />
}
