import type { ThemeId } from '../types'

export interface ThemeDef {
  id: ThemeId
  label: string
  /** CSS filter applied to the rendered page canvas only (text layer stays untouched). */
  filter: string
  /** Colour of the reading surface behind the pages. */
  backdrop: string
}

export const THEMES: ThemeDef[] = [
  { id: 'original', label: 'Original', filter: 'none', backdrop: '#141414' },
  { id: 'inverted', label: 'Inverted', filter: 'invert(1) hue-rotate(180deg)', backdrop: '#000000' },
  { id: 'sepia', label: 'Sepia', filter: 'sepia(0.55) brightness(0.9) contrast(0.95)', backdrop: '#17130d' },
  { id: 'dim', label: 'Dim', filter: 'brightness(0.68) contrast(0.92)', backdrop: '#0c0c0c' },
]

export const getTheme = (id: string): ThemeDef => THEMES.find((t) => t.id === id) ?? THEMES[1]
