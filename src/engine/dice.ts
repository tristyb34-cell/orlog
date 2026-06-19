import type { Die, Face, SymbolCounts } from './types'

export const DICE_PER_PLAYER = 6
export const MAX_ROLLS = 3
export const STARTING_HEALTH = 15

/**
 * The six faces of an Orlog die (every die is identical).
 * Distribution is tuned for balance rather than copied pixel-for-pixel from Ubisoft:
 *  - axe x2  (melee pressure)
 *  - arrow, helmet, shield x1 each
 *  - steal x1
 *  - gold favour token on 2 of 6 faces, plus the steal face hand grabs tokens directly.
 */
export const DIE_FACES: Face[] = [
  { symbol: 'axe', token: false },
  { symbol: 'arrow', token: true },
  { symbol: 'helmet', token: false },
  { symbol: 'shield', token: true },
  { symbol: 'axe', token: false },
  { symbol: 'steal', token: false },
]

export function freshDice(): Die[] {
  return Array.from({ length: DICE_PER_PLAYER }, () => ({
    faceIndex: 0,
    kept: false,
  }))
}

type Rng = () => number

/** Roll every die that is not kept. Mutates and returns the array for convenience. */
export function rollDice(dice: Die[], rng: Rng = Math.random): Die[] {
  for (const die of dice) {
    if (!die.kept) {
      die.faceIndex = Math.floor(rng() * DIE_FACES.length)
    }
  }
  return dice
}

export function faceOf(die: Die): Face {
  return DIE_FACES[die.faceIndex]
}

/** Tally the symbols and favour tokens shown across a set of locked dice. */
export function countSymbols(dice: Die[]): SymbolCounts {
  const counts: SymbolCounts = {
    axe: 0,
    arrow: 0,
    helmet: 0,
    shield: 0,
    steal: 0,
    tokens: 0,
  }
  for (const die of dice) {
    const face = faceOf(die)
    counts[face.symbol] += 1
    if (face.token) counts.tokens += 1
  }
  return counts
}
