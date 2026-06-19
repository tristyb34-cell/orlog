import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useGame } from '../state/store'
import { announceAlert } from '../a11y/liveRegions'

export function GameOver() {
  const game = useGame((s) => s.game)!
  const setScreen = useGame((s) => s.setScreen)
  const quitToMenu = useGame((s) => s.quitToMenu)
  const heading = useRef<HTMLHeadingElement>(null)

  const winnerIdx = game.winner ?? 0
  const winner = game.players[winnerIdx]
  // In a vs-AI game, player 0 is always the human.
  const youWon = !game.config.hotseat && winnerIdx === 0

  useEffect(() => {
    heading.current?.focus()
    announceAlert(
      game.config.hotseat ? `${winner.name} wins the duel!` : youWon ? 'Victory! You win the duel.' : 'Defeat. The opponent wins.',
    )
  }, [game.config.hotseat, winner.name, youWon])

  const title = game.config.hotseat ? `${winner.name} wins!` : youWon ? 'Victory!' : 'Defeat'

  return (
    <motion.main
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex h-full flex-col items-center justify-center gap-8 px-6 text-center"
    >
      <div>
        <h2 ref={heading} tabIndex={-1} className="gold-text font-display text-6xl font-bold outline-none">
          {title}
        </h2>
        <p className="mt-3 text-lg" style={{ color: 'var(--text-muted)' }}>
          {game.config.hotseat
            ? `${winner.name} stands victorious.`
            : youWon
              ? 'The gods favoured you.'
              : 'The gods favoured your foe.'}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={() => setScreen('setup')}
          className="rounded-2xl px-10 py-4 text-xl font-semibold active:scale-95"
          style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
        >
          Play again
        </button>
        <button
          type="button"
          onClick={quitToMenu}
          className="rounded-2xl px-10 py-3 text-lg"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text)' }}
        >
          Main menu
        </button>
      </div>
    </motion.main>
  )
}
