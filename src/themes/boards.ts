// Board themes paint the whole play area. Each is original Norse-flavoured art
// built from CSS gradients (no ripped game assets). Colours are tuned for
// readability and AA contrast against the panel text.

export interface BoardTheme {
  id: string
  name: string
  description: string
  /** Full-area background (CSS background value). */
  bg: string
  /** Primary accent for buttons / highlights. */
  accent: string
  /** Readable text on the accent colour. */
  onAccent: string
  /** Translucent panel surface. */
  surface: string
  /** Panel border. */
  border: string
  /** Main text colour. */
  text: string
  /** Muted/secondary text. */
  textMuted: string
}

export const BOARDS: BoardTheme[] = [
  {
    id: 'mead-hall',
    name: 'Mead Hall',
    description: 'Firelight on old oak.',
    bg: 'radial-gradient(circle at 50% 18%, #5a3a1d 0%, #3a2412 45%, #1c1109 100%)',
    accent: '#e0a13a',
    onAccent: '#231405',
    surface: 'rgba(40, 26, 14, 0.72)',
    border: 'rgba(224, 161, 58, 0.35)',
    text: '#f6e7cf',
    textMuted: '#c9a98c',
  },
  {
    id: 'frozen-fjord',
    name: 'Frozen Fjord',
    description: 'Still water under a cold sky.',
    bg: 'radial-gradient(circle at 50% 15%, #2b5d78 0%, #0c2233 60%, #06121c 100%)',
    accent: '#7fd4f0',
    onAccent: '#04212e',
    surface: 'rgba(14, 38, 54, 0.72)',
    border: 'rgba(127, 212, 240, 0.32)',
    text: '#e6f6ff',
    textMuted: '#9cc3d6',
  },
  {
    id: 'battlefield-dusk',
    name: 'Battlefield Dusk',
    description: 'Blood and gold at sundown.',
    bg: 'radial-gradient(circle at 50% 20%, #7a2f23 0%, #441a18 45%, #1a0c0a 100%)',
    accent: '#f0a637',
    onAccent: '#2a0f08',
    surface: 'rgba(48, 20, 16, 0.74)',
    border: 'rgba(240, 166, 55, 0.3)',
    text: '#ffe9d6',
    textMuted: '#d3a48f',
  },
  {
    id: 'asgard',
    name: 'Asgard',
    description: 'Halls of the gods, gilded and bright.',
    bg: 'radial-gradient(circle at 50% 12%, #caa24a 0%, #6e5320 40%, #2c2110 100%)',
    accent: '#ffe08a',
    onAccent: '#2c2008',
    surface: 'rgba(58, 44, 18, 0.72)',
    border: 'rgba(255, 224, 138, 0.4)',
    text: '#fff6df',
    textMuted: '#d8c293',
  },
  {
    id: 'helheim',
    name: 'Helheim',
    description: 'The cold green glow of the dead.',
    bg: 'radial-gradient(circle at 50% 18%, #1c4a3f 0%, #0f2b27 45%, #06140f 100%)',
    accent: '#5fe0a8',
    onAccent: '#042018',
    surface: 'rgba(12, 36, 30, 0.74)',
    border: 'rgba(95, 224, 168, 0.3)',
    text: '#e2fff2',
    textMuted: '#94c7b3',
  },
  {
    id: 'stormcoast',
    name: 'Stormcoast',
    description: 'Slate seas and a lightning sky.',
    bg: 'radial-gradient(circle at 50% 16%, #3a4a63 0%, #1f2a3d 45%, #0a0f18 100%)',
    accent: '#8fb4ff',
    onAccent: '#0a1426',
    surface: 'rgba(20, 28, 42, 0.74)',
    border: 'rgba(143, 180, 255, 0.32)',
    text: '#e9f0ff',
    textMuted: '#a3b3cf',
  },
  {
    id: 'forest-shrine',
    name: 'Forest Shrine',
    description: 'Moss, mist, and old runes.',
    bg: 'radial-gradient(circle at 50% 18%, #3c5526 0%, #233515 45%, #0e1708 100%)',
    accent: '#b6d96a',
    onAccent: '#1a2608',
    surface: 'rgba(28, 42, 18, 0.74)',
    border: 'rgba(182, 217, 106, 0.32)',
    text: '#f0ffdf',
    textMuted: '#b3c894',
  },
]

export const DEFAULT_BOARD_ID = 'mead-hall'

export function boardById(id: string): BoardTheme {
  return BOARDS.find((b) => b.id === id) ?? BOARDS[0]
}
