import { useState } from 'react'
import { motion } from 'framer-motion'
import { useGame } from '../state/store'
import { useFocusHeading } from '../a11y/useFocusHeading'
import { loadStats, resetStats, winRate } from '../state/stats'
import type { Difficulty } from '../engine/types'

const DIFFS: { id: Difficulty; label: string }[] = [
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' },
]

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div
      className="flex flex-col items-center rounded-xl px-3 py-4"
      style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
    >
      <span className="font-display text-3xl font-bold tabular-nums" style={{ color: 'var(--accent)' }}>
        {value}
      </span>
      <span className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
        {label}
      </span>
    </div>
  )
}

export function Stats() {
  const heading = useFocusHeading<HTMLHeadingElement>()
  const setScreen = useGame((s) => s.setScreen)
  const [stats, setStats] = useState(() => loadStats())
  const [confirming, setConfirming] = useState(false)

  const panel = { background: 'var(--surface)', border: '1px solid var(--border)' } as const

  return (
    <motion.main
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="mx-auto h-full w-full max-w-[480px] overflow-y-auto px-4 py-6"
    >
      <header className="mb-5 flex items-center gap-3">
        <button
          type="button"
          onClick={() => setScreen('menu')}
          aria-label="Back to menu"
          className="rounded-lg px-3 py-2"
          style={{ ...panel, color: 'var(--text)' }}
        >
          ←
        </button>
        <h1 ref={heading} tabIndex={-1} className="font-display text-2xl outline-none" style={{ color: 'var(--text)' }}>
          Your Record
        </h1>
      </header>

      {stats.games === 0 ? (
        <p className="mt-8 text-center" style={{ color: 'var(--text-muted)' }}>
          No games yet. Win a duel against the AI and your record will appear here.
        </p>
      ) : (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Played" value={stats.games} />
            <Stat label="Won" value={stats.wins} />
            <Stat label="Lost" value={stats.losses} />
            <Stat label="Win rate" value={`${winRate(stats)}%`} />
            <Stat label="Streak" value={stats.currentStreak} />
            <Stat label="Best streak" value={stats.bestStreak} />
          </div>

          <section className="rounded-2xl p-4" style={panel}>
            <h2 className="font-display mb-3 text-lg" style={{ color: 'var(--text)' }}>
              By difficulty
            </h2>
            <table className="w-full text-sm">
              <caption className="sr-only">Wins and losses by difficulty</caption>
              <thead>
                <tr style={{ color: 'var(--text-muted)' }}>
                  <th scope="col" className="py-1 text-left font-medium">
                    Level
                  </th>
                  <th scope="col" className="py-1 text-right font-medium">
                    Won
                  </th>
                  <th scope="col" className="py-1 text-right font-medium">
                    Lost
                  </th>
                  <th scope="col" className="py-1 text-right font-medium">
                    Rate
                  </th>
                </tr>
              </thead>
              <tbody style={{ color: 'var(--text)' }}>
                {DIFFS.map((d) => {
                  const rec = stats.byDifficulty[d.id]
                  const total = rec.wins + rec.losses
                  const rate = total === 0 ? '—' : `${Math.round((rec.wins / total) * 100)}%`
                  return (
                    <tr key={d.id} style={{ borderTop: '1px solid var(--border)' }}>
                      <th scope="row" className="py-2 text-left font-semibold">
                        {d.label}
                      </th>
                      <td className="py-2 text-right tabular-nums">{rec.wins}</td>
                      <td className="py-2 text-right tabular-nums">{rec.losses}</td>
                      <td className="py-2 text-right tabular-nums">{rate}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </section>

          {confirming ? (
            <div className="rounded-2xl p-4" style={panel}>
              <p className="mb-3" style={{ color: 'var(--text)' }}>
                Reset all stats? This can't be undone.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setStats(resetStats())
                    setConfirming(false)
                  }}
                  className="flex-1 rounded-xl py-3 font-semibold"
                  style={{ background: '#a33', color: '#fff' }}
                >
                  Yes, reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className="flex-1 rounded-xl py-3 font-semibold"
                  style={{ ...panel, color: 'var(--text)' }}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="mb-8 self-start rounded-xl px-4 py-2 text-sm"
              style={{ ...panel, color: 'var(--text-muted)' }}
            >
              Reset stats
            </button>
          )}
        </div>
      )}
    </motion.main>
  )
}
