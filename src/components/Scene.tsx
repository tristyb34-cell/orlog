// Ambient scene layer behind every screen: a slow-rotating rune ring, a warm
// key light, drifting embers and an edge vignette. Purely decorative
// (aria-hidden); honours prefers-reduced-motion via the global CSS rule.

const EMBERS = Array.from({ length: 16 }, (_, i) => i)

function Embers() {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      {EMBERS.map((i) => {
        const left = (i * 61) % 100
        const delay = (i % 8) * 0.9
        const dur = 7 + (i % 5)
        const sizePx = 2 + (i % 3)
        const drift = (i % 2 === 0 ? 1 : -1) * (6 + (i % 4) * 4)
        return (
          <span
            key={i}
            className="absolute rounded-full"
            style={{
              left: `${left}%`,
              bottom: `-10px`,
              width: sizePx,
              height: sizePx,
              background: 'var(--accent)',
              boxShadow: '0 0 6px var(--accent)',
              opacity: 0,
              ['--drift' as string]: `${drift}px`,
              animation: `ember-rise ${dur}s linear ${delay}s infinite`,
            }}
          />
        )
      })}
    </div>
  )
}

function RuneRing() {
  return (
    <div
      aria-hidden="true"
      className="absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2"
      style={{ width: 'min(120vw, 560px)', height: 'min(120vw, 560px)', opacity: 0.12 }}
    >
      <svg viewBox="0 0 200 200" className="h-full w-full" style={{ animation: 'spin-slow 90s linear infinite' }}>
        <circle cx="100" cy="100" r="92" fill="none" stroke="var(--accent)" strokeWidth="0.6" />
        <circle cx="100" cy="100" r="74" fill="none" stroke="var(--accent)" strokeWidth="0.4" />
        {Array.from({ length: 48 }, (_, i) => {
          const a = (i / 48) * Math.PI * 2
          const r1 = 92
          const r2 = i % 4 === 0 ? 82 : 87
          return (
            <line
              key={i}
              x1={100 + Math.cos(a) * r1}
              y1={100 + Math.sin(a) * r1}
              x2={100 + Math.cos(a) * r2}
              y2={100 + Math.sin(a) * r2}
              stroke="var(--accent)"
              strokeWidth="0.6"
            />
          )
        })}
      </svg>
    </div>
  )
}

export function Scene() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
      <RuneRing />
      <div className="pit-glow absolute inset-0" />
      <Embers />
      <div className="vignette absolute inset-0" />
    </div>
  )
}
