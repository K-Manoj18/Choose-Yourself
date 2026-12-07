export interface ActivityVisual {
  icon: string
  color: string
  pastelBg: string
  pastelBgDark: string
  pastelBorderDark: string
  badgeBg: string
  labelColor: string
}

const PALETTES: Record<string, Omit<ActivityVisual, 'icon'>> = {
  orange: {
    color: '#FF6B35',
    pastelBg: '#FFFFFF',
    pastelBgDark: '#262626',
    pastelBorderDark: '#363636',
    badgeBg: 'rgba(255, 107, 53, 0.14)',
    labelColor: '#FF6B35'
  },
  charcoal: {
    color: '#171717',
    pastelBg: '#FFFFFF',
    pastelBgDark: '#262626',
    pastelBorderDark: '#363636',
    badgeBg: 'rgba(163, 163, 163, 0.16)',
    labelColor: '#FF8A5B'
  },
  warm: {
    color: '#E85A24',
    pastelBg: '#FFFFFF',
    pastelBgDark: '#262626',
    pastelBorderDark: '#363636',
    badgeBg: 'rgba(255, 138, 91, 0.16)',
    labelColor: '#E85A24'
  }
}

const TITLE_ICON_RULES: Array<{ keywords: string[]; icon: string; palette: keyof typeof PALETTES }> = [
  { keywords: ['run', 'jog', 'sprint', 'marathon', 'cardio'], icon: '🏃', palette: 'orange' },
  { keywords: ['walk', 'steps', 'hike'], icon: '🚶', palette: 'orange' },
  { keywords: ['swim', 'pool'], icon: '🏊', palette: 'warm' },
  { keywords: ['bike', 'cycle', 'cycling'], icon: '🚴', palette: 'orange' },
  { keywords: ['workout', 'gym', 'lift', 'exercise', 'pushup', 'squat', 'fitness'], icon: '🏋️', palette: 'orange' },
  { keywords: ['yoga', 'stretch', 'meditat', 'breath', 'mindful'], icon: '🧘', palette: 'charcoal' },
  { keywords: ['wake', 'alarm', 'morning'], icon: '⏰', palette: 'warm' },
  { keywords: ['sleep', 'bed', 'nap', 'rest'], icon: '🌙', palette: 'charcoal' },
  { keywords: ['water', 'hydrat'], icon: '💧', palette: 'charcoal' },
  { keywords: ['cook', 'food', 'eat', 'meal', 'lunch', 'dinner', 'breakfast', 'coffee'], icon: '🍱', palette: 'warm' },
  { keywords: ['read', 'book', 'page', 'novel', 'article'], icon: '📚', palette: 'charcoal' },
  { keywords: ['study', 'learn', 'homework', 'revision', 'exam', 'class', 'course'], icon: '🎓', palette: 'orange' },
  { keywords: ['write', 'journal', 'diary', 'notes'], icon: '✍️', palette: 'charcoal' },
  { keywords: ['code', 'program', 'build', 'dev', 'project', 'work', 'task'], icon: '💻', palette: 'orange' },
  { keywords: ['movie', 'film', 'watch', 'show', 'cinema'], icon: '🎬', palette: 'warm' },
  { keywords: ['game', 'chess', 'play', 'xbox', 'ps5'], icon: '🎮', palette: 'warm' },
  { keywords: ['music', 'guitar', 'piano', 'sing', 'practice'], icon: '🎸', palette: 'warm' },
  { keywords: ['plant', 'garden', 'clean', 'tidy', 'laundry', 'room'], icon: '🌱', palette: 'charcoal' },
  { keywords: ['travel', 'trip', 'flight'], icon: '✈️', palette: 'charcoal' }
]

export function getActivityIcon(name: string, category?: string | null, icon?: string | null): string {
  if (icon && icon.trim()) return icon
  const haystack = `${name || ''} ${category || ''}`.toLowerCase()
  for (const rule of TITLE_ICON_RULES) {
    if (rule.keywords.some((kw) => haystack.includes(kw))) return rule.icon
  }
  return '✦'
}

export function getActivityVisual(name: string, category?: string | null, icon?: string | null, color?: string | null): ActivityVisual {
  const haystack = `${name || ''} ${category || ''}`.toLowerCase()
  let resolvedIcon = icon && icon.trim() ? icon : ''
  let key: keyof typeof PALETTES | null = null

  for (const rule of TITLE_ICON_RULES) {
    if (rule.keywords.some((kw) => haystack.includes(kw))) {
      if (!resolvedIcon) resolvedIcon = rule.icon
      key = rule.palette
      break
    }
  }

  if (!resolvedIcon) resolvedIcon = '✦'
  if (!key) {
    const keys = Object.keys(PALETTES)
    const hash = Array.from((name || '').toLowerCase()).reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
    key = keys[hash % keys.length] as keyof typeof PALETTES
  }

  const palette = PALETTES[key]
  if (color && color.trim()) {
    return { ...palette, icon: resolvedIcon, color }
  }
  return { ...palette, icon: resolvedIcon }
}

export function getActivityColor(name: string, category?: string | null, color?: string | null): string {
  return getActivityVisual(name, category, null, color).color
}
