import { describe, expect, it } from 'vitest'
import { BOARD, buyProperty, canUpgrade, createGame, getToll, moveOne, nextPlayer, resolveLanding, travelTo, upgradeProperty } from './game'

describe('DOKI DOKI WORLD game rules', () => {
  it('has exactly 28 connected board tiles and six regions', () => {
    expect(BOARD).toHaveLength(28)
    expect(new Set(BOARD.filter((tile) => tile.region).map((tile) => tile.region)).size).toBe(6)
    expect(BOARD.every((tile) => Boolean(tile.name))).toBe(true)
  })

  it('pays 2,000 coins when passing start', () => {
    const game = createGame('rabbit', 2, 1)
    game.players[0].position = 27
    const moved = moveOne(game, 0)
    expect(moved.players[0].position).toBe(0)
    expect(moved.players[0].coins).toBe(22000)
  })

  it('buys property once and raises toll by building level', () => {
    let game = createGame('cat', 2, 1)
    const tile = BOARD.find((item) => item.type === 'property')!
    game.players[0].position = tile.id
    game = buyProperty(game, 0, tile.id)
    expect(game.players[0].properties).toContain(tile.id)
    expect(game.properties[tile.id].ownerId).toBe(0)
    expect(canUpgrade(game, tile.id, 0)).toBe(true)
    const upgraded = upgradeProperty(game, 0, tile.id)
    expect(upgraded.properties[tile.id].level).toBe(1)
    expect(getToll(tile, 1)).toBeGreaterThan(getToll(tile, 0))
  })

  it('requires a complete region before landmark upgrade', () => {
    let game = createGame('bear', 2, 1)
    const regionTiles = BOARD.filter((tile) => tile.region === '핑크시티')
    for (const tile of regionTiles) game = buyProperty(game, 0, tile.id)
    const target = regionTiles[0]
    game.properties[target.id].level = 3
    game.players[0].coins = 99999
    expect(canUpgrade(game, target.id, 0)).toBe(true)
    delete game.properties[regionTiles[1].id]
    expect(canUpgrade(game, target.id, 0)).toBe(false)
  })

  it('applies cat toll discount and bankruptcy cleanup', () => {
    let game = createGame('cat', 2, 1)
    const tile = BOARD.find((item) => item.type === 'property')!
    game = buyProperty(game, 1, tile.id)
    game.players[0].position = tile.id
    const before = game.players[0].coins
    const landed = resolveLanding(game, 0, () => 0)
    expect(landed.state.players[0].coins).toBe(before - Math.round(getToll(tile, 0) * .8))
    game = landed.state
    game.players[0].coins = 1
    const bankrupt = resolveLanding(game, 0, () => 0).state
    expect(bankrupt.players[0].bankrupt).toBe(true)
    expect(bankrupt.players[0].coins).toBe(0)
  })

  it('moves world travel to the selected property', () => {
    const game = createGame('dog', 2, 1)
    const target = BOARD.filter((tile) => tile.type === 'property').at(-1)!
    const traveled = travelTo(game, 0, target.id)
    expect(traveled.players[0].position).toBe(target.id)
  })

  it('keeps the current player after doubles and otherwise advances', () => {
    const game = createGame('fox', 3, 2)
    expect(nextPlayer(game, true).currentPlayer).toBe(0)
    expect(nextPlayer(game, false).currentPlayer).toBe(1)
  })

  it('applies bear, dog and chick character abilities', () => {
    const bear = createGame('bear', 2, 1)
    expect(bear.players[0].coins).toBe(22000)

    const dog = createGame('dog', 2, 1)
    dog.players[0].position = 4
    const lucky = resolveLanding(dog, 0, () => 0).state
    expect(lucky.players[0].coins).toBe(22160)

    const chick = createGame('chick', 2, 1)
    chick.players[0].position = 8
    const escaped = resolveLanding(chick, 0).state
    expect(escaped.players[0].skipTurns).toBe(0)
    expect(escaped.players[0].jailEscapeUsed).toBe(true)
    const jailed = resolveLanding(escaped, 0).state
    expect(jailed.players[0].skipTurns).toBe(2)
  })
})
