// Three AI difficulty levels sharing one decision interface.
//   - chooseKeeps:   which dice to lock before a reroll
//   - chooseFavours: which god favours to fire this round
// All functions are pure given an rng, so they are easy to test and deterministic.

import { countSymbols, faceOf } from '../engine/dice'
import { FAVOURS } from '../engine/favours'
import type {
  ActivatedFavour,
  Difficulty,
  Die,
  FavourId,
  PlayerState,
} from '../engine/types'

type Rng = () => number

const TOKEN_VALUE = 0.7 // a banked token is worth a bit less than a point of damage/health

interface KeepCtx {
  me: PlayerState
  opp: PlayerState
  rollsLeft: number
}

// ---------------------------------------------------------------------------
// Keep decisions
// ---------------------------------------------------------------------------

/** Heuristic worth of holding a single die, given board state. */
function dieValue(die: Die, ctx: KeepCtx): number {
  const f = faceOf(die)
  const lowHealth = ctx.me.health <= ctx.me.maxHealth / 2.5
  let v = 0
  switch (f.symbol) {
    case 'axe':
    case 'arrow':
      v = 3
      break
    case 'helmet':
    case 'shield':
      v = lowHealth ? 3.5 : 1.8
      break
    case 'steal':
      v = ctx.opp.tokens > 0 ? 3 : 0.5
      break
  }
  if (f.token) v += 1.5
  return v
}

export function chooseKeeps(
  difficulty: Difficulty,
  me: PlayerState,
  opp: PlayerState,
  rollsLeft: number,
  rng: Rng = Math.random,
): boolean[] {
  const ctx: KeepCtx = { me, opp, rollsLeft }

  if (difficulty === 'easy') {
    // Barely strategic: hold good-looking dice only about 45% of the time.
    return me.dice.map((d) => {
      const good = dieValue(d, ctx) >= 3
      return good && rng() < 0.45
    })
  }

  const threshold = difficulty === 'hard' ? 2.6 : 2.4
  return me.dice.map((d) => dieValue(d, ctx) >= threshold)
}

// ---------------------------------------------------------------------------
// Favour decisions
// ---------------------------------------------------------------------------

interface FavourEval {
  activation: ActivatedFavour
  cost: number
  /** Estimated worth in "points" (damage + health saved + token value). */
  score: number
  /** True if firing this brings the opponent to 0. */
  lethal: boolean
}

function baseOutgoing(meCounts: ReturnType<typeof countSymbols>, oppCounts: ReturnType<typeof countSymbols>) {
  const melee = Math.max(0, meCounts.axe - oppCounts.helmet)
  const ranged = Math.max(0, meCounts.arrow - oppCounts.shield)
  return melee + ranged
}

/** Score a single favour at a single tier. */
function scoreFavour(
  id: FavourId,
  tier: number,
  me: PlayerState,
  opp: PlayerState,
): FavourEval | null {
  const def = FAVOURS[id]
  const cost = def.costs[tier]
  if (cost > me.tokens) return null

  const meC = countSymbols(me.dice)
  const oppC = countSymbols(opp.dice)
  const myDamage = baseOutgoing(meC, oppC)
  const oppDamageToMe = baseOutgoing(oppC, meC)
  const missingHealth = me.maxHealth - me.health

  let score = 0
  let lethal = false

  switch (id) {
    case 'thor': {
      const extra = (tier + 1) * meC.axe
      score = extra
      lethal = myDamage + extra >= opp.health
      break
    }
    case 'skadi': {
      const extra = (tier + 1) * meC.arrow
      score = extra
      lethal = myDamage + extra >= opp.health
      break
    }
    case 'tyr': {
      const extra = me.health <= me.maxHealth / 2 ? [3, 6, 9][tier] : 0
      score = extra
      lethal = extra > 0 && myDamage + extra >= opp.health
      break
    }
    case 'idun': {
      score = Math.min([4, 8, 12][tier], missingHealth)
      // Healing is precious when low and incoming damage threatens us.
      if (me.health <= me.maxHealth / 3) score *= 1.6
      break
    }
    case 'baldr': {
      score = Math.min([4, 8, 12][tier], oppDamageToMe)
      if (oppDamageToMe >= me.health) score *= 2 // it would save us from death
      break
    }
    case 'hel': {
      score = Math.floor(oppDamageToMe * [0.5, 0.75, 1][tier])
      lethal = score >= opp.health
      break
    }
    case 'thrym': {
      score = Math.min([2, 4, 6][tier], opp.tokens) * TOKEN_VALUE
      break
    }
    case 'freyja': {
      score = [2, 4, 6][tier] * TOKEN_VALUE
      break
    }
    case 'mimir': {
      score = (tier + 1) * meC.steal * TOKEN_VALUE
      break
    }
    case 'freyr': {
      score = Math.min((tier + 1) * meC.tokens, missingHealth)
      break
    }
  }

  return { activation: { id, tier }, cost, score, lethal }
}

/** Best affordable tier for a favour, or null if none worth firing. */
function bestTier(id: FavourId, me: PlayerState, opp: PlayerState): FavourEval | null {
  let best: FavourEval | null = null
  for (let tier = 0; tier < 3; tier++) {
    const ev = scoreFavour(id, tier, me, opp)
    if (!ev) continue
    if (ev.score <= 0 && !ev.lethal) continue
    if (!best) {
      best = ev
    } else if (ev.lethal && !best.lethal) {
      best = ev // prefer lethal
    } else if (ev.lethal === best.lethal && ev.score / ev.cost >= best.score / best.cost) {
      best = ev // better value per token
    }
  }
  return best
}

export function chooseFavours(
  difficulty: Difficulty,
  me: PlayerState,
  opp: PlayerState,
  rng: Rng = Math.random,
): ActivatedFavour[] {
  if (me.tokens <= 0 || me.loadout.length === 0) return []

  if (difficulty === 'easy') {
    // Occasionally fire one random affordable favour at level 1.
    if (rng() > 0.4) return []
    const affordable = me.loadout.filter((id) => FAVOURS[id].costs[0] <= me.tokens)
    if (affordable.length === 0) return []
    const pick = affordable[Math.floor(rng() * affordable.length)]
    return [{ id: pick, tier: 0 }]
  }

  // Medium and hard: evaluate each favour, then greedily activate by priority.
  const candidates = me.loadout
    .map((id) => bestTier(id, me, opp))
    .filter((c): c is FavourEval => c !== null)

  // Sort: lethal first, then by value-per-token.
  candidates.sort((a, b) => {
    if (a.lethal !== b.lethal) return a.lethal ? -1 : 1
    return b.score / b.cost - a.score / a.cost
  })

  // Hard AI banks tokens unless a play is clearly worth it; medium spends freely.
  const minValuePerToken = difficulty === 'hard' ? 0.9 : 0.45

  const chosen: ActivatedFavour[] = []
  let budget = me.tokens
  for (const c of candidates) {
    if (c.cost > budget) continue
    const worthIt = c.lethal || c.score / c.cost >= minValuePerToken
    if (!worthIt) continue
    chosen.push(c.activation)
    budget -= c.cost
    if (c.lethal) break // sealing the win; no need to spend more
  }
  return chosen
}
