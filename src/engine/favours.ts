import type { FavourId, SymbolCounts } from './types'

/** Accumulator a favour writes into during resolution (one per side). */
export interface FavourAccumulator {
  /** Unblockable bonus damage dealt to the opponent. */
  bonusDamage: number
  /** Flat incoming-damage reduction for this side. */
  damageReduction: number
  /** Flat health gained. */
  healFlat: number
  /** Health gained per favour token gathered from dice this round. */
  healPerToken: number
  /** Fraction (0..1) of damage taken that is reflected back at the attacker. */
  reflectPct: number
  /** Tokens added to this side's bank (favour-driven, on top of dice gems). */
  tokenGain: number
  /** Tokens pulled from the opponent's bank via a favour. */
  tokenSteal: number
}

export function emptyAccumulator(): FavourAccumulator {
  return {
    bonusDamage: 0,
    damageReduction: 0,
    healFlat: 0,
    healPerToken: 0,
    reflectPct: 0,
    tokenGain: 0,
    tokenSteal: 0,
  }
}

export interface FavourContext {
  counts: SymbolCounts
  health: number
  maxHealth: number
}

export interface FavourDef {
  id: FavourId
  god: string
  name: string
  /** One-line flavour. */
  blurb: string
  /** Token cost at level 1, 2, 3. */
  costs: [number, number, number]
  /** Human-readable effect text per tier (0-indexed). */
  effectText: (tier: number) => string
  apply: (acc: FavourAccumulator, tier: number, ctx: FavourContext) => void
}

const tierVal = (vals: [number, number, number], tier: number) => vals[tier]

export const FAVOURS: Record<FavourId, FavourDef> = {
  thor: {
    id: 'thor',
    god: 'Thor',
    name: "Thor's Strike",
    blurb: 'Lightning rewards a wall of axes.',
    costs: [4, 8, 12],
    effectText: (t) => `Deal ${t + 1} unblockable damage per Axe you rolled`,
    apply: (acc, tier, ctx) => {
      acc.bonusDamage += (tier + 1) * ctx.counts.axe
    },
  },
  skadi: {
    id: 'skadi',
    god: 'Skadi',
    name: "Skadi's Hunt",
    blurb: 'The huntress sharpens every arrow.',
    costs: [4, 8, 12],
    effectText: (t) => `Deal ${t + 1} unblockable damage per Arrow you rolled`,
    apply: (acc, tier, ctx) => {
      acc.bonusDamage += (tier + 1) * ctx.counts.arrow
    },
  },
  idun: {
    id: 'idun',
    god: 'Idun',
    name: "Idun's Rejuvenation",
    blurb: 'Golden apples mend the body.',
    costs: [4, 8, 12],
    effectText: (t) => `Heal ${tierVal([4, 8, 12], t)} health`,
    apply: (acc, tier) => {
      acc.healFlat += tierVal([4, 8, 12], tier)
    },
  },
  baldr: {
    id: 'baldr',
    god: 'Baldr',
    name: "Baldr's Aegis",
    blurb: 'A shield no blade wishes to test.',
    costs: [4, 8, 12],
    effectText: (t) => `Prevent ${tierVal([4, 8, 12], t)} incoming damage this round`,
    apply: (acc, tier) => {
      acc.damageReduction += tierVal([4, 8, 12], tier)
    },
  },
  freyja: {
    id: 'freyja',
    god: 'Freyja',
    name: "Freyja's Plenty",
    blurb: 'Abundance fills your coffers.',
    costs: [1, 2, 3],
    effectText: (t) => `Gain ${tierVal([2, 4, 6], t)} favour tokens`,
    apply: (acc, tier) => {
      acc.tokenGain += tierVal([2, 4, 6], tier)
    },
  },
  thrym: {
    id: 'thrym',
    god: 'Thrym',
    name: "Thrym's Frost",
    blurb: 'The frost giant robs you blind.',
    costs: [4, 8, 12],
    effectText: (t) => `Steal ${tierVal([2, 4, 6], t)} tokens from your opponent`,
    apply: (acc, tier) => {
      acc.tokenSteal += tierVal([2, 4, 6], tier)
    },
  },
  hel: {
    id: 'hel',
    god: 'Hel',
    name: "Hel's Grip",
    blurb: 'Pain repaid in kind.',
    costs: [4, 8, 12],
    effectText: (t) =>
      `Reflect ${Math.round(tierVal([0.5, 0.75, 1], t) * 100)}% of damage you take back at the attacker`,
    apply: (acc, tier) => {
      acc.reflectPct = Math.max(acc.reflectPct, tierVal([0.5, 0.75, 1], tier))
    },
  },
  freyr: {
    id: 'freyr',
    god: 'Freyr',
    name: "Freyr's Gift",
    blurb: 'Each gem you gather restores you.',
    costs: [2, 4, 6],
    effectText: (t) => `Heal ${t + 1} health per favour token you gather this round`,
    apply: (acc, tier) => {
      acc.healPerToken += tier + 1
    },
  },
  mimir: {
    id: 'mimir',
    god: 'Mimir',
    name: "Mimir's Wisdom",
    blurb: 'Knowledge turns a grasping hand to gold.',
    costs: [2, 4, 6],
    effectText: (t) => `Gain ${t + 1} tokens per Steal hand you rolled`,
    apply: (acc, tier, ctx) => {
      acc.tokenGain += (tier + 1) * ctx.counts.steal
    },
  },
  tyr: {
    id: 'tyr',
    god: 'Tyr',
    name: "Tyr's Hardship",
    blurb: 'A cornered warrior strikes hardest.',
    costs: [4, 8, 12],
    effectText: (t) =>
      `If at or below half health, deal ${tierVal([3, 6, 9], t)} unblockable damage`,
    apply: (acc, tier, ctx) => {
      if (ctx.health <= ctx.maxHealth / 2) {
        acc.bonusDamage += tierVal([3, 6, 9], tier)
      }
    },
  },
}

export const ALL_FAVOUR_IDS = Object.keys(FAVOURS) as FavourId[]

export function favourCost(id: FavourId, tier: number): number {
  return FAVOURS[id].costs[tier]
}
