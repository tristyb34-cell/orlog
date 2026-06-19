# Orlog — Design Contract

Mobile-first Norse dice duel. React 19 + TS + Vite + Tailwind v4 + framer-motion.

## Layout
- Single viewport-height column. Opponent panel top, your panel bottom. Centre = dice/resolution.
- Touch targets: dice 48×48, swatches/favour tiers 44×44 min, ≥8px gaps.
- Max content width 480px, centred, so it reads as a phone game on desktop too.

## Theming (data-driven)
- `themes/boards.ts` — 7 board themes. Each sets background gradient, accent, onAccent, surface, border, text, textMuted.
- `themes/dice.ts` — 7 dice skins. Each sets body gradient, symbol colour, gem colour, border.
- Applied via CSS custom properties on the game root; components read `var(--accent)` etc.
- **Body text sits on solid `surface`, never directly on the gradient.** Gradient is decoration only.

## Accessibility (WCAG 2.2 AA — non-negotiable, see checklist below)
- Dice: `<button aria-pressed>`, name = symbol (+ "favour token"), each tabbable, SVG `aria-hidden`.
- Kept/selected state shown by border + corner glyph, never colour alone (1.4.1).
- Three persistent live regions at root: `polite` status, `role="log"` AI narration, `role="alert"` game-over. Imperative `announce()` helper.
- Resolution = one composed outcome sentence with HP totals, announced once.
- Resolution overlay = native `<dialog>` + `showModal()` (focus trap + Escape free).
- Screen transitions focus the new screen's `<h_ tabindex="-1">`. `AnimatePresence mode="wait"`, `MotionConfig reducedMotion="user"`.
- Roll button: visible `Roll (n left)` text; move focus to Lock in BEFORE disabling at 0.
- Favour tiers: `radiogroup`/`radio` + `aria-checked`, cost in label, native-disable unaffordable (never the active tier).
- Pick-3 favours: `group` of `checkbox` cards, `aria-disabled` at cap (stay focusable), live count.
- Difficulty: `fieldset`/`legend` + native radios. Hotseat: `button role="switch" aria-checked`.
- Contrast: muted text 4.5:1 on its surface; borders/health-fill/dice-symbol 3:1. Double focus ring (gold outline + dark box-shadow) so it clears 3:1 on every theme.
- `prefers-reduced-motion`: dice settle instantly, overlay fades only, no idle loops.

## Motion
- Dice roll: short tumble then settle (~500ms), instant under reduced-motion.
- Health bar: ~600ms ease drain, ≤100ms under reduced-motion.
- Screen/overlay: fade + slight rise.

## Type
- Display serif (`--font-display`, Cinzel) for titles/god names. System sans for body/UI.
