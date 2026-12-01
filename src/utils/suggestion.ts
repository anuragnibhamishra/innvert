import type { PageTone, ThemeId } from '../types'

export interface Suggestion {
  key: string
  theme: ThemeId
  message: string
}

/** Suggests a better theme for the detected page tone. The user decides whether to apply it. */
export function getSuggestion(tone: PageTone | undefined, theme: ThemeId): Suggestion | null {
  if (tone === 'light' && theme === 'original') {
    return { key: 'light-invert', theme: 'inverted', message: 'This page has a bright background. Switch to Inverted for night reading?' }
  }
  if (tone === 'dark' && theme === 'inverted') {
    return { key: 'dark-original', theme: 'original', message: 'This page is already dark, so inverting makes it bright. Switch to Original?' }
  }
  if (tone === 'mixed' && theme === 'inverted') {
    return { key: 'mixed-dim', theme: 'dim', message: 'This page mixes light and dark areas. Dim may look more natural than full inversion.' }
  }
  return null
}
