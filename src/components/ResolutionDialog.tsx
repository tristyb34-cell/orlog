import { useEffect, useRef } from 'react'
import type { RoundResult, SideResult } from '../engine/resolve'

interface Props {
  result: RoundResult
  nameP0: string
  nameP1: string
  onContinue: () => void
}

function sideSentence(name: string, s: SideResult): string {
  const parts: string[] = [`${name} dealt ${s.damageDealt} damage`]
  if (s.healed > 0) parts.push(`healed ${s.healed}`)
  if (s.tokensStolen > 0) parts.push(`stole ${s.tokensStolen} tokens`)
  if (s.tokensGained > 0) parts.push(`gained ${s.tokensGained} tokens`)
  return parts.join(', ')
}

export function ResolutionDialog({ result, nameP0, nameP1, onContinue }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const continueBtn = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const dlg = ref.current
    if (dlg && !dlg.open) dlg.showModal()
    continueBtn.current?.focus()
  }, [])

  const summary = `${sideSentence(nameP0, result.sides[0])}. ${sideSentence(
    nameP1,
    result.sides[1],
  )}. Health now: ${nameP0} ${result.healthAfter[0]}, ${nameP1} ${result.healthAfter[1]}.`

  return (
    <dialog
      ref={ref}
      aria-label={`Round resolved. ${summary}`}
      onCancel={(e) => {
        e.preventDefault()
        onContinue()
      }}
      className="m-auto w-[92%] max-w-[440px] rounded-2xl p-0"
      style={{ background: 'transparent', color: 'var(--text)', border: 'none' }}
    >
      <div
        className="rounded-2xl p-5"
        style={{ background: 'rgba(18,14,9,0.97)', border: '2px solid var(--accent)' }}
      >
        <h2 className="font-display mb-4 text-center text-2xl" style={{ color: 'var(--accent)' }}>
          Round Resolved
        </h2>

        <div className="flex flex-col gap-3">
          {[0, 1].map((i) => {
            const s = result.sides[i]
            const name = i === 0 ? nameP0 : nameP1
            return (
              <div key={i} className="rounded-xl p-3" style={{ background: 'rgba(0,0,0,0.35)' }}>
                <div className="mb-1 flex items-center justify-between">
                  <span className="font-display font-semibold">{name}</span>
                  <span className="tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    {result.healthAfter[i]} HP
                  </span>
                </div>
                <ul className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  <li>Dealt {s.damageDealt} damage</li>
                  {s.healed > 0 && <li>Healed {s.healed}</li>}
                  {s.tokensStolen > 0 && <li>Stole {s.tokensStolen} tokens</li>}
                  {s.tokensGained > 0 && <li>Gained {s.tokensGained} tokens</li>}
                  {s.favourLines.map((line, j) => (
                    <li key={j} style={{ color: 'var(--accent)' }}>
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>

        <button
          ref={continueBtn}
          type="button"
          onClick={onContinue}
          className="mt-5 w-full rounded-xl py-3 text-lg font-semibold active:scale-95"
          style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
        >
          Continue
        </button>
      </div>
    </dialog>
  )
}
