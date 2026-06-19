import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useGame } from '../state/store'
import { diceSkinById } from '../themes/dice'
import { FAVOURS } from '../engine/favours'
import type { Die as DieModel, PlayerState } from '../engine/types'
import { Die } from './Die'
import { HealthBar, TokenGems } from './Meters'
import { FavourBar } from './FavourBar'
import { ResolutionDialog } from './ResolutionDialog'
import type { RoundResult } from '../engine/resolve'
import { GameOver } from './GameOver'
import { announceLog, announceStatus } from '../a11y/liveRegions'

function DiceRow({
  dice,
  skin,
  size,
  interactive,
  onToggle,
  hidden,
}: {
  dice: DieModel[]
  skin: ReturnType<typeof diceSkinById>
  size: number
  interactive?: boolean
  onToggle?: (i: number) => void
  hidden?: boolean
}) {
  if (hidden) {
    return (
      <div className="flex flex-wrap justify-center gap-2" aria-label="Opponent has not rolled yet">
        {dice.map((_, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="rounded-xl"
            style={{ width: size, height: size, background: 'rgba(0,0,0,0.3)', border: '2px dashed var(--border)' }}
          />
        ))}
      </div>
    )
  }
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {dice.map((die, i) => (
        <Die
          key={i}
          die={die}
          skin={skin}
          size={size}
          interactive={interactive}
          onToggle={onToggle ? () => onToggle(i) : undefined}
        />
      ))}
    </div>
  )
}

export function Game() {
  const game = useGame((s) => s.game)!
  const roundResult = useGame((s) => s.roundResult)
  const prefs = useGame((s) => s.prefs)
  const toggleKeep = useGame((s) => s.toggleKeep)
  const roll = useGame((s) => s.roll)
  const lockIn = useGame((s) => s.lockIn)
  const aiRoll = useGame((s) => s.aiRoll)
  const setFavour = useGame((s) => s.setFavour)
  const removeFavour = useGame((s) => s.removeFavour)
  const confirmFavours = useGame((s) => s.confirmFavours)
  const aiFavours = useGame((s) => s.aiFavours)
  const continueAfterResolution = useGame((s) => s.continueAfterResolution)
  const quitToMenu = useGame((s) => s.quitToMenu)

  const skin = diceSkinById(prefs.diceId)
  const heading = useRef<HTMLHeadingElement>(null)
  const rollBtn = useRef<HTMLButtonElement>(null)
  const lockBtn = useRef<HTMLButtonElement>(null)

  const { phase, activePlayer, rollsLeft, round } = game
  const hotseat = game.config.hotseat
  const perspective = hotseat ? activePlayer : 0
  const oppIndex = perspective === 0 ? 1 : 0
  const you = game.players[perspective]
  const opp = game.players[oppIndex]
  const active = game.players[activePlayer]

  const myTurn = activePlayer === perspective && !active.isAI
  // Vs AI: reveal flag controls hiding. Hotseat: order of who has rolled.
  const topRevealed = hotseat ? phase !== 'rolling' || oppIndex <= activePlayer : game.revealed

  // --- Hotseat pass-the-device gate ---
  const gateKey = `${phase}-${activePlayer}-${round}`
  const [ack, setAck] = useState('')
  const showGate = hotseat && (phase === 'rolling' || phase === 'favour') && ack !== gateKey

  // --- Resolution: play the clash for a beat, then show the scorecard ---
  const [showCard, setShowCard] = useState(false)
  useEffect(() => {
    if (phase !== 'resolution') {
      setShowCard(false)
      return
    }
    setShowCard(false)
    const t = setTimeout(() => setShowCard(true), 1800)
    return () => clearTimeout(t)
  }, [phase, round])

  // --- Drive AI turns with a short delay ---
  useEffect(() => {
    if (phase === 'rolling' && active.isAI) {
      const t = setTimeout(() => {
        announceLog(`${active.name} rolls the dice`)
        aiRoll()
      }, 850)
      return () => clearTimeout(t)
    }
    if (phase === 'favour' && active.isAI) {
      const t = setTimeout(() => aiFavours(), 850)
      return () => clearTimeout(t)
    }
  }, [phase, activePlayer, round, active.isAI, aiRoll, aiFavours, active.name])

  // --- Announce turn changes ---
  useEffect(() => {
    if (showGate) return
    if (phase === 'rolling') {
      announceStatus(active.isAI ? `${active.name} is rolling.` : `${active.name}, your roll.`)
    } else if (phase === 'favour') {
      announceStatus(active.isAI ? `${active.name} is choosing favours.` : `${active.name}, choose your god favours.`)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, activePlayer, round, showGate])

  // Move focus to Lock in BEFORE the final roll disables the Roll button,
  // otherwise the browser blurs the disabled button to <body> and focus is lost.
  function handleRoll() {
    if (rollsLeft - 1 <= 0) lockBtn.current?.focus()
    roll()
  }

  function handleContinue() {
    continueAfterResolution()
    setTimeout(() => heading.current?.focus(), 0)
  }

  if (phase === 'gameOver') {
    return <GameOver />
  }

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="mx-auto flex h-full w-full max-w-[480px] flex-col px-3 py-2"
    >
      <h1 className="sr-only">Orlog duel: {you.name} versus {opp.name}</h1>
      {/* Header */}
      <header className="flex items-center justify-between py-1.5">
        <button type="button" onClick={quitToMenu} className="btn-stone px-3 py-1.5 text-sm">
          Quit
        </button>
        <h2
          ref={heading}
          tabIndex={-1}
          className="font-display text-sm tracking-[0.25em] outline-none"
          style={{ color: 'var(--text-muted)' }}
        >
          ROUND {round}
        </h2>
        <span className="w-[52px]" aria-hidden="true" />
      </header>

      {/* Opponent crest (top) — non-interactive, not in the tab path */}
      <section aria-label={`Opponent: ${opp.name}`} className="panel-ornate mb-2 p-2.5">
        <PlayerCrest player={opp} align="left" active={activePlayer === oppIndex} />
      </section>

      {/* The shared casting table: opponent's dice on the far edge, yours near. */}
      <div className="relative flex flex-1 flex-col justify-between py-3">
        <div aria-hidden="true" className="table-felt firelight" />

        {/* Far edge — opponent's cast dice */}
        <div className="table-far relative z-10 rounded-lg px-3 py-2">
          <DiceRow dice={opp.dice} skin={skin} size={36} hidden={!topRevealed} />
        </div>

        {/* Centre — turn status */}
        <div className="relative z-10 flex items-center justify-center py-1 text-center">
          <motion.p
            key={`${phase}-${activePlayer}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="gold-text font-display text-2xl"
          >
            {phase === 'rolling' && (active.isAI ? `${active.name} is rolling…` : 'Your roll')}
            {phase === 'favour' && (active.isAI ? `${active.name} is plotting…` : 'Call upon the gods')}
            {phase === 'resolution' && 'The dust settles…'}
          </motion.p>
        </div>

        {/* Near edge — your cast dice (interactive while rolling) */}
        <div className="relative z-10 px-2 py-1">
          <DiceRow
            dice={you.dice}
            skin={skin}
            size={56}
            interactive={phase === 'rolling' && myTurn}
            onToggle={phase === 'rolling' && myTurn ? toggleKeep : undefined}
          />
        </div>
      </div>

      {/* Your crest + controls (bottom) */}
      <section aria-label={`You: ${you.name}`} className="panel-ornate mt-2 p-3">
        <PlayerCrest player={you} align="left" active={myTurn} />

        {phase === 'favour' && myTurn && (
          <div className="mt-3">
            <FavourBar player={you} onSet={setFavour} onRemove={removeFavour} />
          </div>
        )}

        {/* Controls */}
        <div className="mt-3 flex gap-2">
          {phase === 'rolling' && myTurn && (
            <>
              <button
                ref={rollBtn}
                type="button"
                onClick={handleRoll}
                disabled={rollsLeft <= 0}
                className="btn-stone flex-1 py-3 text-lg disabled:opacity-40"
              >
                Roll ({rollsLeft} left)
              </button>
              <button ref={lockBtn} type="button" onClick={lockIn} className="btn-rune flex-1 py-3 text-lg">
                Lock in
              </button>
            </>
          )}
          {phase === 'favour' && myTurn && (
            <button type="button" onClick={confirmFavours} className="btn-rune flex-1 py-3 text-lg">
              {you.activated.length > 0 ? 'Confirm favours' : 'Skip favours'}
            </button>
          )}
          {!myTurn && phase !== 'resolution' && (
            <p className="flex-1 py-3 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
              Waiting for {active.name}…
            </p>
          )}
        </div>
      </section>

      {/* Resolution: the clash plays out on the table, then the scorecard. */}
      {phase === 'resolution' && roundResult && (
        <ClashCinematic
          result={roundResult}
          perspective={perspective}
          oppIndex={oppIndex}
        />
      )}
      <AnimatePresence>
        {phase === 'resolution' && roundResult && showCard && (
          <ResolutionDialog
            result={roundResult}
            nameP0={game.players[0].name}
            nameP1={game.players[1].name}
            onContinue={handleContinue}
          />
        )}
      </AnimatePresence>

      {/* Hotseat pass-the-device gate */}
      {showGate && <PassGate name={active.name} onReady={() => setAck(gateKey)} />}
    </motion.main>
  )
}

function FloatNumber({
  value,
  heal,
  className,
}: {
  value: number
  heal?: boolean
  className: string
}) {
  if (value <= 0) return null
  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none fixed left-1/2 z-30 -translate-x-1/2 font-display text-5xl font-bold ${className}`}
      style={{ color: heal ? '#7ee0a0' : '#ff6b5e', textShadow: '0 2px 10px rgba(0,0,0,0.8)' }}
      initial={{ opacity: 0, y: 16, scale: 0.5 }}
      animate={{ opacity: [0, 1, 1, 0], y: -42, scale: [0.5, 1.2, 1, 1] }}
      transition={{ duration: 1.6, times: [0, 0.2, 0.7, 1], delay: 0.5 }}
    >
      {heal ? '+' : '−'}
      {value}
    </motion.div>
  )
}

/** The clash: favour invocations flash, then damage/heal numbers fly. */
function ClashCinematic({
  result,
  perspective,
  oppIndex,
}: {
  result: RoundResult
  perspective: number
  oppIndex: number
}) {
  const favourNames = [...result.sides[perspective].favourLines, ...result.sides[oppIndex].favourLines].map(
    (line) => line.split(' (Lv')[0],
  )
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30">
      {/* God favour invocations */}
      <div className="absolute left-0 right-0 top-[40%] flex flex-col items-center gap-2">
        {favourNames.map((name, i) => (
          <motion.div
            key={`${name}-${i}`}
            className="gold-text font-display text-3xl font-bold"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: [0, 1, 1, 0], scale: [0.7, 1.1, 1, 1] }}
            transition={{ duration: 1.3, times: [0, 0.25, 0.7, 1], delay: i * 0.35 }}
            style={{ textShadow: '0 0 18px var(--accent)' }}
          >
            {name}
          </motion.div>
        ))}
      </div>
      {/* Damage / heal numbers over each warrior */}
      <FloatNumber value={result.sides[perspective].damageDealt} className="top-[14%]" />
      <FloatNumber value={result.sides[oppIndex].healed} heal className="top-[20%]" />
      <FloatNumber value={result.sides[oppIndex].damageDealt} className="bottom-[26%]" />
      <FloatNumber value={result.sides[perspective].healed} heal className="bottom-[32%]" />
    </div>
  )
}

function PlayerCrest({
  player,
  active,
}: {
  player: PlayerState
  align?: 'left' | 'right'
  active: boolean
}) {
  const initial = (player.name.trim()[0] ?? '?').toUpperCase()
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className="font-display grid h-12 w-12 shrink-0 place-items-center rounded-full text-xl font-bold transition"
        style={{
          background: 'radial-gradient(circle at 35% 30%, rgba(255,255,255,0.18), rgba(0,0,0,0.3))',
          color: 'var(--text)',
          border: `2px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
          boxShadow: active ? '0 0 12px var(--accent)' : 'inset 0 2px 4px rgba(0,0,0,0.5)',
        }}
      >
        {initial}
      </span>
      <div className="min-w-0 flex-1">
        <HealthBar name={player.name} value={player.health} max={player.maxHealth} />
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <TokenGems value={player.tokens} />
          <div className="flex gap-1.5">
            {player.loadout.map((id) => {
              const fav = FAVOURS[id]
              const affordable = player.tokens >= fav.costs[0]
              const fired = player.activated.some((a) => a.id === id)
              return (
                <span
                  key={id}
                  aria-hidden="true"
                  title={fav.name}
                  className="font-display grid h-7 w-7 place-items-center rounded-full text-xs font-bold transition"
                  style={{
                    color: affordable || fired ? 'var(--on-accent)' : 'var(--text-muted)',
                    background: affordable || fired ? 'var(--accent)' : 'rgba(0,0,0,0.3)',
                    border: `1px solid ${fired ? '#fff' : 'var(--border)'}`,
                    boxShadow: affordable || fired ? '0 0 8px var(--accent)' : 'none',
                  }}
                >
                  {fav.god[0]}
                </span>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

function PassGate({ name, onReady }: { name: string; onReady: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const dlg = ref.current
    // Native modal: traps focus and makes the board behind it inert, so the
    // hidden player's dice/controls can't be reached or read while waiting.
    if (dlg && !dlg.open) dlg.showModal()
    btn.current?.focus()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={`${name}'s turn. Pass the device.`}
      // A hand-off gate may only be dismissed by the deliberate button, never Escape.
      onCancel={(e) => e.preventDefault()}
      className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none flex-col items-center justify-center gap-6 px-6 text-center"
      style={{ background: 'rgba(0,0,0,0.92)', color: 'var(--text)', display: 'flex' }}
    >
      <h2 className="font-display text-3xl" style={{ color: 'var(--accent)' }}>
        {name}'s turn
      </h2>
      <p style={{ color: 'var(--text-muted)' }}>Pass the device, then tap when you're ready.</p>
      <button
        ref={btn}
        type="button"
        onClick={onReady}
        className="btn-rune px-10 py-4 text-xl"
      >
        I'm ready
      </button>
    </dialog>
  )
}
