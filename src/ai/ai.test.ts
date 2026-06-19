import { describe, expect, it } from 'vitest'
import { chooseFavours, chooseKeeps } from './ai'
import { createPlayer } from '../engine/game'
import type { Die, PlayerState, Symbol } from '../engine/types'

const FACE_FOR: Record<Symbol, number> = {
  axe: 0,
  arrow: 1,
  helmet: 2,
  shield: 3,
  steal: 5,
}
const dice = (s: Symbol[]): Die[] => s.map((x) => ({ faceIndex: FACE_FOR[x], kept: false }))

function p(symbols: Symbol[], over: Partial<PlayerState> = {}): PlayerState {
  const pl = createPlayer('AI', true, over.loadout ?? [])
  pl.dice = dice(symbols)
  Object.assign(pl, over)
  if (over.loadout) pl.loadout = over.loadout
  return pl
}

describe('chooseKeeps', () => {
  it('medium keeps attack dice', () => {
    const me = p(['axe', 'arrow', 'helmet', 'steal', 'axe', 'arrow'])
    const opp = p([])
    const keeps = chooseKeeps('medium', me, opp, 2)
    // axes and arrows (indices 0,1,4,5) should be kept
    expect(keeps[0]).toBe(true)
    expect(keeps[1]).toBe(true)
    expect(keeps[4]).toBe(true)
    expect(keeps[5]).toBe(true)
  })

  it('keeps blockers when health is low', () => {
    const me = p(['helmet', 'shield'], { health: 4 })
    const opp = p([])
    const keeps = chooseKeeps('hard', me, opp, 2)
    expect(keeps[0]).toBe(true)
    expect(keeps[1]).toBe(true)
  })
})

describe('chooseFavours', () => {
  it('hard AI fires a lethal damage favour', () => {
    const me = p(['axe', 'axe', 'axe'], { tokens: 12, loadout: ['thor'] })
    const opp = p([], { health: 3 })
    const chosen = chooseFavours('hard', me, opp)
    expect(chosen.some((c) => c.id === 'thor')).toBe(true)
  })

  it('does not fire when broke', () => {
    const me = p(['axe'], { tokens: 0, loadout: ['thor', 'idun'] })
    const opp = p([], { health: 10 })
    expect(chooseFavours('hard', me, opp)).toEqual([])
  })

  it('hard AI heals when critically low', () => {
    const me = p(['axe'], { tokens: 12, health: 3, loadout: ['idun'] })
    const opp = p([], { health: 15 })
    const chosen = chooseFavours('hard', me, opp)
    expect(chosen.some((c) => c.id === 'idun')).toBe(true)
  })
})
