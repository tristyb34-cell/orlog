import { FAVOURS } from '../engine/favours'
import type { FavourId, PlayerState } from '../engine/types'

interface Props {
  player: PlayerState
  onSet: (id: FavourId, tier: number) => void
  onRemove: (id: FavourId) => void
}

export function FavourBar({ player, onSet, onRemove }: Props) {
  const spent = player.activated.reduce((sum, a) => sum + FAVOURS[a.id].costs[a.tier], 0)

  return (
    <div className="flex flex-col gap-2">
      {player.loadout.map((id) => {
        const fav = FAVOURS[id]
        const active = player.activated.find((a) => a.id === id)
        const activeTier = active ? active.tier : -1
        // Tokens available for this favour = bank minus what other favours cost.
        const otherSpend = spent - (active ? fav.costs[active.tier] : 0)
        const available = player.tokens - otherSpend

        return (
          <div
            key={id}
            role="radiogroup"
            aria-label={`${fav.name}: ${fav.blurb}`}
            className="rounded-xl p-2.5"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
          >
            <div className="mb-1.5 flex items-baseline justify-between gap-2">
              <span className="font-display font-semibold" style={{ color: 'var(--text)' }}>
                {fav.name}
              </span>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {activeTier >= 0 ? fav.effectText(activeTier) : 'not active'}
              </span>
            </div>
            <div className="flex gap-1.5">
              {/* None option */}
              <button
                type="button"
                role="radio"
                aria-checked={activeTier === -1}
                aria-label="Do not activate"
                onClick={() => onRemove(id)}
                className="flex-1 rounded-lg py-2 text-sm font-medium"
                style={tierStyle(activeTier === -1, false)}
              >
                None
              </button>
              {[0, 1, 2].map((tier) => {
                const cost = fav.costs[tier]
                const affordable = cost <= available
                const on = activeTier === tier
                return (
                  <button
                    key={tier}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={`Level ${tier + 1}, ${cost} tokens`}
                    disabled={!affordable && !on}
                    onClick={() => onSet(id, tier)}
                    className="flex-1 rounded-lg py-2 text-sm font-medium disabled:opacity-30"
                    style={tierStyle(on, true)}
                  >
                    <span className="font-display">{['I', 'II', 'III'][tier]}</span>
                    <span className="block text-[10px] opacity-80">{cost}◆</span>
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function tierStyle(on: boolean, accentWhenOn: boolean): React.CSSProperties {
  if (on) {
    return {
      background: accentWhenOn ? 'var(--accent)' : 'rgba(0,0,0,0.45)',
      color: accentWhenOn ? 'var(--on-accent)' : 'var(--text)',
      border: '2px solid var(--accent)',
    }
  }
  return {
    background: 'rgba(0,0,0,0.3)',
    color: 'var(--text)',
    border: '2px solid var(--border)',
  }
}
