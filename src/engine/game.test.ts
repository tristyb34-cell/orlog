import { describe, expect, it } from 'vitest'
import { DIE_FACES, countSymbols } from './dice'
import { resolveRound } from './resolve'
import { createPlayer } from './game'
import type { ActivatedFavour, Die, PlayerState, Symbol } from './types'

// Map a symbol to a die face index. Arrows/shields are the token-bearing faces.
const FACE_FOR: Record<Symbol, number> = {
  axe: 0, // no token
  arrow: 1, // token
  helmet: 2, // no token
  shield: 3, // token
  steal: 5, // no token
}

function dice(symbols: Symbol[]): Die[] {
  return symbols.map((s) => ({ faceIndex: FACE_FOR[s], kept: true }))
}

function player(
  symbols: Symbol[],
  opts: Partial<PlayerState> & { activated?: ActivatedFavour[] } = {},
): PlayerState {
  const p = createPlayer(opts.name ?? 'P', opts.isAI ?? false, opts.loadout ?? [])
  p.dice = dice(symbols)
  if (opts.health !== undefined) p.health = opts.health
  if (opts.tokens !== undefined) p.tokens = opts.tokens
  if (opts.activated) p.activated = opts.activated
  return p
}

describe('die faces', () => {
  it('has six faces with two gem faces (arrow, shield)', () => {
    expect(DIE_FACES).toHaveLength(6)
    expect(DIE_FACES.filter((f) => f.token)).toHaveLength(2)
  })
})

describe('countSymbols', () => {
  it('tallies symbols and gems', () => {
    const c = countSymbols(dice(['axe', 'arrow', 'arrow', 'shield', 'steal', 'helmet']))
    expect(c.axe).toBe(1)
    expect(c.arrow).toBe(2)
    expect(c.shield).toBe(1)
    expect(c.steal).toBe(1)
    expect(c.helmet).toBe(1)
    // arrow x2 + shield x1 all carry tokens
    expect(c.tokens).toBe(3)
  })
})

describe('combat resolution', () => {
  it('melee: axes minus helmets deal damage', () => {
    const a = player(['axe', 'axe', 'axe'])
    const b = player(['helmet'])
    const r = resolveRound([a, b])
    expect(r.healthAfter[1]).toBe(15 - 2) // 3 axes - 1 helmet = 2
    expect(r.healthAfter[0]).toBe(15) // b dealt nothing
  })

  it('ranged: arrows minus shields deal damage', () => {
    const a = player(['arrow', 'arrow', 'arrow'])
    const b = player(['shield', 'shield'])
    const r = resolveRound([a, b])
    expect(r.healthAfter[1]).toBe(15 - 1)
  })

  it('full block takes no damage', () => {
    const a = player(['axe', 'axe'])
    const b = player(['helmet', 'helmet', 'helmet'])
    const r = resolveRound([a, b])
    expect(r.healthAfter[1]).toBe(15)
  })

  it('both players deal damage simultaneously', () => {
    const a = player(['axe', 'axe'])
    const b = player(['arrow', 'arrow'])
    const r = resolveRound([a, b])
    expect(r.healthAfter[0]).toBe(13)
    expect(r.healthAfter[1]).toBe(13)
  })
})

describe('tokens', () => {
  it('gems from dice are banked', () => {
    const a = player(['arrow', 'shield']) // 2 gem faces
    const b = player(['helmet'])
    const r = resolveRound([a, b])
    expect(r.tokensAfter[0]).toBe(2)
  })

  it('steal hands take tokens, capped by opponent bank', () => {
    const a = player(['steal', 'steal', 'steal'], { tokens: 0 })
    const b = player(['helmet'], { tokens: 2 })
    const r = resolveRound([a, b])
    expect(r.tokensAfter[0]).toBe(2) // only 2 available to steal
    expect(r.tokensAfter[1]).toBe(0)
  })
})

describe('favours', () => {
  it("Thor's Strike adds unblockable damage per axe", () => {
    const a = player(['axe', 'axe'], {
      tokens: 4,
      activated: [{ id: 'thor', tier: 0 }], // +1 dmg per axe
    })
    const b = player(['helmet', 'helmet']) // fully blocks the 2 base axes
    const r = resolveRound([a, b])
    // base melee blocked, but Thor adds 1*2 = 2 unblockable
    expect(r.healthAfter[1]).toBe(13)
  })

  it("Idun's Rejuvenation heals", () => {
    const a = player(['axe'], { health: 5, activated: [{ id: 'idun', tier: 0 }] })
    const b = player(['helmet'])
    const r = resolveRound([a, b])
    expect(r.healthAfter[0]).toBe(5 + 4)
  })

  it("Baldr's Aegis prevents incoming damage", () => {
    const a = player(['axe', 'axe', 'axe', 'axe', 'axe', 'axe']) // 6 axes
    const b = player(['shield'], { activated: [{ id: 'baldr', tier: 0 }] }) // prevent 4
    const r = resolveRound([a, b])
    expect(r.healthAfter[1]).toBe(15 - (6 - 4))
  })

  it("Hel's Grip reflects damage taken", () => {
    const a = player(['axe', 'axe', 'axe', 'axe']) // 4 dmg
    const b = player([], { activated: [{ id: 'hel', tier: 0 }] }) // reflect 50%
    const r = resolveRound([a, b])
    expect(r.healthAfter[1]).toBe(15 - 4)
    expect(r.healthAfter[0]).toBe(15 - 2) // 50% of 4 reflected
  })

  it("Thrym's Frost steals tokens via favour", () => {
    const a = player([], { tokens: 8, activated: [{ id: 'thrym', tier: 0 }] }) // steal 2
    const b = player([], { tokens: 5 })
    const r = resolveRound([a, b])
    expect(r.tokensAfter[0]).toBe(8 + 2)
    expect(r.tokensAfter[1]).toBe(5 - 2)
  })

  it("Mimir's Wisdom converts steal hands to tokens", () => {
    const a = player(['steal', 'steal'], {
      tokens: 2,
      activated: [{ id: 'mimir', tier: 0 }],
    })
    const b = player([], { tokens: 0 })
    const r = resolveRound([a, b])
    // 0 stolen (opp empty) + Mimir gain 1*2 steals = 2
    expect(r.tokensAfter[0]).toBe(2 + 2)
  })
})

describe('win condition', () => {
  it('declares a winner when a player hits zero', () => {
    const a = player(['axe', 'axe', 'axe', 'axe', 'axe', 'axe'])
    const b = player([], { health: 3 })
    const r = resolveRound([a, b])
    expect(r.healthAfter[1]).toBe(0)
    expect(r.winner).toBe(0)
  })

  it('no winner while both alive', () => {
    const a = player(['axe'])
    const b = player(['arrow'])
    const r = resolveRound([a, b])
    expect(r.winner).toBeNull()
  })
})
