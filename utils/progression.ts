// Choose Yourself — progression engine.
// XP is always derived from real completion history, never stored as a mutable counter.
// This means undo automatically removes XP and duplicate completions cannot grant XP twice.

export const XP_PER_COMPLETION = 20

export const STREAK_MILESTONES = [
  { days: 7, bonus: 100 },
  { days: 30, bonus: 400 },
  { days: 100, bonus: 1500 }
] as const

export interface PlayerActivityStat {
  total_completions: number
  longest_streak: number
  current_streak?: number
}

export interface RankInfo {
  name: string
  tier: number
}

export interface PlayerProgress {
  xp: number
  level: number
  rank: string
  rankTier: number
  xpIntoLevel: number
  xpForNextLevel: number
  xpToNextLevel: number
  progressPercent: number
  nextLevelXp: number
  completionXp: number
  milestoneXp: number
  totalCompletions: number
  activityCount: number
}

export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  unlocked: boolean
  progress: number
  goal: number
}

const RANKS: Array<{ minLevel: number; name: string }> = [
  { minLevel: 1, name: 'Initiate' },
  { minLevel: 3, name: 'Wayfinder' },
  { minLevel: 5, name: 'Sentinel' },
  { minLevel: 8, name: 'Vanguard' },
  { minLevel: 12, name: 'Ascendant' },
  { minLevel: 17, name: 'Architect' },
  { minLevel: 25, name: 'Transcendent' }
]

/** Total XP required to reach a level. Level 1 starts at 0 XP. */
export function xpForLevel(level: number): number {
  if (level <= 1) return 0
  return 100 * (level - 1) ** 2
}

/** Inverse of xpForLevel, floored to the current level. */
export function levelForXp(xp: number): number {
  if (xp <= 0) return 1
  return Math.floor(Math.sqrt(xp / 100)) + 1
}

export function rankForLevel(level: number): RankInfo {
  let tier = 0
  for (let i = 0; i < RANKS.length; i++) {
    if (level >= RANKS[i].minLevel) tier = i
  }
  return { name: RANKS[tier].name, tier }
}

/** XP awarded for streak milestones, counted once per activity per threshold. */
export function milestoneXpFor(stats: PlayerActivityStat[]): number {
  let total = 0
  for (const stat of stats) {
    for (const milestone of STREAK_MILESTONES) {
      if (stat.longest_streak >= milestone.days) total += milestone.bonus
    }
  }
  return total
}

export function playerProgress(stats: PlayerActivityStat[]): PlayerProgress {
  const totalCompletions = stats.reduce((sum, s) => sum + Math.max(0, s.total_completions), 0)
  const completionXp = totalCompletions * XP_PER_COMPLETION
  const milestoneXp = milestoneXpFor(stats)
  const xp = completionXp + milestoneXp
  const level = levelForXp(xp)
  const rank = rankForLevel(level)
  const currentLevelXp = xpForLevel(level)
  const nextLevelXp = xpForLevel(level + 1)
  const xpIntoLevel = Math.max(0, xp - currentLevelXp)
  const xpForNextLevel = Math.max(1, nextLevelXp - currentLevelXp)
  const progressPercent = Math.min(100, Math.round((xpIntoLevel / xpForNextLevel) * 100))

  return {
    xp,
    level,
    rank: rank.name,
    rankTier: rank.tier,
    xpIntoLevel,
    xpForNextLevel,
    xpToNextLevel: Math.max(0, nextLevelXp - xp),
    progressPercent,
    nextLevelXp,
    completionXp,
    milestoneXp,
    totalCompletions,
    activityCount: stats.length
  }
}

export function buildAchievements(stats: PlayerActivityStat[]): Achievement[] {
  const totalCompletions = stats.reduce((sum, s) => sum + Math.max(0, s.total_completions), 0)
  const bestStreak = stats.reduce((best, s) => Math.max(best, s.longest_streak || 0), 0)
  const activeStreaks = stats.filter((s) => (s.current_streak || 0) > 0).length
  const activityCount = stats.length

  const defs: Array<Omit<Achievement, 'unlocked' | 'progress'>> = [
    {
      id: 'first-step',
      title: 'First Step',
      description: 'Complete your first quest.',
      icon: '◈',
      goal: 1
    },
    {
      id: 'momentum',
      title: 'Momentum',
      description: 'Reach a 7-day streak on any quest.',
      icon: '⟁',
      goal: 7
    },
    {
      id: 'dedicated',
      title: 'Dedicated',
      description: 'Reach a 30-day streak.',
      icon: '✦',
      goal: 30
    },
    {
      id: 'centurion',
      title: 'Centurion',
      description: 'Reach a 100-day streak.',
      icon: '✧',
      goal: 100
    },
    {
      id: 'constellation',
      title: 'Constellation',
      description: 'Keep 3 active streaks at once.',
      icon: '❖',
      goal: 3
    },
    {
      id: 'explorer',
      title: 'Explorer',
      description: 'Create 5 quests of your own.',
      icon: '⌁',
      goal: 5
    },
    {
      id: 'veteran',
      title: 'Veteran',
      description: 'Log 100 total completions.',
      icon: '⬢',
      goal: 100
    }
  ]

  return defs.map((def) => {
    let progress = 0
    if (def.id === 'first-step' || def.id === 'veteran') progress = totalCompletions
    else if (def.id === 'momentum' || def.id === 'dedicated' || def.id === 'centurion') progress = bestStreak
    else if (def.id === 'constellation') progress = activeStreaks
    else if (def.id === 'explorer') progress = activityCount

    return {
      ...def,
      progress: Math.min(progress, def.goal),
      unlocked: progress >= def.goal
    }
  })
}
