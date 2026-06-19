import { countSymbols } from './dice'
import { FAVOURS, emptyAccumulator } from './favours'
import type { FavourAccumulator } from './favours'
import type { PlayerState, SymbolCounts } from './types'

/** Per-side breakdown of a round, rich enough to drive the resolution animation. */
export interface SideResult {
  counts: SymbolCounts
  /** Final damage this side dealt to the opponent (after blocks + reductions). */
  damageDealt: number
  /** Damage reflected back at this side by the opponent (Hel). */
  reflectedTaken: number
  /** Health this side regained. */
  healed: number
  /** Tokens this side pulled from the opponent (dice steal + favour). */
  tokensStolen: number
  /** Tokens this side lost to the opponent. */
  tokensLost: number
  /** Tokens this side added (gems + favour gains). */
  tokensGained: number
  /** Readable lines describing each favour fired. */
  favourLines: string[]
}

export interface RoundResult {
  sides: [SideResult, SideResult]
  healthAfter: [number, number]
  tokensAfter: [number, number]
  winner: number | null
}

function buildAccumulator(player: PlayerState, counts: SymbolCounts): {
  acc: FavourAccumulator
  lines: string[]
} {
  const acc = emptyAccumulator()
  const lines: string[] = []
  for (const fav of player.activated) {
    const def = FAVOURS[fav.id]
    def.apply(acc, fav.tier, {
      counts,
      health: player.health,
      maxHealth: player.maxHealth,
    })
    lines.push(`${def.name} (Lv ${fav.tier + 1}): ${def.effectText(fav.tier)}`)
  }
  return { acc, lines }
}

/**
 * Resolve one full round given both players' locked dice and activated favours.
 * Pure: does not mutate the input players. Resolution order is deterministic:
 *  1. tally symbols
 *  2. base combat (axe vs helmet, arrow vs shield) + unblockable favour damage
 *  3. apply defensive reductions
 *  4. reflect (Hel)
 *  5. healing
 *  6. tokens: dice steal + favour steal (from pre-resolution banks), then gains + gems
 */
export function resolveRound(players: [PlayerState, PlayerState]): RoundResult {
  const counts: [SymbolCounts, SymbolCounts] = [
    countSymbols(players[0].dice),
    countSymbols(players[1].dice),
  ]

  const built = [
    buildAccumulator(players[0], counts[0]),
    buildAccumulator(players[1], counts[1]),
  ]
  const acc: [FavourAccumulator, FavourAccumulator] = [built[0].acc, built[1].acc]

  // --- Combat ---
  // Outgoing damage before opponent's defensive reduction.
  const outgoing = [0, 0]
  for (const s of [0, 1] as const) {
    const o = s === 0 ? 1 : 0
    const melee = Math.max(0, counts[s].axe - counts[o].helmet)
    const ranged = Math.max(0, counts[s].arrow - counts[o].shield)
    outgoing[s] = melee + ranged + acc[s].bonusDamage
  }

  // Apply the defender's flat reduction.
  const dealt = [0, 0]
  for (const s of [0, 1] as const) {
    const o = s === 0 ? 1 : 0
    dealt[s] = Math.max(0, outgoing[s] - acc[o].damageReduction)
  }

  // Reflect: each side bounces a fraction of the damage it just took.
  const reflected = [0, 0]
  for (const s of [0, 1] as const) {
    const o = s === 0 ? 1 : 0
    // Damage taken by side s is dealt[o]; s reflects acc[s].reflectPct of it back at o.
    reflected[s] = Math.floor(dealt[o] * acc[s].reflectPct)
  }

  // --- Tokens ---
  // Dice steal hands + favour steal, both drawn from the opponent's pre-resolution bank.
  const desiredSteal = [
    counts[0].steal + acc[0].tokenSteal,
    counts[1].steal + acc[1].tokenSteal,
  ]
  const actualSteal = [
    Math.min(desiredSteal[0], players[1].tokens),
    Math.min(desiredSteal[1], players[0].tokens),
  ]
  const gems = [counts[0].tokens, counts[1].tokens]
  const tokenGains = [acc[0].tokenGain, acc[1].tokenGain]

  // --- Apply health changes (damage, then reflect, then heal) ---
  const healthAfter: [number, number] = [players[0].health, players[1].health]
  for (const s of [0, 1] as const) {
    const o = s === 0 ? 1 : 0
    let hp = players[s].health
    hp -= dealt[o] // damage opponent dealt to s
    hp -= reflected[o] // opponent reflected damage back at s
    const heal = acc[s].healFlat + acc[s].healPerToken * gems[s]
    hp += heal
    healthAfter[s] = Math.max(0, Math.min(players[s].maxHealth, hp))
  }

  // --- Apply token changes ---
  const tokensAfter: [number, number] = [players[0].tokens, players[1].tokens]
  for (const s of [0, 1] as const) {
    const o = s === 0 ? 1 : 0
    let tk = players[s].tokens
    tk += actualSteal[s] // we stole from opponent
    tk -= actualSteal[o] // opponent stole from us
    tk += gems[s] // dice gems
    tk += tokenGains[s] // favour gains
    tokensAfter[s] = Math.max(0, tk)
  }

  const sides: [SideResult, SideResult] = [0, 1].map((s) => {
    const o = s === 0 ? 1 : 0
    const heal = acc[s].healFlat + acc[s].healPerToken * gems[s]
    return {
      counts: counts[s],
      damageDealt: dealt[s] + reflected[s],
      reflectedTaken: reflected[o],
      healed: heal,
      tokensStolen: actualSteal[s],
      tokensLost: actualSteal[o],
      tokensGained: gems[s] + tokenGains[s],
      favourLines: built[s].lines,
    }
  }) as [SideResult, SideResult]

  let winner: number | null = null
  const dead0 = healthAfter[0] <= 0
  const dead1 = healthAfter[1] <= 0
  if (dead0 && dead1) {
    // Simultaneous death: higher remaining health wins; exact tie favours player two
    // (the attacker convention). Both at 0 -> player two wins.
    winner = healthAfter[0] > healthAfter[1] ? 0 : 1
  } else if (dead1) {
    winner = 0
  } else if (dead0) {
    winner = 1
  }

  return { sides, healthAfter, tokensAfter, winner }
}
