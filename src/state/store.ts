import { create } from 'zustand'
import { MAX_ROLLS, freshDice, rollDice } from '../engine/dice'
import { FAVOURS, favourCost } from '../engine/favours'
import { applyRoundResult, createGame } from '../engine/game'
import { resolveRound } from '../engine/resolve'
import type { RoundResult } from '../engine/resolve'
import type { Difficulty, FavourId, GameState } from '../engine/types'
import { chooseFavours, chooseKeeps } from '../ai/ai'
import { DEFAULT_BOARD_ID } from '../themes/boards'
import { DEFAULT_DICE_ID } from '../themes/dice'
import { recordResult } from './stats'

export type Screen = 'menu' | 'setup' | 'game' | 'stats'

interface Prefs {
  boardId: string
  diceId: string
}

const PREFS_KEY = 'orlog.prefs'

function loadPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY)
    if (raw) return { ...{ boardId: DEFAULT_BOARD_ID, diceId: DEFAULT_DICE_ID }, ...JSON.parse(raw) }
  } catch {
    /* ignore */
  }
  return { boardId: DEFAULT_BOARD_ID, diceId: DEFAULT_DICE_ID }
}

function savePrefs(prefs: Prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
  } catch {
    /* ignore */
  }
}

const FAVOUR_IDS = Object.keys(FAVOURS) as FavourId[]

/** A balanced random loadout: one attacker, one defensive option, one economy pick. */
export function randomLoadout(rng: () => number = Math.random): FavourId[] {
  const pick = <T>(arr: T[]) => arr[Math.floor(rng() * arr.length)]
  return [
    pick<FavourId>(['thor', 'skadi', 'tyr']),
    pick<FavourId>(['idun', 'baldr', 'hel']),
    pick<FavourId>(['thrym', 'freyja', 'mimir', 'freyr']),
  ]
}

export interface NewGameInput {
  difficulty: Difficulty
  hotseat: boolean
  playerOneName: string
  playerOneLoadout: FavourId[]
  playerTwoName: string
  playerTwoLoadout: FavourId[]
}

interface Store {
  screen: Screen
  prefs: Prefs
  game: GameState | null
  roundResult: RoundResult | null
  /** True while an AI turn is being computed (component drives the delay). */
  banner: string | null

  setScreen: (s: Screen) => void
  setPrefs: (p: Partial<Prefs>) => void

  newGame: (input: NewGameInput) => void
  toggleKeep: (index: number) => void
  roll: () => void
  lockIn: () => void
  aiRoll: () => void
  setFavour: (id: FavourId, tier: number) => void
  removeFavour: (id: FavourId) => void
  confirmFavours: () => void
  aiFavours: () => void
  resolve: () => void
  continueAfterResolution: () => void
  quitToMenu: () => void
}

const ALL: FavourId[] = FAVOUR_IDS

function clone(game: GameState): GameState {
  return structuredClone(game)
}

export const useGame = create<Store>((set, get) => ({
  screen: 'menu',
  prefs: typeof localStorage !== 'undefined' ? loadPrefs() : { boardId: DEFAULT_BOARD_ID, diceId: DEFAULT_DICE_ID },
  game: null,
  roundResult: null,
  banner: null,

  setScreen: (s) => set({ screen: s }),

  setPrefs: (p) =>
    set((st) => {
      const prefs = { ...st.prefs, ...p }
      savePrefs(prefs)
      return { prefs }
    }),

  newGame: (input) => {
    const game = createGame(input)
    // Begin round 1.
    beginRound(game)
    set({ game, screen: 'game', roundResult: null, banner: null })
  },

  toggleKeep: (index) =>
    set((st) => {
      if (!st.game || st.game.phase !== 'rolling') return {}
      const game = clone(st.game)
      const die = game.players[game.activePlayer].dice[index]
      if (die) die.kept = !die.kept
      return { game }
    }),

  roll: () =>
    set((st) => {
      if (!st.game || st.game.phase !== 'rolling' || st.game.rollsLeft <= 0) return {}
      const game = clone(st.game)
      rollDice(game.players[game.activePlayer].dice)
      game.rollsLeft -= 1
      // Vs AI: the opponent rolls at the same time, behind the reveal.
      if (!game.config.hotseat && game.oppRollsLeft > 0) {
        const opp = game.players[1]
        const keeps = chooseKeeps(game.config.difficulty, opp, game.players[0], game.oppRollsLeft)
        opp.dice.forEach((d, i) => (d.kept = keeps[i]))
        rollDice(opp.dice)
        game.oppRollsLeft -= 1
      }
      return { game }
    }),

  lockIn: () =>
    set((st) => {
      if (!st.game || st.game.phase !== 'rolling') return {}
      const game = clone(st.game)
      if (game.config.hotseat) {
        // Sequential: player one rolls, then player two, then favours.
        if (game.activePlayer === 0) startRollTurn(game, 1)
        else enterFavourPhase(game)
        return { game }
      }
      // Vs AI: the opponent finishes any remaining rerolls, then dice reveal.
      const opp = game.players[1]
      while (game.oppRollsLeft > 0) {
        const keeps = chooseKeeps(game.config.difficulty, opp, game.players[0], game.oppRollsLeft)
        opp.dice.forEach((d, i) => (d.kept = keeps[i]))
        rollDice(opp.dice)
        game.oppRollsLeft -= 1
      }
      game.revealed = true
      enterFavourPhase(game)
      return { game }
    }),

  aiRoll: () => {
    const st = get()
    if (!st.game || st.game.phase !== 'rolling') return
    const game = clone(st.game)
    const side = game.activePlayer
    const me = game.players[side]
    const opp = game.players[side === 0 ? 1 : 0]
    // Use remaining rerolls.
    while (game.rollsLeft > 0) {
      const keeps = chooseKeeps(game.config.difficulty, me, opp, game.rollsLeft)
      me.dice.forEach((d, i) => (d.kept = keeps[i]))
      rollDice(me.dice)
      game.rollsLeft -= 1
    }
    me.dice.forEach((d) => (d.kept = true))
    if (side === 0) startRollTurn(game, 1)
    else enterFavourPhase(game)
    set({ game })
  },

  setFavour: (id, tier) =>
    set((st) => {
      if (!st.game || st.game.phase !== 'favour') return {}
      const game = clone(st.game)
      const me = game.players[game.activePlayer]
      const existing = me.activated.find((a) => a.id === id)
      if (existing && existing.tier === tier) {
        // toggle off
        me.activated = me.activated.filter((a) => a.id !== id)
      } else {
        const others = me.activated.filter((a) => a.id !== id)
        const spentOthers = others.reduce((sum, a) => sum + favourCost(a.id, a.tier), 0)
        if (spentOthers + favourCost(id, tier) > me.tokens) return {} // unaffordable
        me.activated = [...others, { id, tier }]
      }
      return { game }
    }),

  removeFavour: (id) =>
    set((st) => {
      if (!st.game || st.game.phase !== 'favour') return {}
      const game = clone(st.game)
      const me = game.players[game.activePlayer]
      me.activated = me.activated.filter((a) => a.id !== id)
      return { game }
    }),

  confirmFavours: () => {
    const st = get()
    if (!st.game || st.game.phase !== 'favour') return
    if (st.game.activePlayer === 0) {
      const game = clone(st.game)
      game.activePlayer = 1
      set({ game })
    } else {
      get().resolve()
    }
  },

  aiFavours: () => {
    const st = get()
    if (!st.game || st.game.phase !== 'favour') return
    const game = clone(st.game)
    const side = game.activePlayer
    const me = game.players[side]
    const opp = game.players[side === 0 ? 1 : 0]
    me.activated = chooseFavours(game.config.difficulty, me, opp)
    set({ game })
    get().confirmFavours()
  },

  resolve: () => {
    const st = get()
    if (!st.game) return
    const game = clone(st.game)
    // Pay favour costs up front.
    for (const p of game.players) {
      const spent = p.activated.reduce((sum, a) => sum + favourCost(a.id, a.tier), 0)
      p.tokens = Math.max(0, p.tokens - spent)
    }
    const result = resolveRound(game.players)
    // Apply immediately so the health bars drain live during the clash cinematic.
    applyRoundResult(game.players, result)
    game.phase = 'resolution'
    set({ game, roundResult: result })
  },

  continueAfterResolution: () =>
    set((st) => {
      if (!st.game || !st.roundResult) return {}
      const game = clone(st.game)
      const result = st.roundResult
      // Health/tokens were already applied in resolve(); just advance.
      if (result.winner !== null) {
        game.phase = 'gameOver'
        game.winner = result.winner
        // Record vs-AI results only (hotseat has no single "you").
        if (!game.config.hotseat) {
          recordResult(game.config.difficulty, result.winner === 0)
        }
        return { game, roundResult: null }
      }
      game.round += 1
      beginRound(game)
      return { game, roundResult: null }
    }),

  quitToMenu: () => set({ screen: 'menu', game: null, roundResult: null }),
}))

// --- internal transition helpers (mutate the passed game draft) ---

function beginRound(game: GameState) {
  if (game.config.hotseat) {
    startRollTurn(game, 0)
  } else {
    startSimultaneous(game)
  }
}

/** Vs AI: both warriors cast at once. Opponent dice roll but stay hidden. */
function startSimultaneous(game: GameState) {
  game.phase = 'rolling'
  game.activePlayer = 0
  game.revealed = false
  for (const p of game.players) {
    p.dice = freshDice()
    p.activated = []
    rollDice(p.dice)
  }
  game.rollsLeft = MAX_ROLLS - 1
  game.oppRollsLeft = MAX_ROLLS - 1
}

/** Hotseat: one player rolls at a time. */
function startRollTurn(game: GameState, side: 0 | 1) {
  game.phase = 'rolling'
  game.activePlayer = side
  game.revealed = false
  const p = game.players[side]
  p.dice = freshDice()
  p.activated = []
  rollDice(p.dice) // first roll is automatic
  game.rollsLeft = MAX_ROLLS - 1
}

function enterFavourPhase(game: GameState) {
  game.phase = 'favour'
  game.activePlayer = 0
}

export const ALL_FAVOURS = ALL
