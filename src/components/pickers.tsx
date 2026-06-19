import { FAVOURS } from '../engine/favours'
import type { FavourId } from '../engine/types'
import type { BoardTheme } from '../themes/boards'
import type { DiceSkin } from '../themes/dice'
import { Die } from './Die'

const MAX_FAVOURS = 3

/** Pick exactly three god favours. Cards are checkboxes; capped extras stay
 *  focusable via aria-disabled so a SR user can review and swap them. */
export function FavourPicker({
  legend,
  selected,
  onChange,
}: {
  legend: string
  selected: FavourId[]
  onChange: (next: FavourId[]) => void
}) {
  const capped = selected.length >= MAX_FAVOURS
  const ids = Object.keys(FAVOURS) as FavourId[]

  function toggle(id: FavourId) {
    if (selected.includes(id)) {
      onChange(selected.filter((x) => x !== id))
    } else if (!capped) {
      onChange([...selected, id])
    }
  }

  return (
    <fieldset className="border-0 p-0">
      <legend className="font-display mb-1 text-lg" style={{ color: 'var(--text)' }}>
        {legend}
      </legend>
      <p aria-live="polite" className="mb-3 text-sm" style={{ color: 'var(--text-muted)' }}>
        {selected.length} of {MAX_FAVOURS} chosen
      </p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {ids.map((id) => {
          const fav = FAVOURS[id]
          const isOn = selected.includes(id)
          const disabled = capped && !isOn
          return (
            <button
              key={id}
              type="button"
              role="checkbox"
              aria-checked={isOn}
              aria-disabled={disabled}
              aria-label={`${fav.name}. ${fav.effectText(0)}. Costs from ${fav.costs[0]} tokens`}
              onClick={() => toggle(id)}
              className="flex flex-col rounded-xl p-3 text-left transition"
              style={{
                background: 'var(--surface)',
                border: isOn ? '2px solid var(--accent)' : '2px solid var(--border)',
                opacity: disabled ? 0.5 : 1,
                minHeight: 44,
              }}
            >
              <span className="flex items-center justify-between">
                <span className="font-display font-semibold" style={{ color: 'var(--text)' }}>
                  {fav.name}
                </span>
                <span aria-hidden="true" className="text-lg" style={{ color: 'var(--accent)' }}>
                  {isOn ? '✓' : '+'}
                </span>
              </span>
              <span className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
                {fav.effectText(0)}
              </span>
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

export function BoardPicker({
  boards,
  value,
  onChange,
}: {
  boards: BoardTheme[]
  value: string
  onChange: (id: string) => void
}) {
  return (
    <div role="radiogroup" aria-label="Board theme" className="flex gap-3 overflow-x-auto pb-2">
      {boards.map((b) => {
        const on = b.id === value
        return (
          <button
            key={b.id}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={`${b.name} board. ${b.description}`}
            onClick={() => onChange(b.id)}
            className="flex shrink-0 flex-col items-center gap-1"
            style={{ minWidth: 64 }}
          >
            <span
              className="grid h-12 w-12 place-items-center rounded-lg"
              style={{ background: b.bg, border: on ? '3px solid #ffe9a8' : '2px solid var(--border)', boxShadow: on ? '0 0 0 3px rgba(0,0,0,0.6)' : 'none' }}
            >
              {on && <span aria-hidden="true" style={{ color: '#fff', textShadow: '0 1px 3px #000' }}>✓</span>}
            </span>
            <span className="text-xs" style={{ color: 'var(--text)' }}>
              {b.name}
            </span>
          </button>
        )
      })}
    </div>
  )
}

export function DicePicker({
  skins,
  value,
  onChange,
}: {
  skins: DiceSkin[]
  value: string
  onChange: (id: string) => void
}) {
  return (
    <div role="radiogroup" aria-label="Dice skin" className="flex gap-3 overflow-x-auto pb-2">
      {skins.map((s) => {
        const on = s.id === value
        return (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={`${s.name} dice`}
            onClick={() => onChange(s.id)}
            className="flex shrink-0 flex-col items-center gap-1"
            style={{ minWidth: 64 }}
          >
            <span
              className="grid place-items-center rounded-lg p-0.5"
              style={{ border: on ? '3px solid #ffe9a8' : '2px solid transparent', boxShadow: on ? '0 0 0 3px rgba(0,0,0,0.6)' : 'none' }}
            >
              <Die die={{ faceIndex: 0, kept: false }} skin={s} size={40} />
            </span>
            <span className="text-xs" style={{ color: 'var(--text)' }}>
              {s.name}
            </span>
          </button>
        )
      })}
    </div>
  )
}
