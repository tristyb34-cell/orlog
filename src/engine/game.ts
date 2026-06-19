import { STARTING_HEALTH, freshDice } from './dice'
import { resolveRound } from './resolve'
import type { RoundResult } from './resolve'
import type { Difficulty, FavourId, GameConfig, GameState, PlayerState } from './types'

export function createPlayer(
  name: string,
  isAI: boolean,
  loadout: FavourId[],
): PlayerState {
  return {
    name,
    isAI,
    health: STARTING_HEALTH,
    maxHealth: STARTING_HEALTH,
    tokens: 0,
    dice: freshDice(),
    loadout,
    activated: [],
  }
}

export interface NewGameOptions {
  difficulty: Difficulty
  hotseat: boolean
  playerOneName: string
  playerOneLoadout: FavourId[]
  playerTwoName: string
  playerTwoLoadout: FavourId[]
}

export function createGame(opts: NewGameOptions): GameState {
  const config: GameConfig = {
    difficulty: opts.difficulty,
    hotseat: opts.hotseat,
  }
  return {
    phase: 'setup',
    players: [
      createPlayer(opts.playerOneName, false, opts.playerOneLoadout),
      createPlayer(opts.playerTwoName, !opts.hotseat, opts.playerTwoLoadout),
    ],
    activePlayer: 0,
    rollsLeft: 0,
    oppRollsLeft: 0,
    revealed: false,
    round: 1,
    config,
    log: [],
    winner: null,
  }
}

/** Write the outcome of a resolved round back onto the player states. */
export function applyRoundResult(
  players: [PlayerState, PlayerState],
  result: RoundResult,
): void {
  for (const s of [0, 1] as const) {
    players[s].health = result.healthAfter[s]
    players[s].tokens = result.tokensAfter[s]
    players[s].activated = []
  }
}

/** Convenience: resolve + apply in one call, returning the detailed result. */
export function playOutRound(players: [PlayerState, PlayerState]): RoundResult {
  const result = resolveRound(players)
  applyRoundResult(players, result)
  return result
}
