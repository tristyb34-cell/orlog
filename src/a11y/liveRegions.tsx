import { useEffect, useRef } from 'react'

// Three persistent live regions mounted once at app root. They are never
// conditionally unmounted, which avoids the React "empty-then-fill" timing bug
// where a freshly mounted region is not announced. We write textContent
// imperatively via the exported announce() helpers.

let statusEl: HTMLElement | null = null
let logEl: HTMLElement | null = null
let alertEl: HTMLElement | null = null

/** Polite, atomic: turn changes and the round-resolution summary. */
export function announceStatus(message: string) {
  if (!statusEl) return
  statusEl.textContent = ''
  // Re-set on the next frame so identical consecutive messages still fire.
  requestAnimationFrame(() => {
    if (statusEl) statusEl.textContent = message
  })
}

/** role="log": accumulating AI-turn narration (2-3 lines per turn, not per die). */
export function announceLog(message: string) {
  if (!logEl) return
  const line = document.createElement('div')
  line.textContent = message
  logEl.appendChild(line)
  // Keep the log from growing unbounded.
  while (logEl.childElementCount > 30) {
    logEl.removeChild(logEl.firstChild as Node)
  }
}

/** role="alert": assertive, reserved for GAME OVER. */
export function announceAlert(message: string) {
  if (!alertEl) return
  alertEl.textContent = ''
  requestAnimationFrame(() => {
    if (alertEl) alertEl.textContent = message
  })
}

export function LiveRegions() {
  const status = useRef<HTMLDivElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const alert = useRef<HTMLDivElement>(null)

  useEffect(() => {
    statusEl = status.current
    logEl = log.current
    alertEl = alert.current
    return () => {
      statusEl = logEl = alertEl = null
    }
  }, [])

  return (
    <>
      <div ref={status} className="sr-only" aria-live="polite" aria-atomic="true" />
      <div ref={log} className="sr-only" role="log" aria-live="polite" aria-atomic="false" />
      <div ref={alert} className="sr-only" role="alert" />
    </>
  )
}
