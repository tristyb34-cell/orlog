import type { Symbol } from '../engine/types'

// Original iconographic SVGs drawn to match the Orlog face set: single-bit axe,
// diagonal arrow, round shield (ring + boss), spectacle helm (dome + eye holes +
// nasal), and a clenched fist for the steal. Drawn with currentColor so the dice
// skin sets the symbol colour. All decorative: callers mark them aria-hidden.

interface Props {
  size?: number
}

export function AxeIcon({ size = 30 }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false">
      {/* Handle, lower-right to upper area */}
      <path d="M23 28 L13 12" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
      {/* Single-bit hatchet head, blade flared to the upper-left */}
      <path
        d="M16 3c4 0 7 3 7 7 0 1.6-.4 3-1.2 4.2-.5.8-1.6 1-2.4.4-2-1.4-4-1.4-6 .1-.8.6-2 .4-2.4-.5C10.3 13.4 10 12 10 10.5 10 6 12.6 3 16 3Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function ArrowIcon({ size = 30 }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false">
      {/* Shaft, fletching at lower-right, head at upper-left */}
      <path d="M25 25L9 9" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      {/* Arrowhead */}
      <path d="M7 7l1 6.4L13.4 8 7 7Z" fill="currentColor" />
      {/* Fletching */}
      <path d="M25 25l-5 .6 .6-5 2.2 2.2 2.2 2.2Z" fill="currentColor" />
    </svg>
  )
}

export function HelmetIcon({ size = 30 }: Props) {
  // Spectacle helm: domed silhouette with two eye holes punched through
  // (evenodd) and a nasal bar left filled between them.
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M16 4c-6 0-10 4.6-10 11v6.2C6 22.7 7 23.6 8.4 23.6H23.6C25 23.6 26 22.7 26 21.2V15c0-6.4-4-11-10-11Zm-4.6 9.4c-1.2 0-2.2 1.2-2.2 2.7s1 2.7 2.2 2.7 2.2-1.2 2.2-2.7-1-2.7-2.2-2.7Zm9.2 0c-1.2 0-2.2 1.2-2.2 2.7s1 2.7 2.2 2.7 2.2-1.2 2.2-2.7-1-2.7-2.2-2.7Z"
        fill="currentColor"
      />
      {/* Nasal guard */}
      <rect x="14.7" y="13.5" width="2.6" height="9" rx="1" fill="currentColor" />
    </svg>
  )
}

export function ShieldIcon({ size = 30 }: Props) {
  // Round shield: outer rim, mid ring, central boss.
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false">
      <circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <circle cx="16" cy="16" r="7.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="16" cy="16" r="3" fill="currentColor" />
    </svg>
  )
}

export function StealIcon({ size = 30 }: Props) {
  // Clenched fist: palm block, four knuckle bumps, a thumb on the side.
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M9 16c0-2 1.4-3.4 3.2-3.4H22c1.7 0 3 1.3 3 3v5.8c0 3.1-2.6 5.6-5.8 5.6H15c-3.3 0-6-2.7-6-6V16Z"
        fill="currentColor"
      />
      {/* Knuckles */}
      <circle cx="12.5" cy="13" r="2.3" fill="currentColor" />
      <circle cx="17" cy="12.4" r="2.4" fill="currentColor" />
      <circle cx="21.5" cy="13" r="2.3" fill="currentColor" />
      {/* Thumb */}
      <path d="M9 17c-1.6-.6-3-.2-3.8 1.1-.4.7 0 1.6.8 1.7L9 20.2V17Z" fill="currentColor" />
    </svg>
  )
}

export function SymbolIcon({ symbol, size }: { symbol: Symbol; size?: number }) {
  switch (symbol) {
    case 'axe':
      return <AxeIcon size={size} />
    case 'arrow':
      return <ArrowIcon size={size} />
    case 'helmet':
      return <HelmetIcon size={size} />
    case 'shield':
      return <ShieldIcon size={size} />
    case 'steal':
      return <StealIcon size={size} />
  }
}

export const SYMBOL_LABEL: Record<Symbol, string> = {
  axe: 'Axe, melee attack',
  arrow: 'Arrow, ranged attack',
  helmet: 'Helmet, blocks axes',
  shield: 'Shield, blocks arrows',
  steal: 'Fist, steals a token',
}
