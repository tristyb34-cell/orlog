import { useState } from 'react'
import { motion } from 'framer-motion'
import { randomLoadout, useGame } from '../state/store'
import { useFocusHeading } from '../a11y/useFocusHeading'
import { BOARDS } from '../themes/boards'
import { DICE_SKINS } from '../themes/dice'
import type { Difficulty, FavourId } from '../engine/types'
import { BoardPicker, DicePicker, FavourPicker } from './pickers'

const DIFFICULTIES: { id: Difficulty; label: string; hint: string }[] = [
  { id: 'easy', label: 'Easy', hint: 'Plays loose, rarely uses favours.' },
  { id: 'medium', label: 'Medium', hint: 'Solid, sensible play.' },
  { id: 'hard', label: 'Hard', hint: 'Ruthless, banks tokens, goes for the kill.' },
]

export function Setup() {
  const heading = useFocusHeading<HTMLHeadingElement>()
  const prefs = useGame((s) => s.prefs)
  const setPrefs = useGame((s) => s.setPrefs)
  const newGame = useGame((s) => s.newGame)
  const setScreen = useGame((s) => s.setScreen)

  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [hotseat, setHotseat] = useState(false)
  const [p1Name, setP1Name] = useState('')
  const [p2Name, setP2Name] = useState('')
  const [p1Loadout, setP1Loadout] = useState<FavourId[]>(['thor', 'idun', 'freyja'])
  const [p2Loadout, setP2Loadout] = useState<FavourId[]>(['skadi', 'baldr', 'mimir'])

  const ready = p1Loadout.length === 3 && (!hotseat || p2Loadout.length === 3)

  function start() {
    newGame({
      difficulty,
      hotseat,
      playerOneName: p1Name.trim() || 'You',
      playerOneLoadout: p1Loadout,
      playerTwoName: hotseat ? p2Name.trim() || 'Player 2' : 'Opponent',
      playerTwoLoadout: hotseat ? p2Loadout : randomLoadout(),
    })
  }

  const panel = {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
  } as const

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
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)' }}
        >
          ←
        </button>
        <h1 ref={heading} tabIndex={-1} className="font-display text-2xl outline-none" style={{ color: 'var(--text)' }}>
          New Duel
        </h1>
      </header>

      <div className="flex flex-col gap-5">
        {/* Mode */}
        <section className="rounded-2xl p-4" style={panel}>
          <div className="flex items-center justify-between">
            <span id="hotseat-label" className="font-display text-lg" style={{ color: 'var(--text)' }}>
              Local 2-player
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={hotseat}
              aria-labelledby="hotseat-label"
              onClick={() => setHotseat((v) => !v)}
              className="flex items-center gap-2 rounded-full px-1 py-1"
              style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid var(--border)', width: 72 }}
            >
              <span
                aria-hidden="true"
                className="grid h-7 w-7 place-items-center rounded-full text-xs font-bold transition"
                style={{
                  background: hotseat ? 'var(--accent)' : 'transparent',
                  color: hotseat ? 'var(--on-accent)' : 'var(--text-muted)',
                  marginLeft: hotseat ? 'auto' : 0,
                }}
              >
                {hotseat ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
            {hotseat ? 'Two players share this device, taking turns.' : 'Play against the computer.'}
          </p>
        </section>

        {/* Difficulty (vs AI only) */}
        {!hotseat && (
          <section className="rounded-2xl p-4" style={panel}>
            <fieldset className="border-0 p-0">
              <legend className="font-display mb-2 text-lg" style={{ color: 'var(--text)' }}>
                Opponent difficulty
              </legend>
              <div className="flex flex-col gap-2">
                {DIFFICULTIES.map((d) => (
                  <label
                    key={d.id}
                    className="flex cursor-pointer items-start gap-3 rounded-xl p-2"
                    style={{ border: difficulty === d.id ? '2px solid var(--accent)' : '2px solid var(--border)' }}
                  >
                    <input
                      type="radio"
                      name="difficulty"
                      value={d.id}
                      checked={difficulty === d.id}
                      onChange={() => setDifficulty(d.id)}
                      className="mt-1 h-5 w-5 accent-[var(--accent)]"
                    />
                    <span>
                      <span className="font-semibold" style={{ color: 'var(--text)' }}>
                        {d.label}
                      </span>
                      <span className="block text-sm" style={{ color: 'var(--text-muted)' }}>
                        {d.hint}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </section>
        )}

        {/* Names */}
        <section className="rounded-2xl p-4" style={panel}>
          <label htmlFor="p1name" className="font-display mb-1 block text-lg" style={{ color: 'var(--text)' }}>
            Your name
          </label>
          <input
            id="p1name"
            type="text"
            value={p1Name}
            autoComplete="off"
            placeholder="You"
            onChange={(e) => setP1Name(e.target.value)}
            className="w-full rounded-lg px-3 py-2"
            style={{ background: 'rgba(0,0,0,0.35)', border: '1px solid var(--border)', color: 'var(--text)' }}
          />
          <div aria-live="polite">
            {hotseat && (
              <div className="mt-3">
                <label htmlFor="p2name" className="font-display mb-1 block text-lg" style={{ color: 'var(--text)' }}>
                  Player 2 name
                </label>
                <input
                  id="p2name"
                  type="text"
                  value={p2Name}
                  autoComplete="off"
                  placeholder="Player 2"
                  onChange={(e) => setP2Name(e.target.value)}
                  className="w-full rounded-lg px-3 py-2"
                  style={{ background: 'rgba(0,0,0,0.35)', border: '1px solid var(--border)', color: 'var(--text)' }}
                />
              </div>
            )}
          </div>
        </section>

        {/* Favours */}
        <section className="rounded-2xl p-4" style={panel}>
          <FavourPicker legend="Your god favours (pick 3)" selected={p1Loadout} onChange={setP1Loadout} />
          {hotseat && (
            <div className="mt-4 border-t pt-4" style={{ borderColor: 'var(--border)' }}>
              <FavourPicker legend="Player 2 god favours (pick 3)" selected={p2Loadout} onChange={setP2Loadout} />
            </div>
          )}
        </section>

        {/* Appearance */}
        <section className="rounded-2xl p-4" style={panel}>
          <h2 className="font-display mb-2 text-lg" style={{ color: 'var(--text)' }}>
            Board
          </h2>
          <BoardPicker boards={BOARDS} value={prefs.boardId} onChange={(id) => setPrefs({ boardId: id })} />
          <h2 className="font-display mt-4 mb-2 text-lg" style={{ color: 'var(--text)' }}>
            Dice
          </h2>
          <DicePicker skins={DICE_SKINS} value={prefs.diceId} onChange={(id) => setPrefs({ diceId: id })} />
        </section>

        <button
          type="button"
          onClick={start}
          disabled={!ready}
          className="mt-1 mb-8 rounded-2xl py-4 text-xl font-semibold shadow-lg transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
        >
          Begin the Duel
        </button>
      </div>
    </motion.main>
  )
}
