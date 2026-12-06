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
  violet: {
    color: '#6246EA',
    pastelBg: '#F4F1FF',
    pastelBgDark: 'rgba(98, 70, 234, 0.14)',
    pastelBorderDark: 'rgba(167, 139, 250, 0.25)',
    badgeBg: '#E7E1FF',
    labelColor: '#6246EA'
  },
  sky: {
    color: '#2563EB',
    pastelBg: '#EEF6FF',
    pastelBgDark: 'rgba(59, 130, 246, 0.14)',
    pastelBorderDark: 'rgba(96, 165, 250, 0.24)',
    badgeBg: '#DCEBFF',
    labelColor: '#2563EB'
  },
  pink: {
    color: '#DB2777',
    pastelBg: '#FDF0F7',
    pastelBgDark: 'rgba(236, 72, 153, 0.13)',
    pastelBorderDark: 'rgba(244, 114, 182, 0.24)',
    badgeBg: '#FCE0EE',
    labelColor: '#DB2777'
  },
  peach: {
    color: '#EA580C',
    pastelBg: '#FFF4ED',
    pastelBgDark: 'rgba(249, 115, 22, 0.14)',
    pastelBorderDark: 'rgba(251, 146, 60, 0.24)',
    badgeBg: '#FFE5D3',
    labelColor: '#EA580C'
  },
  mint: {
    color: '#059669',
    pastelBg: '#ECFDF5',
    pastelBgDark: 'rgba(16, 185, 129, 0.13)',
    pastelBorderDark: 'rgba(52, 211, 153, 0.24)',
    badgeBg: '#D1FAE5',
    labelColor: '#059669'
  }
}

export function getActivityIcon(name: string, category?: string | null, icon?: string | null): string {
  if (icon && icon.trim()) return icon
  const n = (name || '').toLowerCase()
  const c = (category || '').toLowerCase()
  if (c.includes('run') || n.includes('run') || n.includes('walk') || n.includes('jog')) return '🏃'
  if (c.includes('workout') || n.includes('workout') || n.includes('gym') || n.includes('exercise')) return '🏋️'
  if (c.includes('morning') || n.includes('wake') || n.includes('alarm')) return '⏰'
  if (c.includes('food') || n.includes('eat') || n.includes('water') || n.includes('cook')) return '🍱'
  if (c.includes('study') || n.includes('read') || n.includes('book') || n.includes('study')) return '📚'
  if (n.includes('movie') || n.includes('film') || n.includes('watch')) return '🎬'
  if (n.includes('game') || n.includes('chess') || n.includes('play')) return '🎮'
  if (c.includes('work') || n.includes('code') || n.includes('project')) return '💻'
  return '✦'
}

export function getActivityVisual(name: string, category?: string | null, icon?: string | null, color?: string | null): ActivityVisual {
  const resolvedIcon = getActivityIcon(name, category, icon)
  const n = (name || '').toLowerCase()
  const c = (category || '').toLowerCase()

  let key: keyof typeof PALETTES = 'violet'
  if (c.includes('run') || n.includes('run') || n.includes('walk') || n.includes('jog')) key = 'sky'
  else if (c.includes('workout') || n.includes('workout') || n.includes('gym') || n.includes('exercise')) key = 'peach'
  else if (c.includes('morning') || n.includes('wake') || n.includes('alarm')) key = 'peach'
  else if (c.includes('food') || n.includes('eat') || n.includes('water') || n.includes('cook')) key = 'pink'
  else if (n.includes('movie') || n.includes('film') || n.includes('game') || n.includes('music')) key = 'pink'
  else if (n.includes('plant') || n.includes('meditat') || n.includes('yoga') || n.includes('health')) key = 'mint'
  else if (c.includes('study') || c.includes('work') || n.includes('read') || n.includes('code')) key = 'violet'
  else {
    // Deterministic variety for arbitrary custom activity names
    const keys = Object.keys(PALETTES)
    const hash = Array.from(n).reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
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
