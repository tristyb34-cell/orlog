// Dice skins control how a die body and its engraved symbol look.
// Rendered with CSS gradients so they stay crisp at any size.

export interface DiceSkin {
  id: string
  name: string
  /** CSS background for the die face. */
  body: string
  /** Colour of the engraved symbol. */
  symbol: string
  /** Colour of a favour-token gem marker. */
  gem: string
  /** Die border colour. */
  border: string
}

export const DICE_SKINS: DiceSkin[] = [
  {
    id: 'bone',
    name: 'Bone',
    body: 'linear-gradient(145deg, #f3ead6 0%, #d8c9aa 100%)',
    symbol: '#3a2a18',
    gem: '#d99a2b',
    border: '#b7a684',
  },
  {
    id: 'carved-wood',
    name: 'Carved Wood',
    body: 'linear-gradient(145deg, #8a5a30 0%, #5e3a1c 100%)',
    symbol: '#2a1708',
    gem: '#f0c24a',
    border: '#3f2611',
  },
  {
    id: 'blackened-iron',
    name: 'Blackened Iron',
    body: 'linear-gradient(145deg, #41464d 0%, #23272d 100%)',
    symbol: '#cdd4dc',
    gem: '#8fd0ff',
    border: '#15181c',
  },
  {
    id: 'gold',
    name: 'Gold',
    body: 'linear-gradient(145deg, #f6d77a 0%, #c79a32 100%)',
    symbol: '#4a3408',
    gem: '#7a4a12',
    border: '#9a7420',
  },
  {
    id: 'jade',
    name: 'Jade',
    body: 'linear-gradient(145deg, #5fae8a 0%, #2f7a5c 100%)',
    symbol: '#0e2c20',
    gem: '#f3e7a8',
    border: '#1d4736',
  },
  {
    id: 'bloodstone',
    name: 'Bloodstone',
    body: 'linear-gradient(145deg, #8e2b2b 0%, #4f1414 100%)',
    symbol: '#f3d9a8',
    gem: '#f0c24a',
    border: '#2e0c0c',
  },
  {
    id: 'frostglass',
    name: 'Frostglass',
    body: 'linear-gradient(145deg, #cfeefc 0%, #8cc4dd 100%)',
    symbol: '#16384a',
    gem: '#3a83a8',
    border: '#6fa3bb',
  },
]

export const DEFAULT_DICE_ID = 'bone'

export function diceSkinById(id: string): DiceSkin {
  return DICE_SKINS.find((d) => d.id === id) ?? DICE_SKINS[0]
}
