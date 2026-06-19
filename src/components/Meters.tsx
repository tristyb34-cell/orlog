import { motion } from 'framer-motion'

export function HealthBar({
  name,
  value,
  max,
}: {
  name: string
  value: number
  max: number
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  // Fill hue shifts green -> amber -> red as health drops.
  const hue = (pct / 100) * 120
  return (
    <div role="img" aria-label={`${name}: ${value} of ${max} health`} aria-live="off" className="w-full">
      <div className="mb-1 flex items-baseline justify-between">
        <span className="font-display truncate text-lg" style={{ color: 'var(--text)' }}>
          {name}
        </span>
        <span className="font-display text-sm font-semibold tabular-nums" style={{ color: 'var(--text)' }}>
          {value}
          <span style={{ color: 'var(--text-muted)' }}> / {max}</span>
        </span>
      </div>
      {/* Metal-framed health track with segment ticks. */}
      <div
        className="relative h-4 w-full overflow-hidden rounded-full"
        style={{
          background: 'rgba(0,0,0,0.55)',
          border: '1px solid var(--border)',
          boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.6)',
        }}
      >
        <motion.div
          className="h-full rounded-full"
          style={{
            background: `linear-gradient(180deg, hsl(${hue} 80% 58%), hsl(${hue} 75% 38%))`,
            boxShadow: `0 0 8px hsl(${hue} 80% 45% / 0.6)`,
          }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
        {/* Glossy top highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-full"
          style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.25), transparent)' }}
        />
        {/* Segment ticks */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex">
          {Array.from({ length: max }, (_, i) => (
            <span
              key={i}
              className="h-full flex-1"
              style={{ borderRight: i < max - 1 ? '1px solid rgba(0,0,0,0.35)' : 'none' }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

/** A faceted gem cluster showing banked favour tokens. */
export function TokenGems({ value }: { value: number }) {
  const pips = Math.min(value, 8)
  return (
    <span
      className="inline-flex items-center gap-2 rounded-full px-3 py-1"
      style={{
        background: 'rgba(0,0,0,0.3)',
        border: '1px solid var(--border)',
        boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.4)',
      }}
    >
      <span aria-hidden="true" className="flex items-center gap-[3px]">
        {Array.from({ length: 8 }, (_, i) => (
          <span
            key={i}
            className="inline-block rotate-45 rounded-[2px]"
            style={{
              width: 7,
              height: 7,
              background: i < pips ? 'var(--accent)' : 'rgba(255,255,255,0.12)',
              boxShadow: i < pips ? '0 0 5px var(--accent)' : 'none',
            }}
          />
        ))}
      </span>
      <span className="text-sm font-bold tabular-nums" style={{ color: 'var(--text)' }}>
        {value}
      </span>
      <span className="sr-only">favour tokens</span>
    </span>
  )
}
