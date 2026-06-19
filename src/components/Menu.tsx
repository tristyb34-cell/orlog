import { motion } from 'framer-motion'
import { useGame } from '../state/store'
import { useFocusHeading } from '../a11y/useFocusHeading'

export function Menu() {
  const setScreen = useGame((s) => s.setScreen)
  const heading = useFocusHeading<HTMLHeadingElement>()

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex h-full flex-col items-center justify-center gap-10 px-6 text-center"
    >
      <motion.div
        initial={{ y: 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="flex flex-col items-center"
      >
        <span
          aria-hidden="true"
          className="mb-3 text-sm tracking-[0.4em]"
          style={{ color: 'var(--text-muted)' }}
        >
          DICE OF THE GODS
        </span>
        <h1
          ref={heading}
          tabIndex={-1}
          className="gold-text font-display text-7xl font-bold outline-none"
        >
          ORLOG
        </h1>
        {/* Rune divider */}
        <div aria-hidden="true" className="mt-4 flex items-center gap-3" style={{ color: 'var(--accent)' }}>
          <span className="h-px w-12" style={{ background: 'currentColor', opacity: 0.5 }} />
          <span className="text-lg">◆</span>
          <span className="h-px w-12" style={{ background: 'currentColor', opacity: 0.5 }} />
        </div>
        <p className="mt-4 max-w-xs text-base leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          A duel of dice. Strike, block, and bargain with the gods until one warrior falls.
        </p>
      </motion.div>

      <motion.div
        initial={{ y: 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.15, ease: 'easeOut' }}
        className="flex w-full max-w-xs flex-col gap-3"
      >
        <button
          type="button"
          onClick={() => setScreen('setup')}
          className="btn-rune px-10 py-4 text-xl"
        >
          Play
        </button>
        <button
          type="button"
          onClick={() => setScreen('stats')}
          className="btn-stone px-10 py-3 text-lg"
        >
          Your Record
        </button>
      </motion.div>
    </motion.main>
  )
}
