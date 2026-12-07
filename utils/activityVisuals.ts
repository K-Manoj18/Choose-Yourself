export type ActivityIconKey =
  | 'run'
  | 'walk'
  | 'swim'
  | 'bike'
  | 'dumbbell'
  | 'yoga'
  | 'alarm'
  | 'moon'
  | 'droplet'
  | 'coffee'
  | 'utensils'
  | 'book'
  | 'graduation'
  | 'pen'
  | 'edit'
  | 'code'
  | 'film'
  | 'gamepad'
  | 'music'
  | 'camera'
  | 'palette'
  | 'leaf'
  | 'home'
  | 'plane'
  | 'car'
  | 'paw'
  | 'heart'
  | 'wallet'
  | 'users'
  | 'briefcase'
  | 'shopping'
  | 'check'
  | 'sparkles'

export interface ActivityVisual {
  icon: ActivityIconKey
  color: string
  pastelBg: string
  pastelBgDark: string
  pastelBorderDark: string
  badgeBg: string
  labelColor: string
}

const PALETTES: Record<'orange' | 'charcoal' | 'warm', Omit<ActivityVisual, 'icon'>> = {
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

const VALID_ICON_KEYS = new Set<ActivityIconKey>([
  'run',
  'walk',
  'swim',
  'bike',
  'dumbbell',
  'yoga',
  'alarm',
  'moon',
  'droplet',
  'coffee',
  'utensils',
  'book',
  'graduation',
  'pen',
  'edit',
  'code',
  'film',
  'gamepad',
  'music',
  'camera',
  'palette',
  'leaf',
  'home',
  'plane',
  'car',
  'paw',
  'heart',
  'wallet',
  'users',
  'briefcase',
  'shopping',
  'check',
  'sparkles'
])

const LEGACY_EMOJI_TO_KEY: Record<string, ActivityIconKey> = {
  '🏃': 'run',
  '🚶': 'walk',
  '🏊': 'swim',
  '🚴': 'bike',
  '🏋️': 'dumbbell',
  '🧘': 'yoga',
  '⏰': 'alarm',
  '🌙': 'moon',
  '💧': 'droplet',
  '☕': 'coffee',
  '🍱': 'utensils',
  '📚': 'book',
  '🎓': 'graduation',
  '✍️': 'pen',
  '💻': 'code',
  '🎬': 'film',
  '🎮': 'gamepad',
  '🎸': 'music',
  '📷': 'camera',
  '🎨': 'palette',
  '🌱': 'leaf',
  '🧹': 'home',
  '✈️': 'plane',
  '🚗': 'car',
  '🐾': 'paw',
  '❤️': 'heart',
  '💰': 'wallet',
  '👥': 'users',
  '💼': 'briefcase',
  '🛒': 'shopping'
}

const EXACT_WORDS = new Set([
  'art', 'app', 'dev', 'git', 'web', 'tea', 'med', 'eat', 'bed', 'nap', 'tv', 'fly', 'abs', 'gym', 'run', 'jog', 'box', 'buy', 'pay', 'mom', 'dad', 'h2o', 'car', 'dog', 'cat', 'pet', 'sew', 'dj', 'mma'
])

interface IconRule {
  keywords: string[]
  fuzzyWords?: string[]
  icon: ActivityIconKey
  palette: keyof typeof PALETTES
}

const TITLE_ICON_RULES: IconRule[] = [
  {
    keywords: ['run', 'running', 'jog', 'jogging', 'sprint', 'marathon', 'cardio', 'treadmill'],
    fuzzyWords: ['running', 'jogging', 'marathon', 'sprint', 'treadmill', 'cardio'],
    icon: 'run',
    palette: 'orange'
  },
  {
    keywords: ['walk', 'step', 'hik', 'trek', 'stroll'],
    fuzzyWords: ['walking', 'hiking', 'trekking', 'stroll'],
    icon: 'walk',
    palette: 'orange'
  },
  {
    keywords: ['swim', 'pool', 'lap'],
    fuzzyWords: ['swimming'],
    icon: 'swim',
    palette: 'warm'
  },
  {
    keywords: ['bik', 'bicycl', 'cycl', 'peloton', 'spin'],
    fuzzyWords: ['biking', 'bicycle', 'cycling'],
    icon: 'bike',
    palette: 'orange'
  },
  {
    keywords: [
      'workout', 'gym', 'lift', 'exercis', 'exceris', 'exersic', 'pushup', 'squat', 'fitness',
      'strength', 'weight', 'crossfit', 'plank', 'calisthen', 'sport', 'aerobic', 'zumba',
      'football', 'soccer', 'basketb', 'tennis', 'cricket', 'badminton', 'volleyball', 'baseball',
      'golf', 'box', 'boxing', 'mma', 'karate', 'judo', 'martial', 'climb', 'boulder', 'rowing', 'danc'
    ],
    fuzzyWords: [
      'exercise', 'exercising', 'workout', 'fitness', 'strength', 'calisthenics',
      'basketball', 'football', 'badminton', 'volleyball', 'cricket', 'tennis', 'dancing', 'sports'
    ],
    icon: 'dumbbell',
    palette: 'orange'
  },
  {
    keywords: ['yoga', 'stretch', 'meditat', 'breath', 'mindful', 'zen', 'pilates', 'relax', 'calm', 'posture'],
    fuzzyWords: ['meditation', 'meditate', 'meditating', 'stretching', 'mindfulness', 'pilates', 'breathing'],
    icon: 'yoga',
    palette: 'charcoal'
  },
  {
    keywords: ['music', 'guitar', 'piano', 'sing', 'vocal', 'drum', 'violin', 'flute', 'band', 'song', 'podcast', 'audiobook', 'audio', 'dj'],
    fuzzyWords: ['music', 'guitar', 'piano', 'singing', 'violin', 'podcast', 'audiobook'],
    icon: 'music',
    palette: 'warm'
  },
  {
    keywords: ['gam', 'chess', 'xbox', 'ps5', 'playstation', 'nintendo', 'switch', 'steam', 'esport', 'valorant', 'minecraft', 'puzzle', 'sudoku', 'crossword', 'play'],
    fuzzyWords: ['gaming', 'gamer', 'chess', 'playstation', 'nintendo', 'puzzle', 'sudoku', 'crossword'],
    icon: 'gamepad',
    palette: 'warm'
  },
  {
    keywords: ['edit', 'proofread', 'montage', 'premiere', 'photoshop', 'retouch'],
    fuzzyWords: ['editing', 'editor', 'proofread', 'montage'],
    icon: 'edit',
    palette: 'orange'
  },
  {
    keywords: ['movi', 'film', 'watch', 'show', 'cinema', 'series', 'netflix', 'anime', 'youtube', 'tv', 'documentary', 'reels', 'stream'],
    fuzzyWords: ['movie', 'movies', 'cinema', 'series', 'netflix', 'youtube', 'documentary'],
    icon: 'film',
    palette: 'warm'
  },
  {
    keywords: ['cod', 'program', 'dev', 'developer', 'software', 'debug', 'git', 'app', 'web', 'algo', 'leetcode', 'python', 'typescript', 'javascript', 'react', 'dsa', 'hackathon', 'typing'],
    fuzzyWords: ['coding', 'programming', 'developer', 'software', 'debugging', 'algorithm', 'hackathon'],
    icon: 'code',
    palette: 'orange'
  },
  {
    keywords: ['stud', 'learn', 'homework', 'revis', 'exam', 'quiz', 'class', 'course', 'lectur', 'school', 'colleg', 'math', 'physics', 'chem', 'biolog', 'scienc', 'duolingo', 'languag', 'flashcard', 'anki', 'vocab', 'spanish', 'french', 'german', 'japan', 'english'],
    fuzzyWords: ['study', 'studying', 'learning', 'homework', 'revision', 'language', 'duolingo', 'science', 'research'],
    icon: 'graduation',
    palette: 'orange'
  },
  {
    keywords: ['read', 'book', 'page', 'novel', 'articl', 'manga', 'comic', 'librar', 'litera'],
    fuzzyWords: ['reading', 'books', 'novel', 'article', 'library'],
    icon: 'book',
    palette: 'charcoal'
  },
  {
    keywords: ['writ', 'journal', 'diary', 'note', 'blog', 'essay', 'draft', 'newsletter', 'copywrit'],
    fuzzyWords: ['writing', 'journal', 'journaling', 'diary', 'notes', 'essay'],
    icon: 'pen',
    palette: 'charcoal'
  },
  {
    keywords: ['paint', 'draw', 'sketch', 'art', 'design', 'figma', 'illustr', 'craft', 'pottery', 'origami', 'calligraph', 'knit', 'crochet', 'sew'],
    fuzzyWords: ['painting', 'drawing', 'sketching', 'design', 'pottery', 'origami', 'calligraphy'],
    icon: 'palette',
    palette: 'warm'
  },
  {
    keywords: ['photo', 'camera', 'video', 'vlog', 'shoot'],
    fuzzyWords: ['photography', 'camera', 'video'],
    icon: 'camera',
    palette: 'charcoal'
  },
  {
    keywords: ['coffe', 'tea', 'espresso', 'matcha', 'latte'],
    fuzzyWords: ['coffee', 'espresso', 'matcha'],
    icon: 'coffee',
    palette: 'warm'
  },
  {
    keywords: ['plant', 'garden', 'flower', 'tree', 'natur', 'outdoor'],
    fuzzyWords: ['plants', 'gardening', 'garden', 'nature', 'outdoor'],
    icon: 'leaf',
    palette: 'charcoal'
  },
  {
    keywords: ['water', 'hydrat', 'drink', 'h2o'],
    fuzzyWords: ['water', 'hydration', 'hydrate', 'drinking'],
    icon: 'droplet',
    palette: 'charcoal'
  },
  {
    keywords: ['cook', 'food', 'eat', 'eating', 'meal', 'lunch', 'dinner', 'breakfast', 'snack', 'bak', 'kitchen', 'diet', 'nutrit', 'protein', 'prep'],
    fuzzyWords: ['cooking', 'baking', 'breakfast', 'dinner', 'kitchen', 'nutrition'],
    icon: 'utensils',
    palette: 'warm'
  },
  {
    keywords: ['sleep', 'bed', 'nap', 'rest', 'night', 'bedtime'],
    fuzzyWords: ['sleeping', 'sleep', 'bedtime'],
    icon: 'moon',
    palette: 'charcoal'
  },
  {
    keywords: ['wak', 'alarm', 'morn', 'early', 'sunris'],
    fuzzyWords: ['waking', 'alarm', 'morning'],
    icon: 'alarm',
    palette: 'warm'
  },
  {
    keywords: ['clean', 'tidy', 'laundr', 'room', 'organiz', 'declutter', 'chore', 'dish', 'hous', 'home', 'vacuum', 'sweep'],
    fuzzyWords: ['cleaning', 'tidying', 'laundry', 'organize', 'declutter', 'chores', 'dishes'],
    icon: 'home',
    palette: 'charcoal'
  },
  {
    keywords: ['dog', 'cat', 'pet', 'pup', 'kitt'],
    fuzzyWords: ['puppy', 'kitten'],
    icon: 'paw',
    palette: 'warm'
  },
  {
    keywords: ['car', 'driv', 'commut', 'road'],
    fuzzyWords: ['driving', 'commute', 'commuting'],
    icon: 'car',
    palette: 'charcoal'
  },
  {
    keywords: ['travel', 'trip', 'flight', 'fly', 'vacat', 'explor'],
    fuzzyWords: ['travel', 'traveling', 'travelling', 'flight', 'vacation'],
    icon: 'plane',
    palette: 'charcoal'
  },
  {
    keywords: ['health', 'vitamin', 'med', 'medicin', 'pill', 'skin', 'dental', 'floss', 'brush', 'teeth', 'therap', 'gratitud', 'pray', 'fasting', 'shower', 'sauna', 'self'],
    fuzzyWords: ['health', 'healthy', 'vitamins', 'medicine', 'skincare', 'therapy', 'gratitude', 'prayer'],
    icon: 'heart',
    palette: 'warm'
  },
  {
    keywords: ['budget', 'financ', 'money', 'sav', 'invest', 'expens', 'bill', 'pay', 'trad', 'crypto', 'tax'],
    fuzzyWords: ['budget', 'budgeting', 'finance', 'saving', 'savings', 'investing', 'expense'],
    icon: 'wallet',
    palette: 'orange'
  },
  {
    keywords: ['call', 'famil', 'friend', 'mom', 'dad', 'social', 'chat', 'date', 'volunt'],
    fuzzyWords: ['family', 'friends', 'calling', 'social', 'volunteer'],
    icon: 'users',
    palette: 'warm'
  },
  {
    keywords: ['shop', 'grocer', 'buy', 'errand', 'market'],
    fuzzyWords: ['shopping', 'groceries', 'errands'],
    icon: 'shopping',
    palette: 'charcoal'
  },
  {
    keywords: ['work', 'task', 'project', 'build', 'meet', 'email', 'inbox', 'career', 'job', 'offic', 'interview', 'focus', 'pomodoro', 'freelanc', 'plan', 'present', 'slide'],
    fuzzyWords: ['working', 'project', 'meeting', 'career', 'interview', 'pomodoro', 'planning'],
    icon: 'briefcase',
    palette: 'orange'
  },
  {
    keywords: ['habit', 'routin', 'check', 'goal', 'todo', 'disciplin', 'daily', 'practic', 'resolut'],
    fuzzyWords: ['habit', 'routine', 'checklist', 'practice', 'discipline'],
    icon: 'check',
    palette: 'orange'
  }
]

function matchesKeyword(haystack: string, kw: string): boolean {
  const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  if (EXACT_WORDS.has(kw)) {
    return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:s)?(?=$|[^a-z0-9])`).test(haystack)
  }
  return new RegExp(`(?:^|[^a-z0-9])${escaped}`).test(haystack)
}

function damerauLevenshtein(a: string, b: string): number {
  const m = a.length
  const n = b.length
  if (Math.abs(m - n) > 2) return 3
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0))
  for (let i = 0; i <= m; i++) dp[i][0] = i
  for (let j = 0; j <= n; j++) dp[0][j] = j
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      let val = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + 1)
      }
      dp[i][j] = val
    }
  }
  return dp[m][n]
}

function matchFuzzy(haystack: string): IconRule | null {
  const words = haystack.match(/[a-z]{5,}/g)
  if (!words || words.length === 0) return null

  let bestRule: IconRule | null = null
  let bestScore = Infinity

  for (const word of words) {
    const maxDist = word.length >= 7 ? 2 : 1
    for (const rule of TITLE_ICON_RULES) {
      if (!rule.fuzzyWords) continue
      for (const target of rule.fuzzyWords) {
        if (target[0] !== word[0]) continue
        const dist = damerauLevenshtein(word, target)
        if (dist <= maxDist && dist < bestScore) {
          bestScore = dist
          bestRule = rule
          if (dist === 1) return bestRule
        }
      }
    }
  }
  return bestRule
}

/** Normalizes a stored icon key or legacy emoji into a supported ActivityIconKey. */
export function resolveActivityIconKey(icon?: string | null): ActivityIconKey {
  const trimmed = icon?.trim()
  if (!trimmed || trimmed === '✦' || trimmed === 'sparkles') return 'sparkles'
  if (VALID_ICON_KEYS.has(trimmed as ActivityIconKey)) return trimmed as ActivityIconKey
  if (LEGACY_EMOJI_TO_KEY[trimmed]) return LEGACY_EMOJI_TO_KEY[trimmed]
  return 'sparkles'
}

function matchRule(name: string, category?: string | null): IconRule | null {
  const haystack = `${name || ''} ${category || ''}`.toLowerCase()
  for (const rule of TITLE_ICON_RULES) {
    if (rule.keywords.some((kw) => matchesKeyword(haystack, kw))) {
      return rule
    }
  }
  return matchFuzzy(haystack)
}

/** Detects the best icon key from an activity title/category, honoring explicit non-fallback icons. */
export function getActivityIcon(name: string, category?: string | null, icon?: string | null): ActivityIconKey {
  const trimmed = icon?.trim()
  if (trimmed && trimmed !== '✦' && trimmed !== 'sparkles') {
    const resolved = resolveActivityIconKey(trimmed)
    if (resolved !== 'sparkles') return resolved
  }
  return matchRule(name, category)?.icon ?? 'sparkles'
}

/** Computes both icon key and theme-consistent color palette from activity title metadata. */
export function getActivityVisual(
  name: string,
  category?: string | null,
  icon?: string | null,
  color?: string | null
): ActivityVisual {
  const matched = matchRule(name, category)
  const resolvedIcon = getActivityIcon(name, category, icon)
  let key: keyof typeof PALETTES | null = matched?.palette ?? null

  if (!key) {
    const keys = Object.keys(PALETTES) as Array<keyof typeof PALETTES>
    const hash = Array.from((name || '').toLowerCase()).reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
    key = keys[hash % keys.length]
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
