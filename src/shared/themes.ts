import type { Theme } from './types'

export interface ThemePreset {
  id: string
  name: string
  theme: Theme
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'sunset-beach',
    name: 'Sunset Beach',
    theme: {
      bgColor: '#f8edd0',
      accentColor: '#dca73c',
      textColor: '#3b2a16',
      fontFamily: 'Inter',
      decorations: 'circles'
    }
  },
  {
    id: 'neon-night',
    name: 'Neon Night',
    theme: {
      bgColor: '#0a0a18',
      accentColor: '#ff2bd6',
      textColor: '#eaeaff',
      fontFamily: 'Inter',
      decorations: 'none'
    }
  },
  {
    id: 'forest',
    name: 'Forest',
    theme: {
      bgColor: '#11321f',
      accentColor: '#71c98a',
      textColor: '#e6f5ec',
      fontFamily: 'Inter',
      decorations: 'circles'
    }
  }
]

export function themesMatch(a: Theme, b: Theme): boolean {
  return (
    a.bgColor === b.bgColor &&
    a.accentColor === b.accentColor &&
    a.textColor === b.textColor &&
    a.fontFamily === b.fontFamily &&
    (a.decorations ?? 'circles') === (b.decorations ?? 'circles')
  )
}

export function findMatchingPreset(theme: Theme): ThemePreset | undefined {
  return THEME_PRESETS.find((p) => themesMatch(p.theme, theme))
}
