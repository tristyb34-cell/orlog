import { useEffect } from 'react'
import { motion, useAnimationControls } from 'framer-motion'
import { DIE_FACES } from '../engine/dice'
import type { Die as DieModel } from '../engine/types'
import type { DiceSkin } from '../themes/dice'
import { SYMBOL_LABEL, SymbolIcon } from './Symbols'

interface Props {
  die: DieModel
  skin: DiceSkin
  size?: number
  /** Interactive (player's own dice during rolling) vs static display. */
  interactive?: boolean
  onToggle?: () => void
}

function labelFor(die: DieModel): string {
  const face = DIE_FACES[die.faceIndex]
  return face.token ? `${SYMBOL_LABEL[face.symbol]}, favour token` : SYMBOL_LABEL[face.symbol]
}

export function Die({ die, skin, size = 56, interactive = false, onToggle }: Props) {
  const face = DIE_FACES[die.faceIndex]
  const controls = useAnimationControls()
  // The "kept" cue only makes sense on your own interactive tray. Opponent
  // dice are always locked internally, so don't clutter them with the glyph.
  const showKept = interactive && die.kept

  // Tumble whenever the face changes (i.e. on a roll). Kept dice keep their
  // face, so they don't animate. MotionConfig neutralises this under
  // prefers-reduced-motion.
  useEffect(() => {
    controls.start({ rotate: [0, -14, 12, 0], scale: [1, 1.12, 1] }, { duration: 0.45 })
  }, [die.faceIndex, controls])

  const body = (
    <motion.span
      animate={controls}
      className="relative grid place-items-center rounded-xl"
      style={{
        width: size,
        height: size,
        background: skin.body,
        color: skin.symbol,
        border: showKept ? `3px double ${skin.border}` : `2px solid ${skin.border}`,
        // Outer drop + inner bevel so the die reads as a rounded carved object.
        boxShadow: [
          showKept ? `0 0 0 2px ${skin.gem}` : '',
          '0 3px 8px rgba(0,0,0,0.4)',
          'inset 0 2px 3px rgba(255,255,255,0.35)',
          'inset 0 -4px 6px rgba(0,0,0,0.28)',
        ]
          .filter(Boolean)
          .join(', '),
      }}
    >
      {/* Faint mottling so the surface looks like aged bone, not flat plastic. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-xl"
        style={{
          background:
            'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.18), transparent 40%), radial-gradient(circle at 72% 70%, rgba(0,0,0,0.14), transparent 45%)',
          mixBlendMode: 'overlay',
        }}
      />
      {/* Engraved symbol: a light lip below and a dark recess above sell the carve. */}
      <span
        aria-hidden="true"
        className="relative grid place-items-center"
        style={{
          filter:
            'drop-shadow(0 1px 0 rgba(255,255,255,0.45)) drop-shadow(0 -1px 1px rgba(0,0,0,0.3))',
        }}
      >
        <SymbolIcon symbol={face.symbol} size={size * 0.54} />
      </span>
      {/* Token-bearing faces are marked by an inset gold frame (as in Orlog). */}
      {face.token && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute rounded-md"
          style={{
            inset: Math.max(3, size * 0.1),
            border: `2px solid ${skin.gem}`,
            boxShadow: `0 0 5px ${skin.gem}, inset 0 0 3px ${skin.gem}`,
          }}
        />
      )}
      {/* Non-colour "kept" cue: a lock glyph in the corner. */}
      {showKept && (
        <span
          aria-hidden="true"
          className="absolute -bottom-2 -left-2 grid h-5 w-5 place-items-center rounded-full text-[11px]"
          style={{ background: 'rgba(0,0,0,0.78)', color: '#ffe9a8' }}
        >
          🔒
        </span>
      )}
    </motion.span>
  )

  if (!interactive) {
    return (
      <span role="img" aria-label={labelFor(die)} className="inline-grid place-items-center">
        {body}
      </span>
    )
  }

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={die.kept}
      aria-label={labelFor(die)}
      className="inline-grid place-items-center bg-transparent p-0"
      style={{ minWidth: 48, minHeight: 48, cursor: 'pointer' }}
    >
      {body}
    </button>
  )
}
