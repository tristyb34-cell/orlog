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

  const radius = Math.round(size * 0.22)
  const body = (
    <motion.span
      animate={controls}
      className="relative grid place-items-center"
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: skin.body,
        color: skin.symbol,
        border: showKept ? `2px solid ${skin.gem}` : `1.5px solid ${skin.border}`,
        // Carved object: outer cast shadow + a thick bottom edge (implied depth)
        // + a bright top lip and dark lower bevel.
        boxShadow: [
          showKept ? `0 0 0 3px ${skin.gem}66, 0 0 14px ${skin.gem}88` : '',
          '0 5px 0 rgba(0,0,0,0.28)',
          '0 8px 14px rgba(0,0,0,0.5)',
          'inset 0 3px 4px rgba(255,255,255,0.45)',
          'inset 0 -6px 9px rgba(0,0,0,0.34)',
          `inset 0 0 0 1px ${skin.border}55`,
        ]
          .filter(Boolean)
          .join(', '),
      }}
    >
      {/* Aged-bone mottling + a diagonal surface sheen. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          borderRadius: radius,
          background:
            'radial-gradient(circle at 28% 22%, rgba(255,255,255,0.22), transparent 38%), radial-gradient(circle at 75% 72%, rgba(0,0,0,0.16), transparent 46%), radial-gradient(circle at 55% 48%, rgba(120,90,50,0.12), transparent 60%)',
          mixBlendMode: 'overlay',
        }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          borderRadius: radius,
          background: 'linear-gradient(135deg, rgba(255,255,255,0.28) 0%, transparent 42%)',
        }}
      />
      {/* Deeply engraved symbol: dark recess above, bright lip below. */}
      <span
        aria-hidden="true"
        className="relative grid place-items-center"
        style={{
          filter:
            'drop-shadow(0 1.5px 0.5px rgba(255,255,255,0.5)) drop-shadow(0 -1.5px 1.5px rgba(0,0,0,0.4))',
        }}
      >
        <SymbolIcon symbol={face.symbol} size={size * 0.56} />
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
