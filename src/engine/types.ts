// Core domain types for the Orlog game engine.
// The engine is pure: no React, no DOM, fully serialisable state.

export type Symbol = 'axe' | 'arrow' | 'helmet' | 'shield' | 'steal'

/** One physical face of a die: a combat symbol, optionally carrying a god-favour token. */
export interface Face {
  symbol: Symbol
  /** True when this face also shows a gold favour token (banked after resolution). */
  token: boolean
}

/** A die in play. `faceIndex` points into DIE_FACES. `kept` survives a reroll. */
export interface Die {
  faceIndex: number
  kept: boolean
}

export type Difficulty = 'easy' | 'medium' | 'hard'

export type FavourId =
  | 'thor'
  | 'skadi'
  | 'idun'
  | 'baldr'
  | 'freyja'
  | 'thrym'
  | 'hel'
  | 'freyr'
  | 'mimir'
  | 'tyr'

/** A favour the player has chosen to fire this round, at a given tier (0,1,2 => level 1,2,3). */
export interface ActivatedFavour {
  id: FavourId
  tier: number
}

export interface PlayerState {
  name: string
  isAI: boolean
  health: number
  maxHealth: number
  tokens: number
  dice: Die[]
  /** The three favours this player brought to the match. */
  loadout: FavourId[]
  /** Favours fired this round (cleared each round). */
  activated: ActivatedFavour[]
}

export type Phase =
  | 'setup'
  | 'rolling'
  | 'favour'
  | 'resolution'
  | 'roundEnd'
  | 'gameOver'

export interface GameConfig {
  difficulty: Difficulty
  hotseat: boolean
}

export interface LogEntry {
  round: number
  text: string
}

export interface GameState {
  phase: Phase
  players: [PlayerState, PlayerState]
  /** Whose roll/favour turn it currently is (0 = player one, 1 = player two). */
  activePlayer: 0 | 1
  rollsLeft: number
  /** Opponent's remaining rerolls (used for simultaneous vs-AI rolling). */
  oppRollsLeft: number
  /** Whether the opponent's dice are face-up. Hidden during a simultaneous roll. */
  revealed: boolean
  round: number
  config: GameConfig
  log: LogEntry[]
  winner: number | null
}

/** Per-player tally of symbols on their locked dice, used during resolution. */
export interface SymbolCounts {
  axe: number
  arrow: number
  helmet: number
  shield: number
  steal: number
  tokens: number
}
