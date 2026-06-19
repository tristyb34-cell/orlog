import type { Difficulty } from '../engine/types'

// Win/loss record persisted to localStorage. Only games against the AI are
// tracked (hotseat games have no single "you"). Streaks count consecutive wins.

export interface DiffRecord {
  wins: number
  losses: number
}

export interface Stats {
  games: number
  wins: number
  losses: number
  byDifficulty: Record<Difficulty, DiffRecord>
  currentStreak: number
  bestStreak: number
}

const STATS_KEY = 'orlog.stats'

export function emptyStats(): Stats {
  return {
    games: 0,
    wins: 0,
    losses: 0,
    byDifficulty: {
      easy: { wins: 0, losses: 0 },
      medium: { wins: 0, losses: 0 },
      hard: { wins: 0, losses: 0 },
    },
    currentStreak: 0,
    bestStreak: 0,
  }
}

export function loadStats(): Stats {
  try {
    const raw = localStorage.getItem(STATS_KEY)
    if (raw) {
      // Merge onto a fresh shape so older/partial saves don't break.
      const parsed = JSON.parse(raw)
      const base = emptyStats()
      return {
        ...base,
        ...parsed,
        byDifficulty: { ...base.byDifficulty, ...(parsed.byDifficulty ?? {}) },
      }
    }
  } catch {
    /* ignore */
  }
  return emptyStats()
}

export function saveStats(stats: Stats) {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats))
  } catch {
    /* ignore */
  }
}

/** Apply a finished vs-AI game to the stats and persist. Returns the new stats. */
export function recordResult(difficulty: Difficulty, won: boolean): Stats {
  const s = loadStats()
  s.games += 1
  if (won) {
    s.wins += 1
    s.byDifficulty[difficulty].wins += 1
    s.currentStreak += 1
    s.bestStreak = Math.max(s.bestStreak, s.currentStreak)
  } else {
    s.losses += 1
    s.byDifficulty[difficulty].losses += 1
    s.currentStreak = 0
  }
  saveStats(s)
  return s
}

export function resetStats(): Stats {
  const s = emptyStats()
  saveStats(s)
  return s
}

export function winRate(stats: Stats): number {
  return stats.games === 0 ? 0 : Math.round((stats.wins / stats.games) * 100)
}
